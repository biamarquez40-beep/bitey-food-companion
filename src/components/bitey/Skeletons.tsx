import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Skeleton as S } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Wraps skeleton shapes so screen readers hear one "Loading" instead of empty boxes. */
export function Loading({ label = "Loading", className, children }: { label?: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy className={cn("animate-content-in", className)}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}

export function SummarySkeleton() {
  return (
    <Loading label="Loading today's summary" className="glass-strong rounded-[2rem] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 space-y-3">
          <S className="h-3.5 w-32" />
          <S className="h-10 w-40 rounded-2xl" />
          <S className="h-3.5 w-44" />
        </div>
        <S className="size-[108px] rounded-full" />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2 rounded-3xl bg-card/80 px-2 py-3.5 shadow-soft">
            <S className="size-[58px] rounded-full" />
            <S className="h-3 w-12" />
            <S className="h-2.5 w-9" />
          </div>
        ))}
      </div>
      <S className="mt-4 h-[60px] rounded-3xl" />
    </Loading>
  );
}

export function WaterSkeleton() {
  return (
    <Loading label="Loading water" className="glass rounded-[2rem] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <S className="size-11 rounded-2xl" />
          <div className="space-y-2">
            <S className="h-3.5 w-16" />
            <S className="h-3 w-24" />
          </div>
        </div>
        <div className="flex gap-2">
          <S className="size-10 rounded-full" />
          <S className="size-10 rounded-full" />
        </div>
      </div>
      <div className="mt-4 flex gap-1.5">
        {Array.from({ length: 8 }, (_, i) => (
          <S key={i} className="h-12 flex-1 rounded-b-xl rounded-t-md" />
        ))}
      </div>
    </Loading>
  );
}

/** Photo card with a frosted caption, used for meal picks and meal ideas. */
export function PhotoCardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("shimmer relative shrink-0 rounded-[1.75rem]", className)}>
      <div className="absolute inset-x-3 bottom-3 space-y-2 rounded-[1.5rem] bg-card/80 p-4">
        <S className="h-2.5 w-16" />
        <S className="h-4 w-4/5" />
        <S className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function PhotoCardRowSkeleton({ count = 3, cardClassName }: { count?: number; cardClassName: string }) {
  return (
    <Loading label="Loading meal ideas" className="contents">
      {Array.from({ length: count }, (_, i) => (
        <PhotoCardSkeleton key={i} className={cardClassName} />
      ))}
    </Loading>
  );
}

export function ListRowSkeleton({ count = 4, label = "Loading foods" }: { count?: number; label?: string }) {
  return (
    <Loading label={label}>
      <ul className="space-y-2.5">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex items-center gap-3.5 rounded-3xl border border-glass-border bg-card/90 p-3 shadow-soft" style={{ animationDelay: `${i * 60}ms` }}>
            <S className="size-12 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <S className="h-3.5" style={{ width: `${70 - (i % 3) * 12}%` }} />
              <S className="h-3 w-1/3" />
            </div>
            <div className="space-y-1.5">
              <S className="ml-auto h-3.5 w-9" />
              <S className="ml-auto h-2.5 w-6" />
            </div>
          </li>
        ))}
      </ul>
    </Loading>
  );
}

export function TodayMealsSkeleton() {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <S className="h-5 w-36" />
        <S className="h-3.5 w-20" />
      </div>
      <div className="mt-3">
        <ListRowSkeleton count={3} label="Loading today's meals" />
      </div>
    </div>
  );
}

export function ProgressSkeleton() {
  return (
    <Loading label="Loading your progress" className="space-y-5">
      <div className="glass rounded-[2rem] p-5">
        <div className="flex items-center gap-4">
          <S className="size-14 rounded-full" />
          <div className="flex-1 space-y-2">
            <S className="h-4 w-28" />
            <S className="h-2.5 w-full rounded-full" />
          </div>
        </div>
      </div>
      <div className="glass-strong rounded-[2rem] p-5">
        <div className="flex justify-between">
          <S className="h-5 w-32" />
          <S className="h-8 w-28 rounded-full" />
        </div>
        <S className="mt-3 h-9 w-36 rounded-2xl" />
        <div className="mt-6 flex h-56 items-end gap-2">
          {[45, 70, 35, 85, 60, 92, 50].map((h, i) => (
            <S key={i} className="flex-1 rounded-t-2xl rounded-b-md" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="glass space-y-3 rounded-[2rem] p-5">
            <S className="size-10 rounded-2xl" />
            <S className="h-6 w-16" />
            <S className="h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="glass space-y-3 rounded-[2rem] p-5">
        <S className="h-5 w-28" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <S className="size-9 rounded-full" />
            <S className="h-3.5 flex-1" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

export function ProfileSkeleton() {
  return (
    <Loading label="Loading your profile" className="space-y-6">
      <div className="glass-strong flex items-center gap-4 rounded-[1.75rem] p-5">
        <S className="size-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <S className="h-4 w-36" />
          <S className="h-3 w-48" />
        </div>
      </div>
      {[4, 3].map((rows, g) => (
        <div key={g}>
          <S className="mb-3 h-3 w-24" />
          <div className="glass divide-y divide-border/60 rounded-[1.75rem]">
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className="flex items-center gap-3.5 px-4 py-4">
                <S className="size-9 rounded-xl" />
                <S className="h-3.5 flex-1" style={{ maxWidth: `${55 - i * 8}%` }} />
                <S className="h-3 w-12" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </Loading>
  );
}

/** Full-screen placeholder while the signed-in area checks the session. */
export function AppPageSkeleton() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-32 pt-6">
      <Loading label="Loading BITEY" className="space-y-6">
        <div className="flex items-center gap-3">
          <S className="size-12 rounded-full" />
          <div className="space-y-2">
            <S className="h-3 w-24" />
            <S className="h-4 w-32" />
          </div>
        </div>
        <S className="h-9 w-3/4 max-w-md rounded-2xl" />
        <S className="h-14 rounded-full" />
        {pathname === "/profile" ? <ProfileSkeleton /> : pathname === "/progress" ? <ProgressSkeleton /> : pathname === "/discover" ? (
          <div className="space-y-6">
            <div className="flex gap-4 overflow-hidden"><PhotoCardRowSkeleton count={2} cardClassName="h-[300px] w-[78%] max-w-[320px]" /></div>
            <ListRowSkeleton />
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            <SummarySkeleton />
            <div className="space-y-5">
              <WaterSkeleton />
              <TodayMealsSkeleton />
            </div>
          </div>
        )}
      </Loading>
    </div>
  );
}

