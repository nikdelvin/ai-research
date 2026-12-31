# Post-AI Software Equilibrium, Code-vs-Distribution Elasticity & Archetype Survival Strategy (2019–2035+)

> **Academic Economic Research Notice**: This monograph and its accompanying CLI analyzer (`bun run analyze:saas-apocalypse [--json]`) constitute strictly academic economic and statistical research and are **not investment advice**. Nothing herein recommends purchasing, selling, or valuing any security or enterprise.

> **Anti-Pooling Mandate**: `pooledSaasEquilibriumScore: null`. This study explicitly prohibits collapsing retention, valuation, CAC payback, elasticity, and ordinal archetype scores into a single composite "SaaS Apocalypse Index." Every empirical dimension is reported separately with its denominator, disclosure status, outlier isolation, and falsification threshold.

---

## 1. Executive Verdict, Anti-Pooling Policy & Scope Boundary

Between 2019 and 2026, generative AI drove an approximate **681.8×** collapse in constant-capability LLM API inference cost (`P2.06`, `gpt-4` `$37.50/M` blended to `$0.055/M` `qwen3.7-flash`), an explosion of developer software-supply proxies (GitHub `topic:llm` repos `363 → 190,663`, Vercel AI SDK npm downloads `682 → 1,146,841,806`), and severe degradation of open-web search acquisition (US zero-click share `58.5%`, Ahrefs Position-1 CTR drop `-34.5%` in `2025-04` to `-58.0%` in `2026-02`). Testing whether these shocks produce a uniform "SaaS apocalypse" across **`283` annual SEC EDGAR issuer-years (`40` public issuers, `FY2019–FY2026`)**, **`101` standalone `2026` `10-Q` bridge quarters (`34` issuers)**, and **`9` scored post-AI product archetypes (`54` balanced historical analogs)** yields a sharper three-part empirical law:

1. **Conditional AI-Era Per-Seat Valuation Discount (H1 & H2 Supported)**: Excluding the single-issuer public `outcome_based` outlier **Palantir (`PLTR`)**, AI-era (`2023–2026`) exact-disclosed `per_seat` Net Dollar Retention (NDR) fell to median **`101.0%`** (`n = 17`, `7` sub-`100%` contraction observations) vs. **`115.0%`** (`n = 25`) for non-seat peers (Mann-Whitney `U = 87`, `z = -3.2181`, `p = 0.00129`). In issuer-clustered OLS of `ln(EV/NTM)` with YoY growth, FCF margin, desktop/EDA segment control, and full `2024–2026` Year FE (`n = 81`, `G = 32` issuers), explanatory power jumps from pre-AI **`R² = 0.0568`** to AI-era **`R² = 0.5156`**, empirical **Rule-of-X** growth weighting equals **`2.5403×`** (`β_yoy = +0.031728 / β_fcf = +0.012490`, both `p <= 0.000191`), and conditional **`β_per_seat = -0.289974`** (`SE_cluster = 0.112400`, `t = -2.5798`, `p = 0.009885`, equivalent to a **`-25.17%`** structural discount; pre-AI `β_per_seat = +0.081879`, `p = 0.673254`).
2. **Universal Market-Wide CAC Payback Inflation (H3 Supported)**: GAAP-implied gross-margin-adjusted CAC payback inflated sharply across **every** pricing cohort—`per_seat` `24.78 → 40.47 mo` (`+63.3%`, `p = 0.000146`), `non_seat_ex_pltr` `26.50 → 36.935 mo` (`+39.4%`, `p = 0.000055`), and `usage_consumption` `26.31 → 43.92 mo` (`+66.9%`, `p = 0.003869`)—with **zero AI-era level separation** between seat and non-seat (`p = 0.735015`). CAC inflation is therefore a systemic distribution and attention-congestion bottleneck, not a seat-pricing artifact alone.
3. **CES Complementarity & Strictly Dominated Thin Wrappers (H4 & H5 Supported)**: Under a two-factor CES production structure with gross complementarity (`σ = 0.50 < 1`), a `681.8×` collapse in code relative price shifts equilibrium value share from `50.0%` to **`96.31%`** on scarce distribution, trust, liability, and compliance bottlenecks (`3.69%` on code). Across the exact `N = 969` positive-simplex SMAA grid (`w_i >= 0.05`, step `0.05`), **`5/9`** archetypes are Pareto-optimal, `outcome_priced_vertical_agent` locks at **`#8/9`** across `100.0%` of weights, and negative control **`thin_ai_wrapper_crud_control`** locks at **`#9/9`** across `100.0%` of weights—corroborated by historical analog survival (`1/6 = 16.67%`, mean duration `4.67 yr` vs. `30/48 = 62.50%`, `15.23 yr` non-control).

Scope discipline: `DATASET_MANIFEST` remains `67` tables (`65/67` populated); post-`P11.09` and Phase 11 Wave 3 convergence, **`P11.09`** added `31` `software_and_saas_evolution` forecasts (`143 → 174`), Wave 2 emitted `40/40` `src-p1108-oa-*` digests, and Wave 3 promoted both Ring `2C→2D` loops in `data/synthesis/mechanisms.yaml` to **`empirically_observed`**. Zero synthetic grand-mean pooling is enforced mechanically via `pooledSaasEquilibriumScore: null`.

---

## 2. Unified Annual Panel Design (`View #85 v_saas_equilibrium_panel`)

SQLite **View #85 `v_saas_equilibrium_panel`** joins `v_saas_market_panel` (`period_kind = 'annual'`, `n = 283`, `40` unique issuers) `1:1` onto issuer-year benchmark rows in `v_saas_benchmarks_and_pivots` (`is_cohort_index_row = 0 AND is_ai_pricing_pivot_case = 0`, `267/283` matched, zero fan-out, zero `'other'` classifications). Three structural join and denominator safeguards govern every downstream statistic:

- **`ZI` / `GTM` Corporate-Entity Bridge**: ZoomInfo changed ticker from `ZI` (annual/quarterly filings) to `GTM` (benchmark records) while sharing `org_id = 'zoominfo'`. Joining strictly on `(org_id, period)` recovers **`7/7`** matched ZoomInfo issuer-years with zero collisions.
- **Single-Issuer `PLTR` Outlier Isolation**: `outcome_based` contains exactly **`1`** public issuer (**Palantir**, `PLTR`, AI-era median EV/NTM `40.25×`, `2026` quarterly Rule of 40 `147.59%`). All non-seat summary statistics and regressions are reported strictly under `non_seat_ex_pltr` alongside the 4-way cohort table so `PLTR` never distorts `hybrid_seat_usage` or `usage_consumption` medians.
- **Strict Basis Filtering**: `ev_multiple_forward_ntm` excludes `ev_multiple_basis = 'trailing_ltm'`; `cac_payback_gaap_implied_mo` isolates `gaap_implied_gm_adjusted` from `survey_new_arr_median`; and `ndr_exact_disclosed_pct` isolates `exact_disclosed` rows from qualitative thresholds or retired disclosures. Derived ratios include `rule_of_x_2x = 2 × yoy_growth_pct + fcf_margin_pct` and `sm_to_rd_ratio = sm_pct_revenue / rd_pct_revenue`.

| Pricing Cohort | Live Panel Issuers | Annual Rows (pre_ai / ai_era) | Public Tickers |
| :--- | :---: | :---: | :--- |
| `per_seat` | 15 | 54 / 42 (96) | `ADSK`, `ASAN`, `BOX`, `CHGG`, `DBX`, `DUOL`, `FIG`, `OKTA`, `TEAM`, `VEEV`, `WDAY`, `ZEN`, `ZI/GTM`, `ZM`, `ZS` (14 in era subsets, 15 incl. spanning/partial) |
| `hybrid_seat_usage` | 15 | 58 / 42 (100) | `ADBE`, `CRM`, `CRWD`, `DOCU`, `FRSH`, `GTLB`, `HCP`, `HUBS`, `INTU`, `NET`, `NOW`, `SAP`, `SHOP`, `SNPS`, `U` |
| `usage_consumption` | 9 | 36 / 21 (57) | `AI`, `CFLT`, `DDOG`, `ESTC`, `MDB`, `NEWR`, `SNOW`, `SPLK`, `TWLO` |
| `outcome_based` | 1 | 4 / 3 (7) | `PLTR` (single-issuer public outlier); private pivots (`INTERCOM-FIN`, `ZENDESK-AI`) audited in §8 |

> *Transition-year accounting*: `spanning` holds `23` annual rows (`2022` transition year or omitted era filter) across the `40` unique issuers totaling `283` rows.

---

## 3. 4-Way & Binary Pricing-Cohort Regime Shifts & `2026` Quarterly Bridge

Across all four pricing architectures (`FY2019–FY2022` `pre_ai` vs. `FY2023–FY2026` `ai_era`), growth decelerated universally after zero-interest hypergrowth, yet cash-flow margins expanded and valuation multiples diverged sharply by monetization architecture:

| Cohort | Era | Rows / Iss | EV/NTM Med (n) | Exact NDR (n / <100%) | GAAP CAC mo (n) | YoY % | FCF % | Rule 40 % | Rule of X | S&M % | OpM % | SBC % |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `per_seat` | `pre_ai` | 54 / 14 | 9.7× (45) | 114% (4 / 0) | 24.78 (47) | 33.05% | 18.28% | 56.25% | 96.41% | 33.22% | -4% | 16.76% |
| `per_seat` | `ai_era` | 42 / 14 | 5.22× (30) | 101% (17 / 7) | 40.47 (33) | 12.89% | 29.07% | 41.82% | 51.14% | 32.78% | 5.01% | 18.31% |
| `hybrid_seat_usage` | `pre_ai` | 58 / 15 | 7.69× (49) | 119.5% (2 / 0) | 26.69 (49) | 32.63% | 13.35% | 46.7% | 82.38% | 44.55% | -5.85% | 12.32% |
| `hybrid_seat_usage` | `ai_era` | 42 / 15 | 8.77× (37) | 115% (12 / 0) | 34.44 (38) | 20.28% | 22.74% | 42.29% | 62.56% | 37.13% | 4.14% | 17.69% |
| `usage_consumption` | `pre_ai` | 36 / 9 | 8.87× (21) | 117.45% (4 / 1) | 26.31 (29) | 55.3% | -7.85% | 46.62% | 97.89% | 54.1% | -34.06% | 20.68% |
| `usage_consumption` | `ai_era` | 21 / 7 | 7.16× (20) | 114% (13 / 0) | 43.92 (20) | 22.79% | 14.56% | 35.22% | 52.38% | 44.03% | -13.89% | 24.62% |
| `outcome_based` | `pre_ai` | 4 / 1 | 13.78× (3) | — (0 / 0) | 32.04 (4) | 32.91% | -7.18% | 26.07% | 61.45% | 50.24% | -52.14% | 41.53% |
| `outcome_based` | `ai_era` | 3 / 1 | 40.25× (3) | — (0 / 0) | 20.72 (3) | 28.79% | 39.83% | 68.62% | 97.41% | 30.98% | 10.83% | 21.39% |

Binary collapse isolating `PLTR` (`non_seat_ex_pltr` vs. `per_seat`) sharpens the comparison: in `ai_era`, `per_seat` median forward EV/NTM dropped from `9.70×` to **`5.22×`** (B2B-only: `4.75×`; `2026` cohort median: `4.06×`), whereas `non_seat_ex_pltr` rose slightly from `7.78×` to **`8.39×`** (MW-U `z = -1.9736`, `p = 0.048428`). Pairwise, `per_seat` separates cleanly against `hybrid_seat_usage` (`5.22×` vs. `8.77×`, MW-U `z = -2.2824`, `p = 0.022468`), while `per_seat` vs. `usage_consumption` (`5.22×` vs. `7.16×`, MW-U `z = -0.7922`, `p = 0.428270`) is statistically indistinguishable in raw medians because `usage_consumption` carries much lower operating margins (`-13.89%` vs. `+5.01%`) and higher SBC (`24.62%` vs. `18.31%`).

### `2026` Standalone `10-Q` Bridge (`101` Quarters, `34` Issuers)

| Pricing Model | Quarters | Issuers | YoY % Med | FCF % Med | Rule of 40 % | GAAP OpM % | SBC % Rev |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `per_seat` | 41 | 14 | 11.23% | 26.16% | 39.91% | 11.26% | 14.44% |
| `hybrid_seat_usage` | 39 | 13 | 20.52% | 25.58% | 48.09% | 9.38% | 14.51% |
| `usage_consumption` | 18 | 6 | 23.22% | 16.73% | 46.19% | 0.32% | 19.6% |
| `outcome_based` | 3 | 1 | 92.83% | 54.62% | 147.59% | 46.89% | 13.7% |

In live `2026` quarterly filings, `hybrid_seat_usage` posts the most balanced public-market profile (`Rule of 40 = 48.09%`, `OpM = +9.38%`, `FCF = 25.58%`). `per_seat` holds solid cash profitability (`FCF = 26.16%`, `OpM = +11.26%`) but sits just beneath the `40%` threshold (`39.91%`) on slower `11.23%` top-line growth. Pure `usage_consumption` grows faster (`23.22%`) but barely breaks even on GAAP operating margin (`+0.32%`) with elevated SBC (`19.60%`). `outcome_based` remains a single-issuer observation (`PLTR`, `n = 3` quarters).

---

## 4. Clustered OLS, Within-Issuer DiD & Empirical Rule-of-X Shift

Because panel residuals exhibit serial and cross-year dependence within firms (Petersen 2009; Bertrand, Duflo & Mullainathan 2004; Cameron & Miller 2015), all regressions report **CR1 finite-sample issuer-clustered standard errors** (`G/(G-1) × (n-1)/(n-p)`) on `ln(ev_multiple_forward_ntm)`, excluding `PLTR`:

| Specification | n / G | R² / Adj R² | β_yoy (p) | β_fcf (p) | Rule-of-X Ratio | β_per_seat (SE, t, p) | Seat Premium/Discount |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `ai_era_ex_pltr_with_year_fe` | 81 / 32 | 0.5156 / 0.4691 | 0.0317 (0.0000) | 0.0125 (0.0002) | 2.5403× | -0.2900 (0.1124, -2.58, 0.0099) | -25.17% |
| `ai_era_ex_pltr_no_year_fe` | 81 / 32 | 0.4635 / 0.4353 | 0.0314 (0.0000) | 0.0118 (0.0016) | 2.6569× | -0.2839 (0.1196, -2.37, 0.0176) | -24.72% |
| `pre_ai_ex_pltr_no_year_fe` | 107 / 36 | 0.0568 / 0.0199 | 0.0045 (0.1239) | -0.0008 (0.8418) | — | 0.0819 (0.1942, 0.42, 0.6733) | 8.53% |
| `pooled_did_ex_pltr` | 188 / 36 | 0.1081 / 0.0786 | 0.0061 (0.1020) | 0.0018 (0.6247) | — | DiD `seat×ai=-0.4264` (p=0.0526) | -34.71% DiD |

Three structural shifts emerge cleanly. First, valuation moved from a ZIRP narrative regime (`pre_ai R² = 0.0568`, neither growth nor FCF statistically significant) to a disciplined fundamentals regime (`ai_era R² = 0.5156`, both `p <= 0.000191`). Second, the empirical **Rule-of-X** ratio—`β_yoy / β_fcf`—equals **`2.5403×`** (`2.6569×` without Year FE), closely validating growth-weighted institutional heuristics around `2×–3×`. Third, conditional on growth, FCF margin, desktop/EDA segment, and Year FE (`fy_2024` `+0.2395`, `fy_2025` `+0.1153`, `fy_2026` `-0.1654` vs. `2023` base), `per_seat` suffers a **`-25.17%`** structural discount (`p = 0.009885` normal, `p = 0.014848` `t_{31}`), whereas `pre_ai` showed zero seat discount (`+8.53%`, `p = 0.673254`). The pooled DiD interaction `seat × ai_era = -0.4264` (`SE = 0.2200`, `p = 0.052565`) sits right at the `5%` boundary, reflecting wider pre-AI variance.

Within-issuer balanced-panel Difference-in-Differences (`ex_PLTR`, comparing each firm's `pre_ai` mean to its `ai_era` mean) confirms heterogeneity inside non-seat peers:
- **`per_seat` (`n = 13`)**: median EV/NTM `11.77× → 5.35×` (median `Δ = -3.78×`, `Δln = -0.4727`).
- **`hybrid_seat_usage` (`n = 14`)**: median EV/NTM `9.25× → 8.09×` (median `Δ = +0.09×`, `Δln = +0.0692`) — virtually flat across the transition.
- **`usage_consumption` (`n = 7`)**: median EV/NTM `12.75× → 6.69×` (median `Δ = -6.03×`, `Δln = -0.4788`), heavily affected by `2021` ZIRP hypergrowth peaks.

---

## 5. Universal CAC Payback Inflation & NDR Disclosure-Attrition Audit

Nonparametric Mann-Whitney `U` (tie-corrected), Welch `t`, and deterministic seeded permutation tests (`2,000` shuffles, Mulberry32) reject the hypothesis that acquisition-cost inflation hit only seat-based incumbents:

| Hypothesis Contrast | nA / nB | Med A → Med B | MW-U z (p) | Welch p | Perm Med p |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `aiEraExactNdrSeatVsNonSeat` | 17 / 25 | 101 → 115 | -3.2181 (0.00129) | 0.012738 | 0.0005 |
| `aiEraEvNtmSeatVsNonSeatExPltr` | 30 / 57 | 5.22 → 8.39 | -1.9736 (0.048428) | 0.013152 | 0.049475 |
| `aiEraEvNtmSeatVsHybrid` | 30 / 37 | 5.22 → 8.77 | -2.2824 (0.022468) | 0.008453 | 0.049975 |
| `aiEraEvNtmSeatVsUsage` | 30 / 20 | 5.22 → 7.16 | -0.7922 (0.42827) | 0.399921 | 0.342829 |
| `cacGaapPerSeatPreVsAi` | 47 / 33 | 24.78 → 40.47 | -3.797 (0.000146) | 0.000541 | 0.001499 |
| `cacGaapNonSeatExPltrPreVsAi` | 78 / 58 | 26.5 → 36.935 | -4.035 (0.000055) | 0.002206 | 0.0005 |
| `cacGaapUsagePreVsAi` | 29 / 20 | 26.31 → 43.92 | -2.8886 (0.003869) | 0.015368 | 0.001499 |
| `aiEraCacGaapSeatVsNonSeatExPltr` | 33 / 58 | 40.47 → 36.935 | 0.3385 (0.735015) | 0.230758 | 0.558221 |

Within-issuer paired GAAP CAC payback widened across every architecture: `per_seat` (`n = 11`) `+17.05 mo`, `hybrid_seat_usage` (`n = 14`) `+9.60 mo`, and `usage_consumption` (`n = 7`) `+9.08 mo`. Because `ai_era` GAAP CAC levels show **no statistical difference** between `per_seat` (`40.47 mo`) and `non_seat_ex_pltr` (`36.935 mo`, MW-U `z = +0.3385`, `p = 0.735015`), rising customer-acquisition cost reflects saturated enterprise IT budgets and degraded organic/outbound discovery rather than seat-model design.

### NDR Disclosure-Attrition Audit (`267` Matched Issuer-Years)

| `ndr_disclosure_status` | Count | Share of Matched | Econometric Implication |
| :--- | :---: | :---: | :--- |
| `exact_disclosed` | 59 | 22.1% | Primary H1 sample (`42` AI-era, `10` pre-AI) |
| `retired_from_10k` | 30 | 11.2% | Selective attrition; potential downward bias concealment |
| `qualitative_or_threshold` | 35 | 13.1% | Interval-censored thresholds (excluded from exact median) |
| `never_disclosed` | 92 | 34.5% | Structural non-reporters (e.g. legacy/desktop/usage issuers) |
| `null` (no NDR field) | 51 | 19.1% | Missing benchmark-side disclosure |

Consequently, **within-issuer paired exact NDR** contains only **`n = 4`** issuers (`1` `per_seat`, `3` `non_seat`)—explicitly flagged **underpowered** (`pairedTestUnderpowered: true`). We therefore rely on cross-sectional AI-era exact NDR (`n = 42`) while elevating selective-disclosure bias into Counter-Evidence Pillar `CE2`.

---

## 6. Two-Factor CES / Baumol Code-vs-Distribution Elasticity & Attention-Congestion Equilibrium

Model software product value creation as a two-factor Constant Elasticity of Substitution (CES) composite (Arrow, Chenery, Minhas & Solow 1961; Nordhaus 2008; Acemoglu & Restrepo 2018) combining **code/feature execution ($C$)** and **scarce distribution/trust/compliance ($D$)** with equal baseline weight ($\alpha = 0.50$). Under cost-minimizing factor shares:

$$\frac{s_D}{s_C} = \left(\frac{1 - \alpha}{\alpha}\right)^{\sigma} \left(\frac{p_D}{p_C}\right)^{1 - \sigma}$$

| Substitution Elasticity $\sigma$ | $p_D / p_C = 10\times$ ($s_D$) | $p_D / p_C = 100\times$ ($s_D$) | $p_D / p_C = 681.8\times$ ($s_D$) | Economic Regime |
| :---: | :---: | :---: | :---: | :--- |
| 0.25 | 84.90% | 96.93% | 99.26% | Gross complements (Baumol shift → distribution) |
| 0.50 | 75.97% | 90.91% | 96.31% | Gross complements (Baumol shift → distribution) |
| 0.75 | 64.01% | 75.97% | 83.63% | Gross complements (Baumol shift → distribution) |
| 1.00 | 50.00% | 50.00% | 50.00% | Cobb-Douglas invariance |
| 1.50 | 24.03% | 9.09% | 3.69% | Gross substitutes (code expands share) |

Coupling cheap code entry ($F_C / F_{C,0}$) to free-entry business stealing (Mankiw & Whinston 1986), scarce human attention (Falkinger 2008; Ring 3C `~10–40 bits/s` conscious/linguistic bandwidth), and zero-click search interception ($\theta$) produces the equilibrium CAC amplification factor $\text{CAC}^*/\text{CAC}_0 = (F_C / F_{C,0})^{-\eta} / (1 - \theta)$ calibrated to live SQLite anchors (`GitHub LLM repos: 363 → 190,663`, `Vercel AI SDK: 682 → 1.147B/yr`, `YC AI share: 33.15% → 86.52%`, `SparkToro US zero-click: 58.5%`, `Ahrefs Pos-1 CTR drop: -34.5% to -58.0%`, `ChartMogul <$50/mo: 23% GRR / 32% NRR vs. >$250/mo: 70% GRR / 85% NRR`, `Product Hunt AI hard-dead avg: 21.89%`):

| Calibration Scenario | Entry Cost Ratio ($F_C/F_{C,0}$) | Zero-Click $\theta$ | Supply Amp. ($\eta=0.15$) | Funnel Decay Amp. | Combined CAC Multiplier |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `baseline_pre_ai` | 1.0000 | 0.0% | 1.00× | 1.00× | **1.00×** |
| `moderate_code_deflation_10x` | 0.1000 | 34.5% | 1.41× | 1.53× | **2.16×** |
| `severe_zero_click_2026_ctr` | 0.0100 | 58.0% | 2.00× | 2.38× | **4.75×** |
| `extreme_api_deflation_681x` | 0.0015 | 58.5% | 2.66× | 2.41× | **6.41×** |

---

## 7. `9`-Archetype Pareto Frontier (`5/9`), `6`-Profile & `N = 969` SMAA Simplex Sensitivity Rankings

Applying exact Pareto dominance and Stochastic Multicriteria Acceptability Analysis (SMAA; Lahdelma, Hokkanen & Salminen 1998; Tervonen & Figueira 2008) over the exact integer-grid positive simplex (`step = 0.05`, `w_i >= 0.05`, `C(19,3) = 969` weight vectors, zero floating-point drift, competition ranking with `1e-12` tie tolerance) across `[code_insulation, non_code_moat, ownership_resilience, distribution_cac]` separates durable frontiers from strictly dominated bets:

| Archetype ID | Vector `[C,M,O,D]` | Horizon | Pareto | `P(#1)` | `P(Top-3)` | `P(#9)` | Mean Rank | Range | Analogs (Alive / n) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `arch-physical-hardware-coupled` | `[5,5,3,4]` | `2030_2035` | yes | 22.50% | 87.10% | 0.00% | 2.30 | 1–5 | 3/6 |
| `arch-regulated-liability-verification` | `[5,5,3,4]` | `2028_2031` | yes | 22.50% | 87.10% | 0.00% | 2.30 | 1–5 | 4/6 |
| `arch-embedded-transaction-rail` | `[5,5,2,5]` | `2026_2028` | yes | 47.99% | 65.02% | 0.00% | 2.75 | 1–6 | 3/6 |
| `arch-open-core-protocol-runtime` | `[4,4,5,4]` | `2026_2028` | yes | 40.35% | 52.12% | 0.00% | 3.08 | 1–6 | 4/6 |
| `arch-human-trust-curated-network` | `[4,4,3,5]` | `2028_2031` | yes | 2.17% | 24.77% | 0.00% | 4.43 | 1–7 | 4/6 |
| `arch-local-first-sovereign-owned` | `[3,3,5,4]` | `2028_2031` | no | 0.00% | 21.78% | 0.00% | 5.49 | 2–7 | 5/6 |
| `arch-proprietary-data-system-of-record` | `[4,5,2,4]` | `2026_2028` | no | 0.00% | 0.00% | 0.00% | 5.96 | 4–7 | 4/6 |
| `arch-outcome-priced-vertical-agent` | `[3,3,2,3]` | `2026_2028` | no | 0.00% | 0.00% | 0.00% | 8.00 | 8–8 | 3/6 |
| `arch-thin-ai-wrapper-crud-control` | `[1,1,1,1]` | `2026_2028` | no | 0.00% | 0.00% | 100.00% | 9.00 | 9–9 | 1/6 |

- **Exact `5/9` Pareto Frontier**: `embedded_transaction_rail` (`[5,5,2,5]`, `#1` in `47.99%` of weights), `open_core_protocol_runtime` (`[4,4,5,4]`, `#1` in `40.35%`), tied pair `regulated_liability_verification` and `physical_hardware_coupled` (`[5,5,3,4]`, each `#1` in `22.50%`, Top-3 in `87.10%`, separated by `2028_2031` vs. `2030_2035` horizon and hardware BOM exposure), and `human_trust_curated_network` (`[4,4,3,5]`, `#1` in `2.17%`).
- **Exact `4/9` Strictly Dominated Set**: `local_first_sovereign_owned` (`[3,3,5,4]`, dominated by `open_core_protocol_runtime`), `proprietary_data_system_of_record` (`[4,5,2,4]`, dominated by `[5,5,3,4]` and `[5,5,2,5]`), `outcome_priced_vertical_agent` (`[3,3,2,3]`, **locked `#8/9` across `100.0%` of weights**), and negative control **`thin_ai_wrapper_crud_control`** (`[1,1,1,1]`, **locked `#9/9` across `100.0%` of weights**).
- **Rank-Order Stability (`6` Canonical Builder/Buyer Profiles, `15` Pairs)**: Pairwise Spearman $\rho$ spans `0.4335` to `0.9873` and tie-adjusted Kendall $\tau_b$ spans `0.3335` to `0.9710`—showing substantial reordering among the top five Pareto architectures by strategic objective while the bottom two remain invariant.
- **Historical Analog Survival Validation (`v_software_survival_panel`, `54` Balanced Products)**: Negative control `thin_ai_wrapper_crud_control` achieves only **`1/6 = 16.67%`** active/acquired survival (mean observed duration **`4.67 yr`**) vs. **`30/48 = 62.50%`** (`15.23 yr`) across the `8` non-control archetypes—confirming structural validity rather than circular scoring.

---

## 8. Incumbent Pricing-Pivot Audit (`13` Cases) & Control Cohorts

Across `v_saas_benchmarks_and_pivots` (`is_ai_pricing_pivot_case = 1`), **`13`** documented commercial pivots illustrate three distinct incumbent adaptation playbooks—none resembling pure-play thin wrappers:

| Org / Ticker | Period | Pivot Model | Strategic Role & Evidence Summary |
| :--- | :---: | :---: | :--- |
| `ADBE` | `2025-02` | `hybrid_seat_usage` | Open newsroom primary (Feb 12, 2025, replacing WAF-403 helpx.adobe.com): tracks Creative Cloud hybrid transition adding standalone Firefly Standard ($9.99/mo, 2,000 video/audio credits) and Firefly Pro ($29.99/mo, 7,000 credits) tiers alongside core seat subscriptions. [Verified HTTP-200 token=Firefly Standard, textLen=12306] |
| `ASAN` | `2026-12` | `hybrid_seat_usage` | Work-management seat incumbent pivoting toward credit-metered AI Studio workflows amid sub-100% NRR (96%-97% in FY26 10-K) from enterprise seat rationalization. [Verified HTTP-200 token=Asana, textLen=9899] |
| `AI` | `2022-08` | `usage_consumption` | Consumption-transition cautionary control: shifted from large multi-year enterprise subscriptions to vCPU/hour metering in FY2023, illustrating near-term revenue recognition troughs during pricing-model transitions. [Verified HTTP-200 token=Consumption, textLen=11244] |
| `FRSH` | `2026-12` | `hybrid_seat_usage` | SMB/mid-market support desk layering session-based Freddy AI Agent packs atop traditional per-agent seat plans to decouple ticket automation from seat count. [Verified HTTP-200 token=Freshdesk, textLen=8264] |
| `GTLB` | `2026-12` | `hybrid_seat_usage` | Bundles monthly GitLab Credits ($8/$16 included per user/month on Premium/Ultimate tiers) with overage metering to monetize agentic coding/DevSecOps usage beyond flat seats. [Verified HTTP-200 token=Pricing, textLen=37195] |
| `HUBS` | `2026-12` | `hybrid_seat_usage` | Official HubSpot legal Products & Services Catalog (replaces hubspot.com/pricing 17-char JS SPA shell): hybrid CRM pricing combining core seat tiers, marketing-contact volume bands, and Breeze AI credit allowances. [Verified HTTP-200 token=HubSpot, textLen=30532] |
| `INTERCOM-FIN` | `2025-01` | `outcome_based` | Documents strict one-outcome-per-conversation billing boundary and measurable resolution criteria governing $0.99 outcome charges. [Verified HTTP-200 token=outcome, textLen=13880] |
| `INTERCOM-FIN` | `2026-12` | `outcome_based` | Pure outcome-based pricing benchmark: $0.99 per verified resolved support outcome ($1.99 per voice outcome), deployable across third-party helpdesks without forcing seat migration. [Verified HTTP-200 token=$0.99, textLen=13465] |
| `CRM` | `2025-05` | `hybrid_seat_usage` | May 15, 2025 pivot beyond $2/conversation into Flex Credits ($500 per 100,000 credits; 20 credits = $0.10/action) plus Flex Agreements letting enterprises reallocate unused seat licenses toward AI agent consumption. [Verified HTTP-200 token=Flex Credits, textLen=12779] |
| `CRM` | `2026-12` | `hybrid_seat_usage` | Current Agentforce commercial packaging layering conversation, Flex Credit action packs, and per-user enterprise add-ons atop core CRM seat contracts. [Verified HTTP-200 token=Agentforce, textLen=39823] |
| `ZENDESK-AI` | `2025-06` | `outcome_based` | Post-take-private Zendesk outcome-based pricing framework linking AI agent fees to verified Automated Resolutions alongside agent seat subscriptions. [Verified HTTP-200 token=Outcome-based pricing, textLen=34069] |
| `ZENDESK-AI` | `2026-12` | `hybrid_seat_usage` | Zendesk hybrid agent-seat plus automated-resolution AI agent packaging, reflecting the transition from pure pre-AI seat licensing (taken private Nov 2022) to outcome-linked metering. [Verified HTTP-200 token=AI agent, textLen=23545] |
| `ZM` | `2026-12` | `hybrid_seat_usage` | Transition from earlier bundled $0 AI Companion seat-defense posture to rebranded ZoomMate: limited free ZoomMate Basic included with Workplace Basic alongside paid /user/month tier including 2,200 recurring AI credits per user/month. [Verified HTTP-200 token=ZoomMate, textLen=26137] |

Two pivots highlight commercial-transition tension: **Zoom (`ZM`)** illustrates the shift away from its earlier bundled `$0` AI Companion seat-defense posture into rebranded **ZoomMate** (free limited `ZoomMate Basic` plus paid `/user/month` plans metering `2,200 AI credits/user/month`); **C3.ai (`AI`)** documents the *consumption-transition cautionary control*, where shifting from large multi-year subscriptions to vCPU-hour metering created short-term revenue volatility and guidance resets. Public panel control cohorts additionally include **`4` desktop/EDA controls** (`ADBE`, `ADSK`, `SNPS`, `U`) and **`5` exited/acquired controls** (`CFLT`, `HCP`, `NEWR`, `SPLK`, `ZEN`) guarding against pure-survivorship bias.

---

## 9. Six-Pillar Steelmanned Counter-Evidence, Bidirectional `2027–2033` Falsification Matrix & Handoffs

Every hypothesis `H1–H5` is bounded by explicit steelmanned counter-evidence and bidirectional falsification triggers:

| Pillar | Steelmanned Objection | Live Empirical Anchor | Bidirectional `2027–2033` Falsification Trigger |
| :---: | :--- | :--- | :--- |
| **CE1** · Macro Interest-Rate & ZIRP Normalization Confounder | Headline pre-AI to AI-era SaaS multiple compression largely reflects discount-rate repricing after 2020-2021 zero-interest hypergrowth rather than AI code commoditization alone. | real_10y_yield_pct swung -1.16% -> 2.93%; BVP-EMCLOUD fell 14.13x (2021-08) -> 3.97x (2022-11) before ChatGPT, and usage_consumption dropped within-issuer from 2021 peaks. | If real 10y yields fall below 1.0% during 2027-2031 without restoring per_seat EV/NTM above 8x, structural AI seat repricing is confirmed; if per_seat rebounds >= 9x with flat NDR, rates dominate. |
| **CE2** · NDR Selective Disclosure Attrition & Small Paired Sample | Stopping disclosure of exact NDR removes deteriorating issuers unevenly, biasing cross-sectional exact_disclosed comparisons and leaving within-issuer paired NDR tests underpowered. | Matched issuer-years (n=267): exact_disclosed=59, retired_from_10k=30, qualitative_or_threshold=35, never_disclosed=92, null=51; paired exact NDR n=4. | If SEC mandates standardized NRR/GRR disclosure or >= 15 paired issuers resume reporting by 2029, re-estimate paired DiD; widened seat-vs-non-seat gap confirms H1. |
| **CE3** · Incumbent per_seat Cash-Flow Resilience & Enterprise Buy-Over-Build Persistence | Mature seat incumbents converted slower growth into higher free cash flow, bundled AI add-ons (e.g., Zoom's initial $0 AI Companion defense before its 2026 ZoomMate credit tier), and retained enterprise compliance gravity rather than collapsing. | per_seat median FCF margin climbed 18.28% -> 29.07% (+10.79 pp) while holding Rule of 40 = 41.82%; Menlo enterprise survey shifted 47% build -> 24% build (P11.04). | Confirmed if per_seat maintains >= 25% median FCF margin and <= 3% enterprise logo churn to internal AI rebuilds through 2029; falsified if core ERP/CRM/HCM migrations exceed 20% of Fortune 1000. |
| **CE4** · Single-Issuer PLTR Outlier & Pure-Usage Margin Volatility | Pooling PLTR distorts non-seat averages wildly, while pure consumption introduces revenue volatility, inference COGS drag, and sales-comp friction (C3.ai FY23 cautionary control). | outcome_based has n=1 public issuer (PLTR, 2026 Q R40=147.59%); usage_consumption 2026 Q OpM=0.32% and SBC=19.6%. | If >= 3 audited pure-outcome vendors reach >= 65% GAAP gross margin and positive GAAP operating margin by 2028-Q4, outcome pricing scales beyond PLTR; otherwise hybrid seat+usage dominates. |
| **CE5** · Ordinal 1-5 Archetype Rubrics, Tied Vectors & Hardware BOM Risk | Additive linear weights over ordinal 1-5 rubric scores cannot measure nonlinear threshold risks like inventory bankruptcies, FDA revocations, or agent attribution disputes. | regulated_liability_verification and physical_hardware_coupled tie identically at [5,5,3,4], yet diverge on target horizon (2028_2031 vs 2030_2035) and capital intensity (Humane AI Pin, Bird). | Confirmed if hardware-coupled AI entrants sustain >= 40% blended GM while vertical agents stay < 50% GM; falsified if commoditized BOMs drop integrated hardware-software GM below 25% by 2033. |
| **CE6** · CES Substitution Elasticity Uncertainty (sigma >= 1 Counter-Case) | If agent-to-agent protocols bypass ~10-40 bits/s human attention bottlenecks or expand addressable software tasks elastically (Jevons effect), code-centric economics could expand rather than shrink. | Under sigma=1.00 (Cobb-Douglas), 681.8x code deflation leaves distShare constant at 0.5000; under sigma=1.50 (gross substitutes), distShare falls to 0.036885. | Confirmed if empirical S&M/R&D ratio keeps rising and zero-click search stays >= 55% through 2030; falsified if autonomous agent marketplaces cut median CAC payback below 18 months. |

**Cross-Phase Handoffs & Post-Convergence (`W1–W3`)**: **`P11.09`** ([Pre-Registered Ring 2D Forecasts](./preregistered-software-saas-forecasts.md)) is complete (`31` `software_and_saas_evolution` forecasts `2027–2038`, `v5-ring2d`), Phase 11 Wave 2 (`phase11-cards.ts`) attached **`40/40` `structured_digest_only` local digests** (`content/sources/digests/p1108-oa-*.md` within `4,177 / 4,177 = 100.0%` global local `.md`), and Wave 3 promoted both Ring `2C→2D` feedback loops in `data/synthesis/mechanisms.yaml` to **`empirically_observed`** (`36` sources each) and enriched `blk/verification-gap` (`30 → 38`). See [Rings 2C–2D Master Index](./README.md) and [Public SaaS Panel (`46/46`) & Archetypes (`9/9`) Catalog](./saas-panel-and-archetypes-catalog.md). **`P13.12`** (`analysis/saas_apocalypse.py`) can ingest `dist/views/v_saas_equilibrium_panel.json` (`283` rows `1:1`) and `dist/views/v_post_ai_archetypes.json` (`9` rows) directly for publication-grade cross-verification.

---

## 10. References (`40/40` `src-p1108-oa-*`, OpenAlex `CC0-1.0`, `structured_digest_only`)

All `40` methodological references were retrieved strictly via zero-credit direct OpenAlex `/works/W...` API endpoints (`CC0-1.0`, upgraded in Wave 2 from step-time `metadata_only` to `storage_mode: structured_digest_only` local digests, SHA-256 verified, **`280,930` cumulative live citations**, mean **`7,023.3`**, `1904-01-01` to `2023-04-29`, `0` canonical URL collisions preserving `dup_urls = 4` exact). Fifteen already-canonical OpenAlex URLs (`W2033912020`, `W3122377642`, `W2169544344`, `W4252733663`, `W3123695987`, `W4252846263`, `W1821977771`, `W2155379226`, `W2151169308`, `W1975680228`, `W3122946301`, `W2017732813`, `W2154047954`, `W2099749780`, `W2109390866`) are cross-referenced only in prose; twelve wrong-paper or HTTP-`404` DOI traps are mechanically banned. Canonical DOI override verified upstream: `W3122305203` (*Edelman, Ostrovsky & Schwarz 2007*) carries `10.1257/000282807780323523`.

| # | `source_id` | Published | Cites | Authors & Title | OpenAlex Endpoint |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `src-p1108-oa-acemoglu-2002` | `2002-10-01` | 2,446 | Daron Acemoğlu — *Directed Technical Change* | https://api.openalex.org/works/W1989393566 |
| 2 | `src-p1108-oa-acemoglu-restrepo-2018` | `2018-06-01` | 4,941 | Daron Acemoğlu, Pascual Restrepo — *The Race Between Machine and Man: Implications of Technology for Growth, Factor Shares and Employment* | https://api.openalex.org/works/W3125498346 |
| 3 | `src-p1108-oa-arellano-1987` | `1987-11-01` | 2,271 | Manuel Arellano — *PRACTITIONERS’ CORNER: Computing Robust Standard Errors for Within‐groups Estimators* | https://api.openalex.org/works/W2118859991 |
| 4 | `src-p1108-oa-arrow-chenery-minhas-solow-1961` | `1961-08-01` | 2,974 | Kenneth Joseph Arrow, Hollis Burnley Chenery, B. S. Minhas, Robert M. Solow — *Capital-Labor Substitution and Economic Efficiency* | https://api.openalex.org/works/W2072312726 |
| 5 | `src-p1108-oa-autor-levy-murnane-2003` | `2003-11-01` | 10,557 | David H. Autor, Frank S. Levy, Richard J. Murnane — *The Skill Content of Recent Technological Change: An Empirical Exploration* | https://api.openalex.org/works/W2892380133 |
| 6 | `src-p1108-oa-barron-barrett-1996` | `1996-11-01` | 855 | F. Hutton Barron, Bruce E. Barrett — *Decision Quality Using Ranked Attribute Weights* | https://api.openalex.org/works/W2013727301 |
| 7 | `src-p1108-oa-bertrand-duflo-mullainathan-2004` | `2004-02-01` | 13,434 | Marianne Bertrand, Esther Duflo, Sendhil Mullainathan — *How Much Should We Trust Differences-In-Differences Estimates?* | https://api.openalex.org/works/W2096684396 |
| 8 | `src-p1108-oa-brans-vincke-1985` | `1985-06-01` | 4,062 | Jean Pierre Brans, Philippe Vincke — *Note—A Preference Ranking Organisation Method* | https://api.openalex.org/works/W1748537427 |
| 9 | `src-p1108-oa-callaway-santanna-2021` | `2020-12-17` | 13,305 | Brantly Callaway, Pedro H. C. Sant’Anna — *Difference-in-Differences with multiple time periods* | https://api.openalex.org/works/W3113269512 |
| 10 | `src-p1108-oa-cameron-gelbach-miller-2008` | `2008-07-22` | 6,935 | A. Colin Cameron, Jonah B. Gelbach, Douglas L. Miller — *Bootstrap-Based Improvements for Inference with Clustered Errors* | https://api.openalex.org/works/W3122178585 |
| 11 | `src-p1108-oa-cameron-miller-2015` | `2015-04-28` | 8,294 | A. Colin Cameron, Douglas L. Miller — *A Practitioner’s Guide to Cluster-Robust Inference* | https://api.openalex.org/works/W2118836230 |
| 12 | `src-p1108-oa-chirinko-2008` | `2007-11-26` | 498 | Robert S. Chirinko — *σ: The long and short of it* | https://api.openalex.org/works/W2150617721 |
| 13 | `src-p1108-oa-deb-pratap-agarwal-meyarivan-2002` | `2002-04-01` | 57,946 | Kalyanmoy Deb, Amrit Pratap, S. Agarwal, T. Meyarivan — *A fast and elitist multiobjective genetic algorithm: NSGA-II* | https://api.openalex.org/works/W2126105956 |
| 14 | `src-p1108-oa-edelman-ostrovsky-schwarz-2007` | `2007-02-01` | 1,995 | Benjamin L. Edelman, Michael Ostrovsky, Michael H. Schwarz — *Internet Advertising and the Generalized Second-Price Auction: Selling Billions of Dollars Worth of Keywords* | https://api.openalex.org/works/W3122305203 |
| 15 | `src-p1108-oa-ellison-2005` | `2005-05-01` | 528 | Glenn Ellison — *A Model of Add-On Pricing* | https://api.openalex.org/works/W2100850991 |
| 16 | `src-p1108-oa-ellison-ellison-2009` | `2009-01-01` | 777 | Glenn Ellison, Sara Fisher Ellison — *Search, Obfuscation, and Price Elasticities on the Internet* | https://api.openalex.org/works/W2892331156 |
| 17 | `src-p1108-oa-falkinger-2008` | `2008-09-20` | 249 | Josef Falkinger — *Limited Attention as a Scarce Resource in Information‐Rich Economies* | https://api.openalex.org/works/W2003333762 |
| 18 | `src-p1108-oa-hotelling-1929` | `1929-03-01` | 10,106 | Harold Hotelling — *Stability in Competition* | https://api.openalex.org/works/W4240491954 |
| 19 | `src-p1108-oa-kendall-1938` | `1938-06-01` | 10,060 | Maurice G. Kendall — *A NEW MEASURE OF RANK CORRELATION* | https://api.openalex.org/works/W1985514943 |
| 20 | `src-p1108-oa-klump-mcadam-willman-2007` | `2007-02-01` | 500 | Rainer Klump, Peter McAdam, Alpo Willman — *Factor Substitution and Factor-Augmenting Technical Progress in the United States: A Normalized Supply-Side System Approach* | https://api.openalex.org/works/W2009692480 |
| 21 | `src-p1108-oa-kremer-1993` | `1993-08-01` | 2,088 | Michael R. Kremer — *The O-Ring Theory of Economic Development* | https://api.openalex.org/works/W2003214452 |
| 22 | `src-p1108-oa-lahdelma-hokkanen-salminen-1998` | `1998-04-01` | 903 | Risto Lahdelma, Joonas Hokkanen, Pekka Salminen — *SMAA - Stochastic multiobjective acceptability analysis* | https://api.openalex.org/works/W1966434644 |
| 23 | `src-p1108-oa-leon-ledesma-mcadam-willman-2010` | `2010-09-01` | 483 | Miguel A. León‐Ledesma, Peter McAdam, Alpo Willman — *Identifying the Elasticity of Substitution with Biased Technical Change* | https://api.openalex.org/works/W2165393354 |
| 24 | `src-p1108-oa-mankiw-whinston-1986` | `1986-01-01` | 1,502 | N. Gregory Mankiw, Michael D. Whinston — *Free Entry and Social Inefficiency* | https://api.openalex.org/works/W1974876572 |
| 25 | `src-p1108-oa-mann-whitney-1947` | `1947-03-01` | 19,872 | Henry B. Mann, Douglas R. Whitney — *On a Test of Whether one of Two Random Variables is Stochastically Larger than the Other* | https://api.openalex.org/works/W1972978214 |
| 26 | `src-p1108-oa-nordhaus-2008` | `2008-02-27` | 225 | William D. Nordhaus — *Baumol's Diseases: A Macroeconomic Perspective* | https://api.openalex.org/works/W1587976660 |
| 27 | `src-p1108-oa-oberfield-raval-2021` | `2021-01-01` | 366 | Ezra Oberfield, Devesh R. Raval — *Micro Data and Macro Technology* | https://api.openalex.org/works/W3124305450 |
| 28 | `src-p1108-oa-petersen-2009` | `2008-06-03` | 12,305 | Mitchell A. Petersen — *Estimating Standard Errors in Finance Panel Data Sets: Comparing Approaches* | https://api.openalex.org/works/W3125688476 |
| 29 | `src-p1108-oa-roth-santanna-2023` | `2023-04-29` | 3,417 | Jonathan Roth, Pedro H. C. Sant’Anna, Alyssa M. Bilinski, John Poe — *What’s trending in difference-in-differences? A synthesis of the recent econometrics literature* | https://api.openalex.org/works/W4367396771 |
| 30 | `src-p1108-oa-saaty-1977` | `1977-06-01` | 12,973 | Thomas L. Saaty — *A scaling method for priorities in hierarchical structures* | https://api.openalex.org/works/W2020407132 |
| 31 | `src-p1108-oa-salop-1979` | `1979-01-01` | 3,495 | Steven C. Salop — *Monopolistic Competition with Outside Goods* | https://api.openalex.org/works/W207308276 |
| 32 | `src-p1108-oa-spearman-1904` | `1904-01-01` | 11,887 | Charles Edward Spearman — *The Proof and Measurement of Association between Two Things* | https://api.openalex.org/works/W2078483536 |
| 33 | `src-p1108-oa-spence-1976` | `1976-06-01` | 1,688 | Michael Spence — *Product Selection, Fixed Costs, and Monopolistic Competition* | https://api.openalex.org/works/W2149622048 |
| 34 | `src-p1108-oa-tervonen-figueira-2008` | `2007-11-19` | 349 | Tommi Tervonen, José Rui Figueira — *A survey on stochastic multicriteria acceptability analysis methods* | https://api.openalex.org/works/W1988999326 |
| 35 | `src-p1108-oa-triantaphyllou-sanchez-1997` | `1997-01-01` | 925 | Evangelos Triantaphyllou, Alfonso Sánchez — *A Sensitivity Analysis Approach for Some Deterministic Multi‐Criteria Decision‐Making Methods* | https://api.openalex.org/works/W2036962258 |
| 36 | `src-p1108-oa-varian-2007` | `2006-11-17` | 1,230 | Hal R. Varian — *Position auctions* | https://api.openalex.org/works/W4231144620 |
| 37 | `src-p1108-oa-weyl-2010` | `2010-09-01` | 963 | Eric Glen Weyl — *A Price Theory of Multi-Sided Platforms* | https://api.openalex.org/works/W2116471306 |
| 38 | `src-p1108-oa-white-1980` | `1980-05-01` | 30,431 | Halbert White — *A Heteroskedasticity-Consistent Covariance Matrix Estimator and a Direct Test for Heteroskedasticity* | https://api.openalex.org/works/W2108818539 |
| 39 | `src-p1108-oa-wilcoxon-1945` | `1945-12-01` | 22,169 | Frank Wilcoxon — *Individual Comparisons by Ranking Methods* | https://api.openalex.org/works/W4252684946 |
| 40 | `src-p1108-oa-young-1988` | `1988-12-01` | 926 | H. Patrick Young — *Condorcet's Theory of Voting* | https://api.openalex.org/works/W2140897975 |
