"use client";

import * as React from "react";
import { PlotFrame, scale, LegendDot } from "@/components/viz/plotkit";

type Kind = "regular" | "good" | "ortho" | "bad";
interface Obs {
  id: string;
  sd: number; // score distance
  od: number; // orthogonal distance
  kind: Kind;
}

const SD_CUT = 2.7; // sqrt(chi^2_k,0.975)
const OD_CUT = 2.5;

const KIND = {
  regular: { color: "#9aa7b8", label: "regular" },
  good: { color: "#34d399", label: "good leverage" },
  ortho: { color: "#fbbf24", label: "orthogonal outlier" },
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

const OBS: Obs[] = (() => {
  const r = mulberry32(5);
  const out: Obs[] = [];
  for (let i = 0; i < 40; i++) out.push({ id: `o${i}`, sd: 0.3 + r() * 2.0, od: 0.2 + r() * 1.9, kind: "regular" });
  out.push({ id: "G1", sd: 3.6, od: 1.1, kind: "good" });
  out.push({ id: "G2", sd: 4.4, od: 1.6, kind: "good" });
  out.push({ id: "G3", sd: 3.2, od: 0.9, kind: "good" });
  out.push({ id: "Z1", sd: 1.2, od: 3.7, kind: "ortho" });
  out.push({ id: "Z2", sd: 1.9, od: 4.5, kind: "ortho" });
  out.push({ id: "B1", sd: 4.1, od: 3.9, kind: "bad" });
  out.push({ id: "B2", sd: 5.0, od: 5.1, kind: "bad" });
  out.push({ id: "B3", sd: 3.5, od: 3.2, kind: "bad" });
  return out;
})();

export default function PcaOutlierMap() {
  const [hover, setHover] = React.useState<Obs | null>(null);
  const loX = 0,
    hiX = 5.6,
    loY = 0,
    hiY = 5.6;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {(Object.keys(KIND) as Kind[]).map((k) => (
          <LegendDot key={k} color={KIND[k].color} label={KIND[k].label} />
        ))}
      </div>

      <div className="relative">
        <PlotFrame xLabel="score distance  SD (within the PCA subspace)" yLabel="orthogonal distance  OD">
          {({ iw, ih, pad }) => {
            const sx = scale(loX, hiX, pad.l, pad.l + iw);
            const sy = scale(loY, hiY, pad.t + ih, pad.t);
            const xCut = sx(SD_CUT);
            const yCut = sy(OD_CUT);
            return (
              <>
                {/* quadrant tints */}
                <rect x={pad.l} y={pad.t} width={xCut - pad.l} height={yCut - pad.t} fill="rgba(251,191,36,0.04)" />
                <rect x={xCut} y={pad.t} width={pad.l + iw - xCut} height={yCut - pad.t} fill="rgba(251,113,133,0.05)" />
                <rect x={xCut} y={yCut} width={pad.l + iw - xCut} height={pad.t + ih - yCut} fill="rgba(52,211,153,0.04)" />
                {/* cutoffs */}
                <line x1={xCut} y1={pad.t} x2={xCut} y2={pad.t + ih} stroke="#46587a" strokeDasharray="4 3" />
                <line x1={pad.l} y1={yCut} x2={pad.l + iw} y2={yCut} stroke="#46587a" strokeDasharray="4 3" />
                <text x={xCut + 4} y={pad.t + 12} fontSize="10" className="fill-ink-faint">
                  SD cutoff √χ²(0.975)
                </text>
                <text x={pad.l + 4} y={yCut - 4} fontSize="10" className="fill-ink-faint">
                  OD cutoff
                </text>
                {/* quadrant labels */}
                <text x={pad.l + 8} y={pad.t + ih - 8} fontSize="10.5" className="fill-ink-faint">
                  regular
                </text>
                <text x={pad.l + iw - 8} y={pad.t + ih - 8} fontSize="10.5" textAnchor="end" className="fill-good">
                  good leverage
                </text>
                <text x={pad.l + 8} y={pad.t + 26} fontSize="10.5" className="fill-warn">
                  orthogonal
                </text>
                <text x={pad.l + iw - 8} y={pad.t + 26} fontSize="10.5" textAnchor="end" className="fill-bad">
                  bad leverage
                </text>
                {OBS.map((o) => (
                  <circle
                    key={o.id}
                    cx={sx(o.sd)}
                    cy={sy(o.od)}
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
              SD {hover.sd.toFixed(1)} · OD {hover.od.toFixed(1)}
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-2 text-[13px] text-ink-dim sm:grid-cols-2">
        <p>
          <span className="text-good">Good leverage</span> — large SD, small OD: lies on the subspace but far from the
          centre; stabilises loadings.
        </p>
        <p>
          <span className="text-warn">Orthogonal outlier</span> — small SD, large OD: projects normally but sits off the
          subspace.
        </p>
        <p>
          <span className="text-bad">Bad leverage</span> — large SD <em>and</em> large OD: tilts classical PCA the most.
        </p>
        <p>
          <span className="text-ink-faint">Regular</span> — inside both cutoffs. Under normality{" "}
          <span className="font-mono">SD² ∼ χ²ₖ</span>; OD<sup>2/3</sup> ≈ normal sets its cutoff.
        </p>
      </div>
    </div>
  );
}
