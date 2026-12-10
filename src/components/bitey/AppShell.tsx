import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, Compass, Home, ScanLine, UserRound, NotebookPen } from "lucide-react";
import type { ReactNode } from "react";
import { useLiveSync } from "@/lib/live";
import { cn } from "@/lib/utils";
import { Logo } from "./Mascot";

const NAV = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/scan", label: "Scan", icon: ScanLine, primary: true },
  { to: "/progress", label: "Progress", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

export function AppShell({ children, hideNavOnMobile = false }: { children: ReactNode; hideNavOnMobile?: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useLiveSync();
  const isActive = (to: string) => pathname === to || pathname.startsWith(to + "/");

  return (
    <div className="min-h-dvh">
      {/* Desktop rail */}
      <aside className="fixed inset-y-4 left-4 z-40 hidden w-[232px] flex-col rounded-[2rem] glass p-5 lg:flex">
        <Link to="/home" className="px-2 py-1">
          <Logo />
        </Link>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {NAV.filter((n) => !("primary" in n)).map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "press flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-muted-foreground hover:bg-card/70 hover:text-foreground",
                isActive(n.to) && "bg-card text-foreground shadow-soft",
              )}
            >
              <n.icon className="size-5" strokeWidth={isActive(n.to) ? 2.4 : 2} />
              {n.label}
            </Link>
          ))}
          <Link
            to="/diary"
            className={cn(
              "press flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-muted-foreground hover:bg-card/70 hover:text-foreground",
              isActive("/diary") && "bg-card text-foreground shadow-soft",
            )}
          >
            <NotebookPen className="size-5" />
            Food diary
          </Link>
        </nav>
        <Link
          to="/scan"
          className="press mt-auto flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-float"
        >
          <ScanLine className="size-5" />
          Scan a meal
        </Link>
      </aside>

      <main className={cn("mx-auto w-full max-w-[1120px] px-5 pt-[max(env(safe-area-inset-top),1.25rem)] sm:px-8 lg:pl-[280px] lg:pr-10 lg:pt-8", hideNavOnMobile ? "pb-10" : "pb-32 lg:pb-12")}>
        <div className="animate-content-in">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      {!hideNavOnMobile && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 px-4 pb-safe lg:hidden"
        >
          <div className="glass-strong mx-auto flex max-w-md items-center justify-between rounded-[1.75rem] px-2 py-2">
            {NAV.map((n) =>
              "primary" in n ? (
                <Link
                  key={n.to}
                  to={n.to}
                  aria-label="Scan a meal"
                  className="press -mt-7 grid size-[60px] place-items-center rounded-full bg-primary text-primary-foreground shadow-float ring-4 ring-background"
                >
                  <n.icon className="size-6" strokeWidth={2.2} />
                </Link>
              ) : (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "press flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-medium text-muted-foreground",
                    isActive(n.to) && "text-foreground",
                  )}
                >
                  <n.icon className="size-[22px]" strokeWidth={isActive(n.to) ? 2.4 : 1.9} />
                  {n.label}
                  <span className={cn("h-1 w-1 rounded-full bg-transparent", isActive(n.to) && "bg-coral-deep")} />
                </Link>
              ),
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, action, back }: { title: string; subtitle?: string; action?: ReactNode; back?: ReactNode }) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4 animate-rise">
      <div className="min-w-0">
        {back}
        <h1 className="text-title">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
