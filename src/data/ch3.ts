import type { ChapterContent } from "@/lib/types";
import McdEllipseViz from "@/components/viz/McdEllipseViz";
import DistanceDistanceViz from "@/components/viz/DistanceDistanceViz";

export const ch3: ChapterContent = {
  slug: "multivariate",
  visuals: [
    {
      title: "Classical vs MCD tolerance ellipse",
      caption:
        "Add a contamination cluster and watch the classical ellipse inflate and rotate toward it, while the robust MCD ellipse stays on the clean majority.",
      Component: McdEllipseViz,
    },
    {
      title: "Distance-distance plot & masking",
      caption:
        "Classical Mahalanobis distance vs robust MCD distance. Compare your clean Project 1 result (points on the diagonal) with a masking scenario where outliers hide left of the cutoff.",
      Component: DistanceDistanceViz,
    },
  ],
  flashcards: [
    {
      id: "affine-equivariance",
      tag: "Affine equivariance",
      question:
        "What does it mean that a multivariate method for location and covariance is affine equivariant, and why is it interesting for real data?",
      criteria: [
        "Under x → Ax + b (A non-singular): location T(XAᵀ+1bᵀ) = A·T(X) + b and scatter C → A·C·Aᵀ.",
        "So the estimator <b>transforms consistently</b> with the data — results don't depend on units, rotation, or linear recombination of variables.",
        "Robust distances are then <b>affine invariant</b>: the analysis is the same whether you measure in cm or inches, or rotate the axes.",
        "Crucial for real data because variable scales are arbitrary; an affine-<i>equivariant</i> method (x̄, S, and <b>MCD</b>) gives unit-free conclusions.",
        "Special cases: location/scale/orthogonal equivariance (A = I, diagonal, orthogonal).",
      ],
      trap:
        "The coordinate-wise median is location-equivariant but NOT affine equivariant (it depends on the axes). MCD <i>is</i> affine equivariant — that's a key selling point over coordinate-wise robust estimates.",
    },
    {
      id: "mcd",
      tag: "MCD",
      question: "Define the MCD estimator (raw and reweighted) and how it is computed.",
      criteria: [
        "<b>Raw MCD</b>: find the h-subset (⌊(n+p+1)/2⌋ ≤ h ≤ n) whose covariance has the <b>smallest determinant</b>; μ̂₀ = its mean, Σ̂₀ = c₀·its covariance (consistency factor).",
        "<b>Reweighting</b>: compute robust distances RD<sub>i</sub>; weight w<sub>i</sub>=1 if RD<sub>i</sub>² ≤ χ²<sub>p,0.975</sub>, else 0; recompute mean/cov on the kept points (more efficient).",
        "Flag outliers when RD<sub>i</sub>² > χ²<sub>p,0.975</sub>.",
        "<b>Affine equivariant</b>; breakdown ≈ (1−α)·100% (up to 50% at h≈n/2; default <code>robustbase</code> α=0.5, or 0.75 for 25%).",
        "Computed by <b>FastMCD</b>: many random (p+1)-subsets, two C-steps each, keep best 10, iterate to convergence, pick smallest determinant.",
      ],
      avoid: "deriving the consistency factors c₀, c₁.",
    },
    {
      id: "multicollinearity-detect",
      tag: "Condition index",
      question: "How do you detect multicollinearity among several variables (beyond pairwise correlation)?",
      criteria: [
        "Intercorrelation: a near-zero linear combination c₁x₁+…+cₚxₚ ≈ const; makes det(S)≈0, smallest eigenvalue of R ≈ 0.",
        "<b>Pairwise correlations can all be modest</b> yet multicollinearity exists — inspect the eigenvalues of the correlation matrix R.",
        "Condition indices κⱼ = √(λ₁/λⱼ); condition number κ<sub>p</sub> = √(λ₁/λ<sub>p</sub>).",
        "10–30 ⇒ moderate; <b>>30 ⇒ strong</b> multicollinearity.",
        "VIF (Ch7) is the regression-side diagnostic.",
      ],
    },
    {
      id: "hotelling",
      tag: "Hotelling T²",
      question: "State Hotelling's T² test for a multivariate mean and its distribution.",
      criteria: [
        "Tests H₀: μ = μ₀ for X ~ N<sub>p</sub>(μ,Σ); T² = n(x̄−μ₀)ᵀ S⁻¹ (x̄−μ₀) — the squared Mahalanobis distance of x̄ from μ₀.",
        "Under H₀: (n−p)/((n−1)p) · T² ~ F<sub>p, n−p</sub>.",
        "For p=1 it reduces to the squared one-sample t-statistic.",
        "<b>Affine invariant</b>. For large n (CLT), T² ≈ χ²<sub>p</sub> when normality is relaxed (needs n/p > 5).",
        "Inverting the test gives the confidence <b>ellipsoid</b> for μ.",
      ],
    },
    {
      id: "mv-normality",
      tag: "MV normality",
      question: "How do you assess multivariate normality (three checks)?",
      criteria: [
        "(1) <b>Univariate marginals</b>: each Xⱼ should be normal — normal Q-Q + Shapiro-Wilk per variable.",
        "(2) <b>Bivariate marginals</b>: all pairwise scatterplots should show <b>elliptical</b> contours.",
        "(3) <b>Radial</b>: squared Mahalanobis distances MD² should follow χ²<sub>p</sub> — a χ² Q-Q plot of sorted MD² vs χ²<sub>p</sub> quantiles should be straight (needs n/p ≥ 5).",
        "All three are <b>necessary but not jointly sufficient</b>; a Box-Cox per variable can fix non-normality.",
      ],
    },
    {
      id: "bonferroni",
      tag: "Bonferroni",
      question: "Why can simultaneous confidence intervals contradict marginal ones, and what does Bonferroni fix?",
      criteria: [
        "Marginal CIs x̄ⱼ ± t·√(sⱼⱼ/n) form a <b>rectangle</b>; the Hotelling region is an <b>ellipse</b> — they can disagree (point inside rectangle, outside ellipse).",
        "Running p separate tests at α inflates the familywise error: 1−(1−α)<sup>p</sup> (e.g. 0.40 for p=10, α=0.05).",
        "<b>Bonferroni</b>: test each component at α/p; SCIs x̄ⱼ ± t<sub>n−1,α/(2p)</sub>·√(sⱼⱼ/n) have overall level ≥ 1−α.",
        "Wider intervals — trades power (more type II error) for familywise control.",
      ],
    },
  ],
  rOutputs: [
    {
      id: "cov-mcd",
      title: "CovMcd() — robust location & scatter",
      context: "robustbase / rrcov MCD fit; compare robust distances with classical Mahalanobis (distance-distance plot).",
      code: `library(rrcov)
fit <- CovMcd(X, alpha = 0.5)     # 50% breakdown
getCenter(fit); getDistance(fit)
qchisq(0.975, df = ncol(X))`,
      output: `Robust Estimate of Location:
  carb     fat      Na
 41.20   18.65    8.10
[1] 11.14            # chi-square cutoff (p=3, 0.975)
# 7 obs have RD^2 > cutoff but small classical MD^2  → masked`,
      hotspots: [
        { token: "alpha = 0.5", title: "Breakdown control", explain: "h ≈ n/2 ⇒ up to 50% contamination tolerated. Use 0.75 for 25% breakdown / more efficiency when contamination is light.", tone: "violet" },
        { token: "Robust Estimate of Location", title: "MCD centre", explain: "Mean of the h-subset with smallest covariance determinant — not pulled by outliers, unlike x̄.", tone: "good" },
        { token: "11.14", title: "χ²₃,₀.₉₇₅ cutoff", explain: "RD² above this flags an outlier. p=3 variables ⇒ χ²₃.", tone: "accent" },
        { token: "masked", title: "Masking exposed", explain: "Points with large robust RD² but small classical MD²: classical x̄/S were distorted so these outliers hid themselves. The distance-distance plot reveals them.", tone: "bad" },
      ],
      takeaway: "Robust distances flag 7 outliers the classical Mahalanobis distance misses → classical estimates were masked.",
    },
    {
      id: "hotelling-out",
      title: "Hotelling T² — one-sample mean test",
      context: "Testing whether the mean vector equals a hypothesised μ₀ (Virginica-iris style).",
      code: `library(ICSNP)
HotellingsT2(X, mu = mu0)`,
      output: `T.2 = 28.67, df1 = 2, df2 = 48, p-value = 6.4e-09`,
      hotspots: [
        { token: "T.2 = 28.67", title: "Scaled T² statistic", explain: "The F-scaled Hotelling statistic = squared Mahalanobis distance of x̄ from μ₀, times n and the scaling factor.", tone: "accent" },
        { token: "df1 = 2", title: "Numerator df = p", explain: "p = 2 variables tested jointly.", tone: "accent" },
        { token: "df2 = 48", title: "Denominator df = n−p", explain: "n−p = 50−2. Under H₀ the statistic ~ F(p, n−p).", tone: "accent" },
        { token: "p-value = 6.4e-09", title: "p-value", explain: "≪ 0.05 ⇒ reject H₀; μ₀ lies outside the confidence ellipsoid. A different μ₀ inside the ellipse would not be rejected.", tone: "bad" },
      ],
      takeaway: "Tiny p ⇒ the hypothesised mean vector is rejected; geometrically μ₀ sits outside the Hotelling confidence ellipse.",
    },
    {
      id: "p1-mcd",
      title: "Project 1 — classical vs MCD on carbs × fat",
      context: "Your Project 1 Q3: 99% tolerance ellipses (classical + MCD 50%/25%) and a distance-distance plot.",
      source: "Project 1 · Q3",
      code: `mcd50 <- covMcd(cbind(carbohydrates_available, fat_total), alpha = 0.50)
md <- sqrt(mahalanobis(d, colMeans(d), cov(d)))
rd <- sqrt(mcd50$mah)
sqrt(qchisq(0.99, df = 2))   # cutoff`,
      output: `[1] 3.035        # 99% cutoff (chi-square, df = 2)
# distance-distance plot: points lie close to the diagonal
# only 1 point in the upper-left quadrant  ->  no masking
# classical & MCD ellipses nearly coincide`,
      hotspots: [
        { token: "3.035", title: "Cutoff √χ²₂,₀.₉₉", explain: "Both classical MD and robust RD above 3.035 are flagged. Equals √qchisq(0.99, 2).", tone: "accent" },
        { token: "alpha = 0.50", title: "50% breakdown MCD", explain: "h ≈ n/2 subset with smallest covariance determinant — maximally robust. alpha=0.75 gives 25% breakdown.", tone: "violet" },
        { token: "no masking", title: "No masking", explain: "Robust and classical distances agree (points on the diagonal), so no outlier is hiding behind the classical estimates.", tone: "good" },
        { token: "nearly coincide", title: "Ellipses agree", explain: "Because there is little contamination, x̄/S are barely distorted ⇒ classical estimators are adequate here.", tone: "good" },
      ],
      interpretation: [
        "The classical and both MCD ellipses are <b>almost identical</b>, only slightly wider on the low-carb/high-fat side — a couple of mild points (e.g. carbs≈38, fat≈51).",
        "On the distance-distance plot the points sit on the <b>diagonal</b>; only one point is upper-left, so there is <b>no masking</b>.",
        "A few extreme points have slightly higher robust than classical distance (above the diagonal) — expected, since x̄/S still react a little to them.",
        "Conclusion: for this bivariate relationship the <b>classical estimators are good enough</b>; robustness would only matter with heavier contamination.",
      ],
      takeaway: "Diagonal distance-distance plot + coincident ellipses ⇒ no influential outliers; classical analysis is trustworthy here.",
    },
  ],
  formulas: [
    {
      title: "Location, scatter & multicollinearity",
      items: [
        { tex: "\\mathbf{S}=\\frac{1}{n-1}\\mathbf{X}_c^{\\top}\\mathbf{X}_c,\\qquad |\\mathbf{S}|=\\prod_{j=1}^p \\lambda_j", label: "Covariance & generalized variance", note: "tr(S)=Σλⱼ = total variance" },
        { tex: "\\kappa_j=\\sqrt{\\lambda_1/\\lambda_j},\\qquad \\kappa_p=\\sqrt{\\lambda_1/\\lambda_p}", label: "Condition indices / number", note: ">30 ⇒ strong multicollinearity" },
        { tex: "\\mathbf{z}_i=\\mathbf{S}^{-1/2}(\\mathbf{x}_i-\\bar{\\mathbf{x}})\\;\\Rightarrow\\;\\bar{\\mathbf{z}}=\\mathbf{0},\\;\\mathbf{S_z}=\\mathbf{I}", label: "Sphering", note: "Mahalanobis → Euclidean" },
      ],
    },
    {
      title: "MCD & robust distances",
      items: [
        { tex: "(\\hat{\\boldsymbol\\mu}_0,\\hat{\\boldsymbol\\Sigma}_0):\\;\\; \\min_{|H|=h}\\,\\det\\big(\\operatorname{cov}(H)\\big),\\quad h\\approx \\tfrac{n}{2}", label: "Raw MCD", note: "smallest-determinant h-subset" },
        { tex: "\\mathrm{RD}_i=\\sqrt{(\\mathbf{x}_i-\\hat{\\boldsymbol\\mu})^{\\top}\\hat{\\boldsymbol\\Sigma}^{-1}(\\mathbf{x}_i-\\hat{\\boldsymbol\\mu})}>\\sqrt{\\chi^2_{p,0.975}}", label: "Robust distance flag", note: "reweighting cutoff" },
      ],
    },
    {
      title: "Normality & inference",
      items: [
        { tex: "\\mathrm{MD}^2(\\mathbf{x}_i)=(\\mathbf{x}_i-\\bar{\\mathbf{x}})^{\\top}\\mathbf{S}^{-1}(\\mathbf{x}_i-\\bar{\\mathbf{x}})\\sim\\chi^2_p", label: "Radial check", note: "χ² Q-Q plot for MV normality" },
        { tex: "T^2=n(\\bar{\\mathbf{x}}-\\boldsymbol\\mu_0)^{\\top}\\mathbf{S}^{-1}(\\bar{\\mathbf{x}}-\\boldsymbol\\mu_0),\\quad \\tfrac{n-p}{(n-1)p}T^2\\sim F_{p,\\,n-p}", label: "Hotelling's T²", note: "affine invariant" },
        { tex: "\\bar x_j \\pm t_{\\,n-1,\\,\\alpha/(2p)}\\sqrt{s_{jj}/n}", label: "Bonferroni SCIs", note: "overall level ≥ 1−α" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "MCD tolerance ellipses & masking",
      source: "Project 1 · Q3",
      bullets: [
        "Fit <code>CovMcd</code> at 50% and 25% breakdown; overlay both tolerance ellipses on the classical one.",
        "Discuss which observations the <b>robust distance</b> flags that the classical <b>Mahalanobis distance</b> hides (masking).",
        "Tie back to affine equivariance: the same outliers are flagged regardless of variable scaling.",
      ],
    },
    {
      heading: "Multicollinearity & normality checks",
      source: "Exercises · Ch3",
      bullets: [
        "Condition number of R (>30 ⇒ strong) before regression modelling.",
        "χ² Q-Q plot of squared Mahalanobis distances to check joint normality.",
        "<code>corrplot</code> with ellipse/colour glyphs to read the correlation structure quickly.",
      ],
    },
  ],
};
