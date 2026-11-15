import { useMemo } from "react";

const COLORS = ["var(--color-coral)", "var(--color-leaf)", "var(--color-sky-deep)", "var(--color-butter)", "var(--color-coral-deep)"];

/** A short burst of confetti from the centre of its parent. Re-mount (change `key`) to fire again. */
export function Confetti({ pieces = 28 }: { pieces?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (i / pieces) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 90 + Math.random() * 120;
        return {
          cx: `${Math.cos(angle) * dist}px`,
          cy: `${Math.sin(angle) * dist + 60}px`,
          cr: `${Math.round(Math.random() * 540 - 270)}deg`,
          color: COLORS[i % COLORS.length],
          w: 6 + Math.random() * 6,
          delay: Math.random() * 120,
        };
      }),
    [pieces],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/3 block animate-confetti rounded-[2px]"
          style={
            {
              width: b.w,
              height: b.w * 0.45,
              background: b.color,
              animationDelay: `${b.delay}ms`,
              "--cx": b.cx,
              "--cy": b.cy,
              "--cr": b.cr,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
