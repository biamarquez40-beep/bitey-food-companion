import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ACTIVITY_OPTIONS, ALLERGY_OPTIONS, ChoiceChips, CUISINE_OPTIONS, DIET_OPTIONS, OptionCards } from "@/components/bitey/Chips";
import { calculateTargets, macrosFromCalories } from "@/lib/nutrition";
import { useUpdateProfile, type Profile } from "@/lib/queries";
import { EditSheet, Field } from "./EditSheet";

type EditorProps = { profile: Profile; open: boolean; onOpenChange: (o: boolean) => void };
type Patch = Parameters<ReturnType<typeof useUpdateProfile>["mutate"]>[0];

export const BUDGET_OPTIONS = [
  { value: "low", label: "Budget-friendly" },
  { value: "medium", label: "Moderate" },
  { value: "high", label: "Flexible" },
];
export const GOAL_OPTIONS = [
  { value: "eat_healthier", label: "Eat healthier", hint: "Better choices, no strict counting" },
  { value: "lose", label: "Lose weight gently", hint: "A kind, sustainable deficit" },
  { value: "maintain", label: "Maintain", hint: "Stay balanced and energised" },
  { value: "gain", label: "Build & gain", hint: "Fuel muscle and strength" },
];

const num = (s: string) => (s.trim() === "" ? null : Number(s));
const str = (n: number | null | undefined) => (n == null ? "" : String(n));

function useSave(onOpenChange: (o: boolean) => void) {
  const update = useUpdateProfile();
  const save = (patch: Patch, message = "Saved") =>
    update.mutate(patch, {
      onSuccess: () => {
        toast.success(message);
        onOpenChange(false);
      },
      onError: () => toast.error("Couldn't save. Please try again."),
    });
  return { save, saving: update.isPending };
}

/** Re-read the latest profile each time a sheet opens, so cancelled edits don't linger. */
function useResetOnOpen(open: boolean, reset: () => void) {
  useEffect(() => {
    if (open) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

function inRange(v: number | null, min: number, max: number) {
  return v == null || (Number.isFinite(v) && v >= min && v <= max);
}

export function PersonalDetailsEditor({ profile, open, onOpenChange }: EditorProps) {
  const { save, saving } = useSave(onOpenChange);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [location, setLocation] = useState("");
  useResetOnOpen(open, () => {
    setName(profile.display_name ?? "");
    setAge(str(profile.age));
    setSex(profile.sex ?? "");
    setLocation(profile.location ?? "");
  });
  const ageOk = inRange(num(age), 13, 110);

  return (
    <EditSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Personal details"
      description="How BITEY greets you and where you eat."
      saving={saving}
      canSave={ageOk && name.trim().length <= 60}
      onSave={() =>
        save({ display_name: name.trim() || null, age: num(age), sex: sex || null, location: location.trim() || null })
      }
    >
      <Field label="Your name" htmlFor="pd-name">
        <Input id="pd-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="e.g. Victor George" className="h-12 rounded-2xl" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Age" htmlFor="pd-age">
          <Input id="pd-age" type="number" inputMode="numeric" min={13} max={110} value={age} onChange={(e) => setAge(e.target.value)} placeholder="25" className="h-12 rounded-2xl" aria-invalid={!ageOk} />
        </Field>
        <Field label="Location" htmlFor="pd-loc">
          <Input id="pd-loc" value={location} maxLength={60} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Lagos" className="h-12 rounded-2xl" />
        </Field>
      </div>
      {!ageOk && <p className="-mt-3 text-xs text-destructive">Age should be between 13 and 110.</p>}
      <Field label="Sex" hint="Only used to calculate your energy needs.">
        <ChoiceChips
          options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]}
          value={sex ? [sex] : []}
          onChange={(v) => setSex(v[0] === sex ? "" : (v[0] ?? ""))}
        />
      </Field>
    </EditSheet>
  );
}

export function FoodPreferencesEditor({ profile, open, onOpenChange }: EditorProps) {
  const { save, saving } = useSave(onOpenChange);
  const [diet, setDiet] = useState<string[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  useResetOnOpen(open, () => {
    setDiet(profile.diet_preferences.length ? profile.diet_preferences : ["none"]);
    setCuisines(profile.cuisines);
    setBudget(profile.budget ?? "");
  });
  const onDiet = (v: string[]) => {
    const added = v.find((x) => !diet.includes(x));
    if (added === "none") return setDiet(["none"]);
    const rest = v.filter((x) => x !== "none");
    setDiet(rest.length ? rest : ["none"]);
  };

  return (
    <EditSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Food preferences"
      description="Shapes your meal picks and suggestions."
      saving={saving}
      onSave={() => save({ diet_preferences: diet.filter((d) => d !== "none"), cuisines, budget: budget || null })}
    >
      <Field label="How you eat">
        <ChoiceChips multiple options={DIET_OPTIONS} value={diet} onChange={onDiet} />
      </Field>
      <Field label="Cuisines you love">
        <ChoiceChips multiple options={CUISINE_OPTIONS} value={cuisines} onChange={setCuisines} />
      </Field>
      <Field label="Everyday food budget">
        <ChoiceChips options={BUDGET_OPTIONS} value={budget ? [budget] : []} onChange={(v) => setBudget(v[0] === budget ? "" : (v[0] ?? ""))} />
      </Field>
    </EditSheet>
  );
}

export function AllergiesEditor({ profile, open, onOpenChange }: EditorProps) {
  const { save, saving } = useSave(onOpenChange);
  const [allergies, setAllergies] = useState<string[]>([]);
  useResetOnOpen(open, () => setAllergies(profile.allergies));
  return (
    <EditSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Allergies"
      description="Meal picks that contain these are hidden. Always check labels too."
      saving={saving}
      onSave={() => save({ allergies })}
    >
      <ChoiceChips multiple options={ALLERGY_OPTIONS} value={allergies} onChange={setAllergies} />
    </EditSheet>
  );
}

export function GoalBodyEditor({ profile, open, onOpenChange }: EditorProps) {
  const { save, saving } = useSave(onOpenChange);
  const [goal, setGoal] = useState<string | null>(null);
  const [activity, setActivity] = useState<string | null>(null);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  useResetOnOpen(open, () => {
    setGoal(profile.goal);
    setActivity(profile.activity_level);
    setHeight(str(profile.height_cm));
    setWeight(str(profile.weight_kg));
  });
  const ok = inRange(num(height), 100, 250) && inRange(num(weight), 30, 300);

  return (
    <EditSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Goal & body"
      description="Your main goal, how active you are, and your current measurements."
      saving={saving}
      canSave={ok}
      onSave={() => save({ goal, activity_level: activity, height_cm: num(height), weight_kg: num(weight) })}
    >
      <Field label="Main goal">
        <OptionCards options={GOAL_OPTIONS} value={goal} onChange={setGoal} />
      </Field>
      <Field label="Activity level">
        <OptionCards options={ACTIVITY_OPTIONS.map((o) => ({ ...o }))} value={activity} onChange={setActivity} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Height (cm)" htmlFor="gb-h">
          <Input id="gb-h" type="number" inputMode="decimal" min={100} max={250} value={height} onChange={(e) => setHeight(e.target.value)} placeholder="170" className="h-12 rounded-2xl" />
        </Field>
        <Field label="Current weight (kg)" htmlFor="gb-w">
          <Input id="gb-w" type="number" inputMode="decimal" min={30} max={300} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="65" className="h-12 rounded-2xl" />
        </Field>
      </div>
      {!ok && <p className="-mt-3 text-xs text-destructive">Height should be 100–250 cm and weight 30–300 kg.</p>}
    </EditSheet>
  );
}

export function NutritionGoalsEditor({ profile, open, onOpenChange }: EditorProps) {
  const { save, saving } = useSave(onOpenChange);
  const [kcal, setKcal] = useState("");
  const [protein, setProtein] = useState("");
  const [fat, setFat] = useState("");
  const [carbs, setCarbs] = useState("");
  const [water, setWater] = useState("");
  useResetOnOpen(open, () => {
    setKcal(str(profile.daily_calorie_target));
    setProtein(str(profile.protein_target_g));
    setFat(str(profile.fat_target_g));
    setCarbs(str(profile.carbs_target_g));
    setWater(String(profile.water_target_ml / 1000));
  });

  const suggested = useMemo(
    () =>
      calculateTargets({
        sex: profile.sex,
        age: profile.age,
        heightCm: profile.height_cm,
        weightKg: profile.weight_kg,
        activity: profile.activity_level,
        goal: profile.goal,
      }),
    [profile],
  );

  const applyKcal = (v: number) => {
    const m = macrosFromCalories(v);
    setKcal(String(v));
    setProtein(String(m.protein));
    setFat(String(m.fat));
    setCarbs(String(m.carbs));
  };

  const kcalN = num(kcal);
  const waterL = Number(water);
  const ok =
    inRange(kcalN, 1000, 6000) &&
    [protein, fat, carbs].every((g) => inRange(num(g), 0, 600)) &&
    Number.isFinite(waterL) &&
    waterL >= 0.5 &&
    waterL <= 6;

  return (
    <EditSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Nutrition goals"
      description="Your daily calories, macros and water. Leave calories empty if you'd rather not count."
      saving={saving}
      canSave={ok}
      onSave={() =>
        save({
          daily_calorie_target: kcalN,
          protein_target_g: num(protein),
          fat_target_g: num(fat),
          carbs_target_g: num(carbs),
          water_target_ml: Math.round(waterL * 1000),
        })
      }
    >
      <div className="rounded-3xl bg-peach/60 p-4">
        {suggested ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm">
              Suggested for you: <strong className="tabular-nums">{suggested.kcal.toLocaleString()} kcal</strong>
              <span className="block text-xs text-muted-foreground">Based on your body, activity and goal.</span>
            </p>
            <button type="button" onClick={() => applyKcal(suggested.kcal)} className="press shrink-0 rounded-full bg-card px-4 py-2 text-sm font-semibold shadow-soft">
              Use this
            </button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Add your age, sex, height and weight to get a suggested target.</p>
        )}
      </div>

      <Field label="Daily calories (kcal)" hint="Changing this updates your macros to a balanced split." htmlFor="ng-kcal">
        <Input
          id="ng-kcal"
          type="number"
          inputMode="numeric"
          min={1000}
          max={6000}
          value={kcal}
          onChange={(e) => {
            const v = e.target.value;
            setKcal(v);
            const n = Number(v);
            if (n >= 1000 && n <= 6000) {
              const m = macrosFromCalories(n);
              setProtein(String(m.protein));
              setFat(String(m.fat));
              setCarbs(String(m.carbs));
            }
          }}
          placeholder="e.g. 2000"
          className="h-12 rounded-2xl text-base font-semibold"
        />
      </Field>

      <div className="grid grid-cols-3 gap-3">
        {[
          { id: "p", label: "Protein", v: protein, set: setProtein, dot: "bg-protein" },
          { id: "f", label: "Fat", v: fat, set: setFat, dot: "bg-fat" },
          { id: "c", label: "Carbs", v: carbs, set: setCarbs, dot: "bg-carbs" },
        ].map((m) => (
          <div key={m.id}>
            <label htmlFor={`ng-${m.id}`} className="flex items-center gap-1.5 text-sm font-semibold">
              <span className={`size-2 rounded-full ${m.dot}`} />
              {m.label} (g)
            </label>
            <Input id={`ng-${m.id}`} type="number" inputMode="numeric" min={0} max={600} value={m.v} onChange={(e) => m.set(e.target.value)} className="mt-2 h-12 rounded-2xl" />
          </div>
        ))}
      </div>

      <Field label="Water per day (litres)" htmlFor="ng-water">
        <Input id="ng-water" type="number" inputMode="decimal" step={0.25} min={0.5} max={6} value={water} onChange={(e) => setWater(e.target.value)} className="h-12 rounded-2xl" />
      </Field>
      {!ok && <p className="-mt-3 text-xs text-destructive">Calories 1,000–6,000, macros up to 600 g, water 0.5–6 L.</p>}
    </EditSheet>
  );
}
