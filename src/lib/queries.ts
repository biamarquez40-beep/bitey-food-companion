import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { LoggedItem, MealType } from "./nutrition";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type MealEntry = Omit<Database["public"]["Tables"]["meal_entries"]["Row"], "items"> & { items: LoggedItem[] };
export type WaterLog = Database["public"]["Tables"]["water_logs"]["Row"];

export async function getUserId() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not signed in");
  return data.user.id;
}

export const profileQuery = () =>
  queryOptions({
    queryKey: ["profile"],
    queryFn: async () => {
      const uid = await getUserId();
      const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
      if (error) throw error;
      if (data) return data;
      // Profile row is created by a signup trigger; create it if it is missing for older accounts.
      const { data: created, error: insErr } = await supabase.from("profiles").insert({ id: uid }).select("*").single();
      if (insErr) throw insErr;
      return created;
    },
    staleTime: 30_000,
  });

export const useProfile = () => useQuery(profileQuery());

export function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export const mealsQuery = (from: Date, to: Date) =>
  queryOptions({
    queryKey: ["meals", from.toISOString(), to.toISOString()],
    queryFn: async (): Promise<MealEntry[]> => {
      const { data, error } = await supabase
        .from("meal_entries")
        .select("*")
        .gte("eaten_at", from.toISOString())
        .lt("eaten_at", to.toISOString())
        .order("eaten_at", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((m) => ({ ...m, items: (m.items as unknown as LoggedItem[]) ?? [] }));
    },
  });

export const waterQuery = (from: Date, to: Date) =>
  queryOptions({
    queryKey: ["water", from.toISOString(), to.toISOString()],
    queryFn: async (): Promise<WaterLog[]> => {
      const { data, error } = await supabase
        .from("water_logs")
        .select("*")
        .gte("logged_at", from.toISOString())
        .lt("logged_at", to.toISOString())
        .order("logged_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

export function useTodayMeals() {
  const from = startOfDay();
  return useQuery(mealsQuery(from, addDays(from, 1)));
}

export function useTodayWater() {
  const from = startOfDay();
  return useQuery(waterQuery(from, addDays(from, 1)));
}

async function awardXp(amount: number) {
  const uid = await getUserId();
  const { data } = await supabase.from("profiles").select("xp").eq("id", uid).single();
  await supabase.from("profiles").update({ xp: (data?.xp ?? 0) + amount }).eq("id", uid);
}

export type NewMeal = {
  name: string;
  mealType: MealType;
  eatenAt?: Date;
  items: LoggedItem[];
  totals: { kcal: number; protein: number; fat: number; carbs: number; fiber?: number; sugar?: number; sodium?: number };
  photoPath?: string | null;
  source: string;
  xp: number;
};

export function useAddMeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: NewMeal) => {
      const uid = await getUserId();
      const { data, error } = await supabase
        .from("meal_entries")
        .insert({
          user_id: uid,
          name: m.name,
          meal_type: m.mealType,
          eaten_at: (m.eatenAt ?? new Date()).toISOString(),
          items: m.items as unknown as Database["public"]["Tables"]["meal_entries"]["Insert"]["items"],
          calories: m.totals.kcal,
          protein_g: m.totals.protein,
          fat_g: m.totals.fat,
          carbs_g: m.totals.carbs,
          fiber_g: m.totals.fiber ?? null,
          sugar_g: m.totals.sugar ?? null,
          sodium_mg: m.totals.sodium ?? null,
          is_estimated: m.items.some((i) => i.estimated),
          photo_path: m.photoPath ?? null,
          source: m.source,
        })
        .select("*")
        .single();
      if (error) throw error;
      await awardXp(m.xp);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["meals"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useUpdateMeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: { id: string; name: string; mealType: MealType; eatenAt: Date; items: LoggedItem[]; totals: NewMeal["totals"] }) => {
      const { error } = await supabase
        .from("meal_entries")
        .update({
          name: m.name,
          meal_type: m.mealType,
          eaten_at: m.eatenAt.toISOString(),
          items: m.items as unknown as Database["public"]["Tables"]["meal_entries"]["Update"]["items"],
          calories: m.totals.kcal,
          protein_g: m.totals.protein,
          fat_g: m.totals.fat,
          carbs_g: m.totals.carbs,
          fiber_g: m.totals.fiber ?? null,
          is_estimated: m.items.some((i) => i.estimated),
        })
        .eq("id", m.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["meals"] }),
  });
}

export function useDeleteMeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (meal: Pick<MealEntry, "id" | "photo_path">) => {
      const { error } = await supabase.from("meal_entries").delete().eq("id", meal.id);
      if (error) throw error;
      if (meal.photo_path) await supabase.storage.from("meal-photos").remove([meal.photo_path]);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["meals"] }),
  });
}

export function useAddWater() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ml: number) => {
      const uid = await getUserId();
      const { error } = await supabase.from("water_logs").insert({ user_id: uid, amount_ml: ml });
      if (error) throw error;
      await awardXp(2);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["water"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useRemoveWater() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("water_logs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["water"] }),
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Database["public"]["Tables"]["profiles"]["Update"]) => {
      const uid = await getUserId();
      const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}

export function useSignedPhoto(path: string | null | undefined) {
  return useQuery({
    queryKey: ["photo", path],
    enabled: !!path,
    staleTime: 50 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from("meal-photos").createSignedUrl(path!, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
}

export async function uploadMealPhoto(blob: Blob) {
  const uid = await getUserId();
  const path = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase.storage.from("meal-photos").upload(path, blob, { contentType: "image/jpeg", upsert: false });
  if (error) throw error;
  return path;
}
