# Pre-Registered Robotics Scaling, Workspace-Replacement & Regional Unemployment Forecasts (`2027–2040+`) — `P5.09`

> **Academic Non-Investment-Advice Notice**: Every forecast, probability band, OEM comparison, institutional benchmark, and macroeconomic trajectory in this monograph is strictly **academic economic and technology-forecasting research** anchored to audited public filings (`SEC EDGAR`), official statistical agencies (`BLS`, `Eurostat`, `ILO`, `World Bank`, `OECD`), industry registries (`IFR`, `Omdia`, `Counterpoint`), and live-cached `Metaculus` SSR snapshots. Nothing herein constitutes financial, securities, trading, or investment advice.

---

## 1. Executive Summary, Pre-Registration Protocol & Phase 5 `9/9` Gate

`P5.09` locks the **first Git-SHA-anchored, append-only, Brier-scored Ring 2B forecast portfolio** inside `ai-research`, closing the final atomic implementation step of **Phase 5 (`9 / 9` steps complete ahead of Checkpoint 1 and Convergence `W1–W4`)**.

- **Immutable Parent Git SHA Anchor**: `d3099ae36e8472282b0c25148306da2c6c80d3b5` (`registered_at: 2026-12-27T20:00:00Z`; zero circular self-hashing).
- **Append-Only Preservation of `P4.32`**: Lines `1–56` of [forecasts.jsonl](../../data/audits/forecasts.jsonl) remain **byte-for-byte immutable** (`c79e21db7711dc2398e2677f5d70862f16dc128c`), including both `2030-12-31` and `2040-12-31` `macro_regime` `A`–`E` probability simplices (`5 | 1.0`).
- **Ring 2B Portfolio (`32` appended rows → `88` total canonical forecasts across `9` domains)**:
  - **`19` `ai_research_preregistered` unresolved forward forecasts** (`E5_STRUCTURAL_ESTIMATE`, explicit `[low, mid, high]` uncertainty bands, unique non-null `question_cluster_id`, linked blockers & regimes): `7` `robotics_scaling_and_spof`, `6` `embodied_autonomy_and_workspace`, `6` `regional_unemployment_and_fiscal`.
  - **`13` live-verified external baselines** (`5` HTTP-200 SHA-verified `Metaculus` SSR snapshots, `3` balanced retrospective `frontier_lab` OEM rows [`0`/`1`/`1`], `2` pending OEM capacity targets, `3` `economist_consensus` institutional benchmarks).
- **Dedicated SQLite View `#57` (`v_robotics_forecast_scorecard`)**: Returns **`33` rows** (`32` Ring 2B rows + `P4.32`'s untouched `fcst-lab-tesla-optimus-20k-week-2028` paired via `cluster-embodied-optimus-2028`; `32/33` SHA-256 verified, `1` honest `null`-SHA YouTube metadata source from `P4.25`).
- **Strict Anti-Pooling Discipline**: `ZERO_CROSS_HORIZON_GRAND_MEAN` — probabilities are never averaged across incompatible horizons, regions, or event definitions. Cross-forecaster differences are audited exclusively via paired `question_cluster_id` spreads.
- **Provenance & Phase 3/4 Isolation**: All `7` newly cached `src-p509-*` sources are live HTTP-200 captures with 64-hex SHA-256 digests (`dup_urls = 4` unchanged; repo totals post-Wave 2/3: `orgs = 293`, `sources = 1,996` at `100.0%` local `.md`, `prisma_logs = 125`). `Metaculus #39129` returned HTTP `403` and was **excluded honestly rather than bypassed**. Phase 3 (`ring1b-inventory: 0 / 1,312`) and Phase 4 (`phase4-inventory: 0 / 7,856`, `652` sources, `56` Domain J forecasts) remain strictly isolated via `RING2B_FORECAST_DOMAINS` guards in `phase4-cards.ts` and `phase4-inventory.ts`.

---

## 2. Proper-Scoring Methodology & `P4.32` Integration

All scoring executes through the unified CLI **`bun run score-forecasts [--json]`** (`packages/cli/src/forecast-scorer.ts`, `schemaVersion: 'v2-ring2b'`, `57` SQL views / `58` JSON exports).

| Metric | Definition | Live Canonical Result (`2026-12-27`) |
| :--- | :--- | :--- |
| **Brier Score** | $\mathrm{BS} = (p - y)^2$ | Exact parity: `maxBrierParityErr = 0` |
| **Clipped Natural Log Loss** | $\mathrm{LL} = -[y \ln(p_\varepsilon) + (1-y)\ln(1-p_\varepsilon)]$, $\varepsilon = 10^{-6}$ | Exact parity: `maxLogLossParityErr = 0` |
| **Brier Skill Score (BSS)** | $\mathrm{BSS} = 1 - \frac{\overline{\mathrm{BS}}}{\bar{y}(1-\bar{y})}$ | Undefined (`null`) only at degenerate base rate $\bar{y} \in \{0,1\}$ |
| **Murphy (1973) Exact Partition** | $\overline{\mathrm{BS}} = \mathrm{REL} - \mathrm{RES} + \mathrm{UNC}$ | All `n=9`: residual `5.55e-17`; OEM `n=3`: residual `0.0` |
| **Macro-Regime Simplices (`P4.32`)** | $\sum_{r \in \{A..E\}} p_r(t) = 1.000 \pm 0.001$ | `2030-12-31`: `5 \| 1.0`; `2040-12-31`: `5 \| 1.0` |
| **Combined `9`-Domain Totals** | `v_forecast_scorecard` | `88` total (`53` prereg, `35` external, `9` resolved, `79` unresolved, `87/88` SHA-ok) |

| Forecaster Type | Total | Resolved | SHA-Verified | Mean Brier (Resolved) | Mean Log Loss (Resolved) | BSS (Resolved) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `ai_research_preregistered` | `53` | `0` | `53` | `null` | `null` | `null` |
| `economist_consensus` | `9` | `0` | `9` | `null` | `null` | `null` |
| `frontier_lab` | `11` | `7` | `10` | `0.361429` | `0.957388` | `-0.475833` |
| `metaculus_community` | `15` | `2` | `15` | `0.000055` | `0.006527` | `null` ($\bar{y}=0$) |

**Mechanical Enforcement (`Validator Pass 4af` + New `Pass 4ao`)**: Pass `4af` enforces all `7` universal invariants (Git SHA/DOI anchor, exact scoring parity, uncertainty monotonicity, required rationale/counter-evidence, anti-hindsight temporal guards, 5-regime simplices, non-investment prose hygiene). New **Pass `4ao`** locks `4` Ring 2B rules: (1) `>=5` preregistered rows per Ring 2B domain (`7/6/6`); (2) unique non-null `question_cluster_id` + `cluster-embodied-optimus-2028` anchor; (3) balanced retrospective calibration (`>=1` `0` and `>=1` `1`) + zero `src-p509-*` URL collisions; (4) `>=1` linked blocker and `>=1` linked regime per Ring 2B preregistered row.

---

## 3. Tesla Optimus vs. `20k/week`, Global Humanoid Milestones (`>100k`/`>1M`) & NdFeB SPOF Forecasts (`2027–2033`)

Domain: **`robotics_scaling_and_spof`** (`7` preregistered + `9` external = `16` rows, `3` resolved). Anchored to `v_robotics_oem_scaling_audit` (**`15` platforms** post-Wave 1), `IFR World Robotics 2026` (`603,307` `2025` industrial installations / `5,079,078` stock / `655k` `2026f` / `806k` `2029f`), `Omdia` (`13,317` `2025` humanoids; `AgiBot 5,168`, `Unitree 4,200`), `Counterpoint` (`16k` `2025` → `38k` `9M 2026`), and `IEA 2026` (`~90%` China rare-earth refining/magnet share).

| Forecast ID | Resolution Date | Cluster ID | `p` `[low, high]` | Key Anchor & Threshold |
| :--- | :---: | :--- | :---: | :--- |
| `fcst-pre-tesla-optimus-20k-week-2028` | `2028-12-31` | `cluster-embodied-optimus-2028` | **`0.04`** `[0.01, 0.10]` | `>=20k/wk` (`~1.04M/yr` = `1.72×` 2025 global industrial output; pairs w/ `P4.32` `0.80`) |
| `fcst-pre-tesla-humanoid-mass-2027` | `2027-12-31` | `cluster-tesla-humanoid-mass-2027` | **`0.58`** `[0.42, 0.72]` | `>=1,000` identical-model humanoids before `2028-01-01` (pairs w/ `MC #19879` `0.86`) |
| `fcst-pre-tesla-optimus-100k-2030` | `2030-12-31` | `cluster-tesla-optimus-100k-2030` | **`0.24`** `[0.12, 0.38]` | `>=100k/yr` audited Tesla output in any year `<=2030` (`400–600 t/yr` NdFeB) |
| `fcst-pre-global-humanoid-100k-2028` | `2028-12-31` | `cluster-global-humanoid-100k-2028` | **`0.62`** `[0.45, 0.78]` | `>100k/yr` global humanoids (`~1.4×` CAGR from `~50k` 2026 run-rate; pairs w/ `Figure` `0.70`) |
| `fcst-pre-global-humanoid-1m-2033` | `2033-12-31` | `cluster-global-humanoid-1m-2033` | **`0.28`** `[0.16, 0.44]` | `>1M/yr` global humanoids (`1.5×` IFR 2025 SPOF cap = `904.96k/yr`; pairs w/ `GS 2035` `0.55`) |
| `fcst-pre-video-learning-robot-20k-2030` | `2029-12-31` | `cluster-gp-video-robot-20k-2030` | **`0.22`** `[0.10, 0.36]` | General-purpose video-learning robot `<$20,000` MSRP (`MC #39129` HTTP `403` excluded) |
| `fcst-pre-non-china-ndfeb-30pct-2031` | `2031-12-31` | `cluster-ndfeb-diversification-2031` | **`0.19`** `[0.09, 0.32]` | Non-China sintered NdFeB magnet share `>=30%` (MP Materials TX `3,000 t/yr` vs `>150k t/yr` global) |

---

## 4. Autonomous Multi-Shift Factory Uptime (`<1%` Teleop) & 8-Sector Repetitive-Workspace Replacement Forecasts (`2029–2035`)

Domain: **`embodied_autonomy_and_workspace`** (`6` preregistered + `2` external = `8` rows, `0` resolved). Live SQLite anchors from `v_embodied_vla_landscape` show **`27` embodied models** (post-Wave 1) with **`0/27` disclosing continuous production human-intervention rates**. Sector priors anchor directly to `P5.07` `v_robotics_tco_replacement_curves`:

- `automotive_assembly`: **`33.53%`** `2035` mid (`1,121.83k` gross)
- `warehousing_logistics`: **`26.10%`** (`2,865.66k`)
- `retail_stocking`: **`15.43%`** (`1,354.35k`)
- `commercial_cleaning`: **`15.40%`** (`605.45k`)
- `food_prep_qsr`: **`14.94%`** (`1,436.50k`)
- `agriculture_harvesting`: **`4.20%`** (`55.92k`)
- `construction_trades`: **`3.72%`** (`141.77k`)
- `eldercare_support`: **`3.23%`** (`323.12k`)
- `white_collar_reference` control: **`0.70%`** (`75.80k`)

| Forecast ID | Resolution Date | `p` `[low, high]` | Resolution Threshold & Structural Rationale |
| :--- | :---: | :---: | :--- |
| `fcst-pre-multishift-humanoid-uptime-2029` | `2029-12-31` | **`0.18`** `[0.08, 0.32]` | `>=1,000` humanoids, `>=16 hr/d`, `>=90 d`, `<1%` teleop (gated by `0/27` disclosure & $p^n$ decay) |
| `fcst-pre-ai-competent-cook-2030` | `2029-12-31` | **`0.14`** `[0.06, 0.25]` | `>=3` unseen kitchens, `>=20` non-trivial dishes (Moravec 2.0; pairs w/ `MC #11179` `0.49`) |
| `fcst-pre-us-auto-replacement-25pct-2035` | `2035-12-31` | **`0.64`** `[0.48, 0.78]` | `>=25%` gross displacement vs. May `2025` OEWS (`P5.07` `33.53%` mid) |
| `fcst-pre-us-warehouse-replacement-20pct-2035` | `2035-12-31` | **`0.56`** `[0.39, 0.71]` | `>=20%` gross displacement vs. May `2025` OEWS (`P5.07` `26.10%` mid; AMR-led) |
| `fcst-pre-us-semistructured-15pct-2035` | `2035-12-31` | **`0.34`** `[0.20, 0.50]` | `>=15%` weighted across food/retail/cleaning (knife-edge `14.94%–15.43%` mid, lower wage payback) |
| `fcst-pre-us-moravec-high-10pct-2035` | `2035-12-31` | **`0.12`** `[0.05, 0.24]` | `>=10%` in `construction_trades` OR `eldercare_support` (`3.72%`/`3.23%` mid; OSHA/FDA/tactile barriers) |

---

## 5. Comparative `US` / `EU-DE` / `CN` / `JP` Unemployment, Youth-Cohort Stress & OECD Fiscal-Shift Forecasts (`2030–2035`)

Domain: **`regional_unemployment_and_fiscal`** (`6` preregistered + `2` external = `8` rows, `0` resolved). Live `2026` baselines from `v_comparative_labor_and_robot_density` (`US 4.21% / U-6 7.89%`, `EU 6.14% / slack 11.87%`, `DE 3.98% / slack 8.03%`, `CN ILO 4.70% / 15–24 15.73%`, `JP 2.52%`, `KR 2.75%`), `P5.08` inclusion-exclusion (`3` dual-exposed SOCs = `6,792.34k` workers), World Bank `source=40` `2025–2040` working-age deltas (`US +1.98%` vs. `EU -10.38%`, `DE -11.09%`, `CN -13.23%`, `JP -16.49%`, `KR -20.95%`), and OECD `DF_RSOECD` `S13` partial CIT recapture (`9.5%–35.9%`).

| Forecast ID | Resolution Date | `p` `[low, high]` | Key `P5.08` Anchor & Threshold |
| :--- | :---: | :---: | :--- |
| `fcst-pre-us-unemp-10pct-2030` | `2030-12-31` | **`0.21`** `[0.10, 0.35]` | Monthly BLS `UNRATE >=10.0%` before `2031` (`S2 2030` `4.68%`; pairs w/ `MC #18664` `0.50`) |
| `fcst-pre-us-u3-6pct-or-u6-11pct-2035` | `2035-12-31` | **`0.44`** `[0.28, 0.62]` | Annual `UNRATE >=6.0%` OR `U6RATE >=11.0%` (`S2 2035` SPOF-capped `6.03% / 11.02%`) |
| `fcst-pre-eu-de-unemp-2035` | `2035-12-31` | **`0.36`** `[0.22, 0.52]` | Eurostat `EU-27 >=7.5%` OR `DE >=5.5%` (`S2 2035` `6.78% / 4.34%`) |
| `fcst-pre-china-youth-or-headline-2035` | `2035-12-31` | **`0.48`** `[0.31, 0.65]` | China ILO `15–24 >=16.5%` OR headline `>=6.0%` (`S2 2035` `16.39% / 5.15%`) |
| `fcst-pre-japan-u3-4pct-2035` | `2035-12-31` | **`0.16`** `[0.07, 0.30]` | Japan annual `U-3 >=4.0%` (`2027–2035`; `S2 2035` `2.79%`, `S3` `4.44%`) |
| `fcst-pre-g7-fiscal-base-shift-2035` | `2035-12-31` | **`0.54`** `[0.36, 0.72]` | `>=2` G7 nations shifting `>=1.0%` GDP off labor/payroll taxes onto non-labor bases |

---

## 6. Paired External Baseline Divergence (`Metaculus` SSR, `IFR`, Institutional Outlooks & `P4.32` `cluster-embodied-optimus-2028`)

Every paired `question_cluster_id` spread below compares our preregistered structural prior directly against a verbatim-verified external baseline (`Δ = p_prereg − p_baseline`):

| Cluster ID | Preregistered `p` | External Baseline (`Type`, `Org`, `Tier`) | Baseline `p` `[IQR/band]` | `Δ (prereg − ext)` | Interpretation |
| :--- | :---: | :--- | :---: | :---: | :--- |
| `cluster-embodied-optimus-2028` | `0.04` | `fcst-lab-tesla-optimus-20k-week-2028` (`frontier_lab`, `tesla`, `E2`) | `0.80` `[0.60, 0.95]` | **`-0.76`** | Largest gap in entire `88`-row ledger (`1.04M/yr` vs. SPOF/BOM physics) |
| `cluster-ai-competent-cook-2030` | `0.14` | `fcst-mc-11179-ai-cook-2030` (`metaculus_community`, `E1`, `n=107`) | `0.49` `[0.25, 0.70]` | **`-0.35`** | Crowd splits widely on Moravec 2.0 deformable/thermal kitchen transfer |
| `cluster-us-unemp-10pct-2030` | `0.21` | `fcst-mc-18664-us-unemp-10-2031` (`metaculus_community`, `E1`, `n=22`) | `0.50` `[0.24, 0.60]` | **`-0.29`** | Small crowd prices severe recession / Regime E tail shock higher |
| `cluster-tesla-humanoid-mass-2027` | `0.58` | `fcst-mc-19879-tesla-humanoid-2027` (`metaculus_community`, `E1`, `n=77`) | `0.86` `[0.65, 0.90]` | **`-0.28`** | Crowd discounts `2025` `5k` miss; `1,000` units is modest EV fraction |
| `cluster-global-humanoid-1m-2033` | `0.28` | `fcst-econ-goldman-sachs-1p4m-humanoid-2035` (`economist_consensus`, `E2`) | `0.55` `[0.35, 0.75]` | **`-0.27`** | Goldman assumes `40%` BOM drop (`2`-yr horizon offset: `2035` vs `2033`) |
| `cluster-global-humanoid-100k-2028` | `0.62` | `fcst-lab-figure-botq-100k-2028` (`frontier_lab`, `figure-ai`, `E2`) | `0.70` `[0.50, 0.85]` | **`-0.08`** | Nameplate `BotQ 100k/yr` single-OEM goal vs. global `>100k/yr` |

**Unpaired Verbatim External Reference Anchors**:
- **`Metaculus #37869`** (`E1`, `n=28` active / `68` total): US recent college grad unemployment `>=20%` for `3` months before `2030` → **`0.40` `[0.33, 0.60]`**.
- **`Metaculus #43263`** (`E1`, Epoch AI Robotics Series, 201-pt continuous CDF, `n=21` active / `24` total): Commercially available robots autonomously build a PC → **`P(<=2029-12-28) = 0.5617`** (`P25 = 2028-03-31`, `P50 = 2029-08-26`, `P75 = 2031-02-08`; `low/high` honestly `null`).
- **`Boston Dynamics / Hyundai CES 2026`** (`E2`): Electric Atlas `30k/yr` target by `2028` → **`0.65` `[0.45, 0.80]`**.
- **`IFR World Robotics 2026 Official Forecast`** (`E2`): `806k` global industrial robot installations in `2029` → **`0.60` `[0.45, 0.75]`**.
- **`Morgan Stanley Research` (`2025-05-14`)** (`E2`): `$5T` market / `~1B` humanoids in use by `2050` → **`0.50` `[0.30, 0.70]`** (explicitly noting adoption *"should be relatively slow until the mid-2030s"*).

---

## 7. Balanced Retrospective OEM Brier Calibration (`Tesla 2025 5k` vs. `AgiBot 5,168` & `Unitree 4,200`) + `[0.70, 0.80, 0.90]` Sensitivity Sweep

To prevent degenerate zero-base-rate BSS, `P5.09` pairs Tesla's falsified `2025` `5k` target against **two verified positive controls** (`AgiBot 5,168` & `Unitree 4,200`, all `E2_DISCLOSED_QUALITATIVE` uniformly mapped to `p = 0.80 [0.70, 0.90]`):

| Forecast ID | Issuer | Target (`2025`) | Outcome $y$ | Recorded $p$ | Brier ($0.70$ / **`0.80`** / $0.90$) | Log Loss ($0.70$ / **`0.80`** / $0.90$) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `fcst-retro-tesla-optimus-5k-2025` | `tesla` | `5,000` Optimus | **`0`** | `0.80` | `0.49` / **`0.64`** / `0.81` | `1.203973` / **`1.609438`** / `2.302585` |
| `fcst-retro-agibot-5k-2025` | `agibot` | `5,000` humanoids (`5,168`) | **`1`** | `0.80` | `0.09` / **`0.04`** / `0.01` | `0.356675` / **`0.223144`** / `0.105361` |
| `fcst-retro-unitree-4k-2025` | `unitree-robotics` | `4,000` humanoids (`4,200`) | **`1`** | `0.80` | `0.09` / **`0.04`** / `0.01` | `0.356675` / **`0.223144`** / `0.105361` |

- **Isolated Ring 2B OEM Murphy Exact Decomposition (`n=3`)**: $\bar{y} = 0.666667$, $\overline{\mathrm{BS}} = 0.240000$, $\overline{\mathrm{LL}} = 0.685242$, $\mathrm{REL} = 0.017778$, $\mathrm{RES} = 0.000000$, $\mathrm{UNC} = 0.222222$, `checkResidual = 0.0`, **`BSS = -0.080001`** (slightly worse than naive base-rate climatology due to mild overconfidence on `p = 0.80` across a `2/3` realization rate).
- **Sensitivity Warning**: Because `E2_DISCLOSED_QUALITATIVE` verbal targets require subjective probability mapping, moving all three uniformly to `p = 0.70` cuts mean Brier to `0.2233` (`BSS ≈ -0.005`), while `p = 0.90` worsens mean Brier to `0.2767` (`BSS ≈ -0.245`). No point-probability overprecision is claimed.

---

## 8. Symmetric Steelmanned Counter-Evidence, Append-Only `v2` Revision Policy & Handoff

- **Bull / Rapid Scaling & Smooth Absorption Steelman**: Chinese actuator/reducer BOM compression (`Unitree G1` `$16k`, `AgiBot 5,168`), high-frequency closed-loop VLAs, `MP Materials` Independence TX `3,000 t/yr` NdFeB buildout, `Autor & Dorn (2013)` service-task reinstatement, and aging shortage pull in `JP`/`KR`/`DE` could yield faster humanoid volume (`>1M/yr` before `2033`) *or* lower unemployment than our central SPOF-capped priors.
- **Bear / Physical-SPOF & Dual-Front Pincer Steelman**: `0/27` embodied models disclosing continuous production intervention `%`, `~90%` China NdFeB refining/magnet share, the `1.5×` IFR `2025` supply ceiling (`904.96k/yr`), Moravec 2.0 unstructured-kitchen/eldercare barriers, `CN 15–24` `15.73%` youth mismatch, OECD `S13` partial CIT recapture (`9.5%–35.9%`), and non-AI financial/credit tail shocks (Regime E, priced at `50%` on `Metaculus #18664`) could keep autonomy slower *or* push U.S. unemployment and fiscal stress well past our central priors.
- **Append-Only `v2` Revision Policy**: Historical `P5.09` rows anchored to `d3099ae36e8472282b0c25148306da2c6c80d3b5` are **never overwritten**. As `2027–2040+` outcomes realize or new evidence arrives, resolve existing rows only by appending dated evaluation entries / `v2` revisions under new Git SHAs.
- **Downstream Handoff**: Advances Phase 5 directly to **Checkpoint 1** and **Zero-Gap Convergence Waves `W1–W4`**, supplying Lens 8 (`P11.09` Observatory) with SQLite View `#57 v_robotics_forecast_scorecard`, feeding `P7.02`/`P10.07` Paper VI monograph figures, and cross-anchoring Paper X **Finding `#76`**.
