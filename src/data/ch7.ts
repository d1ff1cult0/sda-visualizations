import type { ChapterContent } from "@/lib/types";
import RegressionOutlierMap from "@/components/viz/RegressionOutlierMap";
import BiasVarianceViz from "@/components/viz/BiasVarianceViz";

export const ch7: ChapterContent = {
  slug: "model-building",
  visuals: [
    {
      title: "The regression outlier map",
      caption:
        "Standardised LTS residual vs robust (MCD) distance in predictor space. The four regions separate vertical outliers, good leverage, bad leverage and regular points. Hover any point.",
      Component: RegressionOutlierMap,
    },
    {
      title: "Bias-variance tradeoff",
      caption:
        "Training error always falls; validation error is U-shaped. The optimum sits at your Project 2 forward-AIC model — 5 predictors, training 5.55 vs validation 6.17 kcal/100g.",
      Component: BiasVarianceViz,
    },
  ],
  flashcards: [
    {
      id: "multicollinearity-why",
      tag: "Multicollinearity",
      question: "Explain why it is important to reduce multicollinearity in regression.",
      criteria: [
        "Near-linear dependence among predictors makes XᵀX <b>ill-conditioned</b> ⇒ numerically unstable normal equations.",
        "<b>Inflated variances</b>: Var(β̂ⱼ) = σ²/((n−1)s²ⱼ)·VIFⱼ ⇒ large standard errors, wide CIs, small |t|, large p — coefficients look non-significant even when the overall F is significant.",
        "<b>Unstable & uninterpretable</b> coefficients: signs/magnitudes swing wildly with which other variables are in the model; you can't vary one predictor holding others fixed.",
        "Adding a collinear variable gives almost no extra sum of squares.",
        "Detect with the <b>condition number</b> κ=√(λ₁/λ<sub>p</sub>) (>30 strong) and <b>VIF</b>ⱼ=1/(1−R²ⱼ) (>10 strong); remedy by dropping variables, centring polynomials, or PCR/ridge/LASSO.",
      ],
      trap:
        "Multicollinearity does NOT bias β̂ or hurt prediction within the data range — it wrecks <i>interpretation</i> and inference on individual coefficients. Don't claim it biases the fit.",
    },
    {
      id: "boxcox-reg",
      tag: "Box-Cox (response)",
      question: "When and how do you transform in a regression model?",
      criteria: [
        "Residual plots showing non-constant variance or non-normal errors motivate a transform.",
        "Box-Cox on the <b>response</b>: g<sub>λ</sub>(y) chosen by maximising the profile log-likelihood (grid search), CI from the likelihood ratio.",
        "Prefer transforming <b>predictors</b> first — a response transform changes both the error distribution <i>and</i> the Y–X relationship, and complicates interpretation.",
        "After a log response (λ=0), the model is multiplicative on the median: Med[Y|x] = exp(β₀)·exp(β₁x₁)…",
        "Beware extrapolation: bounded transforms (e.g. −1/√y) can give impossible predicted values outside the data range.",
      ],
    },
    {
      id: "vif",
      tag: "VIF",
      question: "Define the variance inflation factor and how to use it.",
      criteria: [
        "VIFⱼ = 1/(1−R²ⱼ) where R²ⱼ is from regressing Xⱼ on all other predictors; equals (R⁻¹ₓₓ)ⱼⱼ.",
        "VIFⱼ tells how much Var(β̂ⱼ) is inflated by collinearity vs orthogonal predictors.",
        "<b>VIF > 10</b> (or mean VIF ≫ 1) ⇒ strong multicollinearity.",
        "Polynomial terms (x, x²) cause high VIFs — <b>mean-centre</b> the variable first to fix it.",
        "Remedy: drop the offending variable and refit, or use PCR/ridge/LASSO.",
      ],
    },
    {
      id: "selection",
      tag: "Variable selection",
      question: "Compare all-subsets, stepwise, and the criteria (adjusted R², AIC) for variable selection.",
      criteria: [
        "Goal: <b>bias–variance trade-off</b> — too few variables underfit (bias), too many overfit (variance).",
        "<b>All-subsets</b> (regsubsets): 2ᵏ models; rank by <b>adjusted R²</b> (≡ minimising MSE) or Mallows' Cₚ — NOT raw R² (always picks the full model).",
        "<b>Stepwise</b>: forward (add), backward (drop), or both; guided by <b>AIC = n·ln(SSE/n) + 2(p+1)</b> — rewards fit, penalises parameters; lower is better.",
        "Forward/both let an early variable be dropped later; categorical factors are added/removed as a <b>block</b>.",
        "Re-check VIFs after selection — collinearity can persist.",
      ],
    },
    {
      id: "validation",
      tag: "Validation",
      question: "How do you assess predictive performance and guard against overfitting?",
      criteria: [
        "Split into training / validation; RMSEP on the validation set vs in-sample RMSE. RMSEP ≫ RMSE ⇒ overfitting.",
        "<b>m-fold cross-validation</b>: average RMSEP over held-out folds (RMSEP<sub>cv</sub>).",
        "<b>LOOCV / PRESS</b> = Σ(yᵢ−ŷ<sub>(i)</sub>)² with the shortcut deleted residual eᵢ/(1−h<sub>ii</sub>) — no refitting needed.",
        "PRESS/n estimates the prediction MSE for a new observation; AIC tends to agree with LOOCV for large n.",
        "A good model has RMSEP close to its training RMSE.",
      ],
    },
    {
      id: "cooks-lts",
      tag: "Cook's distance / LTS",
      question: "Classify regression observations and contrast classical diagnostics with LTS.",
      criteria: [
        "Four types: <b>regular</b>; <b>vertical outlier</b> (typical x, large residual); <b>good leverage</b> (outlying x, fits model); <b>bad leverage</b> (outlying x + large residual).",
        "Classical: studentised (deleted) residuals dᵢ ~ t<sub>n−p−2</sub>; leverage cutoff 2(p+1)/n; <b>Cook's distance</b> Dᵢ = eᵢ²/((p+1)s²)·h<sub>ii</sub>/(1−h<sub>ii</sub>)², rule of thumb Dᵢ>1.",
        "These rely on the non-robust LS fit ⇒ multiple/clustered outliers can <b>mask</b> each other (deleting one barely changes the fit).",
        "<b>LTS</b> is robust (breakdown ≤50%): the <b>regression outlier map</b> plots standardised LTS residuals vs MCD robust distances to separate the four types reliably.",
      ],
    },
  ],
  rOutputs: [
    {
      id: "vif-out",
      title: "vif() — your full-model multicollinearity",
      context: "Variance inflation factors for the full energy model, before and after dropping water.",
      source: "Project 2 · Q2.3",
      code: `vif(full.fit)                       # full model
reduced.fit <- update(full.fit, . ~ . - water)
vif(reduced.fit)                    # after dropping water`,
      output: `Full model VIFs:
water  carbohydrates_available  fat_total  others
139.5         95.2                40.5       < 5

After dropping water:  max VIF ≈ 2.4   (carbohydrates_available)`,
      hotspots: [
        { token: "139.5", title: "water — extreme VIF", explain: "Var(β̂_water) inflated 139× ⇒ R²_water = 1−1/139.5 = 0.993. water ≈ 100 − carbs − fat − protein, so it's almost a linear combo. Drop it.", tone: "bad" },
        { token: "95.2", title: "carbohydrates VIF", explain: "Also severe — part of the per-100 g composition constraint. This is why its slope was non-significant in Q2.2.", tone: "bad" },
        { token: "40.5", title: "fat_total VIF", explain: ">10 in the full model, but it's the strongest predictor; it drops below 5 once water is removed.", tone: "warn" },
        { token: "max VIF ≈ 2.4", title: "After removing water", explain: "Dropping the single worst variable brings ALL VIFs below 10 (max ≈ 2.4) — no further removal needed. R² stays 0.996.", tone: "good" },
      ],
      interpretation: [
        "Three VIFs ≫ 10 (<b>water 139.5, carbs 95.2, fat 40.5</b>) confirm the composition constraint water + carbs + fat ≈ 100 g.",
        "This inflated standard errors and produced the non-significant carbs slope and negative fibre slope in Q2.2.",
        "Dropping the <b>single worst</b> variable (water) drops every VIF below 10 (max 2.4); R² barely moves (0.9997 → 0.996).",
        "Bonus: removing water makes coefficients interpretable again — carbs t=83.9, fibres flips to +13.3, and labels becomes significant (p=5.9e-6).",
      ],
      takeaway: "Drop the highest-VIF variable, re-check: one removal (water) fixed all collinearity with almost no loss of fit.",
    },
    {
      id: "stepaic-out",
      title: "stepAIC() — your forward selection",
      context: "Forward selection by AIC within the reduced set (after dropping water), then ANOVA comparisons.",
      source: "Project 2 · Q2.4",
      code: `fwd.fit <- stepAIC(null.fit, scope = list(lower=null.fit, upper=reduced.fit),
                   direction = "forward")
anova(fwd.fit, reduced.fit)   # fwd vs reduced
anova(fwd.fit, full.fit)      # fwd vs full
AIC(fwd.fit, reduced.fit, full.fit)`,
      output: `Selected: energy ~ fat_total + carbohydrates_available +
                   dietary_fibres + labels + fatty_acids_saturated
   (dropped: sugars, Na)            R2 = 0.996

fwd vs reduced:  F = 0.39,  p = 0.68     (not significant)
fwd vs full:     F = 721.7, p < 2.2e-16  (significant)

AIC:   fwd = 1267    reduced = 1270    full = 770`,
      hotspots: [
        { token: "dropped: sugars, Na", title: "What AIC removes", explain: "The two predictors already non-significant in the reduced model. AIC keeps 5: fat, carbs, fibres, labels, saturated fat.", tone: "violet" },
        { token: "F = 0.39,  p = 0.68", title: "fwd vs reduced (n.s.)", explain: "Partial F-test: dropping sugars & Na does NOT significantly hurt the fit ⇒ prefer the simpler forward model.", tone: "good" },
        { token: "F = 721.7, p < 2.2e-16", title: "fwd vs full (significant)", explain: "The full model fits significantly better — but only because of water, which we removed for being severely collinear (VIF 139).", tone: "warn" },
        { token: "fwd = 1267", title: "AIC of forward model", explain: "Lower than the reduced model (1270) ⇒ AIC prefers the 5-predictor model over the 7-predictor reduced one.", tone: "good" },
        { token: "full = 770", title: "AIC of full model — lowest", explain: "Statistically lowest (water adds real predictive info), but the full model is discarded for interpretability/stability (multicollinearity).", tone: "bad" },
      ],
      interpretation: [
        "Forward AIC (within the no-water set) keeps <b>5 predictors</b>: fat, carbs, fibres, labels, saturated fat; drops sugars & Na.",
        "fwd vs reduced: <b>F=0.39, p=0.68</b> ⇒ dropping sugars/Na is justified; AIC agrees (1267 &lt; 1270).",
        "fwd vs full: significant (F=721.7) because water carries real signal — but we keep the simpler model for <b>interpretable, stable</b> coefficients and low VIF.",
        "Final choice trades a sliver of fit for far better conditioning — the right call when the goal is explanation.",
      ],
      takeaway: "AIC + partial F pick the 5-predictor model; the full model wins statistically only via the collinear water variable.",
    },
    {
      id: "rmse-val",
      title: "Validation RMSE — generalisation check",
      context: "Predict energy on the held-out validation set; compare to training RMSE.",
      source: "Project 2 · Q2.6",
      code: `preds <- predict(final.fit, newdata = myvalidationdata)
sqrt(mean((myvalidationdata$energy_kcal - preds)^2))   # validation
sqrt(mean(residuals(final.fit)^2))                     # training`,
      output: `validation RMSE = 6.17 kcal/100g
training   RMSE = 5.55 kcal/100g
energy range (validation) ≈ 165 – 565   ->  RMSE ≈ 1.5% of range`,
      hotspots: [
        { token: "validation RMSE = 6.17", title: "Out-of-sample error", explain: "√mean((y−ŷ)²) on data never used to fit. The honest estimate of prediction error.", tone: "accent" },
        { token: "training   RMSE = 5.55", title: "In-sample error", explain: "Always optimistic (the model saw this data). RMSE = √(SSE/n).", tone: "accent" },
        { token: "1.5% of range", title: "Practically tiny", explain: "6.17 over a ~400-wide range ⇒ very accurate, because energy is largely determined by composition.", tone: "good" },
      ],
      interpretation: [
        "Validation 6.17 ≈ training 5.55 ⇒ <b>small gap</b>, so the model <b>generalises</b> and is not overfitting (a much larger validation RMSE would signal overfit).",
        "RMSE is ~1.5% of the energy range ⇒ predictions are very accurate.",
        "Predicted-vs-observed points lie tightly on the diagonal for both biscuits and cakes, with no category bias.",
      ],
      takeaway: "Validation RMSE close to training RMSE = good generalisation; the large gap is what flags overfitting.",
    },
  ],
  formulas: [
    {
      title: "Multicollinearity",
      items: [
        { tex: "\\mathrm{VIF}_j=\\frac{1}{1-R_j^2}=(\\mathbf{R}_{xx}^{-1})_{jj}", label: "Variance inflation factor", note: ">10 ⇒ strong; R²ⱼ from regressing Xⱼ on the rest" },
        { tex: "\\operatorname{Var}(\\hat\\beta_j)=\\frac{\\sigma^2}{(n-1)s_j^2}\\,\\mathrm{VIF}_j", label: "Inflated slope variance", note: "wider CIs, smaller |t|" },
        { tex: "\\kappa=\\sqrt{\\lambda_1/\\lambda_p}>30", label: "Condition number", note: "scale-free, on R_xx" },
      ],
    },
    {
      title: "Selection & validation",
      items: [
        { tex: "\\mathrm{AIC}=n\\ln\\!\\big(\\mathrm{SSE}/n\\big)+2(p+1)", label: "Akaike information criterion", note: "lower is better" },
        { tex: "R^2_a=1-\\frac{\\mathrm{SSE}/(n-p-1)}{\\mathrm{SST}/(n-1)}", label: "Adjusted R²", note: "all-subsets criterion" },
        { tex: "\\mathrm{PRESS}=\\sum_{i=1}^n\\Big(\\frac{e_i}{1-h_{ii}}\\Big)^2,\\qquad \\mathrm{RMSEP}=\\sqrt{\\tfrac1{n_v}\\textstyle\\sum (y_i-\\hat y_i)^2}", label: "LOOCV & validation error", note: "RMSEP ≈ RMSE ⇒ no overfit" },
      ],
    },
    {
      title: "Robust regression & influence",
      items: [
        { tex: "\\hat{\\boldsymbol\\beta}_{\\text{LTS}}=\\arg\\min_{\\boldsymbol\\beta}\\sum_{i=1}^{h}\\big(r^2(\\boldsymbol\\beta)\\big)_{(i)}", label: "Least Trimmed Squares", note: "breakdown ≤ 50%" },
        { tex: "D_i=\\frac{e_i^2}{(p+1)s^2}\\cdot\\frac{h_{ii}}{(1-h_{ii})^2}", label: "Cook's distance", note: "influence; rule Dᵢ>1" },
      ],
    },
  ],
  projectNotes: [
    {
      heading: "VIF check & model simplification",
      source: "Project 2 · Q2.3–2.4",
      bullets: [
        "Compute <b>VIF</b> on the full model; if any >10, drop/handle the collinear macronutrients and refit.",
        "<b>Forward selection by AIC</b> (<code>stepAIC</code>); compare the selected model to the full one with an <b>ANOVA</b> partial F-test.",
        "Report which variables are retained and why (parsimony + reduced multicollinearity).",
      ],
    },
    {
      heading: "Validation RMSE & robustness",
      source: "Project 2 · Q2.6",
      bullets: [
        "Predict on the 100-obs validation set; report <b>test RMSE</b> and compare to training RMSE (over-optimism check).",
        "Optionally compare classical diagnostics (Cook's distance) with <b>LTS</b> (<code>ltsReg</code>) and the regression outlier map.",
        "Comment on predictive performance: RMSEP ≈ RMSE ⇒ the model generalises.",
      ],
    },
  ],
};
