// Pure nutrition math shared by client and server. Values are never invented here:
// every number is derived from a matched database record and a quantity in grams.

export type Nutrients = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  sugar?: number;
  sodium?: number; // mg
  calcium?: number; // mg
  iron?: number; // mg
  potassium?: number; // mg
  vitC?: number; // mg
  satFat?: number; // g
};

export type FoodSource = "fao" | "usda" | "off";

export const SOURCE_LABEL: Record<FoodSource, string> = {
  fao: "FAO/INFOODS West Africa 2019",
  usda: "USDA FoodData Central",
  off: "Open Food Facts",
};

export type FoodRecord = {
  source: FoodSource;
  id: string;
  name: string;
  brand?: string | undefined;
  group?: string | undefined;
  imageUrl?: string | undefined;
  servingSizeG?: number | undefined;
  servingLabel?: string | undefined;
  /** Nutrients per 100 g edible portion. */
  per100g: Nutrients;
};

export type LoggedItem = {
  name: string;
  source: FoodSource;
  sourceId: string;
  grams: number;
  cookingMethod?: string;
  estimated: boolean;
  nutrients: Nutrients;
};

const OPTIONAL_KEYS = ["fiber", "sugar", "sodium", "calcium", "iron", "potassium", "vitC", "satFat"] as const;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Scale per-100 g nutrients to a quantity in grams. */
export function scaleNutrients(per100g: Nutrients, grams: number): Nutrients {
  const g = Math.max(0, grams);
  const f = g / 100;
  const out: Nutrients = {
    kcal: Math.round(per100g.kcal * f),
    protein: round1(per100g.protein * f),
    fat: round1(per100g.fat * f),
    carbs: round1(per100g.carbs * f),
  };
  for (const k of OPTIONAL_KEYS) {
    const v = per100g[k];
    if (typeof v === "number") out[k] = round1(v * f);
  }
  return out;
}

/** Sum nutrients across items. Optional nutrients appear only if every item reports them. */
export function sumNutrients(list: Nutrients[]): Nutrients {
  const total: Nutrients = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
  for (const n of list) {
    total.kcal += n.kcal;
    total.protein += n.protein;
    total.fat += n.fat;
    total.carbs += n.carbs;
  }
  for (const k of OPTIONAL_KEYS) {
    if (list.length > 0 && list.every((n) => typeof n[k] === "number")) {
      total[k] = round1(list.reduce((s, n) => s + (n[k] as number), 0));
    }
  }
  total.kcal = Math.round(total.kcal);
  total.protein = round1(total.protein);
  total.fat = round1(total.fat);
  total.carbs = round1(total.carbs);
  return total;
}

/** Share of energy from each macro (Atwater 4/4/9), as whole percentages. */
export function macroEnergySplit(n: Pick<Nutrients, "protein" | "fat" | "carbs">) {
  const p = n.protein * 4;
  const c = n.carbs * 4;
  const f = n.fat * 9;
  const total = p + c + f;
  if (total <= 0) return { protein: 0, carbs: 0, fat: 0 };
  const protein = Math.round((p / total) * 100);
  const fat = Math.round((f / total) * 100);
  return { protein, fat, carbs: Math.max(0, 100 - protein - fat) };
}

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type Goal = "lose" | "maintain" | "gain" | "eat_healthier";

export const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Daily targets from Mifflin–St Jeor BMR × activity factor, adjusted for goal.
 * Returns null when body measurements are missing — we never guess them.
 */
export function calculateTargets(input: {
  sex?: string | null;
  age?: number | null;
  heightCm?: number | null;
  weightKg?: number | null;
  activity?: string | null;
  goal?: string | null;
}) {
  const { sex, age, heightCm, weightKg } = input;
  if (!age || !heightCm || !weightKg || (sex !== "male" && sex !== "female")) return null;
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  const factor = ACTIVITY_FACTOR[(input.activity as ActivityLevel) ?? "light"] ?? ACTIVITY_FACTOR.light;
  let kcal = bmr * factor;
  if (input.goal === "lose") kcal -= 500;
  if (input.goal === "gain") kcal += 300;
  kcal = Math.max(1200, Math.round(kcal / 10) * 10);
  const protein = Math.round((kcal * 0.25) / 4);
  const fat = Math.round((kcal * 0.3) / 9);
  const carbs = Math.round((kcal * 0.45) / 4);
  return { kcal, protein, fat, carbs };
}

/** XP → level. Each level needs 100 more XP than the last (100, 200, 300 …). */
export function levelFromXp(xp: number) {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let need = 100;
  while (remaining >= need) {
    remaining -= need;
    level += 1;
    need = level * 100;
  }
  return { level, intoLevel: remaining, needed: need, progress: remaining / need };
}

export const XP_PER_MEAL = 10;
export const XP_PER_SCAN = 15;
export const XP_PER_WATER = 2;

export const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export function suggestMealType(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 11) return "breakfast";
  if (h < 16) return "lunch";
  if (h < 21) return "dinner";
  return "snack";
}

/** Split a daily calorie target into macro grams: 25% protein, 30% fat, 45% carbs. */
export function macrosFromCalories(kcal: number) {
  return {
    protein: Math.round((kcal * 0.25) / 4),
    fat: Math.round((kcal * 0.3) / 9),
    carbs: Math.round((kcal * 0.45) / 4),
  };
}
