import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";

type DiscoverSearch = { q?: string };

export const Route = createFileRoute("/_authenticated/discover")({
  validateSearch: (s: Record<string, unknown>): DiscoverSearch => (typeof s["q"] === "string" && s["q"].trim() ? { q: s["q"].trim() } : {}),
  head: () => ({
    meta: [
      { title: "Discover — BITEY" },
      { name: "description", content: "Search foods from USDA, FAO/INFOODS and Open Food Facts." },
      { property: "og:title", content: "Discover — BITEY" },
      { property: "og:description", content: "Search foods from USDA, FAO/INFOODS and Open Food Facts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  return (
    <AppShell>
      <PageHeader title="Discover" subtitle="Search foods from USDA, FAO/INFOODS and Open Food Facts." />
      <div className="glass rounded-[2rem] p-8">
        <Mascot mood="think" size={64} say="This screen is still being built." />
      </div>
    </AppShell>
  );
}
