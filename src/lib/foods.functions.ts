import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  browseFao,
  getFaoFood,
  getUsdaFood,
  lookupOffBarcode,
  searchFao,
  searchUsda,
  SourceError,
  type BrowseCategory,
  type Portion,
} from "./food-sources.server";
import { scaleNutrients, sumNutrients, type FoodRecord, type Nutrients } from "./nutrition";
import { MEAL_IDEAS } from "./meal-ideas";

const errMsg = (e: unknown) => (e instanceof SourceError ? e.message : "This food source is not responding right now.");

export const searchFoods = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ query: z.string().trim().min(2).max(80), includeBranded: z.boolean().optional() }).parse(d))
  .handler(async ({ data }) => {
    const fao = searchFao(data.query, 10);
    let usda: FoodRecord[] = [];
    let usdaError: string | null = null;
    try {
      usda = await searchUsda(data.query, 10, data.includeBranded ?? false);
    } catch (e) {
      console.error("usda search", e);
      usdaError = errMsg(e);
    }
    return { fao, usda, usdaError, usdaDemo: !process.env["USDA_API_KEY"] };
  });

export const browseFoods = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ category: z.enum(["vegan", "protein", "low_carb", "snacks", "drinks"]) }).parse(d))
  .handler(async ({ data }) => ({ foods: browseFao(data.category as BrowseCategory, 30) }));

export const getFood = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ source: z.enum(["fao", "usda", "off"]), id: z.string().min(1).max(40) }).parse(d))
  .handler(async ({ data }): Promise<{ food: FoodRecord | null; portions: Portion[]; error: string | null }> => {
    try {
      if (data.source === "fao") return { food: getFaoFood(data.id), portions: [], error: null };
      if (data.source === "usda") {
        const r = await getUsdaFood(data.id);
        return { food: r?.food ?? null, portions: r?.portions ?? [], error: null };
      }
      const food = await lookupOffBarcode(data.id);
      const portions = food?.servingSizeG ? [{ label: food.servingLabel || "1 serving", grams: Math.round(food.servingSizeG) }] : [];
      return { food, portions, error: null };
    } catch (e) {
      console.error("getFood", e);
      return { food: null, portions: [], error: errMsg(e) };
    }
  });

export const lookupBarcode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ code: z.string().trim().min(6).max(20) }).parse(d))
  .handler(async ({ data }) => {
    try {
      const food = await lookupOffBarcode(data.code);
      return { food, error: null as string | null };
    } catch (e) {
      console.error("barcode", e);
      return { food: null, error: errMsg(e) };
    }
  });

export type MealIdeaResult = {
  id: string;
  totals: Nutrients;
  totalGrams: number;
  components: { label: string; grams: number; faoId: string; faoName: string; nutrients: Nutrients }[];
};

export const getMealIdeas = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<{ ideas: MealIdeaResult[] }> => {
    const ideas: MealIdeaResult[] = [];
    for (const idea of MEAL_IDEAS) {
      const comps = idea.components
        .map((c) => {
          const rec = getFaoFood(c.faoId);
          if (!rec) return null;
          return { label: c.label, grams: c.grams, faoId: c.faoId, faoName: rec.name, nutrients: scaleNutrients(rec.per100g, c.grams) };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      if (comps.length !== idea.components.length) continue; // skip ideas with an unmatched record
      ideas.push({
        id: idea.id,
        components: comps,
        totals: sumNutrients(comps.map((c) => c.nutrients)),
        totalGrams: comps.reduce((s, c) => s + c.grams, 0),
      });
    }
    return { ideas };
  });
