export interface MasterFormula {
  tex: string;
  name: string;
  /** The key assumptions / conditions under which the formula or result is valid (plain text, unicode math). */
  assumes?: string[];
  /** Short when/how-to-use note. */
  note?: string;
}

export interface MasterSection {
  id: string;
  /** Chapter number, or 0 for the preliminaries block. */
  chapter: number;
  title: string;
  /** Optional chapter slug to deep-link. */
  slug?: string;
  items: MasterFormula[];
}

export const CHEATSHEET: MasterSection[] = [
  {
    id: "distributions",
    chapter: 0,
    title: "Key distributions & quantiles",
    items: [
      {
        tex: "Z=\\frac{X-\\mu}{\\sigma}\\sim N(0,1),\\qquad z_{0.05}=1.64,\\;z_{0.025}=1.96,\\;z_{0.005}=2.58",
        name: "Standardisation",
        assumes: ["X ~ N(μ, σ²)"],
        note: "Linear combinations of independent normals are normal.",
      },
      {
        tex: "X=\\sum_{i=1}^m Z_i^2\\sim\\chi^2_m,\\qquad \\mathbb{E}[X]=m,\\;\\operatorname{Var}=2m",
        name: "Chi-squared",
        assumes: ["Zᵢ iid ~ N(0,1)"],
        note: "Sum of squared standard normals; m = degrees of freedom.",
      },
      {
        tex: "T=\\frac{Z}{\\sqrt{Y/r}}\\sim t_r,\\qquad F=\\frac{X/n}{Y/m}\\sim F_{n,m}",
        name: "Student t & Fisher F",
        assumes: ["t: Z~N(0,1), Y~χ²ᵣ independent", "F: X~χ²ₙ, Y~χ²ₘ independent"],
        note: "tᵣ → N(0,1) as r→∞;  T² ∼ F₁,ᵣ.",
      },
    ],
  },
  {
    id: "ch1",
    chapter: 1,
    title: "Univariate data",
    slug: "univariate",
    items: [
      {
        tex: "\\bar x=\\tfrac1n\\sum x_i,\\quad s^2=\\tfrac1{n-1}\\sum (x_i-\\bar x)^2,\\quad \\mathrm{MAD}=\\operatorname{med}|x_i-\\operatorname{Med}|",
        name: "Location & scale",
        note: "Mean/s: breakdown 0%. Median/MAD: breakdown 50% (R returns 1.48·MAD).",
      },
      {
        tex: "z_i^{\\text{rob}}=\\frac{x_i-\\operatorname{Med}}{1.48\\,\\mathrm{MAD}},\\qquad |z_i^{\\text{rob}}|>3",
        name: "Robust outlier rule",
        assumes: ["bulk of the data ≈ normal"],
        note: "Tolerates up to 50% contamination; avoids masking / swamping.",
      },
      {
        tex: "x^{(\\lambda)}=\\dfrac{x^{\\lambda}-1}{\\lambda}\\;(\\lambda\\neq0),\\quad \\ln x\\;(\\lambda=0)",
        name: "Box-Cox transform",
        assumes: ["x > 0 (strictly positive)", "x^(λ) ~ N(μ, σ²) for some λ"],
        note: "λ by MLE (grid search); CI from likelihood ratio; report a rounded λ.",
      },
      {
        tex: "T=\\frac{\\bar X-\\mu_0}{S/\\sqrt n}\\sim t_{\\,n-1}\\quad\\text{under }H_0",
        name: "One-sample t-test",
        assumes: ["Xᵢ iid ~ N(μ, σ²)", "σ² unknown"],
        note: "Reject if |t| > t_{n−1,α/2}; p = 2·P(T>|t|).",
      },
      {
        tex: "\\bar x \\pm t_{\\,n-1,\\,\\alpha/2}\\,\\frac{s}{\\sqrt n}",
        name: "Confidence interval for μ",
        assumes: ["Xᵢ iid ~ N(μ, σ²)", "or large n (CLT) if non-normal"],
        note: "Reject H₀: μ=μ₀ ⟺ μ₀ lies outside the CI. Location- & scale-invariant.",
      },
      {
        tex: "\\sqrt n(\\hat\\theta-\\theta)\\xrightarrow{d} N\\!\\big(0,\\,\\mathcal I(\\theta)^{-1}\\big)",
        name: "MLE asymptotics (Wald)",
        assumes: ["regularity conditions (Wald)", "model correctly specified"],
        note: "MLE is consistent, asymptotically normal & efficient.",
      },
    ],
  },
  {
    id: "ch2",
    chapter: 2,
    title: "Bivariate data",
    slug: "bivariate",
    items: [
      {
        tex: "r=\\frac{s_{12}}{s_1 s_2}=\\cos\\theta\\in[-1,1]",
        name: "Pearson correlation",
        assumes: ["measures linear association only"],
        note: "r=0 ⇏ independence. Spearman (rank) is the robust, monotone alternative.",
      },
      {
        tex: "d(\\mathbf{x},\\bar{\\mathbf{x}},\\mathbf{S})=\\sqrt{(\\mathbf{x}-\\bar{\\mathbf{x}})^{\\top}\\mathbf{S}^{-1}(\\mathbf{x}-\\bar{\\mathbf{x}})}",
        name: "Mahalanobis distance",
        assumes: ["S positive definite (invertible)"],
        note: "Scale- & correlation-aware; classical x̄, S are non-robust.",
      },
      {
        tex: "f(\\mathbf{x})=\\frac{1}{2\\pi|\\boldsymbol\\Sigma|^{1/2}}\\exp\\!\\big(-\\tfrac12(\\mathbf{x}-\\boldsymbol\\mu)^{\\top}\\boldsymbol\\Sigma^{-1}(\\mathbf{x}-\\boldsymbol\\mu)\\big)",
        name: "Bivariate normal density",
        assumes: ["Σ positive definite", "marginal normality ⇏ joint normality"],
        note: "Elliptically symmetric.",
      },
      {
        tex: "X_1\\mid x_2 \\sim N\\!\\Big(\\mu_1+\\tfrac{\\sigma_{12}}{\\sigma_{22}}(x_2-\\mu_2),\\;\\sigma_{11}-\\tfrac{\\sigma_{12}^2}{\\sigma_{22}}\\Big)",
        name: "Conditional distribution",
        assumes: ["(X₁,X₂) ~ bivariate normal"],
        note: "Linear conditional mean, constant variance. Uncorrelated ⇒ independent only here.",
      },
      {
        tex: "d^2(\\mathbf{X},\\boldsymbol\\mu,\\boldsymbol\\Sigma)\\sim\\chi^2_2\\;\\Rightarrow\\;\\{\\mathbf{x}:d\\le\\sqrt{\\chi^2_{2,1-\\alpha}}\\}",
        name: "Tolerance ellipse",
        assumes: ["X ~ N₂(μ, Σ)"],
        note: "Contains ~(1−α) of the data; √χ²₂,₀.₉₉ ≈ 3.03.",
      },
    ],
  },
  {
    id: "ch3",
    chapter: 3,
    title: "Multivariate data",
    slug: "multivariate",
    items: [
      {
        tex: "\\kappa=\\sqrt{\\lambda_1/\\lambda_p}\\;>\\;30",
        name: "Condition number",
        assumes: ["λⱼ are eigenvalues of the correlation matrix R"],
        note: "10–30 moderate, >30 strong multicollinearity.",
      },
      {
        tex: "\\mathrm{MD}^2(\\mathbf{x}_i)=(\\mathbf{x}_i-\\bar{\\mathbf{x}})^{\\top}\\mathbf{S}^{-1}(\\mathbf{x}_i-\\bar{\\mathbf{x}})\\sim\\chi^2_p",
        name: "Squared distance → normality check",
        assumes: ["X ~ N_p(μ, Σ)", "n/p ≥ 5 for a reliable χ² Q-Q plot"],
        note: "Plot sorted MD² vs χ²ₚ quantiles; straight ⇒ MV normal.",
      },
      {
        tex: "(\\hat{\\boldsymbol\\mu}_0,\\hat{\\boldsymbol\\Sigma}_0):\\;\\min_{|H|=h}\\det(\\operatorname{cov}(H)),\\;\\;h\\approx\\tfrac n2",
        name: "MCD (robust location/scatter)",
        assumes: ["majority of data from an elliptical distribution", "h > p (else singular)"],
        note: "Affine equivariant; breakdown ≈ (1−α)·100% (≤50%). RD² > χ²_{p,.975} flags outliers.",
      },
      {
        tex: "T^2=n(\\bar{\\mathbf{x}}-\\boldsymbol\\mu_0)^{\\top}\\mathbf{S}^{-1}(\\bar{\\mathbf{x}}-\\boldsymbol\\mu_0),\\quad \\tfrac{n-p}{(n-1)p}T^2\\sim F_{p,\\,n-p}",
        name: "Hotelling's T²",
        assumes: ["Xᵢ ~ N_p(μ, Σ)", "Σ unknown; large n → χ²ₚ (CLT)"],
        note: "Affine invariant. For p=1 reduces to the squared t-statistic.",
      },
      {
        tex: "\\bar x_j \\pm t_{\\,n-1,\\,\\alpha/(2p)}\\sqrt{s_{jj}/n}",
        name: "Bonferroni simultaneous CIs",
        assumes: ["controls familywise error over p components"],
        note: "Wider than marginal CIs; overall level ≥ 1−α.",
      },
    ],
  },
  {
    id: "ch4",
    chapter: 4,
    title: "Principal component analysis",
    slug: "pca",
    items: [
      {
        tex: "\\mathbf{S}=\\mathbf{V}\\mathbf{L}\\mathbf{V}^{\\top},\\quad Y_k=\\mathbf{v}_k^{\\top}\\mathbf{x},\\quad \\operatorname{var}(Y_k)=\\ell_k",
        name: "Principal components",
        assumes: ["unsupervised — no distributional assumption", "not scale-equivariant → standardise (use R) if units differ"],
        note: "vⱼ loadings, ℓⱼ variances; PCs ordered by decreasing variance.",
      },
      {
        tex: "\\text{PVE}_j=\\frac{\\ell_j}{\\sum_k\\ell_k},\\qquad \\sum_{j\\le k}\\text{PVE}_j\\ge 0.80",
        name: "Variance explained / scree",
        note: "Choose k at the scree elbow or ≥80% cumulative variance.",
      },
      {
        tex: "\\mathrm{SD}_i=\\sqrt{\\textstyle\\sum_{j=1}^k t_{ij}^2/\\ell_j}\\;>\\;\\sqrt{\\chi^2_{k,0.975}}",
        name: "Score distance (outlier map)",
        assumes: ["scores approximately normal", "build on a robust PCA (else masking)"],
        note: "Pairs with OD = ‖xᵢ−x̂ᵢ‖ (cutoff via OD^{2/3} ≈ normal).",
      },
    ],
  },
  {
    id: "ch5",
    chapter: 5,
    title: "Cluster analysis",
    slug: "clustering",
    items: [
      {
        tex: "d(i,i')=\\sqrt{\\textstyle\\sum_j (x_{ij}-x_{i'j})^2}\\;\\;\\text{or}\\;\\;\\sum_j|x_{ij}-x_{i'j}|",
        name: "Euclidean / Manhattan dissimilarity",
        assumes: ["standardise first (scale-dependent)"],
        note: "Cluster variables via d=(1−r)/2 or 1−|r|.",
      },
      {
        tex: "\\sum_{k=1}^K\\sum_{\\mathbf{x}_i\\in C_k}\\lVert\\mathbf{x}_i-\\mathbf{m}_k\\rVert^2",
        name: "k-means objective",
        assumes: ["quantitative data, Euclidean distance", "spherical, similar-size clusters"],
        note: "Centroids; outlier-sensitive; local optimum (use nstart). PAM is the robust alternative.",
      },
      {
        tex: "s(i)=\\frac{b(i)-a(i)}{\\max\\{a(i),b(i)\\}}\\in[-1,1]",
        name: "Silhouette width",
        note: "avg width: >0.7 strong, 0.5–0.7 reasonable, 0.25–0.5 weak. Pick K at the maximum.",
      },
      {
        tex: "R=\\frac{\\#\\text{ agreeing pairs}}{\\binom{n}{2}}",
        name: "Rand index",
        note: "1 = identical partitions; invariant to relabelling. Read the contingency table too.",
      },
    ],
  },
  {
    id: "ch6",
    chapter: 6,
    title: "Linear regression & inference",
    slug: "regression",
    items: [
      {
        tex: "\\mathbf{Y}=\\mathbf{X}\\boldsymbol\\beta+\\boldsymbol\\varepsilon,\\qquad \\mathbb{E}[\\boldsymbol\\varepsilon]=\\mathbf 0,\\;\\operatorname{Cov}(\\boldsymbol\\varepsilon)=\\sigma^2\\mathbf I_n",
        name: "Model + Gauss-Markov conditions",
        assumes: ["E[ε]=0 (correct linear mean)", "constant variance σ² (homoscedastic)", "uncorrelated errors"],
        note: "These (plus linearity) are exactly what the residual plots check.",
      },
      {
        tex: "\\hat{\\boldsymbol\\beta}=(\\mathbf X^{\\top}\\mathbf X)^{-1}\\mathbf X^{\\top}\\mathbf y",
        name: "Least-squares estimator → BLUE",
        assumes: ["rank(X) = p+1 (no exact collinearity)", "Gauss-Markov conditions"],
        note: "Unbiased & minimum-variance (Gauss-Markov). Normality NOT needed for BLUE.",
      },
      {
        tex: "\\hat{\\boldsymbol\\beta}\\sim N\\!\\big(\\boldsymbol\\beta,\\sigma^2(\\mathbf X^{\\top}\\mathbf X)^{-1}\\big),\\quad \\tfrac{(n-p-1)S^2}{\\sigma^2}\\sim\\chi^2_{n-p-1}",
        name: "Exact sampling distributions",
        assumes: ["ε ~ N_n(0, σ²I) — normal errors"],
        note: "Normality is what makes the t- and F-tests EXACT. β̂ ⫫ S².",
      },
      {
        tex: "T=\\frac{\\hat\\beta_j}{\\mathrm{se}(\\hat\\beta_j)}\\sim t_{\\,n-p-1},\\qquad \\hat\\beta_j\\pm t_{\\,n-p-1,\\alpha/2}\\,\\mathrm{se}(\\hat\\beta_j)",
        name: "t-test & CI for a slope",
        assumes: ["normal errors"],
        note: "se(β̂ⱼ)=s√[(XᵀX)⁻¹]ⱼⱼ; inflated by multicollinearity.",
      },
      {
        tex: "F=\\frac{(\\mathrm{SSE}_{\\text{red}}-\\mathrm{SSE}_{\\text{full}})/q}{\\mathrm{SSE}_{\\text{full}}/(n-p-1)}\\sim F_{q,\\,n-p-1}",
        name: "Partial F-test",
        assumes: ["normal errors", "models are nested"],
        note: "Overall F is the case q=p; t² = F when q=1.",
      },
      {
        tex: "R^2=1-\\frac{\\mathrm{SSE}}{\\mathrm{SST}},\\qquad R^2_a=1-\\frac{\\mathrm{MSE}}{s_y^2}",
        name: "Coefficient of determination",
        note: "R² never decreases with more predictors; use adjusted R² to compare models.",
      },
      {
        tex: "\\hat y_0 \\pm t_{\\,n-p-1,\\alpha/2}\\,s\\sqrt{\\mathbf x_0^{\\top}(\\mathbf X^{\\top}\\mathbf X)^{-1}\\mathbf x_0 + 1}",
        name: "Prediction interval (new obs)",
        assumes: ["normal errors", "no extrapolation beyond the data range"],
        note: "Drop the +1 for a CI of the mean response. Both widen away from x̄.",
      },
    ],
  },
  {
    id: "ch7",
    chapter: 7,
    title: "Model building",
    slug: "model-building",
    items: [
      {
        tex: "g_\\lambda(y)=\\frac{y^\\lambda-1}{\\lambda},\\qquad y_i^{(\\lambda)}=\\mathbf x_i^{\\top}\\boldsymbol\\beta+\\varepsilon_i",
        name: "Box-Cox in regression",
        assumes: ["y > 0", "transformed errors ~ N(0, σ²)"],
        note: "A response transform changes the Y–X relationship; prefer transforming predictors first.",
      },
      {
        tex: "\\mathrm{VIF}_j=\\frac{1}{1-R_j^2}=(\\mathbf R_{xx}^{-1})_{jj}\\;>\\;10",
        name: "Variance inflation factor",
        note: "R²ⱼ from regressing Xⱼ on the rest. Inflates Var(β̂ⱼ) ⇒ unstable, insignificant slopes.",
      },
      {
        tex: "\\mathrm{AIC}=n\\ln(\\mathrm{SSE}/n)+2(p+1)",
        name: "Akaike information criterion",
        assumes: ["normal linear model"],
        note: "Lower is better; balances fit vs complexity. Stepwise: forward / backward / both.",
      },
      {
        tex: "\\mathrm{PRESS}=\\sum_i\\Big(\\frac{e_i}{1-h_{ii}}\\Big)^2,\\qquad \\mathrm{RMSEP}\\approx\\mathrm{RMSE}",
        name: "LOOCV / validation error",
        note: "RMSEP ≫ RMSE ⇒ overfitting. PRESS = leave-one-out CV without refitting.",
      },
      {
        tex: "\\hat{\\boldsymbol\\beta}_{\\text{LTS}}=\\arg\\min_{\\boldsymbol\\beta}\\sum_{i=1}^{h}\\big(r^2(\\boldsymbol\\beta)\\big)_{(i)},\\qquad D_i=\\frac{e_i^2}{(p+1)s^2}\\frac{h_{ii}}{(1-h_{ii})^2}",
        name: "LTS & Cook's distance",
        assumes: ["majority (h ≈ n/2) of data follows the model"],
        note: "LTS breakdown ≤ 50% (resists bad leverage). Cook's Dᵢ > 1 flags influence.",
      },
    ],
  },
];
