"use client";

import * as React from "react";
import { PlotFrame, scale, Stat, LegendDot } from "@/components/viz/plotkit";

// indexed by number of predictors 1..8 (calibrated to Project 2: k=5 → train 5.55, val 6.17)
const TRAIN = [30, 18, 11, 7.5, 5.55, 5.3, 5.15, 5.05];
const VAL = [31, 19, 12, 7.9, 6.17, 6.3, 6.6, 7.0];
const OPT = 5; // forward-AIC selected 5 predictors

export default function BiasVarianceViz() {
  const [k, setK] = React.useState(5);
  const p = TRAIN.length;
  const lo = 0.5,
    hi = p + 0.5;
  const maxE = 32;

  return (
    <div className="space-y-4">
      <PlotFrame xLabel="model complexity (number of predictors)" yLabel="RMSE (kcal/100g)">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(0, maxE, pad.t + ih, pad.t);
          const xOpt = sx(OPT);
          const line = (arr: number[]) =>
            arr.map((v, i) => `${i === 0 ? "M" : "L"}${sx(i + 1).toFixed(1)},${sy(v).toFixed(1)}`).join(" ");
          return (
            <>
              {/* under/over fit zones */}
              <rect x={pad.l} y={pad.t} width={xOpt - pad.l} height={ih} fill="rgba(251,191,36,0.04)" />
              <rect x={xOpt} y={pad.t} width={pad.l + iw - xOpt} height={ih} fill="rgba(251,113,133,0.04)" />
              <text x={pad.l + (xOpt - pad.l) / 2} y={pad.t + 14} fontSize="10" textAnchor="middle" className="fill-warn">
                underfit (high bias)
              </text>
              <text x={xOpt + (pad.l + iw - xOpt) / 2} y={pad.t + 14} fontSize="10" textAnchor="middle" className="fill-bad">
                overfit (high variance)
              </text>
              {/* optimum */}
              <line x1={xOpt} y1={pad.t} x2={xOpt} y2={pad.t + ih} stroke="#34d399" strokeDasharray="4 3" />
              {/* selection marker */}
              <line x1={sx(k)} y1={pad.t} x2={sx(k)} y2={pad.t + ih} stroke="#e6edf3" strokeWidth={1} strokeOpacity={0.3} />
              <path d={line(TRAIN)} fill="none" stroke="#4f9cff" strokeWidth={2} />
              <path d={line(VAL)} fill="none" stroke="#fb7185" strokeWidth={2} />
              {TRAIN.map((v, i) => (
                <circle key={`t${i}`} cx={sx(i + 1)} cy={sy(v)} r={i + 1 === k ? 5 : 3} fill="#4f9cff" stroke={i + 1 === k ? "#fff" : "none"} strokeWidth={1.5} className="cursor-pointer" onClick={() => setK(i + 1)} />
              ))}
              {VAL.map((v, i) => (
                <circle key={`v${i}`} cx={sx(i + 1)} cy={sy(v)} r={i + 1 === k ? 5 : 3} fill="#fb7185" stroke={i + 1 === k ? "#fff" : "none"} strokeWidth={1.5} className="cursor-pointer" onClick={() => setK(i + 1)} />
              ))}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <div className="mb-1.5 text-[12px] text-ink-dim">
            complexity <span className="font-mono text-ink">{k} predictor{k > 1 ? "s" : ""}</span>
          </div>
          <input type="range" min={1} max={p} step={1} value={k} onChange={(e) => setK(parseInt(e.target.value))} className="w-full accent-accent" />
        </div>
        <Stat label="training RMSE" value={TRAIN[k - 1].toFixed(2)} tone="#4f9cff" />
        <Stat label="validation RMSE" value={VAL[k - 1].toFixed(2)} tone="#fb7185" />
        <Stat label="gap" value={(VAL[k - 1] - TRAIN[k - 1]).toFixed(2)} tone={VAL[k - 1] - TRAIN[k - 1] > 1 ? "#fb7185" : "#34d399"} />
      </div>

      <div className="flex flex-wrap gap-3">
        <LegendDot color="#4f9cff" label="training RMSE (keeps dropping)" />
        <LegendDot color="#fb7185" label="validation RMSE (U-shape)" />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        Training error falls monotonically as you add predictors, but validation error bottoms out and then rises —
        that&apos;s the <span className="text-ink">bias–variance tradeoff</span>. Your <span className="text-ink">Project 2</span>{" "}
        forward-AIC model lands at the sweet spot, <span className="font-mono text-good">k = 5</span> predictors, with
        training <span className="font-mono">5.55</span> vs validation <span className="font-mono">6.17</span> kcal/100g —
        a small gap, so it generalises rather than overfits.
      </p>
    </div>
  );
}
