import { describe, expect, it } from "vitest";
import { calculateTargets, levelFromXp, macroEnergySplit, scaleNutrients, sumNutrients } from "./nutrition";

describe("nutrition math", () => {
  it("scales per-100g values to the confirmed grams", () => {
    const n = scaleNutrients({ kcal: 115, protein: 2.4, fat: 0.3, carbs: 25.2, fiber: 0.4 }, 250);
    expect(n).toEqual({ kcal: 288, protein: 6, fat: 0.8, carbs: 63, fiber: 1 });
  });

  it("only reports an optional nutrient in a total when every item has it", () => {
    const total = sumNutrients([
      { kcal: 100, protein: 1, fat: 1, carbs: 1, fiber: 2 },
      { kcal: 50, protein: 1, fat: 1, carbs: 1 },
    ]);
    expect(total.kcal).toBe(150);
    expect(total.fiber).toBeUndefined();
  });

  it("splits energy by Atwater factors", () => {
    expect(macroEnergySplit({ protein: 25, carbs: 25, fat: 0 })).toEqual({ protein: 50, carbs: 50, fat: 0 });
  });

  it("does not guess targets without body measurements", () => {
    expect(calculateTargets({ sex: "female", age: 30 })).toBeNull();
  });

  it("uses Mifflin–St Jeor with a 500 kcal deficit for weight loss", () => {
    // BMR = 10*70 + 6.25*165 - 5*30 - 161 = 1420.25; ×1.55 = 2201.4; −500 = 1701 → 1700
    expect(calculateTargets({ sex: "female", age: 30, heightCm: 165, weightKg: 70, activity: "moderate", goal: "lose" })?.kcal).toBe(1700);
  });

  it("needs 100 XP for level 2 and 200 more for level 3", () => {
    expect(levelFromXp(99).level).toBe(1);
    expect(levelFromXp(100).level).toBe(2);
    expect(levelFromXp(300).level).toBe(3);
  });
});
