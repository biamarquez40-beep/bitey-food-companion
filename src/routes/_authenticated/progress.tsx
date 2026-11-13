import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";

export const Route = createFileRoute("/_authenticated/progress")({
  head: () => ({
    meta: [
      { title: "Progress — BITEY" },
      { name: "description", content: "Daily and weekly nutrition trends and goals." },
      { property: "og:title", content: "Progress — BITEY" },
      { property: "og:description", content: "Daily and weekly nutrition trends and goals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  return (
    <AppShell>
      <PageHeader title="Progress" subtitle="Daily and weekly nutrition trends and goals." />
      <div className="glass rounded-[2rem] p-8">
        <Mascot mood="think" size={64} say="This screen is still being built." />
      </div>
    </AppShell>
  );
}
