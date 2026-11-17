import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Flame, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FOOD_IMAGES } from "@/components/bitey/food-images";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { getMealIdeas, type MealIdeaResult } from "@/lib/foods.functions";
import { ideasForProfile, MEAL_IDEAS, type MealIdea } from "@/lib/meal-ideas";
import { MEAL_TYPES, SOURCE_LABEL, suggestMealType, XP_PER_MEAL, type MealType } from "@/lib/nutrition";
import { useAddMeal, type Profile } from "@/lib/queries";
import { cn } from "@/lib/utils";

export type Pick = { idea: MealIdea; result: MealIdeaResult };

export function MealPicks({ profile }: { profile: Profile }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["meal-ideas"],
    queryFn: () => getMealIdeas(),
    staleTime: Infinity,
  });
  const [open, setOpen] = useState<Pick | null>(null);

  const allowed = ideasForProfile(MEAL_IDEAS, { diet: profile.diet_preferences, allergies: profile.allergies });
  const picks: Pick[] = allowed
    .map((idea) => ({ idea, result: data?.ideas.find((r) => r.id === idea.id) }))
    .filter((p): p is Pick => !!p.result);

  return (
    <section aria-labelledby="picks-heading" className="animate-rise [animation-delay:160ms]">
      <div className="flex items-baseline justify-between">
        <h2 id="picks-heading" className="text-heading">Smart meal picks</h2>
        <Link to="/discover" className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-foreground">
          More <ChevronRight className="size-4" />
        </Link>
      </div>
      <p className="mt-0.5 text-sm text-muted-foreground">Chosen for your diet and allergies.</p>

      <div className="no-scrollbar -mx-5 mt-3 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {isLoading &&
          Array.from({ length: 3 }, (_, i) => <div key={i} className="h-[268px] w-[212px] shrink-0 animate-pulse rounded-[1.75rem] bg-card/70" />)}
        {isError && <p className="py-6 text-sm text-muted-foreground">Meal ideas couldn't load right now.</p>}
        {!isLoading && !isError && picks.length === 0 && (
          <p className="py-6 text-sm text-muted-foreground">No picks match your allergies and diet yet. Try Discover to search foods.</p>
        )}
        {picks.map((p) => (
          <button
            key={p.idea.id}
            type="button"
            onClick={() => setOpen(p)}
            className="press group flex w-[212px] shrink-0 snap-start flex-col rounded-[1.75rem] border border-glass-border bg-card/90 p-4 text-left shadow-soft hover:shadow-float"
          >
            <span className="line-clamp-2 min-h-[2.5rem] text-center text-[15px] font-semibold leading-tight">{p.idea.title}</span>
            <span className="mx-auto mt-3 block size-[150px] overflow-hidden rounded-full shadow-float">
              <img
                src={FOOD_IMAGES[p.idea.image]}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </span>
            <span className="mt-3 flex items-center justify-center gap-3 text-xs font-semibold tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Flame className="size-3.5 text-coral-deep" />
                {p.result.totals.kcal} kcal
              </span>
              <span className="text-muted-foreground">{Math.round(p.result.totals.protein)} g protein</span>
            </span>
          </button>
        ))}
      </div>

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-lg rounded-t-[2rem] border-glass-border">
          {open && <PickDetail pick={open} onDone={() => setOpen(null)} />}
        </DrawerContent>
      </Drawer>
    </section>
  );
}

export function PickDetail({ pick, onDone }: { pick: Pick; onDone: () => void }) {
  const { idea, result } = pick;
  const [mealType, setMealType] = useState<MealType>(suggestMealType());
  const add = useAddMeal();

  const log = () =>
    add.mutate(
      {
        name: idea.title,
        mealType,
        source: "meal_idea",
        xp: XP_PER_MEAL,
        totals: result.totals,
        items: result.components.map((c) => ({
          name: c.label,
          source: "fao",
          sourceId: c.faoId,
          grams: c.grams,
          estimated: false,
          nutrients: c.nutrients,
        })),
      },
      {
        onSuccess: () => {
          toast.success(`Logged to ${mealType}. +${XP_PER_MEAL} XP`);
          onDone();
        },
        onError: () => toast.error("Couldn't log this meal. Please try again."),
      },
    );

  const macros = [
    { label: "Protein", v: result.totals.protein, c: "bg-protein" },
    { label: "Carbs", v: result.totals.carbs, c: "bg-carbs" },
    { label: "Fat", v: result.totals.fat, c: "bg-fat" },
  ];

  return (
    <div className="overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3">
      <div className="flex items-center gap-4">
        <img src={FOOD_IMAGES[idea.image]} alt="" className="size-24 shrink-0 rounded-full object-cover shadow-float" />
        <div className="min-w-0">
          <DrawerTitle className="text-heading leading-tight">{idea.title}</DrawerTitle>
          <DrawerDescription className="mt-1 text-sm text-muted-foreground">
            {idea.subtitle} · {result.totalGrams} g
          </DrawerDescription>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2">
        <div className="rounded-2xl bg-peach px-2 py-3 text-center">
          <div className="text-lg font-extrabold tabular-nums">{result.totals.kcal}</div>
          <div className="text-[11px] font-medium text-muted-foreground">kcal</div>
        </div>
        {macros.map((m) => (
          <div key={m.label} className="rounded-2xl bg-muted px-2 py-3 text-center">
            <div className="text-lg font-extrabold tabular-nums">{Math.round(m.v)}g</div>
            <div className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <span className={cn("size-1.5 rounded-full", m.c)} />
              {m.label}
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-5 text-sm font-bold">What's in it</h3>
      <ul className="mt-2 divide-y divide-border rounded-2xl border bg-card">
        {result.components.map((c) => (
          <li key={c.faoId} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <span className="min-w-0">
              <span className="block font-medium">{c.label}</span>
              <span className="block text-xs text-muted-foreground">{c.grams} g</span>
            </span>
            <span className="shrink-0 text-xs font-semibold tabular-nums">{c.nutrients.kcal} kcal</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">Nutrition from {SOURCE_LABEL.fao}, for the amounts shown.</p>

      <h3 className="mt-5 text-sm font-bold">Log as</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {MEAL_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={mealType === t}
            onClick={() => setMealType(t)}
            className={cn(
              "press rounded-full border px-4 py-2 text-sm font-medium capitalize",
              mealType === t ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={log}
        disabled={add.isPending}
        className="press mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-[15px] font-semibold text-primary-foreground shadow-float disabled:opacity-60"
      >
        {add.isPending && <Loader2 className="size-4 animate-spin" />}
        Log this meal
      </button>
    </div>
  );
}
