import { AppPageSkeleton } from "@/components/bitey/Skeletons";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location, context }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      throw redirect({ to: "/auth", search: { redirect: location.href } });
    }
    if (location.pathname !== "/onboarding") {
      const profile = await context.queryClient.ensureQueryData(profileQuery()).catch(() => null);
      if (profile && !profile.onboarded) throw redirect({ to: "/onboarding" });
    }
    return { user: data.user };
  },
  pendingComponent: AppPageSkeleton,
  pendingMs: 150,
  pendingMinMs: 250,
  component: () => <Outlet />,
});
