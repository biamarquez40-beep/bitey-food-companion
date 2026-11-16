import { Apple, Beef, Carrot, CupSoda, Fish, Milk, Nut, Package, Salad, Wheat, type LucideIcon } from "lucide-react";
import type { FoodRecord } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

const SOURCE_SHORT = { fao: "FAO", usda: "USDA", off: "Open Food Facts" } as const;

function iconFor(food: FoodRecord): { icon: LucideIcon; tone: string } {
  const g = `${food.group ?? ""} ${food.name}`.toLowerCase();
  if (food.source === "off") return { icon: Package, tone: "bg-lavender text-foreground" };
  if (/fish|seafood|shrimp|crab|tilapia|mackerel/.test(g)) return { icon: Fish, tone: "bg-sky text-sky-deep" };
  if (/meat|poultry|chicken|beef|goat|pork|egg/.test(g)) return { icon: Beef, tone: "bg-peach text-coral-deep" };
  if (/milk|dairy|yog|cheese/.test(g)) return { icon: Milk, tone: "bg-sky text-sky-deep" };
  if (/beverage|drink|juice/.test(g)) return { icon: CupSoda, tone: "bg-sky text-sky-deep" };
  if (/fruit/.test(g)) return { icon: Apple, tone: "bg-peach text-coral-deep" };
  if (/nut|seed|legume|bean/.test(g)) return { icon: Nut, tone: "bg-butter/30 text-foreground" };
  if (/vegetable|leaf/.test(g)) return { icon: Salad, tone: "bg-leaf/25 text-leaf-deep" };
  if (/root|tuber|yam|cassava/.test(g)) return { icon: Carrot, tone: "bg-butter/30 text-foreground" };
  if (/cereal|grain|bread|rice|baked/.test(g)) return { icon: Wheat, tone: "bg-butter/30 text-foreground" };
  return { icon: Salad, tone: "bg-leaf/25 text-leaf-deep" };
}

export function FoodThumb({ food, size = "md" }: { food: FoodRecord; size?: "md" | "lg" }) {
  const { icon: Icon, tone } = iconFor(food);
  const cls = size === "lg" ? "size-20 rounded-[1.5rem]" : "size-12 rounded-2xl";
  if (food.imageUrl)
    return (
      <span className={cn("grid shrink-0 place-items-center overflow-hidden bg-card shadow-soft", cls)}>
        <img src={food.imageUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
      </span>
    );
  return (
    <span className={cn("grid shrink-0 place-items-center", tone, cls)}>
      <Icon className={size === "lg" ? "size-8" : "size-5"} strokeWidth={2} />
    </span>
  );
}

export function FoodRow({ food, onOpen }: { food: FoodRecord; onOpen: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="press flex w-full items-center gap-3.5 rounded-3xl border border-glass-border bg-card/90 p-3 text-left shadow-soft hover:shadow-float"
      >
        <FoodThumb food={food} />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[15px] font-semibold leading-snug">{food.name}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {[food.brand, SOURCE_SHORT[food.source]].filter(Boolean).join(" · ")} · per 100 g
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-[15px] font-bold tabular-nums">{food.per100g.kcal}</span>
          <span className="block text-[11px] text-muted-foreground">kcal</span>
        </span>
      </button>
    </li>
  );
}
