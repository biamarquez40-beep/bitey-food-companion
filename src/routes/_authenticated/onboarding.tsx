import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Dumbbell, Heart, Loader2, Scale, Sprout } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mascot } from "@/components/bitey/Mascot";
import { ACTIVITY_OPTIONS, ALLERGY_OPTIONS, ChoiceChips, CUISINE_OPTIONS, DIET_OPTIONS, OptionCards } from "@/components/bitey/Chips";
import { useProfile, useUpdateProfile } from "@/lib/queries";
import { calculateTargets } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Let's get to know you — BITEY" },
      { name: "description", content: "Tell BITEY about your goals, food preferences and allergies." },
      { property: "og:title", content: "Let's get to know you — BITEY" },
      { property: "og:description", content: "Personalise BITEY to your goals and tastes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

const STEPS = ["goal", "food", "allergies", "activity", "body", "done"] as const;

function Onboarding() {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const update = useUpdateProfile();
  const [step, setStep] = useState(0);

  const [goal, setGoal] = useState<string | null>(null);
  const [diet, setDiet] = useState<string[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [activity, setActivity] = useState<string | null>(null);
  const [sex, setSex] = useState<string>("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [manualKcal, setManualKcal] = useState("");

  useEffect(() => {
    if (!profile) return;
    setGoal(profile.goal);
    setDiet(profile.diet_preferences ?? []);
    setCuisines(profile.cuisines ?? []);
    setAllergies(profile.allergies ?? []);
    setActivity(profile.activity_level);
  }, [profile]);

  const computed = useMemo(
    () => calculateTargets({ sex, age: Number(age) || null, heightCm: Number(height) || null, weightKg: Number(weight) || null, activity, goal }),
    [sex, age, height, weight, activity, goal],
  );

  const key = STEPS[step];
  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  async function finish() {
    const kcal = manualKcal ? Number(manualKcal) : computed?.kcal ?? null;
    const macros = kcal
      ? { protein: Math.round((kcal * 0.25) / 4), fat: Math.round((kcal * 0.3) / 9), carbs: Math.round((kcal * 0.45) / 4) }
      : null;
    try {
      await update.mutateAsync({
        goal,
        diet_preferences: diet.filter((d) => d !== "none"),
        cuisines,
        allergies,
        activity_level: activity,
        sex: sex || null,
        age: Number(age) || null,
        height_cm: Number(height) || null,
        weight_kg: Number(weight) || null,
        daily_calorie_target: kcal,
        protein_target_g: macros?.protein ?? null,
        fat_target_g: macros?.fat ?? null,
        carbs_target_g: macros?.carbs ?? null,
        onboarded: true,
      });
      setStep(STEPS.length - 1);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save your answers");
    }
  }

  const name = profile?.display_name?.split(" ")[0];

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-[max(env(safe-area-inset-top),1.25rem)]">
      {key !== "done" && (
        <div className="flex items-center gap-3">
          <button
            onClick={back}
            disabled={step === 0}
            className="press glass grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-0"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="flex flex-1 gap-1.5" aria-label={`Step ${step + 1} of ${STEPS.length - 1}`}>
            {STEPS.slice(0, -1).map((s, i) => (
              <span key={s} className={cn("h-1.5 flex-1 rounded-full bg-foreground/10 transition-colors", i <= step && "bg-coral-deep")} />
            ))}
          </div>
          {step >= 1 && step <= 4 && (
            <button onClick={step === 4 ? finish : next} className="text-sm font-semibold text-muted-foreground hover:text-foreground">
              Skip
            </button>
          )}
        </div>
      )}

      <div key={key} className="flex flex-1 flex-col animate-rise pt-8">
        {key === "goal" && (
          <>
            <Mascot mood="wave" size={56} say={`Hey${name ? ` ${name}` : ""}! What brings you to BITEY?`} />
            <h1 className="text-title mt-6">Your main goal</h1>
            <p className="mt-2 text-muted-foreground">You can change this anytime.</p>
            <div className="mt-6">
              <OptionCards
                value={goal}
                onChange={setGoal}
                options={[
                  { value: "eat_healthier", label: "Eat healthier", hint: "Better choices, no strict counting", icon: <Sprout className="size-5" /> },
                  { value: "lose", label: "Lose weight gently", hint: "A kind, sustainable deficit", icon: <Scale className="size-5" /> },
                  { value: "maintain", label: "Maintain", hint: "Stay balanced and energised", icon: <Heart className="size-5" /> },
                  { value: "gain", label: "Build & gain", hint: "More energy and protein", icon: <Dumbbell className="size-5" /> },
                ]}
              />
            </div>
          </>
        )}

        {key === "food" && (
          <>
            <Mascot mood="happy" size={56} say="Ooh, I love talking food. What do you enjoy?" />
            <h1 className="text-title mt-6">Food preferences</h1>
            <div className="mt-6 space-y-6">
              <section>
                <h2 className="text-label text-muted-foreground">How you eat</h2>
                <div className="mt-3">
                  <ChoiceChips multiple options={DIET_OPTIONS} value={diet} onChange={setDiet} />
                </div>
              </section>
              <section>
                <h2 className="text-label text-muted-foreground">Cuisines you love</h2>
                <div className="mt-3">
                  <ChoiceChips multiple options={CUISINE_OPTIONS} value={cuisines} onChange={setCuisines} />
                </div>
              </section>
            </div>
          </>
        )}

        {key === "allergies" && (
          <>
            <Mascot mood="think" size={56} say="Anything I should keep off your plate?" />
            <h1 className="text-title mt-6">Allergies & intolerances</h1>
            <p className="mt-2 text-muted-foreground">BITEY will skip meal ideas that contain these.</p>
            <div className="mt-6">
              <ChoiceChips multiple options={ALLERGY_OPTIONS} value={allergies} onChange={setAllergies} />
            </div>
          </>
        )}

        {key === "activity" && (
          <>
            <Mascot mood="happy" size={56} say="How much do you move on a typical day?" />
            <h1 className="text-title mt-6">Activity level</h1>
            <div className="mt-6">
              <OptionCards value={activity} onChange={setActivity} options={ACTIVITY_OPTIONS.map((o) => ({ ...o }))} />
            </div>
          </>
        )}

        {key === "body" && (
          <>
            <Mascot mood="think" size={56} say="Optional: this helps me suggest a daily energy target." />
            <h1 className="text-title mt-6">About you</h1>
            <p className="mt-2 text-muted-foreground">Only used to calculate your targets. Skip if you'd rather not say.</p>
            <div className="glass mt-6 space-y-5 rounded-[2rem] p-5">
              <div>
                <Label>Sex (for the energy formula)</Label>
                <div className="mt-2">
                  <ChoiceChips options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} value={sex ? [sex] : []} onChange={(v) => setSex(v[0] ?? "")} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" inputMode="numeric" type="number" min={13} max={110} value={age} onChange={(e) => setAge(e.target.value)} placeholder="30" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="h">Height cm</Label>
                  <Input id="h" inputMode="decimal" type="number" min={100} max={250} value={height} onChange={(e) => setHeight(e.target.value)} placeholder="168" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="w">Weight kg</Label>
                  <Input id="w" inputMode="decimal" type="number" min={30} max={300} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="65" />
                </div>
              </div>
              <div className="rounded-2xl bg-peach/60 p-4 text-sm">
                {computed ? (
                  <>
                    Suggested target: <strong className="tabular-nums">{computed.kcal} kcal/day</strong>
                    <span className="block text-muted-foreground">Mifflin–St Jeor estimate × your activity, adjusted for your goal.</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Fill in all four to see a suggested target, or set your own below.</span>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kcal">Or set your own daily target (kcal)</Label>
                <Input id="kcal" inputMode="numeric" type="number" min={1000} max={6000} value={manualKcal} onChange={(e) => setManualKcal(e.target.value)} placeholder="e.g. 2000" />
              </div>
            </div>
          </>
        )}

        {key === "done" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Mascot mood="celebrate" size={160} />
            <h1 className="text-title mt-8">You're all set!</h1>
            <p className="mt-3 max-w-sm text-muted-foreground">Let's find something delicious. Snap your next meal and I'll tell you what's in it.</p>
            <Button size="lg" className="mt-8 w-full max-w-xs" onClick={() => navigate({ to: "/home" })}>
              Let's eat
            </Button>
          </div>
        )}
      </div>

      {key !== "done" && (
        <div className="sticky bottom-0 pt-6">
          <Button
            size="lg"
            className="w-full"
            disabled={(key === "goal" && !goal) || update.isPending}
            onClick={key === "body" ? finish : next}
          >
            {update.isPending && <Loader2 className="animate-spin" />}
            {key === "body" ? "Finish" : "Continue"}
          </Button>
        </div>
      )}
    </div>
  );
}
