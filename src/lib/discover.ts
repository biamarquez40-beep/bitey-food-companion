// Pure helpers for Discover.
import type { FoodRecord } from "./nutrition";

export type PortionOption = { label: string; grams: number };

/** Real serving sizes from the source first, then plain gram amounts. No invented household measures. */
export function portionOptions(food: Pick<FoodRecord, "servingSizeG" | "servingLabel">, fetched: PortionOption[] = []): PortionOption[] {
  const list: PortionOption[] = [];
  const seen = new Set<number>();
  const push = (p: PortionOption) => {
    if (!(p.grams > 0) || seen.has(p.grams)) return;
    seen.add(p.grams);
    list.push(p);
  };
  fetched.forEach(push);
  if (food.servingSizeG) push({ label: food.servingLabel || "1 serving", grams: Math.round(food.servingSizeG) });
  [100, 50, 150, 250].forEach((g) => push({ label: `${g} g`, grams: g }));
  return list.slice(0, 7);
}

export const CATEGORIES = [
  { id: "vegan", label: "Vegan" },
  { id: "protein", label: "Protein" },
  { id: "low_carb", label: "Low carb" },
  { id: "snacks", label: "Snacks" },
  { id: "drinks", label: "Drinks" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export const isCategory = (v: unknown): v is CategoryId => CATEGORIES.some((c) => c.id === v);

/** Barcodes are 8–14 digits (EAN-8, UPC-A, EAN-13, GTIN-14). */
export function cleanBarcode(input: string) {
  const digits = input.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 14 ? digits : null;
}
