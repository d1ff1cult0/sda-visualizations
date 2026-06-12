import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------- Card ---------------------------------- */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-bg-card/80 backdrop-blur-sm shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset]",
        className,
      )}
      {...props}
    />
  );
}

/* --------------------------------- Badge ---------------------------------- */
const badgeTones = {
  neutral: "border-line bg-bg-elevate text-ink-dim",
  accent: "border-accent/30 bg-accent-soft text-accent",
  good: "border-good/30 bg-good/10 text-good",
  warn: "border-warn/40 bg-warn/10 text-warn",
  bad: "border-bad/40 bg-bad/10 text-bad",
  violet: "border-violet/30 bg-violet/10 text-violet",
  cyan: "border-cyan/30 bg-cyan/10 text-cyan",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
        badgeTones[tone],
        className,
      )}
      {...props}
    />
  );
}

/* -------------------------------- Section --------------------------------- */
export function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  tone = "accent",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  tone?: keyof typeof badgeTones;
}) {
  const ring = {
    neutral: "text-ink-dim",
    accent: "text-accent",
    good: "text-good",
    warn: "text-warn",
    bad: "text-bad",
    violet: "text-violet",
    cyan: "text-cyan",
  }[tone];
  return (
    <div className="flex items-start gap-3">
      <div className={cn("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-bg-elevate", ring)}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div>
        <h2 className="text-lg font-semibold leading-tight text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-sm text-ink-dim">{subtitle}</p> : null}
      </div>
    </div>
  );
}
