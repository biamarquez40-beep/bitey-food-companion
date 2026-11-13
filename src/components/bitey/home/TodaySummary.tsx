import { Link } from "@tanstack/react-router";
import { ChevronRight, Flame } from "lucide-react";
import { Ring } from "@/components/bitey/NutritionRing";
import { Mascot } from "@/components/bitey/Mascot";
import { calorieStatus, mascotLine } from "@/lib/home";
import { macroEnergySplit, sumNutrients } from "@/lib/nutrition";
import type { MealEntry, Profile } from "@/lib/queries";

const MACROS = [
  { key: "protein", label: "Protein", color: "var(--color-protein)", target: "protein_target_g" },
  { key: "fat", label: "Fat", color: "var(--color-fat)", target: "fat_target_g" },
  { key: "carbs", label: "Carbs", color: "var(--color-carbs)", target: "carbs_target_g" },
] as const;

export function TodaySummary({ profile, meals }: { profile: Profile; meals: MealEntry[] }) {
  const totals = sumNutrients(
    meals.map((m) => ({ kcal: m.calories, protein: m.protein_g, fat: m.fat_g, carbs: m.carbs_g })),
  );
  const target = profile.daily_calorie_target;
  const status = calorieStatus(totals.kcal, target);
  const split = macroEnergySplit(totals);
  const hasMacroTargets = MACROS.every((m) => (profile[m.target] ?? 0) > 0);

  return (
    <section aria-labelledby="today-heading" className="glass-strong animate-rise rounded-[2rem] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 id="today-heading" className="text-sm font-semibold text-muted-foreground">
            {status.hasTarget ? (status.over > 0 ? "Over today's target" : "Calories left today") : "Eaten today"}
          </h2>
          <p className="mt-1 font-display text-[2.6rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums">
            {(status.hasTarget ? (status.over > 0 ? status.over : status.left) : totals.kcal).toLocaleString()}
            <span className="ml-1.5 text-base font-semibold tracking-normal text-muted-foreground">kcal</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground tabular-nums">
            {status.hasTarget ? (
              <>
                {totals.kcal.toLocaleString()} eaten · {target!.toLocaleString()} goal
              </>
            ) : (
              <Link to="/profile" className="inline-flex items-center gap-0.5 font-semibold text-coral-deep">
                Set a daily target <ChevronRight className="size-4" />
              </Link>
            )}
          </p>
        </div>
        <Ring
          value={status.progress}
          size={108}
          stroke={11}
          color={status.over > 0 ? "var(--color-butter)" : "var(--color-calories)"}
          label={status.hasTarget ? `${Math.round(status.progress * 100)}% of daily calories` : "No calorie target set"}
        >
          <div className="flex flex-col items-center">
            <span className="grid size-10 place-items-center rounded-full bg-peach text-coral-deep">
              <Flame className="size-5" strokeWidth={2.2} />
            </span>
            {status.hasTarget && (
              <span className="mt-1 text-xs font-bold tabular-nums">{Math.round(status.progress * 100)}%</span>
            )}
          </div>
        </Ring>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {MACROS.map((m) => {
          const eaten = totals[m.key];
          const goal = profile[m.target];
          const pct = hasMacroTargets && goal ? Math.round((eaten / goal) * 100) : split[m.key];
          return (
            <div key={m.key} className="flex flex-col items-center rounded-3xl bg-card/80 px-2 py-3.5 shadow-soft">
              <Ring value={pct / 100} size={58} stroke={6} color={m.color} label={`${m.label} ${pct}%`}>
                <span className="text-[13px] font-bold tabular-nums">{pct}%</span>
              </Ring>
              <span className="mt-2 text-[13px] font-semibold">{m.label}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {Math.round(eaten)}
                {hasMacroTargets && goal ? ` / ${goal}` : ""} g
              </span>
            </div>
          );
        })}
      </div>
      {!hasMacroTargets && totals.kcal > 0 && (
        <p className="mt-2 text-center text-xs text-muted-foreground">Percentages show each nutrient's share of today's calories.</p>
      )}

      <div className="mt-4 flex items-center gap-3 rounded-3xl bg-peach/70 px-3 py-2.5">
        <Mascot mood={status.progress >= 1 ? "celebrate" : "happy"} size={40} />
        <p className="text-sm font-medium leading-snug">{mascotLine(meals.length, status.progress, status.hasTarget)}</p>
      </div>
    </section>
  );
}
