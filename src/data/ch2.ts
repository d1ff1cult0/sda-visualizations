import type { ChapterContent } from "@/lib/types";
import MahalanobisViz from "@/components/viz/MahalanobisViz";
import CorrelationSliderViz from "@/components/viz/CorrelationSliderViz";

export const ch2: ChapterContent = {
  slug: "bivariate",
  visuals: [
    {
      title: "Mahalanobis vs Euclidean distance",
      caption:
        "Toggle the metric to see why a circle (Euclidean) mis-classifies points that the covariance-aware Mahalanobis ellipse handles correctly.",
      Component: MahalanobisViz,
    },
    {
      title: "Correlation, the ellipse & regression toward the mean",
      caption:
        "Drag ρ to reshape the bivariate-normal cloud. r is the cosine of the angle between the centred vectors; the regression line is always shallower than the ellipse's major axis.",
      Component: CorrelationSliderViz,
    },
  ],
  flashcards: [
    {
      id: "mahalanobis",
      tag: "Mahalanobis",
      question: "Define the Mahalanobis distance and explain what it accounts for that Euclidean distance does not.",
      criteria: [
        "d(x,x̄,S) = √((x−x̄)ᵀ S⁻¹ (x−x̄)) — distance from the centre <b>weighted by the inverse covariance</b>.",
        "Euclidean (S=I) ignores different variances and correlation; equal-distance points form a <b>circle</b>.",
        "Mahalanobis points of equal distance form an <b>ellipse</b> aligned with the eigenvectors of S, axes ∝ √λⱼ.",
        "<b>Sphering</b> z = S<sup>−1/2</sup>(x−x̄) turns the cloud into a unit sphere; Mahalanobis becomes Euclidean in z-space.",
        "Scale-invariant; the basis for the tolerance ellipse and multivariate outlier detection.",
      ],
      trap:
        "Classical Mahalanobis uses x̄ and S, which are <b>themselves distorted by outliers</b> — an outlier can mask itself (small d). Robust versions (MCD) are needed for reliable outlier detection (Ch3).",
    },
    {
      id: "pearson-spearman",
      tag: "Pearson vs Spearman",
      question: "Compare the Pearson and Spearman correlation coefficients.",
      criteria: [
        "Pearson r = s₁₂/(s₁s₂) ∈ [−1,1]: measures <b>linear</b> association; equals cos θ between the mean-centred vectors.",
        "Invariant under affine transforms (up to sign); r=±1 iff points are exactly collinear.",
        "<b>r=0 does not imply independence</b> — a strong nonlinear (e.g. quadratic) relation can still give r≈0.",
        "Spearman r<sub>S</sub> = Pearson correlation of the <b>ranks</b>: measures <b>monotone</b> association.",
        "r<sub>S</sub> is invariant under any monotone transform and far more <b>robust to outliers</b> (ranks bound influence).",
      ],
    },
    {
      id: "bivnormal",
      tag: "Bivariate normal",
      question: "Describe the bivariate normal distribution and its key properties.",
      criteria: [
        "X ~ N₂(μ,Σ), density ∝ exp(−½(x−μ)ᵀΣ⁻¹(x−μ)); <b>elliptically symmetric</b> — constant on Mahalanobis ellipses.",
        "Marginals and conditionals are all normal; conditional mean is <b>linear</b> in the conditioning variable, conditional variance is <b>constant</b> (and smaller).",
        "Linear combinations stay normal: aᵀX ~ N(aᵀμ, aᵀΣa).",
        "For the normal, <b>uncorrelated ⇒ independent</b> (Σ diagonal ⇒ density factorises). In general this converse is false.",
        "d²(X,μ,Σ) ~ χ²₂, giving the (1−α) tolerance ellipse √χ²₂,₁₋α.",
      ],
      trap:
        "Marginal normality does NOT imply joint normality (counter-example: X₂ = ±X₁ depending on |X₁|). Both marginals normal yet not bivariate normal.",
    },
    {
      id: "covariance",
      tag: "Covariance matrix",
      question: "What is the sample covariance matrix and why is it positive semidefinite?",
      criteria: [
        "S = 1/(n−1) Σ(xᵢ−x̄)(xᵢ−x̄)ᵀ, symmetric 2×2; diagonal = variances, off-diagonal = covariance s₁₂.",
        "xᵀSx = 1/(n−1) Σ(xᵀ(xᵢ−x̄))² ≥ 0 ⇒ <b>PSD</b>.",
        "det(S) ≥ 0; det(S)=0 exactly when the variables are <b>perfectly linearly related</b> (collinear).",
        "Cauchy-Schwarz: s₁₂² ≤ s₁₁s₂₂, hence |r| ≤ 1.",
      ],
    },
    {
      id: "affine-equiv-2",
      tag: "Equivariance",
      question: "How do the sample mean and covariance behave under an affine transform x' = Ax + b?",
      criteria: [
        "Mean is <b>equivariant</b>: x̄' = A x̄ + b.",
        "Covariance: S' = A S Aᵀ (the shift b drops out).",
        "Correlation r is <b>unchanged</b> (up to sign) under coordinate-wise affine scaling — it is location- and scale-invariant.",
        "This is the bivariate special case of the general affine-equivariance property used throughout the course.",
      ],
    },
    {
      id: "tolerance-ellipse",
      tag: "Tolerance ellipse",
      question: "What is a tolerance ellipse and how is it used to flag bivariate outliers?",
      criteria: [
        "{x : d(x,x̄,S) ≤ √χ²₂,₁₋α} — under bivariate normality it contains ~(1−α) of the data (e.g. ~99% at √χ²₂,₀.₉₉ ≈ 3.03).",
        "Its axes point along the eigenvectors of S with half-lengths √χ²·√λⱼ.",
        "Points outside are candidate outliers.",
        "Because x̄ and S are non-robust, the classical ellipse can be inflated/rotated by outliers — compare with the robust (MCD) ellipse.",
      ],
    },
  ],
  rOutputs: [
    {
      id: "cor",
      title: "cor() — Pearson vs Spearman with an outlier",
      context: "Two nutrients with one influential point (paper-quality style example): see how the methods diverge.",
      code: `cor(x, y, method = "pearson")
cor(x, y, method = "spearman")`,
      output: `# with the outlier placed off-trend
pearson  = 0.554
spearman = 0.646
# same data, outlier removed
pearson  = 0.776
spearman = 0.773`,
      hotspots: [
        { token: "pearson  = 0.554", title: "Pearson, contaminated", explain: "A single off-trend outlier drags the linear correlation down from 0.78 to 0.55 — 0% breakdown.", tone: "bad" },
        { token: "spearman = 0.646", title: "Spearman, contaminated", explain: "Rank-based, so the outlier moves it far less (0.77 → 0.65). More resistant.", tone: "good" },
        { token: "pearson  = 0.776", title: "Pearson, clean", explain: "On the clean data the strong linear relation gives 0.78.", tone: "accent" },
        { token: "spearman = 0.773", title: "Spearman, clean", explain: "Nearly identical to Pearson when the relation is clean and roughly linear.", tone: "accent" },
      ],
      takeaway: "When Pearson ≪ Spearman (or either jumps after removing a point), suspect an influential outlier — report both.",
    },
    {
      id: "ellipse",
      title: "Tolerance ellipse — classical Mahalanobis cutoff",
      context: "99% tolerance ellipse via the classical mean and covariance (Project 1, Q3).",
      code: `library(rrcov)
cov.cl <- CovClassic(cbind(carb, fat))
plot(cov.cl, which = "tolEllipsePlot")
# squared Mahalanobis distances vs chi-square cutoff
qchisq(0.99, df = 2)`,
      output: `[1] 9.21        # chi-square_2, 0.99  → cutoff sqrt = 3.03
# obs 25, 41 exceed the cutoff (flagged outside ellipse)`,
      hotspots: [
        { token: "9.21", title: "χ²₂,₀.₉₉ cutoff", explain: "Squared Mahalanobis distances above 9.21 (√ = 3.03) fall outside the 99% tolerance ellipse.", tone: "violet" },
        { token: "df = 2", title: "Degrees of freedom", explain: "p = 2 variables ⇒ d² ~ χ²₂ under bivariate normality.", tone: "accent" },
        { token: "obs 25, 41", title: "Flagged points", explain: "Outside the classical ellipse — but classical x̄/S may already be distorted; confirm with the MCD ellipse.", tone: "warn" },
      ],
      takeaway: "The classical ellipse uses non-robust x̄ and S; always overlay the MCD ellipse before trusting the flags.",
    },
    {
      id: "p2-cor",
      title: "Project 2 — correlation structure of the nutrients",
      context: "Pearson correlations among the standardised Sweets nutrients (drives the variable clustering in Project 2, Q1.5).",
      source: "Project 2 · Q1.5",
      code: `round(cor(X.scaled), 2)[ , c("energy_kcal","carbohydrates_available")]`,
      output: `                        energy_kcal  carbohydrates_available
water                        -0.92                    -0.81
energy_kcal                   1.00                     0.18
fat_total                     0.78                    -0.46
fatty_acids_saturated         0.51                    -0.30
sugars                        0.22                     0.34
Na                            0.05                    -0.02`,
      hotspots: [
        { token: "-0.92", title: "water ↔ energy", explain: "Very strong negative correlation: per 100 g, more water means less energy-dense dry matter. Drives water to the opposite end of the variable dendrogram.", tone: "bad" },
        { token: "-0.81", title: "water ↔ carbohydrates", explain: "Also strongly negative — part of the water + carbs + fat ≈ 100 g composition constraint (the source of later multicollinearity).", tone: "bad" },
        { token: "0.78", title: "fat ↔ energy", explain: "Strong positive: fat is the most energy-dense nutrient, so fat_total tracks energy closely.", tone: "good" },
        { token: "0.05", title: "Na ↔ energy ≈ 0", explain: "Sodium is essentially uncorrelated with energy — it clusters apart from every other nutrient.", tone: "warn" },
      ],
      interpretation: [
        "Energy is driven <b>up</b> by fat/saturated fat and <b>down</b> by water — the classic energy-density story.",
        "water and carbohydrates are strongly <b>negatively</b> correlated with the energy block; turned into a dissimilarity <span class='font-mono'>d=(1−r)/2</span> this places water far from energy in the variable clustering.",
        "Na is near-zero with everything ⇒ it sits on its own, weakly connected branch.",
        "These strong correlations foreshadow the <b>multicollinearity</b> that wrecks the full regression in Project 2 (Ch7).",
      ],
      takeaway: "Strong ± correlations here are exactly what PCA compresses and what later inflates regression VIFs.",
    },
  ],
  formulas: [
    {
      title: "Covariance, correlation & distance",
      items: [
        { tex: "\\mathbf{S}=\\frac{1}{n-1}\\sum_{i=1}^n (\\mathbf{x}_i-\\bar{\\mathbf{x}})(\\mathbf{x}_i-\\bar{\\mathbf{x}})^{\\top}", label: "Sample covariance matrix", note: "symmetric, PSD" },
        { tex: "r=\\frac{s_{12}}{s_1 s_2}=\\cos\\theta,\\qquad -1\\le r\\le 1", label: "Pearson correlation", note: "cosine of centred vectors" },
        { tex: "r_S=\\operatorname{cor}\\big(\\operatorname{rank}(\\mathbf{x}_1),\\operatorname{rank}(\\mathbf{x}_2)\\big)", label: "Spearman correlation", note: "monotone, outlier-robust" },
        { tex: "d(\\mathbf{x},\\bar{\\mathbf{x}},\\mathbf{S})=\\sqrt{(\\mathbf{x}-\\bar{\\mathbf{x}})^{\\top}\\mathbf{S}^{-1}(\\mathbf{x}-\\bar{\\mathbf{x}})}", label: "Mahalanobis distance", note: "scale & correlation aware" },
      ],
    },
    {
      title: "Bivariate normal",
      items: [
        { tex: "f(\\mathbf{x})=\\frac{1}{2\\pi|\\boldsymbol\\Sigma|^{1/2}}\\exp\\!\\Big(-\\tfrac12(\\mathbf{x}-\\boldsymbol\\mu)^{\\top}\\boldsymbol\\Sigma^{-1}(\\mathbf{x}-\\boldsymbol\\mu)\\Big)", label: "Density", note: "elliptically symmetric" },
        { tex: "X_1\\mid x_2 \\sim N\\!\\Big(\\mu_1+\\tfrac{\\sigma_{12}}{\\sigma_{22}}(x_2-\\mu_2),\\;\\sigma_{11}-\\tfrac{\\sigma_{12}^2}{\\sigma_{22}}\\Big)", label: "Conditional distribution", note: "linear mean, constant var" },
        { tex: "d^2(\\mathbf{X},\\boldsymbol\\mu,\\boldsymbol\\Sigma)\\sim\\chi^2_2", label: "Squared distance", note: "→ tolerance ellipse √χ²₂,₁₋α" },
      ],
    },
    {
      title: "Affine behaviour",
      items: [
        { tex: "\\mathbf{x}'=\\mathbf{A}\\mathbf{x}+\\mathbf{b}\\;\\Rightarrow\\; \\bar{\\mathbf{x}}'=\\mathbf{A}\\bar{\\mathbf{x}}+\\mathbf{b},\\;\\; \\mathbf{S}'=\\mathbf{A}\\mathbf{S}\\mathbf{A}^{\\top}", label: "Mean & covariance equivariance", note: "r invariant up to sign" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "Tolerance ellipses: classical vs MCD",
      source: "Project 1 · Q3",
      bullets: [
        "Scatter <code>carbohydrates_available</code> vs <code>fat_total</code>; add the <b>99% classical</b> tolerance ellipse (mean + covariance).",
        "Overlay <b>MCD ellipses at 50% and 25% breakdown</b> with distinct colours + legend.",
        "Compare <b>robust distances vs classical Mahalanobis distances</b> — discuss masking (outliers with small classical d).",
      ],
    },
    {
      heading: "Correlation & dependence",
      source: "Exercises · Ch2",
      bullets: [
        "Report Pearson and Spearman; explain divergence via outliers / nonlinearity.",
        "Use <code>scatterplot()</code> / <code>scatter.hist()</code> to show marginals alongside the joint cloud.",
        "Remember r=0 ≠ independence; only under joint normality does uncorrelated ⇒ independent.",
      ],
    },
  ],
};
