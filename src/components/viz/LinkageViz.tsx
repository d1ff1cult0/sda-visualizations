"use client";

import * as React from "react";
import { PlotFrame, scale, Segmented, Stat } from "@/components/viz/plotkit";

type P = [number, number];
const A: P[] = [
  [1.5, 6.2],
  [2.1, 7.0],
  [2.6, 6.0],
  [1.9, 5.4],
  [3.0, 6.6],
  [2.3, 6.5],
];
const B: P[] = [
  [6.8, 3.4],
  [7.5, 4.0],
  [8.1, 3.0],
  [7.0, 2.6],
  [8.4, 3.8],
  [7.7, 3.3],
];

const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const centroid = (pts: P[]): P => [
  pts.reduce((s, p) => s + p[0], 0) / pts.length,
  pts.reduce((s, p) => s + p[1], 0) / pts.length,
];

export default function LinkageViz() {
  const [link, setLink] = React.useState<"single" | "complete" | "average">("single");

  const { pairs, value } = React.useMemo(() => {
    let minD = Infinity,
      maxD = -Infinity,
      sum = 0,
      n = 0;
    let minPair: [P, P] = [A[0], B[0]];
    let maxPair: [P, P] = [A[0], B[0]];
    A.forEach((a) =>
      B.forEach((b) => {
        const d = dist(a, b);
        sum += d;
        n++;
        if (d < minD) {
          minD = d;
          minPair = [a, b];
        }
        if (d > maxD) {
          maxD = d;
          maxPair = [a, b];
        }
      }),
    );
    if (link === "single") return { pairs: [minPair] as [P, P][], value: minD };
    if (link === "complete") return { pairs: [maxPair] as [P, P][], value: maxD };
    return { pairs: [[centroid(A), centroid(B)]] as [P, P][], value: sum / n };
  }, [link]);

  const lo = 0,
    hi = 10;

  return (
    <div className="space-y-4">
      <Segmented
        value={link}
        onChange={setLink}
        options={[
          { value: "single", label: "Single (nearest)" },
          { value: "complete", label: "Complete (farthest)" },
          { value: "average", label: "Average (mean)" },
        ]}
      />

      <PlotFrame xLabel="x₁" yLabel="x₂">
        {({ iw, ih, pad }) => {
          const sx = scale(lo, hi, pad.l, pad.l + iw);
          const sy = scale(lo, hi, pad.t + ih, pad.t);
          return (
            <>
              {/* faint all cross-pairs for average */}
              {link === "average"
                ? A.flatMap((a, i) =>
                    B.map((b, j) => (
                      <line
                        key={`${i}-${j}`}
                        x1={sx(a[0])}
                        y1={sy(a[1])}
                        x2={sx(b[0])}
                        y2={sy(b[1])}
                        stroke="#33425c"
                        strokeWidth={0.5}
                        strokeOpacity={0.5}
                      />
                    )),
                  )
                : null}
              {/* highlighted linkage segment */}
              {pairs.map(([a, b], i) => (
                <line
                  key={i}
                  x1={sx(a[0])}
                  y1={sy(a[1])}
                  x2={sx(b[0])}
                  y2={sy(b[1])}
                  stroke="#a78bfa"
                  strokeWidth={2.5}
                />
              ))}
              {/* cluster A */}
              {A.map((p, i) => (
                <circle key={`a${i}`} cx={sx(p[0])} cy={sy(p[1])} r={4} fill="#4f9cff" />
              ))}
              {/* cluster B */}
              {B.map((p, i) => (
                <circle key={`b${i}`} cx={sx(p[0])} cy={sy(p[1])} r={4} fill="#34d399" />
              ))}
              {/* centroids for average */}
              {link === "average"
                ? [centroid(A), centroid(B)].map((c, i) => (
                    <path
                      key={i}
                      d={`M${sx(c[0]) - 5},${sy(c[1])} h10 M${sx(c[0])},${sy(c[1]) - 5} v10`}
                      stroke="#a78bfa"
                      strokeWidth={1.5}
                    />
                  ))
                : null}
            </>
          );
        }}
      </PlotFrame>

      <div className="flex flex-wrap gap-3">
        <Stat label="linkage distance d(A,B)" value={value.toFixed(2)} tone="#a78bfa" />
        <Stat
          label="rule"
          value={link === "single" ? "min over pairs" : link === "complete" ? "max over pairs" : "mean over pairs"}
        />
      </div>

      <p className="text-[13px] leading-relaxed text-ink-dim">
        <span className="text-violet">Single linkage</span> merges on the nearest pair → produces{" "}
        <span className="text-ink">chaining</span>, elongated clusters.{" "}
        <span className="text-violet">Complete linkage</span> uses the farthest pair → compact, small-diameter clusters.{" "}
        <span className="text-violet">Average linkage</span> averages all cross-pair distances → a compromise. AGNES
        merges the two clusters with the smallest <span className="font-mono">d(Cᵢ,Cⱼ)</span> at each step; the merge
        height in the dendrogram equals this distance.
      </p>
    </div>
  );
}
