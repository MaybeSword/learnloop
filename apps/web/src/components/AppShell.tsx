"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { CobbMark } from "./CobbMark";
import { applyThemePreference, loadSettings } from "@/lib/settings";

const NAV_ITEMS = [
  { href: "/library/", matchPrefix: "/library", label: "Library" },
  { href: "/lessons/", matchPrefix: "/lessons", label: "Lessons" },
  { href: "/my-courses/", matchPrefix: "/my-courses", label: "My courses" },
  { href: "/settings/", matchPrefix: "/settings", label: "Settings" },
] as const;

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    const settings = loadSettings();
    applyThemePreference(settings.theme);
    document.documentElement.classList.toggle("reduced-motion", settings.reducedMotion);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CobbMark className="h-8 w-8 shrink-0" />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg font-semibold tracking-tight text-ink">
                Plinth
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Web companion
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const isHomeLibrary = item.href === "/library/" && pathname === "/";
              const isActive = isHomeLibrary || pathname.startsWith(item.matchPrefix);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isActive
                      ? "bg-ink text-canvas"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <span
            className="hidden items-center gap-1.5 rounded-full border border-mineral/30 bg-mineral-soft px-2.5 py-1 font-mono text-[11px] font-medium text-mineral md:inline-flex"
            title="Static build backed by seeded JSON. No model calls or network requests."
          >
            <span className="h-1.5 w-1.5 rounded-full bg-mineral" aria-hidden="true" />
            Seeded · Offline
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <span className="font-semibold text-ink">Plinth</span> · Free and open source (MIT). No
            accounts or ads.
          </p>
          <p className="font-mono text-[11px]">
            Static demo data · Progress saved in this browser only
          </p>
        </div>
      </footer>
    </div>
  );
}
