import mascot from "@/assets/bitey-mascot.png";
import mascotCelebrate from "@/assets/bitey-mascot-celebrate.png";
import { cn } from "@/lib/utils";

type Mood = "wave" | "happy" | "celebrate" | "think";

/** The one and only BITEY mascot. Same artwork everywhere; mood changes pose and motion. */
export function Mascot({
  mood = "happy",
  size = 64,
  className,
  say,
  sayPosition = "right",
  priority = false,
}: {
  mood?: Mood;
  size?: number;
  className?: string;
  say?: string;
  sayPosition?: "right" | "top";
  priority?: boolean;
}) {
  const src = mood === "celebrate" ? mascotCelebrate : mascot;
  const motion =
    mood === "wave" ? "animate-wave origin-bottom" : mood === "celebrate" ? "animate-bob" : mood === "think" ? "animate-float" : "animate-bob";
  return (
    <div className={cn("relative inline-flex items-center gap-3", sayPosition === "top" && "flex-col-reverse", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        {mood === "celebrate" && (
          <>
            <span className="absolute inset-0 rounded-full bg-coral/40 animate-pulse-ring" aria-hidden />
            <span className="absolute inset-0 rounded-full bg-leaf/40 animate-pulse-ring [animation-delay:600ms]" aria-hidden />
          </>
        )}
        <img
          src={src}
          alt="BITEY mascot"
          width={size}
          height={size}
          loading={priority ? "eager" : "lazy"}
          className={cn("relative h-full w-full object-contain drop-shadow-[0_10px_14px_oklch(0.716_0.129_35.5/0.25)]", motion)}
          draggable={false}
        />
      </div>
      {say && (
        <div
          className={cn(
            "glass-strong animate-pop rounded-2xl px-4 py-2.5 text-sm font-medium leading-snug",
            sayPosition === "right" ? "rounded-bl-md" : "rounded-b-md",
          )}
        >
          {say}
        </div>
      )}
    </div>
  );
}

export function Logo({ className, size = 34 }: { className?: string; size?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img src={mascot} alt="" width={size} height={size} className="object-contain" style={{ width: size, height: size }} />
      <span className="font-display text-[1.35rem] font-extrabold tracking-[-0.04em]">bitey</span>
    </span>
  );
}
