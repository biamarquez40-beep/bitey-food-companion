// Live updates: when meals, water or the profile change (in this tab or another device),
// refresh the affected data everywhere in the app.
import { useEffect, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type LiveEvent = { at: number; table: "meal_entries" | "water_logs" | "profiles" };
let last: LiveEvent | null = null;
let connected = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useLastLiveEvent() {
  return useSyncExternalStore(subscribe, () => last, () => null);
}
export function useLiveConnected() {
  return useSyncExternalStore(subscribe, () => connected, () => false);
}

const KEYS: Record<LiveEvent["table"], string[]> = {
  meal_entries: ["meals"],
  water_logs: ["water"],
  profiles: ["profile"],
};

/** Mount once per page (AppShell does this). */
export function useLiveSync() {
  const qc = useQueryClient();
  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    (async () => {
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id;
      if (!uid || cancelled) return;
      const onChange = (table: LiveEvent["table"]) => () => {
        for (const k of KEYS[table]) qc.invalidateQueries({ queryKey: [k] });
        last = { at: Date.now(), table };
        emit();
      };
      channel = supabase
        .channel(`live-${uid}-${Math.random().toString(36).slice(2)}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "meal_entries", filter: `user_id=eq.${uid}` }, onChange("meal_entries"))
        .on("postgres_changes", { event: "*", schema: "public", table: "water_logs", filter: `user_id=eq.${uid}` }, onChange("water_logs"))
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: `id=eq.${uid}` }, onChange("profiles"))
        .subscribe((status) => {
          connected = status === "SUBSCRIBED";
          emit();
        });
    })();
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
      connected = false;
      emit();
    };
  }, [qc]);
}
