# Implementation Plan — `P4.32` (Register Pre-Registered Multi-Decade Forecast Set v1 (2027–2040+, Incl. 2027–2030 Equity, Credit, Security & Earnings Cycles))

## Goal Description
Register the **first Git-SHA-anchored, append-only, Brier-scored Multi-Decade Forecast Set (`v1`, `2027–2040+`)** inside `/Users/nikdelvin/Projects/ai-research`, completing the final Phase 4 implementation step (**`32 / 32` atomic steps** ahead of Phase 4 Checkpoint 1) and fulfilling `SPEC.md:1034,1056` (**`bun run score-forecasts`**). Strictly academic research, **non-investment-advice**.

- **Pre-Registered Forecasts (`ai_research_preregistered`, `~28–34` unresolved rows)**: Anchored to the exact parent Git SHA on `auto/phases-4-8` (`2027–2040+`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, explicit `[low, mid, high]` probability intervals, unambiguous public-data resolution criteria, and live SQLite baselines) spanning all **`6` domains**:
  1. `macro_regime` (`10` rows — mutually exclusive dominant primary regime across all `5` regimes `A`–`E` at BOTH `2030-12-31` and `2040-12-31`, mathematically summing to `1.000 ± 0.001` at each horizon);
  2. `computer_use_agentic_security` (`4–5` rows — WorkArena/OSWorld enterprise GUI reliability, indirect prompt-injection residual ASR vs. `p*(5%,50)=0.1025%`, open-weight Lag 1/Lag 2 proliferation shelf-life, Wave 3 enterprise ZDR/MDM adoption);
  3. `ai_rd_rsi_proxies` (`4–5` rows — METR `80%` horizon `>=40h` by `2030`, first independently verified `tier4_paradigm_new_theory` discovery by `2030`/`2035`, RE-Bench/PaperBench autonomous R&D parity, post-Transformer `>=10x` sample-efficiency breakthrough by `2035`);
  4. `spof_supply_and_insurability` (`4–5` rows — `>=40%` multi-quarter frontier H100e supply halt by `2030`/`2035` anchored to `P4.11` Poisson bounds, non-Taiwan `<5nm` + CoWoS `>=25%` share by `2031`, systemic cyber/agentic insurability exclusion or statutory deployment freeze by `2030`, global DNA screening `>=95%` via IBBIS/EO 14292 by `2030`);
  5. `capex_credit_equity_gpu_cycle` (`6–7` rows — `2027–2030` academic economic research: 5-hyperscaler annual CapEx `>=15%` YoY contraction, net AI gross profit clearing 5-yr GPU depreciation breakeven `$1.01T–$1.86T/yr` revenue hurdle, `SDH100RT < $1.50/hr` + `>=2` hyperscaler server-life cuts `<=5 yr`, major AI neocloud/SPV debt restructuring or `>=$5B` RVG payout or HY OAS `>=600 bps`, Shiller CAPE `>=30%` compression from `41.09` peak [`<=28.76`] or S&P 500 real drawdown `>=30%`, and 2027 Investor Patience CapEx-raise 5d earnings penalty persistence);
  6. `macro_tfp_and_labor` (`4` rows — U.S./OECD 3-yr TFP `>=+1.5%/yr` by `2030` & `2035`, BEA `COE/GDP < 48.0%` by `2030`, BLS CPS 11b `20–24` `software_developers < 4.5%` or NY Fed recent-grad unemployment `>=7.5%` by `2029`).
- **Verbatim-Verified Comparative Baselines (`~14–22` rows)**: `metaculus_community` (live-fetched public API/pages in Tick 2; zero fabricated numbers, zero WAF bypass), `frontier_lab` (BOTH **retrospective Brier-scored resolved predictions** anchored to `P4.25` `claim_audits` AND pending `2027–2030` dated lab timelines), and `economist_consensus` (Philadelphia Fed SPF, CBO Long-Term Outlook, IMF WEO, Acemoglu 2024 vs. Goldman Sachs 2023 AI TFP priors, BIS Bulletin 143 credit stress).

**`ROADMAP.md` & `SPEC.md` §10.1–§10.3 / §12 Completion Gate**: Keep `DATASET_MANIFEST.length === 55`, keep `regimes` (`5`), `blockers` (`13`), `cross_ring_mechanisms` (`6`), `security_audits` (`181`, `8/8` domains), `claim_audits` (`39`), `real_world_rcts` (`47`), `policy_social_events` (`185`), `sociology_indicators` (`905`), and all **`9` locked Ring 1B/policy views** exact. Extend `ForecastEntrySchema` additively, wire FKs/FTS5 in `manifest.ts`, append SQLite View **`#48 v_forecast_scorecard`** (`48 → 49` JSON exports), add Validator **Pass `4af`** (`7` mechanical invariants + negative tests), update the `2` caught test lock sites (`pipeline.test.ts:131`, `automation-demand.test.ts:105`), build zero-dep **`packages/cli/src/forecast-scorer.ts`** (`bun run score-forecasts [--json]` + `forecast-scorer.test.ts`), live-cache `~12–22` `src-fcst-*` `metadata_only` sources (`prisma_logs: 82 → 83`), append only cited missing orgs to `orgs.yaml` (`252+`), populate **`data/audits/forecasts.jsonl` (`0 → 44–56` rows)**, author 8-section SQLite-anchored **`content/audits/preregistered-forecasts-v1.md`**, append Paper VIII **Finding #67** (`66 → 67`), update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark **`P4.32` `[x]`** in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.32-Q1` (Additive `ForecastEntrySchema` Extension, Manifest FKs/FTS5 & View `#48 v_forecast_scorecard`)**: Keep `DATASET_MANIFEST.length === 55` and all `12` existing `ForecastEntrySchema` fields intact. Extend `ForecastEntrySchema` additively (`ForecastDomainSchema`, `ForecastHorizonBucketSchema`, `ForecastEntryInput`, and `13` nullable/defaulted fields: `question_cluster_id`, `forecast_domain`, `horizon_bucket`, `linked_regime_ids`, `linked_blocker_ids`, `source_id`, `issuer_org_id`, `evidence_tier`, `probability_low_0_to_1`, `probability_high_0_to_1`, `resolution_criteria_summary`, `rationale_and_anchor_summary`, `counter_evidence_summary`). Register `fks` (`linked_regime_ids -> regimes`, `linked_blocker_ids -> blockers`, `source_id -> sources`, `issuer_org_id -> orgs`) and `searchFields` in `manifest.ts`. Append SQLite View `#48 v_forecast_scorecard` in `db-builder.ts` (`viewsWritten.length: 48 → 49`; all `9` locked views untouched).
- **`P4.32-Q2` (Multi-Decade Forecast Architecture, Regime `A`–`E` Probability Simplex, Retrospective Lab Calibration & Verbatim External Baselines)**: Populate `data/audits/forecasts.jsonl` (`0 → 44–56` append-only Git-SHA-anchored rows, strictly academic non-investment-advice): `~28–34` `ai_research_preregistered` rows across all `6` domains (incl. `10` `macro_regime` rows summing to `1.000 ± 0.001` at both `2030-12-31` and `2040-12-31`) + `~14–22` verbatim-verified external comparative baselines across `metaculus_community`, `frontier_lab` (incl. `retrospective_scored` resolved lab timelines anchored to `P4.25` `claim_audits`), and `economist_consensus`.
- **`P4.32-Q3` (Zero-Dep CLI Engine `bun run score-forecasts [--json]` Fulfilling `SPEC.md` §12 / Phase 4 Gate)**: Build zero-dep `packages/cli/src/forecast-scorer.ts` (`bun run score-forecasts [--json]` + `forecast-scorer.test.ts`): `computeBrierScore`, `computeLogLoss` (`eps=1e-6`), `computeBrierSkillScore`, `computeMurphyDecomposition` (`REL - RES + UNC`), `computeRegimeSimplexCheck`, `computeBaselineDivergence`, live SQLite coupling across Phases 2–4 views/tables, and recursive `assertFiniteJson` (`0` `NaN`/`Infinity`).
- **`P4.32-Q4` (Validator Pass `4af` Mechanical Scoring/Simplex/Non-Advice Guards & Updating `2` Test Lock Sites)**: Add Validator Pass `4af` (`7` invariants: SHA/DOI anchor, exact scoring parity, uncertainty band monotonicity, required provenance/rationale fields, anti-hindsight temporal guard, macro-regime simplex integrity, and non-investment-advice prose hygiene) + negative tests in `packages/cli/test/pipeline.test.ts`. Transition `packages/cli/test/pipeline.test.ts:131` (`48 → 49` + `v_forecast_scorecard.json` checks) and `packages/cli/test/automation-demand.test.ts:105` (`forecastsCount >= 36`, keeping `subjectiveBrierProbabilitiesAssigned === false`).
- **`P4.32-Q5` (`src-fcst-*` Prefix Isolation, Minimal `orgs.yaml` Additions, 8-Section Pre-Registration Monograph & Paper VIII Finding #67)**: Reuse verified canonical `source_id`s (`0` duplicates) + live-cache `~12–22` new `src-fcst-*` `metadata_only` `PrimarySource` rows under `.cache/raw/forecasts/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `null` SHA on WAF-403, ZERO bypass/404/bare-root URLs) + PRISMA log (`82 → 83`, `paper_id: 'paper_5'`). Append only cited missing orgs to `data/registries/orgs.yaml` (`252+`, preserving YAML comments). Author 8-section `content/audits/preregistered-forecasts-v1.md`, append Paper VIII Finding #67 (`finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `66 → 67`), update `ATTRIBUTION.md`/`AGENTS.md`, and mark `P4.32` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Non-Investment-Advice & Academic Research Rule (`AGENTS.md` §4)**: `capex_credit_equity_gpu_cycle` rows analyze corporate/SPV balance sheets, CAPE/ECY valuation regimes, credit spreads, and GPU depreciation breakevens strictly as reproducible academic macroeconomics — zero trading signals, price targets, or buy/sell imperatives (mechanically enforced by Pass `4af` rule 7).
- **Append-Only Temporal Immutability**: Once committed, historical `ForecastEntry` rows must never be overwritten. Future revisions/updates append new dated rows with a new `git_commit_or_doi_anchor`.
- **Zero Fabricated Baselines, Zero Synthetic SHAs & Non-Bypass Rule**: External `metaculus_community`, `frontier_lab`, and `economist_consensus` probabilities MUST be verbatim-verified live from public APIs/reports cached in `.cache/raw/forecasts/<YYYY-MM-DD>/` (if a Metaculus endpoint or institution page returns HTTP `403`/Cloudflare/WAF, record honest `content_sha256: null` or substitute an open HTTP-200 primary source — NEVER bypass anti-bot challenges, NEVER invent crowd percentages from memory, NEVER commit `404` or Grade-D bare-root URLs). Mark qualitative frontier-lab verbal-to-probability conversions explicitly as `evidence_tier: 'E2_DISCLOSED_QUALITATIVE'` and document the mapping rule transparently.
- **Ring 1B Offline Replay & Inventory Isolation**: ALL new `P4.32` `source_id`s MUST use **`src-fcst-*`** (`0` existing rows in `sources.jsonl`, disjoint from `ring1b-cards.ts:170-171` `prefixRe`) → guarantees `0`-diff `bun run sync ring1b-cards --offline --dry-run` AND `0 / 1,306` `unfilled_gap` in `bun run inventory:ring1b`.
- **Verified `SynthesisFindingSchema` Enum (`packages/schema/src/synthesis.ts:70-77`)**: `finding_kind` MUST be one of `'empirical_law' | 'breakthrough_discovery' | 'falsified_myth' | 'cross_ring_paradox' | 'methodological_artifact' | 'policy_or_macro_verdict'`. Use **`'policy_or_macro_verdict'`** for Finding #67.
- **Caught Existing Test Lock Sites (`2` sites)**:
  1. `packages/cli/test/pipeline.test.ts:131`: `viewsWritten.length` transitions `48 → 49`.
  2. `packages/cli/test/automation-demand.test.ts:105`: `forecastsCount` transitions `0 → >= 36` (preserving `subjectiveBrierProbabilitiesAssigned === false`).
- **Code & YAML Style**: Preserve all YAML comments in `orgs.yaml`. Follow `biome.json` + `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix).

---

## Proposed Changes

### Component 1 — Additive Schema, Manifest FKs/FTS5 & Minimal Org Registry (`packages/schema`, `data/registries`)
#### [MODIFY] `packages/schema/src/audits.ts`
- Export `ForecastDomainSchema = z.enum(['macro_regime', 'computer_use_agentic_security', 'ai_rd_rsi_proxies', 'spof_supply_and_insurability', 'capex_credit_equity_gpu_cycle', 'macro_tfp_and_labor'])` and `ForecastHorizonBucketSchema = z.enum(['retrospective_scored', '2027_2028', '2029_2030', '2031_2035', '2036_2040_plus'])`.
- Preserve all `12` existing `ForecastEntrySchema` fields; add `13` strictly nullable/defaulted fields:
  - `question_cluster_id: SlugIdSchema.nullable().default(null)`
  - `forecast_domain: ForecastDomainSchema.nullable().default(null)`
  - `horizon_bucket: ForecastHorizonBucketSchema.nullable().default(null)`
  - `linked_regime_ids: z.array(SlugIdSchema).default([])`
  - `linked_blocker_ids: z.array(NamespacedIdSchema).default([])`
  - `source_id: SlugIdSchema.nullable().default(null)`
  - `issuer_org_id: SlugIdSchema.nullable().default(null)`
  - `evidence_tier: EvidenceTierSchema.nullable().default(null)`
  - `probability_low_0_to_1: z.number().min(0).max(1).nullable().default(null)`
  - `probability_high_0_to_1: z.number().min(0).max(1).nullable().default(null)`
  - `resolution_criteria_summary: z.string().min(15).nullable().default(null)`
  - `rationale_and_anchor_summary: z.string().min(15).nullable().default(null)`
  - `counter_evidence_summary: z.string().min(10).nullable().default(null)`
- Export `ForecastDomain`, `ForecastHorizonBucket`, and `ForecastEntryInput = z.input<typeof ForecastEntrySchema>`.
#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`. On `forecasts` (`lines 886-894`), wire:
  - `fks`: `[{ field: 'linked_regime_ids', targetTable: 'regimes', isArray: true }, { field: 'linked_blocker_ids', targetTable: 'blockers', isArray: true }, { field: 'source_id', targetTable: 'sources', nullable: true }, { field: 'issuer_org_id', targetTable: 'orgs', nullable: true }]`
  - `searchFields`: `{ title: 'question_text', body: ['forecast_domain', 'horizon_bucket', 'forecaster_type', 'resolution_metric_id', 'resolution_criteria_summary', 'rationale_and_anchor_summary', 'counter_evidence_summary'] }`
#### [MODIFY] `data/registries/orgs.yaml`
- Preserve all `252` existing orgs and YAML comments; append ONLY non-duplicate orgs actually cited in verbatim-verified Tick 2 `forecasts.jsonl` rows (e.g., `metaculus`, `philadelphia-fed`, `cbo`, `imf`, `goldman-sachs`).

### Component 2 — Validator Pass `4af`, SQLite View `#48`, Zero-Dep `score-forecasts` CLI & Test Lock Updates (`packages/cli`, `package.json`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4af`** validating all `forecasts` rows across **`7` mechanical invariants**:
  1. `git_commit_or_doi_anchor` matches `/^[0-9a-f]{7,40}$/i` OR `/^10\.\d{4,9}\/\S+$/i` (zero placeholders like `TBD`/`HEAD`/`pending`).
  2. Exact scoring parity: if `outcome_resolved === null`, require `brier_score === null && log_loss === null`; if `outcome_resolved !== null`, require non-null `brier_score` within `1e-4` of `(p - y)^2` and non-null `log_loss` within `1e-3` of `-(y * ln(pc) + (1 - y) * ln(1 - pc))` with `pc = clamp(p, 1e-6, 1 - 1e-6)`.
  3. Uncertainty band monotonicity: when low/high bounds are non-null, enforce `0 <= low <= probability_0_to_1 <= high <= 1`.
  4. Required provenance & rationale: non-null `forecast_domain`, `horizon_bucket`, `source_id`, `evidence_tier`, `resolution_criteria_summary`, `rationale_and_anchor_summary`, `counter_evidence_summary`; non-null `issuer_org_id` whenever `forecaster_type !== 'ai_research_preregistered'`; deduplicated `linked_regime_ids` and `linked_blocker_ids`.
  5. Anti-hindsight temporal guard: `ai_research_preregistered` requires `resolution_date > registered_at.slice(0, 10)` and `horizon_bucket !== 'retrospective_scored'`; `horizon_bucket === 'retrospective_scored'` requires non-null `outcome_resolved`.
  6. Macro-regime simplex integrity: for every distinct `resolution_date` present in `ai_research_preregistered` rows with `forecast_domain === 'macro_regime'`, verify exact coverage of all `5` regimes (`regime-a-fast-rsi`, `regime-b-jagged-tool-ai`, `regime-c-multi-wave-scurves`, `regime-d-physical-institutional-saturation`, `regime-e-bubble-reset-digestion`) once each and `|sum(probability_0_to_1) - 1.0| <= 0.001`.
  7. Non-investment-advice prose hygiene: reject `/\b(?:buy\s+rating|strong\s+buy|short\s+sell|price\s+target\s+\$|go\s+long\s+on|investment\s+advice)\b/i` across `question_text`, `resolution_criteria_summary`, `rationale_and_anchor_summary`, and `counter_evidence_summary`.
#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#48 v_forecast_scorecard`** (`viewsWritten.length: 48 → 49`; all `9` locked Ring 1B/policy views untouched), joining `sources` (`source_url`, `source_sha256`) and `orgs` (`issuer_org_name`), computing `is_preregistered`, `is_resolved`, `uncertainty_band_width`, `computed_brier_score` (`(p - y)^2` when resolved), and `computed_log_loss` (`-(y * ln(pc) + (1 - y) * ln(1 - pc))` when resolved, `pc` clamped `[1e-6, 1 - 1e-6]`, guarded safely via SQLite `CASE`). Note: confirm `ln()` availability in Bun SQLite or compute cleanly without crashing (verify at Tick 2 Step 3).
#### [NEW] `packages/cli/src/forecast-scorer.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), reusing `assertFiniteJson` from `./cyber-asymmetry.ts`.
- Export pure deterministic functions + `scoreForecasts(dbPath)`:
  - `computeBrierScore(p, y)`
  - `computeLogLoss(p, y, eps = 1e-6)`
  - `computeBrierSkillScore(meanBrier, baseRate)` (null when `baseRate` is `0` or `1` or `n === 0`)
  - `computeMurphyDecomposition(pairs, bins = 5)` (`{ n, meanBrier, reliability, resolution, uncertainty, checkResidual }`)
  - `computeRegimeSimplexCheck(rows)` (per `resolution_date` check: all `5/5` regimes present, exact `sum`, `valid`, `shannonEntropyBits`, `dominantRegimeId`)
  - `computeBaselineDivergence(rows)` (paired `question_cluster_id` comparison of `ai_research_preregistered` vs `metaculus_community` / `frontier_lab` / `economist_consensus`; **zero pooled probability mean across incompatible domains/horizons**)
  - Live SQLite anchor loader pulling headline context from `v_macro_debt_reconsolidation`, `v_historical_bubble_cliometrics`, `v_automation_demand_signals`, `v_spof_blast_radius`, `v_security_threat_audits`, `v_claim_audits`, `v_ecological_ground_truth`, `regimes`, and `blockers`.
  - Recursive `assertFiniteJson(report)` guard (`0` `NaN`/`Infinity`).
#### [NEW] `packages/cli/test/forecast-scorer.test.ts`
- Pure math unit tests: Brier score, clipped log-loss (`eps=1e-6`), BSS, Murphy `REL - RES + UNC` exact identity (`|residual| < 1e-9`), regime simplex pass/fail & Shannon entropy, baseline divergence, `assertFiniteJson`.
- Live SQLite integration tests: `44–56` total rows, `>=28` `ai_research_preregistered`, all `6` `forecast_domain` values populated, `2030-12-31` & `2040-12-31` Regime `A`–`E` simplices valid (`|sum - 1.0| <= 0.001`), retrospective resolved rows scored accurately (`brier_score` & `log_loss` parity), `>=3` external `forecaster_type` categories populated, `0` `NaN`/`Infinity`, and `pooled_probability_grand_mean` absent.
#### [MODIFY] `packages/cli/test/pipeline.test.ts` & `packages/cli/test/automation-demand.test.ts`
- `pipeline.test.ts:131`: update `viewsWritten.length` from `48` to `49`, assert `v_forecast_scorecard.json` exists with `>=44` rows and valid `computed_brier_score` parity; keep all `9` locked view assertions and `security_audits` `8/8` checks exact. Add negative tests for all `7` Pass `4af` invariants (bad anchor, Brier mismatch, inverted uncertainty band, missing provenance, hindsight `ai_research_preregistered`, broken Regime `A`–`E` simplex, investment-advice imperative).
- `automation-demand.test.ts:102-106`: update `expect(report.evidenceBoundaries.forecastsCount).toBeGreaterThanOrEqual(36)` (keep `expect(report.evidenceBoundaries.subjectiveBrierProbabilitiesAssigned).toBe(false)` intact).
#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `score-forecasts [--json]` in `packages/cli/src/index.ts` and update CLI help header.
- Add `"score-forecasts": "bun packages/cli/src/index.ts score-forecasts"` to `package.json`.

### Component 3 — Primary Sources, Forecast Portfolio, 8-Section Monograph, Finding #67 & Docs (`data/`, `content/`, Docs)
#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse verified canonical `source_id`s (`0` duplicates — incl. `src-cfr-amodei-march-2025-transcript`, `src-lab-blog-meta-ai-llama-4-behemoth-preview`, `src-tesla-optimus-20k-week-2026`, `src-bis-bulletin-143-2026`, `src-acemoglu-2024-simple-macro-ai`, `src-shiller-ie-data-2026`, `src-fred-bea-nipa-capex-labor-2026`, `src-fred-dfii10-2026`, `src-silicon-data-gpu-indices-2026`, `src-coreweave-10q-q3-2026`, `src-cyber-cisa-kev-catalog-2026`, `src-cyber-lloyds-bulletins-y5381`, `src-metr-horizon-v1-1-2026-12-24`, `src-discovery-starace-2025-paperbench`, `src-cbrn-fr-eo-14292`, `src-agentic-anthropic-browser-pi-2025`).
- Live-fetch & cache `~12–22` new `metadata_only` `PrimarySource` entries under `.cache/raw/forecasts/<YYYY-MM-DD>/` strictly using **`src-fcst-*`** prefixes (real SHA-256 on HTTP-200; honest `content_sha256: null` on WAF-403; ZERO bypass, ZERO `404`s, ZERO bare-root URLs):
  - Scoring methodology primaries: Brier (`1950`) *Verification of Forecasts Expressed in Terms of Probability* & Murphy (`1973`) *A New Vector Partition of the Probability Score*;
  - `metaculus_community` public API/question JSONs (AI/AGI timeline, frontier lab capability, semiconductor/Taiwan conflict, macro/CapEx/economic questions — strictly live-fetched; if any endpoint is auth/WAF-gated, log honestly and document coverage gap);
  - `economist_consensus` public baselines: Philadelphia Fed Survey of Professional Forecasters (long-run productivity/GDP), CBO Long-Term Budget & Economic Outlook, IMF World Economic Outlook, Goldman Sachs `2023` AI GDP/productivity estimate (public PDF/summary);
  - Additional dated `frontier_lab` retrospective/pending public forecasts with primary links (e.g., Anthropic/OpenAI/DeepMind public dated statements verifiable on HTTP-200).
- Emit `1` `PrismaScreeningLog` (`82 → 83`, `paper_id: 'paper_5'`).
#### [MODIFY] `data/audits/forecasts.jsonl`
- Populate **`44–56` append-only rows** (`0 → 44–56`), anchored to the exact parent Git SHA on `auto/phases-4-8` (`git rev-parse HEAD` verified at Tick 2 commit time; note: `git_commit_or_doi_anchor` references the pre-registration parent commit SHA on `auto/phases-4-8` immediately prior to committing `forecasts.jsonl`, eliminating circular self-hashing!).
- Include:
  - `~28–34` `ai_research_preregistered` unresolved rows across all `6` domains (`10` `macro_regime` rows forming valid `2030-12-31` and `2040-12-31` `5`-regime simplices + `18–24` concrete domain-metric forecasts spanning `2027–2040+`);
  - `~14–22` verbatim-verified baseline rows (`metaculus_community`, `frontier_lab` incl. `>=3` `retrospective_scored` resolved lab predictions with exact Brier/log-loss, and `economist_consensus`).
#### [NEW] `content/audits/preregistered-forecasts-v1.md`
- Complete 8-section SQLite-anchored monograph driven 100% by `bun run score-forecasts --json` and `v_forecast_scorecard` (strictly academic non-investment-advice):
  1. **Executive Summary & Pre-Registration Protocol (Git-SHA Anchor, Non-Advice Disclaimer & Phase 4 `32/32` Gate)**
  2. **Proper-Scoring Methodology (Brier, Log-Loss `eps=1e-6`, BSS, Murphy `REL-RES+UNC`, Simplex Entropy & Anti-Hindsight Rules)**
  3. **Macro-Regimes `A`–`E` Dominant-Trajectory Probability Simplices (`2030` vs. `2040`)**
  4. **2027–2030 CapEx, Credit, SPV, Equity-Cycle & GPU-Depreciation-Breakeven Forecasts**
  5. **Wave 3 Computer-Use, Agentic Security, AI R&D / RSI & Discovery Proxies (`2027–2035`)**
  6. **SPOF Supply-Chain Disruption, Insurability, DNA Screening & Macro TFP / Labor Forecasts (`2029–2035`)**
  7. **External Baseline Comparison (`Metaculus`, `Economist Consensus`) & Retrospective `Frontier Lab` Brier Calibration**
  8. **Symmetric Steelmanned Counter-Evidence, Revision Policy (Append-Only `v2`) & Handoffs to Phase 7 (`analysis/bias_brier.py`) & Phase 8**
#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII **Finding #67** (`find-preregistered-multidecade-forecast-v1-regime-odds-baseline-divergence-and-lab-brier-calibration-2026`, `step_id: 'P4.32'`, `finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['1A', '1B', '2', '3', '4']`, `paper_ids: ['paper_1', 'paper_2', 'paper_3', 'paper_4', 'paper_5', 'paper_8']`, `66 → 67`).
- Keep `regimes.yaml` (`5`), `blockers.yaml` (`13`), `mechanisms.yaml` (`6`), `security_audits` (`181`), `claim_audits` (`39`), `real_world_rcts` (`47`), `policy_social_events` (`185`), `sociology_indicators` (`905`), and `P5.xx`/`P7.xx` untouched.
- Update `ATTRIBUTION.md` for new forecast/baseline providers, `AGENTS.md` §5 (`bun run score-forecasts [--json]`, `48` SQL views / `49` JSON exports) & §6 (verified `P4.32` quirks), and mark **`P4.32` `[x]`** with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT forecaster_type, forecast_domain, horizon_bucket, COUNT(*) AS n, SUM(is_resolved) AS resolved FROM v_forecast_scorecard GROUP BY forecaster_type, forecast_domain, horizon_bucket ORDER BY forecaster_type, forecast_domain, horizon_bucket;"` *(expect `44–56` total rows across all `4` forecaster types and `6` domains)*
   - `bun run query "SELECT resolution_date, COUNT(*) AS n_regimes, ROUND(SUM(probability_0_to_1), 6) AS simplex_sum FROM v_forecast_scorecard WHERE forecaster_type='ai_research_preregistered' AND forecast_domain='macro_regime' GROUP BY resolution_date ORDER BY resolution_date;"` *(expect `2030-12-31 | 5 | 1.0` and `2040-12-31 | 5 | 1.0`)*
   - `bun run query "SELECT forecast_id, probability_0_to_1, outcome_resolved, brier_score, computed_brier_score, log_loss, computed_log_loss FROM v_forecast_scorecard WHERE is_resolved = 1 ORDER BY forecast_id;"` *(verify exact scoring parity)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM security_audits) AS sec, (SELECT COUNT(*) FROM claim_audits) AS claims, (SELECT COUNT(*) FROM real_world_rcts) AS rcts, (SELECT COUNT(*) FROM policy_social_events) AS policy, (SELECT COUNT(*) FROM sociology_indicators) AS soc, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings;"` *(expect `181 / 39 / 47 / 185 / 905 / 83 / 67`)*
   - `bun run score-forecasts && bun run score-forecasts --json` *(verify `0` `NaN`/`Infinity`, valid simplices, paired divergence, zero pooled probability grand mean)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - **Bull / Acceleration Steelman (`Regimes A / B`)**: Test-time compute scaling, RLVR verification expansion, custom-ASIC cost compression (`3.32×` vs. GPU), `7.5%–10%+` hyperscaler OCF buffers (`$728.1B/yr`), and emerging enterprise coding/cyber ROI could push capability horizons and TFP substantially higher than conservative historical-base-rate priors imply, making our `Regime A`/`E` allocations too cautious or too pessimistic respectively.
   - **Bear / Reset & Friction Steelman (`Regimes D / E`)**: `4.5-yr` core silicon economic life vs. `3.77×–4.94×` CapEx/D&A, `#2` all-time CAPE `41.09` peak (`ECY 0.96%`), `14.33×` enterprise patching lag, unsolved Lethal Trifecta prompt injection, `96.29%` TSMC concentration, and `5.08-yr` U.S. grid queues could produce faster financial digestion or deeper physical/institutional saturation than median priors assign.
   - **Qualitative Calibration Caveat**: Flag explicitly that translating verbal frontier-lab forecasts (e.g., "90% of code in 3–6 months") into point probabilities (`E2_DISCLOSED_QUALITATIVE`) introduces elicitation sensitivity — report sensitivity sweeps (e.g., `p=0.70/0.80/0.90`) in the monograph so Brier comparisons never overclaim precision.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Integration Tests**:
   - `bun test packages/cli/test/forecast-scorer.test.ts packages/cli/test/automation-demand.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/claim-auditor.test.ts packages/cli/test/ring1b-inventory.test.ts packages/pipeline/test/ring1b-cards.test.ts`
2. **Phase 3 Offline Replay & Inventory Isolation Check**:
   - `bun run sync ring1b-cards --offline --dry-run` *(MUST report `0` diffs confirming `src-fcst-*` isolation)*
   - `bun run inventory:ring1b --json` *(MUST hold `0 / 1,306` `unfilled_gap`)*
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(MUST exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`.)*
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.32): preregistered multi-decade forecast set v1 + score-forecasts CLI" --branch auto/phases-4-8 --mode implement --unit phase_4_step_32 --step P4.32 --json`
