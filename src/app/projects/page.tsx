import Link from "next/link";
import { FolderGit2, Database, ArrowUpRight, FlaskConical } from "lucide-react";
import { Card, Badge } from "@/components/ui/primitives";
import { PROJECTS } from "@/data/projects";

export const metadata = {
  title: "Projects · SDA Exam Prep",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 lg:px-10">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <FolderGit2 className="h-5 w-5 text-good" />
          <Badge tone="good">Sweets dataset · seed 0880800</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Project walkthroughs</h1>
        <p className="mt-2 max-w-2xl text-ink-dim">
          The full pipeline of both projects with your <span className="text-ink">actual results</span>, each step
          cross-linked to the chapter that owns the method. The R-Output tab of every chapter mirrors these numbers.
        </p>
      </div>

      <div className="space-y-10">
        {PROJECTS.map((p) => (
          <section key={p.id}>
            <div className="mb-4 rounded-xl border border-line bg-bg-card/60 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <FlaskConical className="h-5 w-5 text-accent" />
                <h2 className="text-xl font-semibold text-ink">{p.title}</h2>
                <Badge tone="accent">{p.scope}</Badge>
              </div>
              <p className="mt-2 text-[13px] text-ink-dim">{p.chapters}</p>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-line bg-bg-soft px-3 py-2 text-[13px] text-ink-dim">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" />
                <span>{p.dataset}</span>
              </div>
            </div>

            {p.parts.map((part) => (
              <div key={part.name} className="mb-5">
                <h3 className="mb-3 px-1 text-[12px] font-semibold uppercase tracking-widest text-ink-faint">
                  {part.name}
                </h3>
                <div className="relative space-y-3 border-l border-line pl-5">
                  {part.steps.map((s) => (
                    <Card key={s.q} className="relative p-4">
                      <span className="absolute -left-[26px] top-5 grid h-5 w-5 place-items-center rounded-full border border-accent/40 bg-bg text-[10px] font-bold text-accent">
                        {s.q.replace(/[^0-9.]/g, "").slice(0, 3) || "•"}
                      </span>
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono text-ink-faint">{s.q}</span>
                        <h4 className="text-[14px] font-semibold text-ink">{s.title}</h4>
                        <Link
                          href={`/chapters/${s.chapter}`}
                          className="ml-auto inline-flex items-center gap-1 rounded-md border border-line bg-bg-elevate px-2 py-0.5 text-[11px] text-ink-dim transition-colors hover:border-accent/40 hover:text-accent"
                        >
                          {s.chapterLabel}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                      <p className="mb-2 text-[13px] text-ink-faint">
                        <span className="font-medium text-ink-dim">Did: </span>
                        {s.did}
                      </p>
                      <p
                        className="rounded-lg border border-good/20 bg-good/[0.05] px-3 py-2 text-[13px] leading-relaxed text-ink-dim"
                        dangerouslySetInnerHTML={{ __html: `<span class="font-medium text-good">Result: </span>${s.result}` }}
                      />
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>

      <footer className="mt-12 border-t border-line pt-6 text-[12px] text-ink-faint">
        Numbers are from the submitted reports (Plessers_Jarne_Project1/2.Rmd). The exam&apos;s second half asks you to
        interpret R-output exactly like this.
      </footer>
    </div>
  );
}
