import { Sigma, TriangleAlert, BookMarked } from "lucide-react";
import { MathBlock } from "@/components/Math";
import { CHEATSHEET } from "@/data/cheatsheet";

export const metadata = {
  title: "Master formula sheet · SDA Exam Prep",
};

export default function FormulasPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 lg:px-10">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <Sigma className="h-5 w-5 text-warn" />
          <span className="rounded-full border border-warn/40 bg-warn/10 px-2.5 py-0.5 text-[11px] font-medium text-warn">
            whole-course reference
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">The ultimate formula sheet</h1>
        <p className="mt-2 max-w-2xl text-ink-dim">
          Every result worth knowing cold, with the <span className="text-ink">assumptions that make it valid</span>{" "}
          spelled out — e.g. a confidence interval needs normal data, the t- and F-tests need normal errors. Definitions
          only; the exam never asks for proofs.
        </p>
        <div className="mt-3 flex items-center gap-2 text-[12px] text-ink-faint">
          <TriangleAlert className="h-3.5 w-3.5 text-warn" />
          the amber <span className="font-semibold text-warn">assumes</span> line lists the conditions required for that
          formula.
        </div>
      </div>

      {/* Sticky chapter nav */}
      <nav className="sticky top-0 z-20 -mx-5 mb-8 border-y border-line bg-bg/85 px-5 py-2.5 backdrop-blur lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap gap-1.5">
          {CHEATSHEET.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-md border border-line bg-bg-soft px-2.5 py-1 text-[12px] text-ink-dim transition-colors hover:border-accent/40 hover:text-accent"
            >
              {s.chapter === 0 ? "Distributions" : `${s.chapter}. ${s.title.split(" ").slice(0, 2).join(" ")}`}
            </a>
          ))}
        </div>
      </nav>

      {/* Sections */}
      <div className="space-y-10">
        {CHEATSHEET.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <div className="mb-4 flex items-center gap-3 border-b border-line pb-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg border border-accent/30 bg-accent-soft text-[13px] font-bold text-accent">
                {section.chapter === 0 ? <BookMarked className="h-3.5 w-3.5" /> : section.chapter}
              </span>
              <h2 className="text-lg font-semibold text-ink">{section.title}</h2>
            </div>

            <div className="space-y-2.5">
              {section.items.map((f, i) => (
                <div
                  key={i}
                  className="grid gap-x-6 gap-y-2 rounded-xl border border-line bg-bg-card/60 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]"
                >
                  {/* formula */}
                  <div className="flex min-w-0 items-center overflow-x-auto rounded-lg border border-line/60 bg-bg-soft/60 px-3 py-2">
                    <MathBlock tex={f.tex} className="!py-0" />
                  </div>

                  {/* meta */}
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-ink">{f.name}</div>
                    {f.assumes && f.assumes.length ? (
                      <div className="mt-1.5 rounded-md border border-warn/25 bg-warn/[0.06] px-2.5 py-1.5">
                        <div className="mb-1 flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-widest text-warn">
                          <TriangleAlert className="h-3 w-3" />
                          assumes
                        </div>
                        <ul className="space-y-0.5">
                          {f.assumes.map((a, j) => (
                            <li key={j} className="flex gap-1.5 text-[12.5px] leading-snug text-ink-dim">
                              <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-warn/70" />
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {f.note ? <p className="mt-1.5 text-[12.5px] leading-snug text-ink-faint">{f.note}</p> : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-12 border-t border-line pt-6 text-[12px] text-ink-faint">
        No derivations — the exam tests <span className="text-ink-dim">when and how</span>, not proofs. Each chapter page
        also has its own Formulas tab with the same notation.
      </footer>
    </div>
  );
}
