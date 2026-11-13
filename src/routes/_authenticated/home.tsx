import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({
    meta: [
      { title: "Home — BITEY" },
      { name: "description", content: "Your BITEY home: today's meals and nutrition at a glance." },
      { property: "og:title", content: "Home — BITEY" },
      { property: "og:description", content: "Your BITEY home: today's meals and nutrition at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <AppShell>
      <PageHeader title="Home" subtitle="Your BITEY home: today's meals and nutrition at a glance." />
      <div className="glass rounded-[2rem] p-8">
        <Mascot mood="think" size={64} say="This screen is still being built." />
      </div>
    </AppShell>
  );
}
