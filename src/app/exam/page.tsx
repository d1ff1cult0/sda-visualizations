import { GraduationCap, Clock, BookOpen } from "lucide-react";
import { ExamBrowser } from "@/components/ExamBrowser";

export const metadata = {
  title: "Exam questions · SDA Exam Prep",
};

export default function ExamPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 lg:px-10">
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-accent" />
          <span className="rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
            worked exam questions
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Exam questions, worked out</h1>
        <p className="mt-2 max-w-2xl text-ink-dim">
          The real past exam and the examiner&apos;s own example questions, each with a detailed model answer — plus a
          growing set of practice questions in the same style. Read the prompt first, attempt it, then reveal the
          solution.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-[12px] text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> 3 hours · split as you wish
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" /> closed book · 2 theory + 2 R-output
          </span>
        </div>
      </div>

      <ExamBrowser />
    </div>
  );
}
