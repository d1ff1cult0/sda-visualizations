"use client";

import { PlotFrame, scale } from "@/components/viz/plotkit";

// rough loading arrows for a car dataset (correlation biplot, within the unit circle)
const ARROWS: { x: number; y: number; label: string; color: string }[] = [
  { x: 0.93, y: 0.12, label: "BHP", color: "#4f9cff" },
  { x: 0.9, y: 0.05, label: "torque", color: "#4f9cff" },
  { x: 0.88, y: -0.05, label: "engine size", color: "#4f9cff" },
  { x: 0.82, y: -0.18, label: "weight", color: "#4f9cff" },
  { x: -0.85, y: 0.1, label: "MPG", color: "#fb7185" },
  { x: 0.15, y: 0.92, label: "height", color: "#34d399" },
  { x: 0.45, y: 0.7, label: "price", color: "#a78bfa" },
];

export default function BiplotSketch() {
  const lo = -1.15,
    hi = 1.15;
  return (
    <div className="space-y-3">
      <PlotFrame xLabel="PC1  (size / power axis)" yLabel="PC2" height={360} width={420}>
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          const cx = sx(0);
          const cy = sy(0);
          const rUnit = sx(1) - sx(0);
          return (
            <>
              {/* unit correlation circle */}
              <circle cx={cx} cy={cy} r={rUnit} fill="none" stroke="#2a3850" strokeDasharray="3 3" />
              {/* axes through origin */}
              <line x1={pad.l} y1={cy} x2={pad.l + iw} y2={cy} stroke="#2a3850" />
              <line x1={cx} y1={pad.t} x2={cx} y2={pad.t + ih} stroke="#2a3850" />
              <defs>
                {["#4f9cff", "#fb7185", "#34d399", "#a78bfa"].map((c) => (
                  <marker
                    key={c}
                    id={`ah-${c.slice(1)}`}
                    markerWidth="7"
                    markerHeight="7"
                    refX="5.5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L6,3 L0,6 Z" fill={c} />
                  </marker>
                ))}
              </defs>
              {ARROWS.map((a, i) => {
                const ex = sx(a.x);
                const ey = sy(a.y);
                return (
                  <g key={i}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={ex}
                      y2={ey}
                      stroke={a.color}
                      strokeWidth={1.8}
                      markerEnd={`url(#ah-${a.color.slice(1)})`}
                    />
                    <text
                      x={ex + (a.x >= 0 ? 4 : -4)}
                      y={ey + (a.y >= 0 ? -3 : 10)}
                      fontSize="10.5"
                      textAnchor={a.x >= 0 ? "start" : "end"}
                      fill={a.color}
                    >
                      {a.label}
                    </text>
                  </g>
                );
              })}
            </>
          );
        }}
      </PlotFrame>
      <p className="text-[12px] leading-relaxed text-ink-faint">
        Rough sketch only. Collinear power variables (BHP, torque, engine size, weight) form a tight bundle of long
        arrows along <span className="text-ink-dim">+PC1</span>; MPG points the opposite way (≈180°, strong negative
        correlation); height loads on <span className="text-ink-dim">+PC2</span>; price sits between. Arrow length ≈
        quality of representation; angle between arrows ≈ correlation.
      </p>
    </div>
  );
}
