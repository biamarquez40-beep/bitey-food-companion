import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion, MotionConfig } from "framer-motion";
import { toast } from "sonner";
import { AppShell } from "@/components/bitey/AppShell";
import { CalorieChart } from "@/components/bitey/progress/CalorieChart";
import { Badges, Insights, LevelCard, MacroSplit, Missions, StatTiles, WaterChart } from "@/components/bitey/progress/Cards";
import { Confetti } from "@/components/bitey/progress/Confetti";
import { supabase } from "@/integrations/supabase/client";
import { useLastLiveEvent, useLiveConnected } from "@/lib/live";
import { levelFromXp } from "@/lib/nutrition";
import {
  badges as computeBadges,
  bestStreak,
  buildDailySeries,
  currentStreak,
  dailyMissions,
  dayKey,
  insights,
  loggedAverages,
  weekDaysLogged,
} from "@/lib/progress";
import { addDays, mealsQuery, startOfDay, useProfile, waterQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/progress")({
  head: () => ({
    meta: [
      { title: "Progress — BITEY" },
      { name: "description", content: "Live calorie, macro and hydration trends, streaks, missions and badges." },
      { property: "og:title", content: "Progress — BITEY" },
      { property: "og:description", content: "Live calorie, macro and hydration trends, streaks, missions and badges." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressPage,
});

const HISTORY_DAYS = 90;
const RANGES = [
  { id: "week", label: "Week", days: 7, period: "this week" },
  { id: "month", label: "Month", days: 30, period: "in the last 30 days" },
] as const;

// Counts across all time, for badges. Lives under ["meals"] so live updates refresh it.
const mealStatsQuery = () => ({
  queryKey: ["meals", "stats"],
  queryFn: async () => {
    const { data, count, error } = await supabase.from("meal_entries").select("name", { count: "exact" }).limit(1000);
    if (error) throw error;
    return { total: count ?? data.length, distinct: new Set(data.map((m) => m.name.trim().toLowerCase())).size };
  },
});

function ProgressPage() {
  const today = startOfDay();
  const from = addDays(today, -(HISTORY_DAYS - 1));
  const profile = useProfile();
  const meals = useQuery(mealsQuery(from, addDays(today, 1)));
  const water = useQuery(waterQuery(from, addDays(today, 1)));
  const stats = useQuery(mealStatsQuery());

  const [rangeId, setRangeId] = useState<(typeof RANGES)[number]["id"]>("week");
  const range = RANGES.find((r) => r.id === rangeId)!;
  const [selected, setSelected] = useState<number | null>(null);

  const all = useMemo(() => buildDailySeries(meals.data ?? [], water.data ?? [], from, HISTORY_DAYS), [meals.data, water.data, from.getTime()]);
  const series = all.slice(-range.days);
  const sel = selected ?? series.length - 1;
  const todayStat = all[all.length - 1]!;

  const loading = !profile.data || !meals.data || !water.data;
  const error = profile.isError || meals.isError || water.isError;

  return (
    <AppShell>
      <MotionConfig reducedMotion="user">
        <header className="mb-5 flex items-end justify-between gap-3 animate-rise">
          <div>
            <h1 className="text-title">Progress</h1>
            <p className="mt-1 text-[15px] text-muted-foreground">Updates the moment you log something.</p>
          </div>
          <LiveIndicator />
        </header>

        {error ? (
          <div className="glass rounded-[2rem] p-6 text-center">
            <p className="font-semibold">Your progress couldn't load</p>
            <button
              type="button"
              onClick={() => {
                profile.refetch();
                meals.refetch();
                water.refetch();
              }}
              className="press mt-4 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-5">
            {[110, 420, 160, 220].map((h, i) => (
              <div key={i} className="animate-pulse rounded-[2rem] bg-card/70" style={{ height: h }} />
            ))}
          </div>
        ) : (
          <ProgressBody
            profile={profile.data!}
            all={all}
            series={series}
            selected={sel}
            onSelect={setSelected}
            range={range}
            onRange={(id) => {
              setRangeId(id);
              setSelected(null);
            }}
            todayStat={todayStat}
            todayMeals={(meals.data ?? []).filter((m) => dayKey(new Date(m.eaten_at)) === todayStat.key)}
            stats={stats.data}
          />
        )}
      </MotionConfig>
    </AppShell>
  );
}

type BodyProps = {
  profile: NonNullable<ReturnType<typeof useProfile>["data"]>;
  all: ReturnType<typeof buildDailySeries>;
  series: ReturnType<typeof buildDailySeries>;
  selected: number;
  onSelect: (i: number) => void;
  range: (typeof RANGES)[number];
  onRange: (id: (typeof RANGES)[number]["id"]) => void;
  todayStat: ReturnType<typeof buildDailySeries>[number];
  todayMeals: Parameters<typeof dailyMissions>[1];
  stats: { total: number; distinct: number } | undefined;
};

function ProgressBody({ profile, all, series, selected, onSelect, range, onRange, todayStat, todayMeals, stats }: BodyProps) {
  const lvl = levelFromXp(profile.xp);
  const avg = loggedAverages(series);
  const missions = dailyMissions(todayStat, todayMeals, profile);
  const badgeList = computeBadges({
    totalMeals: stats?.total ?? all.reduce((a, s) => a + s.meals, 0),
    bestStreak: bestStreak(all),
    waterGoalDays: all.filter((s) => s.waterMl >= profile.water_target_ml).length,
    distinctMeals: stats?.distinct ?? 0,
    level: lvl.level,
  });

  // Celebrate missions and badges the moment they're completed — including from another device.
  const [burst, setBurst] = useState(0);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const prevMissions = useRef<Set<string> | null>(null);
  const missionKey = missions.filter((m) => m.done).map((m) => m.id).join(",");
  useEffect(() => {
    const done = new Set(missionKey ? missionKey.split(",") : []);
    if (prevMissions.current) {
      const newly = [...done].filter((id) => !prevMissions.current!.has(id));
      if (newly.length) {
        const m = missions.find((x) => x.id === newly[0]);
        toast.success(`Mission complete: ${m?.label ?? "nice one"}!`);
        setBurst((b) => b + 1);
      }
    }
    prevMissions.current = done;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missionKey]);

  const badgeKey = badgeList.filter((b) => b.earned).map((b) => b.id).join(",");
  useEffect(() => {
    if (!stats) return; // wait for all-time counts so we don't celebrate a partial picture
    const earned = badgeKey ? badgeKey.split(",") : [];
    const storeKey = `bitey-badges-${profile.id}`;
    const seenRaw = localStorage.getItem(storeKey);
    const seen = new Set<string>(seenRaw ? JSON.parse(seenRaw) : []);
    const newly = earned.filter((id) => !seen.has(id));
    localStorage.setItem(storeKey, JSON.stringify(earned));
    if (seenRaw !== null && newly.length) {
      setFresh(new Set(newly));
      const b = badgeList.find((x) => x.id === newly[0]);
      toast.success(`New badge: ${b?.label}!`);
      setBurst((n) => n + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [badgeKey, !!stats, profile.id]);

  return (
    <div className="relative space-y-6">
      {burst > 0 && <Confetti key={burst} />}

      <RangeToggle value={range.id} onChange={onRange} />

      <StatTiles streak={currentStreak(all)} daysLogged={avg.daysLogged} days={range.days} avgKcal={avg.kcal} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-6">
          <CalorieChart series={series} selected={selected} onSelect={onSelect} profile={profile} todayKey={todayStat.key} />
          <MacroSplit protein={avg.protein} fat={avg.fat} carbs={avg.carbs} />
          <WaterChart series={series} targetMl={profile.water_target_ml} dense={series.length > 10} />
        </div>
        <div className="space-y-6">
          <LevelCard level={lvl.level} xp={profile.xp} intoLevel={lvl.intoLevel} needed={lvl.needed} />
          <Missions missions={missions} weekLogged={weekDaysLogged(all)} />
          <Insights lines={insights(avg, profile, range.period)} />
        </div>
      </div>

      <Badges list={badgeList} fresh={fresh} />
    </div>
  );
}

function RangeToggle({ value, onChange }: { value: string; onChange: (id: (typeof RANGES)[number]["id"]) => void }) {
  return (
    <div role="tablist" aria-label="Time range" className="glass inline-flex rounded-full p-1 animate-rise">
      {RANGES.map((r) => (
        <button
          key={r.id}
          role="tab"
          type="button"
          aria-selected={value === r.id}
          onClick={() => onChange(r.id)}
          className={cn("relative rounded-full px-5 py-2 text-sm font-semibold transition-colors", value === r.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {value === r.id && (
            <motion.span layoutId="range-pill" className="absolute inset-0 rounded-full bg-primary shadow-float" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
          )}
          <span className="relative">{r.label}</span>
        </button>
      ))}
    </div>
  );
}

function LiveIndicator() {
  const connected = useLiveConnected();
  const last = useLastLiveEvent();
  const [recent, setRecent] = useState(false);
  useEffect(() => {
    if (!last) return;
    setRecent(true);
    const t = setTimeout(() => setRecent(false), 2500);
    return () => clearTimeout(t);
  }, [last]);
  return (
    <span
      className={cn("glass inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold", recent && "animate-flash")}
      aria-live="polite"
    >
      <span className="relative flex size-2.5">
        {connected && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-leaf-deep" />}
        <span className={cn("relative size-2.5 rounded-full", connected ? "bg-leaf-deep" : "bg-muted-foreground/50")} />
      </span>
      {recent ? "Updated" : connected ? "Live" : "Connecting"}
    </span>
  );
}
