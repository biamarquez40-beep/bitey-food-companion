import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { AlertCircle, ArrowLeft, Camera, Check, ChevronDown, ChevronRight, CircleCheck, ImagePlus, LoaderCircle, Minus, Plus, RotateCcw, ScanLine, Search, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/bitey/AppShell";
import { MacroRing } from "@/components/bitey/NutritionRing";
import { Loading } from "@/components/bitey/Skeletons";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { analyzeMeal, type DetectedItem } from "@/lib/scan.functions";
import { clampScanGrams, getScanNutrition, initialScanEdits, scanCandidateId, type ScanEdit, type ScannedFood } from "@/lib/scan";
import { MEAL_TYPES, macroEnergySplit, SOURCE_LABEL, suggestMealType, XP_PER_SCAN, type MealType } from "@/lib/nutrition";
import { uploadMealPhoto, useAddMeal } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/scan")({
  head: () => ({
    meta: [
      { title: "Scan a meal — BITEY" },
      { name: "description", content: "Take a meal photo, review the food matches and log nutrition from verified food records." },
      { property: "og:title", content: "Scan a meal — BITEY" },
      { property: "og:description", content: "Take a meal photo, review the food matches and log nutrition from verified food records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScanPage,
});

type ScanState = "ready" | "analyzing" | "results" | "done";
const MAX_PHOTO_BYTES = 12 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function ScanPage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<ScanState>("ready");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [items, setItems] = useState<DetectedItem[]>([]);
  const [edits, setEdits] = useState<ScanEdit[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [mealType, setMealType] = useState<MealType>(suggestMealType());
  const [includePhoto, setIncludePhoto] = useState(true);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [openCandidates, setOpenCandidates] = useState<number | null>(null);
  const addMeal = useAddMeal();
  const foods = useMemo<ScannedFood[]>(() => items.map((item) => ({
    name: item.name,
    cookingMethod: item.cookingMethod,
    estimatedGrams: item.estimatedGrams,
    candidates: item.candidates,
  })), [items]);
  const calculated = useMemo(() => getScanNutrition(foods, edits), [foods, edits]);
  const split = macroEnergySplit(calculated.totals);

  function applyFile(file?: File) {
    if (!file) return;
    setError("");
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG or WebP photo to continue.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("That photo is a little too large. Choose one under 12 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("We couldn't open that photo. Please try another one.");
        return;
      }
      setPhoto(reader.result);
      setPhotoName(file.name);
      setItems([]);
      setEdits([]);
      setMessage("");
      setPhase("ready");
    };
    reader.onerror = () => setError("We couldn't open that photo. Please try another one.");
    reader.readAsDataURL(file);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    applyFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function onDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragging(false);
    applyFile(event.dataTransfer.files[0]);
  }

  async function analyze() {
    if (!photo || phase === "analyzing") return;
    setError("");
    setPhase("analyzing");
    try {
      const result = await analyzeMeal({ data: { imageDataUrl: photo } });
      if (!result.ok) {
        setError(result.error);
        setPhase("ready");
        return;
      }
      if (!result.isFood || result.items.length === 0) {
        setError(result.message || "We couldn't spot food in that photo. Try a brighter, closer picture.");
        setPhase("ready");
        return;
      }
      setItems(result.items);
      setEdits(initialScanEdits(result.items));
      setMessage(result.message);
      setPhase("results");
    } catch {
      setError("We couldn't analyse this photo. Check your connection and try again.");
      setPhase("ready");
    }
  }

  function editItem(index: number, patch: Partial<ScanEdit>) {
    setEdits((current) => current.map((edit, i) => i === index ? { ...edit, ...patch } : edit));
  }

  function reset() {
    setPhase("ready");
    setPhoto(null);
    setPhotoName("");
    setItems([]);
    setEdits([]);
    setError("");
    setMessage("");
    setOpenCandidates(null);
    setMealType(suggestMealType());
  }

  async function saveMeal() {
    if (calculated.portions.length === 0 || !items.length) return;
    const name = items.filter((_, i) => edits[i]?.included && edits[i]?.candidateId).map((item) => item.name).join(", ");
    setPhotoSaving(true);
    let photoPath: string | null = null;
    let omitPhoto = false;
    try {
      if (includePhoto && photo) {
        try {
          const blob = await fetch(photo).then((response) => response.blob());
          photoPath = await uploadMealPhoto(blob);
        } catch {
          omitPhoto = true;
        }
      }
      await addMeal.mutateAsync({
        name: name.length > 72 ? `${name.slice(0, 69)}…` : name,
        mealType,
        source: "scan",
        xp: XP_PER_SCAN,
        photoPath,
        totals: calculated.totals,
        items: calculated.portions.map(({ displayName: _displayName, ...item }) => item),
      });
      setPhase("done");
      toast.success(`Meal logged. +${XP_PER_SCAN} XP`);
      if (omitPhoto) toast.warning("Meal added, but the photo could not be saved.");
    } catch {
      if (photoPath) await supabase.storage.from("meal-photos").remove([photoPath]);
      toast.error("Couldn't save this meal. Your photo and edits are still here to retry.");
    } finally {
      setPhotoSaving(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppShell>
        <PageHeader title="Scan a meal" subtitle="Snap a photo. Review your food. Add it to today." />
        <main className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center justify-between gap-4" aria-label="Scan progress">
            <ol className="flex min-w-0 items-center gap-2 sm:gap-3">
              {(["Photo", "Review", "Log"] as const).map((label, index) => {
                const current = phase === "ready" || phase === "analyzing" ? 0 : phase === "results" ? 1 : 2;
                const reached = index <= current;
                return (
                  <li key={label} className="flex items-center gap-2 text-xs font-semibold sm:gap-3 sm:text-sm">
                    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border transition-colors", reached ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}>
                      {index < current ? <Check className="size-3.5" /> : index + 1}
                    </span>
                    <span className={reached ? "text-foreground" : "text-muted-foreground"}>{label}</span>
                    {index < 2 && <span aria-hidden className="mx-0.5 h-px w-5 bg-border sm:w-10" />}
                  </li>
                );
              })}
            </ol>
            {phase === "results" && (
              <Button variant="ghost" size="sm" onClick={reset} className="shrink-0">
                <RotateCcw /> New scan
              </Button>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {phase === "done" ? (
              <motion.section key="done" initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24 }} className="glass-strong rounded-[2rem] p-6 text-center sm:p-9">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-leaf/25 text-leaf-deep"><CircleCheck className="size-9" /></span>
                <h2 className="mt-4 text-heading">Added to your day</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Your meal is in your diary and your daily nutrition totals are updated.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button onClick={reset}><ScanLine /> Scan another meal</Button>
                  <Button variant="glass" asChild><Link to="/diary">View food diary <ChevronRight /></Link></Button>
                </div>
              </motion.section>
            ) : phase === "results" ? (
              <motion.section key="results" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="space-y-5">
                <section className="glass-strong overflow-hidden rounded-[2rem]">
                  <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    <div className="relative min-h-52 overflow-hidden bg-muted sm:min-h-[300px]">
                      {photo && <img src={photo} alt={`Meal photo: ${photoName}`} className="absolute inset-0 size-full object-cover" />}
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-foreground/75 via-foreground/30 to-transparent p-4 pt-12 text-background">
                        <div className="min-w-0"><p className="text-xs font-medium text-background/80">Photo reviewed</p><p className="truncate text-sm font-semibold">{photoName}</p></div>
                        <Button variant="glass" size="sm" className="shrink-0 border-background/20 bg-background/15 text-background hover:bg-background/25" onClick={reset}><ArrowLeft /> Change</Button>
                      </div>
                    </div>
                    <div className="p-5 sm:p-6">
                      <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-coral-deep" /> Food matches</div>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{message || "Check each match and adjust the portions to suit your plate."}</p>
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <div className="rounded-2xl bg-peach/60 p-3"><p className="text-2xl font-extrabold tabular-nums">{calculated.totals.kcal}</p><p className="text-xs text-muted-foreground">matched kcal</p></div>
                        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-card/80 p-2">
                          <MacroRing macro="protein" grams={calculated.totals.protein} percent={split.protein} size={46} />
                          <MacroRing macro="carbs" grams={calculated.totals.carbs} percent={split.carbs} size={46} />
                          <MacroRing macro="fat" grams={calculated.totals.fat} percent={split.fat} size={46} />
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-5 text-muted-foreground">Nutrition is calculated only from selected food database matches. Photo portions are estimates.</p>
                    </div>
                  </div>
                </section>

                <section aria-labelledby="detected-heading">
                  <div className="flex items-end justify-between gap-3"><div><h2 id="detected-heading" className="text-heading">Foods in your photo</h2><p className="mt-1 text-sm text-muted-foreground">Choose a close match and adjust its amount.</p></div><span className="shrink-0 text-xs font-medium text-muted-foreground">{items.length} {items.length === 1 ? "item" : "items"}</span></div>
                  <div className="mt-3 space-y-3">
                    {items.map((item, index) => {
                      const edit = edits[index];
                      const selected = item.candidates.find((candidate) => scanCandidateId(candidate) === edit?.candidateId);
                      const options = item.candidates.slice(0, 4);
                      return (
                        <motion.article key={`${item.name}-${index}`} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.045 }} className={cn("glass rounded-[1.5rem] p-4 sm:p-5", !edit?.included && "opacity-75")}>
                          <div className="flex items-start gap-3">
                            <Switch checked={edit?.included ?? false} onCheckedChange={(checked) => editItem(index, { included: checked })} aria-label={`Include ${item.name}`} className="mt-1" />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <h3 className="font-semibold">{item.name}</h3>
                                <Confidence confidence={item.confidence} />
                              </div>
                              <p className="mt-1 text-sm text-muted-foreground">{item.portionNote}{item.cookingMethod !== "unknown" ? ` · ${item.cookingMethod}` : ""}</p>
                            </div>
                            <span className="shrink-0 rounded-full bg-card px-2.5 py-1 text-xs font-semibold tabular-nums">{Math.round(edit?.grams ?? item.estimatedGrams)} g</span>
                          </div>

                          {edit?.included && (
                            <div className="mt-4 border-t border-border/70 pt-4">
                              {options.length > 1 ? (
                                <div className="relative">
                                  <Button type="button" variant="outline" aria-expanded={openCandidates === index} onClick={() => setOpenCandidates((open) => open === index ? null : index)} className="h-auto min-h-11 w-full justify-between rounded-xl px-3 py-2 text-left">
                                    <span className="min-w-0"><span className="block truncate text-sm font-semibold">{selected?.name ?? "Choose a food match"}</span><span className="block text-xs font-normal text-muted-foreground">{selected ? `${SOURCE_LABEL[selected.source]} · per 100 g` : "No match selected"}</span></span>
                                    <ChevronDown className={cn("size-4 shrink-0 transition-transform", openCandidates === index && "rotate-180")} />
                                  </Button>
                                  <AnimatePresence>
                                    {openCandidates === index && (
                                      <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-border bg-popover shadow-float">
                                        {options.map((candidate) => (
                                          <button key={scanCandidateId(candidate)} type="button" onClick={() => { editItem(index, { candidateId: scanCandidateId(candidate) }); setOpenCandidates(null); }} className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left hover:bg-muted">
                                            <span className="min-w-0"><span className="block truncate text-sm font-semibold">{candidate.name}</span><span className="block truncate text-xs text-muted-foreground">{SOURCE_LABEL[candidate.source]}</span></span>
                                            {candidate.id === selected?.id && candidate.source === selected.source && <Check className="size-4 shrink-0 text-leaf-deep" />}
                                          </button>
                                        ))}
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              ) : selected ? (
                                <div className="rounded-xl bg-card/80 px-3 py-2.5"><p className="truncate text-sm font-semibold">{selected.name}</p><p className="text-xs text-muted-foreground">{SOURCE_LABEL[selected.source]} · per 100 g</p></div>
                              ) : (
                                <p className="rounded-xl bg-peach/50 px-3 py-2.5 text-sm text-muted-foreground">Choose a match to see nutrition from verified food records.</p>
                              )}
                              <div className="mt-3 flex items-center gap-2">
                                <Button type="button" variant="outline" size="icon" aria-label={`Reduce ${item.name} amount`} onClick={() => editItem(index, { grams: clampScanGrams((edit?.grams ?? 100) - 25) })}><Minus /></Button>
                                <label className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl border border-border bg-card px-3">
                                  <input aria-label={`${item.name} amount in grams`} inputMode="numeric" type="number" min={1} max={2000} value={edit?.grams ?? 100} onChange={(event) => editItem(index, { grams: clampScanGrams(Number(event.currentTarget.value)) })} className="w-20 bg-transparent text-center text-base font-semibold tabular-nums outline-none" />
                                  <span className="text-sm text-muted-foreground">g</span>
                                </label>
                                <Button type="button" variant="outline" size="icon" aria-label={`Increase ${item.name} amount`} onClick={() => editItem(index, { grams: clampScanGrams((edit?.grams ?? 100) + 25) })}><Plus /></Button>
                                <span className="hidden min-w-20 text-right text-sm font-semibold tabular-nums sm:block">{selected ? `${Math.round((selected.per100g.kcal * (edit?.grams ?? 100)) / 100)} kcal` : "No match"}</span>
                              </div>
                            </div>
                          )}
                          {edit?.included && !selected && <Link to="/discover" search={{ q: item.searchQuery }} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><Search className="size-4" /> Search {item.name} <ChevronRight className="size-4" /></Link>}
                        </motion.article>
                      );
                    })}
                  </div>
                </section>

                {items.some((item) => item.candidates.length === 0) && (
                  <p className="flex gap-2 rounded-2xl bg-sky/60 px-4 py-3 text-sm leading-5 text-muted-foreground"><AlertCircle className="mt-0.5 size-4 shrink-0" />A food match is not available for every item. Unmatched foods are not included in the nutrition total.</p>
                )}

                <section className="glass-strong space-y-4 rounded-[1.75rem] p-4 sm:p-5">
                  <fieldset>
                    <legend className="text-sm font-bold">Add this meal as</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {MEAL_TYPES.map((type) => <Button key={type} type="button" variant={mealType === type ? "default" : "outline"} size="sm" aria-pressed={mealType === type} className="capitalize" onClick={() => setMealType(type)}>{type}</Button>)}
                    </div>
                  </fieldset>
                  {photo && <label className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-sm"><span><span className="block font-semibold">Keep meal photo in your diary</span><span className="block text-xs text-muted-foreground">Stored privately with this meal</span></span><Switch checked={includePhoto} onCheckedChange={setIncludePhoto} aria-label="Keep meal photo in your diary" /></label>}
                  <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3"><div className="min-w-0"><p className="text-xs text-muted-foreground">Matched foods total</p><p className="text-lg font-extrabold tabular-nums">{calculated.totals.kcal} kcal</p></div><Button size="lg" disabled={calculated.portions.length === 0 || addMeal.isPending || photoSaving} onClick={saveMeal} className="shrink-0">{addMeal.isPending || photoSaving ? <LoaderCircle className="animate-spin" /> : <Check />} {addMeal.isPending || photoSaving ? "Saving…" : "Add to diary"}</Button></div>
                </section>
              </motion.section>
            ) : (
              <motion.section key="capture" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="space-y-5">
                {phase === "analyzing" ? <AnalysisState photo={photo} photoName={photoName} /> : photo ? (
                  <div className="glass-strong overflow-hidden rounded-[2rem]">
                    <div className="relative aspect-[4/3] max-h-[440px] overflow-hidden bg-muted sm:aspect-[16/9]">
                      <img src={photo} alt={`Meal photo preview: ${photoName}`} className="absolute inset-0 size-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent p-4 pt-14 text-background sm:p-6 sm:pt-20">
                        <div className="min-w-0"><p className="text-xs font-medium text-background/80">Photo ready</p><p className="truncate font-semibold">{photoName}</p></div>
                        <Button variant="glass" size="sm" className="shrink-0 border-background/20 bg-background/15 text-background hover:bg-background/25" onClick={reset}><X /> Remove</Button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><p className="text-sm text-muted-foreground">Make sure the food is visible and well lit.</p><Button size="lg" onClick={analyze} className="w-full sm:w-auto"><Sparkles /> Find foods in this photo</Button></div>
                  </div>
                ) : (
                  <section className="glass-strong overflow-hidden rounded-[2rem]">
                    <button type="button" onClick={() => fileInput.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={cn("group relative flex min-h-[310px] w-full flex-col items-center justify-center overflow-hidden px-6 py-10 text-center transition-colors sm:min-h-[370px]", dragging ? "bg-sky/60" : "hover:bg-card/35")}>
                      <span className="relative grid size-24 place-items-center rounded-full bg-peach/70 shadow-soft transition-transform duration-300 group-hover:scale-105"><span className="absolute inset-0 rounded-full border border-coral/25 animate-pulse-ring" /><Camera className="size-10 text-coral-deep" /></span>
                      <span className="mt-5 text-heading">What’s on your plate?</span>
                      <span className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Choose a clear photo of your meal. BITEY will identify the foods and find nutrition matches for you to review.</span>
                      <span className="mt-5 flex flex-wrap justify-center gap-2"><span className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft"><ImagePlus className="size-4" /> Choose a meal photo</span><span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground"><Upload className="size-4" /> Take a photo</span></span>
                      <span className="mt-4 text-xs text-muted-foreground">JPG, PNG or WebP · up to 12 MB</span>
                      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={onFileChange} className="sr-only" aria-label="Choose or take a meal photo" />
                    </button>
                    <div className="grid gap-3 border-t border-border/70 bg-card/45 p-4 sm:grid-cols-3 sm:p-5">
                      {[["01", "Take or choose", "Show the whole plate in good light."], ["02", "Check the matches", "Choose foods and adjust portions."], ["03", "Add to your diary", "Review verified nutrition totals."]] .map(([number, title, caption]) => <div key={number} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-sky text-xs font-bold">{number}</span><span><span className="block text-sm font-semibold">{title}</span><span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{caption}</span></span></div>)}
                    </div>
                  </section>
                )}

                {error && phase !== "analyzing" && <div role="alert" className="flex items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3.5 text-sm"><AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" /><span className="min-w-0 flex-1 leading-5">{error}</span><Button variant="ghost" size="icon-sm" aria-label="Dismiss message" onClick={() => setError("")}><X /></Button></div>}

                <section className="flex items-center justify-between gap-4 border-t border-border/70 pt-4">
                  <div><h2 className="text-sm font-bold">Looking for a packaged food?</h2><p className="mt-1 text-xs text-muted-foreground">Scan the barcode or find it by name.</p></div>
                  <Button variant="outline" size="sm" asChild><Link to="/discover"><ScanLine /> Discover <ChevronRight /></Link></Button>
                </section>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </AppShell>
    </MotionConfig>
  );
}

function Confidence({ confidence }: { confidence: DetectedItem["confidence"] }) {
  const label = confidence === "high" ? "Clear match" : confidence === "medium" ? "Check match" : "Review carefully";
  const style = confidence === "high" ? "bg-leaf/25 text-leaf-deep" : confidence === "medium" ? "bg-butter/40 text-foreground" : "bg-peach text-coral-deep";
  return <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", style)}>{label}</span>;
}

function AnalysisState({ photo, photoName }: { photo: string | null; photoName: string }) {
  return (
    <Loading label="Finding foods in your photo" className="glass-strong overflow-hidden rounded-[2rem]">
      <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted sm:aspect-auto sm:min-h-[320px]">
          {photo && <img src={photo} alt={`Analysing meal photo: ${photoName}`} className="absolute inset-0 size-full object-cover" />}
          <motion.span aria-hidden className="absolute inset-x-5 h-1 rounded-full bg-coral shadow-coral" animate={{ top: ["12%", "88%", "12%"] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} />
          <span className="absolute inset-0 bg-sky/10" />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold"><LoaderCircle className="size-3.5 animate-spin text-coral-deep" /> Looking closely</span>
        </div>
        <div className="flex flex-col justify-center p-5 sm:p-7">
          <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-coral-deep" /> Checking your plate</div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Finding foods and looking for nutrition records. This can take a few seconds.</p>
          <div className="mt-5 space-y-3" aria-hidden>
            {[0, 1, 2].map((row) => <div key={row} className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/75 p-3" style={{ animationDelay: `${row * 80}ms` }}><div className="shimmer size-10 shrink-0 rounded-xl" /><div className="min-w-0 flex-1 space-y-2"><div className="shimmer h-3 w-3/5 rounded-full" /><div className="shimmer h-2.5 w-2/5 rounded-full" /></div><div className="shimmer h-5 w-12 rounded-full" /></div>)}
          </div>
        </div>
      </div>
    </Loading>
  );
}