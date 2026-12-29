# Macroeconomic Labor-Displacement & Aggregate-Demand Paradox (`P4.23`)

> **Academic Research & Non-Investment-Advice Notice**: This monograph dossier constitutes strictly academic economic and statistical research anchored in audited SEC EDGAR filings, U.S. BEA/BLS/FRED/Census/NY Fed series, U.S. Treasury Fiscal Data, and peer-reviewed macroeconomic literature. It is **NOT** investment, financial, policy, or trading advice. All live SQLite time series and corporate filing values carry tier `E1_DISCLOSED_EXACT`; all CES task-space, Jevons elasticity, Baumol bottleneck, and Kaleckian MPC matrices are parametric `E5_STRUCTURAL_ESTIMATE` sensitivity sweeps. **Zero subjective Brier equilibrium probabilities are assigned in `P4.23`** (`data/audits/forecasts.jsonl` remains at **`0`** rows until pre-registered forecasting in `P4.32`).

- **Step ID / Tag**: `P4.23` (`[THEORY]`) · Reproducible CLI: `bun run analyze:demand [--json]` ([automation-demand.ts](../../packages/cli/src/automation-demand.ts)) · SQLite View `#44`: `v_automation_demand_signals` (`dist/views/v_automation_demand_signals.json`)
- **Upstream Prerequisites**: [fred-bls-macro-labor-and-investment-2026.md](./fred-bls-macro-labor-and-investment-2026.md) (`P4.20`) · [gpu-depreciation-and-ai-debt.md](./gpu-depreciation-and-ai-debt.md) (`P4.21`) · Cross-referenced with [historical-tech-bubbles-cliometrics.md](./historical-tech-bubbles-cliometrics.md) (`P4.22`)
- **Canonical Data Boundaries Preserved**: `55`-table manifest · `macro_labor_series` (`13,877` rows) · `sociology_indicators` (`889` rows) · `real_world_rcts` (`4` rows, `P4.24` untouched) · `forecasts` (`0` rows, `P4.32` untouched) · `sovereign-macro.jsonl` (`P7.01`) & `demographics-fiscal.jsonl` (`P7.02`) untouched · `analysis/bubble_cliometrics.py` (`P10.05`) untouched.

---

## 1. Executive Summary & Micro-vs-Macro Verdict

**Overall Verdict (`2026-12`)**: **Pre-Equilibrium Jagged Transition — Compute-Jevons Active, Labor Reallocation Mixed, Aggregate-Demand Collapse Unconfirmed.**

The central macroeconomic tension behind trillion-dollar AI capital formation is **micro-vs-macro coherence**: an individual enterprise that automates `30%–60%` of routine white-collar labor expands short-run profit margins, yet if economy-wide substitution erodes the **labor share of GDP** without offsetting task reinstatement, elastic real demand expansion, or fiscal redesign, household purchasing power contracts—undermining the exact end-market revenue pool required to amortize AI infrastructure debt.

Anchoring directly to live `2026-Q3` SQLite tables and `P4.21`'s audited hyperscaler cash flows reveals the scale of the **CapEx-Demand Paradox**:

| Macro / CapEx Anchor (`E1_DISCLOSED_EXACT` unless noted) | Period | Value | Context |
| :--- | :---: | ---: | :--- |
| U.S. Nominal `GDP` / `GDI` | `2026-Q3` | `$33,067.806B` / `$33,253.631B` | BEA NIPA quarterly SAAR (`v_macro_capex_and_labor_share`) |
| U.S. Compensation of Employees (`COE`) | `2026-Q3` | `$16,452.489B` | **`49.754%`** of GDP · **`49.476%`** of GDI (BLS `PRS85006173`: `93.279`) |
| BEA Broad ICT CapEx (`A679RC1Q027SBEA`) | `2026-Q3` | **`5.382%` GDP** | `+0.921 pp` above `2000-Q4` peak (`4.461%`); `B935+C30 DC`: `1.822%` |
| 5-Hyperscaler True-TTM CapEx (`GOOGL/AMZN/META/MSFT/ORCL`) | `2026-Q3` | **`$709.807B`** | **`4.314%`** of U.S. `COE` (`2.147%` GDP); **`3.77×`** `$188.466B` D&A |
| 5-Hyperscaler True-TTM OCF / FCF | `2026-Q3` | `$728.097B` / `+$18.290B` | `-$76.289B` SBC-adjusted; latest-Q ann. CapEx `$930.992B` (`5.659%` `COE`) |
| Steady-State Incremental AI Revenue Hurdle (`E5`, `P4.21`) | `2026-Q3` | **`$1,014.01B–$1,861.98B/yr`** | `50%–70%` gross margin over TTM–Q-ann. CapEx = **`3.07%–5.63%` U.S. GDP** / **`6.16%–11.32%` U.S. `COE`** |
| U.S. Federal Receipts: Individual Income + Social Insurance | `FY2025–FY2026` | **`84.14%–86.19%`** | U.S. Treasury MTS Table 4 (`FY26`: `$4.657T / $5.403T`; corp `7.06%`) |

Across the **`16` live indicators** materialized in `v_automation_demand_signals`: **`6`** align with `eq1_eq2_resilient`, **`8`** sit in `amber_mixed_or_confounded`, **`2`** flag `compute_jevons_capex_surge`, and **`0`** trigger `eq3_collapse_confirmed`. Neither naive techno-optimism nor imminent demand-collapse catastrophism is corroborated by the aggregate `2026-12` U.S. record.

---

## 2. Equilibrium 1 — Acemoglu–Restrepo Task Reinstatement & Hulten TFP Bounds

In the task-based framework of Acemoglu & Restrepo (*JEP* 2019, `src-acemoglu-restrepo-2019-jep`), aggregate output combines a unit continuum of tasks ordered by comparative advantage: automation shifts the task threshold $\Gamma$ downward (the **displacement effect**), reducing labor's factor share, while creating new human-complementary tasks raises $\Gamma$ (the **reinstatement effect**). Under a CES aggregate over labor and capital task bundles with elasticity of substitution $\sigma$ and relative factor price $w/r$:

$$s_L(\Gamma, \sigma, w/r) = \frac{1}{1 + \frac{1 - \Gamma}{\Gamma}\left(\frac{w}{r}\right)^{\sigma - 1}}$$

- **Cobb–Douglas Invariant Verified**: At $\sigma = 1.0$, `computeAcemogluRestrepoTaskModel` satisfies $s_L \equiv \Gamma$ exactly (`max |err| = 0` across $w/r \in \{0.5, 1.0, 1.25, 2.0\}$).
- **Sensitivity Sweep (`E5_STRUCTURAL_ESTIMATE`, $\Gamma_0 = 0.50$, $w/r = 1.25$)**:

| $\sigma$ | $\Delta\Gamma = -0.05$ (`s_L` / Δ pp) | $\Delta\Gamma = -0.02$ (`s_L` / Δ pp) | $\Delta\Gamma = 0.00$ (`s_L` / Δ pp) | $\Delta\Gamma = +0.02$ (`s_L` / Δ pp) |
| :---: | :---: | :---: | :---: | :---: |
| **`0.60`** (Gross complements) | `0.4722` (`-5.01 pp`) | `0.5023` (`-2.00 pp`) | `0.5223` (`0.00 pp`) | `0.5422` (`+1.99 pp`) |
| **`1.00`** (Cobb–Douglas) | `0.4500` (`-5.00 pp`) | `0.4800` (`-2.00 pp`) | `0.5000` (`0.00 pp`) | `0.5200` (`+2.00 pp`) |
| **`1.25`** (Gross substitutes) | `0.4362` (`-4.98 pp`) | `0.4661` (`-2.00 pp`) | `0.4861` (`0.00 pp`) | `0.5061` (`+2.00 pp`) |

*Key insight*: When tasks are **gross complements** ($\sigma < 1$), higher wages relative to compute ($w/r > 1$) push labor share upward at fixed $\Gamma$—meaning a falling observed labor share cannot be attributed solely to falling compute prices unless $\sigma > 1$ (Karabarbounis & Neiman 2013/2014, `src-karabarbounis-neiman-2014-labor-share`) *or* net task displacement ($\Delta\Gamma < 0$) dominates.

### Hulten 10-Year TFP Envelope (`E5_STRUCTURAL_ESTIMATE`)

Following Acemoglu (2024, *Economic Policy* / NBER `32487`, `src-acemoglu-2024-simple-macro-ai`), Hulten's theorem bounds 10-year macroeconomic TFP gains as `profitable_task_share × average_cost_saving_share` (before negative externalities or pure rent-shifting):

| Scenario | Profitable Task Share | Avg. Cost Saving | 10-Yr TFP Gain | Annualized TFP | Interpretation |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`low_acemoglu_2024`** | `4.6%` | `14.4%` | **`+0.66%`** | **`+0.066%/yr`** | Conservative benchmark matching hard-to-learn tasks & verification bottlenecks |
| **`mid_moderate`** | `12.0%` | `25.0%` | **`+3.00%`** | **`+0.300%/yr`** | Moderate digital + back-office workflow reorganization |
| **`high_reinstatement_agi`** | `30.0%` | `35.0%` | **`+10.50%`** | **`+1.050%/yr`** | Broad autonomous reliability + strong task reinstatement |

**Implication for CapEx Payback**: Under the `low_acemoglu_2024` `+0.66%` 10-year TFP gain on `$33.07T` U.S. GDP (`~$218B/yr` cumulative by Year 10), macro surplus alone falls sharply short of `P4.21`'s `$1.01T–$1.86T/yr` steady-state AI revenue hurdle unless AI captures large global markets, shifts rents from incumbents, or scales toward the `mid_moderate`–`high_reinstatement_agi` regime.

---

## 3. Equilibrium 2 — Two-Elasticity Jevons (Compute vs. Labor), Bessen Saturation & Baumol Cost Disease

Popular AI economics debates routinely conflate **rising API token volume** with **rising white-collar payroll**. Borrowing Jevons's original rebound insight (*The Coal Question*, 1865, `src-jevons-1865-coal-question`), **two distinct elasticities** must be separated:

1. **Compute-Jevons ($\varepsilon_{\text{compute}}$)**: Governs total spend on tokens/GPUs under price deflation factor $D = P_{\text{old}} / P_{\text{new}}$:
   $$\text{Volume Multiple} = D^{\varepsilon_{\text{compute}}}, \qquad \text{Spend Ratio} = D^{\varepsilon_{\text{compute}} - 1}$$
   Anchored to Ring 1A's audited `2023–2026` API price deflation at `ECI >= 120` (**`681.8×`** Major-Cloud; **`865.8×`** All-Host):

| Compute-Jevons Case | Deflation $D$ | $\varepsilon_{\text{compute}}$ | Implied Volume Multiple | Implied Spend Ratio |
| :--- | :---: | :---: | ---: | :---: |
| Major-Cloud `ECI>=120` (unit elastic) | `681.8×` | `1.0` | `681.8×` | `1.00×` |
| Major-Cloud `ECI>=120` (agentic elastic) | `681.8×` | `1.2` | **`2,514.1×`** | **`3.69×`** |
| All-Host `ECI>=120` (agentic elastic) | `865.8×` | `1.2` | **`3,348.9×`** | **`3.87×`** |
| Major-Cloud `ECI>=120` (inelastic) | `681.8×` | `0.8` | `184.9×` | `0.27×` |

2. **Labor-Jevons ($\varepsilon_{\text{output}}$)**: For a sector where AI-automatable labor represents cost share $\theta_{\text{AI}}$ and cuts labor per unit of output by $\delta$, unit price changes by $-\theta_{\text{AI}}\delta$, output expands by $\varepsilon_{\text{output}}\theta_{\text{AI}}\delta$, and net labor demand shifts by:
   $$\frac{\Delta L}{L} = \left(1 + \varepsilon_{\text{output}}\theta_{\text{AI}}\delta\right)(1 - \delta) - 1$$
   Labor-Jevons expands headcount **only if** $\varepsilon_{\text{output}} > \frac{1}{\theta_{\text{AI}}(1 - \delta)}$.

**Formal Coexistence Proof (`bothCoexist: true`)**: At `681.8×` Major-Cloud deflation with $\varepsilon_{\text{compute}} = 1.2$, total compute spend **expands `3.69×`** while a software sector with $(\theta_{\text{AI}} = 0.55, \delta = 0.35, \varepsilon_{\text{output}} = 1.6)$ experiences **`+30.8%` output growth** yet **`-14.98%` net labor contraction** (requiring $\varepsilon_{\text{output}} > 2.80$ just to hold headcount flat!). *Booming GPU/token consumption and shrinking junior payroll are mathematically consistent inside the exact same economy.*

### Six-Archetype White-Collar Sector Matrix (`E5_STRUCTURAL_ESTIMATE`)

| Sector Archetype | $\theta_{\text{AI}}$ | $\delta$ | $\varepsilon_{\text{output}}$ | $\Delta P / P$ | $\Delta Q / Q$ | $\Delta L / L$ | Breakeven $\varepsilon^*$ | Bessen / Bottleneck Regime |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Custom Software (`NAICS 5415`)** | `0.55` | `0.35` | `1.6` | `-19.25%` | `+30.80%` | **`-14.98%`** | `2.80` | Latent backlog high; maintenance & ZIRP unwind mute headcount |
| **Legal Services (`NAICS 5411`)** | `0.35` | `0.20` | `1.3` | `-7.00%` | `+9.10%` | **`-12.72%`** | `3.57` | Malpractice/human-in-loop liability keeps live headcount `+6.20%` |
| **Mgmt. Consulting (`NAICS 5416`)** | `0.40` | `0.22` | `1.4` | `-8.80%` | `+12.32%` | **`-12.39%`** | `3.21` | AI-transformation advisory temporarily offsets drafting automation |
| **Scientific R&D (`NAICS 5417`)** | `0.25` | `0.15` | `2.0` | `-3.75%` | `+7.50%` | **`-8.63%`** | `4.71` | Wet-lab / clinical latency (Moravec 2.0) caps $\delta$ near-term |
| **Routine Support & BPO** | `0.65` | `0.45` | `0.8` | `-29.25%` | `+23.40%` | **`-32.13%`** | `2.80` | Bessen saturation ($\varepsilon < 1$): ticket caps drive substitution |
| **Accounting, Tax & Compliance** | `0.45` | `0.30` | `0.9` | `-13.50%` | `+12.15%` | **`-21.50%`** | `3.17` | Statutory filings are largely fixed/inelastic |

*Note on live divergence*: In Legal (`+6.20%`), Consulting (`+5.28%`), and Scientific R&D (`+2.37%`), live `2022-10..2026-11` BLS payrolls **expanded**, indicating realized $\delta$ remains far below steady-state model assumptions—consistent with enterprise liability, privacy, and workflow-integration frictions (`blk/liability-insurability-trust`, `blk/wave3-privacy-telemetry`).

### Bessen Saturation Flip & Baumol Cost-Disease Drift

- **Bessen Demand Saturation** (Bessen 2019, *Economic Policy*, `src-bessen-2019-automation-jobs`): Holding $(\theta_{\text{AI}} = 0.55, \delta = 0.25)$ fixed, sweeping $\varepsilon_{\text{output}}$ flips net labor change from **`+3.88%`** (`labor_jevons_expansion` at $\varepsilon = 2.8$) → **`-2.31%`** ($\varepsilon = 2.2$) → **`-8.50%`** ($\varepsilon = 1.6$) → **`-12.62%`** ($\varepsilon = 1.2$) → **`-15.72%`** ($\varepsilon = 0.9$) → **`-19.84%`** ($\varepsilon = 0.5$). Historical booms in textiles and software occurred on the *underserved* upper tail ($\varepsilon > 2.5$); mature industries saturate into labor-shedding ($\varepsilon < 1$).
- **Baumol Unbalanced Growth** (Baumol 1967, *AER*, `src-baumol-1967-unbalanced-growth`): When an automated digital sector (`30%` initial nominal GDP share) experiences `50%` relative price deflation at $\varepsilon = 0.7$, its nominal share falls to **`25.82%`** while the unautomated bottleneck sector (power grids, construction, clinical care, courts, wet-labs) expands by **`+4.18 pp`** (`70.00% → 74.18%`). AI makes cognitive tokens abundant and shifts economic pricing power toward physical and institutional bottlenecks.

---

## 4. Equilibrium 3 — Kaleckian MPC Demand Collapse, Dual-Tier Fiscal Crisis & `P4.21` CapEx-Debt Feedback Loop

Under Kaleckian macroeconomics (and the AGI transition scenarios of Korinek & Suh 2024, `arXiv:2403.12107`, `src-korinek-suh-2024-agi-scenarios`), redistributing a share $\Delta s_L$ of aggregate income $Y$ from wage-earners (high marginal propensity to consume, $\text{MPC}_L$) to capital owners / retained corporate cashflows ($\text{MPC}_K$) shifts annual household consumption by:

$$\Delta C = (\text{MPC}_L - \text{MPC}_K) \times Y \times \Delta s_L$$

Anchored directly to `2026-Q3` U.S. nominal `GDP = $33,067.806B` and `P4.21`'s steady-state AI revenue hurdle **`$1,014.01B–$1,861.98B/yr`**:

| $\Delta s_L$ | $\Delta\text{MPC} = 0.30$ ($\Delta C$ / % GDP) | $\Delta\text{MPC} = 0.50$ ($\Delta C$ / % GDP) | $\Delta\text{MPC} = 0.70$ ($\Delta C$ / % GDP) | $|\Delta C|$ vs. `$1,014B` Low Hurdle ($\Delta\text{MPC}=0.50$) |
| :---: | :---: | :---: | :---: | :---: |
| **`-1 pp`** | `-$99.20B` (`-0.30%`) | `-$165.34B` (`-0.50%`) | `-$231.47B` (`-0.70%`) | `0.163×` |
| **`-3 pp`** | `-$297.61B` (`-0.90%`) | **`-$496.02B`** (`-1.50%`) | `-$694.42B` (`-2.10%`) | `0.489×` |
| **`-5 pp`** | `-$496.02B` (`-1.50%`) | **`-$826.70B`** (`-2.50%`) | `-$1,157.37B` (`-3.50%`) | **`0.815×`** |
| **`-10 pp`** | `-$992.03B` (`-3.00%`) | **`-$1,653.39B`** (`-5.00%`) | `-$2,314.75B` (`-7.00%`) | **`1.631×`** |

*Micro-vs-Macro Feedback Channel*: A **`-5 pp`** labor-share shift at $\Delta\text{MPC} = 0.50$ removes **`$826.70B/yr`** of household consumption—equal to **`81.5%`** of the *lower-bound* `$1,014.01B/yr` AI end-user revenue required to pay back 5-hyperscaler True-TTM CapEx at `70%` gross margin (`0.444×` the `$1,861.98B` Q-ann. `50%` GM hurdle). At **`-10 pp`**, the consumption shortfall (`-$1,653.39B/yr`) exceeds the entire low hurdle (`1.631×`) and nearly swallows the high hurdle (`0.888×`), turning hyperscaler `2.60×` PV70 reconsolidated leverage (`ORCL 9.88×`, `CoreWeave $46.873B` / `$10.974B` `2027` wall) into a classical debt-deflation amplification channel.

### Dual-Tier Labor-Tax Fiscal Base Separation (Anti-Conflation Rule)

Do **not** conflate U.S. *federal* revenue reliance with *OECD general-government* tax structures (bulk cross-country panel deferred to `P7.02`):

| Fiscal Tier | Verified Tax-Base Share | Scope & Source | $\Delta s_L = -3$ pp | $\Delta s_L = -5$ pp | $\Delta s_L = -10$ pp |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **U.S. Federal Receipts** (`PIT + Social Insurance`) | **`84.1%–86.2%`** (`85.16%` mid) | Treasury MTS Table 4 (`FY25`: `84.14%`, `FY26`: `86.19%`; excl. state/local) | **`-5.13%`** | **`-8.56%`** | **`-17.12%`** |
| **OECD General Govt. (Narrow)** (`PIT + SSC/Payroll`) | `50%–60%` (`55.0%` mid) | Excludes VAT/consumption taxes (`src-oecd-revenue-statistics-overview`) | `-3.32%` | `-5.53%` | `-11.05%` |
| **OECD General Govt. (Broad)** (`PIT + SSC + VAT`) | `60%–75%` (`67.5%` mid) | Includes household consumption-linked VAT/GST (`P7.02` panel) | `-4.07%` | `-6.78%` | `-13.57%` |

*(Direct proportional first-order shock holding total GDP constant and assuming zero fiscal redesign toward corporate, capital-gains, compute, land, or energy taxation.)*

---

## 5. Formal Side-by-Side 3-Equilibrium Comparison & Regime `A–E` Coupling

| Dimension | **Equilibrium 1: Task Reinstatement** (Acemoglu–Restrepo) | **Equilibrium 2: Elastic Jevons** (Two-Elasticity / Bessen) | **Equilibrium 3: Demand & Fiscal Collapse** (Kaleckian / Korinek–Suh) |
| :--- | :--- | :--- | :--- |
| **Core Mechanism** | New human-complementary tasks lift $\Gamma$ faster than displacement lowers it | Lower intelligence prices trigger $\varepsilon_{\text{output}} \cdot \theta_{\text{AI}} > 1/(1-\delta)$ | Displacement outruns reinstatement & fiscal transfer; $\Delta s_L < 0$ compresses $C$ & taxes |
| **Labor Share (`COE/GDP`)** | Stabilizes `>= 51.0%` | Holds `50.0%–51.5%` | Breaks `< 48.0%` |
| **10-Yr TFP Envelope** | `+0.66%` (`low`) to `+10.5%` (`high`) | Concentrated in elastic digital sectors | High firm profit margin, depressed macro utilization |
| **Compute vs. Labor** | Both grow moderately | Compute-Jevons surges; Labor-Jevons holds *only* where $\varepsilon > \varepsilon^*$ | Compute-Jevons can surge *while* payroll shrinks |
| **Apprenticeship Ladder** | Junior roles migrate to new tools (`NYU-RG < 4.0%`) | High output absorbs junior entrants (`Indeed >= 100`) | Entry rungs collapse (`CPS SW Dev < 4.5%`, `NYU-RG >= 7.5%`) |
| **AI CapEx Payback (`P4.21`)** | Organic broad-base demand covers `$1.01T–$1.86T/yr` | High-margin volume boom funds hardware turnover | Consumer shortfall (`-$827B` at `-5pp`) strands GPU debt |
| **Primary Fiscal Risk** | Low (income/payroll base grows w/ GDP) | Low–moderate (sector churn friction) | Acute (`-8.56%` U.S. federal / `-6.78%` broad OECD at `-5pp`) |
| **Coupled Macro Regimes** | Favors **Regime B** / **Regime C** (and **A** at high $\Delta\Gamma$) | Favors **Regime B** (Jagged Tool-AI) & **C** | Amplifies **Regime E** (CapEx reset) & **D** (institutional backlash) |
| **Current `2026-12` Fit** | Partial (`6/16` resilient indicators) | **Compute-Jevons confirmed**; Labor-Jevons mixed | **Unconfirmed** (`0/16` collapse triggers hit) |

---

## 6. Live `2026-12` `16`-Indicator Early-Warning Scorecard (`v_automation_demand_signals`)

### Three-Window Labor-Share Pace Decomposition (`E1_DISCLOSED_EXACT`)

Before attributing the sub-`50%` `COE/GDP` crossing strictly to LLMs, isolate the secular trend across three non-overlapping quarterly windows (`bun run analyze:demand`):

| Series | `2000-Q3 → 2019-Q4` (19.25 yr, Pre-AI) | `2019-Q4 → 2024-Q4` (5.00 yr, Pandemic/Early AI) | `2024-Q4 → 2026-Q3` (1.75 yr, AI Ramp) | AI-Ramp vs. Pre-2019 Pace |
| :--- | :---: | :---: | :---: | :---: |
| **`COE / GDP`** (`bps`) | `-426.1` (**`-22.1 bps/yr`**) | `-182.3` (`-36.5 bps/yr`) | `-138.1` (**`-78.9 bps/yr`**) | **`3.57×`** |
| **`COE / GDI`** (`bps`) | `-324.0` (`-16.8 bps/yr`) | `-206.2` (`-41.2 bps/yr`) | `-176.0` (`-100.6 bps/yr`) | **`5.99×`** |
| **`BLS PRS85006173`** (`pts`) | `-12.433` (`-0.646 pts/yr`) | `-3.238` (`-0.648 pts/yr`) | `-3.071` (`-1.755 pts/yr`) | **`2.72×`** |

*Analytical takeaway*: **`75.5%`** of the `2000-Q3..2024-Q4` cumulative `COE/GDP` drop happened **before ChatGPT/RLVR** (consistent with superstar-firm reallocation, Autor et al. 2020 `src-autor-et-al-2020-superstar-firms`, and capital-equipment price declines, Karabarbounis & Neiman 2013/2014). Yet the **`3.57×` annual acceleration** during `2024-Q4..2026-Q3` (`5.99×` on `GDI`, `2.72×` on `BLS PRS85006173`) warrants close monitoring over `2027–2028` to determine whether it represents cyclical corporate-profit margin expansion or structural AI capital deepening.

### Live `v_automation_demand_signals` Table (`16` Rows, `0` Nulls)

| Panel | Indicator ID | Baseline | Latest | Delta | Current Signal Alignment | Source ID |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `capex_demand_coupling` | `broad_ict_capex_pct_gdp` | `2000-Q4`: `4.461` | `2026-Q3`: `5.382` | `+0.921 pp` | `compute_jevons_capex_surge` | `src-fred-bea-nipa-capex-labor-2026` |
| `capex_demand_coupling` | `hyperscaler_ttm_capex_pct_us_coe` | `2022-Q4`: `1.13` | `2026-Q3`: `4.314` | `+3.185 pp` | `compute_jevons_capex_surge` | `src-fred-bea-nipa-capex-labor-2026` |
| `factor_share` | `bls_nonfarm_labor_share_idx` | `2019-Q4`: `99.588` | `2026-Q3`: `93.279` | `-6.309 index_pts` | `amber_mixed_or_confounded` | `src-fred-bls-labor-productivity-2026` |
| `factor_share` | `coe_share_of_gdp_ai_ramp` | `2024-Q4`: `51.135` | `2026-Q3`: `49.754` | `-1.381 pp` | `amber_mixed_or_confounded` | `src-fred-bea-nipa-capex-labor-2026` |
| `factor_share` | `coe_share_of_gdp_sec` | `2019-Q4`: `52.958` | `2026-Q3`: `49.754` | `-3.204 pp` | `amber_mixed_or_confounded` | `src-fred-bea-nipa-capex-labor-2026` |
| `sector_output_employment` | `naics_51_info_employment_k` | `2022-10`: `3100` | `2026-11`: `2739` | `-11.65 pct` | `amber_mixed_or_confounded` | `src-fred-bls-labor-productivity-2026` |
| `sector_output_employment` | `naics_5411_legal_employment_k` | `2022-10`: `1180.2` | `2026-11`: `1253.4` | `+6.2 pct` | `eq1_eq2_resilient` | `src-bls-api-v1-naics51-54-2026` |
| `sector_output_employment` | `naics_5415_comp_sys_design_k` | `2022-10`: `2479` | `2026-11`: `2351.1` | `-5.16 pct` | `amber_mixed_or_confounded` | `src-bls-api-v1-naics51-54-2026` |
| `sector_output_employment` | `naics_5416_consulting_employment_k` | `2022-10`: `1812.4` | `2026-11`: `1908.1` | `+5.28 pct` | `eq1_eq2_resilient` | `src-bls-api-v1-naics51-54-2026` |
| `sector_output_employment` | `us_prime_age_epop_pct` | `2019-12`: `80.4` | `2026-11`: `80.7` | `+0.3 pp` | `eq1_eq2_resilient` | `src-fred-bls-labor-productivity-2026` |
| `sector_output_employment` | `us_unemployment_u3_pct` | `2019-12`: `3.6` | `2026-11`: `4.0` | `+0.4 pp` | `eq1_eq2_resilient` | `src-fred-bls-labor-productivity-2026` |
| `wages_and_apprenticeship` | `cps11b_age20_24_csr_share_pct` | `2019`: `15.6` | `2025`: `13.69` | `-1.91 pp` | `amber_mixed_or_confounded` | `src-bls-cps-table11b-2019-2025` |
| `wages_and_apprenticeship` | `cps11b_age20_24_sw_dev_share_pct` | `2020`: `5.79` | `2025`: `6.21` | `+0.42 pp` | `eq1_eq2_resilient` | `src-bls-cps-table11b-2019-2025` |
| `wages_and_apprenticeship` | `indeed_software_dev_postings_idx` | `2022-02`: `229.202` | `2026-12`: `81.972` | `-64.24 pct` | `amber_mixed_or_confounded` | `src-fred-indeed-job-postings-2026` |
| `wages_and_apprenticeship` | `nyfed_recent_grad_unemp_pct` | `2019-12`: `3.6` | `2026-09`: `5.227` | `+1.627 pp` | `amber_mixed_or_confounded` | `src-nyfed-college-unemployment-2026` |
| `wages_and_apprenticeship` | `real_prof_biz_wage_2022_usd` | `2022-10`: `39.34` | `2026-11`: `40.96` | `+4.12 pct` | `eq1_eq2_resilient` | `src-fred-bls-labor-productivity-2026` |

*Note*: `hyperscaler_ttm_capex_pct_us_coe` uses apples-to-apples annual `FY2022` 5-hyperscaler CapEx (`$154.713B`) ÷ `2022-Q4` U.S. `COE` (`$13,696.826B`) = `1.130%` vs. True-TTM `$709.807B` ÷ `2026-Q3` `COE` (`$16,452.489B`) = `4.314%` (`+3.185 pp`). `cps11b_age20_24_sw_dev_share_pct` begins in **`2020`** due to BLS's `2018-SOC` classification break (no `2019` row).

---

## 7. Symmetric Steelmanned Counter-Evidence

| Steelman **Against Equilibrium 3 (Collapse Bears)** | Steelman **Against Equilibria 1 & 2 (Reinstatement / Jevons Optimists)** |
| :--- | :--- |
| **Aggregate labor health**: U-3 holds at `4.0%`, prime-age `25–54` EPOP sits at `80.7%` (above `2019-12` `80.4%`), and real `Prof & Biz` wages rose `+4.12%` (`$39.34 → $40.96/hr` `2022` USD). | **3.57× Labor-Share Acceleration**: `COE/GDP` fell `-138.1 bps` in just `1.75` years (`2024-Q4..2026-Q3`, **`-78.9 bps/yr`**) vs. `-22.1 bps/yr` pre-2019 (`5.99×` on `GDI`). |
| **Macro & rate confounders (`P4.20`)**: The `2022–2026` tech unwind coincides with `+394 bps` `DFII10` tightening, post-2021 ZIRP over-hiring normalization, CS/CE degree supply surges, and `R&D` expensing tax changes (`Sec. 174`). | **Entry-Level Flow & Routine Erosion**: `NY Fed` recent-grad unemployment hit `5.227%` (`5.892%` Oct-25 peak; `CE 7.783%`, `CS 6.992%`), `Indeed` SW Dev postings dropped `-64.24%` (`81.972`), and `CSR 20–24` share fell `-191 bps` (`15.60% → 13.69%`). |
| **Mixed micro RCT evidence (`real_world_rcts`, `n=4`)**: `METR` early-2025 OSS dev RCT showed `-18.8%` slowdown (`+18.8%` longer); `late-2025` new-dev cohort was `+4%` (CI spans `0`), while `Nov-2026` fixed research pilot (`n=14`) hit `+80%` (model-vs-model, CI `[-2%, +270%]`). *Contrast*: Brynjolfsson, Li & Raymond (`QJE` 2025, `src-brynjolfsson-li-raymond-2023-genai-work`) found strong customer-support gains—heterogeneity rules out uniform mass displacement today. | **Compute-Jevons ≠ Labor-Jevons**: `681.8×–865.8×` API deflation can expand hyperscaler spend `3.69×–3.87×` *simultaneously* with `USINFO -11.65%` and `NAICS 5415 -5.16%`. Hyperscalers need `$1.01T–$1.86T/yr` (`6.16%–11.32%` of entire U.S. `COE`) to justify CapEx. |
| **Junior stock intact & demographic tailwind**: `CPS 11b` `20–24` `software_developers` stock actually edged *up* (`5.79% → 6.21%`, `140k` in `2025`), Legal (`+6.20%`) and Consulting (`+5.28%`) hit highs, and aging populations in China/EU/Japan/Korea (`P7.02`) absorb automation via shrinking labor supply. | **Bessen Saturation & Dual-Front Shock**: Routine support/BPO and compliance face $\varepsilon < 1$; unlike historical waves limited to cognitive or manual tasks, coupling AI agents with Ring 2B robotics (`P5.08`) compresses *both* reallocation escape valves simultaneously. |

---

## 8. Bidirectional `2027–2030` Falsification Triggers & Cross-Ring Handoffs

Aligned with `blk/macro-demand-fiscal-shock` (severity preserved at **`3/5`** given resilient aggregate U-3/EPOP/wages vs. amber factor-share and entry-flow warnings):

- **Bull Falsification (Favors Eq. 1 / Eq. 2 · Refutes Eq. 3 Collapse)**: `COE/GDP` stabilizes **`>= 50.0%`**, `NY Fed` recent-grad unemployment drops **`< 4.0%`**, `Indeed` Software Dev postings rebound **`> 120`**, `CPS 11b` `20–24` `software_developers` stays **`>= 6.0%`**, and Penn World Table TFP lifts **`> +1.5%/yr`**.
- **Bear Confirmation (Favors Eq. 3 · Escalates Blocker to `4–5/5`)**: `COE/GDP` breaks **`< 48.0%`** (removing `~$496B–$827B/yr` household consumption at $\Delta\text{MPC}=0.50$ from `2026-Q3` baseline), `CPS 11b` `20–24` `software_developers` drops **`< 4.5%`**, `NY Fed` recent-grad unemployment breaches **`>= 7.5%`**, and `NAICS 5411/5416` payrolls contract **`> 3% YoY`** alongside sovereign fiscal deficit spikes.

### Clean Downstream Handoffs (Strict Scope Isolation)
- **`P4.24`** (`real-world-rcts.jsonl`): Full multi-sector RCT ingestion (incl. formal coding of Brynjolfsson, Li & Raymond `QJE` 2025, Noy & Zhang, clinical/legal trials).
- **`P4.32`** (`forecasts.jsonl`): Pre-registered, Git-SHA-anchored Brier-scored `2027–2040+` probabilities over Eq. 1–3 indicators and Regime `A–E` odds.
- **`P5.04` / `P5.08`** (Ring 2B *Paper VI*): Coupling this cognitive-front baseline with physical robotics displacement (`US`/`China`/`EU`/`Japan-Korea`) into dual-front unemployment & fiscal equilibria.
- **`P7.01` / `P7.02`** (Ring 3 *Paper IV*): Full `JST`/`IMF` sovereign-debt headroom and `UN WPP` × `OECD Revenue Statistics` multi-country fiscal panels.
- **`P10.05`** (`analysis/bubble_cliometrics.py`): Publication-grade Python/Matplotlib sensitivity figures extending `analyze:demand` and `analyze:bubbles`.
