"use client";

import * as React from "react";
import { PlotFrame, scale, Stat, LegendDot } from "@/components/viz/plotkit";

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(Math.max(r(), 1e-9))) * Math.cos(2 * Math.PI * r());
}
// fixed pair of independent standard normals, recombined by rho on the fly
const BASE: [number, number][] = (() => {
  const r = mulberry32(77);
  const out: [number, number][] = [];
  for (let i = 0; i < 110; i++) out.push([gauss(r), gauss(r)]);
  return out;
})();

const C = 2.716; // ~97.5% tolerance

export default function CorrelationSliderViz() {
  const [rho, setRho] = React.useState(0.7);

  const pts = React.useMemo(
    () => BASE.map(([z1, z2]) => [z1, rho * z1 + Math.sqrt(1 - rho * rho) * z2] as [number, number]),
    [rho],
  );

  const lo = -3.4,
    hi = 3.4;
  // covariance of standardized vars is [[1, rho],[rho,1]]; ellipse axes at 45°
  const ang = Math.PI / 4;
  const l1 = 1 + rho;
  const l2 = 1 - rho;

  return (
    <div className="space-y-4">
      <PlotFrame xLabel="x₁ (standardized)" yLabel="x₂ (standardized)">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          const ell: string[] = [];
          for (let i = 0; i <= 80; i++) {
            const th = (i / 80) * 2 * Math.PI;
            const ex = C * Math.sqrt(Math.max(l1, 1e-3)) * Math.cos(th);
            const ey = C * Math.sqrt(Math.max(l2, 1e-3)) * Math.sin(th);
            const rx = ex * Math.cos(ang) - ey * Math.sin(ang);
            const ry = ex * Math.sin(ang) + ey * Math.cos(ang);
            ell.push(`${i === 0 ? "M" : "L"}${sx(rx).toFixed(1)},${sy(ry).toFixed(1)}`);
          }
          return (
            <>
              <path d={ell.join(" ")} fill="rgba(167,139,250,0.06)" stroke="#a78bfa" strokeWidth={2} />
              {/* major axis (45°) */}
              <path d={`M${sx(-3 * 0.707)},${sy(-3 * 0.707)} L${sx(3 * 0.707)},${sy(3 * 0.707)}`} stroke="#5d6b7e" strokeDasharray="3 3" />
              {/* regression line E[x2|x1] = rho*x1 (shallower than major axis) */}
              <path d={`M${sx(lo)},${sy(rho * lo)} L${sx(hi)},${sy(rho * hi)}`} stroke="#34d399" strokeWidth={2} />
              {pts.map(([x, y], i) => (
                <circle key={i} cx={sx(x)} cy={sy(y)} r={2.8} fill="#4f9cff" fillOpacity={0.8} />
              ))}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[220px]">
          <div className="mb-1.5 text-[12px] text-ink-dim">
            correlation <span className="font-mono text-ink">ρ = {rho.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={-0.95}
            max={0.95}
            step={0.05}
            value={rho}
            onChange={(e) => setRho(parseFloat(e.target.value))}
            className="w-full accent-accent"
          />
        </div>
        <Stat label="Pearson r" value={rho.toFixed(2)} tone="#4f9cff" />
        <Stat label="angle cos⁻¹ r" value={`${((Math.acos(rho) * 180) / Math.PI).toFixed(0)}°`} tone="#a78bfa" />
      </div>

      <div className="flex flex-wrap gap-3">
        <LegendDot color="#a78bfa" label="tolerance ellipse" />
        <LegendDot color="#5d6b7e" label="major axis (45°)" />
        <LegendDot color="#34d399" label="regression line E[x₂|x₁] = ρ·x₁" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        r is the cosine of the angle between the mean-centred vectors: r=1 ⇒ 0°, r=0 ⇒ 90° (orthogonal), r=−1 ⇒ 180°.
        Notice the green <span className="text-good">regression line</span> (slope ρ) is always{" "}
        <span className="text-ink">shallower</span> than the ellipse&apos;s 45° major axis — that is{" "}
        <span className="text-ink">regression toward the mean</span>: the conditional mean of x₂ given x₁ is pulled back
        toward 0.
      </p>
    </div>
  );
}
