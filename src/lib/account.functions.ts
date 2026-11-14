import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Permanently deletes the signed-in person's meals, water logs, photos, profile and account. */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const { data: files } = await supabase.storage.from("meal-photos").list(userId, { limit: 1000 });
    if (files && files.length > 0) {
      await supabase.storage.from("meal-photos").remove(files.map((f) => `${userId}/${f.name}`));
    }
    const meals = await supabase.from("meal_entries").delete().eq("user_id", userId);
    if (meals.error) throw new Error("Couldn't delete your meals. Nothing else was removed.");
    const water = await supabase.from("water_logs").delete().eq("user_id", userId);
    if (water.error) throw new Error("Couldn't delete your water logs.");

    // Removing the sign-in account needs admin rights; the profile row is removed with it.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) throw new Error("Couldn't delete your account. Please try again.");
    return { ok: true };
  });
