import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";

export const Route = createFileRoute("/_authenticated/diary")({
  head: () => ({
    meta: [
      { title: "Food diary — BITEY" },
      { name: "description", content: "Your daily meal timeline." },
      { property: "og:title", content: "Food diary — BITEY" },
      { property: "og:description", content: "Your daily meal timeline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DiaryPage,
});

function DiaryPage() {
  return (
    <AppShell>
      <PageHeader title="Food diary" subtitle="Your daily meal timeline." />
      <div className="glass rounded-[2rem] p-8">
        <Mascot mood="think" size={64} say="This screen is still being built." />
      </div>
    </AppShell>
  );
}
