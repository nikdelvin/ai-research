# Implementation Plan — Phase 5 Convergence Wave 4 (`phase_5_convergence_w4`: 5-State Epistemic Inventory (`0 unfilled_gap` Lock), HTML Explorer, Validator Pass `4ap` & Doc/FAIR Version Sync)

## Goal Description
Execute **Phase 5 Convergence Wave 4** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — delivering the pre-Red-Team provenance cleanup and all 4 final Phase 5 convergence locks ahead of Hostile Red-Team (`R1/10`):
1. **Pre-Inventory Provenance Remediation**: Clear and cleanly re-capture (`maxRetries: 0`, zero bypass) the **`6` shared Phase 2 sources inside `computePhase5SourceIds()`** carrying legacy synthetic `JSON.stringify` SHA-256 hashes, fetch OpenAlex CC0 citation metadata for shared `src-paper-google-deepmind-rt-1` (`arXiv:2212.06817`), refresh strictly those `6` Phase 2 digests via `bun run sync model-cards --offline && bun run merge <run-id> --apply` (`prisma_logs: 125 → 126`, total rows `66,966 → 66,967`), and sync `RT-1`'s citation count in `content/robotics/{embodied-models-catalog,embodied-ai-vla-and-moravec}.md` if returned.
2. Build **`packages/cli/src/phase5-inventory.ts`** wired to **`bun run inventory:phase5 [--json] [--write] [--html <path>]`**, auditing **`10` canonical Ring 2B entity/ledger domains (`498` entities, `2,846` cells)** under the strict 5-state epistemic partition (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`) with tracked Markdown ledger (`content/audits/phase5-coverage-inventory.md`) and gitignored CSV/JSON/standalone HTML explorer (`dist/views/phase5-coverage-inventory.{csv,json,html}`).
3. Add **`packages/cli/test/phase5-inventory.test.ts`** (using shared `beforeAll` `buildDatabase` + `afterAll` cleanup + `30_000 ms` timeouts) locking `unfilled_gap === 0 / 2,846` globally and per domain inside `bun test`, locking timestamp-stripped Markdown byte-parity against disk, verifying CSV/standalone HTML explorer output, and proving anti-cheating negative cases (synthetic JSON SHA, repeated-char SHA, bare-root URL, cached HTTP `404`/`410`, missing non-`15-2051` Felten score) flip to `unfilled_gap` while honest `403`/`429` stay `unreported`.
4. Add permanent **Validator Pass `4ap`** inside `packages/cli/src/validator.ts` (`5` Phase 6–8-compatible Phase 5 structural and zero-synthetic-JSON-SHA locks) + dedicated negative unit tests in `packages/cli/test/pipeline.test.ts` (and upgrade `R8 D1` test at `pipeline.test.ts:6432` to `p3 ∪ p4 ∪ p5`, `>= 915` audited sources).
5. Synchronize **FAIR version `0.5.0-phase5`**, canonical counts, CLI headers, and stale Phase 4 / `P5.02` / `P5.03` / `P5.05` references across **`11` repository files** (`CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/robotics/README.md`), verify `packages/pipeline/src/staging.ts` already documents `55/55` tables cleanly, pass `bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage` → **`"REDTEAM"`** (`redteam_round: 1, consecutive_zero_rounds: 0`).

---

## Locked Decisions From `grill.md`
- **`P5-W4-Q1` (Domain Scope)**: Audit **`10` canonical Ring 2B domains (`498` entities, `2,846` cells)** matching `phase4-inventory.ts`/`ring1b-inventory.ts`'s CLI and artifact contract; leave the `5,038`-row rectangular Ring 2B `macro_labor_series` panel to Domain A source provenance (`36` `src-labor-*` sources) + Validator Pass `4aa`.
- **`P5-W4-Q2` (Anti-Cheating Rules & 6-SHA Cleanup)**: Remediate the `6` shared Phase 2 synthetic-JSON SHAs and `rt-1` OpenAlex lookup cleanly (`0` bypass, `model-cards --offline` digest refresh), enforce the closed `10`-code `Phase5UnreportedReason` enum, and allow **zero** `phase2_model_card_sha` loopholes.
- **`P5-W4-Q3` (Validator Pass `4ap`)**: Append `5` backward-safe Phase 5 structural/provenance locks (platforms/models, `3/3` Layer-6 SPOF linkage, Felten `<= 1` null strictly on `15-2051`, milestones/regimes/`P5.*` findings, zero-synthetic-JSON-SHA across Ring 2B-referenced sources) + negative unit tests; preserve `local_path === null` validity inside `validator.ts` for Phases 6–8 step ingestion and `pipeline.test.ts:395`; extend `pipeline.test.ts:6432` to `p3 ∪ p4 ∪ p5` (`>= 915`).
- **`P5-W4-Q4` (FAIR `0.5.0-phase5` & Doc Sync)**: Sync all `11` modified repository surfaces cleanly to **`0.5.0-phase5`** and leave `staging.ts` untouched.
- **`P5-W4-Q5` (CI Lock & `REDTEAM` Transition)**: Add permanent `phase5-inventory.test.ts` (shared `beforeAll` DB, D1 byte-parity lock, anti-cheating negative test), track ONLY `content/audits/phase5-coverage-inventory.md`, verify `4/4` inventories / `0`-drift replay / `V06`–`V08`–`V10`–`V12` / `bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage → "REDTEAM"` (`R1/10`, `consecutive_zero_rounds: 0`).

---

## Guardrails & Locked Baseline Counts (DO NOT BREAK)
- **Minimal Canonical Data Scope**: Only `data/observations/sources.jsonl` (clearing/updating the `6` shared Phase 2 synthetic SHAs + `rt-1` OpenAlex fields) and `data/audits/prisma-logs.jsonl` (`125 → 126` from `model-cards --offline` digest refresh) may change under `data/`. All other `48` populated tables remain byte-for-byte unchanged.
- **Locked Counts Verified Read-Only**:
  - `DATASET_MANIFEST.length === 55` (`50` populated tables) · `57` SQL views / `58` JSON view exports (`+ 4` inventory JSONs post-W4 = `62` JSON files in `dist/views/`) · `50` Parquet files
  - Total canonical rows: `66,966` pre-W4 → **`66,967`** post-`model-cards --offline` merge (`prisma_logs: 125 → 126`)
  - `ADAPTER_REGISTRY.length === 50` (`49` zero-auth + `1` optional `.env` `artificial-analysis`)
  - `sources === 1,996` (`0` `null` `local_path`, `272` open-cards + `1,724` digests, `0` orphans, `0` missing, `0` `<200B`, `0` unlinked, `0` bare-root URLs, `438` OpenAlex-cited → `439` if `rt-1` resolves)
  - `computePhase5SourceIds() === 181` (`168` `phase5-cards` + `4` shared Phase 4 + `9` shared Phase 2; `7` `full_markdown_snapshot` + `174` `structured_digest_only`; `47` papers)
  - `robot_platforms === 15` (`12` bipedal, `1` wheeled, `1` AMR, `1` industrial arm) · `embodied_models === 27` (`13/9/2/3`, `11/7/5/3/1`, `0` null `sim_engine_or_dataset_notes`, `0` null `human_intervention_notes`) · `robotics_deployments === 107` · `supply_chokepoints === 19` (`3` Layer-6 audited & blocker-linked) · `occupation_exposure === 64` (`63/64` Felten, only `15-2051` null) · `real_world_rcts === 71` (`47` P4 + `24` `physical_robotics` across `6` regimes) · `claim_audits === 48` (`38` P4 + `10` Ring 2B) · `forecasts === 88` (`56` P4 + `32` Ring 2B; `33` in `v_robotics_forecast_scorecard`) · `milestones === 69` (`14` Ring 2B) · `synthesis_findings === 76` (`9` `P5.01–P5.09`) · `content/robotics/*.md === 12` (`12/12` non-investment-advice banners)
  - `evals === 9,162` (`99` populated / `114` registered benchmarks, `491` evaluated models)
  - Pre-existing certified inventories: `inventory:models` `0 / 17,985` · `inventory:ring1b` `0 / 1,312` · `inventory:phase4` `0 / 7,856` (`1,316` entities)
  - Existing tests: `376 / 376` pass across `73` test files before Wave 4 additions.
- **Artifact Hygiene**: Track ONLY `content/audits/phase5-coverage-inventory.md` in git. NEVER force-add gitignored `dist/views/phase5-coverage-inventory.{csv,json,html}`.
- **No Anti-Bot / Gate Bypass**: Zero bypass of HF gates (`HTTP 401` `src-vla-hf-unitree-unifolm-wma-0`), YouTube media (`src-tesla-optimus-20k-week-2026`), WAF-`403`, or rate-limit `429` hosts.

---

## Pre-Inventory Provenance Remediation (`6` Shared Phase 2 Synthetic-JSON SHAs & `RT-1` Citation)
| `source_id` | Current Synthetic URL | Tick 2 Remediation Action (`maxRetries: 0`, Zero Bypass) |
| :--- | :--- | :--- |
| `src-lab-blog-google-deepmind-gemini-robotics-er-1-5` | `https://deepmind.google/discover/blog/gemini-robotics-15-brings-ai-agents-into-the-physical-world/` | Clear synthetic SHA; single GET → record verified byte SHA if HTTP `200` & valid HTML title; if `404`, check official `/blog/` canonical URL (zero dup URLs); if `403`/`429`, record honest `content_sha256: null`. |
| `src-lab-blog-other-industry-pi0-6-pi-0-6` | `https://www.pi.website/download/pistar06.pdf` | Clear synthetic SHA; single GET → record verified `%PDF-` byte SHA if HTTP `200`; if `429`/`403`, record honest `content_sha256: null` (`rate_limited_429_no_bypass` or `waf_blocked_403_no_bypass`). |
| `src-paper-google-deepmind-rt-1` | `https://arxiv.org/abs/2212.06817` | Clear synthetic SHA; single GET → verified HTML byte SHA if HTTP `200`. Query OpenAlex CC0 (`10.48550/arXiv.2212.06817`) → populate `citation_count` & `citation_velocity_per_yr` (sync `content/robotics/embodied-models-catalog.md` & `embodied-ai-vla-and-moravec.md` if returned). |
| `src-paper-google-deepmind-rt-2` | `https://arxiv.org/abs/2307.15818` | Clear synthetic SHA; single GET → verified HTML byte SHA if HTTP `200` (keep existing OpenAlex `4,744` citations untouched). |
| `src-paper-google-deepmind-rt-2-x` | `https://arxiv.org/abs/2310.08864` | Clear synthetic SHA; single GET → verified HTML byte SHA if HTTP `200` (keep existing OpenAlex `1,449` citations untouched). |
| `src-paper-other-industry-pi0-5-pi-0-5` | `https://arxiv.org/abs/2504.16054` | Clear synthetic SHA; single GET → verified HTML byte SHA if HTTP `200` (keep existing OpenAlex `3,256` citations untouched). |

Post-capture steps:
1. Run `bun run sync model-cards --offline && bun run merge <run-id> --apply` so strictly the `6` Phase 2 digests match the updated `sources.jsonl` SHAs (and `rt-1`'s OpenAlex row) with `0` subsequent staged file drift (`prisma_logs: 125 → 126`, total rows `66,966 → 66,967`).
2. Verify `bun run sync model-cards --offline --dry-run` AND `bun run sync phase5-cards --offline --dry-run` report `0` data diffs AND `0` staged file drift.

---

## 5-State Epistemic Inventory Blueprint (`packages/cli/src/phase5-inventory.ts`)

### Exported Contract (Mirroring `phase4-inventory.ts` / `ring1b-inventory.ts`)
- Types: `Phase5UnreportedReason`, `Phase5DomainId`, `Phase5CellResolution`, `Phase5AuditRow`, `Phase5DomainSummary`, `Phase5CoverageReport`, `Phase5InventoryOptions`, `WritePhase5InventoryOptions`, `WritePhase5InventoryResult`
- Functions:
  - `buildPhase5CoverageInventory(rootDir: string, dbPath?: string, options?: Phase5InventoryOptions): Phase5CoverageReport`
  - `renderPhase5InventoryMarkdown(report: Phase5CoverageReport): string`
  - `renderPhase5InventoryCsv(report: Phase5CoverageReport): string`
  - `renderPhase5InventoryHtml(report: Phase5CoverageReport): string` *(dark-mode standalone HTML explorer w/ KPI strip, `10` domain tabs showing `gap:N`, live search input, 5-state dropdown filter, and client-side CSV export)*
  - `writePhase5InventoryArtifacts(rootDir: string, options?: WritePhase5InventoryOptions): WritePhase5InventoryResult`
- CLI Wiring: `bun run inventory:phase5 [--json] [--write] [--html <path>]`
  - `--write` emits tracked `content/audits/phase5-coverage-inventory.md` + gitignored `dist/views/phase5-coverage-inventory.{csv,json,html}`
  - Reuse `computePhase5SourceIds`, `extractScholarlyLookupKey`, `PHASE4_FRONTIER_CLAIM_ORGS`, `RING2B_FORECAST_DOMAINS`, `RING2B_RCT_PILLAR`, `RING2B_SPOF_NODE_IDS` from `@ai-research/pipeline`, `collectLatestCachedHttpStatusByUrl` from `./phase4-inventory.ts`, and `EpistemicCellState` from `./model-inventory.ts`.

### Closed `Phase5UnreportedReason` Enum (`10` Exact Codes)
1. `video_media_oembed_only`
2. `waf_blocked_403_no_bypass`
3. `rate_limited_429_no_bypass`
4. `unindexed_non_doi_paper`
5. `hf_gated_401_no_bypass`
6. `author_omitted_control_hz`
7. `author_omitted_teleop_hours`
8. `author_omitted_intervention_rate`
9. `econometric_panel_or_abstract_no_scalar_n`
10. `metaculus_cdf_horizon_no_iqr`

### 10-Domain × Column × Anti-Cheating Classification Matrix (`498` Entities, `2,846` Audited Cells)
| Domain ID | Entities | Cols | Cells | Exact Audited Columns | Legal Non-`populated` Rules (Everything Else = `unfilled_gap`) |
| :--- | ---: | ---: | ---: | :--- | :--- |
| `sources` | `181` | `6` | `1,086` | `provenance_grade`, `local_artifact_md`, `sha256_integrity`, `paper_citation_count`, `license_spdx`, `published_at` | `local_artifact_md`: on-disk `>= 200B` & zero `Total Linked Rows: 0` (`181/181` `populated`). `provenance_grade`: non-bare-root URL (`181/181` `populated`). `sha256_integrity`: disk SHA match in `.cache/raw/` or `content/sources/` (ZERO `phase2_model_card_sha` loophole; synthetic JSON SHA = `unfilled_gap`); `null` legal ONLY as `unreported`: `video_media_oembed_only` (`src-tesla-optimus-20k-week-2026`), `waf_blocked_403_no_bypass` (cached `403` / WAF), or `rate_limited_429_no_bypass` (cached `429`); cached HTTP `404`/`410` = `unfilled_gap`. `paper_citation_count`: `not_applicable` (`134` non-papers), `populated` (`47` if `rt-1` resolves), `unreported` (`unindexed_non_doi_paper` ONLY if `extractScholarlyLookupKey === null`). `license_spdx` & `published_at`: `181/181` `populated`. |
| `robot_platforms` | `15` | `6` | `90` | `core_identity_and_stack`, `physical_specs`, `bom_and_asp`, `production_vs_verified`, `teleop_notes`, `primary_source_citations` | `core_identity_and_stack`, `teleop_notes`, `primary_source_citations` (`>= 1` local `.md` source): `15/15` `populated`. `physical_specs` (`payload_kg`, `dof_total`, `hand_dof_per_hand`, `battery_runtime_hours`): `mass_production` requires non-null payload/DoF/hand (missing = `unfilled_gap`; `fanuc-industrial-6axis-ref` AC-powered arm battery = `not_applicable`); `5` commercial-pilot OEMs omitting specs (`apptronik-apollo`, `booster-t1`, `fourier-gr1`, `galbot-g1`, `leju-kuavo`) = `undisclosed_proprietary`. `bom_and_asp`: `mass_production` requires `est_bom_usd` (`amazon-proteus-amr` captive fleet `target_asp_usd = null` = `not_applicable`); `6` private/undisclosed pilots (`apptronik-apollo`, `booster-t1`, `fourier-gr1`, `galbot-g1`, `leju-kuavo`, `ubtech-walker-s`) = `undisclosed_proprietary`. `production_vs_verified`: `5` undisclosed `claimed_annual_production_units` (`apptronik-apollo`, `booster-t1`, `fourier-gr1`, `galbot-g1`, `leju-kuavo`) & `3` undisclosed `verified_annual_shipments_units` (`apptronik-apollo`, `booster-t1`, `fourier-gr1`) = `undisclosed_proprietary`. |
| `embodied_models` | `27` | `6` | `162` | `arch_and_openness`, `param_count_billions`, `teleop_and_sim_hours`, `control_and_semantic_hz`, `intervention_and_notes`, `primary_source_citations` | `arch_and_openness`, `intervention_and_notes` (`27/27` non-empty `sim_engine_or_dataset_notes` & `human_intervention_notes`), `primary_source_citations`: `27/27` `populated`. `param_count_billions` (`15` `populated`, `12` `null`): `L0_closed_api` (`8`) = `undisclosed_proprietary`; `sim_to_real_rl` (`2`: `cmu-nvidia-asap`, `eth-isaac-gym-walk-in-minutes`) = `not_applicable`; `unitree-unifolm-wma-0` = `unreported` (`hf_gated_401_no_bypass`); any other missing open-weight VLA = `unfilled_gap`. `teleop_and_sim_hours` (`7` `populated`): `null` = `unreported` (`author_omitted_teleop_hours`). `control_and_semantic_hz` (`11` `populated` motor Hz, `4` sem Hz): `null` = `unreported` (`author_omitted_control_hz`). Note: `intervention_and_notes` requires non-empty `human_intervention_notes` AND records `author_omitted_intervention_rate` cleanly in row metadata/notes when `human_intervention_rate_pct === null` (`27/27`). |
| `robotics_deployments` | `107` | `5` | `535` | `tracker_and_category`, `period_and_obs_kind`, `quant_measurement`, `notes_context`, `primary_source_verified` | `tracker_and_category`, `period_and_obs_kind`, `notes_context`, `primary_source_verified` (local `.md` source): `107/107` `populated`. `quant_measurement`: `104/107` have `>= 1` of `{annual_installations_units, operational_stock_units, robot_density_per_10k_workers, market_share_pct}`; `3` Amazon FY2020/2021/2024 SEC 10-K rows (`rob-oem-amr-global-warehousing-logistics-{2020,2021,2024}-amazon`) carry `linked_headcount_units` (`1,298,000` / `1,608,000` / `1,556,000`) → `populated` (`headcount_only_10k`); row lacking all 5 metrics = `unfilled_gap`. |
| `layer6_spof_nodes` | `3` | `6` | `18` | `capacity_ceiling`, `lead_time_bounds`, `halt_months_bounds`, `hazard_classification`, `blocker_linkage`, `primary_source_citations` | `3/3` (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`): **`18/18` (`100.0%`) `populated`** (all non-null, all linked in `blk/geopolitical-chokepoint-shock.linked_chokepoint_ids`, all local `.md` cited). |
| `occupation_exposure` | `64` | `6` | `384` | `onet_and_oews_core`, `eloundou_gpt4_beta`, `felten_aioe_score`, `tco_and_loaded_wage`, `scurve_2030_2040_bounds`, `primary_source_citations` | `onet_and_oews_core`, `eloundou_gpt4_beta`, `tco_and_loaded_wage`, `scurve_2030_2040_bounds`, `primary_source_citations`: **`64/64` `populated`**. `felten_aioe_score`: `63/64` `populated`; **`15-2051`** (Data Scientists, absent from SOC-2010 Felten appendix) ONLY = `not_applicable`; any other null = `unfilled_gap`. |
| `physical_robotics_rcts` | `24` | `6` | `144` | `regime_and_design`, `identification_and_period`, `sample_size_n`, `effect_or_qual_outcome`, `evidence_tier`, `primary_source_citations` | `regime_and_design`, `identification_and_period`, `evidence_tier`, `primary_source_citations`: `24/24` `populated`. `sample_size_n`: `1` `populated` (`study-acemoglu-lelarge-restrepo-2020-france-firms-aea`); `3` `observational_enterprise_audit` = `not_applicable`; `20` quasi-experimental panels/OA-abstracts without scalar `n` = `unreported` (`econometric_panel_or_abstract_no_scalar_n`). `effect_or_qual_outcome`: `4` `populated` scalar `%`; `3` observational audits & `17` non-scalar/elasticity studies ONLY when `outcome_metric`, `employment_effect_direction`, and `wage_effect_summary` are all non-empty = `not_applicable` (otherwise `unfilled_gap`). |
| `ring2b_claim_audits` | `10` | `6` | `60` | `verification_status`, `audit_dimension_and_unit`, `quantitative_hype_delta`, `independent_source_citation`, `evidence_tier`, `counter_evidence_summary` | `verification_status`: `10/10` `populated`. `audit_dimension_and_unit`, `independent_source_citation`, `evidence_tier`, `counter_evidence_summary`: `9/9` `P5.03` rows `populated`; immutable legacy line 1 `claim-tesla-optimus-20k-week` (`superseded_by_p503_row`) = `not_applicable` (superseded by `claim-tesla-optimus-20k-week-physical-feasibility-2026`). `quantitative_hype_delta`: `8` `populated`, `2` `pending` (`claim-boston-dynamics-atlas-30k-hyundai-scale-2026`, `claim-tesla-optimus-20k-week`) = `not_applicable`. |
| `ring2b_forecasts` | `32` | `6` | `192` | `git_sha_or_doi_anchor`, `probability_and_band`, `brier_resolution_state`, `resolution_criteria`, `rationale_and_counter`, `primary_source_citation` | `git_sha_or_doi_anchor`, `resolution_criteria`, `rationale_and_counter`, `primary_source_citation`: `32/32` `populated`. `brier_resolution_state`: `3/3` resolved (`fcst-retro-{agibot-5k,tesla-optimus-5k,unitree-4k}-2025`, non-null `brier_score` & `log_loss`; missing = `unfilled_gap`), `29/29` open future `2027–2050` = `not_applicable`. `probability_and_band`: `31/32` `populated`; `fcst-mc-43263-robots-build-pc-2030` (`forecaster_type === 'metaculus_community'`) = `unreported` (`metaculus_cdf_horizon_no_iqr`). |
| `milestones_findings_dossiers` | `35` | `5` | `175` | `entity_kind`, `artifact_or_record_present`, `primary_source_citations`, `falsification_or_non_advisory`, `index_linked` | `14` Ring 2B milestones (`date`, `linked_entity_ids`, local `.md` `source_id`, `not_applicable` on falsification, `14/14` in `content/robotics/README.md`), `9` `P5.01–P5.09` Paper VIII findings (`source_ids >= 1` local `.md`, non-empty `counter_evidence_and_limits` & `falsification_trigger`, `not_applicable` on index_linked), `12` `content/robotics/*.md` files (`>= 1,000B`, non-investment-advice notice present, `11/11` linked from `content/robotics/README.md` + `README.md` self-index): **`0` `unfilled_gap`**. |
| **TOTAL** | **`498`** | — | **`2,846`** | — | **CI-Locked Target: `unfilled_gap === 0 / 2,846 (0.0%)`** |

---

## Validator Pass `4ap` Specification (`packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`)

| # | Guard Name | Scope & Exact Rule | Live Baseline | Negative Test in `pipeline.test.ts` |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Platform & Embodied-Model Structural Lock** | `robot_platforms >= 15`, all `4` form factors (`humanoid_bipedal`, `humanoid_wheeled`, `amr_warehouse`, `industrial_arm`), `mass_production` rows require non-null `est_bom_usd` + `verified_annual_shipments_units` + `verified_shipments_period`; `embodied_models >= 27`, all `4/4` `architecture_type` & `5/5` `openness_level`, non-empty `sim_engine_or_dataset_notes` & `human_intervention_notes` | `0` hits | Null `est_bom_usd` on a `mass_production` platform + blank `sim_engine_or_dataset_notes` on an embodied model → expect both Pass `4ap` errors |
| 2 | **Layer-6 SPOF Blocker-Linkage Lock** | All `3/3` Layer-6 SPOFs (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`) require `last_audited_at !== null` AND membership in `blk/geopolitical-chokepoint-shock.linked_chokepoint_ids` | `0` hits | Remove `dexterous-tactile-hands` from `linked_chokepoint_ids` → expect Pass `4ap` SPOF linkage error |
| 3 | **Felten Crosswalk Completeness Lock** | Across `occupation_exposure` (`>= 64` rows, `9/9` sectors), allow `felten_aioe_score === null` strictly for SOC `15-2051` | `0` hits (`63/64`, only `15-2051` null) | Set `felten_aioe_score: null` on `53-7062` → expect Pass `4ap` Felten completeness error |
| 4 | **Milestones, Causal Regimes & `P5.*` Findings Lock** | Require `>= 14` Ring 2B milestones, `6/6` `institutional_regime` strata (`>= 24` rows) in `physical_robotics` `real_world_rcts`, and `>= 9` `synthesis_findings` covering every `P5.01`–`P5.09` with `source_ids.length >= 1` + non-empty `counter_evidence_and_limits` & `falsification_trigger` | `0` hits (`14`, `24/6`, `9/9`) | Drop `P5.05` finding or clear its `falsification_trigger` → expect Pass `4ap` findings lock error |
| 5 | **Phase 5 Zero-Synthetic-JSON-SHA Guard** | Reject `content_sha256 === sha256(JSON.stringify({canonical_url,source_kind,title,authors_or_org,published_at}))` across Ring 2B-referenced sources (keeps `local_path === null` valid for Phases 6–8 & `pipeline.test.ts:395`) | `0` hits (post-6-SHA cleanup) | Inject synthetic JSON metadata SHA on a `robot_platforms` source → expect Pass `4ap` synthetic-SHA error |

Also upgrade existing `R8 D1` test at `packages/cli/test/pipeline.test.ts:6432` from `p3 ∪ p4` (`>= 738`) to `p3 ∪ p4 ∪ p5` (`>= 915`).

---

## FAIR `0.5.0-phase5` & Doc/CLI/Schema Synchronization Checklist

| File Path | Stale Value Observed in Pre-Scan | Exact Wave 4 Update |
| :--- | :--- | :--- |
| `CITATION.cff` | `version: "0.4.0-phase4"`, `date-released: "2026-12-27"` | `version: "0.5.0-phase5"`, `date-released: "2026-12-28"` |
| `packages/schema/src/manifest.ts` | `buildCroissantMetadata`: `version: '0.4.0-phase4'` (`L1041`) | `version: '0.5.0-phase5'` (rebuilds `dist/croissant.json`) |
| `packages/cli/src/index.ts` | `ai-research CLI (Phase 4)` (`L78`); no `inventory:phase5` command | `ai-research CLI (Phase 5)` + wire `inventory:phase5 [--json] [--write] [--html <path>]` |
| `package.json` | Missing `inventory:phase5` script | Add `"inventory:phase5": "bun packages/cli/src/index.ts inventory:phase5"` |
| `README.md` | `L5` Phase 4 certified (`61,438`, `47` populated, `1,828`, `42` adapters, `48 SQL / 49 JSON`, `0.4.0-phase4`, `Pass 3e + 4a–4ag`) | Update banner to Phases 0–5 Certified (exact post-merge count [`66,967`], `50/55` tables, `1,996/1,996` local `.md` [`272` + `1,724`], `4/4` zero-gap inventories [`0/17,985`, `0/1,312`, `0/7,856`, `0/2,846`], `49/49` zero-auth + `1` `.env` = `50` adapters, Pass `3e + 4a–4ap`, `57` SQL / `58` JSON views, `50` Parquet, Croissant `0.5.0-phase5`); add `phase5-coverage-inventory.md` to Nav Table & `inventory:phase5` + Ring 2B CLIs to Quickstart |
| `SPEC.md` | `L3` `1.4.1-spec` Phase 4 counts & `0.4.0-phase4`; `§4.3B` says `W1–W3` | Update `L3` to `1.5.0-spec` with Phase 5 certified counts, `0.5.0-phase5`, `Pass 3e / 4a–4ap`; update `§4.3B` note to `W1–W4` |
| `ROADMAP.md` | `L17` `Pending Checkpoint 1 & Convergence W1–W4`, `L21` Total `72 / 114` | Update Dashboard to `Complete (Zero-Gap Convergence W1–W4 Complete)`, Total `72 / 114 | Phases 0–5 Complete · Phase 5 Red-Team Next`; add concise W1–W4 note under `P5.09` without altering `- [x]` header |
| `AGENTS.md` | `L77` `48 SQL / 49 JSON`, `L86` `10` platforms, missing `inventory:phase5` | Sync `L77` → `57 SQL / 58 JSON`, `L86` → `15` platforms, add `bun run inventory:phase5` in §5, add Phase 5 Convergence `W1–W4` note in §6 |
| `ATTRIBUTION.md` | `L242` `17` arXiv VLA papers; `L272` Felten `54/64` matched; no `phase5-cards` table | Fix `L242` `17 → 19` (`2109.11978`, `2502.01143`), fix `L272` `54/64 → 63/64` (`15-2051` null), append `### Phase 5 Provenance Consolidation (phase5-cards — Zero-Gap Convergence W2–W4)` table incl. `6` Phase 2 shared SHA remediation |
| `content/audits/README.md` | `L4, L8, L24` list `3` inventories only | Update to `4` inventories and add `phase5-coverage-inventory.md` (`10` domains, `498` entities, `0 / 2,846` `unfilled_gap`), preserving Ring 4 tables isolated |
| `content/robotics/README.md` | Missing `phase5-coverage-inventory.md` / `inventory:phase5` links | Add `phase5-coverage-inventory.md` & `bun run inventory:phase5` links in §4–§5 |
| `packages/pipeline/src/staging.ts` | Verified `55/55` tables documented at `L16` | No edits required |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — Pre-Inventory 6-Source Synthetic-SHA & `RT-1` Remediation
- #### [MODIFY] `data/observations/sources.jsonl` (`6` shared Phase 2 rows only)
- #### [REFRESH VIA `model-cards --offline` + `merge --apply`] `6` Phase 2 digests under `content/sources/digests/` + `data/audits/prisma-logs.jsonl` (`125 → 126`)
- #### [MODIFY] `content/robotics/embodied-models-catalog.md` & `content/robotics/embodied-ai-vla-and-moravec.md` (sync `RT-1` citation count if OpenAlex returns a hit)

### Component 2 — 5-State Phase 5 Epistemic Inventory & CI Zero-Gap Lock
- #### [NEW] `packages/cli/src/phase5-inventory.ts`
- #### [NEW] `packages/cli/test/phase5-inventory.test.ts`
- #### [NEW] `content/audits/phase5-coverage-inventory.md` *(generated via `bun run inventory:phase5 --write`; `dist/views/phase5-coverage-inventory.{csv,json,html}` stay gitignored)*

### Component 3 — Permanent Validator Pass `4ap` & Negative Tests
- #### [MODIFY] `packages/cli/src/validator.ts`
- #### [MODIFY] `packages/cli/test/pipeline.test.ts` (Pass `4ap` negative tests + extend `R8 D1` test at `L6432` to `p3 ∪ p4 ∪ p5`)

### Component 4 — CLI / Package / FAIR `0.5.0-phase5` & Repo-Wide Doc Sync
- #### [MODIFY] `packages/cli/src/index.ts`, `package.json`, `packages/schema/src/manifest.ts`, `CITATION.cff`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/robotics/README.md`

---

## Verification Plan (Tick 2 Stages 3 & 6)
1. **Remediate `6` Phase 2 Synthetic-JSON SHAs & `RT-1` OpenAlex**: Verify `0` synthetic JSON metadata hashes remain across `p3 ∪ p4 ∪ p5` (`915` sources), record HTTP status / real SHA or honest `null` for each of the `6` rows, and verify `model-cards --offline --dry-run` + `phase5-cards --offline --dry-run` report `0` data diffs & `0` staged file drift.
2. **Generate & Inspect Phase 5 Inventory**: `bun run build:db && bun run inventory:phase5 --write` → verify `unfilled_gap === 0 / 2,846` across all `10` domains (`498` entities), inspect `unreported` reason distribution, and confirm `content/audits/phase5-coverage-inventory.md` + `dist/views/phase5-coverage-inventory.{csv,json,html}` exist cleanly.
3. **Verify All `4/4` Epistemic Inventory Zero-Gap Locks**:
   - `bun run inventory:models --json` → `0 / 17,985`
   - `bun run inventory:ring1b --json` → `0 / 1,312`
   - `bun run inventory:phase4 --json` → `0 / 7,856`
   - `bun run inventory:phase5 --json` → `0 / 2,846`
4. **Targeted Unit & Negative Tests**: `bun test packages/cli/test/phase5-inventory.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/pipeline.test.ts` → all pass.
5. **Offline Replay Check**: `bun run sync phase5-cards --offline --dry-run && bun run sync model-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` → `0` data diffs & `0` staged file drift.
6. **Repo-Wide `V06`/`V07`/`V08`/`V10`/`V12` Sweeps**: Verify `0` orphan/missing source `.md`, `0` broken relative links, `0` `U+FFFD`/control chars, `0` unlinked or `<200B` digests, `0` remaining `0.4.0-phase4` strings outside `runs/` and historical notes, and `dist/croissant.json` reports `"version": "0.5.0-phase5"`.
7. **Clean Staging, Full CI, Commit & Advance to `REDTEAM`**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-5): convergence wave 4 — 5-State Epistemic Inventory (0 unfilled_gap Lock), HTML Explorer, Validator Pass 4ap & Doc/FAIR Version Sync" --branch auto/phases-4-8 --mode implement --unit phase_5_convergence_w4 --json`.
   - Advance `state` via `bun run runner:set-state` to `stage: "REDTEAM"`, `redteam_round: 1`, `consecutive_zero_rounds: 0`, plus `append_history` (`action: "convergence_w4"`, `step_or_round: "W4"`, `status: "ok"`).
