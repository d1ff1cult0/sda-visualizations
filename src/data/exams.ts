export interface ExamMath {
  tex: string;
  caption?: string;
}

export interface ExamPart {
  label?: string;
  prompt: string;
  answer: string[]; // HTML bullets
  math?: ExamMath[];
  figureId?: string;
}

export interface ExamQuestion {
  id: string;
  number: string;
  type: "theory" | "routput";
  chapters: { slug: string; label: string }[];
  title: string;
  context?: string;
  /** Optional mock R console output, rendered as a monospace block. */
  output?: string;
  prompt?: string;
  parts?: ExamPart[];
  answer?: string[];
  math?: ExamMath[];
  figureId?: string;
  trap?: string;
}

export interface ExamSet {
  id: string;
  title: string;
  source: string;
  meta: string;
  intro?: string;
  generated?: boolean;
  questions: ExamQuestion[];
}

export const EXAM_SETS: ExamSet[] = [
  /* ───────────────────────── REAL PAST EXAM ───────────────────────── */
  {
    id: "past-exam",
    title: "Past exam (reconstructed)",
    source: "Real exam",
    meta: "2 theory + 2 R-output · 3 hours · closed book",
    intro:
      "Two theory questions and two R-output interpretation questions (the R code was given). Three hours total, split as you like.",
    questions: [
      {
        id: "pe-q1",
        number: "Q1",
        type: "theory",
        chapters: [{ slug: "clustering", label: "Ch5" }],
        title: "Optimal number of clusters with K-medoids",
        prompt:
          "Explain how you can determine the optimal number of clusters using K-medoids (you did not have to explain K-medoids itself).",
        answer: [
          "Use the <b>silhouette method</b>. For a candidate number of clusters K, run PAM (k-medoids) and compute, for every object i, the <b>silhouette width</b> s(i).",
          "<b>a(i)</b> = average dissimilarity of i to all other objects in its <b>own</b> cluster; <b>b(i)</b> = the smallest average dissimilarity of i to any <b>other</b> cluster (its 'neighbour').",
          "s(i) = (b(i) − a(i)) / max(a(i), b(i)) ∈ [−1, 1]: near 1 = well clustered, near 0 = borderline, negative = probably in the wrong cluster.",
          "The <b>average silhouette width</b> over all objects is the <b>silhouette coefficient</b> — a single quality score for that K.",
          "Compute it for a range of K (e.g. 2…10), plot average silhouette width vs K, and pick the <b>K* that maximises</b> it.",
          "Interpret the value: &gt;0.70 strong, 0.51–0.70 reasonable, 0.26–0.50 weak, ≤0.25 no real structure. In R: <code>pam(d, k)</code> + <code>silhouette()</code>, or <code>fviz_nbclust(X, pam, method = \"silhouette\")</code>.",
        ],
        math: [{ tex: "s(i)=\\frac{b(i)-a(i)}{\\max\\{a(i),b(i)\\}}\\in[-1,1],\\qquad K^\\ast=\\arg\\max_K\\;\\overline{s}(K)" }],
        trap:
          "Don't use the within-cluster sum of squares 'elbow' here — that's the k-means criterion. For k-medoids the standard tool is the silhouette. Also state that the chosen K must remain interpretable, and K &lt; n.",
      },
      {
        id: "pe-q2",
        number: "Q2",
        type: "theory",
        chapters: [{ slug: "multivariate", label: "Ch3" }],
        title: "The MCD estimator",
        parts: [
          {
            label: "a)",
            prompt: "Give the raw and reweighted MCD estimate.",
            answer: [
              "<b>Raw MCD.</b> Fix a subset size h with ⌊(n+p+1)/2⌋ ≤ h ≤ n. Among all subsets H of size h, find the one whose sample covariance has the <b>smallest determinant</b> (equivalently, smallest tolerance-ellipse volume).",
              "Raw estimates: μ̂₀ = mean of that h-subset; Σ̂₀ = c₀ · (sample covariance of the h-subset), where c₀ is a <b>consistency factor</b> making Σ̂₀ unbiased/consistent at the normal model (plus a small-sample correction).",
              "<b>Reweighted MCD.</b> Compute robust distances RD_i from the raw fit; give weight w_i = 1 to observations with RD_i² ≤ χ²_{p,0.975}, else 0. The reweighted estimates are the (consistency-corrected) mean and covariance of the weighted points.",
            ],
            math: [
              { tex: "\\hat{\\boldsymbol\\mu}_0=\\tfrac1h\\!\\sum_{i\\in H}\\mathbf x_i,\\quad \\hat{\\boldsymbol\\Sigma}_0=c_0\\,\\tfrac{1}{h-1}\\!\\sum_{i\\in H}(\\mathbf x_i-\\hat{\\boldsymbol\\mu}_0)(\\mathbf x_i-\\hat{\\boldsymbol\\mu}_0)^{\\top}", caption: "raw MCD, H = min-determinant h-subset" },
              { tex: "w_i=\\mathbb 1\\big(\\mathrm{RD}_i^2\\le\\chi^2_{p,0.975}\\big),\\qquad \\hat{\\boldsymbol\\mu}_{\\text{MCD}}=\\frac{\\sum_i w_i\\mathbf x_i}{\\sum_i w_i},\\quad \\hat{\\boldsymbol\\Sigma}_{\\text{MCD}}=c_1\\frac{\\sum_i w_i(\\mathbf x_i-\\hat{\\boldsymbol\\mu}_{\\text{MCD}})(\\cdot)^{\\top}}{\\sum_i w_i-1}", caption: "reweighted MCD" },
            ],
          },
          {
            label: "b)",
            prompt: "Explain why the reweighting step is performed.",
            answer: [
              "The raw MCD uses only h ≈ n/2 observations, so it is very robust but <b>statistically inefficient</b> (high variance / low precision at the normal model).",
              "Reweighting brings back <b>all</b> observations that are not flagged as outliers (the good points beyond the h-subset), which <b>increases efficiency / precision</b>.",
              "Crucially it does so <b>without sacrificing robustness</b>: the breakdown value is preserved because flagged outliers still get weight 0. So you get a better estimate of σ/Σ while staying resistant.",
            ],
          },
          {
            label: "c)",
            prompt: "Are there any constraints on the number of points / variables?",
            answer: [
              "You need <b>h &gt; p</b> (in practice h ≥ p+1) so the covariance of the subset is <b>non-singular</b> — otherwise its determinant is 0 and MCD is undefined.",
              "Since h ≥ ⌊(n+p+1)/2⌋ ≈ n/2, this requires roughly <b>n &gt; 2p</b>; MCD cannot be computed when p ≥ n.",
              "For <b>reliable</b> estimation the rule of thumb is <b>n &gt; 5p</b> (n/p ≥ 5). Maximal robustness (h ≈ n/2) needs n/2 &gt; p.",
            ],
          },
          {
            label: "d)",
            prompt: "Explain the C-step used to compute the raw MCD.",
            answer: [
              "A <b>C-step (concentration step)</b> improves a current h-subset. Given current estimates (μ_old, Σ_old):",
              "1. Compute the distances d_i² = (x_i − μ_old)ᵀ Σ_old⁻¹ (x_i − μ_old) for <b>all</b> n observations.",
              "2. Take the <b>h observations with the smallest</b> distances as the new subset H_new.",
              "3. Recompute the mean μ_new and covariance Σ_new on H_new.",
              "Theorem (Rousseeuw &amp; Van Driessen): <b>det(Σ_new) ≤ det(Σ_old)</b> — the determinant never increases — so iterating C-steps converges to a (local) minimum. FastMCD draws many random (p+1)-subsets, applies 2 C-steps to each, keeps the 10 best, iterates them to convergence, and returns the subset with the overall smallest determinant.",
            ],
            math: [{ tex: "d_i^2=(\\mathbf x_i-\\hat{\\boldsymbol\\mu}_{\\text{old}})^{\\top}\\hat{\\boldsymbol\\Sigma}_{\\text{old}}^{-1}(\\mathbf x_i-\\hat{\\boldsymbol\\mu}_{\\text{old}})\\;\\Rightarrow\\;H_{\\text{new}}=\\text{the }h\\text{ smallest}\\;\\Rightarrow\\;\\det(\\hat{\\boldsymbol\\Sigma}_{\\text{new}})\\le\\det(\\hat{\\boldsymbol\\Sigma}_{\\text{old}})" }],
          },
        ],
      },
      {
        id: "pe-q3",
        number: "Q3",
        type: "routput",
        chapters: [{ slug: "pca", label: "Ch4" }],
        title: "PCA on a car dataset — four figures",
        context:
          "A car dataset was described with four figures: (1) a scree plot, (2) a correlation plot between the PC scores and the original variables, (3) a (correlation) plot of the loading vectors, and (4) a correlation plot of the original variables — which showed almost-linear relationships among several variables.",
        parts: [
          {
            label: "a)",
            prompt:
              "Which variables would you remove and which would you keep, based on these plots (the correlation plot indicated almost-linear relationships)?",
            answer: [
              "The correlation plot of the original variables shows <b>blocks of near-collinear variables</b> (|r| ≈ 1, almost-linear relationships). Within such a block the variables carry essentially the <b>same information</b>.",
              "<b>Keep one representative</b> from each highly-correlated block and <b>remove the redundant</b> ones (e.g. of engine size / BHP / torque / weight, keep one). This reduces multicollinearity and redundancy.",
              "<b>Keep</b> variables that are <b>weakly correlated</b> with the rest (e.g. height) — they add unique, non-redundant information and their own direction of variation.",
            ],
          },
          {
            label: "b)",
            prompt: "How many principal components would you retain?",
            answer: [
              "Read the <b>scree plot</b>: retain the components up to the <b>elbow</b>, where the eigenvalues stop dropping steeply.",
              "Cross-check with <b>cumulative variance</b> ≥ 80% (or 90%).",
              "Because the variables are highly correlated, a <b>few PCs (typically 2–3)</b> already capture most of the variance — so retain those.",
            ],
          },
          {
            label: "c)",
            prompt:
              "What does the dark colour of element (variable_x, PC_y) in the loading-vector plot mean (the variable had a value close to 1 in the loading vector of the corresponding PC)?",
            answer: [
              "Dark colour = a <b>large (absolute) loading</b>, here ≈ 1, of variable_x on PC_y.",
              "It means variable_x <b>dominates / strongly defines that principal component</b> — the PC points almost entirely along that variable's direction.",
              "Equivalently, variable_x is <b>highly correlated</b> with PC_y; it contributes most of that component's variance and is what you'd use to interpret/name the PC.",
            ],
          },
          {
            label: "d)",
            prompt:
              "Make a rough sketch of the biplot corresponding to PC1 and PC2 — only the loading vectors as arrows (no data points).",
            answer: [
              "Each variable becomes an <b>arrow</b> at (loading on PC1, loading on PC2), drawn from the origin inside the unit correlation circle.",
              "Variables that dominate PC1 → long <b>horizontal</b> arrows; variables dominating PC2 → <b>vertical</b> arrows.",
              "<b>Collinear</b> variables → arrows pointing the <b>same</b> way (small angle); <b>negatively</b> correlated → <b>opposite</b> (≈180°); <b>uncorrelated</b> → ≈90°.",
              "So the power/size block (BHP, torque, engine size, weight) bundles together along +PC1, MPG points opposite (−PC1), and a near-independent variable like height loads on PC2:",
            ],
            figureId: "biplot-sketch",
          },
        ],
      },
      {
        id: "pe-q4",
        number: "Q4",
        type: "routput",
        chapters: [
          { slug: "regression", label: "Ch6" },
          { slug: "model-building", label: "Ch7" },
        ],
        title: "Linear regression on the car dataset (log response)",
        context:
          "A linear model was fit on the car dataset; the response was log-transformed and not all variables were used. You were given summary(lm), anova(lm), vif(lm) and similar outputs.",
        parts: [
          {
            label: "a)",
            prompt:
              "Calculate the predicted value of the untransformed response for a car with given specifications (coefficients were given in the summary).",
            answer: [
              "Plug the car's predictor values into the fitted linear predictor to get the prediction on the <b>log scale</b>: ŷ_log = β̂₀ + Σ β̂ⱼ xⱼ.",
              "Because the response was log-transformed, <b>back-transform</b>: ŷ = exp(ŷ_log) for a natural log (or 10^ŷ_log for log₁₀).",
              "<i>Worked example (illustrative coefficients):</i> if (Intercept)=2.10, β_weight=0.0008, β_BHP=0.0021 and the car has weight=1500, BHP=120, then ŷ_log = 2.10 + 0.0008·1500 + 0.0021·120 = 3.552, so ŷ = e^{3.552} ≈ 34.9.",
              "<b>Subtlety:</b> exp(ŷ_log) estimates the <b>median</b> of y (log-normal errors). For the <b>mean</b> apply the bias correction ŷ_mean = exp(ŷ_log + σ̂²/2), with σ̂ the residual standard error.",
            ],
            math: [{ tex: "\\hat y_{\\log}=\\hat\\beta_0+\\sum_j\\hat\\beta_j x_j\\;\\Rightarrow\\;\\hat y=\\exp(\\hat y_{\\log})\\;\\;(\\text{median}),\\qquad \\hat y_{\\text{mean}}=\\exp\\!\\big(\\hat y_{\\log}+\\tfrac{\\hat\\sigma^2}{2}\\big)" }],
          },
          {
            label: "b)",
            prompt: "Explain what the Pr(>|t|) value in the summary output means.",
            answer: [
              "It is the <b>p-value of the two-sided t-test</b> H₀: βⱼ = 0 vs H₁: βⱼ ≠ 0, <b>given the other predictors</b> in the model.",
              "With T = β̂ⱼ / se(β̂ⱼ) ~ t_{n−p−1} under H₀, it equals 2·P(T &gt; |t|): the probability, if the true coefficient were 0, of seeing a t at least this extreme.",
              "Small (e.g. &lt; 0.05) ⇒ the predictor contributes <b>significantly</b> given the others. Under multicollinearity these p-values are <b>unreliable</b> (inflated se).",
            ],
          },
          {
            label: "c)",
            prompt: "Explain what the Residual Standard Error means.",
            answer: [
              "It is s = √(SSE/(n−p−1)) = √MSE, the estimate of <b>σ</b>, the standard deviation of the errors — on the (log-transformed) response scale.",
              "It is the <b>typical size of a residual</b>: how far observations fall from the fitted surface on average.",
              "The denominator n−p−1 is the <b>residual degrees of freedom</b> (n minus the p+1 estimated parameters).",
            ],
          },
          {
            label: "d)",
            prompt: "Explain what the extra sum of squares in the anova output means.",
            answer: [
              "<code>anova(lm)</code> gives <b>sequential (Type I)</b> sums of squares. The extra SS for a variable is the <b>reduction in SSE</b> (increase in SSR) when that variable is added to the model that already contains the variables listed <b>above</b> it.",
              "So SSR(X_k | X_1,…,X_{k−1}) = SSE(without X_k) − SSE(with X_k): the <b>marginal contribution</b> of X_k given the earlier predictors.",
              "Dividing it by the MSE gives the F-statistic that tests whether X_k adds explanatory power. It is <b>order-dependent</b> — reordering the predictors changes the values.",
            ],
            math: [{ tex: "\\mathrm{SSR}(X_k\\mid X_1,\\dots,X_{k-1})=\\mathrm{SSE}_{\\text{red}}-\\mathrm{SSE}_{\\text{full}},\\qquad F=\\frac{\\mathrm{SSR}(X_k\\mid\\cdots)}{\\mathrm{MSE}}" }],
          },
          {
            label: "e)",
            prompt:
              "How would you proceed? Multicollinearity was present, not all variables were significant, and the model assumptions were not verified in the given code.",
            answer: [
              "<b>1. Check the assumptions first.</b> Residuals-vs-fitted (linearity, homoscedasticity), normal Q-Q of standardized residuals (normality), index plot (independence), leverage &amp; Cook's distance (influential points). Fix violations via transformation or robust regression before trusting inference.",
              "<b>2. Tackle multicollinearity.</b> Inspect VIF (&gt;10) and the condition number; <b>drop redundant collinear variables</b> (keep one per block), or use PCR / ridge / LASSO. Re-fit.",
              "<b>3. Variable selection.</b> Use AIC stepwise or all-subsets (adjusted R²) and <b>partial F-tests</b> — not individual t-tests, which are unreliable under collinearity — to remove non-significant predictors; respect marginality (keep main effects of any interaction).",
              "<b>4. Validate.</b> Assess predictive performance on a validation set / cross-validation (RMSEP vs training RMSE) to guard against overfitting.",
              "<b>5. Robustness.</b> If outliers / bad leverage points appear, use LTS and the regression outlier map. <b>Re-check VIF and assumptions after every change</b> and iterate.",
            ],
          },
        ],
      },
    ],
  },

  /* ──────────────────── OFFICIAL EXAMPLES (info sheet) ──────────────────── */
  {
    id: "official-examples",
    title: "Official examples (Information exam.pdf)",
    source: "Exam info sheet",
    meta: "6 worked theory prompts — the examiner's own examples",
    intro:
      "The exam information sheet lists these as representative theory questions. Worked answers below hit the grading criteria; none requires a derivation or proof.",
    questions: [
      {
        id: "ex-1",
        number: "1",
        type: "theory",
        chapters: [{ slug: "univariate", label: "Ch1" }],
        title: "When and how to use the Box-Cox transformation for univariate data",
        answer: [
          "A <b>power transformation</b> for strictly <b>positive, right-skewed</b> variables.",
          "It is assumed the <b>transformed</b> variable is <b>normally distributed</b>.",
          "The parameter λ is found by <b>maximum likelihood</b>; there is no analytic expression, so a <b>grid search</b> maximises the profile log-likelihood.",
          "A <b>confidence interval for λ</b> follows from MLE / likelihood-ratio theory.",
          "Typically a <b>rounded λ</b> (0 = log, ½ = sqrt, …) inside the CI is selected; re-check with a Q-Q plot / Shapiro-Wilk.",
        ],
        math: [{ tex: "x^{(\\lambda)}=\\begin{cases}(x^{\\lambda}-1)/\\lambda&\\lambda\\neq0\\\\\\ln x&\\lambda=0\\end{cases}" }],
        trap: "Do NOT give the explicit derivation of λ (slides 77–79). Classical Box-Cox is outlier-sensitive — mention the robust version if outliers are present.",
      },
      {
        id: "ex-2",
        number: "2",
        type: "theory",
        chapters: [
          { slug: "regression", label: "Ch6" },
          { slug: "model-building", label: "Ch7" },
        ],
        title: "Definition of a robust regression method and how it is computed",
        answer: [
          "Give the <b>raw LTS</b>: minimise the sum of the <b>h smallest squared residuals</b> (⌊(n+p+2)/2⌋ ≤ h ≤ n) — it fits the majority of the data.",
          "Give the <b>reweighted LTS</b>: flag observations with |standardised raw residual| &gt; 2.5, give them weight 0, and re-run LS on the rest (improves efficiency).",
          "Algorithm (<b>FastLTS</b>): many random (p+1)-subsets, two concentration steps each, keep the best, iterate to convergence; pick the smallest trimmed SSE.",
          "Breakdown value up to 50% (h ≈ n/2); it resists vertical outliers and bad leverage points.",
        ],
        math: [{ tex: "\\hat{\\boldsymbol\\beta}_{\\text{LTS}}=\\arg\\min_{\\boldsymbol\\beta}\\sum_{i=1}^{h}\\big(r^2(\\boldsymbol\\beta)\\big)_{(i)}" }],
      },
      {
        id: "ex-3",
        number: "3",
        type: "theory",
        chapters: [{ slug: "pca", label: "Ch4" }],
        title: "How the outlier map in PCA is constructed and what you derive from it",
        answer: [
          "Two distances per observation: <b>score distance</b> SD (Mahalanobis distance of the scores within the k-dim PCA subspace) and <b>orthogonal distance</b> OD (distance from the observation to the subspace).",
          "Plot OD (y) vs SD (x) with cutoffs: SD cutoff = √χ²_{k,0.975}; OD cutoff from OD^{2/3} ≈ normal.",
          "Four regions: <b>regular</b> (both small), <b>good leverage</b> (large SD, small OD), <b>orthogonal outlier</b> (small SD, large OD), <b>bad leverage</b> (both large).",
          "You derive which points the PCA model fits, and which (bad leverage) most distort classical PCA — best built on a <b>robust</b> PCA.",
        ],
        math: [{ tex: "\\mathrm{SD}_i=\\sqrt{\\textstyle\\sum_{j=1}^k t_{ij}^2/\\ell_j},\\qquad \\mathrm{OD}_i=\\lVert\\mathbf x_i-\\hat{\\mathbf x}_i\\rVert" }],
      },
      {
        id: "ex-4",
        number: "4",
        type: "theory",
        chapters: [{ slug: "clustering", label: "Ch5" }],
        title: "Three agglomerative clustering methods and their differences",
        answer: [
          "AGNES is bottom-up: each point starts as a singleton; repeatedly merge the two clusters with the smallest between-cluster dissimilarity d(Cᵢ, Cⱼ).",
          "<b>Single</b> linkage = min over cross-pairs → nearest pair → <b>chaining</b>, elongated clusters.",
          "<b>Complete</b> linkage = max over cross-pairs → <b>compact</b>, small-diameter clusters.",
          "<b>Average</b> linkage = mean of all cross-pair distances → a compromise between the two.",
          "The dendrogram merge height equals the linkage distance.",
        ],
        math: [{ tex: "d_{\\text{single}}=\\min_{i\\in C_i,i'\\in C_j} d,\\quad d_{\\text{complete}}=\\max\\, d,\\quad d_{\\text{average}}=\\frac{1}{|C_i||C_j|}\\sum d" }],
      },
      {
        id: "ex-5",
        number: "5",
        type: "theory",
        chapters: [{ slug: "multivariate", label: "Ch3" }],
        title: "Affine equivariance of a location/covariance method — and why it matters",
        answer: [
          "For x → Ax + b (A non-singular), the <b>location transforms as</b> T(XAᵀ+1bᵀ) = A·T(X) + b and the <b>scatter as</b> C → A·C·Aᵀ.",
          "So the estimator transforms <b>consistently with the data</b> — results don't depend on the units, on rotation, or on linear recombination of the variables.",
          "Robust distances are then <b>affine invariant</b>: the analysis is identical whether you measure in cm or inches, or rotate the axes.",
          "This is interesting for real data because variable scales/units are arbitrary; an affine-equivariant method (x̄, S and <b>MCD</b>) gives <b>unit-free, reproducible</b> conclusions.",
        ],
        trap: "The coordinate-wise median is location-equivariant but NOT affine equivariant — it depends on the axes. MCD is affine equivariant; that's its selling point.",
      },
      {
        id: "ex-6",
        number: "6",
        type: "theory",
        chapters: [{ slug: "model-building", label: "Ch7" }],
        title: "Why it is important to reduce multicollinearity in regression",
        answer: [
          "Near-linear dependence makes XᵀX <b>ill-conditioned</b> ⇒ numerically unstable estimates.",
          "It <b>inflates the variances</b> Var(β̂ⱼ) ∝ VIFⱼ ⇒ large standard errors, wide CIs, small |t|, large p — coefficients look insignificant even when the overall F is significant.",
          "Coefficients become <b>unstable and uninterpretable</b>: signs/magnitudes swing depending on which other variables are present; you can't vary one predictor holding the others fixed.",
          "Detect with VIF (&gt;10) and the condition number (&gt;30); remedy by dropping variables, centring polynomials, or PCR / ridge / LASSO.",
        ],
        trap: "Multicollinearity does NOT bias β̂ or necessarily harm prediction within the data range — it wrecks the interpretation and inference on individual coefficients.",
      },
    ],
  },

  /* ─────────────────────── GENERATED PRACTICE ─────────────────────── */
  {
    id: "practice",
    title: "Practice questions (AI-generated)",
    source: "AI-generated",
    meta: "26 original questions in the exam's style, scope & difficulty",
    generated: true,
    intro:
      "⚠ These questions are AI-generated — NOT real exam questions. They are modelled on the exam's style, scope and difficulty (multi-part theory + R-output interpretation) with worked solutions, but the numbers and scenarios are invented for practice. Always verify against the official course material.",
    questions: [
      {
        id: "pr-1",
        number: "P1",
        type: "theory",
        chapters: [{ slug: "model-building", label: "Ch7" }],
        title: "Robust regression & the regression outlier map",
        parts: [
          {
            label: "a)",
            prompt: "Define the raw and reweighted LTS estimator.",
            answer: [
              "<b>Raw LTS</b>: minimise the sum of the h smallest squared residuals, ⌊(n+p+2)/2⌋ ≤ h ≤ n; σ̂₀ = the LS scale of that h-subset × a consistency factor.",
              "<b>Reweighted LTS</b>: weight w_i = 1 if |raw standardised residual| ≤ 2.5, else 0; re-fit LS on the kept points to gain efficiency.",
            ],
            math: [{ tex: "\\hat{\\boldsymbol\\beta}_0=\\arg\\min_{\\boldsymbol\\beta}\\sum_{i=1}^{h}\\big(r^2(\\boldsymbol\\beta)\\big)_{(i)}" }],
          },
          {
            label: "b)",
            prompt: "Why is the reweighting step performed?",
            answer: [
              "Raw LTS uses only h ≈ n/2 residuals, so it is robust but inefficient. Reweighting re-includes the non-outlying points, raising efficiency while keeping the high breakdown value (flagged outliers stay at weight 0).",
            ],
          },
          {
            label: "c)",
            prompt: "What is the breakdown value and how is it controlled?",
            answer: [
              "The smallest fraction of contamination that can send the estimate to infinity. For LTS it is ≈ (n−h)/n, controlled by h: h ≈ n/2 ⇒ 50% breakdown (maximal); h ≈ 0.75n ⇒ 25% breakdown (more efficient when contamination is light). Need h &gt; p.",
            ],
          },
          {
            label: "d)",
            prompt: "How does the regression outlier map distinguish the observation types?",
            answer: [
              "Plot <b>standardised LTS residual</b> (y) against <b>robust distance</b> RD of the predictors (x, from MCD), with cutoffs ±2.5 and √χ²_{p,0.975}.",
              "<b>Vertical outlier</b>: small RD, large |residual|. <b>Good leverage</b>: large RD, small |residual|. <b>Bad leverage</b>: large RD and large |residual|. <b>Regular</b>: inside both cutoffs.",
            ],
          },
        ],
      },
      {
        id: "pr-2",
        number: "P2",
        type: "theory",
        chapters: [{ slug: "bivariate", label: "Ch2" }],
        title: "Correlation, independence and robustness",
        parts: [
          {
            label: "a)",
            prompt: "Why does zero correlation not imply independence? When does the converse hold?",
            answer: [
              "Correlation measures only <b>linear</b> association; a strong nonlinear relation (e.g. X₂ = X₁², X₁ ~ N(0,σ²)) has Cov = 0 yet the variables are dependent.",
              "Independence always implies zero correlation; the converse holds <b>only under joint normality</b> (then uncorrelated ⇒ the density factorises ⇒ independent).",
            ],
          },
          {
            label: "b)",
            prompt: "Compare Pearson and Spearman correlation; when do they diverge?",
            answer: [
              "Pearson = cosine of the angle between the centred vectors, measures linear association, 0% breakdown. Spearman = Pearson of the <b>ranks</b>, measures monotone association, robust to outliers and invariant under monotone transforms.",
              "They diverge when there is a <b>single influential outlier</b> (Pearson moves a lot, Spearman barely) or a strongly <b>monotone-but-nonlinear</b> relation (Spearman near ±1, Pearson smaller).",
            ],
          },
        ],
      },
      {
        id: "pr-3",
        number: "P3",
        type: "routput",
        chapters: [
          { slug: "regression", label: "Ch6" },
          { slug: "model-building", label: "Ch7" },
        ],
        title: "Interpreting summary(lm) + vif on a price model",
        context: "A used-car price model (log price ~ several specs). Excerpt of the R output:",
        prompt:
          "summary: R² = 0.86, adj R² = 0.85, F = 142 on 6 and 138 DF, p < 2e-16. BHP: estimate 0.0043, se 0.0006, t = 7.2, p = 3e-11. doors: estimate 0.004, se 0.018, t = 0.22, p = 0.83. vif: BHP 8.9, engine_size 11.4, weight 9.7, doors 1.2.",
        parts: [
          {
            label: "a)",
            prompt: "Interpret R² and the overall F-test.",
            answer: [
              "R² = 0.86 ⇒ 86% of the variation in log-price is explained by the predictors; adjusted R² (0.85) ≈ R² ⇒ the predictors mostly earn their place.",
              "F = 142 (p &lt; 2e-16) tests H₀: all slopes 0 ⇒ overwhelmingly rejected, so the model as a whole is significant.",
            ],
          },
          {
            label: "b)",
            prompt: "Interpret the BHP and doors coefficients.",
            answer: [
              "BHP: +0.0043 in log-price per unit BHP, holding others fixed; t = 7.2, p ≈ 0 ⇒ strongly significant. (On the price scale, each +1 BHP multiplies price by e^{0.0043} ≈ 1.0043, i.e. ~0.43%.)",
              "doors: t = 0.22, p = 0.83 ⇒ <b>not significant</b> given the other predictors; no evidence the number of doors affects price once specs are controlled.",
            ],
          },
          {
            label: "c)",
            prompt: "What do the VIFs tell you and how would you act?",
            answer: [
              "engine_size (11.4) is above 10 and BHP (8.9), weight (9.7) are close ⇒ these performance/size variables are <b>collinear</b> (engine size ≈ a function of BHP &amp; weight).",
              "Action: drop one of the collinear block (e.g. engine_size), re-fit, and re-check VIFs (they should fall below 10). Also drop the clearly useless <code>doors</code>. Then re-validate assumptions and predictive performance.",
            ],
          },
        ],
      },
      {
        id: "pr-4",
        number: "P4",
        type: "routput",
        chapters: [{ slug: "clustering", label: "Ch5" }],
        title: "Choosing K and validating a clustering",
        context: "Standardised data clustered with PAM. fviz_nbclust gives average silhouette widths:",
        prompt: "K=2 → 0.41, K=3 → 0.52, K=4 → 0.47, K=5 → 0.39. A confusion table of the K=3 PAM clustering vs a known 3-class label has large diagonal counts; Rand index = 0.88.",
        parts: [
          {
            label: "a)",
            prompt: "Which K do you choose and what does the value say about the structure?",
            answer: [
              "Choose <b>K = 3</b> — it maximises the average silhouette width (0.52). 0.51–0.70 ⇒ a <b>reasonable</b> cluster structure (not strong).",
            ],
          },
          {
            label: "b)",
            prompt: "How do you compare the clustering to the known labels?",
            answer: [
              "Build a <b>contingency / confusion table</b> of clusters vs labels and compute the <b>Rand index</b> over all pairs. Rand = 0.88 ⇒ 88% of object pairs are treated consistently (together-together or apart-apart) ⇒ strong agreement; the large diagonal confirms each cluster maps mostly to one class.",
            ],
          },
          {
            label: "c)",
            prompt: "Why use PAM rather than k-means here, and what would negative silhouettes mean?",
            answer: [
              "PAM works on any dissimilarity, uses actual medoids and is more <b>robust to outliers</b> than k-means (which minimises squared Euclidean distance to centroids).",
              "Negative s(i) ⇒ those objects are closer on average to a neighbouring cluster than their own ⇒ likely misassigned / boundary points.",
            ],
          },
        ],
      },
      {
        id: "pr-5",
        number: "P5",
        type: "theory",
        chapters: [{ slug: "multivariate", label: "Ch3" }],
        title: "Checking multivariate normality",
        parts: [
          {
            label: "a)",
            prompt: "Give three checks for multivariate normality.",
            answer: [
              "<b>(1) Univariate marginals</b>: each variable normal — normal Q-Q + Shapiro-Wilk per variable.",
              "<b>(2) Bivariate marginals</b>: all pairwise scatterplots show elliptical contours.",
              "<b>(3) Radial</b>: squared Mahalanobis distances MD² follow χ²ₚ — a χ² Q-Q plot of sorted MD² vs χ²ₚ quantiles should be straight.",
            ],
            math: [{ tex: "\\mathrm{MD}^2(\\mathbf x_i)=(\\mathbf x_i-\\bar{\\mathbf x})^{\\top}\\mathbf S^{-1}(\\mathbf x_i-\\bar{\\mathbf x})\\sim\\chi^2_p" }],
          },
          {
            label: "b)",
            prompt: "What are the limitations, and what fixes non-normality?",
            answer: [
              "The three checks are <b>necessary but not jointly sufficient</b>; the χ² Q-Q plot needs n/p ≥ 5, and formal tests are low-power.",
              "A <b>Box-Cox transformation per variable</b> can bring the data closer to (multivariate) normality; re-check afterwards.",
            ],
          },
        ],
      },
      {
        id: "pr-6",
        number: "P6",
        type: "theory",
        chapters: [{ slug: "univariate", label: "Ch1" }],
        title: "Robustness: breakdown, masking and swamping",
        parts: [
          {
            label: "a)",
            prompt: "Define the breakdown value and give it for the mean, median, IQR and MAD.",
            answer: [
              "The smallest fraction of observations that, replaced by arbitrary values, can drive the estimate arbitrarily far.",
              "Mean &amp; s: 1/n → 0%. Median &amp; MAD: 50% (maximal). IQR &amp; medcouple: 25%.",
            ],
          },
          {
            label: "b)",
            prompt: "Explain masking and swamping and how the robust z-score avoids them.",
            answer: [
              "<b>Masking</b>: outliers inflate x̄ and s so much that they are not flagged. <b>Swamping</b>: that inflation makes regular points look like outliers.",
              "The robust score z = (x − Med)/(1.48·MAD) uses high-breakdown estimates, so up to ~50% contamination it still flags the right points (|z| &gt; 3).",
            ],
            math: [{ tex: "z_i^{\\text{rob}}=\\frac{x_i-\\operatorname{Med}}{1.48\\,\\mathrm{MAD}}" }],
          },
        ],
      },
      {
        id: "pr-7",
        number: "P7",
        type: "theory",
        chapters: [{ slug: "univariate", label: "Ch1" }],
        title: "Standard vs adjusted boxplot",
        parts: [
          {
            label: "a)",
            prompt: "Give the standard boxplot fence and how outliers are flagged.",
            answer: [
              "Fence = [Q₁ − 1.5·IQR, Q₃ + 1.5·IQR]; points beyond it are flagged as outliers.",
              "It is tuned to the normal distribution (~0.7% of normal data fall beyond the fence).",
            ],
            math: [{ tex: "[\\,Q_1-1.5\\,\\mathrm{IQR},\\;Q_3+1.5\\,\\mathrm{IQR}\\,]" }],
          },
          {
            label: "b)",
            prompt: "Why does this fence over-flag skewed data?",
            answer: [
              "For right-skewed data the symmetric fence is too tight on the long-tail side, so it flags many regular points (e.g. a χ²₁ gives ~7.6% above the upper fence) ⇒ false outliers.",
            ],
          },
          {
            label: "c)",
            prompt: "How does the adjusted boxplot fix this (using the medcouple)?",
            answer: [
              "It scales the fence by the medcouple MC (a robust skewness measure). For MC ≥ 0 the fence widens on the skewed side, so natural skew extremes are no longer flagged.",
            ],
            math: [{ tex: "[\\,Q_1-1.5\\,e^{-4\\,\\mathrm{MC}}\\,\\mathrm{IQR},\\;\\;Q_3+1.5\\,e^{3\\,\\mathrm{MC}}\\,\\mathrm{IQR}\\,]" }],
          },
          {
            label: "d)",
            prompt: "What is the breakdown value of these ingredients?",
            answer: [
              "IQR and the medcouple have breakdown 25%; in practice the medcouple loses sensitivity beyond ~10% contamination.",
            ],
          },
        ],
      },
      {
        id: "pr-8",
        number: "P8",
        type: "theory",
        chapters: [{ slug: "bivariate", label: "Ch2" }],
        title: "The Mahalanobis distance",
        parts: [
          {
            label: "a)",
            prompt: "Give the definition.",
            answer: ["Distance from the centre weighted by the inverse covariance."],
            math: [{ tex: "d(\\mathbf x,\\bar{\\mathbf x},\\mathbf S)=\\sqrt{(\\mathbf x-\\bar{\\mathbf x})^{\\top}\\mathbf S^{-1}(\\mathbf x-\\bar{\\mathbf x})}" }],
          },
          {
            label: "b)",
            prompt: "Why an ellipse instead of a circle?",
            answer: [
              "Euclidean distance (S = I) ignores different variances and the correlation, so a circle mis-classifies points along the cloud's long/short axes.",
              "Weighting by S⁻¹ makes equal-distance contours ellipses aligned with the eigenvectors of S (axes ∝ √λⱼ).",
            ],
          },
          {
            label: "c)",
            prompt: "What does sphering do?",
            answer: [
              "z = S^(−1/2)(x − x̄) gives z̄ = 0, S_z = I; in z-space Mahalanobis distance becomes ordinary Euclidean distance (the cloud is a sphere).",
            ],
          },
          {
            label: "d)",
            prompt: "How does it relate to the tolerance ellipse?",
            answer: [
              "Under N_p, d² ~ χ²_p, so {x : d ≤ √χ²_{p,1−α}} is the (1−α) tolerance ellipse. Classical x̄, S are non-robust ⇒ use MCD-based distances for outlier detection.",
            ],
            math: [{ tex: "d^2(\\mathbf X,\\boldsymbol\\mu,\\boldsymbol\\Sigma)\\sim\\chi^2_p" }],
          },
        ],
      },
      {
        id: "pr-9",
        number: "P9",
        type: "theory",
        chapters: [{ slug: "multivariate", label: "Ch3" }],
        title: "Hotelling's T² and confidence regions",
        parts: [
          {
            label: "a)",
            prompt: "Give the statistic and its distribution.",
            answer: ["Squared Mahalanobis distance of x̄ from μ₀, scaled to an F."],
            math: [{ tex: "T^2=n(\\bar{\\mathbf x}-\\boldsymbol\\mu_0)^{\\top}\\mathbf S^{-1}(\\bar{\\mathbf x}-\\boldsymbol\\mu_0),\\qquad \\tfrac{n-p}{(n-1)p}T^2\\sim F_{p,\\,n-p}" }],
          },
          {
            label: "b)",
            prompt: "Give the confidence region for μ.",
            answer: ["The set of μ not rejected by the test — an ellipsoid centred at x̄."],
            math: [{ tex: "\\Big\\{\\boldsymbol\\mu:\\;n(\\bar{\\mathbf x}-\\boldsymbol\\mu)^{\\top}\\mathbf S^{-1}(\\bar{\\mathbf x}-\\boldsymbol\\mu)\\le\\tfrac{(n-1)p}{n-p}F_{p,n-p,\\alpha}\\Big\\}" }],
          },
          {
            label: "c)",
            prompt: "Why use a Bonferroni correction for the individual components?",
            answer: [
              "The marginal CIs form a rectangle that can contradict the ellipse, and running p tests at α inflates the familywise error (1−(1−α)^p).",
              "Bonferroni tests each component at α/p, giving an overall level ≥ 1−α (wider intervals, less power).",
            ],
          },
          {
            label: "d)",
            prompt: "What happens for large n / relaxed normality?",
            answer: ["By the CLT, T² ≈ χ²_p (the F-result needs normality; the χ² approximation needs n/p > 5)."],
          },
        ],
      },
      {
        id: "pr-10",
        number: "P10",
        type: "theory",
        chapters: [{ slug: "pca", label: "Ch4" }],
        title: "Construction and use of principal components",
        parts: [
          {
            label: "a)",
            prompt: "How are PC1 and PC2 defined?",
            answer: [
              "PC1 = the unit-norm direction a maximising var(Xa) — the eigenvector v₁ of S with the largest eigenvalue ℓ₁.",
              "PC2 maximises variance subject to ‖a‖=1 and zero correlation with PC1 — the eigenvector v₂.",
            ],
          },
          {
            label: "b)",
            prompt: "Should you standardise the variables?",
            answer: [
              "PCA is not scale-equivariant: large-variance variables dominate. If units differ, run PCA on the correlation matrix (standardise); centring is irrelevant.",
            ],
          },
          {
            label: "c)",
            prompt: "How do you choose the number of components?",
            answer: ["Scree-plot elbow and/or cumulative variance ≥ 80% (or 90%)."],
          },
          {
            label: "d)",
            prompt: "Distinguish loadings from scores.",
            answer: [
              "Loading vⱼ = the coefficients defining PC j (its direction). Score t_{ik}=vₖᵀ(xᵢ−x̄) = coordinate of observation i on PC k.",
            ],
          },
        ],
      },
      {
        id: "pr-11",
        number: "P11",
        type: "theory",
        chapters: [{ slug: "clustering", label: "Ch5" }],
        title: "k-means versus k-medoids (PAM)",
        parts: [
          {
            label: "a)",
            prompt: "Give the k-means objective.",
            answer: ["Minimise the within-cluster sum of squared Euclidean distances to the cluster centroids."],
            math: [{ tex: "\\sum_{k=1}^K\\sum_{\\mathbf x_i\\in C_k}\\lVert\\mathbf x_i-\\mathbf m_k\\rVert^2" }],
          },
          {
            label: "b)",
            prompt: "Give three limitations of k-means.",
            answer: [
              "Needs quantitative data (Euclidean distance is meaningless for categorical/mixed types).",
              "Needs the actual data matrix — it cannot run on a dissimilarity matrix alone (centroids need coordinates).",
              "Sensitive to outliers (squared distance); also only a local optimum, so use several random starts (nstart).",
            ],
          },
          {
            label: "c)",
            prompt: "Why is PAM more robust?",
            answer: [
              "It uses actual observations as medoids and minimises the sum of unsquared dissimilarities, so a single outlier has far less pull; it also works with any dissimilarity.",
            ],
          },
          {
            label: "d)",
            prompt: "What input does each method need?",
            answer: ["k-means: an n×p quantitative matrix. PAM: either a data matrix or an n×n dissimilarity matrix."],
          },
        ],
      },
      {
        id: "pr-12",
        number: "P12",
        type: "theory",
        chapters: [{ slug: "regression", label: "Ch6" }],
        title: "Gauss-Markov, BLUE and the role of normality",
        parts: [
          {
            label: "a)",
            prompt: "State the Gauss-Markov conditions.",
            answer: ["E[ε]=0 (correct linear mean), constant variance σ² (homoscedastic), uncorrelated errors; plus rank(X)=p+1."],
          },
          {
            label: "b)",
            prompt: "What does BLUE mean and does it require normality?",
            answer: [
              "β̂=(XᵀX)⁻¹Xᵀy is the Best (minimum-variance) Linear Unbiased Estimator of any cᵀβ (Gauss-Markov theorem).",
              "BLUE does NOT require normal errors — only the Gauss-Markov conditions.",
            ],
          },
          {
            label: "c)",
            prompt: "What does adding the normality assumption buy you?",
            answer: [
              "Exact finite-sample distributions: β̂ ~ N(β, σ²(XᵀX)⁻¹), (n−p−1)S²/σ² ~ χ²_{n−p−1}, and β̂ ⫫ S² ⇒ the t- and F-tests are EXACT. β̂ is then also the MLE.",
            ],
          },
          {
            label: "d)",
            prompt: "Give the covariance of β̂.",
            answer: ["Cov(β̂)=σ²(XᵀX)⁻¹, estimated by s²(XᵀX)⁻¹; the diagonal gives se(β̂ⱼ)²."],
          },
        ],
      },
      {
        id: "pr-13",
        number: "P13",
        type: "theory",
        chapters: [{ slug: "model-building", label: "Ch7" }],
        title: "Variable selection",
        parts: [
          {
            label: "a)",
            prompt: "Explain the bias-variance trade-off in selection.",
            answer: [
              "Too few variables ⇒ underfitting (high bias, low variance); too many ⇒ overfitting (low bias, high variance). The optimal model sits between the two.",
            ],
          },
          {
            label: "b)",
            prompt: "Why not just maximise R²?",
            answer: [
              "R² never decreases when a predictor is added, so it always picks the full model. Use adjusted R², Mallows' Cₚ, or AIC, which penalise complexity.",
            ],
          },
          {
            label: "c)",
            prompt: "Give the AIC and how it is used.",
            answer: ["Rewards fit (small SSE) but penalises the number of parameters; lower AIC is better."],
            math: [{ tex: "\\mathrm{AIC}=n\\ln(\\mathrm{SSE}/n)+2(p+1)" }],
          },
          {
            label: "d)",
            prompt: "Name the stepwise directions.",
            answer: [
              "Forward (start empty, add), backward (start full, drop), both (forward stepwise, allows earlier variables to be removed). Categorical factors enter/leave as a block.",
            ],
          },
        ],
      },
      {
        id: "pr-14",
        number: "P14",
        type: "theory",
        chapters: [{ slug: "pca", label: "Ch4" }],
        title: "Robust PCA",
        parts: [
          {
            label: "a)",
            prompt: "Why does classical PCA mask outliers?",
            answer: [
              "The classical loadings are attracted toward the outliers, which reduces those points' apparent orthogonal distance ⇒ they hide (masking).",
            ],
          },
          {
            label: "b)",
            prompt: "How does ROBPCA work at a high level?",
            answer: [
              "It first finds a robust k-dimensional subspace, then applies MCD inside it. For small p with n > 2p you can replace the classical mean/covariance by MCD (PcaCov); for large p, maximise a robust spread (MAD) of the projected scores.",
            ],
          },
          {
            label: "c)",
            prompt: "What changes about scaling?",
            answer: ["When variables must be scaled, use the MAD rather than the SD, so the scaling itself is not distorted by outliers."],
          },
          {
            label: "d)",
            prompt: "Are robust loadings nested?",
            answer: [
              "No — the first two loadings from a k=2 fit generally differ from the first two of a k=10 fit, because the subspace is not built sequentially.",
            ],
          },
        ],
      },
      {
        id: "pr-15",
        number: "P15",
        type: "theory",
        chapters: [{ slug: "clustering", label: "Ch5" }],
        title: "Hierarchical clustering",
        parts: [
          {
            label: "a)",
            prompt: "Contrast AGNES and DIANA.",
            answer: [
              "AGNES is agglomerative (bottom-up): start from singletons, merge the closest clusters. DIANA is divisive (top-down): start from one cluster, recursively split the cluster with the largest diameter.",
            ],
          },
          {
            label: "b)",
            prompt: "Give the three linkage definitions.",
            answer: ["Single = min over cross-pairs; complete = max; average = mean of all cross-pair distances."],
          },
          {
            label: "c)",
            prompt: "What is the dendrogram height and the agglomerative coefficient?",
            answer: [
              "Merge height = the between-cluster dissimilarity at which two clusters joined. The agglomerative coefficient (from the banner widths) ∈ [0,1] summarises the strength of the clustering structure.",
            ],
          },
          {
            label: "d)",
            prompt: "What is chaining?",
            answer: [
              "A single-linkage artefact: one close pair of points glues two clusters together, producing long, straggly clusters and an uninformative dendrogram.",
            ],
          },
        ],
      },
      {
        id: "pr-16",
        number: "P16",
        type: "theory",
        chapters: [{ slug: "regression", label: "Ch6" }],
        title: "Leverage and residual diagnostics",
        parts: [
          {
            label: "a)",
            prompt: "Define the hat matrix and list the leverage properties.",
            answer: ["H = X(XᵀX)⁻¹Xᵀ, ŷ = Hy; symmetric &amp; idempotent; tr(H)=p+1; 0 ≤ hᵢᵢ ≤ 1; common cutoff 2(p+1)/n."],
            math: [{ tex: "\\mathbf H=\\mathbf X(\\mathbf X^{\\top}\\mathbf X)^{-1}\\mathbf X^{\\top},\\qquad h_{ii}\\ge 2(p+1)/n\\;\\Rightarrow\\;\\text{high leverage}" }],
          },
          {
            label: "b)",
            prompt: "How does leverage relate to the Mahalanobis distance of the predictors?",
            answer: ["After mean-centring, hᵢᵢ = 1/n + MD²(xᵢ)/(n−1): leverage grows with the predictor's Mahalanobis distance from x̄."],
          },
          {
            label: "c)",
            prompt: "Why standardise residuals, and what is the cutoff?",
            answer: [
              "Var(eᵢ)=σ²(1−hᵢᵢ) depends on leverage, so divide by s√(1−hᵢᵢ) to compare residuals on one scale; flag |standardised residual| &gt; 2.5.",
            ],
          },
          {
            label: "d)",
            prompt: "Which diagnostic plot checks which assumption?",
            answer: [
              "Residuals-vs-fitted ⇒ linearity &amp; homoscedasticity; normal Q-Q of standardised residuals ⇒ normality; index plot ⇒ independence; Cook's distance ⇒ influence.",
            ],
          },
        ],
      },
      {
        id: "pr-17",
        number: "P17",
        type: "routput",
        chapters: [{ slug: "univariate", label: "Ch1" }],
        title: "Shapiro-Wilk + Box-Cox on a skewed variable",
        context: "A strongly right-skewed positive variable (e.g. blood triglycerides).",
        output: `shapiro.test(x)            # raw
  W = 0.88,  p-value = 2.1e-07
boxcox(lm(x ~ 1))          # grid search
  optimal lambda ~ 0.05    95% CI ~ [-0.10, 0.20]  (includes 0)
shapiro.test(log(x))       # log-transformed
  W = 0.991, p-value = 0.34`,
        parts: [
          {
            label: "a)",
            prompt: "Interpret the raw Shapiro-Wilk result.",
            answer: ["W = 0.88, p ≈ 2×10⁻⁷ ≪ 0.05 ⇒ reject normality; the raw variable is clearly non-normal (right-skewed)."],
          },
          {
            label: "b)",
            prompt: "Which λ would you choose and why?",
            answer: [
              "λ̂ ≈ 0.05 and the 95% CI includes 0, so λ = 0 (the log) is statistically defensible and far more interpretable ⇒ choose the log transform.",
            ],
          },
          {
            label: "c)",
            prompt: "Interpret the post-transformation test.",
            answer: ["W = 0.991, p = 0.34 &gt; 0.05 ⇒ do not reject normality; the log-transformed data are approximately normal."],
          },
        ],
      },
      {
        id: "pr-18",
        number: "P18",
        type: "routput",
        chapters: [{ slug: "bivariate", label: "Ch2" }],
        title: "Pearson vs Spearman with one outlier",
        context: "Two variables with a single clear outlier.",
        output: `cor(x, y, method = "pearson")   = 0.61
cor(x, y, method = "spearman")  = 0.78
# after removing the single outlier:
pearson  = 0.80     spearman = 0.79`,
        parts: [
          {
            label: "a)",
            prompt: "Why is Pearson < Spearman with the outlier present?",
            answer: [
              "Pearson is built from means/variances (0% breakdown) so the off-trend outlier drags the linear correlation down; Spearman uses ranks, so the outlier's influence is bounded.",
            ],
          },
          {
            label: "b)",
            prompt: "What does removing the outlier tell you?",
            answer: [
              "Both rise to ≈0.80 and agree ⇒ the bulk relationship is strongly linear; the single point was influential on Pearson only.",
            ],
          },
          {
            label: "c)",
            prompt: "How would you report this?",
            answer: [
              "Report both; investigate the outlier (error vs genuine). If genuine, prefer the robust Spearman (or a robust correlation); never silently drop points.",
            ],
          },
        ],
      },
      {
        id: "pr-19",
        number: "P19",
        type: "routput",
        chapters: [{ slug: "multivariate", label: "Ch3" }],
        title: "Robust distances from CovMcd",
        context: "Robust analysis of a p = 4 dataset, n = 120.",
        output: `CovMcd(X, alpha = 0.5)
chi-square cutoff:  qchisq(0.975, df = 4) = 11.14   (sqrt = 3.34)
# 8 observations have RD^2 > 11.14
# distance-distance plot: 5 of these have SMALL classical MD (upper-left)`,
        parts: [
          {
            label: "a)",
            prompt: "What is the cutoff used for?",
            answer: ["RD² > χ²_{4,0.975} = 11.14 (RD > 3.34) flags an observation as a multivariate outlier."],
          },
          {
            label: "b)",
            prompt: "Interpret the 5 upper-left points on the distance-distance plot.",
            answer: [
              "Large robust RD but small classical MD ⇒ masked outliers: they distorted x̄ and S so their classical distance stayed small. Only the MCD reveals them.",
            ],
          },
          {
            label: "c)",
            prompt: "Are the n/p constraints satisfied?",
            answer: ["Need n > 2p (and ideally n > 5p): 120 ≫ 8 (and 120 > 20) ⇒ MCD is well-defined and reliable."],
          },
          {
            label: "d)",
            prompt: "Why alpha = 0.5?",
            answer: ["h ≈ n/2 ⇒ 50% breakdown, maximal robustness. Use alpha = 0.75 (25% breakdown) for more efficiency when contamination is light."],
          },
        ],
      },
      {
        id: "pr-20",
        number: "P20",
        type: "routput",
        chapters: [{ slug: "pca", label: "Ch4" }],
        title: "prcomp summary + loadings",
        context: "PCA on 6 standardised car variables.",
        output: `Importance of components:
                         PC1    PC2    PC3    PC4
Proportion of Variance  0.58   0.21   0.10   0.06
Cumulative Proportion   0.58   0.79   0.89   0.95
Loadings (PC1):  BHP 0.50  torque 0.49  weight 0.47  MPG -0.45  height 0.05`,
        parts: [
          {
            label: "a)",
            prompt: "How many components would you retain?",
            answer: ["2 PCs reach 79%, 3 reach 89%; with the scree elbow after PC2, retain 2 (or 3 for ~90%)."],
          },
          {
            label: "b)",
            prompt: "Interpret PC1.",
            answer: [
              "Large positive loadings on BHP, torque, weight and a large negative loading on MPG ⇒ PC1 is a size/power-vs-economy axis.",
            ],
          },
          {
            label: "c)",
            prompt: "What is height's role?",
            answer: [
              "Its PC1 loading ≈ 0.05 ≈ 0 ⇒ height is essentially unrepresented by PC1; it carries unique information and loads on a later PC.",
            ],
          },
        ],
      },
      {
        id: "pr-21",
        number: "P21",
        type: "routput",
        chapters: [{ slug: "pca", label: "Ch4" }],
        title: "Reading a PCA outlier map",
        context: "A robust PCA outlier map (OD vs SD), k = 2, n = 200, with both cutoffs drawn.",
        output: `Most points:  SD < cutoff, OD < cutoff   (bottom-left)
Group A (4 pts):  SD large, OD small        (bottom-right)
Group B (3 pts):  SD small, OD large        (top-left)
Group C (2 pts):  SD large, OD large        (top-right)`,
        parts: [
          {
            label: "a)",
            prompt: "Classify each group.",
            answer: [
              "Bottom-left = regular. A (large SD, small OD) = good leverage points. B (small SD, large OD) = orthogonal outliers. C (both large) = bad leverage points.",
            ],
          },
          {
            label: "b)",
            prompt: "Which group most distorts a classical PCA?",
            answer: ["Group C (bad leverage) — far from the centre and off the subspace; classical loadings would be pulled toward them (and may mask them)."],
          },
          {
            label: "c)",
            prompt: "Why build the map on a robust PCA?",
            answer: [
              "Classical loadings are attracted to the outliers, shrinking their OD and making the map unreliable; a robust subspace avoids this masking.",
            ],
          },
        ],
      },
      {
        id: "pr-22",
        number: "P22",
        type: "routput",
        chapters: [{ slug: "clustering", label: "Ch5" }],
        title: "Silhouette + recovery of known classes",
        context: "PAM clustering; average silhouette width across K and a confusion table vs two known classes.",
        output: `avg silhouette:  K=2 -> 0.55   K=3 -> 0.48   K=4 -> 0.41
                classA  classB
   cluster1       92      11
   cluster2        8      89
Rand index = 0.85`,
        parts: [
          {
            label: "a)",
            prompt: "Which K do you choose?",
            answer: ["K = 2 — it maximises the average silhouette width (0.55), which is in the 'reasonable structure' band (0.51–0.70)."],
          },
          {
            label: "b)",
            prompt: "How well does the clustering recover the classes?",
            answer: [
              "Large diagonal (92, 89) and Rand index 0.85 ⇒ strong agreement: each cluster corresponds mostly to one class, with only ~19 of 200 mismatches.",
            ],
          },
          {
            label: "c)",
            prompt: "What does the silhouette value say about separation?",
            answer: ["0.55 = reasonable but not strong (would need &gt;0.70); some overlap between the clusters."],
          },
        ],
      },
      {
        id: "pr-23",
        number: "P23",
        type: "routput",
        chapters: [{ slug: "regression", label: "Ch6" }],
        title: "Reading a sequential anova(lm) table",
        context: "anova(lm(y ~ x1 + x2 + x3)), n = 100.",
        output: `          Df  Sum Sq  Mean Sq  F value   Pr(>F)
x1         1  240.5   240.5    179.5   <2e-16 ***
x2         1   30.2    30.2     22.5    5.0e-06 ***
x3         1    1.1     1.1      0.82   0.37
Residuals 96  128.6    1.34`,
        parts: [
          {
            label: "a)",
            prompt: "What does x2's Sum Sq represent?",
            answer: [
              "The extra (sequential) sum of squares of x2 given x1: the reduction in SSE from adding x2 to a model that already contains x1.",
            ],
            math: [{ tex: "\\mathrm{SSR}(X_2\\mid X_1)=\\mathrm{SSE}(X_1)-\\mathrm{SSE}(X_1,X_2)" }],
          },
          {
            label: "b)",
            prompt: "Is x3 worth keeping?",
            answer: ["F = 0.82, p = 0.37 &gt; 0.05 ⇒ x3 adds no significant explanatory power given x1, x2; consider dropping it."],
          },
          {
            label: "c)",
            prompt: "What is the residual Mean Sq?",
            answer: ["MSE = σ̂² = 1.34, so the residual standard error s = √1.34 ≈ 1.16."],
          },
          {
            label: "d)",
            prompt: "Why does the order of predictors matter here?",
            answer: ["These are Type I (sequential) sums of squares; reordering x1, x2, x3 changes each variable's extra SS."],
          },
        ],
      },
      {
        id: "pr-24",
        number: "P24",
        type: "routput",
        chapters: [{ slug: "regression", label: "Ch6" }],
        title: "Confidence vs prediction interval",
        context: "A simple linear model with a new point x₀; both interval types requested.",
        output: `(Intercept)  5.20  (se 0.40)
x            2.10  (se 0.15)
Residual standard error: 1.8 on 48 DF
predict(fit, x0, interval = "confidence")  fit 26.2  [25.4, 27.0]
predict(fit, x0, interval = "prediction")  fit 26.2  [22.5, 29.9]`,
        parts: [
          {
            label: "a)",
            prompt: "Interpret the slope.",
            answer: ["+2.10 in y per unit x; t = 2.10/0.15 = 14 ⇒ highly significant."],
          },
          {
            label: "b)",
            prompt: "Why is the prediction interval wider than the confidence interval?",
            answer: [
              "The CI is for the mean response E[y|x₀]; the PI is for a new individual observation and adds the irreducible error variance σ² (the +1 term), so it is wider. Both are centred at 26.2 and widen away from x̄.",
            ],
            math: [{ tex: "\\hat y_0 \\pm t\\,s\\sqrt{\\mathbf x_0^{\\top}(\\mathbf X^{\\top}\\mathbf X)^{-1}\\mathbf x_0 + 1}\\;\\;(\\text{PI}),\\qquad \\text{drop the }+1\\;(\\text{CI})" }],
          },
          {
            label: "c)",
            prompt: "What would make either interval untrustworthy?",
            answer: ["Extrapolation beyond the data range, or violated normality/homoscedasticity — check the residual diagnostics first."],
          },
        ],
      },
      {
        id: "pr-25",
        number: "P25",
        type: "routput",
        chapters: [{ slug: "model-building", label: "Ch7" }],
        title: "VIF + forward AIC selection",
        context: "Full-model VIFs and a forward stepAIC run.",
        output: `vif:  x1 = 14.2   x2 = 12.8   x3 = 2.1   x4 = 1.5
cor(x1, x2) = 0.95
stepAIC (forward) selects:  y ~ x1 + x3 + x4     (AIC 312.4)
   adding x2 ->  AIC 314.1`,
        parts: [
          {
            label: "a)",
            prompt: "Diagnose the multicollinearity.",
            answer: ["x1 (14.2) and x2 (12.8) have VIF &gt; 10 and correlate 0.95 ⇒ a near-collinear pair carrying overlapping information."],
          },
          {
            label: "b)",
            prompt: "How would you handle it?",
            answer: [
              "Drop one of x1/x2 (keep the more interpretable, or the one with higher VIF), refit and re-check that all VIFs fall below 10.",
            ],
          },
          {
            label: "c)",
            prompt: "Interpret the stepAIC result.",
            answer: [
              "Adding x2 raises the AIC (312.4 → 314.1) ⇒ it is not worth the extra parameter; AIC keeps the model without x2, consistent with the collinearity diagnosis.",
            ],
          },
        ],
      },
      {
        id: "pr-26",
        number: "P26",
        type: "routput",
        chapters: [{ slug: "model-building", label: "Ch7" }],
        title: "Leverage, residuals and Cook's distance",
        context: "Influence diagnostics for an n = 60, p = 3 regression.",
        output: `average leverage (p+1)/n = 0.067     cutoff 2(p+1)/n = 0.133
obs 14:  leverage 0.28   std.resid  0.4
obs 39:  leverage 0.05   std.resid  3.6
obs 51:  leverage 0.31   std.resid  3.9
Cook's distance:  obs 51 = 1.6  (> 1),  all others < 0.3`,
        parts: [
          {
            label: "a)",
            prompt: "Classify observations 14, 39 and 51.",
            answer: [
              "obs 14: high leverage, small residual ⇒ good leverage point. obs 39: low leverage, large residual ⇒ vertical outlier. obs 51: high leverage AND large residual ⇒ bad leverage point.",
            ],
          },
          {
            label: "b)",
            prompt: "Which observation is influential?",
            answer: ["obs 51 — Cook's distance 1.6 &gt; 1 ⇒ it strongly influences the fitted coefficients/values."],
          },
          {
            label: "c)",
            prompt: "How would you proceed?",
            answer: [
              "Inspect obs 51 (data error vs genuine), refit without it to gauge its impact, and consider robust regression (LTS) with the regression outlier map, which separates vertical outliers from bad leverage points reliably.",
            ],
          },
        ],
      },
    ],
  },
];
