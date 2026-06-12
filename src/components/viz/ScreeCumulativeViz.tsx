"use client";

import * as React from "react";
import { PlotFrame, scale, Stat, LegendDot } from "@/components/viz/plotkit";

// proportion of variance explained per PC (8 standardized nutrients, matches Project 1: 3 PCs≈79%, 4≈90%)
const PVE = [0.42, 0.22, 0.15, 0.11, 0.05, 0.03, 0.015, 0.005];
const CUM = PVE.reduce<number[]>((acc, v, i) => [...acc, (acc[i - 1] ?? 0) + v], []);

export default function ScreeCumulativeViz() {
  const [k, setK] = React.useState(3);
  const p = PVE.length;
  const lo = 0.5,
    hi = p + 0.5;

  return (
    <div className="space-y-4">
      <PlotFrame xLabel="principal component" yLabel="proportion of variance">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(0, 1, pad.t + ih, pad.t);
          return (
            <>
              {/* 80% reference */}
              <line x1={pad.l} y1={sy(0.8)} x2={pad.l + iw} y2={sy(0.8)} stroke="#5d6b7e" strokeDasharray="4 3" />
              <text x={pad.l + iw - 4} y={sy(0.8) - 4} fontSize="10" textAnchor="end" className="fill-ink-faint">
                80% guideline
              </text>
              {/* selection shading */}
              <rect x={pad.l} y={pad.t} width={sx(k + 0.5) - pad.l} height={ih} fill="rgba(79,156,255,0.06)" />
              {/* eigenvalue bars (scree) */}
              {PVE.map((v, i) => {
                const cx = sx(i + 1);
                const w = (sx(2) - sx(1)) * 0.5;
                const yy = sy(v);
                const sel = i + 1 <= k;
                return (
                  <rect
                    key={i}
                    x={cx - w / 2}
                    y={yy}
                    width={w}
                    height={pad.t + ih - yy}
                    rx={2}
                    fill={sel ? "#4f9cff" : "#33425c"}
                    className="cursor-pointer"
                    onClick={() => setK(i + 1)}
                  />
                );
              })}
              {/* cumulative line */}
              <path
                d={CUM.map((v, i) => `${i === 0 ? "M" : "L"}${sx(i + 1).toFixed(1)},${sy(v).toFixed(1)}`).join(" ")}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={2}
              />
              {CUM.map((v, i) => (
                <circle
                  key={i}
                  cx={sx(i + 1)}
                  cy={sy(v)}
                  r={i + 1 === k ? 5 : 3.2}
                  fill="#fbbf24"
                  stroke={i + 1 === k ? "#fff" : "none"}
                  strokeWidth={1.5}
                  className="cursor-pointer"
                  onClick={() => setK(i + 1)}
                />
              ))}
              {/* PC labels */}
              {PVE.map((_, i) => (
                <text key={i} x={sx(i + 1)} y={pad.t + ih + 14} fontSize="10" textAnchor="middle" className="fill-ink-faint">
                  {i + 1}
                </text>
              ))}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[12px] text-ink-dim">click a bar to choose k:</span>
        {[1, 2, 3, 4, 5].map((kk) => (
          <button
            key={kk}
            onClick={() => setK(kk)}
            className={
              "rounded-md border px-2.5 py-1 text-[12px] transition-colors " +
              (k === kk ? "border-accent bg-accent text-bg" : "border-line bg-bg-soft text-ink-dim hover:text-ink")
            }
          >
            k = {kk}
          </button>
        ))}
        <Stat label={`variance with k=${k}`} value={`${(CUM[k - 1] * 100).toFixed(0)}%`} tone={CUM[k - 1] >= 0.8 ? "#34d399" : "#fbbf24"} />
      </div>

      <div className="flex flex-wrap gap-3">
        <LegendDot color="#4f9cff" label="scree (eigenvalue per PC)" />
        <LegendDot color="#fbbf24" label="cumulative variance" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        The scree bars drop steeply through PC1–PC2 then flatten — the <span className="text-ink">elbow at PC3</span>.
        In <span className="text-ink">Project 1</span> the first three components reached{" "}
        <span className="font-mono text-good">≈79%</span> (just under the 80% line) and four reached{" "}
        <span className="font-mono">≈90%</span>, so retaining <span className="text-ink">k = 3</span> trades a little
        information for a much simpler representation.
      </p>
    </div>
  );
}
