import { Link } from "@tanstack/react-router";
import { CookieIcon, CupSoda, Drumstick, Leaf, WheatOff } from "lucide-react";

const TYPES = [
  { id: "vegan", label: "Vegan", icon: Leaf, tone: "bg-leaf/25 text-leaf-deep" },
  { id: "protein", label: "Protein", icon: Drumstick, tone: "bg-peach text-coral-deep" },
  { id: "low_carb", label: "Low carb", icon: WheatOff, tone: "bg-butter/30 text-foreground" },
  { id: "snacks", label: "Snacks", icon: CookieIcon, tone: "bg-lavender text-foreground" },
  { id: "drinks", label: "Drinks", icon: CupSoda, tone: "bg-sky text-sky-deep" },
] as const;

export function BrowseTypes() {
  return (
    <section aria-labelledby="browse-heading" className="animate-rise [animation-delay:120ms]">
      <h2 id="browse-heading" className="text-heading">Browse by type</h2>
      <div className="no-scrollbar -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        {TYPES.map((t) => (
          <Link key={t.label} to="/discover" search={{ type: t.id }} className="press group flex w-[64px] shrink-0 flex-col items-center gap-2">
            <span className={`grid size-[60px] place-items-center rounded-[1.25rem] border border-glass-border shadow-soft ${t.tone}`}>
              <t.icon className="size-6 transition-transform group-hover:scale-110" strokeWidth={2} />
            </span>
            <span className="text-xs font-medium text-muted-foreground">{t.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
