"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Build a linear scale function from [d0,d1] domain to [r0,r1] range. */
export function scale(d0: number, d1: number, r0: number, r1: number) {
  const m = (r1 - r0) / (d1 - d0 || 1);
  return (v: number) => r0 + (v - d0) * m;
}

export interface FrameProps {
  width?: number;
  height?: number;
  padding?: { l: number; r: number; t: number; b: number };
  xLabel?: string;
  yLabel?: string;
  className?: string;
  children: (ctx: {
    iw: number;
    ih: number;
    pad: { l: number; r: number; t: number; b: number };
  }) => React.ReactNode;
}

/** A reusable dark plotting frame with axes + labels. Children receive inner dims. */
export function PlotFrame({
  width = 560,
  height = 380,
  padding = { l: 52, r: 18, t: 16, b: 44 },
  xLabel,
  yLabel,
  className,
  children,
}: FrameProps) {
  const iw = width - padding.l - padding.r;
  const ih = height - padding.t - padding.b;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-auto w-full select-none", className)}
      role="img"
    >
      {/* plot background */}
      <rect
        x={padding.l}
        y={padding.t}
        width={iw}
        height={ih}
        rx={8}
        fill="#0b0f17"
        stroke="#1c2636"
      />
      {/* axes */}
      <line
        x1={padding.l}
        y1={padding.t + ih}
        x2={padding.l + iw}
        y2={padding.t + ih}
        stroke="#2a3850"
      />
      <line x1={padding.l} y1={padding.t} x2={padding.l} y2={padding.t + ih} stroke="#2a3850" />
      {xLabel ? (
        <text
          x={padding.l + iw / 2}
          y={height - 8}
          textAnchor="middle"
          className="fill-ink-faint"
          fontSize="12"
        >
          {xLabel}
        </text>
      ) : null}
      {yLabel ? (
        <text
          x={14}
          y={padding.t + ih / 2}
          textAnchor="middle"
          transform={`rotate(-90 14 ${padding.t + ih / 2})`}
          className="fill-ink-faint"
          fontSize="12"
        >
          {yLabel}
        </text>
      ) : null}
      <g>{children({ iw, ih, pad: padding })}</g>
    </svg>
  );
}

/** A labelled segmented toggle used across visualizations. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-bg-soft p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
            value === o.value ? "bg-accent text-bg" : "text-ink-dim hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Small legend dot + label. */
export function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-dim">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

/** Stat readout chip. */
export function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-line bg-bg-soft px-3 py-2">
      <div className="text-[10.5px] uppercase tracking-widest text-ink-faint">{label}</div>
      <div className="font-mono text-base font-semibold" style={tone ? { color: tone } : undefined}>
        {value}
      </div>
    </div>
  );
}
