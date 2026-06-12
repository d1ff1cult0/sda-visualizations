import type { ComponentType } from "react";

/** One oral-style active-recall prompt. Mirrors the exam info sheet examples. */
export interface Flashcard {
  id: string;
  /** The oral-exam style prompt. */
  question: string;
  /** Short tag shown on the card face (e.g. "Box-Cox", "LTS"). */
  tag?: string;
  /** High-yield grading criteria — what an examiner wants to hear. */
  criteria: string[];
  /** A prominent trap / exam tip. */
  trap?: string;
  /** Optional "do NOT include" guard (the exam sheet explicitly lists these). */
  avoid?: string;
}

/** A clickable hotspot inside an R-output block. */
export interface Hotspot {
  /** Exact substring in `output` (or `code`) to make interactive. First match wins per occurrence. */
  token: string;
  /** Popup heading. */
  title: string;
  /** Concise explanation: budget, calculation logic, implication. */
  explain: string;
  /** Accent colour key. */
  tone?: "accent" | "good" | "warn" | "bad" | "violet" | "cyan";
}

/** A realistic R-output panel with interactive hotspots. */
export interface ROutput {
  id: string;
  title: string;
  /** One-line context: which dataset / what is being modelled. */
  context: string;
  /** The R command(s). */
  code: string;
  /** The console output, verbatim style. */
  output: string;
  hotspots: Hotspot[];
  /** Optional one-line takeaway shown under the block. */
  takeaway?: string;
  /** Optional model-answer interpretation bullets (the "what to write" narrative). */
  interpretation?: string[];
  /** Optional source tag, e.g. "Project 2 · Q2.2" — shown when these are real project numbers. */
  source?: string;
}

/** A single KaTeX formula entry on the formula sheet. */
export interface Formula {
  /** KaTeX source (display mode). */
  tex: string;
  /** What it is. */
  label: string;
  /** Short, exam-useful note (no derivation). */
  note?: string;
}

export interface FormulaGroup {
  title: string;
  items: Formula[];
}

/** One interactive visualization slot. */
export interface VizItem {
  title: string;
  caption?: string;
  /** Client component rendering the figure. */
  Component: ComponentType;
}

export interface ChapterMeta {
  slug: string;
  number: number;
  title: string;
  /** 3-6 word scope line. */
  blurb: string;
  /** Key methods, shown as chips on the overview. */
  methods: string[];
}

export interface ProjectNote {
  heading: string;
  /** Which project / exercise this maps to. */
  source: string;
  bullets: string[];
}

export interface ChapterContent {
  slug: string;
  flashcards: Flashcard[];
  rOutputs: ROutput[];
  /** Interactive visualizations for this chapter (one or more). */
  visuals: VizItem[];
  /** Typeset formula sheet (KaTeX). */
  formulas: FormulaGroup[];
  projectNotes: ProjectNote[];
}
