import { motion } from "framer-motion";
import {
  Award,
  CalendarCheck,
  Check,
  Droplets,
  Flame,
  Lock,
  Sparkles,
  Utensils,
} from "lucide-react";
import { Ring } from "@/components/bitey/NutritionRing";
import { Mascot } from "@/components/bitey/Mascot";
import type { Badge, DayStat, Mission } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import badgeFirstBite from "@/assets/badges/badge-first-bite.webp.asset.json";
import badgeTenMeals from "@/assets/badges/badge-ten-meals.webp.asset.json";
import badgeStreak3 from "@/assets/badges/badge-streak-3.webp.asset.json";
import badgeStreak7 from "@/assets/badges/badge-streak-7.webp.asset.json";
import badgeHydration from "@/assets/badges/badge-hydration.webp.asset.json";
import badgeExplorer from "@/assets/badges/badge-explorer.webp.asset.json";
import badgeLevel5 from "@/assets/badges/badge-level-5.webp.asset.json";
import badgeFifty from "@/assets/badges/badge-fifty.webp.asset.json";

export function StatTiles({ streak, daysLogged, days, avgKcal }: { streak: number; daysLogged: number; days: number; avgKcal: number }) {
  const tiles = [
    { icon: Flame, tone: "bg-peach text-coral-deep", value: streak, label: streak === 1 ? "day streak" : "day streak" },
    { icon: CalendarCheck, tone: "bg-leaf/25 text-leaf-deep", value: daysLogged, label: `of ${days} days logged` },
    { icon: Utensils, tone: "bg-sky text-sky-deep", value: avgKcal, label: "avg kcal / day" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5 animate-rise [animation-delay:40ms]">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-3xl border border-glass-border bg-card/90 px-3 py-4 shadow-soft">
          <span className={cn("grid size-9 place-items-center rounded-2xl", t.tone)}>
            <t.icon className="size-[18px]" strokeWidth={2.2} />
          </span>
          <p className="mt-3 font-display text-2xl font-extrabold leading-none tracking-[-0.03em]">
            <AnimatedNumber value={t.value} />
          </p>
          <p className="mt-1 text-xs leading-tight text-muted-foreground">{t.label}</p>
        </div>
      ))}
    </div>
  );
}

export function MacroSplit({ protein, fat, carbs }: { protein: number; fat: number; carbs: number }) {
  const e = { protein: protein * 4, fat: fat * 9, carbs: carbs * 4 };
  const total = e.protein + e.fat + e.carbs;
  const parts = [
    { key: "protein", label: "Protein", g: protein, pct: total ? (e.protein / total) * 100 : 0, c: "bg-protein" },
    { key: "fat", label: "Fat", g: fat, pct: total ? (e.fat / total) * 100 : 0, c: "bg-fat" },
    { key: "carbs", label: "Carbs", g: carbs, pct: total ? (e.carbs / total) * 100 : 0, c: "bg-carbs" },
  ];
  return (
    <section aria-labelledby="macro-heading" className="glass animate-rise rounded-[2rem] p-5 [animation-delay:120ms]">
      <h2 id="macro-heading" className="text-heading">Average plate</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Where your calories came from, on days you logged.</p>
      {total === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Log a few meals to see your balance.</p>
      ) : (
        <>
          <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-foreground/[0.06]">
            {parts.map((p, i) => (
              <motion.div
                key={p.key}
                className={cn("h-full", p.c, i > 0 && "border-l-2 border-card")}
                initial={{ width: 0 }}
                animate={{ width: `${p.pct}%` }}
                transition={{ type: "spring", stiffness: 90, damping: 20, delay: i * 0.08 }}
              />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {parts.map((p) => (
              <div key={p.key}>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span className={cn("size-2 rounded-full", p.c)} />
                  {p.label}
                </span>
                <p className="mt-0.5 text-lg font-extrabold leading-tight">
                  <AnimatedNumber value={p.pct} />%
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">{p.g} g / day</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function WaterChart({ series, targetMl, dense }: { series: DayStat[]; targetMl: number; dense: boolean }) {
  const met = series.filter((s) => s.waterMl >= targetMl).length;
  const max = Math.max(targetMl, ...series.map((s) => s.waterMl));
  return (
    <section aria-labelledby="water-p-heading" className="glass animate-rise rounded-[2rem] p-5 [animation-delay:160ms]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="water-p-heading" className="text-heading">Hydration</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Goal reached on <strong className="text-foreground">{met}</strong> of {series.length} days
          </p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-sky text-sky-deep">
          <Droplets className="size-5" />
        </span>
      </div>
      <div className={cn("mt-4 flex h-20 items-end", dense ? "gap-[3px]" : "gap-2.5")} role="img" aria-label={`Water goal reached on ${met} of ${series.length} days`}>
        {series.map((s, i) => (
          <motion.span
            key={s.key}
            className={cn("block min-w-0 flex-1 rounded-t-md", s.waterMl >= targetMl ? "bg-sky-deep" : "bg-sky-deep/35")}
            initial={{ height: 0 }}
            animate={{ height: s.waterMl > 0 ? `${Math.max(6, (s.waterMl / max) * 100)}%` : "3px" }}
            transition={{ type: "spring", stiffness: 140, damping: 18, delay: i * (dense ? 0.01 : 0.035) }}
          />
        ))}
      </div>
    </section>
  );
}

export function LevelCard({ level, xp, intoLevel, needed }: { level: number; xp: number; intoLevel: number; needed: number }) {
  return (
    <section aria-labelledby="level-heading" className="glass-strong animate-rise flex items-center gap-4 rounded-[2rem] p-5 [animation-delay:60ms]">
      <Ring value={intoLevel / needed} size={92} stroke={9} color="var(--color-coral-deep)" label={`Level ${level}, ${intoLevel} of ${needed} XP`}>
        <span className="flex flex-col items-center leading-none">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Level</span>
          <span className="font-display text-2xl font-extrabold">{level}</span>
        </span>
      </Ring>
      <div className="min-w-0 flex-1">
        <h2 id="level-heading" className="text-heading">
          <AnimatedNumber value={xp} /> XP
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {needed - intoLevel} XP to level {level + 1}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">+10 per meal · +2 per glass of water</p>
      </div>
      <Mascot mood="happy" size={56} className="hidden sm:inline-flex" />
    </section>
  );
}

export function Missions({ missions, weekLogged }: { missions: Mission[]; weekLogged: number }) {
  const done = missions.filter((m) => m.done).length;
  const weekGoal = 5;
  return (
    <section aria-labelledby="missions-heading" className="glass animate-rise rounded-[2rem] p-5 [animation-delay:100ms]">
      <div className="flex items-baseline justify-between">
        <h2 id="missions-heading" className="text-heading">Today's missions</h2>
        <span className="text-sm font-semibold text-muted-foreground tabular-nums">
          {done}/{missions.length}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {missions.map((m) => (
          <li key={m.id} className={cn("flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors", m.done ? "bg-leaf/20" : "bg-card/80")}>
            <motion.span
              className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2", m.done ? "border-leaf-deep bg-leaf-deep text-primary-foreground" : "border-foreground/15")}
              initial={false}
              animate={{ scale: m.done ? [1, 1.25, 1] : 1 }}
              transition={{ duration: 0.4 }}
            >
              {m.done && <Check className="size-4" strokeWidth={3} />}
            </motion.span>
            <span className={cn("min-w-0 flex-1 text-sm font-medium", m.done && "text-muted-foreground line-through decoration-2")}>{m.label}</span>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
              {Math.round(m.current)}/{m.goal}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-2xl bg-peach/70 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Weekly challenge: log on {weekGoal} days</p>
          <span className="text-sm font-bold tabular-nums">
            {Math.min(weekLogged, weekGoal)}/{weekGoal}
          </span>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {Array.from({ length: weekGoal }, (_, i) => (
            <motion.span
              key={i}
              className="h-2 flex-1 rounded-full"
              initial={false}
              animate={{ backgroundColor: i < weekLogged ? "var(--color-coral-deep)" : "color-mix(in oklab, var(--color-foreground) 10%, transparent)" }}
              transition={{ delay: i * 0.06 }}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {weekLogged >= weekGoal ? "Challenge complete. Brilliant week!" : "Any meal counts. Resets every Monday."}
        </p>
      </div>
    </section>
  );
}

const BADGE_ART: Record<string, string> = {
  "first-bite": badgeFirstBite.url,
  "ten-meals": badgeTenMeals.url,
  "streak-3": badgeStreak3.url,
  "streak-7": badgeStreak7.url,
  hydration: badgeHydration.url,
  explorer: badgeExplorer.url,
  "level-5": badgeLevel5.url,
  fifty: badgeFifty.url,
};

export function Badges({ list, fresh }: { list: Badge[]; fresh: Set<string> }) {
  const earned = list.filter((b) => b.earned).length;
  return (
    <section aria-labelledby="badges-heading" className="animate-rise [animation-delay:180ms]">
      <div className="flex items-baseline justify-between">
        <h2 id="badges-heading" className="text-heading">Badges</h2>
        <span className="text-sm font-semibold text-muted-foreground tabular-nums">
          {earned} of {list.length}
        </span>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3">
        {list.map((b, i) => {
          const art = BADGE_ART[b.id];
          return (
            <motion.li
              key={b.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, scale: fresh.has(b.id) ? [1, 1.05, 1] : 1 }}
              transition={{ delay: i * 0.04, duration: 0.45 }}
              className={cn(
                "relative flex min-h-[5.5rem] items-center gap-2 rounded-[1.5rem] border border-glass-border bg-card/90 py-3 pl-2 pr-8 shadow-soft sm:gap-3 sm:rounded-[1.75rem] sm:py-4 sm:pl-3 sm:pr-10",
                fresh.has(b.id) && "animate-flash",
              )}
            >
              <span className="grid size-14 shrink-0 place-items-center sm:size-20">
                {art ? (
                  <img
                    src={art}
                    alt=""
                    width={80}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-contain drop-shadow-[0_6px_8px_color-mix(in_oklab,var(--color-foreground)_14%,transparent)]"
                  />
                ) : (
                  <Award className="size-8 text-coral-deep" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold leading-tight sm:text-[15px]">{b.label}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground sm:text-[13px]">{b.hint}</span>
                {!b.earned && b.goal > 1 && b.current > 0 && (
                  <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-foreground/[0.07]" aria-hidden>
                    <motion.span
                      className="block h-full rounded-full bg-coral"
                      initial={{ width: 0 }}
                      animate={{ width: `${(b.current / b.goal) * 100}%` }}
                      transition={{ type: "spring", stiffness: 90, damping: 20 }}
                    />
                  </span>
                )}
              </span>
              <span className="absolute right-2.5 top-3 sm:right-3.5 sm:top-4">
                {b.earned ? (
                  <span className="grid size-5 place-items-center rounded-full bg-leaf-deep text-primary-foreground">
                    <Check className="size-3" strokeWidth={3} />
                    <span className="sr-only">Earned</span>
                  </span>
                ) : (
                  <>
                    <Lock className="size-4 text-muted-foreground" strokeWidth={2.2} aria-hidden />
                    <span className="sr-only">Locked</span>
                  </>
                )}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

export function Insights({ lines }: { lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <section aria-labelledby="insights-heading" className="glass animate-rise rounded-[2rem] p-5 [animation-delay:200ms]">
      <div className="flex items-center gap-3">
        <Mascot mood="think" size={44} />
        <h2 id="insights-heading" className="text-heading">BITEY noticed</h2>
      </div>
      <ul className="mt-3 space-y-2.5">
        {lines.map((l) => (
          <li key={l} className="flex gap-2.5 text-sm leading-relaxed">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-coral-deep" />
            <span>{l}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
