"use client";

import * as React from "react";
import { Terminal, MousePointerClick, Lightbulb, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Hotspot, ROutput } from "@/lib/types";

const toneText = {
  accent: "decoration-accent/60 text-accent",
  good: "decoration-good/60 text-good",
  warn: "decoration-warn/60 text-warn",
  bad: "decoration-bad/60 text-bad",
  violet: "decoration-violet/60 text-violet",
  cyan: "decoration-cyan/60 text-cyan",
} as const;

const toneBorder = {
  accent: "border-accent/40",
  good: "border-good/40",
  warn: "border-warn/40",
  bad: "border-bad/40",
  violet: "border-violet/40",
  cyan: "border-cyan/40",
} as const;

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HotspotSpan({
  text,
  spot,
  active,
  onToggle,
}: {
  text: string;
  spot: Hotspot;
  active: boolean;
  onToggle: () => void;
}) {
  const tone = spot.tone ?? "accent";
  return (
    <span className="group/hs relative inline-block">
      <button
        onClick={onToggle}
        className={cn(
          "cursor-pointer rounded-[3px] px-0.5 underline decoration-dotted decoration-2 underline-offset-2 transition-colors",
          toneText[tone],
          active ? "bg-white/10" : "hover:bg-white/5",
        )}
      >
        {text}
      </button>
      <span
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-72 -translate-x-1/2 rounded-lg border bg-bg-elevate p-3 text-left opacity-0 shadow-xl shadow-black/40 transition-opacity duration-150",
          toneBorder[tone],
          active ? "opacity-100" : "group-hover/hs:opacity-100",
        )}
      >
        <span className={cn("mb-1 block font-mono text-xs font-semibold", toneText[tone])}>{spot.title}</span>
        <span className="block whitespace-normal font-sans text-[13px] leading-relaxed text-ink-dim">
          {spot.explain}
        </span>
        <span
          className={cn(
            "absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 border-b border-r bg-bg-elevate",
            toneBorder[tone],
          )}
        />
      </span>
    </span>
  );
}

function renderWithHotspots(
  text: string,
  hotspots: Hotspot[],
  activeKey: string | null,
  setActiveKey: (k: string | null) => void,
) {
  if (hotspots.length === 0) return text;
  const sorted = [...hotspots].sort((a, b) => b.token.length - a.token.length);
  const pattern = new RegExp(sorted.map((h) => escapeRegExp(h.token)).join("|"), "g");

  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const matched = m[0];
    const spot = hotspots.find((h) => h.token === matched)!;
    const key = `${matched}-${idx++}`;
    nodes.push(
      <HotspotSpan
        key={key}
        text={matched}
        spot={spot}
        active={activeKey === key}
        onToggle={() => setActiveKey(activeKey === key ? null : key)}
      />,
    );
    last = m.index + matched.length;
    if (matched.length === 0) pattern.lastIndex++; // safety
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function ROutputViewer({ data }: { data: ROutput }) {
  const [activeKey, setActiveKey] = React.useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg-soft">
      {/* title bar */}
      <div className="flex items-center gap-2 border-b border-line bg-bg-elevate/60 px-4 py-2.5">
        <Terminal className="h-4 w-4 text-accent" />
        <span className="text-[13px] font-semibold text-ink">{data.title}</span>
        {data.source ? (
          <span className="rounded-full border border-good/30 bg-good/10 px-2 py-0.5 text-[10.5px] font-medium text-good">
            {data.source}
          </span>
        ) : null}
        <span className="ml-auto hidden items-center gap-1.5 text-[11px] text-ink-faint sm:flex">
          <MousePointerClick className="h-3.5 w-3.5" />
          hover or click the highlighted tokens
        </span>
      </div>

      <p className="border-b border-line/60 px-4 py-2 text-[13px] text-ink-dim">{data.context}</p>

      {/* code */}
      <div className="px-4 pt-3">
        <pre className="overflow-x-auto rounded-lg border border-line/60 bg-black/30 px-3 py-2 text-[12.5px] leading-relaxed text-cyan/90">
          <code>{data.code}</code>
        </pre>
      </div>

      {/* output with hotspots */}
      <div className="px-4 pb-3 pt-3">
        <pre className="overflow-x-auto whitespace-pre rounded-lg border border-line/60 bg-black/40 px-3 py-3 text-[12.5px] leading-[1.7] text-ink">
          <code>{renderWithHotspots(data.output, data.hotspots, activeKey, setActiveKey)}</code>
        </pre>
      </div>

      {data.interpretation && data.interpretation.length ? (
        <div className="border-t border-line/60 bg-bg-elevate/30 px-4 py-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-ink-faint">
            <PenLine className="h-3.5 w-3.5" />
            Model-answer interpretation
          </div>
          <ul className="space-y-1.5">
            {data.interpretation.map((b, i) => (
              <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink-dim">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-cyan/70" />
                <span dangerouslySetInnerHTML={{ __html: b }} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {data.takeaway ? (
        <div className="flex items-start gap-2 border-t border-line/60 bg-accent-soft/40 px-4 py-2.5 text-[13px]">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span className="text-ink-dim">
            <span className="font-medium text-ink">Read it as: </span>
            {data.takeaway}
          </span>
        </div>
      ) : null}
    </div>
  );
}
