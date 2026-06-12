import type { ChapterContent } from "@/lib/types";
import PcaOutlierMap from "@/components/viz/PcaOutlierMap";
import ScreeCumulativeViz from "@/components/viz/ScreeCumulativeViz";

export const ch4: ChapterContent = {
  slug: "pca",
  visuals: [
    {
      title: "The PCA outlier map (OD vs SD)",
      caption:
        "Score distance on the x-axis, orthogonal distance on the y-axis. The cutoffs split observations into regular, good-leverage, orthogonal and bad-leverage points. Hover any point.",
      Component: PcaOutlierMap,
    },
    {
      title: "Scree plot & cumulative variance",
      caption:
        "Click a component to choose k. Calibrated to your Project 1 result: the elbow at PC3 and ≈79% cumulative variance with three components.",
      Component: ScreeCumulativeViz,
    },
  ],
  flashcards: [
    {
      id: "pca-outlier-map",
      tag: "Outlier map",
      question: "Explain how the outlier map in PCA is constructed and what you can derive from it.",
      criteria: [
        "Two distances per observation: <b>score distance</b> SD<sub>i</sub> = √(Σ tᵢⱼ²/λⱼ) — Mahalanobis distance of the scores <i>within</i> the k-dim subspace; and <b>orthogonal distance</b> OD<sub>i</sub> = ‖xᵢ − x̂ᵢ‖ — reconstruction error <i>to</i> the subspace.",
        "Plot OD (y) vs SD (x) with cutoffs: SD cutoff = √χ²<sub>k,0.975</sub>; OD cutoff from OD<sup>2/3</sup> ≈ normal (e.g. (μ̂ + z·σ̂)<sup>3/2</sup>, estimated robustly).",
        "Four regions: <b>regular</b> (both small); <b>good leverage</b> (large SD, small OD — on the subspace, far from centre); <b>orthogonal outlier</b> (small SD, large OD — off the subspace); <b>bad leverage</b> (both large).",
        "You derive which observations the PCA model fits well and which distort it; bad-leverage points tilt classical loadings the most.",
        "Best built on a <b>robust</b> PCA so the subspace itself isn't already pulled toward outliers.",
      ],
      trap:
        "Classical PCA <i>masks</i> outliers: the loadings are attracted to the outliers, which shrinks their apparent OD. Use ROBPCA (PcaHubert / MCD) so the map is trustworthy.",
    },
    {
      id: "pca-construct",
      tag: "Construction",
      question: "How are principal components constructed and what do loadings, scores and eigenvalues mean?",
      criteria: [
        "Spectral decomposition of S = VLVᵀ; loading vectors vⱼ (eigenvectors), eigenvalues ℓⱼ = variance of PC j.",
        "PC1 = direction a maximising var(Xa) s.t. ‖a‖=1 → a = v₁, var = ℓ₁; PC2 maximises variance subject to ‖a‖=1 and zero correlation with PC1, etc.",
        "Score of obs i on PC k: t<sub>ik</sub> = vₖᵀ(xᵢ − x̄). Reconstruction x̂ᵢ(k) = V<sub>p,k</sub>tᵢ + x̄.",
        "Correlation of variable j with PC h: v<sub>jh</sub>√ℓ<sub>h</sub>/√s<sub>jj</sub>.",
        "Unsupervised, no distributional assumption; useful when p large or multicollinearity present.",
      ],
    },
    {
      id: "pca-scaling",
      tag: "Scaling",
      question: "Why and when should you standardise variables before PCA?",
      criteria: [
        "PCA is <b>orthogonal</b> equivariant but <b>not scale</b> (affine) equivariant — variables with large variance dominate the first PCs.",
        "If variables are in <b>different units</b> or vary by orders of magnitude, run PCA on the <b>correlation matrix R</b> (i.e. scale each variable to unit variance).",
        "Centering is irrelevant (eigenvectors are location-invariant); scaling changes the result and the interpretation (loadings refer to standardised variables).",
        "With robust PCA, scale by the <b>MAD</b> rather than the SD so the scaling itself isn't distorted by outliers.",
      ],
      trap:
        "Don't standardise blindly — if all variables share the same meaningful unit, scaling can throw away real variance differences. Justify the choice (e.g. TopGear: scale; spectra: don't).",
    },
    {
      id: "pca-numbercomp",
      tag: "Scree plot",
      question: "How do you choose the number of principal components?",
      criteria: [
        "Proportion of variance explained by PC j = ℓⱼ / Σℓ.",
        "<b>Scree plot</b>: plot ℓⱼ vs j, look for the <b>elbow</b> where eigenvalues level off.",
        "<b>Cumulative variance</b>: smallest k with Σ₁..k ℓ / Σ ℓ ≥ 0.80 (or 0.90).",
        "Balance compression vs information retained.",
      ],
    },
    {
      id: "robpca",
      tag: "Robust PCA",
      question: "Why is robust PCA needed and how does ROBPCA work at a high level?",
      criteria: [
        "Classical PCA loadings are <b>attracted to outliers</b> (the octane-spectra example), masking them.",
        "If n > 2p with small p: use MCD centre/scatter (PcaCov). For large p: maximise a robust spread (MAD) of projected scores (PcaGrid), or <b>ROBPCA / PcaHubert</b>.",
        "ROBPCA first finds a robust k-dim subspace, then applies MCD inside it.",
        "Robust loadings resemble classical ones on cleaned data; scores of regular points centre at zero.",
        "Robust loadings are <b>not nested</b> (k=2 ≠ first two of k=10) because the subspace isn't built sequentially.",
      ],
    },
    {
      id: "pca-svd",
      tag: "SVD",
      question: "How are PCA loadings and scores obtained from the SVD, and when is the kernel trick used?",
      criteria: [
        "Compact SVD of the centred data: Xc = UΔVᵀ; columns of V are the loadings, eigenvalues λⱼ = δⱼ²/(n−1).",
        "Scores T = XcV = UΔ.",
        "When p ≫ n (high-dimensional), the <b>kernel trick</b> computes the eigendecomposition of the smaller n×n kernel Xc Xcᵀ instead of the p×p covariance.",
        "Truncated SVD gives the first k components in O(knp) — fundamental for dimension reduction & low-rank approximation (Eckart-Young).",
      ],
    },
  ],
  rOutputs: [
    {
      id: "princomp",
      title: "PcaClassic() — loadings, eigenvalues, variance explained",
      context: "Classical PCA on the standardised training nutrients (Project 1, Q4).",
      code: `library(rrcov)
pca <- PcaClassic(scale(Xtrain), k = 4)
summary(pca); getLoadings(pca)[, 1:2]`,
      output: `Importance of components:
                          PC1    PC2    PC3    PC4
Standard deviation      1.703  1.121  0.640  0.412
Proportion of Variance  0.725  0.314  0.102  0.042
Cumulative Proportion   0.725  0.939  ...    ...
                  PC1     PC2
sugars          0.741  -0.165
fat_total       0.628  -0.169
dietary_fibres  0.124   0.619`,
      hotspots: [
        { token: "Standard deviation", title: "√eigenvalue", explain: "SD of each PC = √ℓⱼ. Squared gives the eigenvalue (variance along that direction).", tone: "accent" },
        { token: "Proportion of Variance", title: "Variance explained", explain: "ℓⱼ / Σℓ. PC1 captures 72.5% of the (standardised) variance here.", tone: "good" },
        { token: "Cumulative Proportion", title: "Cumulative variance", explain: "Pick the smallest k reaching ≥ 0.80 (here k=2 → 0.94). Pairs with the scree-plot elbow.", tone: "good" },
        { token: "0.741", title: "Loading (sugars on PC1)", explain: "Coefficient of sugars in PC1. Large positive ⇒ PC1 is an overall 'energy-dense' size axis.", tone: "violet" },
        { token: "0.619", title: "Loading (fibres on PC2)", explain: "PC2 is driven by dietary_fibres — a contrast axis separating high-fibre snacks.", tone: "violet" },
      ],
      takeaway: "Two PCs explain 94% of variance; PC1 = overall energy/fat/sugar size, PC2 = fibre contrast.",
    },
    {
      id: "robpca-out",
      title: "PcaHubert() — robust PCA flags leverage points",
      context: "ROBPCA on the training set, outlier map drawn for training + validation (Project 1, Q5).",
      code: `rob <- PcaHubert(Xtrain, k = 2, mcd = TRUE)
plot(rob)                       # OD vs SD outlier map
which(rob@flag == FALSE)        # flagged observations`,
      output: `Score distance cutoff (SD):  2.72   # sqrt(chisq_2, 0.975)
Orthogonal distance cutoff:  1.94
flagged: 12 16 23  (large OD)  ·  41 (large SD only)`,
      hotspots: [
        { token: "Score distance cutoff (SD):  2.72", title: "SD cutoff", explain: "√χ²₂,₀.₉₇₅. Scores beyond this are far from the centre within the 2-D subspace (high leverage).", tone: "accent" },
        { token: "Orthogonal distance cutoff:  1.94", title: "OD cutoff", explain: "From OD^{2/3} ≈ normal (robustly estimated μ̂,σ̂). Points beyond it lie off the PCA subspace.", tone: "accent" },
        { token: "large OD", title: "Orthogonal outliers", explain: "12, 16, 23 reconstruct poorly — they don't lie on the 2-D plane the PCs span.", tone: "warn" },
        { token: "large SD only", title: "Good leverage point", explain: "41 lies on the subspace but far from centre: large SD, small OD. Stabilises (but could distort) loadings.", tone: "good" },
      ],
      takeaway: "Robust PCA separates orthogonal outliers (bad OD) from good-leverage points (bad SD) that classical PCA would mask.",
    },
    {
      id: "p1-pca",
      title: "Project 1 — variance explained & PC meaning",
      context: "Your standardised PCA (prcomp, scale=TRUE) on the 8 nutrients, training set.",
      source: "Project 1 · Q4",
      code: `pca <- prcomp(mytrainingdata, center = TRUE, scale. = TRUE)
cumsum(pca$sdev^2 / sum(pca$sdev^2))   # cumulative variance
cor(mytrainingdata, pca$x)[ , 1:3]     # variable–PC correlations`,
      output: `Cumulative variance:  PC1 0.42   PC2 0.64   PC3 0.79   PC4 0.90
Variable–PC correlations (sign & strength):
                         PC1     PC2     PC3
energy_kcal             +0.91   ·       ·
fat_total               +0.86   ·       ·
carbohydrates_available -0.74   +0.55   ·
water                    ·      -0.71    ·
sugars                   ·      -0.52   -0.61
Na                       ·      +0.58   +0.50
dietary_fibres           ·       ·      +0.57`,
      hotspots: [
        { token: "PC3 0.79", title: "3 PCs → 79%", explain: "Just under the 80% guideline. The scree elbow is at PC3, so k=3 is the justified choice (k=4 reaches 90%).", tone: "good" },
        { token: "+0.91", title: "PC1 = energy/fat size axis", explain: "PC1 correlates strongly positive with energy & fat, negative with carbs ⇒ a 'fat vs carbs' energy-density axis.", tone: "accent" },
        { token: "-0.74", title: "carbs load negative on PC1", explain: "Confirms the fat↔carb trade-off: products high on PC1 are fat-heavy, low on PC1 are carb-heavy.", tone: "violet" },
        { token: "-0.71", title: "PC2 = water/sugar contrast", explain: "PC2 separates high Na & carbs (+) from high water, sugars, fibres (−).", tone: "violet" },
        { token: "+0.57", title: "PC3 = fibre vs sugar", explain: "PC3 sets Na & dietary_fibres (+) against sugars (−) — a salty/fibrous vs sugary axis.", tone: "cyan" },
      ],
      interpretation: [
        "<b>Standardise</b>: energy_kcal (~400–500) would otherwise dominate Na (~0.04); scaling ⇒ PCA on the correlation matrix.",
        "Keep <b>k=3</b>: scree elbow at PC3 and 79% cumulative variance (close to the 80% rule); 4 PCs would give 90%.",
        "<b>PC1</b> = fat/energy vs carbohydrates (size & energy density); <b>PC2</b> = Na/carbs vs water/sugar/fibre; <b>PC3</b> = fibre/Na vs sugar.",
        "Three interpretable axes summarise the main nutritional variation — the biplots place individual snacks (e.g. obs 34, 85) at the extremes.",
      ],
      takeaway: "Cumulative variance + a clear scree elbow justify k=3; variable–PC correlations name each axis.",
    },
  ],
  formulas: [
    {
      title: "Construction",
      items: [
        { tex: "\\mathbf{S}=\\mathbf{V}\\mathbf{L}\\mathbf{V}^{\\top},\\qquad \\ell_1\\ge\\ell_2\\ge\\cdots\\ge\\ell_r>0", label: "Spectral decomposition", note: "vⱼ = loadings, ℓⱼ = variance" },
        { tex: "t_{ik}=\\mathbf{v}_k^{\\top}(\\mathbf{x}_i-\\bar{\\mathbf{x}})", label: "Score of obs i on PC k", note: "T = XᶜV" },
        { tex: "\\operatorname{cor}(\\mathbf{x}_j,Y_h)=\\frac{v_{jh}\\sqrt{\\ell_h}}{\\sqrt{s_{jj}}}", label: "Variable–PC correlation", note: "names each axis" },
        { tex: "\\text{PVE}_j=\\frac{\\ell_j}{\\sum_{k}\\ell_k},\\qquad \\sum_{j\\le k}\\text{PVE}_j\\ge 0.80", label: "Variance explained", note: "scree elbow / cumulative" },
      ],
    },
    {
      title: "Outlier map distances",
      items: [
        { tex: "\\mathrm{SD}_i=\\sqrt{\\sum_{j=1}^k \\frac{t_{ij}^2}{\\ell_j}}\\;>\\;\\sqrt{\\chi^2_{k,0.975}}", label: "Score distance", note: "Mahalanobis within subspace" },
        { tex: "\\mathrm{OD}_i=\\lVert \\mathbf{x}_i-\\hat{\\mathbf{x}}_i\\rVert,\\qquad \\hat{\\mathbf{x}}_i=\\mathbf{V}_{p,k}\\mathbf{t}_i+\\bar{\\mathbf{x}}", label: "Orthogonal distance", note: "OD^{2/3} ≈ normal cutoff" },
      ],
    },
    {
      title: "SVD",
      items: [
        { tex: "\\mathbf{X}_c=\\mathbf{U}\\boldsymbol\\Delta\\mathbf{V}^{\\top},\\qquad \\lambda_j=\\frac{\\delta_j^2}{n-1}", label: "Compact SVD", note: "kernel trick when p ≫ n" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "Classical PCA on the training data",
      source: "Project 1 · Q4",
      bullets: [
        "Decide standardisation with evidence (compare variable variances / units) — nutrients differ in scale ⇒ usually scale.",
        "Choose #components via <b>scree elbow + cumulative ≥ 80%</b>.",
        "Show <b>variable–PC correlations</b> and interpret PC1/PC2; draw <b>biplots</b> of the first three scores & loadings.",
      ],
    },
    {
      heading: "Robust PCA & outlier map",
      source: "Project 1 · Q5",
      bullets: [
        "<code>PcaHubert</code> outlier map with <b>training vs validation</b> points in different symbols/colours.",
        "Identify outliers that would distort classical PCA and explain <i>why</i> (orthogonal vs leverage).",
        "Compare classical vs robust loadings/scores to show the masking effect.",
      ],
    },
  ],
};
