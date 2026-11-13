import { Link } from "@tanstack/react-router";
import { ChevronRight, ScanLine, Search, Utensils } from "lucide-react";
import { Mascot } from "@/components/bitey/Mascot";
import { useSignedPhoto, type MealEntry } from "@/lib/queries";

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

export function TodayMeals({ meals }: { meals: MealEntry[] }) {
  return (
    <section aria-labelledby="meals-heading" className="animate-rise [animation-delay:200ms]">
      <div className="flex items-baseline justify-between">
        <h2 id="meals-heading" className="text-heading">Today's meals</h2>
        <Link to="/diary" className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-foreground">
          Food diary <ChevronRight className="size-4" />
        </Link>
      </div>

      {meals.length === 0 ? (
        <div className="glass mt-3 flex flex-col items-center rounded-[2rem] px-6 py-8 text-center">
          <Mascot mood="wave" size={72} />
          <p className="mt-3 font-semibold">Nothing logged yet today</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">Take a photo of your plate and BITEY will break it down for you.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link to="/scan" className="press inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-float">
              <ScanLine className="size-4" /> Scan a meal
            </Link>
            <Link to="/discover" className="press inline-flex items-center gap-2 rounded-full bg-card px-5 py-3 text-sm font-semibold shadow-soft">
              <Search className="size-4" /> Search foods
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {meals
            .slice()
            .reverse()
            .map((m) => (
              <MealRow key={m.id} meal={m} />
            ))}
        </ul>
      )}
    </section>
  );
}

function MealRow({ meal }: { meal: MealEntry }) {
  const photo = useSignedPhoto(meal.photo_path);
  return (
    <li>
      <Link to="/diary" className="press flex items-center gap-3.5 rounded-3xl border border-glass-border bg-card/90 p-3 shadow-soft hover:shadow-float">
        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-peach text-coral-deep">
          {photo.data ? <img src={photo.data} alt="" className="h-full w-full object-cover" /> : <Utensils className="size-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{meal.name}</span>
          <span className="mt-0.5 block text-xs capitalize text-muted-foreground">
            {meal.meal_type} · {timeFmt.format(new Date(meal.eaten_at))}
            {meal.is_estimated && <span className="normal-case"> · includes estimates</span>}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-[15px] font-bold tabular-nums">{Math.round(meal.calories)}</span>
          <span className="block text-[11px] text-muted-foreground">kcal</span>
        </span>
      </Link>
    </li>
  );
}
