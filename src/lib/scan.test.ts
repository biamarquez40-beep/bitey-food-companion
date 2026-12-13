import { describe, expect, it } from "vitest";
import { clampScanGrams, getScanNutrition, initialScanEdits } from "./scan";
import type { FoodRecord } from "./nutrition";

const rice: FoodRecord = {
  source: "fao",
  id: "rice-01",
  name: "Rice, boiled",
  per100g: { kcal: 130, protein: 2.7, fat: 0.3, carbs: 28 },
};

const chicken: FoodRecord = {
  source: "usda",
  id: "chicken-01",
  name: "Chicken, roasted",
  per100g: { kcal: 200, protein: 30, fat: 8, carbs: 0 },
};

describe("meal scan nutrition", () => {
  it("requires explicit food and database-match confirmation before counting a photo estimate", () => {
    expect(initialScanEdits([
      { name: "Rice", cookingMethod: "boiled", estimatedGrams: 180, candidates: [rice] },
      { name: "Soup", cookingMethod: "unknown", estimatedGrams: 120, candidates: [] },
    ])).toEqual([
      { candidateId: null, grams: 180, included: false },
      { candidateId: null, grams: 120, included: false },
    ]);
  });

  it("keeps edited portions between 1 and 2,000 grams", () => {
    expect(clampScanGrams(0)).toBe(1);
    expect(clampScanGrams(2001)).toBe(2000);
    expect(clampScanGrams(42.6)).toBe(43);
    expect(clampScanGrams(Number.NaN)).toBe(1);
  });

  it("scales selected database records and totals only included matched foods", () => {
    const foods = [
      { name: "Rice", cookingMethod: "boiled", estimatedGrams: 150, candidates: [rice] },
      { name: "Chicken", cookingMethod: "roasted", estimatedGrams: 100, candidates: [chicken] },
    ];
    const result = getScanNutrition(foods, [
      { candidateId: "fao:rice-01", grams: 150, included: true },
      { candidateId: "usda:chicken-01", grams: 100, included: false },
    ]);

    expect(result.portions).toHaveLength(1);
    expect(result.portions[0]?.nutrients).toEqual({ kcal: 195, protein: 4.1, fat: 0.5, carbs: 42 });
    expect(result.portions[0]?.estimated).toBe(true);
    expect(result.totals.kcal).toBe(195);
  });

  it("uses the selected candidate when a food match is changed", () => {
    const foods = [{ name: "Chicken", cookingMethod: "unknown", estimatedGrams: 100, candidates: [rice, chicken] }];
    const result = getScanNutrition(foods, [{ candidateId: "usda:chicken-01", grams: 100, included: true }]);

    expect(result.portions[0]?.source).toBe("usda");
    expect(result.totals.kcal).toBe(200);
  });

  it("keeps nutrition out of the total until both the food and database match are confirmed", () => {
    const foods = [{ name: "Rice", cookingMethod: "boiled", estimatedGrams: 100, candidates: [rice] }];
    const unreviewed = getScanNutrition(foods, [{ candidateId: null, grams: 100, included: false }]);
    const includedWithoutMatch = getScanNutrition(foods, [{ candidateId: null, grams: 100, included: true }]);

    expect(unreviewed.portions).toHaveLength(0);
    expect(unreviewed.totals.kcal).toBe(0);
    expect(includedWithoutMatch.portions).toHaveLength(0);
    expect(includedWithoutMatch.totals.kcal).toBe(0);
  });
});