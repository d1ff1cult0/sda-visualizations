import type { ChapterContent } from "@/lib/types";
import BoxCoxViz from "@/components/viz/BoxCoxViz";
import QQPlotViz from "@/components/viz/QQPlotViz";

export const ch1: ChapterContent = {
  slug: "univariate",
  visuals: [
    {
      title: "Box-Cox transformation to normality",
      caption:
        "Drag λ and watch a right-skewed sample straighten toward the normal reference. The MLE picks the λ; you report a rounded value inside its CI.",
      Component: BoxCoxViz,
    },
    {
      title: "Reading a normal Q-Q plot",
      caption:
        "Switch the underlying shape to learn the signature each leaves on the Q-Q plot — including the discrete 'staircase' you saw on dietary_fibres in Project 1.",
      Component: QQPlotViz,
    },
  ],
  flashcards: [
    {
      id: "boxcox",
      tag: "Box-Cox",
      question: "Explain when and how to use the Box-Cox transformation for univariate data.",
      criteria: [
        "A <b>power transformation</b> for strictly <b>positive, right-skewed</b> variables: g<sub>λ</sub>(x) = (x<sup>λ</sup>−1)/λ for λ≠0, and ln x for λ=0.",
        "Assumes the <b>transformed</b> variable is (approximately) <b>normal</b>: X<sup>(λ)</sup> ~ N(μ,σ²).",
        "λ is estimated by <b>maximum likelihood</b> — no closed form, so a <b>grid search</b> maximises the profile log-likelihood.",
        "A <b>confidence interval for λ</b> follows from likelihood-ratio theory: all λ with 2(ℓ(λ̂)−ℓ(λ)) ≤ χ²₁,₀.₉₅.",
        "Report a <b>rounded λ</b> (0, ½, ⅓…) inside the CI for interpretability, then re-check with a Q-Q plot / Shapiro-Wilk.",
      ],
      avoid: "the explicit derivation of λ (the score equation / slides 77-79).",
      trap:
        "λ<1 compresses large values (right skew); λ>1 is for left skew. If the largest/smallest ratio ≈ 1 the transform barely acts — subtract a constant first. Classical Box-Cox is outlier-sensitive; use a <i>robust</i> version (cellWise <code>transfo</code>, robust=TRUE) when outliers are present.",
    },
    {
      id: "breakdown",
      tag: "Breakdown value",
      question: "Define the breakdown value and rank the common location/scale/skewness estimators by it.",
      criteria: [
        "The <b>smallest fraction</b> of observations that, when replaced by arbitrary values, can drive the estimate <b>arbitrarily far</b>. Resistance to outliers.",
        "Mean, s, s², b₁: ε = 1/n → <b>0%</b> (one outlier ruins them).",
        "Median & MAD: ε ≈ <b>50%</b> — the maximum achievable.",
        "IQR & medcouple: ε ≈ <b>25%</b>.",
        "Consequence: robust z-scores via Med & MAD tolerate up to 50% contamination; the boxplot rule up to 25%.",
      ],
      trap:
        "The medcouple loses sensitivity beyond ~10% contamination in practice even though its breakdown is 25%. Don't conflate breakdown value with efficiency.",
    },
    {
      id: "robustz",
      tag: "Outlier detection",
      question: "Why does the classical z-score fail for outliers, and what is the robust alternative?",
      criteria: [
        "Classical: z<sub>i</sub> = (x<sub>i</sub>−x̄)/s, flag |z|>2.5–3. But x̄ and s are themselves <b>inflated by outliers</b>.",
        "<b>Masking</b>: outliers stay undetected. <b>Swamping</b>: regular points get flagged.",
        "Robust: z<sup>rob</sup> = (x<sub>i</sub>−Med)/(1.48·MAD), flag |z<sup>rob</sup>|>3.",
        "The factor 1.48 = 1/0.6745 makes MAD consistent for σ at the normal model (R's <code>mad()</code> already includes it).",
        "Reliable up to ~50% contamination.",
      ],
    },
    {
      id: "adjbox",
      tag: "Adjusted boxplot",
      question: "How does the adjusted boxplot differ from the standard boxplot, and why?",
      criteria: [
        "Standard fence: [Q₁ − 1.5·IQR, Q₃ + 1.5·IQR], tuned to the normal (~0.7% beyond fence).",
        "For <b>skewed</b> data this fence over-flags (χ²₁ → ~7.6% above the upper fence).",
        "Adjusted boxplot scales the fence by the <b>medcouple</b> MC: [Q₁ − 1.5·e<sup>−4MC</sup>·IQR, Q₃ + 1.5·e<sup>3MC</sup>·IQR] for MC≥0.",
        "So apparent extremes that are a natural consequence of skewness are <b>not</b> flagged.",
      ],
    },
    {
      id: "qqplot",
      tag: "Q-Q plot",
      question: "How is a normal Q-Q plot constructed and how do you read departures from the line?",
      criteria: [
        "Plot ordered data x<sub>(i)</sub> against standard normal quantiles q<sub>i</sub> = Φ⁻¹((i−0.5)/n).",
        "If normal, points fall on a line with slope σ and intercept μ (μ,σ need not be known).",
        "<b>Right-skew</b>: convex (bends up at both ends). <b>Left-skew</b>: concave.",
        "<b>Heavy tails</b>: extremes pull away from the line at both ends; <b>light tails</b>: flatten.",
        "Formal counterpart: <b>Shapiro-Wilk</b> (W ≈ correlation² in the Q-Q plot); small p rejects normality. Needs n ≳ 20.",
      ],
    },
    {
      id: "mle",
      tag: "MLE",
      question: "Define the maximum likelihood estimator and state its key asymptotic properties (Wald).",
      criteria: [
        "θ̂ = argmax L(θ | x₁…xₙ) = ∏ f<sub>θ</sub>(xᵢ); maximise the <b>log-likelihood</b> ℓ(θ) instead.",
        "Necessary condition: the <b>score equation</b> ∂ℓ/∂θ = 0; often solved numerically.",
        "Under regularity (Wald): MLE is <b>consistent</b>, <b>asymptotically normal</b> √n(θ̂−θ) → N(0, I(θ)⁻¹), and <b>asymptotically efficient</b> (attains the Cramér-Rao bound).",
        "Example: for N(θ,1) the MLE of θ is the sample mean x̄.",
      ],
      avoid: "proofs of consistency/efficiency — just state the properties.",
    },
    {
      id: "inference-mean",
      tag: "t-test / CI",
      question: "State the one-sample t-test and the link between the CI and the test.",
      criteria: [
        "For X₁…Xₙ ~ N(μ,σ²), σ² unknown: T = (x̄−μ₀)/(s/√n) ~ t<sub>n−1</sub> under H₀.",
        "Reject H₀: μ=μ₀ at level α if |t| > t<sub>n−1,α/2</sub>; p-value = 2P(T>|t|).",
        "CI: x̄ ± t<sub>n−1,α/2</sub>·s/√n. The test rejects μ₀ iff μ₀ lies <b>outside</b> the CI.",
        "Test/CI are <b>location- and scale-invariant</b> (e.g. °F → °C gives identical t and p).",
        "Type I error α is controlled; type II error β (and power 1−β) depend on the true μ, n, σ.",
      ],
    },
  ],
  rOutputs: [
    {
      id: "summary",
      title: "summary() + robust scale — a single variable",
      context: "Numerical summary of a positive, right-skewed nutrient (e.g. sugars from the Sweets data).",
      code: "summary(x); c(sd = sd(x), mad = mad(x)); library(robustbase); mc(x)",
      output: `   Min. 1st Qu.  Median    Mean 3rd Qu.    Max.
  0.300   8.900  21.40   28.65   42.10   78.90
   sd      mad
 19.83    16.92
[1] 0.314   # medcouple`,
      hotspots: [
        { token: "Median", title: "Median (robust location)", explain: "50% breakdown. The gap Mean − Median > 0 here signals right skew.", tone: "good" },
        { token: "Mean", title: "Mean (classical location)", explain: "0% breakdown — inflated by the long right tail, so Mean (28.6) > Median (21.4).", tone: "warn" },
        { token: "mad", title: "MAD", explain: "med|xᵢ−Med|. R already multiplies by 1.48 so it estimates σ at the normal. Use it in robust z = (x−Med)/MAD.", tone: "good" },
        { token: "sd", title: "Standard deviation", explain: "Classical scale, 0% breakdown. Larger than the MAD because the tail inflates it.", tone: "warn" },
        { token: "0.314", title: "Medcouple MC > 0", explain: "Positive ⇒ right skew. Feeds the adjusted-boxplot fence: upper fence uses e^{3·MC}.", tone: "violet" },
      ],
      takeaway: "Mean > Median and SD > MAD together with MC > 0 ⇒ right-skewed ⇒ candidate for a Box-Cox / log transform.",
    },
    {
      id: "shapiro",
      title: "boxcox() + shapiro.test() — checking the transform",
      context: "MASS::boxcox grid search for λ, then a normality test before and after.",
      code: `bc <- boxcox(x ~ 1, lambda = seq(-2, 2, 0.1))
shapiro.test(x)            # raw
shapiro.test(log(x))      # transformed`,
      output: `# raw
W = 0.901, p-value = 9.9e-06
# log-transformed
W = 0.974, p-value = 0.225`,
      hotspots: [
        { token: "W = 0.901", title: "Shapiro-Wilk W (raw)", explain: "W ≈ squared correlation in the normal Q-Q plot. Far below 1 here.", tone: "bad" },
        { token: "p-value = 9.9e-06", title: "p (raw)", explain: "p < 0.05 ⇒ reject normality. The raw variable is clearly non-normal (right-skewed).", tone: "bad" },
        { token: "W = 0.974", title: "Shapiro-Wilk W (log)", explain: "Much closer to 1 — the Q-Q plot is now nearly straight.", tone: "good" },
        { token: "p-value = 0.225", title: "p (log)", explain: "p > 0.05 ⇒ do NOT reject normality. The log (λ=0) transform achieved approximate normality.", tone: "good" },
      ],
      takeaway: "λ=0 (log) moves W from 0.90→0.97 and p from <1e-5 to 0.22: normality is no longer rejected after transforming.",
    },
    {
      id: "p1-normality",
      title: "Project 1 — sugars vs dietary_fibres normality",
      context: "Your actual Project 1 sample (seed 0880800): Shapiro-Wilk on two nutrients, then Box-Cox on the skewed one.",
      source: "Project 1 · Q2",
      code: `shapiro.test(sweets_data$sugars)
shapiro.test(sweets_data$dietary_fibres)
bc <- boxcox(lm((dietary_fibres + 1) ~ 1))   # +1 to avoid zeros
shapiro.test(dietary_fibres_transformed)`,
      output: `# sugars
W = 0.990,  p-value = 0.161
# dietary_fibres (raw)
W = 0.782,  p-value = 5.633e-16
# dietary_fibres (Box-Cox)
W = 0.969,  p-value = 0.0002`,
      hotspots: [
        { token: "W = 0.990,  p-value = 0.161", title: "sugars — normal", explain: "p = 0.161 > 0.05 ⇒ do not reject normality. No transform needed; histogram & Q-Q already looked normal.", tone: "good" },
        { token: "W = 0.782,  p-value = 5.633e-16", title: "dietary_fibres — strongly skewed", explain: "W far below 1, p ≈ 0 ⇒ heavily right-skewed. A clear candidate for Box-Cox.", tone: "bad" },
        { token: "W = 0.969,  p-value = 0.0002", title: "after Box-Cox", explain: "W jumps 0.782 → 0.969. p still < 0.05 because Shapiro is very strict at n=200 AND the data are discrete (ties), but the bulk now follows the line.", tone: "warn" },
      ],
      interpretation: [
        "<b>sugars</b>: keep as-is — Shapiro (W=0.990, p=0.161) and the Q-Q plot agree it is approximately normal.",
        "<b>dietary_fibres</b>: was heavily right-skewed (W=0.782); Box-Cox lifted W to 0.969 — a big improvement over log (which gave 0.960).",
        "The transformed Q-Q shows a <b>staircase</b> because the raw measurements are discrete (many tied values), so <code>qqline</code> through the quartiles looks offset even though the plot is correct.",
        "Shapiro still rejects (p=0.0002) only because the test is over-powered at n=200; the <b>central mass</b> is now close to normal, which is enough to carry the transformed variable forward.",
      ],
      takeaway: "Improve and re-check: W rising 0.78→0.97 matters more than a still-significant p at large n with tied data.",
    },
  ],
  formulas: [
    {
      title: "Location, scale & skewness",
      items: [
        { tex: "\\bar{x}=\\frac{1}{n}\\sum_{i=1}^n x_i \\qquad s^2=\\frac{1}{n-1}\\sum_{i=1}^n (x_i-\\bar x)^2", label: "Mean & variance", note: "breakdown 0%" },
        { tex: "\\mathrm{MAD}=\\operatorname{med}_i\\,|x_i-\\operatorname{Med}|", label: "Median abs. deviation", note: "R returns 1.48·MAD; breakdown 50%" },
        { tex: "\\mathrm{IQR}=Q_3-Q_1,\\qquad \\mathrm{QS}=\\frac{(Q_3-Q_2)-(Q_2-Q_1)}{Q_3-Q_1}", label: "IQR & quartile skewness", note: "robust spread / shape" },
        { tex: "\\mathrm{MC}=\\operatorname{med}_{x_i<\\mathrm{Med}<x_j}\\frac{(x_j-\\mathrm{Med})-(\\mathrm{Med}-x_i)}{x_j-x_i}", label: "Medcouple", note: "skewness, breakdown 25%" },
      ],
    },
    {
      title: "Robust outlier detection & fences",
      items: [
        { tex: "z_i^{\\text{rob}}=\\frac{x_i-\\operatorname{Med}}{1.48\\,\\mathrm{MAD}},\\qquad |z_i^{\\text{rob}}|>3", label: "Robust z-score", note: "tolerates 50% outliers" },
        { tex: "\\big[\\,Q_1-1.5\\,e^{-4\\,\\mathrm{MC}}\\,\\mathrm{IQR},\\;\\; Q_3+1.5\\,e^{3\\,\\mathrm{MC}}\\,\\mathrm{IQR}\\,\\big]", label: "Adjusted boxplot fence", note: "MC ≥ 0 (right skew)" },
      ],
    },
    {
      title: "Box-Cox & MLE",
      items: [
        { tex: "x^{(\\lambda)}=\\begin{cases}\\dfrac{x^{\\lambda}-1}{\\lambda}&\\lambda\\neq 0\\\\[4pt]\\ln x&\\lambda=0\\end{cases}", label: "Box-Cox transform", note: "x > 0" },
        { tex: "\\hat\\theta=\\arg\\max_\\theta \\;\\ell(\\theta),\\qquad \\ell(\\theta)=\\sum_{i=1}^n \\ln f_\\theta(x_i)", label: "MLE / log-likelihood", note: "grid search for λ" },
        { tex: "\\big\\{\\lambda:\\,2(\\ell(\\hat\\lambda)-\\ell(\\lambda))\\le \\chi^2_{1,0.95}\\big\\}", label: "Likelihood-ratio CI for λ", note: "χ²₁,₀.₉₅ ≈ 3.84" },
      ],
    },
    {
      title: "Inference about the mean",
      items: [
        { tex: "T=\\frac{\\bar X-\\mu_0}{S/\\sqrt n}\\;\\sim\\;t_{\\,n-1}\\quad\\text{under }H_0", label: "One-sample t-statistic", note: "σ unknown" },
        { tex: "\\bar x \\pm t_{\\,n-1,\\,\\alpha/2}\\,\\frac{s}{\\sqrt n}", label: "Confidence interval for μ", note: "reject μ₀ ⟺ μ₀ outside CI" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "Normality & transformation of sugars / dietary fibres",
      source: "Project 1 · Q1–2",
      bullets: [
        "EDA on the full 200-obs sample via <b>histograms, Q-Q plots, scatterplots</b> — report skew/outliers, change nothing in Q1.",
        "Q2 specifically studies <code>sugars</code> and <code>dietary_fibres</code>: if a Q-Q plot bends, apply a transform (log / Box-Cox) and <b>re-check</b> with Shapiro-Wilk.",
        "Carry the transformed variables forward into the rest of the project.",
      ],
    },
    {
      heading: "Robust vs classical location/scale",
      source: "Exercises · Ch1",
      bullets: [
        "Compare <code>mean/sd</code> with <code>median/mad</code>; compute robust z-scores and flag |z<sup>rob</sup>|>3.",
        "Use the <b>adjusted boxplot</b> (<code>robustbase::adjbox</code>) on skewed nutrients instead of the plain boxplot.",
        "Datasets in the exercise pool (e.g. microwave radiation, July temperatures) recur as Q-Q / transformation examples.",
      ],
    },
  ],
};
