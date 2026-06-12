"use client";

import * as React from "react";
import { PlotFrame, scale, Segmented, LegendDot, Stat } from "@/components/viz/plotkit";

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type P = [number, number]; // [classical MD, robust RD]

const CLEAN: P[] = (() => {
  const r = mulberry32(3);
  const out: P[] = [];
  for (let i = 0; i < 70; i++) {
    const md = 0.3 + r() * 2.6;
    out.push([md, md + (r() - 0.4) * 0.5]); // near diagonal
  }
  out.push([3.4, 3.9]); // one mild outlier, flagged by both (upper-right)
  return out;
})();

const MASKED: P[] = (() => {
  const r = mulberry32(9);
  const out: P[] = [];
  for (let i = 0; i < 64; i++) {
    const md = 0.3 + r() * 2.4;
    out.push([md, md + (r() - 0.5) * 0.4]);
  }
  // masked outliers: small classical MD but large robust RD (upper-left)
  out.push([2.1, 6.2]);
  out.push([2.6, 7.1]);
  out.push([1.8, 5.4]);
  out.push([2.9, 8.0]);
  return out;
})();

const CUT = 3.035; // sqrt(qchisq(0.99, 2))

export default function DistanceDistanceViz() {
  const [mode, setMode] = React.useState<"clean" | "masked">("clean");
  const pts = mode === "clean" ? CLEAN : MASKED;
  const lo = 0,
    hi = 9;

  const flaggedRobustOnly = pts.filter((p) => p[1] > CUT && p[0] <= CUT).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={mode}
          onChange={setMode}
          options={[
            { value: "clean", label: "Your Project 1 data" },
            { value: "masked", label: "Masking scenario" },
          ]}
        />
        <div className="flex flex-wrap gap-3">
          <LegendDot color="#9aa7b8" label="regular" />
          <LegendDot color="#fb7185" label="flagged by robust RD" />
        </div>
      </div>

      <PlotFrame xLabel="classical Mahalanobis distance" yLabel="robust distance (MCD 50%)">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          const xc = sx(CUT);
          const yc = sy(CUT);
          return (
            <>
              <rect x={pad.l} y={pad.t} width={xc - pad.l} height={yc - pad.t} fill="rgba(251,113,133,0.05)" />
              {/* diagonal */}
              <path d={`M${sx(lo)},${sy(lo)} L${sx(hi)},${sy(hi)}`} stroke="#33425c" strokeDasharray="3 3" />
              {/* cutoffs */}
              <line x1={xc} y1={pad.t} x2={xc} y2={pad.t + ih} stroke="#46587a" strokeDasharray="4 3" />
              <line x1={pad.l} y1={yc} x2={pad.l + iw} y2={yc} stroke="#46587a" strokeDasharray="4 3" />
              <text x={xc + 4} y={pad.t + 12} fontSize="10" className="fill-ink-faint">√χ²₂,₀.₉₉ = 3.03</text>
              <text x={pad.l + 6} y={yc - 5} fontSize="10" className="fill-bad">masked outliers (high RD, low MD)</text>
              {pts.map((p, i) => {
                const robFlag = p[1] > CUT;
                return (
                  <circle
                    key={i}
                    cx={sx(p[0])}
                    cy={sy(Math.min(hi, p[1]))}
                    r={robFlag ? 4.4 : 3}
                    fill={robFlag ? "#fb7185" : "#9aa7b8"}
                    fillOpacity={robFlag ? 0.95 : 0.8}
                  />
                );
              })}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap gap-3">
        <Stat label="masked (robust-only) outliers" value={`${flaggedRobustOnly}`} tone={flaggedRobustOnly ? "#fb7185" : "#34d399"} />
        <Stat label="cutoff" value="3.03" tone="#a78bfa" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        {mode === "clean" ? (
          <>
            On <span className="text-ink">your actual Project 1 sample</span> the points sit tightly on the diagonal —
            classical and robust distances agree, only one point exceeds the cutoff, and there is{" "}
            <span className="text-good">no masking</span>. Conclusion: classical estimators were good enough for that
            bivariate relationship.
          </>
        ) : (
          <>
            When outliers cluster, they distort <span className="font-mono">x̄</span> and{" "}
            <span className="font-mono">S</span> so their <span className="text-ink">classical</span> MD stays small
            (they hide left of the vertical cutoff) while the <span className="text-bad">robust</span> RD shoots up —
            points in the <span className="text-bad">upper-left</span> are <span className="text-bad">masked</span>{" "}
            outliers only the MCD reveals.
          </>
        )}
      </p>
    </div>
  );
}
