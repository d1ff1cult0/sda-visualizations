import type { ChapterMeta } from "@/lib/types";

export const CHAPTERS: ChapterMeta[] = [
  {
    slug: "univariate",
    number: 1,
    title: "Univariate Data",
    blurb: "EDA, robustness, MLE, normality & the mean",
    methods: ["Box-Cox", "MAD / robust z", "Adjusted boxplot", "Q-Q plot", "MLE", "Breakdown value", "t-test / CI"],
  },
  {
    slug: "bivariate",
    number: 2,
    title: "Bivariate Data",
    blurb: "Covariance, correlation & the bivariate normal",
    methods: ["Mahalanobis", "Pearson vs Spearman", "Tolerance ellipse", "Bivariate normal", "Affine equivariance"],
  },
  {
    slug: "multivariate",
    number: 3,
    title: "Multivariate Data",
    blurb: "Location/scatter, multicollinearity, MCD, Hotelling",
    methods: ["MCD", "Condition index", "Multivariate normality", "Hotelling T²", "Bonferroni", "Distance-distance plot"],
  },
  {
    slug: "pca",
    number: 4,
    title: "Principal Component Analysis",
    blurb: "Dimension reduction, scaling, outlier map",
    methods: ["Loadings & scores", "Scree plot", "OD vs SD outlier map", "Robust PCA (ROBPCA)", "SVD", "Biplot"],
  },
  {
    slug: "clustering",
    number: 5,
    title: "Cluster Analysis",
    blurb: "Dissimilarity, partitioning, hierarchy, validation",
    methods: ["k-means", "PAM", "AGNES linkage", "DIANA", "Silhouette", "Rand index"],
  },
  {
    slug: "regression",
    number: 6,
    title: "Linear Regression & Inference",
    blurb: "LS estimator, ANOVA, inference, diagnostics",
    methods: ["LS / BLUE", "ANOVA table", "Partial F-test", "Leverage / hat matrix", "R²", "Prediction interval"],
  },
  {
    slug: "model-building",
    number: 7,
    title: "Model Building",
    blurb: "Transforms, VIF, selection, validation, LTS",
    methods: ["Box-Cox", "VIF", "Forward / AIC", "Cross-validation", "Cook's distance", "LTS", "Regression outlier map"],
  },
];

export function chapterBySlug(slug: string) {
  return CHAPTERS.find((c) => c.slug === slug);
}
