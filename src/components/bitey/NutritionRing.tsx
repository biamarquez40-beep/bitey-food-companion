import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Animated circular progress ring. `value` is 0..1 (values above 1 are clamped visually). */
export function Ring({
  value,
  size = 120,
  stroke = 12,
  color = "var(--color-coral)",
  track = "color-mix(in oklab, var(--color-foreground) 7%, transparent)",
  children,
  className,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
  className?: string;
  label?: string;
}) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(Math.max(0, Math.min(1, value || 0))));
    return () => cancelAnimationFrame(id);
  }, [value]);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown)}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

const MACRO_COLOR = {
  protein: "var(--color-protein)",
  carbs: "var(--color-carbs)",
  fat: "var(--color-fat)",
} as const;

export function MacroRing({
  macro,
  grams,
  percent,
  size = 76,
}: {
  macro: keyof typeof MACRO_COLOR;
  grams: number;
  percent: number;
  size?: number;
}) {
  const name = macro === "protein" ? "Protein" : macro === "carbs" ? "Carbs" : "Fat";
  return (
    <div className="flex flex-col items-center gap-2">
      <Ring value={percent / 100} size={size} stroke={8} color={MACRO_COLOR[macro]} label={`${name} ${percent}%`}>
        <span className="text-[15px] font-bold tabular-nums">{percent}%</span>
      </Ring>
      <div className="text-center leading-tight">
        <div className="text-[13px] font-semibold">{name}</div>
        <div className="text-xs text-muted-foreground tabular-nums">{grams} g</div>
      </div>
    </div>
  );
}

export function MacroBar({ label, value, target, color }: { label: string; value: number; target?: number | null; color: string }) {
  const pct = target ? Math.min(100, (value / target) * 100) : 0;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {Math.round(value)}
          {target ? ` / ${target}` : ""} g
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-foreground/[0.06]">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: "width 1s cubic-bezier(0.22,1,0.36,1)" }} />
      </div>
    </div>
  );
}
