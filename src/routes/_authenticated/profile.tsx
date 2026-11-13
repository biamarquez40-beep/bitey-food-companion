import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — BITEY" },
      { name: "description", content: "Your goals, preferences, allergies and settings." },
      { property: "og:title", content: "Profile — BITEY" },
      { property: "og:description", content: "Your goals, preferences, allergies and settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <AppShell>
      <PageHeader title="Profile" subtitle="Your goals, preferences, allergies and settings." />
      <div className="glass rounded-[2rem] p-8">
        <Mascot mood="think" size={64} say="This screen is still being built." />
      </div>
    </AppShell>
  );
}
