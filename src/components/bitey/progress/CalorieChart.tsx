import { motion } from "framer-motion";
import { Droplets, Utensils } from "lucide-react";
import type { DayStat } from "@/lib/progress";
import type { Profile } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";

const weekday = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });
const longDate = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "short" });

export function CalorieChart({
  series,
  selected,
  onSelect,
  profile,
  todayKey,
}: {
  series: DayStat[];
  selected: number;
  onSelect: (i: number) => void;
  profile: Profile;
  todayKey: string;
}) {
  const target = profile.daily_calorie_target ?? 0;
  const max = Math.max(500, target * 1.2, ...series.map((s) => s.kcal)) * 1.05;
  const dense = series.length > 10;
  const day = series[selected] ?? series[series.length - 1]!;

  return (
    <section aria-labelledby="cal-heading" className="glass-strong animate-rise rounded-[2rem] p-5 sm:p-6 [animation-delay:80ms]">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="cal-heading" className="text-heading">Calories</h2>
        {target > 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-0 w-4 border-t-2 border-dashed border-coral-deep/60" /> {target.toLocaleString()} goal
          </span>
        )}
      </div>

      <div className="relative mt-5 h-44" role="group" aria-label="Calories per day. Choose a day to see details.">
        {target > 0 && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-coral-deep/45"
            initial={false}
            animate={{ bottom: `${(target / max) * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        )}
        <div className={cn("flex h-full items-end", dense ? "gap-[3px]" : "gap-2.5 sm:gap-4")}>
          {series.map((s, i) => {
            const on = i === selected;
            const over = target > 0 && s.kcal > target;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={on}
                aria-label={`${longDate.format(s.date)}: ${s.kcal} kcal`}
                className="group relative flex h-full min-w-0 flex-1 items-end justify-center rounded-t-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn("absolute inset-0 rounded-xl transition-colors", on ? "bg-foreground/[0.04]" : "group-hover:bg-foreground/[0.03]")} />
                <motion.span
                  className={cn(
                    "relative block w-full",
                    dense ? "rounded-t-[4px]" : "max-w-9 rounded-t-xl rounded-b-md",
                    on ? (over ? "bg-butter" : "bg-coral-deep") : over ? "bg-butter/60" : "bg-coral/55",
                  )}
                  initial={{ height: 0 }}
                  animate={{ height: s.kcal > 0 ? `${Math.max(3, (s.kcal / max) * 100)}%` : "3px" }}
                  transition={{ type: "spring", stiffness: 140, damping: 18, delay: i * (dense ? 0.012 : 0.04) }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className={cn("mt-2 flex", dense ? "gap-[3px]" : "gap-2.5 sm:gap-4")} aria-hidden>
        {series.map((s, i) => (
          <span
            key={s.key}
            className={cn(
              "min-w-0 flex-1 text-center text-[11px] font-medium text-muted-foreground",
              i === selected && "font-bold text-foreground",
            )}
          >
            {dense ? (i % 5 === 0 || i === series.length - 1 ? s.date.getDate() : "") : s.key === todayKey ? "Today" : weekday.format(s.date)}
          </span>
        ))}
      </div>

      <DayDetail day={day} profile={profile} isToday={day.key === todayKey} />
    </section>
  );
}

function DayDetail({ day, profile, isToday }: { day: DayStat; profile: Profile; isToday: boolean }) {
  const target = profile.daily_calorie_target ?? 0;
  const pct = target > 0 ? Math.min(1, day.kcal / target) : 0;
  const macros = [
    { key: "protein", label: "Protein", v: day.protein, goal: profile.protein_target_g, c: "bg-protein" },
    { key: "fat", label: "Fat", v: day.fat, goal: profile.fat_target_g, c: "bg-fat" },
    { key: "carbs", label: "Carbs", v: day.carbs, goal: profile.carbs_target_g, c: "bg-carbs" },
  ] as const;
  const macroMax = Math.max(1, ...macros.map((m) => m.goal ?? m.v));

  return (
    <div className="mt-6 grid gap-5 border-t border-border/70 pt-5 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="flex flex-col items-center">
        <p className="mb-1 text-sm font-semibold text-muted-foreground">{isToday ? "Today" : longDate.format(day.date)}</p>
        <Gauge value={pct} hasTarget={target > 0}>
          <span className="font-display text-[2.1rem] font-extrabold leading-none tracking-[-0.03em]">
            <AnimatedNumber value={day.kcal} />
          </span>
          <span className="mt-1 text-xs font-medium text-muted-foreground">
            {target > 0 ? `of ${target.toLocaleString()} kcal` : "kcal eaten"}
          </span>
        </Gauge>
        <div className="mt-1 flex items-center gap-4 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Utensils className="size-3.5" /> {day.meals} {day.meals === 1 ? "meal" : "meals"}
          </span>
          <span className="inline-flex items-center gap-1">
            <Droplets className="size-3.5 text-sky-deep" /> {(day.waterMl / 1000).toFixed(2).replace(/\.?0+$/, "")} L
          </span>
        </div>
      </div>

      <ul className="space-y-3.5">
        {macros.map((m) => {
          const width = m.goal ? Math.min(1, m.v / m.goal) : m.v / macroMax;
          return (
            <li key={m.key}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className={cn("size-2 rounded-full", m.c)} />
                  {m.label}
                </span>
                <span className="text-muted-foreground">
                  <span className="font-bold text-foreground">
                    <AnimatedNumber value={m.v} />
                  </span>
                  {m.goal ? ` / ${m.goal}` : ""} g
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-foreground/[0.06]">
                <motion.div
                  className={cn("h-full rounded-full", m.c)}
                  initial={{ width: 0 }}
                  animate={{ width: `${width * 100}%` }}
                  transition={{ type: "spring", stiffness: 110, damping: 20 }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Gauge({ value, hasTarget, children }: { value: number; hasTarget: boolean; children: React.ReactNode }) {
  const w = 220;
  const stroke = 16;
  const r = (w - stroke) / 2;
  const d = `M ${stroke / 2} ${w / 2} A ${r} ${r} 0 0 1 ${w - stroke / 2} ${w / 2}`;
  return (
    <div className="relative" style={{ width: w, height: w / 2 + 14 }}>
      <svg width={w} height={w / 2 + stroke / 2} viewBox={`0 0 ${w} ${w / 2 + stroke / 2}`} aria-hidden>
        <path d={d} fill="none" stroke="color-mix(in oklab, var(--color-foreground) 7%, transparent)" strokeWidth={stroke} strokeLinecap="round" />
        {hasTarget && (
          <motion.path
            d={d}
            fill="none"
            stroke="var(--color-calories)"
            strokeWidth={stroke}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: Math.max(0.001, value) }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
          />
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{children}</div>
    </div>
  );
}
