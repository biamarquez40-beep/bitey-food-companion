import { Loading } from "@/components/bitey/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { MacroRing, Ring } from "@/components/bitey/NutritionRing";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { portionOptions } from "@/lib/discover";
import { getFood } from "@/lib/foods.functions";
import { macroEnergySplit, MEAL_TYPES, scaleNutrients, SOURCE_LABEL, suggestMealType, XP_PER_MEAL, type FoodRecord, type MealType } from "@/lib/nutrition";
import { useAddMeal } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { FoodThumb } from "./FoodRow";

const EXTRA = [
  { k: "fiber", label: "Fibre", unit: "g" },
  { k: "sugar", label: "Sugars", unit: "g" },
  { k: "satFat", label: "Saturated fat", unit: "g" },
  { k: "sodium", label: "Sodium", unit: "mg" },
  { k: "potassium", label: "Potassium", unit: "mg" },
  { k: "calcium", label: "Calcium", unit: "mg" },
  { k: "iron", label: "Iron", unit: "mg" },
  { k: "vitC", label: "Vitamin C", unit: "mg" },
] as const;

export function FoodDetail({ food, onDone }: { food: FoodRecord; onDone: () => void }) {
  // FAO records carry no serving sizes; USDA/OFF lookups add real portions.
  const extra = useQuery({
    queryKey: ["food", food.source, food.id],
    queryFn: () => getFood({ data: { source: food.source, id: food.id } }),
    enabled: food.source !== "fao",
    staleTime: 10 * 60_000,
  });
  const options = useMemo(() => portionOptions(food, extra.data?.portions ?? []), [food, extra.data]);
  const [grams, setGrams] = useState<number>(() => (food.servingSizeG ? Math.round(food.servingSizeG) : 100));
  const [mealType, setMealType] = useState<MealType>(suggestMealType());
  const add = useAddMeal();

  const n = scaleNutrients(food.per100g, grams);
  const split = macroEnergySplit(n);
  const step = grams >= 200 ? 25 : 10;

  const log = () =>
    add.mutate(
      {
        name: food.brand ? `${food.name} (${food.brand})` : food.name,
        mealType,
        source: "search",
        xp: XP_PER_MEAL,
        totals: n,
        items: [{ name: food.name, source: food.source, sourceId: food.id, grams, estimated: false, nutrients: n }],
      },
      {
        onSuccess: () => {
          toast.success(`Added to ${mealType}. +${XP_PER_MEAL} XP`);
          onDone();
        },
        onError: () => toast.error("Couldn't add this food. Please try again."),
      },
    );

  return (
    <div className="overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3 sm:px-6">
      <div className="flex items-center gap-4">
        <FoodThumb food={food} size="lg" />
        <div className="min-w-0">
          <DrawerTitle className="text-heading leading-tight">{food.name}</DrawerTitle>
          <DrawerDescription className="mt-1 text-sm text-muted-foreground">
            {[food.brand, food.group].filter(Boolean).join(" · ") || SOURCE_LABEL[food.source]}
          </DrawerDescription>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-5">
        <Ring value={1} size={112} stroke={11} color="var(--color-calories)" label={`${n.kcal} kcal`}>
          <span className="flex flex-col items-center leading-none">
            <span className="font-display text-[1.7rem] font-extrabold tabular-nums">{n.kcal}</span>
            <span className="mt-1 text-xs text-muted-foreground">kcal</span>
          </span>
        </Ring>
        <div className="grid flex-1 grid-cols-3 gap-1">
          <MacroRing macro="protein" grams={n.protein} percent={split.protein} size={64} />
          <MacroRing macro="fat" grams={n.fat} percent={split.fat} size={64} />
          <MacroRing macro="carbs" grams={n.carbs} percent={split.carbs} size={64} />
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Percentages show each nutrient's share of the calories.</p>

      <h3 className="mt-6 text-sm font-bold">How much?</h3>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          aria-label="Less"
          onClick={() => setGrams((g) => Math.max(5, g - step))}
          className="press grid size-11 shrink-0 place-items-center rounded-full bg-card shadow-soft"
        >
          <Minus className="size-4" />
        </button>
        <label className="flex h-12 flex-1 items-center justify-center gap-1 rounded-2xl border bg-card px-3">
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={2000}
            value={grams}
            onChange={(e) => setGrams(Math.max(0, Math.min(2000, Number(e.target.value) || 0)))}
            aria-label="Amount in grams"
            className="w-20 bg-transparent text-center text-lg font-bold tabular-nums outline-none"
          />
          <span className="text-sm text-muted-foreground">g</span>
        </label>
        <button
          type="button"
          aria-label="More"
          onClick={() => setGrams((g) => Math.min(2000, g + step))}
          className="press grid size-11 shrink-0 place-items-center rounded-full bg-card shadow-soft"
        >
          <Plus className="size-4" />
        </button>
      </div>
      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {options.map((o) => (
          <button
            key={o.grams}
            type="button"
            aria-pressed={grams === o.grams}
            onClick={() => setGrams(o.grams)}
            className={cn(
              "press shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium",
              grams === o.grams ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {o.label}
            {!/^\d+ g$/.test(o.label) && <span className="opacity-70"> · {o.grams} g</span>}
          </button>
        ))}
        {extra.isFetching && !extra.data && <Loading label="Loading serving sizes" className="shrink-0"><Skeleton className="h-9 w-24 rounded-full" /></Loading>}
      </div>

      {EXTRA.some((e) => typeof n[e.k] === "number") && (
        <>
          <h3 className="mt-6 text-sm font-bold">More nutrients</h3>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 rounded-2xl border bg-card px-4 py-1">
            {EXTRA.filter((e) => typeof n[e.k] === "number").map((e) => (
              <div key={e.k} className="flex items-center justify-between border-b border-border/60 py-2 text-sm last:border-0 [&:nth-last-child(2):nth-child(odd)]:border-0">
                <dt className="text-muted-foreground">{e.label}</dt>
                <dd className="font-semibold tabular-nums">
                  {n[e.k]} {e.unit}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}

      <h3 className="mt-6 text-sm font-bold">Add to</h3>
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
        disabled={add.isPending || grams <= 0}
        className="press mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-4 text-[15px] font-semibold text-primary-foreground shadow-float disabled:opacity-60"
      >
        {add.isPending && <Loader2 className="size-4 animate-spin" />}
        Add food · {n.kcal} kcal
      </button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Nutrition from {SOURCE_LABEL[food.source]}, per 100 g scaled to your amount.
      </p>
    </div>
  );
}
