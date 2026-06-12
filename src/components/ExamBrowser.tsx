"use client";

import * as React from "react";
import Link from "next/link";
import { Brain, BarChart3, Eye, EyeOff, AlertTriangle, ArrowUpRight, Sparkles, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/primitives";
import { MathBlock } from "@/components/Math";
import BiplotSketch from "@/components/viz/BiplotSketch";
import { EXAM_SETS, type ExamQuestion, type ExamMath } from "@/data/exams";

const FIGURES: Record<string, React.ComponentType> = {
  "biplot-sketch": BiplotSketch,
};

function MathList({ items }: { items?: ExamMath[] }) {
  if (!items || !items.length) return null;
  return (
    <div className="mt-2 space-y-2">
      {items.map((m, i) => (
        <div key={i} className="rounded-lg border border-line/60 bg-bg-soft/60 px-3 py-2">
          <MathBlock tex={m.tex} className="!py-0" />
          {m.caption ? <div className="mt-1 text-[11px] text-ink-faint">{m.caption}</div> : null}
        </div>
      ))}
    </div>
  );
}

function AnswerBlock({ bullets }: { bullets: string[] }) {
  return (
    <ul className="space-y-1.5">
      {bullets.map((b, i) => (
        <li key={i} className="flex gap-2 text-[13.5px] leading-relaxed text-ink-dim">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-good/70" />
          <span dangerouslySetInnerHTML={{ __html: b }} />
        </li>
      ))}
    </ul>
  );
}

function QuestionCard({ q, generated }: { q: ExamQuestion; generated?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const TypeIcon = q.type === "theory" ? Brain : BarChart3;

  return (
    <Card className={cn("overflow-hidden", generated && "border-violet/25")}>
      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="grid h-7 min-w-7 place-items-center rounded-lg border border-accent/30 bg-accent-soft px-1.5 text-[12px] font-bold text-accent">
            {q.number}
          </span>
          <Badge tone={q.type === "theory" ? "accent" : "cyan"}>
            <TypeIcon className="h-3 w-3" />
            {q.type === "theory" ? "Theory" : "R-output"}
          </Badge>
          {generated ? (
            <Badge tone="violet">
              <Bot className="h-3 w-3" />
              AI-generated
            </Badge>
          ) : null}
          {q.chapters.map((c) => (
            <Link
              key={c.slug}
              href={`/chapters/${c.slug}`}
              className="inline-flex items-center gap-0.5 rounded-md border border-line bg-bg-elevate px-1.5 py-0.5 text-[11px] text-ink-dim transition-colors hover:border-accent/40 hover:text-accent"
            >
              {c.label}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          ))}
        </div>

        <h3 className="text-[16px] font-semibold text-ink">{q.title}</h3>
        {q.context ? (
          <p className="mt-1.5 rounded-lg border border-line/60 bg-bg-soft/50 px-3 py-2 text-[13px] italic text-ink-dim">
            {q.context}
          </p>
        ) : null}
        {q.output ? (
          <pre className="mt-2 overflow-x-auto rounded-lg border border-line/60 bg-black/40 px-3 py-2.5 text-[12.5px] leading-[1.6] text-ink">
            <code>{q.output}</code>
          </pre>
        ) : null}
        {q.prompt ? <p className="mt-2 text-[14px] leading-relaxed text-ink">{q.prompt}</p> : null}

        {q.parts ? (
          <ol className="mt-3 space-y-1.5">
            {q.parts.map((p, i) => (
              <li key={i} className="flex gap-2 text-[14px] leading-relaxed text-ink">
                {p.label ? <span className="font-mono text-ink-faint">{p.label}</span> : null}
                <span>{p.prompt}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "mt-4 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors",
            open
              ? "border-line bg-bg-elevate text-ink-dim hover:text-ink"
              : "border-good/30 bg-good/10 text-good hover:bg-good/15",
          )}
        >
          {open ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {open ? "Hide worked solution" : "Show worked solution"}
        </button>
      </div>

      {open ? (
        <div className="animate-fade-in space-y-4 border-t border-line bg-bg-elevate/30 p-5">
          {/* single answer */}
          {q.answer ? (
            <div>
              <AnswerBlock bullets={q.answer} />
              <MathList items={q.math} />
              {q.figureId && FIGURES[q.figureId]
                ? (() => {
                    const Fig = FIGURES[q.figureId!];
                    return (
                      <div className="mt-3">
                        <Fig />
                      </div>
                    );
                  })()
                : null}
            </div>
          ) : null}

          {/* parts */}
          {q.parts
            ? q.parts.map((p, i) => {
                const Fig = p.figureId ? FIGURES[p.figureId] : undefined;
                return (
                  <div key={i} className="rounded-lg border border-line/60 bg-bg-card/50 p-4">
                    <div className="mb-2 flex gap-2 text-[13.5px] font-semibold text-ink">
                      {p.label ? <span className="font-mono text-accent">{p.label}</span> : null}
                      <span>{p.prompt}</span>
                    </div>
                    <AnswerBlock bullets={p.answer} />
                    <MathList items={p.math} />
                    {Fig ? (
                      <div className="mt-3">
                        <Fig />
                      </div>
                    ) : null}
                  </div>
                );
              })
            : null}

          {q.trap ? (
            <div className="flex gap-2 rounded-lg border border-warn/30 bg-warn/[0.07] px-3 py-2 text-[13px]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
              <span className="text-ink-dim">
                <span className="font-semibold text-warn">Trap: </span>
                <span dangerouslySetInnerHTML={{ __html: q.trap }} />
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

export function ExamBrowser() {
  const [setId, setSetId] = React.useState(EXAM_SETS[0].id);
  const active = EXAM_SETS.find((s) => s.id === setId)!;

  return (
    <div>
      {/* set tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {EXAM_SETS.map((s) => {
          const on = s.id === setId;
          return (
            <button
              key={s.id}
              onClick={() => setSetId(s.id)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3.5 py-2 text-[13px] font-medium transition-colors",
                on ? "border-accent bg-accent text-bg" : "border-line bg-bg-soft text-ink-dim hover:text-ink",
              )}
            >
              {s.generated ? <Sparkles className="h-3.5 w-3.5" /> : null}
              {s.title}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", on ? "bg-black/20" : "bg-bg-elevate")}>
                {s.questions.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* set header */}
      <div className="mb-5 rounded-xl border border-line bg-bg-card/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={active.generated ? "violet" : "good"}>{active.source}</Badge>
          <span className="text-[12px] text-ink-faint">{active.meta}</span>
        </div>
        {active.intro ? <p className="mt-2 text-[13px] leading-relaxed text-ink-dim">{active.intro}</p> : null}
      </div>

      {active.generated ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-violet/30 bg-violet/[0.07] px-4 py-3">
          <Bot className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
          <p className="text-[13px] leading-relaxed text-ink-dim">
            <span className="font-semibold text-violet">AI-generated practice — not real exam questions.</span> These
            were written by Claude to match the exam&apos;s style, scope and difficulty for self-testing. Scenarios and
            numbers are invented; cross-check the worked answers against your course notes.
          </p>
        </div>
      ) : null}

      <div className="space-y-4">
        {active.questions.map((q) => (
          <QuestionCard key={q.id} q={q} generated={active.generated} />
        ))}
      </div>
    </div>
  );
}
