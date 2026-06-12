"use client";

import * as React from "react";
import { PlotFrame, scale, Segmented } from "@/components/viz/plotkit";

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
// inverse standard normal CDF (Acklam approximation)
function qnorm(p: number) {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let q, x;
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p));
    x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= 1 - pl) {
    q = p - 0.5;
    const rr = q * q;
    x = (((((a[0] * rr + a[1]) * rr + a[2]) * rr + a[3]) * rr + a[4]) * rr + a[5]) * q / (((((b[0] * rr + b[1]) * rr + b[2]) * rr + b[3]) * rr + b[4]) * rr + 1);
  } else {
    q = Math.sqrt(-2 * Math.log(1 - p));
    x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  return x;
}

type Shape = "normal" | "rskew" | "heavy" | "discrete";
const N = 60;

function sample(shape: Shape): number[] {
  const r = mulberry32(42);
  const out: number[] = [];
  for (let i = 0; i < N; i++) {
    const z = gauss(r);
    if (shape === "normal") out.push(z);
    else if (shape === "rskew") out.push(Math.exp(0.7 * z)); // log-normal
    else if (shape === "heavy") out.push(z / Math.sqrt(Math.max(r(), 0.05))); // heavy tails
    else out.push(Math.round(Math.exp(0.7 * z) * 1.2)); // discrete / ties -> staircase
  }
  return out;
}

const CAPTION: Record<Shape, string> = {
  normal: "Points hug the line — normal.",
  rskew: "Convex, bends up at both ends — right-skewed (needs a Box-Cox / log).",
  heavy: "Extremes pull away at both tails — heavy-tailed.",
  discrete: "Tied integer values form a staircase — exactly the dietary_fibres pattern in Project 1.",
};

export default function QQPlotViz() {
  const [shape, setShape] = React.useState<Shape>("rskew");

  const { pts, line } = React.useMemo(() => {
    const data = sample(shape).sort((a, b) => a - b);
    const theo = data.map((_, i) => qnorm((i + 1 - 0.5) / N));
    // standardize sample to compare against standard normal quantiles
    const m = data.reduce((s, v) => s + v, 0) / N;
    const sd = Math.sqrt(data.reduce((s, v) => s + (v - m) ** 2, 0) / N) || 1;
    const z = data.map((v) => (v - m) / sd);
    const pts = theo.map((t, i) => [t, z[i]] as [number, number]);
    // qqline through 1st & 3rd quartiles
    const q = (p: number) => {
      const idx = (N - 1) * p;
      const lo = Math.floor(idx);
      const frac = idx - lo;
      return z[lo] + frac * ((z[Math.min(lo + 1, N - 1)] ?? z[lo]) - z[lo]);
    };
    const tq = (p: number) => qnorm(p);
    const slope = (q(0.75) - q(0.25)) / (tq(0.75) - tq(0.25));
    const intercept = q(0.25) - slope * tq(0.25);
    return { pts, line: { slope, intercept } };
  }, [shape]);

  const lo = -3,
    hi = 3;

  return (
    <div className="space-y-4">
      <Segmented
        value={shape}
        onChange={setShape}
        options={[
          { value: "normal", label: "Normal" },
          { value: "rskew", label: "Right-skewed" },
          { value: "heavy", label: "Heavy-tailed" },
          { value: "discrete", label: "Discrete (ties)" },
        ]}
      />
      <PlotFrame xLabel="theoretical normal quantiles" yLabel="sample quantiles (standardized)">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(-3, 3, pad.t + ih, pad.t);
          return (
            <>
              <path
                d={`M${sx(lo)},${sy(line.intercept + line.slope * lo)} L${sx(hi)},${sy(line.intercept + line.slope * hi)}`}
                stroke="#fb7185"
                strokeWidth={2}
              />
              {pts.map(([x, y], i) => (
                <circle key={i} cx={sx(x)} cy={sy(Math.max(-3, Math.min(3, y)))} r={3} fill="#4f9cff" fillOpacity={0.85} />
              ))}
            </>
          );
        }}
      </PlotFrame>
      <p className="text-[13px] leading-relaxed text-ink-dim">{CAPTION[shape]}</p>
    </div>
  );
}
