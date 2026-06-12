import Link from "next/link";
import { ArrowRight, Brain, BarChart3, BookOpenCheck, Lock, PencilLine, Sigma } from "lucide-react";
import { Card, Badge } from "@/components/ui/primitives";
import { CHAPTERS } from "@/data/chapters";

const EXAM_EXAMPLES = [
  { c: 1, q: "When and how to use the Box-Cox transformation for univariate data." },
  { c: 6, q: "Define a robust regression method and explain how it is computed (raw + reweighted LTS)." },
  { c: 4, q: "How the PCA outlier map is constructed and what you can derive from it." },
  { c: 5, q: "Define 3 agglomerative clustering methods and discuss their differences." },
  { c: 3, q: "What does affine equivariance mean and why is it interesting for real data?" },
  { c: 7, q: "Why is it important to reduce multicollinearity in regression?" },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 lg:px-10">
      {/* Hero */}
      <section className="relative mb-10 overflow-hidden rounded-2xl border border-line bg-bg-card/60 p-7 sm:p-10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative">
          <div className="mb-4 flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-accent/30 bg-accent-soft text-accent">
              <Sigma className="h-6 w-6" />
            </div>
            <Badge tone="accent">G0O00 · Statistical Data Analysis</Badge>
          </div>
          <h1 className="max-w-2xl text-balance text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            Your last-mile revision deck for the SDA exam.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-dim">
            Built for <span className="text-ink">rapid recall and R-output pattern recognition</span> — not re-reading.
            Each chapter pairs oral-style theory prompts with interactive console output and the geometric intuition
            behind every method.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/chapters/univariate"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-accent/90"
            >
              Start with Chapter 1
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/exam"
              className="inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/15"
            >
              Worked exam questions
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/chapters/pca"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-bg-elevate px-4 py-2.5 text-sm font-medium text-ink-dim transition-colors hover:text-ink"
            >
              Jump to PCA outlier map
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-bg-elevate px-4 py-2.5 text-sm font-medium text-ink-dim transition-colors hover:text-ink"
            >
              Project walkthroughs
            </Link>
            <Link
              href="/formulas"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-bg-elevate px-4 py-2.5 text-sm font-medium text-ink-dim transition-colors hover:text-ink"
            >
              Master formula sheet
            </Link>
          </div>
        </div>
      </section>

      {/* Exam format strip */}
      <section className="mb-10 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Brain className="h-5 w-5 text-accent" />
            <h2 className="font-semibold text-ink">Part 1 — Theory (oral-style)</h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-dim">
            Descriptive questions on <span className="text-ink">methods, algorithms, comparisons and pros/cons</span>.
            Some definitions are unavoidable. You never derive formulas or give proofs.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge>Definitions</Badge>
            <Badge>Algorithms</Badge>
            <Badge>Compare methods</Badge>
            <Badge tone="bad">No proofs</Badge>
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan" />
            <h2 className="font-semibold text-ink">Part 2 — R-output interpretation</h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-dim">
            Code and console output for a real data set. You{" "}
            <span className="text-ink">interpret the results</span>, exactly like the Sweets-dataset projects.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-faint">
            <Lock className="h-3.5 w-3.5" /> Closed book
            <span className="mx-1">·</span>
            <PencilLine className="h-3.5 w-3.5" /> Written
            <span className="mx-1">·</span>
            No practical component
          </div>
        </Card>
      </section>

      {/* Sample oral prompts */}
      <section className="mb-10">
        <div className="mb-4 flex items-center gap-2">
          <BookOpenCheck className="h-5 w-5 text-violet" />
          <h2 className="text-lg font-semibold text-ink">The 6 worked examples from the exam sheet</h2>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {EXAM_EXAMPLES.map((e, i) => (
            <Link
              key={i}
              href={`/chapters/${CHAPTERS[e.c - 1].slug}`}
              className="group flex items-start gap-3 rounded-xl border border-line bg-bg-card/60 p-4 transition-colors hover:border-accent/40 hover:bg-bg-elevate/40"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-bg-elevate text-[12px] font-semibold text-ink-faint">
                {e.c}
              </span>
              <span className="flex-1 text-sm leading-snug text-ink-dim group-hover:text-ink">{e.q}</span>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
            </Link>
          ))}
        </div>
      </section>

      {/* Chapter grid */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-ink">All 7 chapters</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((c) => (
            <Link
              key={c.slug}
              href={`/chapters/${c.slug}`}
              className="group flex flex-col rounded-xl border border-line bg-bg-card/60 p-5 transition-all hover:border-accent/40 hover:bg-bg-elevate/40"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/20 bg-accent-soft text-sm font-bold text-accent">
                  {c.number}
                </span>
                <ArrowRight className="h-4 w-4 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
              <h3 className="font-semibold text-ink">{c.title}</h3>
              <p className="mt-1 text-[13px] text-ink-dim">{c.blurb}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {c.methods.slice(0, 3).map((m) => (
                  <span key={m} className="rounded-md bg-bg-elevate px-1.5 py-0.5 text-[10.5px] text-ink-faint">
                    {m}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mt-12 border-t border-line pt-6 text-[12px] text-ink-faint">
        Self-contained revision tool · content hardcoded from the course summaries, slides, exercises and projects.
      </footer>
    </div>
  );
}
