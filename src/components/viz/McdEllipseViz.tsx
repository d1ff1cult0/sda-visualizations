"use client";

import * as React from "react";
import { PlotFrame, scale, LegendDot, Stat } from "@/components/viz/plotkit";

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

type P = [number, number];
const MAIN: P[] = (() => {
  const r = mulberry32(33);
  const out: P[] = [];
  for (let i = 0; i < 70; i++) {
    const z1 = norm(r);
    const z2 = norm(r);
    out.push([5 + 1.5 * z1, 5 + 1.2 * z1 + 0.6 * z2]);
  }
  return out;
})();
const OUTL: P[] = (() => {
  const r = mulberry32(99);
  const out: P[] = [];
  for (let i = 0; i < 14; i++) out.push([8 + 0.5 * norm(r), 2 + 0.5 * norm(r)]);
  return out;
})();

function cov2(pts: P[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let a = 0,
    b = 0,
    d = 0;
  pts.forEach(([x, y]) => {
    a += (x - mx) ** 2;
    b += (x - mx) * (y - my);
    d += (y - my) ** 2;
  });
  return { mx, my, a: a / (n - 1), b: b / (n - 1), d: d / (n - 1) };
}
function maha(p: P, m: { mx: number; my: number; a: number; b: number; d: number }) {
  const det = m.a * m.d - m.b * m.b;
  const ia = m.d / det,
    ib = -m.b / det,
    id = m.a / det;
  const dx = p[0] - m.mx,
    dy = p[1] - m.my;
  return ia * dx * dx + 2 * ib * dx * dy + id * dy * dy;
}
function median(arr: number[]) {
  const s = [...arr].sort((x, y) => x - y);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
// compact MCD: C-steps from coordinate-wise median
function mcd(pts: P[], h: number) {
  let m = {
    mx: median(pts.map((p) => p[0])),
    my: median(pts.map((p) => p[1])),
    a: 1,
    b: 0,
    d: 1,
  };
  for (let it = 0; it < 12; it++) {
    const dists = pts.map((p, i) => ({ i, d: maha(p, m) }));
    dists.sort((x, y) => x.d - y.d);
    const sub = dists.slice(0, h).map((o) => pts[o.i]);
    m = cov2(sub);
  }
  return m;
}
function eigen2(a: number, b: number, d: number) {
  const tr = a + d;
  const det = a * d - b * b;
  const disc = Math.sqrt(Math.max(0, (tr / 2) ** 2 - det));
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  let vx = b,
    vy = l1 - a;
  if (Math.abs(b) < 1e-9) {
    vx = 1;
    vy = 0;
  }
  const nrm = Math.hypot(vx, vy);
  return { l1, l2, ang: Math.atan2(vy / nrm, vx / nrm) };
}
function ellipsePath(
  m: { mx: number; my: number; a: number; b: number; d: number },
  c: number,
  sx: (v: number) => number,
  sy: (v: number) => number,
) {
  const ev = eigen2(m.a, m.b, m.d);
  const out: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const th = (i / 80) * 2 * Math.PI;
    const ex = c * Math.sqrt(ev.l1) * Math.cos(th);
    const ey = c * Math.sqrt(ev.l2) * Math.sin(th);
    const rx = m.mx + ex * Math.cos(ev.ang) - ey * Math.sin(ev.ang);
    const ry = m.my + ex * Math.sin(ev.ang) + ey * Math.cos(ev.ang);
    out.push(`${i === 0 ? "M" : "L"}${sx(rx).toFixed(1)},${sy(ry).toFixed(1)}`);
  }
  return out.join(" ");
}

const C = 3.03; // sqrt(chi^2_2, 0.99)

export default function McdEllipseViz() {
  const [withOut, setWithOut] = React.useState(true);
  const pts = withOut ? [...MAIN, ...OUTL] : MAIN;

  const classical = React.useMemo(() => cov2(pts), [pts]);
  const robust = React.useMemo(() => {
    const h = Math.floor((pts.length + 2 + 1) / 2); // ~50% breakdown
    return mcd(pts, Math.max(h, 3));
  }, [pts]);

  const lo = 0,
    hi = 10;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setWithOut((v) => !v)}
          className="rounded-lg border border-line bg-bg-soft px-3 py-1.5 text-[13px] font-medium text-ink-dim transition-colors hover:border-accent/40 hover:text-ink"
        >
          {withOut ? "Remove the outlier cluster" : "Add an outlier cluster"}
        </button>
        <div className="flex flex-wrap gap-3">
          <LegendDot color="#4f9cff" label="classical 99% ellipse" />
          <LegendDot color="#34d399" label="MCD (robust) ellipse" />
          <LegendDot color="#fb7185" label="contamination" />
        </div>
      </div>

      <PlotFrame xLabel="carbohydrates" yLabel="total fat">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          return (
            <>
              <path d={ellipsePath(classical, C, sx, sy)} fill="rgba(79,156,255,0.05)" stroke="#4f9cff" strokeWidth={2} />
              <path
                d={ellipsePath(robust, C, sx, sy)}
                fill="rgba(52,211,153,0.05)"
                stroke="#34d399"
                strokeWidth={2}
                strokeDasharray="5 3"
              />
              {MAIN.map(([x, y], i) => (
                <circle key={`m${i}`} cx={sx(x)} cy={sy(y)} r={3.2} fill="#9aa7b8" fillOpacity={0.85} />
              ))}
              {withOut
                ? OUTL.map(([x, y], i) => (
                    <circle key={`o${i}`} cx={sx(x)} cy={sy(y)} r={3.6} fill="#fb7185" />
                  ))
                : null}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap gap-3">
        <Stat label="classical centre" value={`(${classical.mx.toFixed(1)}, ${classical.my.toFixed(1)})`} tone="#4f9cff" />
        <Stat label="MCD centre" value={`(${robust.mx.toFixed(1)}, ${robust.my.toFixed(1)})`} tone="#34d399" />
        <Stat label="contamination" value={withOut ? `${OUTL.length} pts` : "none"} tone="#fb7185" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        Add the contamination and the <span className="text-accent">classical ellipse</span> inflates and rotates toward
        the outliers — its centre <span className="font-mono">x̄</span> and covariance{" "}
        <span className="font-mono">S</span> are pulled away, so the outliers <em>mask</em> themselves (small classical
        Mahalanobis distance). The <span className="text-good">MCD ellipse</span>, fit on the{" "}
        <span className="font-mono">h ≈ n/2</span> subset with smallest covariance determinant, stays on the clean
        majority. Comparing robust distances to classical ones (a distance-distance plot) exposes exactly these masked
        points.
      </p>
    </div>
  );
}
