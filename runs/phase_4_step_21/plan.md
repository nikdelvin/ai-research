# Implementation Plan — `P4.21` (Validate GPU Depreciation Trap, Re-Consolidated Off-Balance-Sheet Leverage, Private-Credit Contagion & Customer-Concentration Stress)

## Goal Description
Reconcile all eight prerequisite Ring 2/1A datasets (`P4.04`, `P4.12`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.17`, `P4.20`) into a reproducible, SQLite- and TypeScript-backed empirical validation engine (`packages/cli/src/macro-debt-analysis.ts`, exposed as **`bun run macro-audit [--json]`** fulfilling `SPEC.md` §12 and the Phase 4 Exit Gate). Keep the **`55`-table manifest**, **`13`-blocker constitution** (`data/registries/blockers.yaml`), **`5` regime hypotheses** (`data/registries/regimes.yaml`), **`1,560` verified primary sources** (zero fabricated sources), **`data/registries/historical-bubbles.yaml`** (`P4.22`), and **`data/audits/forecasts.jsonl`** (`P4.32`) completely intact. Append SQLite view **#42 `v_macro_debt_reconsolidation`** (`viewsWritten.length: 42 -> 43`), add unit test suite `packages/cli/test/macro-debt-analysis.test.ts`, author the 8-section SQLite/`macro-audit`-anchored capstone dossier `content/macro/gpu-depreciation-and-ai-debt.md`, enrich `blk/capex-depreciation-patience` (`order: 9`, calibrated `4/5`, `23` verified `source_ids`), enrich `mech-deflation-capex-margin-squeeze`, append Paper VIII **Finding #56** (`55 -> 56`), sync `AGENTS.md` §5/§6, and mark `P4.21` `[x]` in `ROADMAP.md`.

**`ROADMAP.md` Completion Gate**: Compute **Re-Consolidated Adjusted Leverage** (adding off-balance-sheet SPVs/RVGs back onto sponsors), **Organic vs. Vendor-Cycled AI Revenue**, empirical spot-price vs. accounting 3–6 yr GPU depreciation breakeven, private-credit contagion exposure, NVIDIA top-5 customer pullback / custom-ASIC stress scenarios, and whether quarterly shareholder CapEx reactions show rising or exhausting investor patience.

---

## Locked Decisions From `grill.md`
- **`P4.21-Q1` (Reproducible Analytical Engine & SQL View #42)**: Keep the `55`-table manifest, `13` blockers, `5` regimes, `1,560` verified primary sources (zero fabricated sources), and all existing `P4.04`/`P4.12`–`P4.20` tables untouched. Build zero-dependency deterministic TypeScript engine `packages/cli/src/macro-debt-analysis.ts` exposed via `bun run macro-audit [--json]` (`packages/cli/src/index.ts`, `package.json`) + unit tests `packages/cli/test/macro-debt-analysis.test.ts`, and append SQLite view #42 `v_macro_debt_reconsolidation` (`viewsWritten.length: 42 -> 43`, updating `packages/cli/test/pipeline.test.ts` line `131` and `AGENTS.md` §5).
- **`P4.21-Q2` (Non-Overlapping 4-Tier Leverage & Exact True-TTM Flows)**: Compute exact True TTM flows strictly via `latest_FY - SUM(matching_prior_FY_quarters) + SUM(post_FY_quarters)` (matching `v_investor_patience_thermometer` `ttm_revenue` within `$0.002B`: 5-hyperscaler True TTM CapEx `$709.807B`, OCF `$728.097B`, FCF `+$18.290B`, SBC-Adj FCF `-$76.289B`, D&A `$188.466B`, CapEx/D&A `3.77×`; latest-Q ann. CapEx `$930.992B` / FCF `-$203.376B` / CapEx-to-D&A `4.36×`). Compute 4 non-overlapping leverage tiers over TTM EBITDA (`$712.130B` 5-hyperscalers; `$243.280B` NVIDIA): Tier 1 On-BS Debt (`$560.451B` = `0.79×`), Tier 2 On-BS Debt + Leases (`$882.073B` = `1.24×`; `ORCL 4.99×`), Tier 3 PV-Discounted Re-Consolidated = On-BS + VIE/RVG (`$77.096B`, zero double-count vs. `P4.14`!) + PV of `$1,278.752B` uncommenced leases at `50% / 70% / 85%` PV (`70%` mid: `$1,854.295B` = `2.60×`; `GOOGL 1.48×`, `MSFT 1.93×`, `AMZN 2.23×`, `META 3.92×`, `ORCL 9.88×`), and Tier 4 Full Nominal Undiscounted All-In (`$2,237.921B` = `3.14×`; `META 4.95×`, `ORCL 11.98×`) — adding `NVIDIA`'s non-overlapping `$178.0B` `structured_financing_deals` pool ONLY to `NVIDIA` (`0.13× -> 0.46× -> 1.19×` on `$290.713B`), isolating `AMZN $15B`/`MSFT $1B` undrawn lab equity commitments in a separate memo column, and benchmarking `CoreWeave` (`$46.873B` debt, `$10.974B` `2027` wall) standalone.
- **`P4.21-Q3` (Dual-Level GPU Depreciation Trap Model)**: Implement (1) Micro Unit-Level Lifecycle & WACC-Bifurcation Model over live `v_gpu_spot_depreciation` (`A100`, `H100`, `H200`, `B200`, `B300`, `MI300X`) computing Capital Recovery Factor (`CRF(r, N)`), required net revenue, discounted payback, and NPV across `3 / 4 / 5 / 5.5 / 6 yr` × `7% / 12% / 15%` WACC × `0% / -20% / -35%` annual spot decay alongside GAAP life policies; and (2) Macro System-Wide Depreciation Breakeven Envelope (`SPEC.md` §6.5) across 3 capital bases (`P4.04` chip-only `2026-Q2` cumulative `$492.516B` / `$324.76B/yr` flow; `P4.12` 5-hyperscaler True TTM `$709.807B` split `50% / 60% / 70%` silicon at `3–6 yr` vs. `30%–50%` shells/power at `20–30 yr`; latest-Q ann. `$930.992B`) × `50% / 60% / 70%` net AI gross margin vs. lagging `$188.466B` True TTM GAAP D&A (`3.77×` CapEx/D&A).
- **`P4.21-Q4` (Organic vs. Vendor-Cycled, `ASC 280`/ASIC & Private-Credit Stress)**: Enforce strict `E1` vs. `E5` epistemic separation across: (1) Organic vs. Vendor-Cycled Decomposition (`E1` related-party/ecosystem pools + `E5` `10% / 20% / 35%` sensitivity + 2000 Lucent `$1.148B` / Nortel `$1.4B` fraud controls); (2) `NVIDIA` `ASC 280` & Custom-ASIC 2D Stress Matrix over TTM Revenue (`$361.807B`), `9M FY27` ann. Data Center (`$362.505B`; `Q3` ann. `$430.440B`; never subtracting `null` `Q1-Q3 FY26` DC rows), and TTM EBITDA (`$243.280B`, `67.24%` margin) across Top-5 buyer pullbacks (`0% / -15% / -30% / -50%` on `48%–60%` base) × Custom-ASIC substitution (`+5 / +10 / +20 pp` grounded in `P4.04` `3.32×` spend-per-H100e compression and `-300 / -600 / -1,000 bps` margin compression) + `$15.74T` 6-firm market-cap / `38.28%–40.56%` S&P 500 top-10 reverse-reflexivity loop; and (3) 3-Tier Private-Credit Contagion Stress (`BIS 143`, `Fed May 2026 FSR`, `CoreWeave` `$10.974B` `2027` wall, `OBDC 9.9%` PIK vs. `2008` ABCP `-$350B` & calm `2026-12` `HY OAS 355 bps` / `IG OAS 96 bps`).
- **`P4.21-Q5` (Investor Patience Verdict, Blocker #9 & Paper VIII Finding #56)**: Exact two-sample permutation & Mann-Whitney U tests across all `22` `v_investor_patience_thermometer` guidance events (`2024 raised` `n=4` -> `2025 raised` `n=8` -> `2026 raised` `n=7` vs. `2026 maintained` `n=3`, flagging `META 12/19` raises & earnings-beat confounders) -> verdict **"Early Equity-Market Patience Fatigue Without Public Credit-Market Stress"**. Author 8-section dossier `content/macro/gpu-depreciation-and-ai-debt.md` (with `SPEC.md` §8.5 two-way scorecard & Non-Investment-Advice disclaimer); enrich `blk/capex-depreciation-patience` (`4/5`, `23` verified `source_ids`); enrich `mech-deflation-capex-margin-squeeze`; append Finding #56 (`E5_STRUCTURAL_ESTIMATE`); keep `historical-bubbles.yaml` (`P4.22`) & `forecasts.jsonl` (`P4.32`) untouched; update `AGENTS.md` §5/§6 & mark `P4.21` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Academic Non-Investment-Advice Notice**: State clearly in both `macro-audit` CLI output and `content/macro/gpu-depreciation-and-ai-debt.md` that all leverage, depreciation, valuation, and credit-contagion metrics are strictly academic economic research anchored in audited public filings (`SEC EDGAR`, `FRED`, `Shiller`, `BIS`, `Epoch AI`) — never investment advice.
  - **`E1` vs. `E5` Epistemic Discipline & Zero Fabricated Sources**: Keep `data/observations/sources.jsonl` strictly at **`1,560` verified rows**. Label undisclosed vendor-cycled revenue shares (`10% / 20% / 35%`), silicon CapEx weights (`50% / 60% / 70%`), and forward stress envelopes strictly `E5_STRUCTURAL_ESTIMATE`. Never fabricate private-lab ARR or point circularity percentages.
  - **Step Boundary & Append-Only Immutability**: Do NOT modify `data/macro/corporate-financials.jsonl` (`121`), `data/macro/equity-valuations.jsonl` (`1,887`), `data/macro/structured-financing-deals.jsonl` (`52`), `data/observations/pricing-perf.jsonl`, `data/macro/macro-labor-series.jsonl` (`13,877`), `data/registries/historical-bubbles.yaml` (reserved for `P4.22`), or `data/audits/forecasts.jsonl` (reserved for `P4.32`).
  - **Bidirectional Falsification**: Preserve strong bull-falsification and bear-confirmation thresholds on `blk/capex-depreciation-patience`, `SPEC.md` §8.5 scorecard, and Paper VIII Finding #56.
- **Verified Live SQLite Quirks (Must Not Rediscover)**:
  1. **Missing `Q4` standalone `10-Q` rows in `corporate_financials`** → NEVER sum the last 4 `period_kind = 'quarterly'` rows for TTM (skips `Q4`!). Use exact `latest_FY - SUM(matching_prior_FY_quarters) + SUM(post_FY_quarters)` so `ttmRev` matches `v_investor_patience_thermometer` within `$0.002B`.
  2. **`NVIDIA` `Q1-Q3 FY26` `ai_attributed_revenue_usd_b` is `null`** → Annualize audited `9M FY27` Data Center (`$271.879B` -> `$362.505B/yr`) and `Q3 FY27` (`$107.610B` -> `$430.440B/yr`, `92.89%` share); never compute `FY26 - 9M26` over `null`s.
  3. **Meta `$45.196B` & Alphabet `$31.900B` VIE/RVG overlap guard** → Both are already inside `corporate_financials.unconsolidated_vie_rvg_exposure_usd_b` (`$77.096B` total). Add `structured_financing_deals` `include_in_net_off_bs_sum = 1` ONLY for `NVIDIA` (`deal_type IN ('off_balance_sheet_spv','vendor_lease_backstop')` = **`+$178.000B`**), and report `AMZN $15.0B`/`MSFT $1.0B` undrawn lab equity commitments strictly in a separate memo column (`$178.0 + $45.196 + $31.9 + $15.0 + $1.0 = $271.096B` exact!).
  4. **Complete 6-vendor `P4.04` panel cutoff** → Always filter `chip_supply` / `v_chip_supply_quarterly` to **`2026-Q2`** (`complete_6vendor_panel_flag = 1`: `31.6538M H100e`, `$492.516B` cum. priced spend, `$324.76B/yr` flow; `NVIDIA` `66.26% H100e` / `81.13%` spend [`$19,051/H100e`] vs. `Alphabet TPU + AWS Trainium` `24.55% H100e` / `9.07%` spend [`$5,745/H100e`] = **`3.32×`** spend compression).
  5. **Verified SQL view column names**:
     - `v_macro_capex_and_labor_share`: `period, gdp_usd_b, computers_pct_gdp, computers_plus_dc_pct_gdp, ict_pct_gdp, ict_vs_2000q4_peak_pp, coe_pct_gdp`.
     - `v_datacenter_pipeline`: `current_it_power_mw, current_power_capacity_mw, power_capacity_mw, current_capex_usd_b, capex_usd_b`.
     - `v_investor_patience_thermometer`: `capex_guidance_direction`, `post_earnings_reaction_pct`, `post_earnings_5d_reaction_pct`, `ttm_ebitda_usd_b`, `market_cap_or_valuation_usd_b`, `enterprise_value_usd_b`.
  6. **Formatting & TypeScript Rules**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix. Preserve YAML comments in `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — SQLite View #42 & Pipeline Regression Update (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `41` existing SQL views completely untouched.
- Append SQL view **#42 `v_macro_debt_reconsolidation`** to `ANALYTICAL_VIEWS_SQL` (`viewsWritten.length: 42 -> 43`):
  - CTE `latest_annual` + `post_fy_quarters` + `prior_fy_matching_quarters` per `org_id` across the `8` issuers in `corporate_financials` (`alphabet`, `amazon`, `asml`, `meta-ai`, `microsoft`, `nvidia`, `oracle`, `tsmc`) computing exact True-TTM flows (`ttm_revenue_usd_b`, `ttm_capex_usd_b`, `ttm_ocf_usd_b`, `ttm_fcf_usd_b`, `ttm_da_usd_b`, `ttm_sbc_usd_b`, `ttm_sbc_adjusted_fcf_usd_b`, `ttm_capex_to_da_ratio`, plus `latest_q_annualized_capex_usd_b` & `latest_q_annualized_fcf_usd_b` when `n_post_fy_quarters > 0`).
  - Join latest `v_investor_patience_thermometer` (`ttm_ebitda_usd_b`, `market_cap_or_valuation_usd_b`, `enterprise_value_usd_b`, `valuation_period`).
  - Join two non-overlapping `structured_financing_deals` aggregates:
    - `nvda_non_overlapping_backstops_usd_b`: `SUM(net_off_bs_contribution_usd_b)` where `sponsor_org_id = 'nvidia'` AND `deal_type IN ('off_balance_sheet_spv', 'vendor_lease_backstop')` AND `include_in_net_off_bs_sum = 1` (`178.000` for `nvidia`, `0` for all others — strictly preventing double-count of Meta `$45.196B` & Alphabet `$31.900B` VIEs).
    - `undrawn_lab_equity_commitments_usd_b`: `SUM(net_off_bs_contribution_usd_b)` where `deal_type = 'circular_equity_compute_loop'` AND `include_in_net_off_bs_sum = 1` (`15.0` `amazon`, `1.0` `microsoft`, `0` others).
  - Expose 4-tier obligations & EBITDA multiples:
    - `tier1_financial_debt_usd_b`, `tier1_debt_to_ebitda`
    - `tier2_on_bs_debt_plus_leases_usd_b`, `tier2_on_bs_to_ebitda`
    - `tier3_pv70_reconsolidated_usd_b` (`on_bs + vie_rvg + 0.70 * uncomm_leases`), `tier3_pv70_to_ebitda`
    - `tier4_nominal_all_in_usd_b`, `tier4_nominal_to_ebitda`
    - `tier4_plus_vendor_backstops_usd_b` (`all_in + nvda_non_overlapping_backstops_usd_b`), `tier4_plus_backstops_to_ebitda`
    - `gpu_useful_life_years_accounting`, `latest_fiscal_period`, `base_annual_period`, `post_fy_quarters_count`, `source_id`.
  - Ordered by `tier3_pv70_to_ebitda DESC NULLS LAST, org_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(42)` -> **`43`** (line `131`).
- Assert `v_macro_debt_reconsolidation.json` exists and contains `8` issuer rows, `meta-ai` `vie_rvg` = `45.196` (no double-count), `nvidia` `nvda_non_overlapping_backstops_usd_b` = `178`, and `amazon`/`microsoft` `undrawn_lab_equity_commitments_usd_b` = `15`/`1`.

---

### Component 2 — Deterministic Macro-Debt & GPU Depreciation Engine (`packages/cli`, `package.json`)

#### [NEW] `packages/cli/src/macro-debt-analysis.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `spof-dag-analysis.ts` / `ring1b-field-analysis.ts`.
- Export pure typed functions + `analyzeMacroDebt(dbPath)`:
  1. `computeCapitalRecoveryFactor(annualRate, years)` -> exact `r * (1 + r)^n / ((1 + r)^n - 1)` (handling `r === 0` as `1 / n`).
  2. `computeReconsolidatedLeverage(viewRows, crwDealRows, pvFactors = [0.5, 0.7, 0.85])` -> per-issuer & 5-hyperscaler aggregate table across Tiers 1–4 + PV sensitivity (`50%/70%/85%`) + `NVIDIA` standalone incl. `+$178.0B` backstops + `CoreWeave` standalone (`$46.873B` debt, `$10.974B` `2027` wall) + reconciliation check (`NVDA $178.0 + META $45.196 + GOOGL $31.9 + AMZN $15.0 + MSFT $1.0 === $271.096B`).
  3. `computeMicroGpuLifecycleModel(gpuRows)` -> joins `v_gpu_spot_depreciation` (selecting latest market_index_blended / market_index_neocloud / on_demand / spot_interruptible representatives per `A100`, `H100`, `H200`, `B200`, `B300`, `MI300X`), computes CRF annual net breakeven, discounted payback, and NPV across `N ∈ {3, 4, 5, 5.5, 6}` yr × `WACC ∈ {0.07, 0.12, 0.15}` × spot decay `∈ {0, -0.20, -0.35}`/yr (using fixed `$0.10/kWh`, `$0.30/hr` colo, `75%` util, `1.40×` CapEx baseline matching `P4.15`).
  4. `computeMacroDepreciationBreakeven({ chipCumUsdB, chipFlowAnnUsdB, ttmCapexUsdB, qAnnCapexUsdB, ttmDaUsdB, qAnnDaUsdB })` -> computes `low / mid / high` required annual incremental net AI gross profit & end-user AI revenue (`grossMargin ∈ {0.50, 0.60, 0.70}`) across: (a) `P4.04` chip-only `2026-Q2` cumulative (`$492.516B`) & annualized flow (`$324.76B/yr`), (b) 5-hyperscaler True TTM `$709.807B` split `50%/60%/70%` short-lived silicon (`3–6 yr`) vs. `30%–50%` shells/power (`20–30 yr`), and (c) latest-Q annualized `$930.992B`, contrasted against lagging `$188.466B` True TTM GAAP D&A (`3.77×`) and `$213.304B` Q-ann. D&A (`4.36×`).
  5. `computeVendorCycledDecomposition(deals, nvdaDcAnnUsdB, hyperscalerTtmRevUsdB)` -> separates `E1` audited related-party/ecosystem pools (`MSFT->OpenAI $10.0B` Q1 FY27, `AMZN->OpenAI $50B`/`$188B`, `AMZN->Anthropic $133B`/`$18B`/`$15B`, `GOOGL->Anthropic $131.3B`, `NVDA $178.0B` backstops + `$2.0B` CRWV, `CRWV $1.9B` cancellable deferred rev) from `E5_STRUCTURAL_ESTIMATE` circular-share sensitivities (`10% / 20% / 35%`) and 2000 Lucent (`$1.148B`) / Nortel (`$1.4B`) fraud controls.
  6. `computeNvidiaConcentrationStressMatrix({ nvdaTtmRevUsdB, nvda9mDcAnnUsdB, nvdaQ3DcAnnUsdB, nvdaTtmEbitdaUsdB, totalSixFirmMcapT, sp500Top10Pct })` -> 2D matrix across Top-5 buyer pullbacks (`0%, -15%, -30%, -50%` on `48%` 9M and `60%` upper mega-buyer share) × Custom-ASIC substitution (`+5, +10, +20 pp`, anchored to `P4.04` `3.32×` spend-per-H100e compression and `-300, -600, -1,000 bps` EBITDA margin hit), plus reverse-reflexivity framing (S&P 500 cap drawdown vs. hyperscaler FCF relief on CapEx pause).
  7. `computePrivateCreditContagionEnvelopes(creditDeals, latestMacro)` -> summarizes `P4.16` `BIS 143` / `Fed May 2026 FSR` / `CoreWeave` exposure across 3 scenarios (`2001_equity_contained`, `localized_neocloud_pc_stress`, `2008_correlated_credit_tail`) against calm `2026-12` `HY OAS 355 bps` / `IG OAS 96 bps` / `BAA10Y 158 bps` and `FEDS 2009-36` `-$350B` ABCP control.
  8. `computeInvestorPatienceDiagnostics(patienceRows)` -> deterministic year × direction summary (`2024 raised`, `2025 raised`, `2026 raised`, `2026 maintained`), `META` concentration (`12/19` raises), exact combinatoric **two-sample permutation test** (`10 choose 3 = 120` exact subsets for `2026 raised n=7` vs. `2026 maintained n=3`!) and exact **Mann-Whitney U test** (both 1d & 5d), plus `2024–2025 raised` vs. `2026 raised` permutation test (`19 choose 7 = 50,388` exact or deterministic seeded check — `50,388` runs in `< 5 ms` in Bun!) so p-values are 100% exact with zero RNG.
  9. `analyzeMacroDebt(dbPath)` -> returns typed `MacroDebtAuditReport` combining all 8 modules plus `P4.20` 3-tier CapEx % GDP (`2000-Q4` vs. `2026-Q3`), `P4.03` active vs. pipeline GW (`21.248 -> 54.465 GW`, `$624.62B -> $1,574.24B`), `SPEC.md` §8.5 scorecard, and Regime `A`–`E` linkage.

#### [NEW] `packages/cli/test/macro-debt-analysis.test.ts`
- Deterministic math tests: `computeCapitalRecoveryFactor` closed-form verification + `r=0` boundary, exact `10 choose 3 = 120` permutation p-value bounds `[0, 1]`, monotonic leverage (`Tier 1 < Tier 2 < Tier 3 PV50 < PV70 < PV85 < Tier 4`), monotonic GPU breakeven vs. WACC & shorter life, monotonic NVIDIA stress matrix, zero Meta/Alphabet VIE double-counting (`$271.096B` reconciliation!).
- Live SQLite tests: `8` issuers in `v_macro_debt_reconsolidation`, True-TTM rev matches `v_investor_patience_thermometer` within `$0.005B` for all 6 US issuers, `22` patience events (`META 12/19` raises), `2026-Q2` `66.26%` NVIDIA / `24.55%` ASIC / `3.32×` spend ratio, `21.248 -> 54.465 GW`, `5.382%` ICT GDP.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `macro-audit [--json]` handler (mirroring `analyze:spof`, printing concise Non-Investment-Advice header + tables for GPU depreciation breakeven, 4-tier Re-Consolidated Leverage, Organic vs. Vendor-Cycled, Private Credit, NVIDIA ASC 280/ASIC stress, Investor Patience + exact p-values, CapEx % GDP vs. `2000-Q4`, and active vs. pipeline GW; JSON with `--json`), update CLI help text.
- Add `"macro-audit": "bun packages/cli/src/index.ts macro-audit"` to `package.json`.

---

### Component 3 — Capstone Dossier, Blocker #9, Mechanism, Paper VIII Finding #56 & Docs (`content/`, `data/`, Docs)

#### [NEW] `content/macro/gpu-depreciation-and-ai-debt.md`
- Complete 8-section monograph dossier anchored 100% to `bun run macro-audit --json` and `v_macro_debt_reconsolidation`:
  1. **Executive Summary, Academic Non-Investment-Advice Disclaimer & `SPEC.md` §8.5 Scorecard**
  2. **4-Tier Re-Consolidated Adjusted Leverage & True-TTM Cash-Flow Inversion** (`8` public issuers + `CoreWeave` standalone + PV `50%/70%/85%` sensitivity + zero Meta/Alphabet VIE double-count + `AMZN`/`MSFT` undrawn equity memo)
  3. **Dual-Level GPU Depreciation Trap: Micro Spot CRF/WACC Split vs. Macro Silicon-Weighted Breakeven** (`A100` 6.5y tail vs. `B200`/AWS/CRWV repricing, `7%/12%/15%` WACC, GAAP life changes `AMZN 6->5 yr` vs. `META 5.5 yr`, `$492.516B`/`$709.807B`/`$930.992B` bases vs. `$188.466B` D&A wave)
  4. **Organic vs. Vendor-Cycled AI Revenue** (`E1` related-party/reciprocal pools vs. `E5` `10%/20%/35%` circularity sensitivity vs. 2000 Lucent/Nortel controls)
  5. **Private-Credit Contagion & Shadow-Banking Stress (`2001` Core vs. `2008` Tail)** (`BIS 143` `$1.174T -> ~$1.5T`, `94×` NAIC/Solvency II wedge, `Fed May 2026 FSR`, `CoreWeave` `$10.974B` `2027` wall, `OBDC 9.9%` PIK vs. `FEDS 2009-36` `-$350B` ABCP & calm `2026-12` public spreads)
  6. **NVIDIA `ASC 280` Customer Concentration, Custom-ASIC `3.32×` Spend Compression & S&P 500 Reverse-Reflexivity Stress Matrix** (2D pullback × ASIC table, `$15.74T` 6-firm cap, `38.28%–40.56%` top-10 concentration, hyperscaler FCF relief vs. chipmaker drawdown)
  7. **Quarterly Shareholder Earnings Reactions ("Investor Patience Thermometer")** (`n=22` SEC `8-K`/`6-K` panel, `2024 -> 2025 -> 2026` shift, exact permutation & Mann-Whitney U p-values, `META 12/19` & earnings-beat confounders -> "Early Equity-Market Patience Fatigue Without Public Credit-Market Stress")
  8. **Asymmetric Regime `A`–`E` Transmission, Steelmanned Bull Counter-Evidence & `P4.22`/`P4.23`/`P4.32` Handoffs** (Jevons/agentic volume expansion, `A100` 6.5y tail, `$728.10B/yr` core OCF, calm `HY OAS 355 bps`, permanent-capital credit buffers, Sovereign Defense Floor)

#### [MODIFY] `data/registries/blockers.yaml`
- Keep exact `13` blockers (`order: 1..13`), keeping the other `12` blockers untouched.
- Enrich **`blk/capex-depreciation-patience` (`order: 9`, keep calibrated `current_severity_1_5: 4`)** with verified `P4.21` mechanism, tracking indicators, bidirectional `bull_falsification_trigger` / `bear_confirmation_trigger`, and all `23` verified existing `source_ids` (all confirmed present in `sources.jsonl`, zero duplicates, passing Pass `4v`):
  - `src-epoch-data-centers-2026-12-26`, `src-epoch-ai-chip-sales-2026-12-26`, `src-alphabet-10q-q3-fy2026`, `src-amazon-10q-q3-fy2026`, `src-amazon-10k-fy2025`, `src-meta-ai-10q-q3-fy2026`, `src-meta-ai-10k-fy2025`, `src-microsoft-10q-q1-fy2027`, `src-oracle-10q-q2-fy2027`, `src-nvidia-10q-q3-fy2027`, `src-nvidia-10k-fy2026`, `src-coreweave-10q-q3-2026`, `src-shiller-ie-data-2026`, `src-fred-dfii10-2026`, `src-sec-voo-nport-top10-2026`, `src-ssga-spy-holdings-2026`, `src-silicon-data-gpu-indices-2026`, `src-coreweave-cloud-pricing-2026`, `src-aws-ec2-gpu-price-cut-2025-06`, `src-bis-bulletin-143-2026`, `src-fed-fsr-2026-05-leverage`, `src-fed-feds-2009-36-abcp`, `src-fred-bea-nipa-capex-labor-2026`.

#### [MODIFY] `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `AGENTS.md`, `ROADMAP.md`
- Enrich `mech-deflation-capex-margin-squeeze` in `data/synthesis/mechanisms.yaml` (preserving YAML comments/formatting) with `P4.21` 4-tier leverage (`0.79× -> 2.60× PV70 -> 3.14×`), True-TTM CapEx/D&A (`3.77×`), silicon-weighted breakeven envelope, `3.32×` ASIC spend-per-H100e compression, and `2024->2026` Investor Patience inflection.
- Append Paper VIII **Finding #56** (`find-gpu-depreciation-reconsolidated-leverage-credit-contagion-concentration-and-patience-2026`, `step_id: 'P4.21'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `confidence_level: 'high'`, `rings: ['1A', '2', '3', '4']`, `paper_ids: ['paper_1', 'paper_3', 'paper_4', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`55 -> 56`).
- Update `AGENTS.md` §5 (`42` SQL views / `43` JSON exports incl. `v_macro_debt_reconsolidation`, `bun run macro-audit [--json]`) and §6 (verified `P4.21` True-TTM formula, Meta/Alphabet VIE overlap guard, `NVIDIA` `null` `Q1-Q3 FY26` DC rows, `E1` vs. `E5` circularity boundary).
- Mark **`P4.21` as `[x]`** in `ROADMAP.md` with `2026-12-26` completion date and empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & `macro-audit` Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT org_id, latest_fiscal_period, ttm_capex_usd_b, ttm_ocf_usd_b, ttm_fcf_usd_b, ttm_da_usd_b, tier1_debt_to_ebitda, tier2_on_bs_to_ebitda, tier3_pv70_to_ebitda, tier4_nominal_to_ebitda, nvda_non_overlapping_backstops_usd_b, undrawn_lab_equity_commitments_usd_b FROM v_macro_debt_reconsolidation;"` *(MUST return `8` issuers with `nvda` = `178`, `meta-ai`/`alphabet` add-on = `0`!)*
   - `bun run query "SELECT id, current_severity_1_5, json_array_length(source_ids) AS n_src FROM blockers WHERE id = 'blk/capex-depreciation-patience';"` *(MUST return `4` and `23`!)*
   - `bun run query "SELECT COUNT(*) AS n_sources FROM sources;"` *(MUST remain `1560`!)*
   - `bun run query "SELECT COUNT(*) AS n_forecasts FROM forecasts;"` *(MUST remain `0` until `P4.32`!)*
   - `bun run macro-audit` and `bun run macro-audit --json` *(verify exact parity across all 8 sections and 0 NaN/Infinity values)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile every figure in `content/macro/gpu-depreciation-and-ai-debt.md` and `Finding #56` 1:1 against `bun run macro-audit --json` (`0` prose-vs-SQLite drift).
   - Actively test bull counter-evidence: `A100`'s `6.5-yr` live revenue tail, `$728.10B/yr` core hyperscaler OCF, `20–30 yr` shell/substation share inside CapEx, Jevons agentic token-volume growth, calm `2026-12` `HY OAS 355 bps` / `IG OAS 96 bps`, `OWL ~85%` permanent capital & `Athene` surrender walls, `META` `12/19` concentration inside guidance raises, and `AMZN`/`MSFT`/`GOOGL` core non-AI franchise earnings power.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/cli/test/pipeline.test.ts packages/cli/test/macro-debt-analysis.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.21): validate GPU depreciation trap, reconsolidated leverage, credit stress & investor patience" --branch auto/phases-4-8 --mode implement --unit phase_4_step_21 --step P4.21 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.21 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
