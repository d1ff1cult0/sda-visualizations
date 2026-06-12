"use client";

import * as React from "react";
import { PlotFrame, scale, Stat } from "@/components/viz/plotkit";

/* deterministic right-skewed (log-normal-ish) sample */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const RAW: number[] = (() => {
  const r = mulberry32(7);
  const out: number[] = [];
  for (let i = 0; i < 160; i++) {
    // Box-Muller -> normal, then exp for log-normal (positive, right-skew)
    const u1 = Math.max(r(), 1e-9);
    const u2 = r();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    out.push(Math.exp(0.62 * z + 1.4));
  }
  return out;
})();

function boxcox(x: number, lam: number) {
  return Math.abs(lam) < 1e-6 ? Math.log(x) : (Math.pow(x, lam) - 1) / lam;
}
function skewness(a: number[]) {
  const n = a.length;
  const m = a.reduce((s, v) => s + v, 0) / n;
  const s2 = a.reduce((s, v) => s + (v - m) ** 2, 0) / n;
  const s3 = a.reduce((s, v) => s + (v - m) ** 3, 0) / n;
  return s3 / Math.pow(s2, 1.5);
}

const BINS = 26;

export default function BoxCoxViz() {
  const [lam, setLam] = React.useState(0);

  const transformed = React.useMemo(() => RAW.map((x) => boxcox(x, lam)), [lam]);
  const skew = React.useMemo(() => skewness(transformed), [transformed]);

  // standardize for stable display
  const { bars, normCurve } = React.useMemo(() => {
    const n = transformed.length;
    const m = transformed.reduce((s, v) => s + v, 0) / n;
    const sd = Math.sqrt(transformed.reduce((s, v) => s + (v - m) ** 2, 0) / n);
    const z = transformed.map((v) => (v - m) / sd);
    const lo = -3.2;
    const hi = 3.2;
    const w = (hi - lo) / BINS;
    const counts = new Array(BINS).fill(0);
    z.forEach((v) => {
      const idx = Math.min(BINS - 1, Math.max(0, Math.floor((v - lo) / w)));
      counts[idx]++;
    });
    const maxCount = Math.max(...counts);
    const bars = counts.map((c, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, c, h: c / maxCount }));
    // standard normal density scaled to same peak (≈0.399)
    const normCurve: [number, number][] = [];
    for (let i = 0; i <= 80; i++) {
      const xx = lo + (i / 80) * (hi - lo);
      const d = Math.exp(-0.5 * xx * xx) / Math.sqrt(2 * Math.PI);
      normCurve.push([xx, d / 0.399]);
    }
    return { bars, normCurve };
  }, [transformed]);

  const absSkew = Math.abs(skew);
  const skewTone = absSkew < 0.25 ? "#34d399" : absSkew < 0.7 ? "#fbbf24" : "#fb7185";
  const verdict = absSkew < 0.25 ? "≈ normal" : absSkew < 0.7 ? "mild skew" : "skewed";

  const lo = -3.2;
  const hi = 3.2;

  return (
    <div className="space-y-4">
      <PlotFrame xLabel="standardized transformed value" yLabel="frequency">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(0, 1.05, pad.t + ih, pad.t);
          return (
            <>
              {bars.map((b, i) => {
                const x = sx(b.x0);
                const wbar = sx(b.x1) - sx(b.x0);
                const y = sy(b.h);
                return (
                  <rect
                    key={i}
                    x={x + 0.5}
                    y={y}
                    width={Math.max(0, wbar - 1)}
                    height={pad.t + ih - y}
                    fill="#4f9cff"
                    fillOpacity={0.55}
                    rx={1}
                  />
                );
              })}
              {/* normal reference */}
              <path
                d={normCurve
                  .map(([x, y], i) => `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke="#34d399"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]">
          <div className="mb-1.5 flex items-center justify-between text-[12px] text-ink-dim">
            <span>
              transformation parameter <span className="font-mono text-ink">λ = {lam.toFixed(2)}</span>
            </span>
            <span className="text-ink-faint">{Math.abs(lam) < 1e-6 ? "log transform" : "power transform"}</span>
          </div>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.05}
            value={lam}
            onChange={(e) => setLam(parseFloat(e.target.value))}
            className="w-full accent-accent"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint">
            <span>−2</span>
            <span>0 (ln x)</span>
            <span>2</span>
          </div>
        </div>
        <Stat label="skewness b₁" value={skew.toFixed(2)} tone={skewTone} />
        <Stat label="verdict" value={verdict} tone={skewTone} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { v: 0, l: "0 · log" },
          { v: 0.5, l: "½ · sqrt" },
          { v: 0.333, l: "⅓ · cube-root" },
          { v: 1, l: "1 · none" },
        ].map((p) => (
          <button
            key={p.l}
            onClick={() => setLam(p.v)}
            className="rounded-md border border-line bg-bg-soft px-2.5 py-1 text-[12px] text-ink-dim transition-colors hover:border-accent/40 hover:text-ink"
          >
            λ = {p.l}
          </button>
        ))}
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        The raw data are strongly right-skewed. Box-Cox compresses large values for{" "}
        <span className="font-mono text-ink">λ &lt; 1</span>; the MLE picks the λ that best matches the green normal
        reference — here near <span className="font-mono text-good">λ ≈ 0</span>. In practice you report a{" "}
        <span className="text-ink">rounded λ</span> (0, ½, ⅓) that sits inside the likelihood-ratio confidence interval,
        then re-check normality with a Q-Q plot and Shapiro-Wilk.
      </p>
    </div>
  );
}
