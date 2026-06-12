"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sigma, LayoutDashboard, GraduationCap, FolderGit2, BookMarked, ClipboardList, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHAPTERS } from "@/data/chapters";

function NavInner({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      {/* brand */}
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-3 border-b border-line px-5 py-5"
      >
        <div className="grid h-9 w-9 place-items-center rounded-lg border border-accent/30 bg-accent-soft text-accent">
          <Sigma className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-ink">SDA Exam Prep</div>
          <div className="text-[11px] text-ink-faint">G0O00 · revision deck</div>
        </div>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <Link
          href="/"
          onClick={onNavigate}
          className={cn(
            "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === "/"
              ? "bg-accent-soft text-accent"
              : "text-ink-dim hover:bg-bg-elevate hover:text-ink",
          )}
        >
          <LayoutDashboard className="h-4 w-4" />
          Overview
        </Link>

        <Link
          href="/exam"
          onClick={onNavigate}
          className={cn(
            "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === "/exam"
              ? "bg-accent-soft text-accent"
              : "text-ink-dim hover:bg-bg-elevate hover:text-ink",
          )}
        >
          <ClipboardList className="h-4 w-4" />
          Exam questions
        </Link>

        <Link
          href="/projects"
          onClick={onNavigate}
          className={cn(
            "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === "/projects"
              ? "bg-accent-soft text-accent"
              : "text-ink-dim hover:bg-bg-elevate hover:text-ink",
          )}
        >
          <FolderGit2 className="h-4 w-4" />
          Projects
        </Link>

        <Link
          href="/formulas"
          onClick={onNavigate}
          className={cn(
            "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === "/formulas"
              ? "bg-accent-soft text-accent"
              : "text-ink-dim hover:bg-bg-elevate hover:text-ink",
          )}
        >
          <BookMarked className="h-4 w-4" />
          Formula sheet
        </Link>

        <div className="mt-4 mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-ink-faint">
          Chapters
        </div>

        {CHAPTERS.map((c) => {
          const href = `/chapters/${c.slug}`;
          const active = pathname === href;
          return (
            <Link
              key={c.slug}
              href={href}
              onClick={onNavigate}
              className={cn(
                "group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active ? "bg-accent-soft text-accent" : "text-ink-dim hover:bg-bg-elevate hover:text-ink",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-md border text-[12px] font-semibold",
                  active
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-line bg-bg-elevate text-ink-faint group-hover:text-ink-dim",
                )}
              >
                {c.number}
              </span>
              <span className="flex-1 truncate">{c.title}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line px-5 py-4">
        <div className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-faint">
          <GraduationCap className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Closed-book written exam · oral-style theory + R-output interpretation.</span>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-line bg-bg-soft/80 backdrop-blur lg:block">
        <NavInner />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-bg-soft/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-bg-elevate text-ink-dim"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <Sigma className="h-5 w-5 text-accent" />
          <span className="text-sm font-semibold">SDA Exam Prep</span>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-in border-r border-line bg-bg-soft">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-lg border border-line bg-bg-elevate text-ink-dim"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            <NavInner onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
