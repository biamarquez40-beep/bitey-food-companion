// Small, pure helpers for the Home screen.

export const GLASS_ML = 250;

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/** How many glasses are filled, and how many make up the daily target. */
export function waterGlasses(totalMl: number, targetMl: number) {
  const total = Math.max(1, Math.round(targetMl / GLASS_ML));
  const filled = Math.floor(Math.max(0, totalMl) / GLASS_ML);
  return { filled, total, extra: Math.max(0, filled - total) };
}

/** Calories left against a target. Returns null progress when there is no target. */
export function calorieStatus(eaten: number, target: number | null | undefined) {
  if (!target || target <= 0) return { hasTarget: false as const, left: null, over: 0, progress: 0 };
  const diff = target - eaten;
  return {
    hasTarget: true as const,
    left: Math.max(0, diff),
    over: Math.max(0, -diff),
    progress: Math.min(1, Math.max(0, eaten / target)),
  };
}

/** What the mascot says on Home, based on how the day is going. */
export function mascotLine(mealsLogged: number, progress: number, hasTarget: boolean) {
  if (mealsLogged === 0) return "Snap your first meal and I'll work out the nutrition.";
  if (!hasTarget) return `${mealsLogged} ${mealsLogged === 1 ? "meal" : "meals"} logged today. Nice work!`;
  if (progress >= 1) return "You've reached today's target. Something light if you're still hungry.";
  if (progress >= 0.8) return "Almost there! You're close to today's target.";
  if (progress >= 0.4) return "Good pace. Keep your plate colourful.";
  return "Nice start! Keep logging as you go.";
}
