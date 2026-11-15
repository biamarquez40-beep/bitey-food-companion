import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function SettingsSection({ title, children, delay = 0 }: { title: string; children: ReactNode; delay?: number }) {
  return (
    <section className="animate-rise" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="px-1 text-sm font-semibold text-muted-foreground">{title}</h2>
      <div className="mt-2.5 overflow-hidden rounded-[1.75rem] border border-glass-border bg-card/90 shadow-soft">
        <ul className="divide-y divide-border/70">{children}</ul>
      </div>
    </section>
  );
}

const TONES = {
  peach: "bg-peach text-coral-deep",
  sky: "bg-sky text-sky-deep",
  leaf: "bg-leaf/25 text-leaf-deep",
  lavender: "bg-lavender text-foreground",
  butter: "bg-butter/30 text-foreground",
  muted: "bg-muted text-foreground",
  danger: "bg-destructive/10 text-destructive",
} as const;

type RowBase = { icon: LucideIcon; label: string; value?: string | undefined; tone?: keyof typeof TONES };

function RowInner({ icon: Icon, label, value, tone = "muted", danger }: RowBase & { danger?: boolean }) {
  return (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", TONES[tone])}>
        <Icon className="size-[18px]" strokeWidth={2.1} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-[15px] font-semibold", danger && "text-destructive")}>{label}</span>
        {value && <span className="mt-0.5 block line-clamp-2 break-words text-sm leading-snug text-muted-foreground">{value}</span>}
      </span>
    </>
  );
}

export function SettingsRow(props: RowBase & { onClick: () => void; danger?: boolean; hideChevron?: boolean }) {
  return (
    <li>
      <button
        type="button"
        onClick={props.onClick}
        className="flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none sm:px-5"
      >
        <RowInner {...props} />
        {!props.hideChevron && <ChevronRight className="size-5 shrink-0 text-muted-foreground" />}
      </button>
    </li>
  );
}

export function SettingsToggle(
  props: RowBase & { checked: boolean; onCheckedChange: (v: boolean) => void; disabled?: boolean; id: string },
) {
  return (
    <li>
      <label htmlFor={props.id} className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-4 sm:px-5">
        <RowInner {...props} />
        <Switch id={props.id} checked={props.checked} onCheckedChange={props.onCheckedChange} disabled={props.disabled} />
      </label>
    </li>
  );
}
