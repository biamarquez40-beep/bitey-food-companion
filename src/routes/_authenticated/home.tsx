import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";
import { BrowseTypes } from "@/components/bitey/home/BrowseTypes";
import { MealPicks } from "@/components/bitey/home/MealPicks";
import { TodayMeals } from "@/components/bitey/home/TodayMeals";
import { TodaySummary } from "@/components/bitey/home/TodaySummary";
import { WaterCard } from "@/components/bitey/home/WaterCard";
import { PhotoCardRowSkeleton, SummarySkeleton, TodayMealsSkeleton, WaterSkeleton } from "@/components/bitey/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { greeting } from "@/lib/home";
import { levelFromXp } from "@/lib/nutrition";
import { useProfile, useTodayMeals, useTodayWater } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({
    meta: [
      { title: "Home — BITEY" },
      { name: "description", content: "Your BITEY home: today's calories, water, meals and smart meal picks at a glance." },
      { property: "og:title", content: "Home — BITEY" },
      { property: "og:description", content: "Your BITEY home: today's calories, water, meals and smart meal picks at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const profile = useProfile();
  const meals = useTodayMeals();
  const water = useTodayWater();

  return (
    <AppShell>
      <HomeHeader name={profile.data?.display_name} xp={profile.data?.xp ?? 0} loaded={!!profile.data} />
      <CravingSearch />

      {profile.isError || meals.isError || water.isError ? (
        <div className="glass mt-6 rounded-[2rem] p-6 text-center">
          <Mascot mood="think" size={64} />
          <p className="mt-3 font-semibold">Your day couldn't load right now</p>
          <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
          <button
            type="button"
            onClick={() => {
              profile.refetch();
              meals.refetch();
              water.refetch();
            }}
            className="press mt-4 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-float"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-8">
          <div className="space-y-5">
            {profile.data && meals.data ? (
              <TodaySummary profile={profile.data} meals={meals.data} />
            ) : (
              <SummarySkeleton />
            )}
            {profile.data && water.data ? (
              <WaterCard logs={water.data} targetMl={profile.data.water_target_ml} />
            ) : (
              <WaterSkeleton />
            )}
          </div>

          <div className="min-w-0 space-y-7">
            <BrowseTypes />
            {profile.data ? <MealPicks profile={profile.data} /> : <div className="space-y-3"><Skeleton className="h-5 w-40" /><div className="flex gap-3.5 overflow-hidden"><PhotoCardRowSkeleton cardClassName="h-[268px] w-[212px]" /></div></div>}
          </div>

          <div className="lg:col-span-2">
            {meals.data ? <TodayMeals meals={meals.data} /> : <TodayMealsSkeleton />}
          </div>
        </div>
      )}
    </AppShell>
  );
}

function HomeHeader({ name, xp, loaded }: { name: string | null | undefined; xp: number; loaded: boolean }) {
  const first = name?.trim().split(/\s+/)[0];
  const lvl = levelFromXp(xp);
  return (
    <header className="flex items-center justify-between gap-3 animate-rise">
      <div className="flex min-w-0 items-center gap-3">
        <Mascot mood="wave" size={48} priority />
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{greeting()}</p>
          <p className="truncate text-lg font-bold leading-tight">{first ? `${first}` : "Hello there"}</p>
        </div>
      </div>
      {!loaded ? (
        <Skeleton className="h-11 w-28 rounded-full" />
      ) : (
        <Link
          to="/progress"
          aria-label={`Level ${lvl.level}, ${xp} XP. See your progress`}
          className="press glass flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5"
        >
          <span className="grid size-8 place-items-center rounded-full bg-peach text-coral-deep">
            <Sparkles className="size-4" strokeWidth={2.2} />
          </span>
          <span className="leading-tight">
            <span className="block text-xs font-bold">Level {lvl.level}</span>
            <span className="block h-1 w-14 overflow-hidden rounded-full bg-foreground/10">
              <span className="block h-full rounded-full bg-coral-deep" style={{ width: `${Math.round(lvl.progress * 100)}%` }} />
            </span>
          </span>
        </Link>
      )}
    </header>
  );
}

function CravingSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate({ to: "/discover", search: term ? { q: term } : {} });
  };
  return (
    <section className="mt-6 animate-rise [animation-delay:40ms]">
      <h1 className="text-title max-w-md">What are you craving today, buddy?</h1>
      <form onSubmit={submit} role="search" className="mt-4">
        <label className="glass-strong flex items-center gap-3 rounded-full py-2 pl-5 pr-2 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search jollof, oats, plantain…"
            aria-label="Search foods"
            className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" className="press shrink-0 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
            Search
          </button>
        </label>
      </form>
    </section>
  );
}
