import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Flame, ScanBarcode, Search, X } from "lucide-react";
import { AppShell } from "@/components/bitey/AppShell";
import { FOOD_IMAGES } from "@/components/bitey/food-images";
import { Mascot } from "@/components/bitey/Mascot";
import { BarcodeSheet } from "@/components/bitey/discover/BarcodeSheet";
import { FoodDetail } from "@/components/bitey/discover/FoodDetail";
import { FoodRow } from "@/components/bitey/discover/FoodRow";
import { PickDetail, type Pick } from "@/components/bitey/home/MealPicks";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";
import { CATEGORIES, isCategory, type CategoryId } from "@/lib/discover";
import { browseFoods, getMealIdeas, searchFoods } from "@/lib/foods.functions";
import { ideasForProfile, MEAL_IDEAS } from "@/lib/meal-ideas";
import type { FoodRecord } from "@/lib/nutrition";
import { useProfile } from "@/lib/queries";
import { cn } from "@/lib/utils";

type DiscoverSearch = { q?: string; type?: CategoryId };

export const Route = createFileRoute("/_authenticated/discover")({
  validateSearch: (s: Record<string, unknown>): DiscoverSearch => {
    const out: DiscoverSearch = {};
    if (typeof s["q"] === "string" && s["q"].trim()) out.q = s["q"].trim().slice(0, 80);
    if (isCategory(s["type"])) out.type = s["type"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Discover — BITEY" },
      { name: "description", content: "Search African, international and packaged foods, browse meal ideas and add them to your day." },
      { property: "og:title", content: "Discover — BITEY" },
      { property: "og:description", content: "Search African, international and packaged foods, browse meal ideas and add them to your day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(search.q ?? "");
  const [food, setFood] = useState<FoodRecord | null>(null);
  const [pick, setPick] = useState<Pick | null>(null);
  const [barcode, setBarcode] = useState(false);

  // Keep the box in step with the address (e.g. arriving from Home's search).
  useEffect(() => setText(search.q ?? ""), [search.q]);
  // Debounce typing into the address so results are shareable and Back works.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = text.trim();
      if (q === (search.q ?? "")) return;
      navigate({
        search: (prev) => {
          const { q: _old, ...rest } = prev;
          return q.length >= 2 ? { ...rest, q } : rest;
        },
        replace: true,
      });
    }, 350);
    return () => clearTimeout(t);
  }, [text, search.q, navigate]);

  const q = search.q && search.q.length >= 2 ? search.q : null;

  return (
    <AppShell>
      <header className="animate-rise">
        <h1 className="text-title">Discover</h1>
        <p className="mt-1.5 text-[15px] text-muted-foreground">Find a food, check what's in it, add it to your day.</p>
      </header>

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const v = text.trim();
          if (v.length >= 2) navigate({ search: (prev) => ({ ...prev, q: v }), replace: true });
        }}
        className="sticky top-3 z-30 mt-5 flex items-center gap-2.5 animate-rise [animation-delay:40ms]"
      >
        <label className="glass-strong flex h-14 min-w-0 flex-1 items-center gap-3 rounded-full pl-5 pr-2 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search egusi, oats, chicken…"
            aria-label="Search foods"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          {text && (
            <button type="button" aria-label="Clear search" onClick={() => setText("")} className="press grid size-9 place-items-center rounded-full hover:bg-muted">
              <X className="size-4" />
            </button>
          )}
        </label>
        <button
          type="button"
          onClick={() => setBarcode(true)}
          aria-label="Scan a barcode"
          className="press grid size-14 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-float"
        >
          <ScanBarcode className="size-5" />
        </button>
      </form>

      <div className="mt-7">
        {q ? (
          <SearchResults key={q} query={q} onOpen={setFood} />
        ) : (
          <div className="space-y-9">
            <MealIdeas onOpen={setPick} />
            <Browse
              category={search.type ?? "vegan"}
              onCategory={(c) => navigate({ search: (prev) => ({ ...prev, type: c }), replace: true })}
              onOpen={setFood}
            />
          </div>
        )}
      </div>

      <Drawer open={!!food} onOpenChange={(o) => !o && setFood(null)}>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-lg rounded-t-[2rem] border-glass-border">
          {food && <FoodDetail key={`${food.source}-${food.id}`} food={food} onDone={() => setFood(null)} />}
        </DrawerContent>
      </Drawer>
      <Drawer open={!!pick} onOpenChange={(o) => !o && setPick(null)}>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-lg rounded-t-[2rem] border-glass-border">
          {pick && <PickDetail pick={pick} onDone={() => setPick(null)} />}
        </DrawerContent>
      </Drawer>
      <Drawer open={barcode} onOpenChange={setBarcode}>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-lg rounded-t-[2rem] border-glass-border">
          {barcode && (
            <BarcodeSheet
              onFound={(f) => {
                setBarcode(false);
                setFood(f);
              }}
            />
          )}
        </DrawerContent>
      </Drawer>
    </AppShell>
  );
}

function SearchResults({ query, onOpen }: { query: string; onOpen: (f: FoodRecord) => void }) {
  const [branded, setBranded] = useState(false);
  const r = useQuery({
    queryKey: ["food-search", query, branded],
    queryFn: () => searchFoods({ data: { query, includeBranded: branded } }),
    staleTime: 5 * 60_000,
  });

  const total = (r.data?.fao.length ?? 0) + (r.data?.usda.length ?? 0);

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between gap-3 animate-rise">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {r.isLoading ? "Searching…" : r.isError ? "" : `${total} ${total === 1 ? "result" : "results"} for “${query}”`}
        </p>
        <label htmlFor="branded" className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
          Brands
          <Switch id="branded" checked={branded} onCheckedChange={setBranded} />
        </label>
      </div>

      {r.isLoading ? (
        <ul className="space-y-2.5">
          {Array.from({ length: 5 }, (_, i) => (
            <li key={i} className="h-[74px] animate-pulse rounded-3xl bg-card/70" />
          ))}
        </ul>
      ) : r.isError ? (
        <ErrorNote text="Search isn't working right now. Please try again in a moment." onRetry={() => r.refetch()} />
      ) : total === 0 && !r.data?.usdaError ? (
        <div className="glass flex flex-col items-center rounded-[2rem] px-6 py-10 text-center">
          <Mascot mood="think" size={72} />
          <p className="mt-3 font-semibold">No foods match “{query}”</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">Try a simpler word, like “rice” instead of “fried rice with chicken”, or scan the barcode.</p>
        </div>
      ) : (
        <>
          <ResultGroup title="African foods" note="FAO/INFOODS West Africa" foods={r.data!.fao} onOpen={onOpen} />
          <ResultGroup title="International foods" note="USDA FoodData Central" foods={r.data!.usda} onOpen={onOpen} error={r.data!.usdaError} />
        </>
      )}
    </div>
  );
}

function ResultGroup({ title, note, foods, onOpen, error }: { title: string; note: string; foods: FoodRecord[]; onOpen: (f: FoodRecord) => void; error?: string | null }) {
  if (foods.length === 0 && !error) return null;
  return (
    <section className="animate-rise">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading">{title}</h2>
        <span className="text-xs font-medium text-muted-foreground">{note}</span>
      </div>
      {error ? (
        <p className="mt-3 rounded-2xl bg-peach/70 px-4 py-3 text-sm">{error}</p>
      ) : (
        <ul className="mt-3 grid gap-2.5 lg:grid-cols-2">
          {foods.map((f, i) => (
            <motion.div key={`${f.source}-${f.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
              <FoodRow food={f} onOpen={() => onOpen(f)} />
            </motion.div>
          ))}
        </ul>
      )}
    </section>
  );
}

function MealIdeas({ onOpen }: { onOpen: (p: Pick) => void }) {
  const profile = useProfile();
  const r = useQuery({ queryKey: ["meal-ideas"], queryFn: () => getMealIdeas(), staleTime: Infinity });
  const allowed = profile.data ? ideasForProfile(MEAL_IDEAS, { diet: profile.data.diet_preferences, allergies: profile.data.allergies }) : [];
  const picks = allowed
    .map((idea) => ({ idea, result: r.data?.ideas.find((x) => x.id === idea.id) }))
    .filter((p): p is Pick => !!p.result);

  if (r.isError) return null;
  return (
    <section aria-labelledby="ideas-heading" className="animate-rise [animation-delay:80ms]">
      <h2 id="ideas-heading" className="text-heading">Meal ideas for you</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Balanced plates that fit your diet and allergies.</p>
      <div className="no-scrollbar -mx-5 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {r.isLoading || !profile.data
          ? Array.from({ length: 2 }, (_, i) => <div key={i} className="h-[300px] w-[78%] max-w-[320px] shrink-0 animate-pulse rounded-[2rem] bg-card/70" />)
          : picks.length === 0
            ? <p className="py-4 text-sm text-muted-foreground">No ideas match your allergies and diet yet. Search for foods above.</p>
            : picks.map((p) => (
                <button
                  key={p.idea.id}
                  type="button"
                  onClick={() => onOpen(p)}
                  className="press group relative h-[300px] w-[78%] max-w-[320px] shrink-0 snap-start overflow-hidden rounded-[2rem] text-left shadow-float"
                >
                  <img src={FOOD_IMAGES[p.idea.image]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-x-3 bottom-3 rounded-[1.5rem] glass-strong p-4">
                    <span className="block text-xs font-semibold text-muted-foreground">{p.idea.cuisine}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[17px] font-bold leading-tight">{p.idea.title}</span>
                    <span className="mt-2 flex items-center gap-3 text-xs font-semibold tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="size-3.5 text-coral-deep" /> {p.result.totals.kcal} kcal
                      </span>
                      <span className="text-muted-foreground">{Math.round(p.result.totals.protein)} g protein</span>
                    </span>
                  </span>
                </button>
              ))}
      </div>
    </section>
  );
}

function Browse({ category, onCategory, onOpen }: { category: CategoryId; onCategory: (c: CategoryId) => void; onOpen: (f: FoodRecord) => void }) {
  const r = useQuery({
    queryKey: ["browse", category],
    queryFn: () => browseFoods({ data: { category } }),
    staleTime: Infinity,
  });
  return (
    <section aria-labelledby="browse-d-heading" className="animate-rise [animation-delay:120ms]">
      <h2 id="browse-d-heading" className="text-heading">Browse foods</h2>
      <div role="tablist" aria-label="Food type" className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            role="tab"
            type="button"
            aria-selected={category === c.id}
            onClick={() => onCategory(c.id)}
            className={cn(
              "relative shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
              category === c.id ? "text-primary-foreground" : "bg-card/80 text-muted-foreground shadow-soft hover:text-foreground",
            )}
          >
            {category === c.id && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-primary shadow-float" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
            <span className="relative">{c.label}</span>
          </button>
        ))}
      </div>

      {r.isLoading ? (
        <ul className="mt-4 space-y-2.5">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="h-[74px] animate-pulse rounded-3xl bg-card/70" />
          ))}
        </ul>
      ) : r.isError ? (
        <div className="mt-4">
          <ErrorNote text="These foods couldn't load. Please try again." onRetry={() => r.refetch()} />
        </div>
      ) : (
        <ul key={category} className="mt-4 grid gap-2.5 lg:grid-cols-2">
          {r.data!.foods.map((f, i) => (
            <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.025 }}>
              <FoodRow food={f} onOpen={() => onOpen(f)} />
            </motion.div>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-muted-foreground">Values per 100 g from the FAO/INFOODS West African Food Composition Table (2019).</p>
    </section>
  );
}

function ErrorNote({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="glass rounded-[2rem] p-6 text-center">
      <p className="text-sm font-medium">{text}</p>
      <button type="button" onClick={onRetry} className="press mt-3 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
        Try again
      </button>
    </div>
  );
}
