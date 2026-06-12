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
function norm(r: () => number) {
  const u1 = Math.max(r(), 1e-9);
  const u2 = r();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// correlated bivariate normal
const PTS: [number, number][] = (() => {
  const r = mulberry32(21);
  const out: [number, number][] = [];
  for (let i = 0; i < 90; i++) {
    const z1 = norm(r);
    const z2 = norm(r);
    const x = 5 + 1.8 * z1;
    const y = 5 + 0.85 * (1.4 * z1 + 0.7 * z2); // strong positive correlation
    out.push([x, y]);
  }
  return out;
})();

function meanCov(pts: [number, number][]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxx = 0,
    syy = 0,
    sxy = 0;
  pts.forEach(([x, y]) => {
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
    sxy += (x - mx) * (y - my);
  });
  sxx /= n - 1;
  syy /= n - 1;
  sxy /= n - 1;
  return { mx, my, sxx, syy, sxy };
}

// eigen of symmetric 2x2
function eigen2(a: number, b: number, d: number) {
  const tr = a + d;
  const det = a * d - b * b;
  const disc = Math.sqrt(Math.max(0, (tr / 2) ** 2 - det));
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  // eigenvector for l1
  let vx = b,
    vy = l1 - a;
  if (Math.abs(b) < 1e-9) {
    vx = 1;
    vy = 0;
  }
  const nrm = Math.hypot(vx, vy);
  return { l1, l2, ang: Math.atan2(vy / nrm, vx / nrm) };
}

const C = 2.716; // sqrt(chi^2_2, 0.975) ≈ 97.5% tolerance

export default function MahalanobisViz() {
  const [metric, setMetric] = React.useState<"maha" | "eucl">("maha");
  const stats = React.useMemo(() => meanCov(PTS), []);
  const { mx, my, sxx, syy, sxy } = stats;
  const ev = React.useMemo(() => eigen2(sxx, sxy, syy), [sxx, sxy, syy]);

  // inverse covariance for Mahalanobis
  const det = sxx * syy - sxy * sxy;
  const inv = { a: syy / det, b: -sxy / det, d: sxx / det };
  const maha = (x: number, y: number) => {
    const dx = x - mx;
    const dy = y - my;
    return Math.sqrt(inv.a * dx * dx + 2 * inv.b * dx * dy + inv.d * dy * dy);
  };
  // Euclidean radius set to match ellipse "size": use average std * C
  const eRad = C * Math.sqrt((sxx + syy) / 2);
  const eucl = (x: number, y: number) => Math.hypot(x - mx, y - my);

  const lo = 0,
    hi = 10;
  let nMis = 0;
  PTS.forEach(([x, y]) => {
    const inMaha = maha(x, y) <= C;
    const inEucl = eucl(x, y) <= eRad;
    if (inMaha !== inEucl) nMis++;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={metric}
          onChange={setMetric}
          options={[
            { value: "maha", label: "Mahalanobis (ellipse)" },
            { value: "eucl", label: "Euclidean (circle)" },
          ]}
        />
        <div className="flex flex-wrap gap-3">
          <LegendDot color="#34d399" label="inside boundary" />
          <LegendDot color="#fb7185" label="flagged outside" />
        </div>
      </div>

      <PlotFrame xLabel="x₁" yLabel="x₂">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          // ellipse path
          const steps = 80;
          const ellipse: string[] = [];
          for (let i = 0; i <= steps; i++) {
            const th = (i / steps) * 2 * Math.PI;
            const ex = C * Math.sqrt(ev.l1) * Math.cos(th);
            const ey = C * Math.sqrt(ev.l2) * Math.sin(th);
            const rx = mx + ex * Math.cos(ev.ang) - ey * Math.sin(ev.ang);
            const ry = my + ex * Math.sin(ev.ang) + ey * Math.cos(ev.ang);
            ellipse.push(`${i === 0 ? "M" : "L"}${sx(rx).toFixed(1)},${sy(ry).toFixed(1)}`);
          }
          const inside = (x: number, y: number) => (metric === "maha" ? maha(x, y) <= C : eucl(x, y) <= eRad);
          return (
            <>
              {/* both boundaries; active one highlighted */}
              <circle
                cx={sx(mx)}
                cy={sy(my)}
                r={Math.abs(sx(mx + eRad) - sx(mx))}
                fill={metric === "eucl" ? "rgba(79,156,255,0.06)" : "none"}
                stroke={metric === "eucl" ? "#4f9cff" : "#33425c"}
                strokeWidth={metric === "eucl" ? 2 : 1}
                strokeDasharray={metric === "eucl" ? "0" : "3 3"}
              />
              <path
                d={ellipse.join(" ")}
                fill={metric === "maha" ? "rgba(79,156,255,0.06)" : "none"}
                stroke={metric === "maha" ? "#4f9cff" : "#33425c"}
                strokeWidth={metric === "maha" ? 2 : 1}
                strokeDasharray={metric === "maha" ? "0" : "3 3"}
              />
              {/* mean */}
              <path
                d={`M${sx(mx) - 5},${sy(my)} h10 M${sx(mx)},${sy(my) - 5} v10`}
                stroke="#9aa7b8"
                strokeWidth={1.5}
              />
              {PTS.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={sx(x)}
                  cy={sy(y)}
                  r={3.4}
                  fill={inside(x, y) ? "#34d399" : "#fb7185"}
                  fillOpacity={0.9}
                />
              ))}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap gap-3">
        <Stat label="correlation r" value={(sxy / Math.sqrt(sxx * syy)).toFixed(2)} tone="#4f9cff" />
        <Stat label="metric" value={metric === "maha" ? "S⁻¹ weighted" : "identity"} />
        <Stat label="disagreements vs Mahalanobis" value={`${nMis} pts`} tone="#fbbf24" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        The Euclidean circle treats both variables equally and ignores the correlation, so it clips points along the
        cloud&apos;s long axis and flags well-fitting points along the short axis. The{" "}
        <span className="text-ink">Mahalanobis distance</span> uses{" "}
        <span className="font-mono text-ink">S⁻¹</span>, stretching the boundary into an ellipse aligned with the
        eigenvectors of <span className="font-mono text-ink">S</span> — it is scale- and correlation-aware, which is why{" "}
        <span className="font-mono text-ink">d²(x,x̄,S) ∼ χ²₂</span> defines the tolerance ellipse.
      </p>
    </div>
  );
}
