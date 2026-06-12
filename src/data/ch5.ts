import type { ChapterContent } from "@/lib/types";
import LinkageViz from "@/components/viz/LinkageViz";
import SilhouetteBarsViz from "@/components/viz/SilhouetteBarsViz";

export const ch5: ChapterContent = {
  slug: "clustering",
  visuals: [
    {
      title: "Single vs complete vs average linkage",
      caption:
        "Switch linkage to see exactly which between-cluster distance AGNES uses to decide the next merge — nearest pair, farthest pair, or the mean of all pairs.",
      Component: LinkageViz,
    },
    {
      title: "Silhouette profile & choosing K",
      caption:
        "Vary K and read the silhouette bars. Calibrated to your Project 2 result: K=2 maximises the average width at ≈0.27 (weak structure), with a handful of negative bars.",
      Component: SilhouetteBarsViz,
    },
  ],
  flashcards: [
    {
      id: "agglomerative",
      tag: "AGNES linkage",
      question: "Give the definition of 3 agglomerative clustering methods and discuss their differences.",
      criteria: [
        "AGNES is <b>bottom-up</b>: start with each point as a singleton, repeatedly merge the two clusters with smallest d(Cᵢ,Cⱼ).",
        "<b>Single linkage</b>: d = min over cross-pairs → merges on the nearest pair → <b>chaining</b>, elongated clusters.",
        "<b>Complete linkage</b>: d = max over cross-pairs → <b>compact</b>, small-diameter clusters.",
        "<b>Average linkage</b>: d = mean of all cross-pair distances → a compromise between the two.",
        "Dendrogram merge height = the linkage distance; the <b>agglomerative coefficient</b> (banner widths) summarises structure strength.",
      ],
      trap:
        "Single linkage is the one prone to chaining (one close point glues clusters together) and often gives an uninformative dendrogram; complete linkage forces compact balls even when groups are elongated.",
    },
    {
      id: "kmeans-pam",
      tag: "k-means vs PAM",
      question: "Compare k-means and k-medoids (PAM).",
      criteria: [
        "<b>k-means</b>: minimises Σ‖xᵢ−mₖ‖² to cluster <b>centroids</b>; Lloyd iterates assign→update; needs a quantitative data matrix and Euclidean distance.",
        "Centroids aren't data points; <b>sensitive to outliers</b> (squared distance) and only converges to a <b>local</b> optimum ⇒ use <code>nstart</code>.",
        "<b>PAM / k-medoids</b>: minimises Σ minⱼ d(i,mⱼ) over <b>actual observations</b> (medoids); build + swap algorithm.",
        "PAM works with <b>any dissimilarity matrix</b>, is more <b>robust</b> to outliers, and handles non-Euclidean data.",
        "Both are <b>partitioning</b> methods: K fixed in advance.",
      ],
    },
    {
      id: "silhouette",
      tag: "Silhouette",
      question: "Define the silhouette width and how it is used to choose K.",
      criteria: [
        "a(i) = mean dissimilarity of i to its <b>own</b> cluster; b(i) = mean dissimilarity to the <b>nearest other</b> cluster (the neighbour).",
        "s(i) = (b(i) − a(i)) / max(a(i),b(i)) ∈ [−1,1].",
        "s≈1 well-classified; s≈0 borderline; s<0 likely misassigned.",
        "<b>Average silhouette width</b> = silhouette coefficient: >0.70 strong, 0.51–0.70 reasonable, 0.26–0.50 weak, ≤0.25 none.",
        "Choose K* that <b>maximises the average silhouette width</b>.",
      ],
    },
    {
      id: "dissimilarity",
      tag: "Dissimilarity",
      question: "What axioms define a dissimilarity, and what metrics are used for observations vs variables?",
      criteria: [
        "Axioms: d(i,i)=0, d(i,i')≥0, d(i,i')=d(i',i). The <b>triangle inequality is not required</b>.",
        "Quantitative observations: <b>Euclidean</b> or <b>Manhattan</b>; standardise first (scale-dependent).",
        "Clustering <b>variables</b>: turn correlations into dissimilarities, d = (1−r)/2 or d = 1−|r|.",
        "Input to a clustering algorithm is either an n×p data matrix or an n×n dissimilarity matrix.",
      ],
    },
    {
      id: "diana",
      tag: "DIANA",
      question: "How does divisive clustering (DIANA) differ from agglomerative, and what is the divisive coefficient?",
      criteria: [
        "<b>Top-down</b>: start with all points in one cluster, recursively split the cluster with the largest <b>diameter</b>.",
        "Splits off a 'splinter group': move the point with largest average dissimilarity out, then others that are closer to the splinter.",
        "Reveals dominant structure <b>early</b> — good for large data when only a few big clusters matter.",
        "Dendrogram split height = cluster diameter before division; <b>divisive coefficient</b> (banner) measures structure strength.",
        "Often resembles complete-linkage AGNES.",
      ],
    },
    {
      id: "rand",
      tag: "Rand index",
      question: "What does the Rand index measure and what are its limits?",
      criteria: [
        "Compares two partitions of the same n objects over all C(n,2) pairs.",
        "R = (# agreeing pairs) / C(n,2): a pair agrees if both clusterings put it together, or both apart.",
        "R=1 identical (up to label permutation), R=0 total disagreement; <b>invariant to relabelling</b>.",
        "Used to compare two methods, or a clustering against known labels (with a contingency/confusion table).",
        "The <b>adjusted Rand index</b> corrects for chance agreement.",
      ],
    },
  ],
  rOutputs: [
    {
      id: "silhouette-out",
      title: "pam() + silhouette — choosing K",
      context: "Your Project 2 PAM on the standardised nutrients; average silhouette width across K.",
      source: "Project 2 · Q1.3",
      code: `fviz_nbclust(X.scaled, pam, method = "silhouette", k.max = 10)
pam.opt <- pam(d.eucl, k = 2, diss = TRUE)
pam.opt$silinfo$avg.width      # overall
pam.opt$silinfo$clus.avg.widths # per cluster`,
      output: `silhouette is maximised at  k = 2
cluster sizes:  225   75
overall avg silhouette width:  0.27
per-cluster widths:  cluster1 = 0.24   cluster2 = 0.35
9 observations in cluster 1 have negative s(i)`,
      hotspots: [
        { token: "k = 2", title: "K* = 2", explain: "Average silhouette width is highest at K=2 across the tested values — the best, but not necessarily a strong split.", tone: "accent" },
        { token: "225   75", title: "Unbalanced sizes", explain: "225 vs 75 ≠ the 150/150 biscuits/cakes balance — the natural nutritional structure is NOT the product categories.", tone: "warn" },
        { token: "0.27", title: "Weak structure", explain: "0.26–0.50 band ⇒ 'weak structure'. K=2 is the best choice but the clusters are only moderately separated.", tone: "warn" },
        { token: "cluster2 = 0.35", title: "Tighter small cluster", explain: "Cluster 2 (0.35) is more compact/separated than the broad cluster 1 (0.24).", tone: "good" },
        { token: "9 observations", title: "Borderline points", explain: "9 negative s(i) in cluster 1 lie closer to the neighbouring cluster — assigned unreliably.", tone: "bad" },
      ],
      interpretation: [
        "K=2 maximises the silhouette, but the overall width <b>0.27</b> is only 'weak structure' — don't claim a clean two-group split.",
        "The <b>225/75</b> sizes already show the nutritional grouping is one small subgroup vs the rest, not biscuits vs cakes.",
        "Cluster 2 (0.35) is tighter than cluster 1 (0.24); 9 negative silhouettes sit on the boundary.",
      ],
      takeaway: "Pick K by the silhouette peak, but report the band: 0.27 = weak, so interpret the clusters cautiously.",
    },
    {
      id: "rand-out",
      title: "Rand index — PAM vs average linkage vs labels",
      context: "Your Project 2: compare PAM and average-linkage AGNES (both cut at K=2) against the true biscuits/cakes labels.",
      source: "Project 2 · Q1.4",
      code: `rand.index(as.numeric(y_labels), clus.pam)   # PAM
rand.index(as.numeric(y_labels), clus.hc)    # average linkage
table(true = y_labels, pam = clus.pam)`,
      output: `Rand index  PAM            = 0.617
Rand index  average linkage = 0.516

         pam: 1   2
biscuits   149   1
cakes       76  74`,
      hotspots: [
        { token: "0.617", title: "PAM Rand index", explain: "PAM recovers the categories a bit better than hierarchical. Still far from 1 — the clusters aren't the labels.", tone: "accent" },
        { token: "0.516", title: "Average-linkage Rand", explain: "Lower: cutting the average-linkage dendrogram at K=2 just splits off a tiny dissimilar group (chaining-like).", tone: "warn" },
        { token: "149   1", title: "Biscuits almost all in cluster 1", explain: "149/150 biscuits land in cluster 1 — PAM found a 'biscuit-like' cluster.", tone: "good" },
        { token: "76  74", title: "Cakes split ~50/50", explain: "Cakes are split 76/74 across clusters ⇒ PAM does NOT separate cakes from biscuits; many cakes look biscuit-like nutritionally.", tone: "bad" },
      ],
      interpretation: [
        "<b>PAM (0.617) &gt; average linkage (0.516)</b>: PAM fits the biscuits/cakes split a little better.",
        "But neither recovers the categories: cakes are split ~50/50, so the clusters reflect a <b>nutritional</b> grouping (one small subgroup vs the rest), not the product label.",
        "This matches Q1.3: the silhouette-optimal 225/75 split ≠ the 150/150 label balance.",
      ],
      takeaway: "Compare methods with the Rand index, but read the contingency table — a 0.6 Rand with split cakes means 'not the labels'.",
    },
  ],
  formulas: [
    {
      title: "Dissimilarity",
      items: [
        { tex: "d(i,i')=\\lVert \\mathbf{x}_i-\\mathbf{x}_{i'}\\rVert_2=\\sqrt{\\sum_{j=1}^p (x_{ij}-x_{i'j})^2}", label: "Euclidean", note: "standardise first" },
        { tex: "d(i,i')=\\sum_{j=1}^p |x_{ij}-x_{i'j}|", label: "Manhattan", note: "city-block" },
        { tex: "d(j,j')=\\tfrac{1-r_{jj'}}{2}\\quad\\text{or}\\quad 1-|r_{jj'}|", label: "Variable dissimilarity", note: "from correlations" },
      ],
    },
    {
      title: "Partitioning & linkage",
      items: [
        { tex: "\\sum_{k=1}^K \\sum_{\\mathbf{x}_i\\in C_k}\\lVert \\mathbf{x}_i-\\mathbf{m}_k\\rVert^2", label: "k-means objective", note: "centroids; outlier-sensitive" },
        { tex: "\\sum_{i=1}^n \\min_{j=1,\\dots,K} d(i,m_j)", label: "k-medoids (PAM)", note: "medoids; any dissimilarity" },
        { tex: "d_{\\text{single}}=\\min_{i\\in C_i,i'\\in C_j} d,\\;\\; d_{\\text{complete}}=\\max\\, d,\\;\\; d_{\\text{average}}=\\overline{d}", label: "AGNES linkages", note: "single chains, complete compact" },
      ],
    },
    {
      title: "Validation",
      items: [
        { tex: "s(i)=\\frac{b(i)-a(i)}{\\max\\{a(i),b(i)\\}}\\in[-1,1]", label: "Silhouette width", note: ">0.5 reasonable, >0.7 strong" },
        { tex: "R=\\frac{\\#\\text{ agreeing pairs}}{\\binom{n}{2}}", label: "Rand index", note: "1 = identical partitions" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "Cluster analysis of snacks",
      source: "Project 2 · Part 1",
      bullets: [
        "Standardise (justify with variances); compute <b>Euclidean and Manhattan</b> dissimilarities, visualise as heatmaps, compare.",
        "Pick K* by <b>silhouette</b>; run <b>PAM</b> and <b>average-linkage</b> hierarchical; compare to labels via contingency table / <b>Rand index</b> (only place labels may be used).",
        "Joint observation+variable heatmap (<code>pheatmap</code>) to read which nutrients drive each cluster.",
      ],
    },
    {
      heading: "Linkage & validation patterns",
      source: "Exercises · Ch5",
      bullets: [
        "<code>agnes</code> with single/complete/average; read the dendrogram + agglomerative coefficient; <code>cutree(., k)</code>.",
        "<code>clusplot</code> / <code>fviz_cluster</code> on PCA scores with tolerance or convex-hull ellipses.",
        "Single linkage → chaining (uninformative); complete → compact; average → compromise.",
      ],
    },
  ],
};
