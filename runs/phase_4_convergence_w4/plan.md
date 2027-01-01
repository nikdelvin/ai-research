# Implementation Plan — Phase 4 Convergence Wave 4 (`phase_4_convergence_w4`: 5-State Epistemic Inventory (`0 unfilled_gap` Lock), HTML Explorer, Validator Pass `4ag` & Doc/FAIR Version Sync)

## Goal Description
Execute **Phase 4 Convergence Wave 4** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — delivering all 4 final Phase 4 convergence locks ahead of Hostile Red-Team (`R1/10`):
1. Build **`packages/cli/src/phase4-inventory.ts`** wired to **`bun run inventory:phase4 [--json] [--write] [--html <path>]`**, auditing **`11` canonical Phase 4 entity/ledger domains (`1,316` entities, `7,856` cells)** under the strict 5-state epistemic partition (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`) with tracked Markdown ledger (`content/audits/phase4-coverage-inventory.md`) and gitignored CSV/JSON/standalone HTML explorer (`dist/views/phase4-coverage-inventory.{csv,json,html}`).
2. Add **`packages/cli/test/phase4-inventory.test.ts`** locking `unfilled_gap === 0 / 7,856` globally and per domain inside `bun test`, verifying Markdown/CSV/HTML renderers, and adding an explicit anti-cheating negative test proving unbacked SHAs and bare-root URLs trigger `unfilled_gap > 0`.
3. Add permanent **Validator Pass `4ag`** inside `packages/cli/src/validator.ts` (`5` universal, backward-safe invariants live-verified at `0` errors across all `55` tables / `61,407` rows / `1,828` sources) plus dedicated negative unit tests inside `packages/cli/test/pipeline.test.ts`.
4. Synchronize **FAIR version `0.4.0-phase4`**, canonical counts, CLI headers, and stale Phase 3 strings across **`10` repository files** (`CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md` incl. **`L727` path typo repair**, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`), verify `staging.ts` already documents `55/55` tables, pass `bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage` → **`"REDTEAM"`** (`redteam_round: 1, consecutive_zero_rounds: 0`).

---

## Locked Decisions From `grill.md`
- **`P4-W4-Q1` (Domain Scope)**: Audit **`11` canonical Phase 4 domains (`1,316` entities, `7,856` cells)** matching `ring1b-inventory.ts`'s CLI/artifact contract; leave rectangular time-series panels (`macro_labor_series`, `equity_valuations`, `chip_supply`, `policy_social_events`) to Domain A source provenance + Validator Passes `4p`/`4t`/`4x`/`4z`/`4aa`.
- **`P4-W4-Q2` (Anti-Cheating Rules)**: Enforce closed `Phase4UnreportedReason` enum and strict per-domain predicates verified on live SQLite sub-counts (`0` blanket null fallbacks, `0` synthetic imputation).
- **`P4-W4-Q3` (Validator Pass `4ag`)**: Append `5` universal, backward-safe guards (shell-`$` truncation, encoding/control chars, global bare-root URLs, unique/linked/non-orphan source `.md`, `13/13` blockers & `8/8` security domains) + negative tests; keep `local_path === null` lock inside `phase4-inventory.test.ts` (preserving `pipeline.test.ts:395` & Phases 5–8 step ingestion).
- **`P4-W4-Q4` (FAIR `0.4.0-phase4` & Doc Sync)**: Sync all `10` modified files to `0.4.0-phase4`, repair `SPEC.md:727` (`data/macro/historical-bubbles.yaml` → `data/registries/historical-bubbles.yaml`), and leave `staging.ts` untouched.
- **`P4-W4-Q5` (CI Lock & `REDTEAM` Transition)**: Lock `phase4-inventory.test.ts` (`unfilled_gap === 0` + anti-cheating negative test), commit only tracked `.md`, verify `inventory:models` / `inventory:ring1b` / `0`-diff replay / `bun run ci`, and advance `state.stage → "REDTEAM"` (`R1/10`, `consecutive_zero_rounds: 0`).

---

## Guardrails & Locked Baseline Counts (DO NOT BREAK)
- **Zero Canonical Data Mutations**: Wave 4 modifies **zero** files under `data/`. All `55` canonical data files (`61,407` rows) remain byte-for-byte unchanged.
- **Locked Counts Verified Read-Only**:
  - `DATASET_MANIFEST.length === 55` (`47` populated tables) · `48` SQL views / `49` JSON exports (`pipeline.test.ts:131` `viewsWritten.length === 49` preserved) · `47` Parquet files · `61,407` canonical rows
  - `sources === 1,828` (`0` `null` `local_path`, `268` open-cards + `1,560` digests, `0` orphans, `0` missing, `0` `<200B`, `0` unlinked, `0` bare-root URLs, `395` OpenAlex-cited) · `computePhase4SourceIds() === 652` (`5` open-cards + `647` digests, `44` honest `null`-SHA, `25/25` Phase 2 model-card SHAs, `126/134` papers cited + `8` non-DOI/non-arXiv/non-PMID)
  - `models + models_tier2 === 1,199` (`22` Tier-1 + `1,177` Tier-2) · `evals === 9,162` (`99` populated / `114` registered benchmarks, `488` evaluated models)
  - `ADAPTER_REGISTRY.length === 42` (`41` zero-auth + `1` optional `.env` `artificial-analysis`)
  - `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,306`
  - Existing tests: `280 / 280` pass (`25,684` assertions across `60` files) before Wave 4 additions.
- **Artifact Hygiene**: Track ONLY `content/audits/phase4-coverage-inventory.md` in git. NEVER force-add gitignored `dist/views/phase4-coverage-inventory.{csv,json,html}`.

---

## 5-State Epistemic Inventory Blueprint (`packages/cli/src/phase4-inventory.ts`)

### Exported Contract (Mirroring `ring1b-inventory.ts`)
- Types: `Phase4UnreportedReason`, `Phase4DomainId`, `Phase4CellResolution`, `Phase4AuditRow`, `Phase4DomainSummary`, `Phase4CoverageReport`, `WritePhase4InventoryOptions`, `WritePhase4InventoryResult`
- Functions:
  - `buildPhase4CoverageInventory(rootDir: string, dbPath?: string): Phase4CoverageReport`
  - `renderPhase4InventoryMarkdown(report: Phase4CoverageReport): string`
  - `renderPhase4InventoryCsv(report: Phase4CoverageReport): string`
  - `renderPhase4InventoryHtml(report: Phase4CoverageReport): string` *(dark-mode standalone HTML explorer w/ KPI strip, 11 domain tabs showing `gap:N`, live search input, 5-state dropdown filter, and client-side CSV export)*
  - `writePhase4InventoryArtifacts(rootDir: string, options?: WritePhase4InventoryOptions): WritePhase4InventoryResult`
- CLI Wiring: `bun run inventory:phase4 [--json] [--write] [--html <path>]`
  - `--write` emits tracked `content/audits/phase4-coverage-inventory.md` + gitignored `dist/views/phase4-coverage-inventory.{csv,json,html}`
  - Reuse `computePhase4SourceIds`, `extractScholarlyLookupKey`, `PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS`, `PHASE4_SKIP_LIVE_FETCH_IDS` from `@ai-research/pipeline` and `MULTI_FILE_ADAPTER_SOURCE_IDS` from `@ai-research/pipeline` + `EpistemicCellState` from `./model-inventory.ts`.

### Closed `Phase4UnreportedReason` Enum
1. `waf_blocked_403_no_bypass`
2. `video_media_deferred_p5_03`
3. `unindexed_non_doi_paper`
4. `ring2b_deferred_p5_03`
5. `colocation_or_owner_operated_unsplit`
6. `epoch_satellite_unobserved`
7. `sec_xbrl_tag_absent_historical`
8. `sec_xbrl_quarterly_footnote_omitted`
9. `asc280_quarterly_or_below_10pct_threshold`
10. `historical_2000_dotcom_control`
11. `upstream_study_no_scalar_n`
12. `metaculus_cdf_horizon_no_iqr`
13. `wave3_eval_pending_isolated_from_terra`

### 11-Domain × Column × Anti-Cheating Classification Matrix (`1,316` Entities, `7,856` Audited Cells)
| Domain ID | Entities | Cols | Cells | Exact Audited Columns | Legal Non-`populated` Rules (Everything Else = `unfilled_gap`) |
| :--- | ---: | ---: | ---: | :--- | :--- |
| `sources` | `652` | `6` | `3,912` | `provenance_grade`, `local_artifact_md`, `sha256_integrity`, `paper_citation_count`, `license_spdx`, `published_at` | `local_artifact_md`: on-disk `>= 200B` & zero `Total Linked Rows: 0` (`652/652` `populated`). `provenance_grade`: non-bare-root URL (`652/652` `populated`). `sha256_integrity`: disk SHA match or `PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS` (`3`) or `MULTI_FILE_ADAPTER_SOURCE_IDS` or Phase 2 `models ∪ models_tier2` model-card provenance SHA (`25`, labeled `phase2_model_card_sha`); `null` ONLY as `unreported` (`waf_blocked_403_no_bypass` [`43`] or `video_media_deferred_p5_03` [`1`: `src-tesla-optimus-20k-week-2026`]). `paper_citation_count`: `not_applicable` (`518` non-papers), `populated` (`126` papers), `unreported` (`unindexed_non_doi_paper` [`8`] ONLY when `extractScholarlyLookupKey === null`). |
| `supply_chokepoints` | `19` | `6` | `114` | `capacity_ceiling`, `lead_time_bounds`, `halt_months_bounds`, `hazard_classification`, `primary_source_citations`, `last_audited_at` | `16/16` Ring 2 nodes `100%` `populated`. `3` robotics nodes (`dexterous-tactile-hands`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators`) ONLY may classify null capacity/lead/halt/citations/`last_audited_at` as `unreported` (`ring2b_deferred_p5_03`). |
| `data_centers` | `101` | `6` | `606` | `owner_and_confidence`, `operator_org_id`, `power_and_pue`, `h100e_and_capex`, `cooling_and_water`, `online_timeline_date` | `owner_and_confidence`, `power_and_pue`, `h100e_and_capex`, `online_timeline_date` (`81` operational `actual_online_date` + `20` under-construction `target_online_date`): `101/101` `populated`. `operator_org_id` (`49` `populated`): `null` = `undisclosed_proprietary` (`10`, `owner_confidence === 'unreported'`) or `unreported` (`42`, `colocation_or_owner_operated_unsplit`). `cooling_and_water`: `populated` (`10` w/ water), `undisclosed_proprietary` (`58` cooling notes present, private water omitted), `unreported` (`33`, `epoch_satellite_unobserved`). |
| `corporate_financials` | `121` | `6` | `726` | `revenue_and_debt`, `capex_and_fcf`, `gpu_useful_life`, `lease_and_off_bs_footnotes`, `asc280_customer_concentration`, `sec_provenance_anchor` | `revenue_and_debt` & `sec_provenance_anchor`: `121/121` `populated`. `capex_and_fcf`: `unreported` (`sec_xbrl_tag_absent_historical`) strictly for `4` NVIDIA rows with `period_end_date < '2023-01-01'`. `gpu_useful_life`: `populated` (`90` hyperscalers), `not_applicable` (`31` suppliers: `nvidia`, `tsmc`, `asml`). `lease_and_off_bs_footnotes`: `unreported` (`sec_xbrl_quarterly_footnote_omitted`) strictly on `10` rows missing `operating_lease_liability_usd_b`. `asc280_customer_concentration`: `not_applicable` (`90` hyperscalers), `populated` (`14`), `unreported` (`17`, `asc280_quarterly_or_below_10pct_threshold`). |
| `structured_financing_deals` | `52` | `6` | `312` | `principal_or_commitment`, `on_vs_off_bs_split`, `gaap_mechanism`, `sec_accession_or_filing`, `risk_holder_notes`, `evidence_tier_and_source` | `principal_or_commitment`, `gaap_mechanism`, `risk_holder_notes`, `evidence_tier_and_source`: `52/52` `populated`. `on_vs_off_bs_split`: `unreported` (`historical_2000_dotcom_control`) strictly on `deal-hist-lucent-vendor-financing-2000` & `deal-hist-nortel-vendor-financing-2000`. `sec_accession_or_filing = null` (`14`): `not_applicable` (`2` dot-com SEC litigation release controls), `undisclosed_proprietary` (`12` private/non-EDGAR deals). |
| `historical_bubbles` | `8` | `6` | `48` | `capex_and_useful_life`, `peak_trough_chronology`, `equity_drawdown_pct`, `shiller_cape_bridge`, `credit_spread_bps_bridge`, `primary_source_citations` | `capex_and_useful_life` & `primary_source_citations`: `8/8` `populated`. `peak_trough_chronology` & `equity_drawdown_pct`: `not_applicable` strictly for right-censored `ai-cycle-2022-present` (`Pass 4ab`). `shiller_cape_bridge`: `not_applicable` strictly for pre-1881 `uk-railways-1840s`. `credit_spread_bps_bridge`: `not_applicable` strictly for `3` pre-1986 FRED `BAA10Y` cycles. |
| `real_world_rcts` | `47` | `6` | `282` | `domain_and_design`, `sample_size_n`, `measured_effect_or_discrete`, `control_and_outcome_spec`, `evidence_tier`, `primary_source_citation` | `domain_and_design`, `control_and_outcome_spec`, `evidence_tier`, `primary_source_citation`: `47/47` `populated`. `measured_effect_or_discrete`: `populated` (`20`), `not_applicable` (`10` observational audits per `Pass 4ac` exclusivity + `17` non-scalar/discrete studies ONLY when `outcome_metric` is non-empty). `sample_size_n = null` (`15`): `not_applicable` (`6` discovery benchmark/experimental designs), `unreported` (`9`, `upstream_study_no_scalar_n`). |
| `claim_audits` | `39` | `6` | `234` | `audit_dimension_and_unit`, `verification_status`, `quantitative_hype_delta`, `independent_source_citation`, `evidence_tier`, `counter_evidence_summary` | `verification_status`: `39/39` `populated`. `audit_dimension_and_unit`, `independent_source_citation`, `evidence_tier`, `counter_evidence_summary`: `38/38` `populated` + `1` `unreported` (`ring2b_deferred_p5_03` strictly for `claim-tesla-optimus-20k-week`). `quantitative_hype_delta = null` (`17`): `not_applicable` (`1` pending litigation `claim-xai-southaven-colossus2-deployment-suit-2026` + `12` qualitative/asymmetric claims with non-null `verification_status` != `pending`/`unverifiable`), `undisclosed_proprietary` (`3` `unverifiable`), `unreported` (`1` Tesla `ring2b_deferred_p5_03`). |
| `security_audits` | `181` | `6` | `1,086` | `security_domain`, `empirical_metric`, `baseline_comparison`, `defensive_maturity`, `linked_blockers_and_tier`, `counter_evidence_summary` | `security_domain`, `defensive_maturity`, `linked_blockers_and_tier`, `counter_evidence_summary`: `181/181` `populated`. `empirical_metric = null` (`7`): `not_applicable` ONLY when `empirical_metric_name` is non-empty. `baseline_comparison = null` (`73`): `not_applicable` ONLY when `baseline_comparison_notes` is non-empty. |
| `forecasts` | `56` | `6` | `336` | `git_sha_or_doi_anchor`, `probability_and_band`, `brier_resolution_state`, `resolution_criteria`, `rationale_and_counter`, `primary_source_citation` | `git_sha_or_doi_anchor`, `resolution_criteria`, `rationale_and_counter`, `primary_source_citation`: `56/56` `populated`. `brier_resolution_state`: `populated` (`6/6` `retrospective_scored` with non-null `brier_score` & `log_loss`; null = `unfilled_gap`), `not_applicable` (`50/50` future `2027–2040+`). `probability_and_band`: `populated` (`53`), `unreported` (`3`, `metaculus_cdf_horizon_no_iqr` strictly for `forecaster_type === 'metaculus_community'`). |
| `blockers_regimes_tier1` | `40` | `5` | `200` | `entity_kind`, `dossier_md_present`, `primary_source_citations`, `falsification_or_eval_anchor`, `index_linked` | `13/13` blockers & `5/5` regimes: `100%` `populated` (`structural-blockers-and-regimes.md` exists, `source_ids.length >= 1`, bidirectional triggers present, linked in `content/audits/README.md`). `22/22` Tier-1 models: `content/models/<id>.md` `>= 1,000B`, listed in `content/models/README.md`, `>= 1` local `.md` source, `evals + composites > 0` (`openai/gpt-6.1-skydive` `0` evals explicitly `unreported` w/ `wave3_eval_pending_isolated_from_terra`). |
| **TOTAL** | **`1,316`** | — | **`7,856`** | — | **CI-Locked Target: `unfilled_gap === 0 / 7,856 (0.0%)`** |

---

## Validator Pass `4ag` Specification (`packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`)

| # | Guard Name | Scope & Exact Rule | Live Baseline | Negative Test in `pipeline.test.ts` |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Anti-Shell-`$`-Corruption Guard** | Recursive scan of every string field across all `55` tables via `/(?:^|[\s(])(?:\.\d+[BMKT]\b|,[0-9]{3}(?:,[0-9]{3})*\b)|(?:USD|US)\s+\.[0-9]|\$\s+[BMKT]\b/` | `0` hits | Inject `".5B"` and `"USD .4B"` into a cloned table row → expect `pass: 'policy'` error mentioning shell-`$` corruption |
| 2 | **Encoding & Control-Char Hygiene** | Recursive scan of every string field across all `55` tables via `/[\uFFFD\x00-\x08\x0B\x0C\x0E-\x1F]/` | `0` hits | Inject `\uFFFD` and `\x07` into a cloned row → expect `pass: 'policy'` error mentioning encoding/control char |
| 3 | **Global Bare-Root URL Guard** | Across ALL `sources` rows, parse `canonical_url` and reject `pathname === '/'`, `'/press/'`, or `'/investors/'` (broadens Pass `4r`; keeps `local_path: null` valid for `pipeline.test.ts:395` and Phases 5–8) | `0` hits | Inject non-court `https://example.org/` and `https://example.org/press/` → expect `pass: 'policy'` error mentioning bare-root |
| 4 | **Unique `local_path`, Zero-Unlinked-Digest & Zero-Orphan Source `.md`** | Reject duplicate non-null `local_path` across `sources`; reject any digest file containing `Total Linked Rows: 0` or `Total Linked Rows**: \`0\``; reject any `.md` under `content/sources/{open-cards,digests}/` not referenced by `sources` | `0` hits (`1,828` unique, `0` orphans, `0` unlinked) | Inject duplicate `local_path`, digest with `Total Linked Rows**: \`0\``, and orphan `content/sources/digests/orphan-p4ag.md` → expect all 3 errors |
| 5 | **Phase 4 Structural Completion Locks** | Require ALL `blockers` rows (`13/13`) to have `source_ids.length >= 1` AND ALL `8/8` `SecurityDomainSchema` domains (`cyber_offense_defense`, `agentic_prompt_injection`, `weight_security_proliferation`, `cbrn_dual_use_uplift`, `alignment_control_integrity`, `data_poisoning_supply_chain`, `identity_fraud_cognitive_warfare`, `autonomous_military_escalation`) to have `>= 1` row in `security_audits` | `0` hits (`13/13`, `8/8`) | Empty `source_ids: []` on one blocker + remove all rows of one security domain → expect both Phase 4 lock errors |

---

## FAIR `0.4.0-phase4` & Doc/CLI/Schema Synchronization Checklist

| File Path | Stale Value Observed in Pre-Scan | Exact Wave 4 Update |
| :--- | :--- | :--- |
| `CITATION.cff` | `version: "0.3.0-phase3"`, `date-released: "2026-12-26"` | `version: "0.4.0-phase4"`, `date-released: "2026-12-27"` |
| `packages/schema/src/manifest.ts` | `buildCroissantMetadata`: `version: '0.3.0-phase3'` (`L1004`) | `version: '0.4.0-phase4'` (rebuilds `dist/croissant.json`) |
| `packages/cli/src/index.ts` | `ai-research CLI (Phase 3)` (`L73`); no `inventory:phase4` command | `ai-research CLI (Phase 4)` + wire `inventory:phase4 [--json] [--write] [--html <path>]` |
| `package.json` | Missing `inventory:phase4` script | Add `"inventory:phase4": "bun packages/cli/src/index.ts inventory:phase4"` |
| `README.md` | `L5` Phase 3 certified (`43,389`, `39` populated, `9,223`, `22` SQL views, `33/33`, `Pass 3e + 4a–4r`, `0.3.0-phase3`) | Update banner to Phases 0–4 Certified (`61,407` rows, `47/55` tables, `9,162` evals, `99/114` benchmarks, `488` evaluated models, `1,828/1,828 = 100.0%` local `.md` [`268` open-cards + `1,560` digests], `0/17,985` Ring 1A, `0/1,306` Ring 1B, `0/7,856` Phase 4 `unfilled_gap`, `41/41` zero-auth + `1` `.env` = `42` adapters, Pass `3e + 4a–4ag`, `48` SQL / `49` JSON views, `47` Parquet, Croissant `0.4.0-phase4`); add `phase4-coverage-inventory.md` to Nav Table & `inventory:phase4` to Quickstart |
| `SPEC.md` | `L3` `1.4.0-spec` Phase 3 counts & **`L727` `data/macro/historical-bubbles.yaml` typo** | Update `L3` to `1.4.1-spec` with Phase 4 counts & `Pass 3e / 4a–4ag`; fix **`L727` → `data/registries/historical-bubbles.yaml`** |
| `ROADMAP.md` | Dashboard `Phase 4: 2 / 32 | In Progress (P4.03 next)`, Total `33 / 114` (`L16, L21`) | Update to `Phase 4: 32 / 32 | Complete (Zero-Gap Convergence W1–W4 Complete)`, Total **`63 / 114 | Phases 0–4 Complete · Phase 4 Red-Team Next`**; add concise W1–W4 note under `P4.32` without altering `- [x]` header |
| `AGENTS.md` | Missing `inventory:phase4`; `L81` `analyze:weights` `3` incidents; `L86` `analyze:rcts` `42` studies/`5` pillars | Add `bun run inventory:phase4` in §5; fix `L81` `3 → 4` incidents & `L86` `42/5 → 47/6` RCTs; note Pass `4ag` & Phase 4 inventory in §6 |
| `ATTRIBUTION.md` | `L137` `42` RCTs / `40` SHA sources | Sync `L137` to `47` RCTs / `45` SHA sources + add concise `phase4-cards` consolidation note (`268` open-cards, `1,560` digests, `395` OpenAlex-cited) |
| `content/audits/README.md` | Lists `model-coverage-inventory.md` & `ring1b-coverage-inventory.md` only | Add link to `phase4-coverage-inventory.md` (`0 / 7,856` `unfilled_gap`, `11` domains) |
| `packages/pipeline/src/staging.ts` | Verified `55/55` tables documented at `L16` | No edits required |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — 5-State Phase 4 Epistemic Inventory & CI Zero-Gap Lock
- #### [NEW] `packages/cli/src/phase4-inventory.ts`
- #### [NEW] `packages/cli/test/phase4-inventory.test.ts`
- #### [NEW] `content/audits/phase4-coverage-inventory.md` *(generated via `bun run inventory:phase4 --write`; `dist/views/phase4-coverage-inventory.{csv,json,html}` stay gitignored)*

### Component 2 — Permanent Validator Pass `4ag` & Negative Tests
- #### [MODIFY] `packages/cli/src/validator.ts`
- #### [MODIFY] `packages/cli/test/pipeline.test.ts`

### Component 3 — CLI / Package / FAIR `0.4.0-phase4` & Repo-Wide Doc Sync
- #### [MODIFY] `packages/cli/src/index.ts`
- #### [MODIFY] `package.json`
- #### [MODIFY] `packages/schema/src/manifest.ts`
- #### [MODIFY] `CITATION.cff`
- #### [MODIFY] `README.md`
- #### [MODIFY] `SPEC.md`
- #### [MODIFY] `ROADMAP.md`
- #### [MODIFY] `AGENTS.md`
- #### [MODIFY] `ATTRIBUTION.md`
- #### [MODIFY] `content/audits/README.md`

---

## Verification Plan (Tick 2 Stages 3 & 6)
1. **Generate & Inspect Phase 4 Inventory**: `bun run build:db && bun run inventory:phase4 --write` → verify `unfilled_gap === 0 / 7,856` across all `11` domains and inspect `unreported` reason distribution; confirm `content/audits/phase4-coverage-inventory.md` & `dist/views/phase4-coverage-inventory.{csv,json,html}` exist cleanly.
2. **Verify Cross-Inventory Zero-Gap Locks**: `bun run inventory:models --json` (`0 / 17,985`) & `bun run inventory:ring1b --json` (`0 / 1,306`).
3. **Targeted Unit & Negative Tests**: `bun test packages/cli/test/phase4-inventory.test.ts packages/cli/test/pipeline.test.ts` → all pass (incl. Pass `4ag` negative tests & `phase4-inventory` anti-cheating test).
4. **Offline Replay Check**: `bun run sync phase4-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` → `0` diffs & `0` file drift.
5. **Repo-Wide `V07`/`V08`/`V12` Sweeps**: Verify `0` broken relative links, `0` `U+FFFD`/control chars, `0` remaining `0.3.0-phase3` strings outside `runs/` and historical notes, `0` hits for `data/macro/historical-bubbles.yaml` in `SPEC.md`, and `dist/croissant.json` reports `"version": "0.4.0-phase4"`.
6. **Clean Staging, Full CI, Commit & Advance to `REDTEAM`**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-4): convergence wave 4 — 5-State Epistemic Inventory (0 unfilled_gap Lock), HTML Explorer, Validator Pass 4ag & Doc/FAIR Version Sync" --branch auto/phases-4-8 --mode implement --unit phase_4_convergence_w4 --json`.
   - Advance `state` via `bun run runner:set-state` to `stage: "REDTEAM"`, `redteam_round: 1`, `consecutive_zero_rounds: 0`, plus `append_history` (`action: "convergence_w4"`, `step_or_round: "W4"`, `status: "ok"`).
