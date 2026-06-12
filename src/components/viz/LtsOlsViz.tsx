"use client";

import * as React from "react";
import { PlotFrame, scale, LegendDot, Stat } from "@/components/viz/plotkit";

type P = [number, number];
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const INLIERS: P[] = (() => {
  const r = mulberry32(11);
  const out: P[] = [];
  for (let i = 0; i < 22; i++) {
    const x = 1 + r() * 6.5;
    const y = 1.1 + 0.95 * x + (r() - 0.5) * 1.1;
    out.push([x, y]);
  }
  return out;
})();
const LEVERAGE: P = [9.3, 1.4]; // far-right, low y → bad leverage point

function ols(pts: P[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0,
    sxx = 0;
  pts.forEach(([x, y]) => {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
  });
  const b1 = sxy / sxx;
  return { b1, b0: my - b1 * mx };
}

export default function LtsOlsViz() {
  const [withOut, setWithOut] = React.useState(false);

  const all = withOut ? [...INLIERS, LEVERAGE] : INLIERS;
  const olsFit = React.useMemo(() => ols(all), [all]);
  const ltsFit = React.useMemo(() => ols(INLIERS), []); // LTS trims the outlier → fits the clean majority

  const lo = 0,
    hi = 10;
  const line = (f: { b0: number; b1: number }, sx: (v: number) => number, sy: (v: number) => number) =>
    `M${sx(lo)},${sy(f.b0 + f.b1 * lo)} L${sx(hi)},${sy(f.b0 + f.b1 * hi)}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setWithOut((v) => !v)}
          className="rounded-lg border border-line bg-bg-soft px-3 py-1.5 text-[13px] font-medium text-ink-dim transition-colors hover:border-accent/40 hover:text-ink"
        >
          {withOut ? "Remove the leverage point" : "Add a bad leverage point"}
        </button>
        <div className="flex flex-wrap gap-3">
          <LegendDot color="#fb7185" label="OLS (least squares)" />
          <LegendDot color="#34d399" label="LTS (robust)" />
        </div>
      </div>

      <PlotFrame xLabel="x" yLabel="y">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          return (
            <>
              <path d={line(ltsFit, sx, sy)} stroke="#34d399" strokeWidth={2.5} strokeDasharray="6 3" />
              <path d={line(olsFit, sx, sy)} stroke="#fb7185" strokeWidth={2.5} />
              {INLIERS.map((p, i) => (
                <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r={3.6} fill="#9aa7b8" fillOpacity={0.85} />
              ))}
              {withOut ? (
                <circle cx={sx(LEVERAGE[0])} cy={sy(LEVERAGE[1])} r={6} fill="#fb7185" stroke="#fff" strokeWidth={1.5} />
              ) : null}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap gap-3">
        <Stat label="OLS slope" value={olsFit.b1.toFixed(2)} tone="#fb7185" />
        <Stat label="LTS slope" value={ltsFit.b1.toFixed(2)} tone="#34d399" />
        <Stat label="breakdown" value="OLS 0% · LTS ≤ 50%" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        A single <span className="text-bad">bad leverage point</span> at high <span className="font-mono">x</span> drags
        the <span className="text-bad">OLS line</span> toward it — the slope collapses, even though every other point is
        unchanged (breakdown value <span className="font-mono">1/n → 0</span>). The{" "}
        <span className="text-good">raw + reweighted LTS</span> fit minimises the{" "}
        <span className="font-mono">h</span> smallest squared residuals, so it ignores the outlier and tracks the clean
        majority (breakdown up to 50%). Plotting standardised LTS residuals against MCD robust distances then separates
        vertical outliers from good/bad leverage points.
      </p>
    </div>
  );
}
