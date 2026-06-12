# SDA Exam Prep Dashboard

A fast, self-contained revision tool for **G0O00 — Statistical Data Analysis** (KU Leuven).
Built for rapid recall and R-output pattern recognition, not re-reading.

- **Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS · KaTeX · lucide-react · hand-rolled SVG visualizations.
- **No database.** All educational content is hardcoded in `src/data/ch1.ts … ch7.ts` and `src/data/projects.ts`.
- **Real numbers.** R-outputs and figures use the actual results from the submitted Sweets-dataset reports (seed 0880800).

## The 7 chapters

1. Univariate Data · 2. Bivariate Data · 3. Multivariate Data · 4. PCA · 5. Cluster Analysis · 6. Linear Regression & Inference · 7. Model Building

Each chapter has five sections:

| Tab | What it is |
| --- | --- |
| 🧠 **Active Recall** | Oral-style flashcards with high-yield grading criteria + "trap to avoid" badges. |
| 📊 **R-Output** | Realistic `summary(lm)`, `anova()`, `vif`, `stepAIC`, MCD, PCA, silhouette output with **click/hover hotspots** and model-answer interpretations — using your real project numbers. |
| 📐 **Visualizations** | **Two interactive figures per chapter** (Box-Cox λ, Q-Q shapes, ρ-slider ellipse, Mahalanobis, MCD vs classical, distance-distance, PCA outlier map, scree/cumulative, linkage, silhouette, OLS-vs-LTS, residual diagnostics, regression outlier map, bias-variance). |
| 🧮 **Formulas** | A typeset (KaTeX) formula sheet of the results worth knowing cold — definitions only, no proofs. |
| 📝 **Project Review** | How each method mapped to the Sweets-dataset Projects 1 & 2 and the weekly exercises. |

Plus three standalone pages:

- **`/exam`** — worked exam questions: the real past exam (4 questions) and the examiner's 6 official examples, each with a detailed model answer (reveal-to-self-test), plus a growing set of **practice questions** generated in the same style/scope/difficulty.
- **`/formulas`** — the ultimate whole-course formula sheet, every result with its **assumptions** spelled out.
- **`/projects`** — both projects walked end-to-end with their real results, each step cross-linked to the chapter that owns the method.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3020
```

Production build:

```bash
npm run build
npm start        # http://localhost:3020
```

## Run with Docker (port 3020)

```bash
docker compose up --build
# → open http://localhost:3020
```

Or with plain Docker:

```bash
docker build -t sda-exam-prep .
docker run -p 3020:3020 sda-exam-prep
```

## Project layout

```
src/
├─ app/                     # layout, overview page, chapters/[slug] route
├─ components/
│  ├─ ui/primitives.tsx     # Card, Badge, SectionHeader
│  ├─ Sidebar.tsx ChapterView.tsx Flashcard.tsx ROutputViewer.tsx
│  └─ viz/                  # one interactive visualization per chapter + plotkit
├─ data/                    # chapters.ts, registry.ts, ch1..ch7.ts (all content)
└─ lib/                     # types.ts, utils.ts
```
