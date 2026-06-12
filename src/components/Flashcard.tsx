"use client";

import * as React from "react";
import { ChevronRight, AlertTriangle, Ban, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import type { Flashcard as FlashcardT } from "@/lib/types";

export function Flashcard({ card, defaultOpen = false }: { card: FlashcardT; defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div
      className={cn(
        "group rounded-xl border bg-bg-card/70 transition-colors",
        open ? "border-accent/40" : "border-line hover:border-line/80 hover:bg-bg-elevate/40",
      )}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
        aria-expanded={open}
      >
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-ink-faint transition-transform duration-200",
            open && "rotate-90 text-accent",
          )}
        />
        {card.tag ? <Badge tone="accent">{card.tag}</Badge> : null}
        <span className="flex-1 text-[15px] font-medium leading-snug text-ink">{card.question}</span>
        {!open ? (
          <span className="hidden shrink-0 text-[11px] uppercase tracking-widest text-ink-faint sm:block">
            reveal
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="animate-fade-in space-y-3 px-4 pb-4 pl-11">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-faint">
              Grading criteria — say all of this
            </p>
            <ul className="space-y-1.5">
              {card.criteria.map((c, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-ink-dim">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good" />
                  <span dangerouslySetInnerHTML={{ __html: c }} />
                </li>
              ))}
            </ul>
          </div>

          {card.avoid ? (
            <div className="flex gap-2 rounded-lg border border-line bg-bg-soft px-3 py-2 text-sm text-ink-dim">
              <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
              <span>
                <span className="font-medium text-ink">Do not include:</span> {card.avoid}
              </span>
            </div>
          ) : null}

          {card.trap ? (
            <div className="flex gap-2 rounded-lg border border-warn/30 bg-warn/[0.07] px-3 py-2 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
              <span className="text-ink">
                <span className="font-semibold text-warn">Exam tip / trap to avoid: </span>
                <span className="text-ink-dim" dangerouslySetInnerHTML={{ __html: card.trap }} />
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
