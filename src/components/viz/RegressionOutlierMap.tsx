"use client";

import * as React from "react";
import { PlotFrame, scale, LegendDot } from "@/components/viz/plotkit";

type Kind = "regular" | "vertical" | "good" | "bad";
interface Obs {
  id: string;
  rd: number; // robust distance (predictor space)
  res: number; // standardized LTS residual
  kind: Kind;
}
const RD_CUT = 2.6; // sqrt(chi^2_p,0.975)
const RES_CUT = 2.5; // ±2.5 (≈ z_0.005)

const KIND = {
  regular: { color: "#9aa7b8", label: "regular" },
  vertical: { color: "#22d3ee", label: "vertical outlier" },
  good: { color: "#34d399", label: "good leverage" },
  bad: { color: "#fb7185", label: "bad leverage" },
} as const;

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function norm(r: () => number) {
  const u1 = Math.max(r(), 1e-9);
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * r());
}

const OBS: Obs[] = (() => {
  const r = mulberry32(8);
  const out: Obs[] = [];
  for (let i = 0; i < 38; i++) out.push({ id: `o${i}`, rd: 0.3 + r() * 2.0, res: norm(r) * 1.0, kind: "regular" });
  out.push({ id: "V1", rd: 1.3, res: 3.4, kind: "vertical" });
  out.push({ id: "V2", rd: 1.7, res: -3.1, kind: "vertical" });
  out.push({ id: "G1", rd: 3.6, res: 0.8, kind: "good" });
  out.push({ id: "G2", rd: 4.5, res: -1.0, kind: "good" });
  out.push({ id: "B1", rd: 4.0, res: 4.2, kind: "bad" });
  out.push({ id: "B2", rd: 5.0, res: -3.6, kind: "bad" });
  out.push({ id: "B3", rd: 3.4, res: 3.0, kind: "bad" });
  return out;
})();

export default function RegressionOutlierMap() {
  const [hover, setHover] = React.useState<Obs | null>(null);
  const loX = 0,
    hiX = 5.6,
    loY = -5,
    hiY = 5;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {(Object.keys(KIND) as Kind[]).map((k) => (
          <LegendDot key={k} color={KIND[k].color} label={KIND[k].label} />
        ))}
      </div>

      <div className="relative">
        <PlotFrame xLabel="robust distance  RD (MCD, predictor space)" yLabel="standardized LTS residual">
          {({ iw, ih, pad }) => {
            const sx = scale(loX, hiX, pad.l, pad.l + iw);
            const sy = scale(loY, hiY, pad.t + ih, pad.t);
            const xCut = sx(RD_CUT);
            const yHi = sy(RES_CUT);
            const yLo = sy(-RES_CUT);
            return (
              <>
                {/* horizontal band = regular residual range */}
                <rect x={pad.l} y={yHi} width={iw} height={yLo - yHi} fill="rgba(52,211,153,0.04)" />
                {/* cutoffs */}
                <line x1={xCut} y1={pad.t} x2={xCut} y2={pad.t + ih} stroke="#46587a" strokeDasharray="4 3" />
                <line x1={pad.l} y1={yHi} x2={pad.l + iw} y2={yHi} stroke="#46587a" strokeDasharray="4 3" />
                <line x1={pad.l} y1={yLo} x2={pad.l + iw} y2={yLo} stroke="#46587a" strokeDasharray="4 3" />
                {/* zero line */}
                <line x1={pad.l} y1={sy(0)} x2={pad.l + iw} y2={sy(0)} stroke="#2a3850" />
                <text x={xCut + 4} y={pad.t + 12} fontSize="10" className="fill-ink-faint">
                  RD cutoff
                </text>
                <text x={pad.l + 4} y={yHi - 4} fontSize="10" className="fill-ink-faint">
                  +2.5
                </text>
                <text x={pad.l + 4} y={yLo + 12} fontSize="10" className="fill-ink-faint">
                  −2.5
                </text>
                {/* quadrant labels */}
                <text x={pad.l + iw - 8} y={pad.t + 14} fontSize="10.5" textAnchor="end" className="fill-bad">
                  bad leverage
                </text>
                <text x={pad.l + 8} y={pad.t + 14} fontSize="10.5" className="fill-cyan">
                  vertical
                </text>
                <text x={pad.l + iw - 8} y={sy(0) - 6} fontSize="10.5" textAnchor="end" className="fill-good">
                  good leverage
                </text>
                {OBS.map((o) => (
                  <circle
                    key={o.id}
                    cx={sx(o.rd)}
                    cy={sy(o.res)}
                    r={hover?.id === o.id ? 6 : o.kind === "regular" ? 3.2 : 4.4}
                    fill={KIND[o.kind].color}
                    fillOpacity={o.kind === "regular" ? 0.8 : 0.95}
                    stroke={hover?.id === o.id ? "#fff" : "none"}
                    strokeWidth={1.5}
                    onMouseEnter={() => setHover(o)}
                    onMouseLeave={() => setHover(null)}
                    className="cursor-pointer"
                  />
                ))}
              </>
            );
          }}
        </PlotFrame>
        {hover ? (
          <div className="pointer-events-none absolute right-3 top-3 rounded-lg border border-line bg-bg-elevate px-3 py-2 text-[12px] shadow-lg">
            <div className="font-mono font-semibold text-ink">{hover.id}</div>
            <div style={{ color: KIND[hover.kind].color }}>{KIND[hover.kind].label}</div>
            <div className="mt-0.5 text-ink-faint">
              RD {hover.rd.toFixed(1)} · resid {hover.res.toFixed(1)}
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-2 text-[13px] text-ink-dim sm:grid-cols-2">
        <p>
          <span className="text-cyan">Vertical outlier</span> — small RD, large |residual|: typical{" "}
          <span className="font-mono">x</span>, off-trend <span className="font-mono">y</span>.
        </p>
        <p>
          <span className="text-good">Good leverage</span> — large RD, small |residual|: outlying{" "}
          <span className="font-mono">x</span> but still fits the model.
        </p>
        <p>
          <span className="text-bad">Bad leverage</span> — large RD <em>and</em> large |residual|: tilts the OLS fit;
          LTS flags it.
        </p>
        <p>
          <span className="text-ink-faint">Regular</span> — inside both cutoffs. Built from{" "}
          <span className="font-mono">lmrob</span>/LTS residuals and MCD distances, not classical ones.
        </p>
      </div>
    </div>
  );
}
