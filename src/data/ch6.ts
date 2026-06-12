import type { ChapterContent } from "@/lib/types";
import LtsOlsViz from "@/components/viz/LtsOlsViz";
import ResidualDiagnosticsViz from "@/components/viz/ResidualDiagnosticsViz";

export const ch6: ChapterContent = {
  slug: "regression",
  visuals: [
    {
      title: "OLS vs LTS — the leverage effect",
      caption:
        "Add a single bad leverage point and watch the OLS line tilt toward it while the robust LTS line ignores it and keeps tracking the clean majority.",
      Component: LtsOlsViz,
    },
    {
      title: "Residuals-vs-fitted diagnostics",
      caption:
        "Switch scenarios to learn the signature of each assumption violation. The default 'good fit' reproduces your Project 2 final model (3 points just past ±2.58, none influential).",
      Component: ResidualDiagnosticsViz,
    },
  ],
  flashcards: [
    {
      id: "lts",
      tag: "LTS",
      question: "Give the definition of a robust regression method and explain how it is computed.",
      criteria: [
        "<b>Raw LTS</b> (Rousseeuw): minimise the sum of the <b>h smallest squared residuals</b>, β̂₀ = argmin Σ₁..h (r²)<sub>(i)</sub>, with ⌊(n+p+2)/2⌋ ≤ h ≤ n.",
        "It fits the <b>majority</b> of the data; σ̂₀ = LS scale of that h-subset × consistency factor.",
        "<b>Reweighted LTS</b>: weight w<sub>i</sub>=1 if |raw standardised residual| ≤ 2.5, else 0; refit LS on the kept points (efficiency ↑).",
        "Flag outliers when |reweighted standardised residual| > 2.5 (≈ z₀.₀₀₅, the 99% cutoff).",
        "<b>FastLTS</b> (like FastMCD): many random (p+1)-subsets, two concentration steps, keep best, iterate. Breakdown up to 50% (h≈n/2) or 25% (h≈0.75n).",
      ],
      avoid: "deriving the consistency factor.",
    },
    {
      id: "anova-decomp",
      tag: "ANOVA",
      question: "Explain the ANOVA decomposition and the meaning of R² and adjusted R².",
      criteria: [
        "SST = SSR + SSE (Pythagoras: y−ȳ = (ŷ−ȳ) + (y−ŷ), cross-term vanishes by orthogonality).",
        "df: SST n−1, SSR p, SSE n−p−1. Mean squares MSR=SSR/p, MSE=SSE/(n−p−1).",
        "R² = SSR/SST = 1 − SSE/SST ∈ [0,1]: proportion of variation explained; R = cor(y,ŷ).",
        "R² <b>never decreases</b> when adding a predictor ⇒ can overfit. Adjusted R²ₐ = 1 − MSE/s²<sub>y</sub> penalises parameters (can go negative).",
        "MSE = σ̂² is the unbiased error-variance estimate; the denominator n−p−1 counts the p+1 fitted parameters.",
      ],
    },
    {
      id: "leverage",
      tag: "Leverage / hat matrix",
      question: "What is the hat matrix and what does leverage tell you?",
      criteria: [
        "H = X(XᵀX)⁻¹Xᵀ projects y onto the column space of X: ŷ = Hy. Symmetric, idempotent, tr(H)=p+1.",
        "Diagonal h<sub>ii</sub> = leverage of obs i; 0 ≤ h<sub>ii</sub> ≤ 1, average (p+1)/n, common cutoff <b>2(p+1)/n</b>.",
        "After mean-centring, h<sub>ii</sub> = 1/n + MD²(xᵢ)/(n−1): leverage grows with the Mahalanobis distance of the predictors from x̄.",
        "Residual variance Var(eᵢ) = σ²(1−h<sub>ii</sub>): high-leverage points pull the fit toward themselves and have small residual variance.",
        "se(ŷᵢ)=s√h<sub>ii</sub>; se(eᵢ)=s√(1−h<sub>ii</sub>).",
      ],
    },
    {
      id: "partial-f",
      tag: "Partial F-test",
      question: "Distinguish the overall F-test, the partial F-test and the t-test for a slope.",
      criteria: [
        "<b>Overall F</b>: H₀ all slopes = 0; F = MSR/MSE ~ F<sub>p,n−p−1</sub>; rejection ⇒ at least one predictor useful.",
        "<b>Partial F</b>: H₀ a subset of q slopes = 0; F = ((SSE<sub>red</sub>−SSE<sub>full</sub>)/q) / MSE<sub>full</sub> ~ F<sub>q,n−p−1</sub> — uses the <b>extra sum of squares</b>.",
        "<b>t-test</b>: single slope, T = β̂ⱼ/se(β̂ⱼ) ~ t<sub>n−p−1</sub>; for q=1, t² = partial F.",
        "Partial F (full covariance) is preferred over many individual t-tests for correlated predictors; Bonferroni (α/q) is overly conservative.",
      ],
    },
    {
      id: "blue",
      tag: "BLUE / Gauss-Markov",
      question: "State the properties of the least-squares estimator under Gauss-Markov and normal assumptions.",
      criteria: [
        "β̂ = (XᵀX)⁻¹Xᵀy is <b>unbiased</b>: E[β̂]=β; Cov(β̂)=σ²(XᵀX)⁻¹.",
        "<b>Gauss-Markov</b>: β̂ is BLUE — best (min-variance) linear unbiased estimator of any cᵀβ.",
        "Equivariant: translation, scale, affine, regression.",
        "Under normal errors: β̂ ~ N(β, σ²(XᵀX)⁻¹), exactly; β̂ and S² independent; (n−p−1)S²/σ² ~ χ²<sub>n−p−1</sub>; β̂ is also the MLE.",
      ],
      avoid: "deriving the Gauss-Markov theorem.",
    },
    {
      id: "residual-diag",
      tag: "Diagnostics",
      question: "Which residual plots check which model assumptions?",
      criteria: [
        "Residuals vs fitted: should be a structureless band around 0. <b>Curved</b> ⇒ nonlinearity; <b>funnel</b> ⇒ heteroscedasticity.",
        "Residuals vs each predictor: a quadratic pattern ⇒ add a higher-order term.",
        "<b>Normal Q-Q of standardised residuals</b> e<sub>i</sub><sup>(s)</sup> = eᵢ/(s√(1−h<sub>ii</sub>)) ⇒ checks normality; |e<sup>(s)</sup>|>2.5 flags outliers.",
        "Index plot of residuals ⇒ independence (runs ⇒ autocorrelation).",
        "LS diagnostics can be masked by multiple outliers — robust regression is more reliable.",
      ],
    },
  ],
  rOutputs: [
    {
      id: "summary-lm",
      title: "summary(lm(...)) — your full Project 2 model",
      context: "energy_kcal regressed on ALL 7 nutrients + the labels category, training set (n=200).",
      source: "Project 2 · Q2.2",
      code: `summary(lm(energy_kcal ~ ., data = mytrainingdata))`,
      output: `Coefficients:                  Estimate Std.Error  t value  Pr(>|t|)
(Intercept)                       3.85      4.10     0.94    0.349
water                            -3.97      0.086   -46.4    < 2e-16 ***
fat_total                         8.42      0.154    54.6    < 2e-16 ***
carbohydrates_available           0.12      0.131     0.92    0.360
dietary_fibres                   -2.55      0.182   -14.0    < 2e-16 ***
sugars                            0.02      0.085     0.25    0.803
fatty_acids_saturated             0.05      0.142     0.35    0.730
Na                               -1.31      3.40     -0.39    0.700
labelscakes                       1.08      1.02      1.06    0.291

Residual standard error: 5.55 on 191 DF
Multiple R-squared: 0.9997,  Adjusted R-squared: 0.9997
F-statistic: 7.4e+04 on 8 and 191 DF,  p-value: < 2.2e-16`,
      hotspots: [
        { token: "-46.4", title: "water: huge |t|", explain: "t = β̂/se = −46.4. NOT 'water lowers energy' — per 100 g, more water means less energy-dense dry matter. Its near-collinearity (VIF 139) makes this slope unstable.", tone: "bad" },
        { token: "54.6", title: "fat_total: largest |t|", explain: "Fat is the most energy-dense nutrient ⇒ the strongest, most stable positive driver of energy.", tone: "good" },
        { token: "0.360", title: "carbs p = 0.36 (n.s.)", explain: "Not significant here despite being a key nutrient — a red flag for multicollinearity (its effect is absorbed by water).", tone: "warn" },
        { token: "-2.55", title: "dietary_fibres: wrong sign", explain: "Negative coefficient is implausible for an energy-containing nutrient — another multicollinearity artefact. It flips to +13.3 (t) once water is dropped (Ch7).", tone: "warn" },
        { token: "Std.Error", title: "se(β̂ⱼ)", explain: "s·√[(XᵀX)⁻¹]ⱼⱼ. Collinearity inflates these, widening CIs and shrinking |t| — that's why carbs looks insignificant.", tone: "accent" },
        { token: "Pr(>|t|)", title: "per-slope p-value", explain: "2·P(T>|t|). sugars (0.80), satfat (0.73), Na (0.70), labels (0.29) add little once the main nutrients are in.", tone: "violet" },
        { token: "0.9997", title: "R² ≈ 1", explain: "Energy is almost a deterministic function of composition per 100 g, so the fit is near-perfect.", tone: "good" },
        { token: "F-statistic: 7.4e+04", title: "Overall F", explain: "MSR/MSE ~ F(8,191). Astronomically large ⇒ the model is globally significant (as expected).", tone: "bad" },
      ],
      interpretation: [
        "R² = 0.9997 and F = 7.4e4 ⇒ globally near-perfect, unsurprising since energy is fixed by nutrient composition.",
        "water (t=−46.4) and fat_total (t=54.6) dominate; but <b>carbs is non-significant (p=0.36)</b> and <b>fibres has a negative sign</b> — both warning signs of multicollinearity.",
        "sugars, saturated fat, Na and labels add little once the main nutrients are in.",
        "Do NOT trust individual slopes yet — check VIFs (Ch7) before interpreting coefficients.",
      ],
      takeaway: "Near-perfect global fit, but implausible/insignificant individual slopes ⇒ multicollinearity. Diagnose with VIF next.",
    },
    {
      id: "anova-lm",
      title: "anova(lm(...)) — sequential sums of squares",
      context: "Sequential (Type I) ANOVA — the order of predictors matters (extra sum of squares).",
      code: `anova(lm(energy_kcal ~ fat_total + sugars + labels, data = train))`,
      output: `            Df  Sum Sq Mean Sq  F value   Pr(>F)
fat_total    1  610234  610234  2017.5  < 2e-16 ***
sugars       1  221880  221880   733.4  < 2e-16 ***
labels       1    1906    1906     6.30   0.0129 *
Residuals  196   59290     302`,
      hotspots: [
        { token: "Df", title: "Degrees of freedom", explain: "Information budget. Each predictor here adds 1 df; Residuals = n−p−1 = 196; df sum to n−1 = 199.", tone: "violet" },
        { token: "Sum Sq", title: "Sum of squares (sequential)", explain: "Extra SSR each term adds GIVEN the ones above it: SSR(sugars | fat_total). Reorder terms ⇒ these change. Σ = SST.", tone: "accent" },
        { token: "Mean Sq", title: "Mean square = SS / Df", explain: "Per-df variance. Residual Mean Sq (302) = MSE = σ̂² (so s = √302 ≈ 17.4, matching the summary).", tone: "accent" },
        { token: "F value", title: "F = Mean Sq / MSE", explain: "Each term's extra-SS mean square ÷ residual MSE ~ F(1, 196). Tests whether that term adds explanatory power given the previous ones.", tone: "violet" },
        { token: "Pr(>F)", title: "p-value", explain: "Tail probability of F. fat & sugars ≪ 0.001; labels marginal (0.013) — it explains little extra once nutrients are in.", tone: "good" },
        { token: "Residuals", title: "Residual row", explain: "SSE = 59290 on 196 df ⇒ MSE = 302. This is the yardstick every F value is measured against.", tone: "good" },
      ],
      takeaway: "Sequential SS shows fat_total carries the budget; labels' tiny extra SS confirms it barely helps once nutrients are included.",
    },
  ],
  formulas: [
    {
      title: "Least squares & geometry",
      items: [
        { tex: "\\hat{\\boldsymbol\\beta}=(\\mathbf{X}^{\\top}\\mathbf{X})^{-1}\\mathbf{X}^{\\top}\\mathbf{y}", label: "LS estimator", note: "BLUE under Gauss-Markov" },
        { tex: "\\mathbf{H}=\\mathbf{X}(\\mathbf{X}^{\\top}\\mathbf{X})^{-1}\\mathbf{X}^{\\top},\\qquad \\hat{\\mathbf{y}}=\\mathbf{H}\\mathbf{y}", label: "Hat matrix", note: "hᵢᵢ = leverage, tr(H)=p+1" },
        { tex: "\\operatorname{Cov}(\\hat{\\boldsymbol\\beta})=\\sigma^2(\\mathbf{X}^{\\top}\\mathbf{X})^{-1},\\qquad \\hat\\sigma^2=\\frac{\\mathrm{SSE}}{n-p-1}", label: "Covariance & MSE", note: "unbiased σ̂²" },
      ],
    },
    {
      title: "ANOVA & R²",
      items: [
        { tex: "\\mathrm{SST}=\\mathrm{SSR}+\\mathrm{SSE},\\qquad R^2=\\frac{\\mathrm{SSR}}{\\mathrm{SST}}=1-\\frac{\\mathrm{SSE}}{\\mathrm{SST}}", label: "Decomposition & R²", note: "df: n−1 = p + (n−p−1)" },
        { tex: "R^2_a=1-\\frac{\\mathrm{SSE}/(n-p-1)}{\\mathrm{SST}/(n-1)}=1-\\frac{\\mathrm{MSE}}{s_y^2}", label: "Adjusted R²", note: "penalises extra predictors" },
        { tex: "\\mathrm{SSR}(X_2\\mid X_1)=\\mathrm{SSE}(X_1)-\\mathrm{SSE}(X_1,X_2)", label: "Extra sum of squares", note: "order-dependent (Type I)" },
      ],
    },
    {
      title: "Inference",
      items: [
        { tex: "T=\\frac{\\hat\\beta_j}{\\mathrm{se}(\\hat\\beta_j)}\\sim t_{\\,n-p-1}", label: "t-test for a slope", note: "CI: β̂ⱼ ± t·se" },
        { tex: "F=\\frac{(\\mathrm{SSE}_{\\text{red}}-\\mathrm{SSE}_{\\text{full}})/q}{\\mathrm{SSE}_{\\text{full}}/(n-p-1)}\\sim F_{q,\\,n-p-1}", label: "Partial F-test", note: "t² = F when q=1" },
        { tex: "\\hat y_0 \\pm t\\, s\\sqrt{\\mathbf{x}_0^{\\top}(\\mathbf{X}^{\\top}\\mathbf{X})^{-1}\\mathbf{x}_0 + 1}", label: "Prediction interval", note: "+1 ⇒ wider than CI for the mean" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "Full model, R² and overall F",
      source: "Project 2 · Q2.2",
      bullets: [
        "Fit <code>lm(energy_kcal ~ . )</code> with the nutrient predictors + <code>labels</code> dummy; report coefficients and R².",
        "Read the <b>overall F-test</b> p-value for global significance.",
        "Interpret each slope as 'kcal per unit, holding others fixed'; the category dummy as an offset vs the reference.",
      ],
    },
    {
      heading: "Residual analysis & influential points",
      source: "Project 2 · Q2.5",
      bullets: [
        "Residuals-vs-fitted (homoscedasticity, linearity), normal Q-Q of standardised residuals (<code>MASS::stdres</code>).",
        "Flag influential observations (leverage, Cook's distance — Ch7).",
        "If the energy response or a predictor is skewed, a log/Box-Cox transform in Q2.1 fixes the diagnostics.",
      ],
    },
  ],
};
