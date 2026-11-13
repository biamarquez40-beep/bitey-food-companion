import { Droplets, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { GLASS_ML, waterGlasses } from "@/lib/home";
import { useAddWater, useRemoveWater, type WaterLog } from "@/lib/queries";
import { cn } from "@/lib/utils";

const litres = (ml: number) => Number((ml / 1000).toFixed(2)).toString();

export function WaterCard({ logs, targetMl }: { logs: WaterLog[]; targetMl: number }) {
  const add = useAddWater();
  const remove = useRemoveWater();
  const totalMl = logs.reduce((s, l) => s + l.amount_ml, 0);
  const { filled, total, extra } = waterGlasses(totalMl, targetMl);
  const busy = add.isPending || remove.isPending;

  const addGlass = () =>
    add.mutate(GLASS_ML, {
      onSuccess: () => {
        if (totalMl < targetMl && totalMl + GLASS_ML >= targetMl) toast.success("Water goal reached. Great job!");
      },
      onError: () => toast.error("Couldn't save that glass. Please try again."),
    });
  const undo = () => {
    const last = logs[logs.length - 1];
    if (last) remove.mutate(last.id, { onError: () => toast.error("Couldn't remove that glass.") });
  };

  return (
    <section aria-labelledby="water-heading" className="glass animate-rise rounded-[2rem] p-5 [animation-delay:80ms]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-sky text-sky-deep">
            <Droplets className="size-5" strokeWidth={2.2} />
          </span>
          <div>
            <h2 id="water-heading" className="text-[15px] font-bold">Water</h2>
            <p className="text-xs text-muted-foreground tabular-nums">
              {litres(totalMl)} L of {litres(targetMl)} L
              {extra > 0 && ` · +${extra} extra`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={busy || logs.length === 0}
            aria-label="Remove last glass"
            className="press grid size-10 place-items-center rounded-full bg-card text-foreground shadow-soft disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            onClick={addGlass}
            disabled={busy}
            aria-label={`Add a glass (${GLASS_ML} ml)`}
            className="press grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-float disabled:opacity-60"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-end gap-1.5" role="img" aria-label={`${Math.min(filled, total)} of ${total} glasses`}>
        {Array.from({ length: total }, (_, i) => {
          const on = i < filled;
          return (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={on ? undefined : addGlass}
              disabled={busy}
              className={cn(
                "press relative h-12 flex-1 overflow-hidden rounded-b-xl rounded-t-md border-2",
                on ? "border-sky-deep/60" : "border-foreground/10 hover:border-sky-deep/40",
              )}
            >
              <span
                className="absolute inset-x-0 bottom-0 bg-sky-deep/70"
                style={{ height: on ? "82%" : "0%", transition: "height 600ms cubic-bezier(0.22,1,0.36,1)" }}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
