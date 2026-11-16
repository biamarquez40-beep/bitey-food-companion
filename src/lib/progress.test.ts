import { describe, expect, it } from "vitest";
import { badges, bestStreak, buildDailySeries, currentStreak, dailyMissions, loggedAverages, type DayStat } from "./progress";
import type { MealEntry, WaterLog } from "./queries";

const day = (meals: number, extra: Partial<DayStat> = {}): DayStat => ({
  key: "", date: new Date(), kcal: 0, protein: 0, fat: 0, carbs: 0, waterMl: 0, meals, ...extra,
});

describe("streaks", () => {
  it("counts consecutive logged days ending today", () => {
    expect(currentStreak([day(1), day(0), day(2), day(1), day(1)])).toBe(3);
  });
  it("does not break the streak when today has nothing logged yet", () => {
    expect(currentStreak([day(1), day(1), day(0)])).toBe(2);
  });
  it("finds the best run", () => expect(bestStreak([day(1), day(1), day(1), day(0), day(1)])).toBe(3));
});

describe("buildDailySeries", () => {
  it("adds each meal and glass of water to its own day", () => {
    const from = new Date(2026, 10, 10);
    const meals = [
      { eaten_at: new Date(2026, 10, 10, 8).toISOString(), calories: 400, protein_g: 20, fat_g: 10, carbs_g: 50 },
      { eaten_at: new Date(2026, 10, 11, 13).toISOString(), calories: 600, protein_g: 30, fat_g: 20, carbs_g: 70 },
    ] as unknown as MealEntry[];
    const water = [{ logged_at: new Date(2026, 10, 11, 9).toISOString(), amount_ml: 250 }] as unknown as WaterLog[];
    const s = buildDailySeries(meals, water, from, 3);
    expect(s.map((d) => d.kcal)).toEqual([400, 600, 0]);
    expect(s[1]!.waterMl).toBe(250);
  });
});

describe("loggedAverages", () => {
  it("averages only days with meals", () => {
    expect(loggedAverages([day(1, { kcal: 1800 }), day(0), day(2, { kcal: 2200 })]).kcal).toBe(2000);
  });
});

describe("dailyMissions", () => {
  it("turns a 2 L water target into 8 glasses", () => {
    const m = dailyMissions(day(0, { waterMl: 500 }), [], { water_target_ml: 2000, protein_target_g: null });
    expect(m.find((x) => x.id === "water")).toMatchObject({ current: 2, goal: 8, done: false });
    expect(m.some((x) => x.id === "protein")).toBe(false);
  });
});

describe("badges", () => {
  it("earns the 3-day badge at a 3-day streak but not the 7-day one", () => {
    const list = badges({ totalMeals: 5, bestStreak: 3, waterGoalDays: 0, distinctMeals: 4, level: 1 });
    expect(list.find((b) => b.id === "streak-3")?.earned).toBe(true);
    expect(list.find((b) => b.id === "streak-7")?.earned).toBe(false);
  });
});

import { insights } from "./progress";
describe("insights", () => {
  it("says nothing when no meals were logged", () => {
    expect(insights({ daysLogged: 0, kcal: 0, protein: 0, fat: 0, carbs: 0, waterMl: 0 }, { daily_calorie_target: 2000, protein_target_g: 100, water_target_ml: 2000 }, "this week")).toEqual([]);
  });
  it("flags protein under 80% of the goal", () => {
    const l = insights({ daysLogged: 3, kcal: 2000, protein: 60, fat: 60, carbs: 250, waterMl: 0 }, { daily_calorie_target: 2000, protein_target_g: 100, water_target_ml: 2000 }, "this week");
    expect(l.some((x) => x.includes("60% of your goal"))).toBe(true);
  });
});
