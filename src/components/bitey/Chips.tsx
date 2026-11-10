import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  multiple = false,
}: {
  options: { value: T; label: string; hint?: string }[];
  value: T[];
  onChange: (v: T[]) => void;
  multiple?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => {
              if (multiple) onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value]);
              else onChange([o.value]);
            }}
            className={cn(
              "press inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium",
              on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted",
            )}
          >
            {on && <Check className="size-4" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function OptionCards<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; hint?: string; icon?: React.ReactNode }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "press flex items-center gap-3.5 rounded-3xl border p-4 text-left",
              on ? "border-primary bg-card shadow-float ring-2 ring-primary" : "border-border bg-card/80 hover:bg-card",
            )}
          >
            {o.icon && <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-peach text-coral-deep">{o.icon}</span>}
            <span className="min-w-0">
              <span className="block font-semibold">{o.label}</span>
              {o.hint && <span className="mt-0.5 block text-sm text-muted-foreground">{o.hint}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const DIET_OPTIONS = [
  { value: "none", label: "No restrictions" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "halal", label: "Halal" },
  { value: "low_carb", label: "Low carb" },
  { value: "high_protein", label: "High protein" },
];

export const CUISINE_OPTIONS = [
  { value: "nigerian", label: "Nigerian" },
  { value: "west_african", label: "West African" },
  { value: "east_african", label: "East African" },
  { value: "asian", label: "Asian" },
  { value: "european", label: "European" },
  { value: "american", label: "American" },
  { value: "middle_eastern", label: "Middle Eastern" },
  { value: "latin_american", label: "Latin American" },
];

export const ALLERGY_OPTIONS = [
  { value: "gluten", label: "Gluten" },
  { value: "dairy", label: "Dairy" },
  { value: "egg", label: "Egg" },
  { value: "peanuts", label: "Peanuts" },
  { value: "tree_nuts", label: "Tree nuts" },
  { value: "fish", label: "Fish" },
  { value: "shellfish", label: "Shellfish" },
  { value: "soy", label: "Soy" },
  { value: "sesame", label: "Sesame" },
];

export const GOAL_LABEL: Record<string, string> = {
  lose: "Lose weight gently",
  maintain: "Maintain my weight",
  gain: "Build & gain",
  eat_healthier: "Simply eat healthier",
};

export const ACTIVITY_OPTIONS = [
  { value: "sedentary", label: "Mostly sitting", hint: "Desk job, little exercise" },
  { value: "light", label: "Lightly active", hint: "Walks, light exercise 1–3×/week" },
  { value: "moderate", label: "Active", hint: "Exercise 3–5×/week" },
  { value: "active", label: "Very active", hint: "Hard exercise 6–7×/week" },
  { value: "very_active", label: "Athlete", hint: "Physical job or twice-daily training" },
] as const;
