// Pure helpers for the Progress screen. Every number comes from logged meals and water.
import type { MealEntry, Profile, WaterLog } from "./queries";

export type DayStat = {
  key: string;
  date: Date;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  waterMl: number;
  meals: number;
};

export function dayKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** One entry per calendar day from `from`, for `days` days, in local time. */
export function buildDailySeries(meals: MealEntry[], water: WaterLog[], from: Date, days: number): DayStat[] {
  const map = new Map<string, DayStat>();
  const out: DayStat[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    d.setHours(0, 0, 0, 0);
    const s: DayStat = { key: dayKey(d), date: d, kcal: 0, protein: 0, fat: 0, carbs: 0, waterMl: 0, meals: 0 };
    map.set(s.key, s);
    out.push(s);
  }
  for (const m of meals) {
    const s = map.get(dayKey(new Date(m.eaten_at)));
    if (!s) continue;
    s.kcal += Number(m.calories);
    s.protein += Number(m.protein_g);
    s.fat += Number(m.fat_g);
    s.carbs += Number(m.carbs_g);
    s.meals += 1;
  }
  for (const w of water) {
    const s = map.get(dayKey(new Date(w.logged_at)));
    if (s) s.waterMl += w.amount_ml;
  }
  for (const s of out) {
    s.kcal = Math.round(s.kcal);
    s.protein = Math.round(s.protein);
    s.fat = Math.round(s.fat);
    s.carbs = Math.round(s.carbs);
  }
  return out;
}

/**
 * Consecutive days with at least one meal, ending today.
 * An empty today does not break the streak yet — the day isn't over.
 */
export function currentStreak(series: DayStat[]) {
  let i = series.length - 1;
  if (i >= 0 && series[i]!.meals === 0) i -= 1;
  let n = 0;
  while (i >= 0 && series[i]!.meals > 0) {
    n += 1;
    i -= 1;
  }
  return n;
}

export function bestStreak(series: DayStat[]) {
  let best = 0;
  let run = 0;
  for (const s of series) {
    run = s.meals > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** Averages over days that have at least one meal logged (empty days would drag averages down unfairly). */
export function loggedAverages(series: DayStat[]) {
  const logged = series.filter((s) => s.meals > 0);
  const n = logged.length;
  const avg = (k: "kcal" | "protein" | "fat" | "carbs") => (n ? Math.round(logged.reduce((a, s) => a + s[k], 0) / n) : 0);
  const waterDays = series.filter((s) => s.waterMl > 0);
  return {
    daysLogged: n,
    kcal: avg("kcal"),
    protein: avg("protein"),
    fat: avg("fat"),
    carbs: avg("carbs"),
    waterMl: waterDays.length ? Math.round(waterDays.reduce((a, s) => a + s.waterMl, 0) / waterDays.length) : 0,
  };
}

export type Mission = { id: string; label: string; current: number; goal: number; done: boolean };

export function dailyMissions(today: DayStat, todayMeals: MealEntry[], profile: Pick<Profile, "water_target_ml" | "protein_target_g">): Mission[] {
  const breakfast = todayMeals.some((m) => m.meal_type === "breakfast") ? 1 : 0;
  const glasses = Math.floor(today.waterMl / 250);
  const glassGoal = Math.max(1, Math.round(profile.water_target_ml / 250));
  const list: Mission[] = [
    { id: "breakfast", label: "Log your breakfast", current: breakfast, goal: 1, done: breakfast >= 1 },
    { id: "three-meals", label: "Log 3 meals today", current: Math.min(3, today.meals), goal: 3, done: today.meals >= 3 },
    { id: "water", label: "Reach your water goal", current: Math.min(glassGoal, glasses), goal: glassGoal, done: glasses >= glassGoal },
  ];
  if (profile.protein_target_g && profile.protein_target_g > 0) {
    const goal = profile.protein_target_g;
    list.push({ id: "protein", label: `Eat ${goal} g of protein`, current: Math.min(goal, today.protein), goal, done: today.protein >= goal });
  }
  return list;
}

export type BadgeStats = { totalMeals: number; bestStreak: number; waterGoalDays: number; distinctMeals: number; level: number };
export type Badge = { id: string; label: string; hint: string; earned: boolean; current: number; goal: number };

export function badges(s: BadgeStats): Badge[] {
  const b = (id: string, label: string, hint: string, current: number, goal: number): Badge => ({
    id,
    label,
    hint,
    current: Math.min(current, goal),
    goal,
    earned: current >= goal,
  });
  return [
    b("first-bite", "First bite", "Log your first meal", s.totalMeals, 1),
    b("ten-meals", "Getting going", "Log 10 meals", s.totalMeals, 10),
    b("streak-3", "On a roll", "Log meals 3 days in a row", s.bestStreak, 3),
    b("streak-7", "Week warrior", "Log meals 7 days in a row", s.bestStreak, 7),
    b("hydration", "Hydration hero", "Reach your water goal on 5 days", s.waterGoalDays, 5),
    b("explorer", "Food explorer", "Log 15 different meals", s.distinctMeals, 15),
    b("level-5", "Rising star", "Reach level 5", s.level, 5),
    b("fifty", "Dedicated", "Log 50 meals", s.totalMeals, 50),
  ];
}

/** Days this calendar week (Mon–Sun) with at least one meal. */
export function weekDaysLogged(series: DayStat[], today = new Date()) {
  const monday = new Date(today);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return series.filter((s) => s.date >= monday && s.meals > 0).length;
}

/** Friendly, never-shaming observations from real averages. */
export function insights(
  avg: ReturnType<typeof loggedAverages>,
  profile: Pick<Profile, "daily_calorie_target" | "protein_target_g" | "water_target_ml">,
  periodLabel: string,
) {
  const out: string[] = [];
  if (avg.daysLogged === 0) return out;
  out.push(`You logged food on ${avg.daysLogged} ${avg.daysLogged === 1 ? "day" : "days"} ${periodLabel}. Every entry helps.`);
  const t = profile.daily_calorie_target;
  if (t && t > 0) {
    const pct = Math.round((avg.kcal / t) * 100);
    if (pct >= 90 && pct <= 110) out.push(`Your calories averaged ${avg.kcal.toLocaleString()} kcal, right around your goal. Lovely balance.`);
    else if (pct < 90) out.push(`Your calories averaged ${avg.kcal.toLocaleString()} kcal, ${pct}% of your goal. Make sure you're eating enough to feel energised.`);
    else out.push(`Your calories averaged ${avg.kcal.toLocaleString()} kcal, ${pct}% of your goal. Lighter sides like vegetables can help balance things.`);
  }
  const p = profile.protein_target_g;
  if (p && p > 0) {
    const pct = Math.round((avg.protein / p) * 100);
    if (pct < 80) out.push(`Protein averaged ${avg.protein} g a day (${pct}% of your goal). Beans, eggs, fish or chicken are easy wins.`);
    else out.push(`Protein averaged ${avg.protein} g a day. Great job keeping it up.`);
  }
  if (avg.waterMl > 0) {
    const pct = Math.round((avg.waterMl / profile.water_target_ml) * 100);
    out.push(
      pct >= 100
        ? `You drank ${(avg.waterMl / 1000).toFixed(1)} L on days you tracked water. Well hydrated!`
        : `You drank ${(avg.waterMl / 1000).toFixed(1)} L on days you tracked water, ${pct}% of your goal.`,
    );
  }
  return out;
}
