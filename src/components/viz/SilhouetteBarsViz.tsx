"use client";

import * as React from "react";
import { PlotFrame, scale, Segmented, Stat } from "@/components/viz/plotkit";

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CLUSTER_COLORS = ["#4f9cff", "#34d399", "#fbbf24", "#a78bfa", "#22d3ee"];

// per-K clusters: [size, mean silhouette]; K=2 reproduces Project 2 (225/75, means 0.24/0.35, avg≈0.27)
const CONFIG: Record<number, [number, number][]> = {
  2: [[45, 0.24], [15, 0.35]],
  3: [[30, 0.2], [18, 0.26], [12, 0.18]],
  4: [[24, 0.16], [16, 0.22], [12, 0.2], [8, 0.12]],
  5: [[20, 0.13], [14, 0.18], [12, 0.17], [8, 0.14], [6, 0.1]],
};

function build(K: number) {
  const r = mulberry32(K * 13 + 1);
  const bars: { s: number; c: number }[] = [];
  CONFIG[K].forEach(([size, mean], ci) => {
    const vals: number[] = [];
    for (let i = 0; i < size; i++) {
      let s = mean + (r() - 0.45) * 0.55;
      s = Math.max(-0.2, Math.min(0.88, s));
      vals.push(s);
    }
    vals.sort((a, b) => b - a);
    vals.forEach((s) => bars.push({ s, c: ci }));
  });
  const avg = bars.reduce((acc, b) => acc + b.s, 0) / bars.length;
  return { bars, avg, sizes: CONFIG[K].map((c) => c[0]) };
}

function verdict(avg: number) {
  if (avg > 0.7) return { t: "strong", color: "#34d399" };
  if (avg > 0.5) return { t: "reasonable", color: "#34d399" };
  if (avg > 0.25) return { t: "weak", color: "#fbbf24" };
  return { t: "none", color: "#fb7185" };
}

export default function SilhouetteBarsViz() {
  const [K, setK] = React.useState(2);
  const { bars, avg } = React.useMemo(() => build(K), [K]);
  const v = verdict(avg);
  const n = bars.length;

  return (
    <div className="space-y-4">
      <Segmented
        value={String(K)}
        onChange={(s) => setK(parseInt(s))}
        options={[
          { value: "2", label: "K = 2" },
          { value: "3", label: "K = 3" },
          { value: "4", label: "K = 4" },
          { value: "5", label: "K = 5" },
        ]}
      />

      <PlotFrame xLabel="silhouette width s(i)" yLabel="observations (sorted, by cluster)" height={360}>
        {({ iw, ih, pad }) => {
          const sx = scale(-0.3, 1, pad.l, pad.l + iw);
          const bh = ih / n;
          const x0 = sx(0);
          const xAvg = sx(avg);
          return (
            <>
              <line x1={x0} y1={pad.t} x2={x0} y2={pad.t + ih} stroke="#2a3850" />
              {bars.map((b, i) => {
                const y = pad.t + i * bh;
                const xv = sx(b.s);
                const neg = b.s < 0;
                return (
                  <rect
                    key={i}
                    x={Math.min(x0, xv)}
                    y={y}
                    width={Math.abs(xv - x0)}
                    height={Math.max(0.6, bh - 0.4)}
                    fill={neg ? "#fb7185" : CLUSTER_COLORS[b.c]}
                    fillOpacity={0.85}
                  />
                );
              })}
              {/* average line */}
              <line x1={xAvg} y1={pad.t} x2={xAvg} y2={pad.t + ih} stroke="#e6edf3" strokeDasharray="4 3" />
              <text x={xAvg + 4} y={pad.t + 12} fontSize="10" className="fill-ink">
                avg = {avg.toFixed(2)}
              </text>
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap gap-3">
        <Stat label="avg silhouette width" value={avg.toFixed(2)} tone={v.color} />
        <Stat label="structure" value={v.t} tone={v.color} />
        <Stat label="negative s(i)" value={`${bars.filter((b) => b.s < 0).length}`} tone="#fb7185" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        The silhouette coefficient (average <span className="font-mono">s(i)</span>) is highest at{" "}
        <span className="text-ink">K = 2</span> — exactly what <span className="text-ink">Project 2</span> found:{" "}
        <span className="font-mono text-warn">avg ≈ 0.27</span>, in the <span className="text-warn">weak-structure</span>{" "}
        band (0.26–0.50). The negative-silhouette bars (red) are points sitting closer to the neighbouring cluster — the
        9 borderline cakes that PAM couldn&apos;t cleanly separate from the biscuit-like cluster.
      </p>
    </div>
  );
}
