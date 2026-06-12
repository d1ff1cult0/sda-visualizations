"use client";

import * as React from "react";
import { Brain, BarChart3, Shapes, NotebookPen, FolderGit2, Lightbulb, Sigma } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, Badge, SectionHeader } from "@/components/ui/primitives";
import { Flashcard } from "@/components/Flashcard";
import { ROutputViewer } from "@/components/ROutputViewer";
import { MathBlock } from "@/components/Math";
import { chapterBySlug } from "@/data/chapters";
import { getChapterContent } from "@/data/registry";

const TABS = [
  { id: "recall", label: "Active Recall", icon: Brain },
  { id: "routput", label: "R-Output", icon: BarChart3 },
  { id: "geometry", label: "Visualizations", icon: Shapes },
  { id: "formulas", label: "Formulas", icon: Sigma },
  { id: "review", label: "Project Review", icon: NotebookPen },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ChapterView({ slug }: { slug: string }) {
  const [tab, setTab] = React.useState<TabId>("recall");
  const meta = chapterBySlug(slug);
  const content = getChapterContent(slug);

  if (!meta || !content) {
    return <div className="px-6 py-10 text-ink-dim">Chapter not found.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 lg:px-10 lg:py-10">
      {/* Header */}
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/30 bg-accent-soft text-sm font-bold text-accent">
            {meta.number}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-faint">
            Chapter {meta.number}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">{meta.title}</h1>
        <p className="mt-1.5 text-ink-dim">{meta.blurb}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {meta.methods.map((m) => (
            <Badge key={m}>{m}</Badge>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-20 -mx-5 mb-7 border-b border-line bg-bg/80 px-5 backdrop-blur lg:top-0 lg:-mx-10 lg:px-10">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                  active
                    ? "border-accent text-accent"
                    : "border-transparent text-ink-faint hover:text-ink-dim",
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active recall */}
      {tab === "recall" ? (
        <section className="space-y-5 animate-fade-in">
          <SectionHeader
            icon={Brain}
            tone="accent"
            title="Oral-style active recall"
            subtitle="Definitions · algorithms · comparisons · pros & cons. No derivations, no proofs."
          />
          <div className="space-y-2.5">
            {content.flashcards.map((card) => (
              <Flashcard key={card.id} card={card} />
            ))}
          </div>
        </section>
      ) : null}

      {/* R-output */}
      {tab === "routput" ? (
        <section className="space-y-5 animate-fade-in">
          <SectionHeader
            icon={BarChart3}
            tone="cyan"
            title="The R-output interpreter"
            subtitle="Real console output like the projects. Click any highlighted token for its meaning, budget and implication."
          />
          <div className="space-y-5">
            {content.rOutputs.map((r) => (
              <ROutputViewer key={r.id} data={r} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Visualizations */}
      {tab === "geometry" ? (
        <section className="space-y-6 animate-fade-in">
          <SectionHeader
            icon={Shapes}
            tone="violet"
            title="Geometry & logic"
            subtitle="Interactive figures that build the statistical intuition behind the methods."
          />
          {content.visuals.map((v, i) => {
            const Viz = v.Component;
            return (
              <div key={i}>
                <div className="mb-2.5 flex items-baseline gap-2">
                  <h3 className="text-[15px] font-semibold text-ink">{v.title}</h3>
                  <span className="text-[11px] text-ink-faint">figure {i + 1}</span>
                </div>
                {v.caption ? <p className="mb-3 text-[13px] leading-relaxed text-ink-dim">{v.caption}</p> : null}
                <Card className="p-4 sm:p-6">
                  <Viz />
                </Card>
              </div>
            );
          })}
        </section>
      ) : null}

      {/* Formulas */}
      {tab === "formulas" ? (
        <section className="space-y-5 animate-fade-in">
          <SectionHeader
            icon={Sigma}
            tone="warn"
            title="Formula sheet"
            subtitle="The results worth knowing cold — definitions only, no derivations (the exam never asks for proofs)."
          />
          <div className="space-y-5">
            {content.formulas.map((group, gi) => (
              <Card key={gi} className="p-5">
                <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-ink-faint">
                  {group.title}
                </h3>
                <div className="divide-y divide-line/60">
                  {group.items.map((f, fi) => (
                    <div key={fi} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
                      <MathBlock tex={f.tex} className="!py-0" />
                      <div className="sm:text-right">
                        <div className="text-[13px] font-medium text-ink">{f.label}</div>
                        {f.note ? <div className="text-[12px] text-ink-faint">{f.note}</div> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {/* Project review */}
      {tab === "review" ? (
        <section className="space-y-5 animate-fade-in">
          <SectionHeader
            icon={FolderGit2}
            tone="good"
            title="Project & exercise review hub"
            subtitle="How these methods showed up in the Sweets-dataset projects and weekly exercises."
          />
          <div className="space-y-4">
            {content.projectNotes.map((n, i) => (
              <Card key={i} className="p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-ink">{n.heading}</h3>
                  <Badge tone="good">{n.source}</Badge>
                </div>
                <ul className="space-y-2">
                  {n.bullets.map((b, j) => (
                    <li key={j} className="flex gap-2 text-sm leading-relaxed text-ink-dim">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good/70" />
                      <span dangerouslySetInnerHTML={{ __html: b }} />
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
