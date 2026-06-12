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

type Scenario = "good" | "nonlinear" | "hetero" | "outlier";

function build(s: Scenario): [number, number][] {
  const r = mulberry32(31);
  const out: [number, number][] = [];
  for (let i = 0; i < 70; i++) {
    const x = 0.4 + r() * 9.2;
    let e = gauss(r);
    if (s === "good") e = e * 0.9;
    else if (s === "nonlinear") e = 0.16 * (x - 5) * (x - 5) - 1.3 + 0.5 * gauss(r);
    else if (s === "hetero") e = gauss(r) * (0.25 + 0.32 * x);
    else e = e * 0.85;
    out.push([x, e]);
  }
  if (s === "good") {
    out.push([3.2, 3.2], [6.1, -2.6], [8.4, -3.6]); // matches Project 2: 3 points just outside ±2.58
  }
  if (s === "outlier") {
    out.push([7.5, 5.4], [8.8, -4.8]);
  }
  return out;
}

const INFO: Record<Scenario, { title: string; ok: boolean; text: string }> = {
  good: {
    title: "Structureless band",
    ok: true,
    text: "Points scatter evenly around 0 with constant spread — linearity & homoscedasticity hold. This is your Project 2 final model: only 3 points just past ±2.58, none influential (Cook's max ≈ 0.38).",
  },
  nonlinear: {
    title: "Curved (U-shaped) trend",
    ok: false,
    text: "A systematic curve ⇒ the mean function is mis-specified. Add a quadratic term or transform a predictor.",
  },
  hetero: {
    title: "Funnel shape",
    ok: false,
    text: "Spread grows with the fitted value ⇒ heteroscedasticity. Variance is not constant; a response transform (e.g. log / Box-Cox) often fixes it.",
  },
  outlier: {
    title: "Isolated extremes",
    ok: false,
    text: "A couple of points with very large |residual| ⇒ potential outliers. Check leverage & Cook's distance; LS diagnostics can be masked, so robust regression is safer.",
  },
};

export default function ResidualDiagnosticsViz() {
  const [s, setS] = React.useState<Scenario>("good");
  const pts = React.useMemo(() => build(s), [s]);
  const info = INFO[s];
  const loY = -6,
    hiY = 6;

  return (
    <div className="space-y-4">
      <Segmented
        value={s}
        onChange={setS}
        options={[
          { value: "good", label: "Good fit" },
          { value: "nonlinear", label: "Non-linear" },
          { value: "hetero", label: "Heteroscedastic" },
          { value: "outlier", label: "Outliers" },
        ]}
      />
      <PlotFrame xLabel="fitted values" yLabel="standardized residuals">
        {({ iw, ih, pad }) => {
          const sx = scale(0, 10, pad.l, pad.l + iw);
          const sy = scale(loY, hiY, pad.t + ih, pad.t);
          return (
            <>
              <line x1={pad.l} y1={sy(0)} x2={pad.l + iw} y2={sy(0)} stroke="#2a3850" />
              <line x1={pad.l} y1={sy(2.58)} x2={pad.l + iw} y2={sy(2.58)} stroke="#fb7185" strokeDasharray="4 3" strokeOpacity={0.7} />
              <line x1={pad.l} y1={sy(-2.58)} x2={pad.l + iw} y2={sy(-2.58)} stroke="#fb7185" strokeDasharray="4 3" strokeOpacity={0.7} />
              <text x={pad.l + 4} y={sy(2.58) - 4} fontSize="10" className="fill-bad">+2.58</text>
              <text x={pad.l + 4} y={sy(-2.58) + 12} fontSize="10" className="fill-bad">−2.58</text>
              {pts.map(([x, e], i) => {
                const yy = Math.max(loY, Math.min(hiY, e));
                const out = Math.abs(e) > 2.58;
                return <circle key={i} cx={sx(x)} cy={sy(yy)} r={out ? 4.2 : 3} fill={out ? "#fb7185" : "#4f9cff"} fillOpacity={0.82} />;
              })}
            </>
          );
        }}
      </PlotFrame>
      <div
        className={
          "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] " +
          (info.ok ? "border-good/30 bg-good/[0.07]" : "border-warn/30 bg-warn/[0.07]")
        }
      >
        <span className={"mt-0.5 font-semibold " + (info.ok ? "text-good" : "text-warn")}>{info.title}:</span>
        <span className="text-ink-dim">{info.text}</span>
      </div>
    </div>
  );
}
