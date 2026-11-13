import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { Mascot } from "@/components/bitey/Mascot";

export const Route = createFileRoute("/_authenticated/scan")({
  head: () => ({
    meta: [
      { title: "Scan a meal — BITEY" },
      { name: "description", content: "Snap or upload a meal photo and BITEY identifies each food." },
      { property: "og:title", content: "Scan a meal — BITEY" },
      { property: "og:description", content: "Snap or upload a meal photo and BITEY identifies each food." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScanPage,
});

function ScanPage() {
  return (
    <AppShell>
      <PageHeader title="Scan a meal" subtitle="Snap or upload a meal photo and BITEY identifies each food." />
      <div className="glass rounded-[2rem] p-8">
        <Mascot mood="think" size={64} say="This screen is still being built." />
      </div>
    </AppShell>
  );
}
