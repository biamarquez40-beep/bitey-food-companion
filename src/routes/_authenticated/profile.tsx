import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Activity,
  BellRing,
  Download,
  Flag,
  IdCard,
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TriangleAlert,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/bitey/AppShell";
import { ALLERGY_OPTIONS, CUISINE_OPTIONS, DIET_OPTIONS, GOAL_LABEL } from "@/components/bitey/Chips";
import {
  AllergiesEditor,
  BUDGET_OPTIONS,
  FoodPreferencesEditor,
  GoalBodyEditor,
  NutritionGoalsEditor,
  PersonalDetailsEditor,
} from "@/components/bitey/profile/Editors";
import { SettingsRow, SettingsSection, SettingsToggle } from "@/components/bitey/profile/SettingsList";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount } from "@/lib/account.functions";
import { levelFromXp } from "@/lib/nutrition";
import { initials, listSummary, toCsv } from "@/lib/profile";
import { useProfile, useUpdateProfile, type Profile } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — BITEY" },
      { name: "description", content: "Your details, food preferences, allergies, nutrition goals and account settings." },
      { property: "og:title", content: "Profile — BITEY" },
      { property: "og:description", content: "Your details, food preferences, allergies, nutrition goals and account settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

type Sheet = "personal" | "food" | "allergies" | "goal" | "nutrition" | null;

function ProfilePage() {
  const profile = useProfile();

  return (
    <AppShell>
      <header className="mb-6 animate-rise">
        <h1 className="text-title">Profile</h1>
      </header>
      {profile.data ? (
        <ProfileContent profile={profile.data} />
      ) : profile.isError ? (
        <div className="glass rounded-[2rem] p-6 text-center">
          <p className="font-semibold">Your profile couldn't load</p>
          <button type="button" onClick={() => profile.refetch()} className="press mt-4 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
            Try again
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {[112, 220, 220].map((h, i) => (
            <div key={i} className="animate-pulse rounded-[1.75rem] bg-card/70" style={{ height: h }} />
          ))}
        </div>
      )}
    </AppShell>
  );
}

function ProfileContent({ profile }: { profile: Profile }) {
  const [sheet, setSheet] = useState<Sheet>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const update = useUpdateProfile();
  const email = useQuery({
    queryKey: ["auth-email"],
    queryFn: async () => (await supabase.auth.getUser()).data.user?.email ?? null,
    staleTime: Infinity,
  });

  const lvl = levelFromXp(profile.xp);
  const sheetProps = (s: Exclude<Sheet, null>) => ({ profile, open: sheet === s, onOpenChange: (o: boolean) => setSheet(o ? s : null) });

  const toggle = (patch: Parameters<typeof update.mutate>[0]) =>
    update.mutate(patch, { onError: () => toast.error("Couldn't save that setting. Please try again.") });

  const personalSummary = [profile.age ? `${profile.age} years` : null, profile.location].filter(Boolean).join(" · ") || "Name, age, location";
  const goalSummary =
    [profile.goal ? GOAL_LABEL[profile.goal] : null, profile.weight_kg ? `${profile.weight_kg} kg` : null].filter(Boolean).join(" · ") ||
    "Set your goal and weight";
  const nutritionSummary = profile.daily_calorie_target
    ? `${profile.daily_calorie_target.toLocaleString()} kcal · ${profile.water_target_ml / 1000} L water`
    : `No calorie target · ${profile.water_target_ml / 1000} L water`;
  const foodSummary = [
    listSummary(profile.diet_preferences, DIET_OPTIONS, "No restrictions", 1),
    profile.cuisines.length ? listSummary(profile.cuisines, CUISINE_OPTIONS, "", 1) : null,
    profile.budget ? BUDGET_OPTIONS.find((b) => b.value === profile.budget)?.label : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const remindersOn = [profile.notify_meal_reminders, profile.notify_water_reminders, profile.notify_weekly_report].filter(Boolean).length;

  async function exportData() {
    setExporting(true);
    try {
      const { data, error } = await supabase
        .from("meal_entries")
        .select("eaten_at, meal_type, name, calories, protein_g, fat_g, carbs_g, fiber_g, is_estimated, source")
        .order("eaten_at", { ascending: true });
      if (error) throw error;
      if (!data || data.length === 0) {
        toast("No meals logged yet, so there's nothing to download.");
        return;
      }
      const csv = toCsv(data, ["eaten_at", "meal_type", "name", "calories", "protein_g", "fat_g", "carbs_g", "fiber_g", "is_estimated", "source"]);
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `bitey-meals-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${data.length} meals`);
    } catch {
      toast.error("Couldn't prepare your download. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-7">
      {/* Identity card */}
      <button
        type="button"
        onClick={() => setSheet("personal")}
        className="press glass-strong flex w-full animate-rise items-center gap-4 rounded-[2rem] p-5 text-left"
      >
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-peach font-display text-xl font-extrabold text-coral-deep shadow-soft">
          {initials(profile.display_name, email.data)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xl font-bold leading-tight">{profile.display_name || "Add your name"}</span>
          <span className="mt-0.5 block truncate text-sm text-muted-foreground">
            {profile.age ? `${profile.age} years old` : (email.data ?? "")}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-peach px-2.5 py-1 text-xs font-bold text-coral-deep">
            <Sparkles className="size-3.5" /> Level {lvl.level}
          </span>
          <span className="text-xs tabular-nums text-muted-foreground">{profile.xp} XP</span>
        </span>
      </button>

      <SettingsSection title="Account" delay={60}>
        <SettingsRow icon={IdCard} tone="peach" label="Personal details" value={personalSummary} onClick={() => setSheet("personal")} />
        <SettingsRow icon={Utensils} tone="leaf" label="Food preferences" value={foodSummary} onClick={() => setSheet("food")} />
        <SettingsRow
          icon={TriangleAlert}
          tone="butter"
          label="Allergies"
          value={listSummary(profile.allergies, ALLERGY_OPTIONS, "None added")}
          onClick={() => setSheet("allergies")}
        />
      </SettingsSection>

      <SettingsSection title="Goals & tracking" delay={100}>
        <SettingsRow icon={Target} tone="peach" label="Nutrition goals" value={nutritionSummary} onClick={() => setSheet("nutrition")} />
        <SettingsRow icon={Flag} tone="sky" label="Goal & body" value={goalSummary} onClick={() => setSheet("goal")} />
      </SettingsSection>

      <SettingsSection title="Reminders" delay={140}>
        <SettingsToggle
          id="n-meal"
          icon={BellRing}
          tone="lavender"
          label="Meal reminders"
          value="A nudge at mealtimes to log your food"
          checked={profile.notify_meal_reminders}
          onCheckedChange={(v) => toggle({ notify_meal_reminders: v })}
        />
        <SettingsToggle
          id="n-water"
          icon={Activity}
          tone="sky"
          label="Water reminders"
          value="Gentle reminders to drink through the day"
          checked={profile.notify_water_reminders}
          onCheckedChange={(v) => toggle({ notify_water_reminders: v })}
        />
        <SettingsToggle
          id="n-week"
          icon={Sparkles}
          tone="leaf"
          label="Weekly report"
          value="A summary of your week every Monday"
          checked={profile.notify_weekly_report}
          onCheckedChange={(v) => toggle({ notify_weekly_report: v })}
        />
      </SettingsSection>
      <p className="-mt-4 px-1 text-xs text-muted-foreground">{remindersOn} of 3 reminders on.</p>

      <SettingsSection title="Privacy & data" delay={180}>
        <SettingsToggle
          id="p-share"
          icon={ShieldCheck}
          tone="leaf"
          label="Share anonymous insights"
          value="Helps improve BITEY. Never includes your name or photos."
          checked={profile.share_anonymous_insights}
          onCheckedChange={(v) => toggle({ share_anonymous_insights: v })}
        />
        <SettingsRow
          icon={exporting ? Loader2 : Download}
          tone="muted"
          label="Download my meals"
          value="A spreadsheet of everything you've logged"
          onClick={exportData}
          hideChevron
        />
      </SettingsSection>

      <SettingsSection title="Account actions" delay={220}>
        <SettingsRow icon={LogOut} tone="muted" label="Log out" value={email.data ?? undefined} onClick={signOut} hideChevron />
        <SettingsRow icon={Trash2} tone="danger" label="Delete account" danger onClick={() => setConfirmDelete(true)} hideChevron />
      </SettingsSection>

      <p className="pb-2 text-center text-xs leading-relaxed text-muted-foreground">
        Nutrition data from USDA FoodData Central, FAO/INFOODS and Open Food Facts.
        <br />
        BITEY · Version 1.0
      </p>

      <PersonalDetailsEditor {...sheetProps("personal")} />
      <FoodPreferencesEditor {...sheetProps("food")} />
      <AllergiesEditor {...sheetProps("allergies")} />
      <GoalBodyEditor {...sheetProps("goal")} />
      <NutritionGoalsEditor {...sheetProps("nutrition")} />
      <DeleteAccountDialog open={confirmDelete} onOpenChange={setConfirmDelete} />
    </div>
  );
}

function DeleteAccountDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const del = useServerFn(deleteMyAccount);
  const navigate = useNavigate();

  async function confirm() {
    setBusy(true);
    try {
      await del();
      await supabase.auth.signOut();
      toast.success("Your account and data have been deleted.");
      navigate({ to: "/" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't delete your account.");
      setBusy(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (busy) return;
        if (!o) setTyped("");
        onOpenChange(o);
      }}
    >
      <AlertDialogContent className="rounded-[2rem]">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes your profile, every meal, photo and water log. It can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          <label htmlFor="del-confirm" className="text-sm font-medium">
            Type <strong>DELETE</strong> to confirm
          </label>
          <Input id="del-confirm" value={typed} onChange={(e) => setTyped(e.target.value)} className="mt-2 h-12 rounded-2xl" autoComplete="off" />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy} className="rounded-full">
            Keep my account
          </AlertDialogCancel>
          <button
            type="button"
            onClick={confirm}
            disabled={typed !== "DELETE" || busy}
            className="press inline-flex items-center justify-center gap-2 rounded-full bg-destructive px-5 py-2.5 text-sm font-semibold text-destructive-foreground disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            Delete forever
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
