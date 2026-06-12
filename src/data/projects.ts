export interface ProjectStep {
  q: string;
  title: string;
  chapter: string; // slug
  chapterLabel: string;
  did: string;
  result: string; // HTML allowed
}

export interface ProjectPart {
  name: string;
  steps: ProjectStep[];
}

export interface ProjectDef {
  id: string;
  title: string;
  scope: string;
  chapters: string;
  dataset: string;
  sampling: string;
  parts: ProjectPart[];
}

export const PROJECTS: ProjectDef[] = [
  {
    id: "project-1",
    title: "Project 1 — EDA, robustness & PCA",
    scope: "Chapters 1–4",
    chapters: "Univariate · Bivariate · Multivariate · PCA",
    dataset: "Sweets dataset — 8 nutritional variables. Individual sample of 200 obs (seed 0880800), split 125 train / 75 validation.",
    sampling: "X = nutrient matrix; one random product category drawn via rmultinom, then 200 obs sampled.",
    parts: [
      {
        name: "Part 1 — Exploratory analysis & normality",
        steps: [
          {
            q: "Q1",
            title: "EDA: histograms, Q-Q plots, scatterplots",
            chapter: "univariate",
            chapterLabel: "Ch1",
            did: "Histograms + normal Q-Q plots for all 8 variables; pairwise scatterplot matrix. No data changes.",
            result:
              "energy_kcal, carbohydrates, sugars look ~normal; water, dietary_fibres, Na clearly right-skewed (Q-Q upper tails curve away). Strong correlations: water↔energy negative, carbs↔fat negative, energy↔fat positive, satfat↔fat positive. A few isolated points hint at outliers.",
          },
          {
            q: "Q2",
            title: "Normality of sugars & dietary_fibres + Box-Cox",
            chapter: "univariate",
            chapterLabel: "Ch1",
            did: "Shapiro-Wilk on both; Box-Cox (with +1 shift) on the skewed one; re-tested normality.",
            result:
              "sugars W=0.990, p=0.161 ⇒ keep as-is. dietary_fibres W=0.782 (p≈0) ⇒ Box-Cox lifted W to 0.969 (beat log's 0.960). Q-Q shows a staircase from tied discrete values; central mass now ~normal, carried forward.",
          },
        ],
      },
      {
        name: "Part 2 — Robust distances & PCA",
        steps: [
          {
            q: "Q3",
            title: "Tolerance ellipses (classical + MCD) & distance-distance plot",
            chapter: "multivariate",
            chapterLabel: "Ch3",
            did: "carbs × fat scatter with 99% classical ellipse + MCD ellipses (50% & 25% breakdown); distance-distance plot with cutoff √χ²₂,₀.₉₉ = 3.03.",
            result:
              "Classical and both MCD ellipses nearly coincide; distance-distance points sit on the diagonal with only 1 point upper-left ⇒ no masking. Conclusion: classical estimators are adequate for this bivariate relationship.",
          },
          {
            q: "Q4",
            title: "Classical PCA on the training set",
            chapter: "pca",
            chapterLabel: "Ch4",
            did: "Standardised PCA (correlation matrix); scree + cumulative variance; variable–PC correlations; biplots of the first three components.",
            result:
              "Standardise (energy ~400 vs Na ~0.04). Elbow at PC3, cumulative ≈79% (k=3; 4 PCs → 90%). PC1 = fat/energy vs carbohydrates, PC2 = Na/carbs vs water/sugar/fibre, PC3 = fibre/Na vs sugar. Obs 34 & 85 extreme on PC2.",
          },
          {
            q: "Q5",
            title: "Robust PCA outlier map (train + validation)",
            chapter: "pca",
            chapterLabel: "Ch4",
            did: "PcaHubert (k=3, scaled); projected validation data onto the robust subspace; OD-vs-SD outlier map with both sets, distinct symbols.",
            result:
              "Four quadrants: most points regular; several orthogonal outliers (high OD, low SD), a few good leverage points, and 1 bad leverage point (high both) that would tilt classical PCA. Outliers appear in both train and validation ⇒ a general pattern, e.g. unusual fat+sugar combos.",
          },
        ],
      },
    ],
  },
  {
    id: "project-2",
    title: "Project 2 — Clustering & regression",
    scope: "Chapters 5–7",
    chapters: "Cluster Analysis · Regression · Model Building",
    dataset: "Sweets dataset — balanced 300 obs (150 biscuits + 150 cakes, seed 0880800). Regression split: 200 train / 100 validation.",
    sampling: "Numeric matrix X for clustering; labels held out for evaluation only.",
    parts: [
      {
        name: "Part 1 — Cluster analysis",
        steps: [
          {
            q: "1.1",
            title: "Standardisation decision",
            chapter: "clustering",
            chapterLabel: "Ch5",
            did: "Compared variable scales/variances via summary + boxplots; standardised to mean 0, sd 1.",
            result:
              "energy_kcal 165–615 (sd≈85) vs Na <1 (sd≈0.12): without scaling, Euclidean/Manhattan distance is dominated by energy. Standardise ⇒ all variables comparable.",
          },
          {
            q: "1.2",
            title: "Euclidean vs Manhattan dissimilarity heatmaps",
            chapter: "clustering",
            chapterLabel: "Ch5",
            did: "daisy() for both metrics; heatmaps with a shared average-linkage ordering; correlated the distance vectors.",
            result:
              "Almost identical block structure; magnitudes differ (Euclidean ≤10.8, Manhattan ≤25.4) but cor(d.eucl, d.manh) ≈ 0.97 ⇒ the metric choice does not change the structure: one small subgroup vs a larger diffuse group.",
          },
          {
            q: "1.3",
            title: "Optimal K via silhouette",
            chapter: "clustering",
            chapterLabel: "Ch5",
            did: "fviz_nbclust over K; PAM at the best K; silhouette plot.",
            result:
              "K*=2 (sizes 225/75), overall avg silhouette width ≈0.27 ⇒ weak structure. Cluster 2 tighter (0.35) than cluster 1 (0.24); 9 negative s(i). The 225/75 split ≠ the 150/150 labels.",
          },
          {
            q: "1.4",
            title: "PAM vs average linkage vs true labels",
            chapter: "clustering",
            chapterLabel: "Ch5",
            did: "PAM and average-linkage AGNES at K=2; contingency tables + Rand index vs labels; dendrogram.",
            result:
              "Rand: PAM 0.617 &gt; average linkage 0.516. PAM puts 149/150 biscuits in cluster 1 but splits cakes 76/74 ⇒ neither recovers the categories; the structure is nutritional, not biscuit-vs-cake.",
          },
          {
            q: "1.5",
            title: "Joint observation + variable heatmap",
            chapter: "clustering",
            chapterLabel: "Ch5",
            did: "pheatmap with rows = Euclidean clustering, columns = correlation dissimilarity d=(1−r)/2.",
            result:
              "Variable dendrogram is nutritionally sensible: water separates off (r=−0.92 with energy), energy/fat/satfat group together, carbs/sugars/fibres form a carb group, Na stands alone. A small water-rich, low-energy row group ↔ the subgroup PAM isolated.",
          },
        ],
      },
      {
        name: "Part 2 — Multiple linear regression",
        steps: [
          {
            q: "2.1",
            title: "EDA & transformation decision",
            chapter: "regression",
            chapterLabel: "Ch6",
            did: "Checked response distribution + predictor skew; decided on transforms.",
            result:
              "energy_kcal slightly left-skewed (≈−0.9), a few low values 175–205. Kept raw scale — the linear model assumes normal errors, not a normal response; checked influence later instead. No predictor transformed at this stage.",
          },
          {
            q: "2.2",
            title: "Full model: coefficients, R², overall F",
            chapter: "regression",
            chapterLabel: "Ch6",
            did: "lm(energy_kcal ~ .) on all nutrients + labels.",
            result:
              "R²=0.9997, F=7.4e4 (p&lt;2.2e-16). water (t=−46.4) & fat (t=54.6) dominate; but carbs non-significant (p=0.36) and dietary_fibres has a negative sign ⇒ first signs of multicollinearity.",
          },
          {
            q: "2.3",
            title: "VIF check & simplification",
            chapter: "model-building",
            chapterLabel: "Ch7",
            did: "VIF on the full model; dropped the worst variable; re-checked.",
            result:
              "VIF water 139.5, carbs 95.2, fat 40.5 (composition ≈100 g). Dropping water ⇒ all VIFs &lt;10 (max ≈2.4), R² stays 0.996, carbs t=83.9, fibres flips to +13.3, labels becomes significant (p=5.9e-6).",
          },
          {
            q: "2.4",
            title: "Forward selection (AIC) + ANOVA",
            chapter: "model-building",
            chapterLabel: "Ch7",
            did: "stepAIC forward within the no-water set; ANOVA vs reduced & full; AIC comparison.",
            result:
              "Selected 5 predictors (fat, carbs, fibres, labels, satfat); dropped sugars & Na. fwd vs reduced F=0.39 (p=0.68, n.s.); fwd vs full significant (water carries signal) but kept the simpler model for stability. AIC: fwd 1267 &lt; reduced 1270; full 770.",
          },
          {
            q: "2.5",
            title: "Residual analysis & influence",
            chapter: "regression",
            chapterLabel: "Ch6",
            did: "Residuals-vs-fitted, normal Q-Q, leverage, Cook's distance, index plot; Shapiro on residuals; transform robustness check.",
            result:
              "Residuals structureless, Q-Q straight, Shapiro p=0.68; 3 standardised residuals just past ±2.58, leverage up to 0.25, Cook's max ≈0.38 (&lt;1) ⇒ none influential. Re-running with transformed predictors made AIC, adj-R² and validation RMSE all worse ⇒ keep the raw model.",
          },
          {
            q: "2.6",
            title: "Validation RMSE & predictive performance",
            chapter: "model-building",
            chapterLabel: "Ch7",
            did: "Predicted energy on the 100-obs validation set; compared to training RMSE; predicted-vs-observed plot.",
            result:
              "Validation RMSE 6.17 vs training 5.55 kcal/100g ⇒ close, so it generalises (no overfitting). RMSE ≈1.5% of the energy range; predicted-vs-observed points lie tightly on the diagonal for both categories.",
          },
        ],
      },
    ],
  },
];
