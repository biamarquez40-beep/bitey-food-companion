// Server-only nutrition data access: FAO/INFOODS (bundled), USDA FDC (API), Open Food Facts (API).
import fao from "@/data/fao-wafct-2019.json";
import type { FoodRecord, Nutrients } from "./nutrition";

type FaoFood = { id: string; name: string; group: string | null; n: Partial<Nutrients> & { kcal: number } };
const FAO_FOODS = (fao as { foods: FaoFood[] }).foods;

export const FAO_ATTRIBUTION = (fao as { citation: string }).citation;

function faoToRecord(f: FaoFood): FoodRecord {
  return {
    source: "fao",
    id: f.id,
    name: f.name.replace(/\*/g, "").trim(),
    group: f.group ?? undefined,
    per100g: { protein: 0, fat: 0, carbs: 0, ...f.n },
  };
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .trim();

export function searchFao(query: string, limit = 12): FoodRecord[] {
  const tokens = normalize(query).split(/\s+/).filter((t) => t.length > 1);
  if (tokens.length === 0) return [];
  const scored: { f: FaoFood; score: number }[] = [];
  for (const f of FAO_FOODS) {
    const name = normalize(f.name);
    let score = 0;
    let hits = 0;
    for (const t of tokens) {
      const idx = name.indexOf(t);
      if (idx === -1) continue;
      hits += 1;
      score += idx === 0 ? 6 : name[idx - 1] === " " ? 4 : 1;
    }
    if (hits === 0) continue;
    if (hits === tokens.length) score += 8;
    score -= name.length / 60; // prefer concise generic entries
    if (/raw/.test(name)) score -= 0.5;
    scored.push({ f, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => faoToRecord(s.f));
}

export function getFaoFood(id: string): FoodRecord | null {
  const f = FAO_FOODS.find((x) => x.id === id);
  return f ? faoToRecord(f) : null;
}

export type BrowseCategory = "vegan" | "protein" | "low_carb" | "snacks" | "drinks";

const PLANT_GROUPS = [
  "Cereals and their products",
  "Starchy roots, tubers and their products",
  "Legumes and their products",
  "Vegetables and their products",
  "Fruits and their products",
  "Nuts, seeds and their products",
];
const ANIMAL_WORDS = /(fish|meat|chicken|beef|goat|mutton|lamb|pork|egg|milk|butter|cheese|yoghurt|cream|honey|shrimp|crab|snail|liver|kidney|ghee)/i;

export function browseFao(category: BrowseCategory, limit = 24): FoodRecord[] {
  const generic = FAO_FOODS.filter((f) => !/\(burkina faso\)/i.test(f.name));
  let list: FaoFood[] = [];
  switch (category) {
    case "vegan":
      list = generic.filter(
        (f) => !!f.group && PLANT_GROUPS.includes(f.group) && !ANIMAL_WORDS.test(f.name) && !/flour|dried|powder/i.test(f.name),
      );
      break;
    case "protein":
      list = [...generic].filter((f) => !/raw|dried|flour|powder/i.test(f.name)).sort((a, b) => (b.n.protein ?? 0) - (a.n.protein ?? 0));
      break;
    case "low_carb":
      list = generic.filter((f) => (f.n.carbs ?? 99) < 6 && (f.n.protein ?? 0) > 3 && !/raw|dried|oil/i.test(f.name));
      break;
    case "snacks":
      list = generic.filter((f) => f.group === "Fruits and their products" || f.group === "Nuts, seeds and their products");
      break;
    case "drinks":
      list = FAO_FOODS.filter((f) => f.group === "Beverages" || /juice|milk, cow, (whole|reduced|skimmed)/i.test(f.name));
      break;
  }
  return list.slice(0, limit).map(faoToRecord);
}

// ---------------- USDA FoodData Central ----------------

const USDA_BASE = "https://api.nal.usda.gov/fdc/v1";

function usdaKey() {
  const key = process.env["USDA_API_KEY"];
  return { key: key && key.length > 0 ? key : "DEMO_KEY", isDemo: !key };
}

type UsdaNutrient = {
  nutrientId?: number;
  value?: number;
  amount?: number;
  unitName?: string;
  nutrient?: { id: number; unitName?: string };
};

function mapUsdaNutrients(list: UsdaNutrient[]): Nutrients | null {
  const byId = new Map<number, { v: number; unit?: string | undefined }>();
  for (const n of list) {
    const id = n.nutrientId ?? n.nutrient?.id;
    const v = n.value ?? n.amount;
    if (typeof id === "number" && typeof v === "number") byId.set(id, { v, unit: n.unitName ?? n.nutrient?.unitName });
  }
  const get = (...ids: number[]) => {
    for (const id of ids) {
      const x = byId.get(id);
      if (x) return x.v;
    }
    return undefined;
  };
  let kcal = get(1008, 2047, 2048);
  if (kcal === undefined) {
    const kj = get(1062);
    if (kj !== undefined) kcal = kj / 4.184;
  }
  const protein = get(1003);
  const fat = get(1004);
  const carbs = get(1005, 1050);
  if (kcal === undefined || protein === undefined || fat === undefined || carbs === undefined) return null;
  const out: Nutrients = { kcal: Math.round(kcal), protein, fat, carbs };
  const opt: [keyof Nutrients, number[]][] = [
    ["fiber", [1079]],
    ["sugar", [2000, 1063]],
    ["sodium", [1093]],
    ["calcium", [1087]],
    ["iron", [1089]],
    ["potassium", [1092]],
    ["vitC", [1162]],
    ["satFat", [1258]],
  ];
  for (const [k, ids] of opt) {
    const v = get(...ids);
    if (v !== undefined) (out as Record<string, number>)[k] = v;
  }
  return out;
}

type UsdaSearchFood = {
  fdcId: number;
  description: string;
  dataType: string;
  brandName?: string;
  brandOwner?: string;
  foodCategory?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  householdServingFullText?: string;
  foodNutrients: UsdaNutrient[];
};

function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function usdaToRecord(f: UsdaSearchFood): FoodRecord | null {
  const per100g = mapUsdaNutrients(f.foodNutrients ?? []);
  if (!per100g) return null;
  const grams = f.servingSizeUnit?.toLowerCase() === "g" ? f.servingSize : undefined;
  return {
    source: "usda",
    id: String(f.fdcId),
    name: titleCase(f.description),
    brand: f.brandName ? titleCase(f.brandName) : f.brandOwner ? titleCase(f.brandOwner) : undefined,
    group: f.foodCategory ?? f.dataType,
    servingSizeG: grams,
    servingLabel: f.householdServingFullText,
    per100g,
  };
}

export class SourceError extends Error {
  constructor(
    public source: string,
    message: string,
  ) {
    super(message);
  }
}

export async function searchUsda(query: string, limit = 10, includeBranded = false): Promise<FoodRecord[]> {
  const { key } = usdaKey();
  // POST with a JSON body: the GET form rejects multi-word data types like "Survey (FNDDS)".
  const dataType = ["Foundation", "SR Legacy", "Survey (FNDDS)", ...(includeBranded ? ["Branded"] : [])];
  const res = await fetch(`${USDA_BASE}/foods/search?api_key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({ query, pageSize: limit * 2, dataType }),
  });
  if (res.status === 429) throw new SourceError("usda", "USDA hourly limit reached. Add a personal USDA API key to raise it.");
  if (!res.ok) { console.error("usda search status", res.status); throw new SourceError("usda", "International foods aren't loading right now. Please try again shortly."); }
  const data = (await res.json()) as { foods?: UsdaSearchFood[] };
  return (data.foods ?? [])
    .map(usdaToRecord)
    .filter((x): x is FoodRecord => x !== null)
    .slice(0, limit);
}

export type Portion = { label: string; grams: number };

export async function getUsdaFood(id: string): Promise<{ food: FoodRecord; portions: Portion[] } | null> {
  const { key } = usdaKey();
  const res = await fetch(`${USDA_BASE}/food/${encodeURIComponent(id)}?api_key=${key}`, { headers: { accept: "application/json" } });
  if (res.status === 404) return null;
  if (res.status === 429) throw new SourceError("usda", "USDA hourly limit reached. Add a personal USDA API key to raise it.");
  if (!res.ok) throw new SourceError("usda", `USDA lookup failed (${res.status}).`);
  const f = (await res.json()) as UsdaSearchFood & {
    foodPortions?: { gramWeight: number; portionDescription?: string; modifier?: string; amount?: number; measureUnit?: { name?: string } }[];
  };
  const food = usdaToRecord(f);
  if (!food) return null;
  const portions: Portion[] = (f.foodPortions ?? [])
    .filter((p) => p.gramWeight > 0)
    .map((p) => {
      const unit = p.measureUnit?.name && p.measureUnit.name !== "undetermined" ? p.measureUnit.name : "";
      const label = p.portionDescription && p.portionDescription !== "Quantity not specified" ? p.portionDescription : [p.amount, unit, p.modifier].filter(Boolean).join(" ");
      return { label: label || `${p.gramWeight} g`, grams: Math.round(p.gramWeight) };
    })
    .slice(0, 6);
  if (food.servingSizeG) portions.unshift({ label: food.servingLabel || "1 serving", grams: Math.round(food.servingSizeG) });
  return { food, portions };
}

// ---------------- Open Food Facts ----------------

const OFF_UA = "BITEY/1.0 (nutrition companion; contact via app)";

export async function lookupOffBarcode(code: string): Promise<FoodRecord | null> {
  const clean = code.replace(/\D/g, "");
  if (clean.length < 6 || clean.length > 14) return null;
  const fields = "code,product_name,brands,nutriments,serving_size,serving_quantity,image_front_small_url,categories";
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${clean}.json?fields=${fields}`, {
    headers: { "User-Agent": OFF_UA, accept: "application/json" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new SourceError("off", `Open Food Facts lookup failed (${res.status}).`);
  const data = (await res.json()) as {
    status: number;
    product?: {
      code?: string;
      product_name?: string;
      brands?: string;
      serving_size?: string;
      serving_quantity?: number | string;
      image_front_small_url?: string;
      nutriments?: Record<string, number | string>;
    };
  };
  if (data.status !== 1 || !data.product) return null;
  const p = data.product;
  const n = p.nutriments ?? {};
  const num = (k: string) => (typeof n[k] === "number" ? (n[k] as number) : typeof n[k] === "string" && n[k] !== "" ? Number(n[k]) : undefined);
  let kcal = num("energy-kcal_100g");
  if (kcal === undefined) {
    const kj = num("energy-kj_100g") ?? num("energy_100g");
    if (kj !== undefined) kcal = kj / 4.184;
  }
  const protein = num("proteins_100g");
  const fat = num("fat_100g");
  const carbs = num("carbohydrates_100g");
  if (kcal === undefined || protein === undefined || fat === undefined || carbs === undefined) {
    throw new SourceError("off", "This product is in Open Food Facts but its nutrition table is incomplete.");
  }
  const per100g: Nutrients = { kcal: Math.round(kcal), protein, fat, carbs };
  const fiber = num("fiber_100g");
  const sugar = num("sugars_100g");
  const sodium = num("sodium_100g");
  const satFat = num("saturated-fat_100g");
  if (fiber !== undefined) per100g.fiber = fiber;
  if (sugar !== undefined) per100g.sugar = sugar;
  if (sodium !== undefined) per100g.sodium = Math.round(sodium * 1000);
  if (satFat !== undefined) per100g.satFat = satFat;
  const sq = typeof p.serving_quantity === "string" ? Number(p.serving_quantity) : p.serving_quantity;
  return {
    source: "off",
    id: p.code ?? clean,
    name: p.product_name?.trim() || "Unnamed product",
    brand: p.brands?.split(",")[0]?.trim(),
    imageUrl: p.image_front_small_url,
    servingSizeG: sq && sq > 0 ? sq : undefined,
    servingLabel: p.serving_size,
    per100g,
  };
}
