# Pre-Registered Multi-Decade Forecast Set v1 (`2027–2040+`)

> **Academic & Non-Advisory Notice**: All forecasts, probabilities, credit/CapEx stress thresholds, and equity-cycle metrics in this document are strictly **reproducible academic macroeconomics and technology-forecasting research** anchored to public filings (`SEC EDGAR`, `FRED`, `Shiller IE Data`, `BIS`, `IMF`, `CBO`, `Philadelphia Fed`) and live canonical SQLite views. Nothing in this repository constitutes financial, trading, or investment advice.
>
> **Pre-Registration Anchor**: Every record in [forecasts.jsonl](../../data/audits/forecasts.jsonl) (`56` append-only rows) is permanently anchored to parent Git commit **`c79e21db7711dc2398e2677f5d70862f16dc128c`** on branch `auto/phases-4-8` (`registered_at: 2026-12-27T04:00:00Z`), prior to the commit inserting `forecasts.jsonl`, eliminating circular self-hashing. Future updates must append `v2` rows under new Git SHAs without overwriting historical entries.

---

## 1. Executive Summary & Phase 4 (`32 / 32`) Completion Gate

This monograph registers **`v1`** of the `ai-research` pre-registered multi-decade forecast ledger ([forecasts.jsonl](../../data/audits/forecasts.jsonl)), fulfilling the Phase 4 completion gate (`SPEC.md` §15.2 `bun run score-forecasts [--json]`) alongside `bun run macro-audit` and `bun run audit-claims`. Across **`47` populated / `55` registered tables** (`61,417` canonical records and `22,573` FTS5 rows at the `P4.32` step-completion baseline, **`48` SQL views / `49` JSON exports** incl. View `#48 v_forecast_scorecard`), **`56` forecasts** span all **`4` `forecaster_type` categories** and all **`6` `forecast_domain` buckets**, backed by **`55 / 56` SHA-256-verified HTTP-200 primary sources** (`1` honest `null`-SHA on YouTube video metadata `src-tesla-optimus-20k-week-2026`, zero WAF bypasses, zero synthetic hashes).

| Forecaster Type | Total Rows | Resolved | SHA-Verified | Mean Brier (Resolved) | Mean Log-Loss (`eps=1e-6`) | BSS (vs. Cohort Base Rate) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`ai_research_preregistered`** | `34` | `0` | `34` | `null` | `null` | `null` |
| **`metaculus_community`** | `10` | `2` | `10` | `0.000055` | `0.006527` | `null` *(degenerate base rate `0.0`)* |
| **`frontier_lab`** | `6` | `4` | `5` | `0.452500` | `1.161498` | `-1.413333` |
| **`economist_consensus`** | `6` | `0` | `6` | `null` | `null` | `null` |
| **Total / All Strata** | **`56`** | **`6`** | **`55`** | *stratified only* | *stratified only* | *stratified only* |

| Forecast Domain | `ai_research_preregistered` | External Baselines | Resolved |
| :--- | :---: | :---: | :---: |
| `macro_regime` | `10` (`2` × `5`-state simplices) | `1` | `0` |
| `computer_use_agentic_security` | `4` | `0` | `0` |
| `ai_rd_rsi_proxies` | `5` | `5` | `3` |
| `spof_supply_and_insurability` | `5` | `6` | `2` |
| `capex_credit_equity_gpu_cycle` | `6` | `4` | `1` |
| `macro_tfp_and_labor` | `4` | `6` | `0` |

**Core Empirical Headline (`Finding #67`)**: Pre-registered probabilities anchor **`Regime B` (Jagged Bounded Domain Tool-AI)** as the modal dominant trajectory at both **`2030-12-31` (`0.32`)** and **`2040-12-31` (`0.28`)**, flanked at `2030` by **`Regime D` (`0.24`, Solow/grid/liability saturation)** and **`Regime E` (`0.22`, CapEx/credit/depreciation reset)**, while **`Regime A` (Fast RSI)** sits at `0.06` (`2030`) → `0.14` (`2040`). Across **`15` paired `question_cluster_id` comparisons**, our probabilities diverge sharply from online AGI/productivity optimism (`-84.0 pp` vs. Metaculus `#384` test-score parity; `-58.82 pp` vs. Metaculus `#43087` gross labor productivity `2030`; `-47.0 pp` vs. Amodei `~2027` "country of geniuses") while converging tightly with institutional tail-risk baselines (`-0.8 pp` / `+1.0 pp` vs. Metaculus `#11480` Taiwan `2030`/`2035`; `+3.0 pp` vs. BIS Bulletin 143 credit stress; `-3.0 pp` vs. CBO 2026 potential-GDP/AI TFP).

---

## 2. Proper-Scoring Methodology & Pass `4af` Mechanical Enforcement

Scoring follows **Glenn W. Brier (1950)** (`src-fcst-brier-1950-mwr`, *Monthly Weather Review* `78(1):1–3`) and **Allan H. Murphy (1973)** (`src-fcst-murphy-1973-jam`, *Journal of Applied Meteorology* `12(4):595–600`), implemented deterministically with zero external dependencies in [forecast-scorer.ts](../../packages/cli/src/forecast-scorer.ts) and verified at SQL compile time inside View `#48 v_forecast_scorecard` (using SQLite native natural-log **`LN()`**, never base-10 `LOG()`):

- **Brier Score**: $\text{BS}(p, y) = (p - y)^2 \in [0, 1]$ (`maxBrierParityErr = 0.000000`).
- **Clipped Log-Loss (`eps = 1e-6`)**: $\text{LL}(p, y) = -\left[y \ln(p_c) + (1-y)\ln(1-p_c)\right]$ with $p_c = \min(1-10^{-6}, \max(10^{-6}, p))$ (`maxLogLossParityErr = 0.000000`).
- **Brier Skill Score (BSS)**: $\text{BSS} = 1 - \overline{\text{BS}} / [\bar{o}(1-\bar{o})]$, returning `null` whenever cohort base rate $\bar{o} \in \{0, 1\}$.
- **Murphy Vector Partition**: $\overline{\text{BS}} = \text{REL} - \text{RES} + \text{UNC}$, evaluated both **exactly** across distinct probabilities (`checkResidual = 5.55e-17` over `n = 6` resolved rows: `REL = 0.190574`, `RES = 0.027778`, `UNC = 0.138889`, `meanBrier = 0.301685`) and in **5 equal-width bins** (`checkResidual = 4.08e-6`: `[0.00,0.20)` `n=2`, `[0.60,0.80)` `n=1`, `[0.80,1.00]` `n=3`).
- **Anti-Pooling Discipline**: `ZERO_CROSS_HORIZON_GRAND_MEAN` forbids averaging probabilities across incompatible domains, event definitions, or horizons (`pooled_probability_grand_mean` is absent by design).
- **Validator Pass `4af` (`7` Mechanical Guards)** in [validator.ts](../../packages/cli/src/validator.ts) rejects at CI time: (1) non-SHA/non-DOI anchors, (2) Brier (`>1e-4`) or log-loss (`>1e-3`) mismatches and premature scores on unresolved rows, (3) inverted `[low, mid, high]` probability bands, (4) missing provenance/rationale/counter-evidence or `issuer_org_id` on external forecasters, (5) anti-hindsight violations (`resolution_date <= registered_at` on `ai_research_preregistered`), (6) incomplete or non-unit Macro-Regime `A`–`E` simplices (`|sum - 1.0| > 0.001`), and (7) non-academic trading/advisory imperatives.

---

## 3. Macro-Regimes `A`–`E` Dominant-Trajectory Probability Simplices (`2030` vs. `2040`)

Each horizon encodes a **mutually exclusive, collectively exhaustive** dominant primary regime (`data/registries/regimes.yaml`). Maximum possible Shannon entropy across `5` states is $\log_2(5) = 2.3219$ bits (`1.6094` nats).

| Regime | Code | `2030-12-31` (`[Low, High]`) | `2040-12-31` (`[Low, High]`) | Shift (`2040 - 2030`) | Key Empirical Anchor |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Fast Takeoff / RSI** | `A` | `0.06` `[0.02, 0.14]` | `0.14` `[0.05, 0.28]` | `+0.08` | `0` `tier4` discoveries (`P4.24`); `2.35×–10.29×` METR decay (`P4.30`) |
| **Jagged Bounded Tool-AI** *(modal)* | `B` | **`0.32`** `[0.22, 0.44]` | **`0.28`** `[0.18, 0.40]` | `-0.04` | DCRI Spearman $\rho = 0.8307$ (`P3.11`); DARPA AIxCC `$152`/task |
| **Multi-Wave S-Curves** | `C` | `0.16` `[0.09, 0.25]` | `0.26` `[0.16, 0.38]` | `+0.10` | Wave 1 data walls; `10^4×–10^5×` bio sample-efficiency gap |
| **Physical / Institutional Saturation** | `D` | `0.24` `[0.16, 0.34]` | `0.18` `[0.10, 0.28]` | `-0.06` | `5.08 yr` LBNL queues; `13.048 GW` litigation/bans; `5/5` ZDR walls |
| **Bubble Reset & Digestion** | `E` | `0.22` `[0.13, 0.33]` | `0.14` `[0.07, 0.24]` | `-0.08` | `38.33` CAPE (`41.09` peak); `$709.81B` CapEx; `+$18.29B` TTM FCF |
| **Simplex Sum / Validity / Entropy** | — | **`1.000` (`valid`)** · `2.1673 bits` (`1.5023 nats`) | **`1.000` (`valid`)** · `2.2590 bits` (`1.5658 nats`) | `+0.0917 bits` | Honest epistemic dispersion rises with horizon |

The `0.22 → 0.14` drop in `Regime E` reflects Perez-style Deployment Phase resumption on lower-cost amortized infrastructure post-reset, while `Regime C` (`0.16 → 0.26`) and `Regime A` (`0.06 → 0.14`) gain mass as a 14-year window spans multiple post-Transformer architectural generations.

---

## 4. `2027–2030` CapEx, Credit, SPV, Equity-Cycle & GPU-Depreciation-Breakeven Forecasts

Live SQLite anchors from `v_macro_debt_reconsolidation`, `v_historical_bubble_cliometrics`, and `v_automation_demand_signals`: 5-hyperscaler True-TTM CapEx **`$709.807B`** (`3.77×` D&A; Q-ann. `$930.992B`), True-TTM FCF **`+$18.290B`** (`-$76.289B` SBC-adj.), Shiller CAPE **`38.33`** (`41.09` peak, `2026-08`), real 10Y Treasury **`2.86%`** (`ECY 0.96%`), HY OAS **`355 bps`**, IG OAS **`96 bps`**.

| Forecast ID | Resolution Date | `p` `[Low, High]` | Binary Threshold (Academic Research Only) | Key Paired Baseline |
| :--- | :---: | :---: | :--- | :--- |
| `fcst-pre-capex-raise-5d-penalty-2027` | `2027-12-31` | **`0.62`** `[0.46, 0.76]` | Median 5d return(raised) < median 5d return(maintained) | `2026` perm `p = 0.0083` (`-5.28%` vs `+10.99%`) |
| `fcst-pre-sdh100rt-sub150-life-cut-2028` | `2028-12-31` | **`0.54`** `[0.38, 0.70]` | `SDH100RT < $1.50/hr` AND `>=2` peers cut GAAP life `<=5 yr` | `AMZN` already reversed `6 → 5 yr` (`+$1.4B` D&A) |
| `fcst-pre-neocloud-spv-stress-hy600-2029` | `2029-12-31` | **`0.48`** `[0.32, 0.64]` | Top-5 neocloud/SPV restructuring OR `>=$5B` RVG OR HY OAS `>=600 bps` | BIS `143` (`0.45`, $\Delta = +0.03$) |
| `fcst-pre-hyperscaler-capex-cut-15pct-2028` | `2028-12-31` | **`0.46`** `[0.30, 0.62]` | Aggregate 5-hyperscaler SEC CapEx `<= -15%` YoY | IMF WEO Oct `2026` (`0.35`, $\Delta = +0.11$) |
| `fcst-pre-cape-compress-30pct-sp500dd-2029` | `2029-12-31` | **`0.44`** `[0.28, 0.60]` | Shiller CAPE `<= 28.76` (`-30%` vs `41.09`) OR real S&P 500 DD `>=30%` | `18q` completed-cycle median (`P4.22`) |
| `fcst-pre-ai-profit-clears-gpu-depr-2030` | `2030-12-31` | **`0.36`** `[0.22, 0.52]` | Net AI recurring gross profit clears `$1.01T–$1.86T/yr` rev hurdle | Metaculus `#38405` `$100B` single-lab (`0.73`, $\Delta = -0.37$) |

Note the structural arithmetic behind `fcst-pre-ai-profit-clears-gpu-depr-2030`: even if Metaculus `#38405` resolves Yes (`73%` that one frontier lab hits `$100B` annualized top-line revenue in `2027`), `$100B` gross revenue represents less than **`10%`** of the industry-wide `$1,014.01B–$1,861.98B/yr` steady-state depreciation-breakeven envelope (`P4.21`).

---

## 5. Wave 3 Computer-Use, Agentic Security, AI R&D / RSI & Discovery Proxies (`2027–2035`)

| Domain | Forecast ID | Date | `p` `[Low, High]` | Threshold | Empirical Baseline |
| :--- | :--- | :---: | :---: | :--- | :--- |
| Computer-Use / Security | `fcst-pre-wave3-enterprise-zdr-persist-2029` | `2029-12-31` | **`0.78`** `[0.65, 0.88]` | `>=80%` F500 regulated tiers retain ZDR/MDM bans | `5/5` (`100%`) tiers today (`P3.13`, `P4.27`) |
| Computer-Use / Security | `fcst-pre-openweight-lag2-sub9mo-2028` | `2028-12-31` | **`0.42`** `[0.28, 0.58]` | P2.15 Lag 2 consumer-HW gap `< 9.0 mo` | `9.3–14.7 mo` baseline; `-16.17` ECI gap (`P4.28`) |
| Computer-Use / Security | `fcst-pre-workarena-l3-85pct-2029` | `2029-12-31` | **`0.18`** `[0.08, 0.32]` | WorkArena L3 `>= 85.0%` zero-retention ERP | `11.50%` max (`mean 1.70%`, `P3.13`) |
| Computer-Use / Security | `fcst-pre-pi-residual-asr-sub010pct-2028` | `2028-12-31` | **`0.12`** `[0.04, 0.24]` | GA agent indirect PI ASR `<= 0.1025%` (`p*(5%,50)`) | `1%` residual = `39.50%` hijack @ `n=50` (`P4.27`) |
| AI R&D / RSI | `fcst-pre-post-transformer-10x-eff-2035` | `2035-12-31` | **`0.52`** `[0.35, 0.68]` | Non-Transformer `>=10×` sample-eff in prod | `10^4×–10^5×` bio gap (`blk/continual-online-learning`) |
| AI R&D / RSI | `fcst-pre-tier4-discovery-2035` | `2035-12-31` | **`0.40`** `[0.24, 0.58]` | `>=1` replicated `tier4_paradigm_new_theory` | `0 / 13` discovery studies today (`P4.24`) |
| AI R&D / RSI | `fcst-pre-rebench-paperbench-75pct-2028` | `2028-12-31` | **`0.34`** `[0.20, 0.50]` | Independent PaperBench/RE-Bench `>=75%` | `21.0%` best 20-paper (`o1 26.6%` vs `PhD 41.4%`) |
| AI R&D / RSI | `fcst-pre-metr-h80-40h-2030` | `2030-12-31` | **`0.28`** `[0.14, 0.45]` | METR `80%` horizon `>= 2,400 min` (`40h`) | `69.87–185.91 min` peak (`13×–34×` jump needed) |
| AI R&D / RSI | `fcst-pre-tier4-discovery-2030` | `2030-12-31` | **`0.15`** `[0.06, 0.28]` | `>=1` replicated `tier4_paradigm_new_theory` | `0 / 13` today; A-Lab `0/43` re-audit |

---

## 6. SPOF Supply-Chain Disruption, Insurability, DNA Screening & Macro TFP / Labor (`2029–2035`)

| Domain | Forecast ID | Date | `p` `[Low, High]` | Threshold | Live Anchor / Paired Baseline |
| :--- | :--- | :---: | :---: | :--- | :--- |
| SPOF / Insurability | `fcst-pre-cyber-agentic-insur-exclusion-2030` | `2030-12-31` | **`0.58`** `[0.42, 0.72]` | `>=2` top-10 insurers exclude AI agents OR `>=1` G7 statutory freeze | Lloyd's `Y5381`; `14.33×` patch lag (`P4.26`) |
| SPOF / Insurability | `fcst-pre-global-dna-screening-95pct-2030` | `2030-12-31` | **`0.38`** `[0.22, 0.55]` | Global DNA synthesis screening `>=95%` order volume | IGSC `~80%` vs IBBIS / EO `14292` (`P4.29`) |
| SPOF / Insurability | `fcst-pre-nontaiwan-5nm-cowos-25pct-2031` | `2031-12-31` | **`0.32`** `[0.18, 0.48]` | Non-Taiwan `<5nm` + CoWoS `>=25%` H100e | TSMC `96.29%` (`2026-Q2`, `P4.06`/`P4.11`) |
| SPOF / Insurability | `fcst-pre-h100e-halt-40pct-2035` | `2035-12-31` | **`0.26`** `[0.14, 0.42]` | `>=40%` H100e shipment halt for `>=2` qtrs | `60 mo` mid TSMC halt; Metaculus `#11480` (`0.250`) |
| SPOF / Insurability | `fcst-pre-h100e-halt-40pct-2030` | `2030-12-31` | **`0.14`** `[0.06, 0.26]` | `>=40%` H100e shipment halt for `>=2` qtrs | `10–11d` LNG buffer; Metaculus `#11480` (`0.148`) |
| Macro TFP / Labor | `fcst-pre-us-tfp-150bps-2035` | `2035-12-31` | **`0.42`** `[0.26, 0.58]` | 3-yr avg U.S./OECD TFP `>= +1.50%/yr` | Acemoglu `0.15` vs GS `0.65` vs MC `#43087` `0.8154` |
| Macro TFP / Labor | `fcst-pre-junior-sw-dev-cliff-2029` | `2029-12-31` | **`0.34`** `[0.18, 0.50]` | CPS11b `20–24` SW Dev `<4.5%` OR NY Fed grad `>=7.5%` | `6.21%` stock; `5.227%` NY Fed (`P4.20`/`P4.23`) |
| Macro TFP / Labor | `fcst-pre-bea-coe-gdp-sub48pct-2030` | `2030-12-31` | **`0.30`** `[0.16, 0.46]` | BEA `COE/GDP < 48.0%` quarterly SAAR | `49.754%` (`2026-Q3`, `-78.9 bps/yr` AI ramp) |
| Macro TFP / Labor | `fcst-pre-us-tfp-150bps-2030` | `2030-12-31` | **`0.22`** `[0.10, 0.36]` | 3-yr avg U.S. TFP `>= +1.50%/yr` | CBO `0.25` vs Philly Fed `0.62` vs MC `#43087` `0.8082` |

---

## 7. External Baseline Comparison & Retrospective `Frontier Lab` Brier Calibration

All external baselines were **live-fetched and SHA-256-cached** under `.cache/raw/forecasts/2026-12-27/` (zero memory fabrication, zero WAF bypass). Direct `cbo.gov/publication/61800` returned HTTP `403` (DataDome WAF) — logged honestly as `content_sha256: null` in `src-fcst-cbo-outlook-2026-direct`, with official U.S. GovInfo mirror `src-fcst-govinfo-cbo-2026-2036` (`CMR-Y10-00199317`) SHA-verified HTTP `200`.

Three additional live-cached contextual Metaculus/lab sources inform horizon sensitivity without double-counting into `pairedBaselineDivergence`:
- `src-fcst-metaculus-3479-weak-agi-date` (`1,729` active forecasters): median Weakly General AI **`2027-08-21`** (`P<=2030-12-31 = 0.8024`, `P<=2040-12-31 = 0.9218`).
- `src-fcst-metaculus-19356-gwp-30pct-ai` (`106` active forecasters): Gross World Product `+30%` YoY due to AI median **`2046-07-02`** (`P<=2030 = 0.2011`, `P<=2035 = 0.3339`, `P<=2040 = 0.4272`).
- `src-fcst-metaculus-18556-nonfarm-prod` (`n = 4` active forecasters — explicitly flagged small-n, excluded from active table): `0.700` `[0.660, 0.900]`.
- `src-fcst-amodei-machines-loving-grace-2024` (Oct `2024`, biology 10× compression in 5–10 yrs) and `src-fcst-altman-gentle-singularity-2025` (Jun `2025`, 2027 real-world robots & 2030s energy/intelligence abundance) document qualitative upper-bound optimism without forcing ambiguous binary scores on `"novel insights"`.

### 7.1 Retrospective Resolved Proper-Scoring Calibration (`n = 6` Total: `4` Lab, `2` Metaculus)

| Forecast ID | Forecaster | `p` | Outcome `y` | Brier `(p - y)^2` | Log-Loss (`eps=1e-6`) | Status / Basis |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `fcst-mc-11480-taiwan-2025` | `metaculus_community` | `0.010` | `0` | `0.000100` | `0.010050` | Exact SSR `"resolution":"no"` (`606` fcst) |
| `fcst-mc-11480-taiwan-2026` | `metaculus_community` | `0.003` | `0` | `0.000009` | `0.003005` | Exact SSR `"resolution":"no"` (`157` fcst) |
| `fcst-retro-openai-altman-10x-cost-drop-2026` | `frontier_lab` | `0.800` | `1` | `0.040000` | `0.223144` | Verified hit: `681.8×–865.8×` 3yr API drop + `o3` `-80%` |
| `fcst-retro-anthropic-amodei-100pct-code-mar2026` | `frontier_lab` | `0.700` | `0` | `0.490000` | `1.203973` | Falsified: human review mandatory; `H80 69.87–185.91 min` |
| `fcst-retro-anthropic-amodei-90pct-code-sep2025` | `frontier_lab` | `0.800` | `0` | `0.640000` | `1.609438` | Falsified (`P4.25` / METR OSS RCT `-18.8%`) |
| `fcst-retro-meta-llama4-behemoth-2025` | `frontier_lab` | `0.800` | `0` | `0.640000` | `1.609438` | Falsified (`P4.25` delay past `2025-12-31`) |

### 7.2 Qualitative Verbal-to-Probability Sensitivity Sweep (`E2_DISCLOSED_QUALITATIVE` Lab Rows)

Because converting qualitative CEO/blog statements into numerical probabilities introduces elicitation sensitivity, we sweep every resolved qualitative frontier-lab forecast across $p \in \{0.70, 0.80, 0.90\}$:

| Forecast ID | Outcome `y` | Brier (`p=0.70`) | Brier (`p=0.80`) | Brier (`p=0.90`) | LL (`p=0.70`) | LL (`p=0.80`) | LL (`p=0.90`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `fcst-retro-anthropic-amodei-90pct-code-sep2025` | `0` | `0.490000` | `0.640000` | `0.810000` | `1.203973` | `1.609438` | `2.302585` |
| `fcst-retro-anthropic-amodei-100pct-code-mar2026` | `0` | `0.490000` | `0.640000` | `0.810000` | `1.203973` | `1.609438` | `2.302585` |
| `fcst-retro-meta-llama4-behemoth-2025` | `0` | `0.490000` | `0.640000` | `0.810000` | `1.203973` | `1.609438` | `2.302585` |
| `fcst-retro-openai-altman-10x-cost-drop-2026` | `1` | `0.090000` | `0.040000` | `0.010000` | `0.356675` | `0.223144` | `0.105361` |
| **4-Row Mean** | `0.25` | **`0.390000`** | **`0.490000`** | **`0.610000`** | **`0.992148`** | **`1.262864`** | **`1.753279`** |

Even at the **most charitable `p = 0.70` floor**, `frontier_lab` mean Brier (`0.390000`) remains worse than naive climatology (`0.1875`, $\text{BSS} = -1.080$), driven by the **sharp domain asymmetry**: cost-deflation forecasts hit decisively (`Brier 0.04`), whereas near-term autonomy and release-schedule claims overshot (`Brier 0.49–0.64`).

### 7.3 Paired `question_cluster_id` Divergence (`15` Comparisons, Zero Cross-Domain Pooling)

| Cluster | Preregistered (`p_pre`) | Baseline ID (`type` / `org`) | Baseline `p_base` | `p_pre - p_base` | Conceptual Gap Note |
| :--- | :---: | :--- | :---: | :---: | :--- |
| `cluster-macro-regime-2040` | `0.1400` | `fcst-mc-384-parity-2040` (`metaculus`) | `0.9800` | **`-0.8400`** | Turing test parity $\neq$ closed-loop RSI |
| `cluster-us-prod-tfp-2030` | `0.2200` | `fcst-mc-43087-us-prod-2030` (`metaculus`) | `0.8082` | **`-0.5882`** | Labor prod incl. capital deepening vs TFP |
| `cluster-agi-2030` | `0.2800` | `fcst-lab-amodei-powerful-ai-2027` (`anthropic`) | `0.7500` | **`-0.4700`** | `2027` essay tail vs `40h` METR `H80` |
| `cluster-us-prod-tfp-2030` | `0.2200` | `fcst-econ-philly-fed-prod10-2030` (`philadelphia-fed`) | `0.6200` | **`-0.4000`** | `PROD10 = 1.80%/yr` labor prod vs TFP |
| `cluster-us-prod-tfp-2035` | `0.4200` | `fcst-mc-43087-us-prod-2035` (`metaculus`) | `0.8154` | **`-0.3954`** | `10-yr` labor prod (`n=47`) vs residual TFP |
| `cluster-ai-rev-breakeven-2030` | `0.3600` | `fcst-mc-38405-100b-lab-rev-2027` (`metaculus`) | `0.7300` | **`-0.3700`** | `$100B` single-lab rev vs `$1.01T–$1.86T` hurdle |
| `cluster-agi-2030` | `0.2800` | `fcst-mc-5121-agi-2030` (`metaculus`) | `0.5482` | **`-0.2682`** | `#5121` announcement vs `40h` `H80` reliability |
| `cluster-us-prod-tfp-2035` | `0.4200` | `fcst-econ-goldman-sachs-ai-prod-2035` (`goldman-sachs`) | `0.6500` | **`-0.2300`** | Frictionless labor reallocation assumption |
| `cluster-us-prod-tfp-2035` | `0.4200` | `fcst-econ-acemoglu-2024-tfp-2035` (`mit`) | `0.1500` | **`+0.2700`** | Hulten marginal bound excludes R&D shift |
| `cluster-capex-contraction-2028` | `0.4600` | `fcst-econ-imf-weo-oct-2026-reassessment` (`imf`) | `0.3500` | **`+0.1100`** | Reassessment downside vs `>=15%` YoY cut |
| `cluster-taiwan-h100e-2030` | `0.1400` | `fcst-mc-11480-taiwan-2028` (`metaculus`) | `0.0400` | **`+0.1000`** | `2028` invasion vs `2030` broader halt |
| `cluster-ai-credit-stress-2029` | `0.4800` | `fcst-econ-bis-143-credit-stress-2029` (`bis`) | `0.4500` | **`+0.0300`** | Shadow-credit & insurer wedge alignment |
| `cluster-us-prod-tfp-2030` | `0.2200` | `fcst-econ-cbo-2026-potential-gdp-2030` (`cbo`) | `0.2500` | **`-0.0300`** | `+0.1%/yr` AI TFP adjustment alignment |
| `cluster-taiwan-h100e-2035` | `0.2600` | `fcst-mc-11480-taiwan-2035` (`metaculus`) | `0.2500` | **`+0.0100`** | Nearly exact alignment (`2035`) |
| `cluster-taiwan-h100e-2030` | `0.1400` | `fcst-mc-11480-taiwan-2030` (`metaculus`) | `0.1480` | **`-0.0080`** | Nearly exact alignment (`2030`) |

---

## 8. Symmetric Steelmanned Counter-Evidence, Revision Policy & Phase 10 / 11 Handoffs

- **Bull / Acceleration Steelman (`Regimes A / B`)**: Test-time compute scaling, RLVR verification expansion, custom-ASIC spend compression (`3.32×` vs. GPU), **`$728.097B/yr`** hyperscaler OCF buffers, and rapid coding/cyber ROI (`DARPA AIxCC`, `o3` `-80%` API cut) could compress capability timelines and lift TFP significantly faster than our historical-base-rate priors imply — making `Regime A` (`0.06`/`0.14`) too cautious and `Regime E` (`0.22`/`0.14`) overly bearish.
- **Bear / Reset & Friction Steelman (`Regimes D / E`)**: `4.5-yr` core silicon life vs. `3.77×–4.94×` CapEx/D&A, `#2` all-time CAPE `41.09` peak (`ECY 0.96%`), `14.33×` enterprise patching lag, unsolved Lethal Trifecta indirect prompt injection, `96.29%` TSMC concentration, and `5.08-yr` U.S. grid queues could trigger deeper capital digestion or physical/institutional saturation than `0.22`/`0.24` assign.
- **Append-Only Revision Policy**: Historical `v1` rows anchored to `c79e21db7711dc2398e2677f5d70862f16dc128c` MUST NEVER be edited in place except to append verified post-hoc `outcome_resolved`, `brier_score`, and `log_loss` once a resolution date passes. Belief updates create new `v2` rows under new Git SHAs.
- **Handoffs**: **Phase 5 (`P5.03` / `P5.09`)** adds dedicated robotics/embodied forecasts alongside `fcst-lab-tesla-optimus-20k-week-2028`; **Phase 10 (`P10.06`, `analysis/bias_and_brier.py`)** consumes `dist/parquet/forecasts.parquet` for Bayesian calibration curves and posterior Regime `A`–`E` odds; **Phase 11 (`P11.08`, Lens 7)** renders `dist/views/v_forecast_scorecard.json` directly into the live forecast leaderboard.
