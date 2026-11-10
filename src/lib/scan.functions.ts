import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { searchFao, searchUsda, SourceError } from "./food-sources.server";
import type { FoodRecord } from "./nutrition";

export type DetectedItem = {
  name: string;
  searchQuery: string;
  cuisine: string;
  estimatedGrams: number;
  portionNote: string;
  cookingMethod: string;
  likelyIngredients: string[];
  confidence: "high" | "medium" | "low";
  candidates: FoodRecord[];
};

export type ScanResult =
  | { ok: true; isFood: boolean; message: string; items: DetectedItem[]; usdaError: string | null }
  | { ok: false; error: string };

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["is_food", "message", "items"],
  properties: {
    is_food: { type: "boolean" },
    message: { type: "string" },
    items: {
      type: "array",
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "search_query", "cuisine", "estimated_grams", "portion_note", "cooking_method", "likely_ingredients", "confidence"],
        properties: {
          name: { type: "string" },
          search_query: { type: "string" },
          cuisine: { type: "string" },
          estimated_grams: { type: "number" },
          portion_note: { type: "string" },
          cooking_method: { type: "string" },
          likely_ingredients: { type: "array", items: { type: "string" } },
          confidence: { type: "string", enum: ["high", "medium", "low"] },
        },
      },
    },
  },
} as const;

const PROMPT = `You are BITEY's food recognition step. Look at the photo and identify each distinct food or drink on the plate.
Rules:
- Identify foods only. Do NOT output calories, macros or any nutrition values — those come from a nutrition database later.
- Be culturally aware: recognise Nigerian, West African, African, Asian, European, American and other dishes by their real names (e.g. jollof rice, egusi soup, pounded yam, suya, injera, pho).
- For each item give: a short display name; a generic English search_query suited to a food composition database (e.g. "rice white boiled", "plantain fried", "chicken thigh grilled"); cuisine; your best estimate of the edible portion visible in grams; a portion_note describing how you judged it (e.g. "about one cup"); the likely cooking_method ("unknown" if unclear); likely_ingredients for mixed dishes; and confidence.
- Use "low" confidence whenever the food, portion or preparation is uncertain.
- If the photo does not show food, set is_food to false and items to [].
- message: one warm, short sentence to the user (no nutrition numbers). Return JSON.`;

function extractText(res: unknown): string {
  const r = res as { output_text?: string; output?: { type?: string; content?: { type?: string; text?: string }[] }[] };
  if (typeof r.output_text === "string" && r.output_text) return r.output_text;
  const parts: string[] = [];
  for (const item of r.output ?? []) {
    for (const c of item.content ?? []) if (c.type === "output_text" && c.text) parts.push(c.text);
  }
  return parts.join("");
}

export const analyzeMeal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        imageDataUrl: z
          .string()
          .max(6_000_000)
          .regex(/^data:image\/(jpeg|png|webp);base64,/),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<ScanResult> => {
    let parsed: {
      is_food: boolean;
      message: string;
      items: {
        name: string;
        search_query: string;
        cuisine: string;
        estimated_grams: number;
        portion_note: string;
        cooking_method: string;
        likely_ingredients: string[];
        confidence: "high" | "medium" | "low";
      }[];
    };
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: PROMPT },
              { type: "input_image", image_url: data.imageDataUrl, detail: "high" },
            ],
          },
        ],
        text: { format: { type: "json_schema", name: "meal_detection", schema: SCHEMA as unknown as Record<string, unknown>, strict: true } },
      });
      const text = extractText(res);
      parsed = JSON.parse(text);
    } catch (e) {
      console.error("analyzeMeal AI error", e);
      if (e instanceof GatewayError) {
        if (e.httpStatus === 429) return { ok: false, error: "BITEY is a little busy. Please try again in a moment." };
        if (e.httpStatus === 402) return { ok: false, error: "Food recognition is paused: the AI credits for this app have run out." };
      }
      return { ok: false, error: "We couldn't analyse this photo. Please try again, or search for the food instead." };
    }

    if (!parsed.is_food || parsed.items.length === 0) {
      return { ok: true, isFood: false, message: parsed.message || "That doesn't look like food to me.", items: [], usdaError: null };
    }

    let usdaError: string | null = null;
    const items: DetectedItem[] = await Promise.all(
      parsed.items.map(async (it) => {
        const fao = searchFao(it.search_query, 3);
        const faoByName = it.name.toLowerCase() !== it.search_query.toLowerCase() ? searchFao(it.name, 2) : [];
        let usda: FoodRecord[] = [];
        try {
          usda = await searchUsda(it.search_query, 3);
        } catch (e) {
          usdaError = e instanceof SourceError ? e.message : "USDA is not responding right now.";
        }
        const seen = new Set<string>();
        const candidates = [...faoByName, ...fao, ...usda].filter((c) => {
          const k = `${c.source}:${c.id}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        return {
          name: it.name,
          searchQuery: it.search_query,
          cuisine: it.cuisine,
          estimatedGrams: Math.max(5, Math.min(1500, Math.round(it.estimated_grams))),
          portionNote: it.portion_note,
          cookingMethod: it.cooking_method,
          likelyIngredients: it.likely_ingredients,
          confidence: it.confidence,
          candidates,
        };
      }),
    );
    return { ok: true, isFood: true, message: parsed.message, items, usdaError };
  });
