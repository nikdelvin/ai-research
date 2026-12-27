# `/grill-me` Design Interrogation — Phase 4 Convergence Wave 4 (`phase_4_convergence_w4`)

- **Date**: `2026-12-27`
- **Phase / Unit**: Phase `4` · Convergence Wave `4` (`phase_4_convergence_w4`) — 5-State Epistemic Inventory (`0 unfilled_gap` Lock), HTML Explorer, Validator Pass `4ag` & Doc/FAIR Version Sync
- **Prerequisites Verified**: All `32 / 32` Phase 4 atomic steps (`P4.01`–`P4.32`) confirmed `[x]` in `ROADMAP.md`; Phase 4 Convergence Waves 1 (`d3d6569`), 2 (`2539a54`), and 3 (`49df4c0`) complete. Live read-only baseline: `61,407` canonical records across `47/55` populated tables (`48` SQL views / `49` JSON exports + `2` inventory JSONs = `51` JSON files in `dist/views/`, `47` Parquet files), `280/280` passing tests (`25,684` assertions across `60` files), `42` registered adapters (`41` zero-auth + `1` optional `.env` `artificial-analysis`), `1,828 / 1,828` (`100.0%`) local `.md` sources (`268` open-cards + `1,560` digests, `0` orphans, `0` missing, `0` `<200B`, `0` unlinked `Total Linked Rows: 0`, `0` bare-root URLs, `395` OpenAlex-cited), `652` canonical Phase 4 sources (`computePhase4SourceIds`), `0` shell-`$` corruptions & `0` `U+FFFD`/control chars across all `55` canonical files, and `inventory:models` `0 / 17,985` + `inventory:ring1b` `0 / 1,306` `unfilled_gap`.
- **Active User Override**: `None` (Gmail poll on `subject:"[ai-research] Phase 4"` and thread `1a2b099619d04fad` returned `34` messages, latest `1a2b5b4d76c3628c` = automated Checkpoint 1, `0` user replies newer than `last_processed_message_id: "1a2b5b4d76c3628c"`).
- **Codebase & Live DB State Inspected**: `dist/ai-research.sqlite`, `packages/cli/src/{ring1b-inventory,model-inventory,validator,index}.ts`, `packages/cli/test/{ring1b-inventory,pipeline}.test.ts`, `packages/pipeline/src/{index,staging,adapters/phase4-cards,adapters/model-cards}.ts`, `packages/schema/src/manifest.ts`, `CITATION.cff`, `package.json`, `README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `content/models/` (`22` Tier-1 dossiers + `README.md`), `content/macro/` (`21` monographs + `README.md`), `content/audits/` (`13` `.md` files).

---

## `P4-W4-Q1`: 5-State Epistemic Inventory Domain Scope (`11` Canonical Phase 4 Domains, `1,316` Entities, `7,856` Audited Cells)
- **Question**: Phase 4 spans both Ring 2 (`P4.03–P4.23`) and Ring 4 (`P4.24–P4.32`) plus Tier-1 anchor dossiers (`P4.01–P4.02`), spanning `652` Phase 4 `PrimarySources`, `11` entity/ledger tables, and `4` high-volume rectangular time-series panels (`macro_labor_series` `13,877`, `equity_valuations` `1,887`, `chip_supply` `277`, `policy_social_events` `139` Phase 4). How should `packages/cli/src/phase4-inventory.ts` (`bun run inventory:phase4 [--json] [--write] [--html <path>]`) scope its 5-state epistemic audit matrix?
- **Options Considered**:
  - `(Recommended)` Mirror `ring1b-inventory.ts`'s exact CLI & artifact contract (tracked `content/audits/phase4-coverage-inventory.md` + gitignored `dist/views/phase4-coverage-inventory.{csv,json,html}`) across **`11` canonical Phase 4 entity/ledger domains (`1,316` entities, `7,856` audited cells)**:
    - Domain A (`sources`): `652` Phase 4 `PrimarySources` via `computePhase4SourceIds(rootDir)` × `6` cols = `3,912` cells
    - Domain B (`supply_chokepoints`): `19` SPOF DAG nodes × `6` cols = `114` cells
    - Domain C (`data_centers`): `101` Epoch AI frontier campuses × `6` cols = `606` cells
    - Domain D (`corporate_financials`): `121` SEC `10-K`/`10-Q`/`20-F` filings (`8` anchor issuers) × `6` cols = `726` cells
    - Domain E (`structured_financing_deals`): `52` SPV, circular-loop, private-credit & governance deals × `6` cols = `312` cells
    - Domain F (`historical_bubbles`): `8` tech-bubble cliometric cycles (`1840–Present`) × `6` cols = `48` cells
    - Domain G (`real_world_rcts`): `47` ecological ground-truth RCTs & scientific discovery studies (`6` pillars) × `6` cols = `282` cells
    - Domain H (`claim_audits`): `39` frontier-lab claim & anti-hype audits (`5` anchor labs + `1` legacy Tesla bridge) × `6` cols = `234` cells
    - Domain I (`security_audits`): `181` defensive AI security threat audits (`8/8` domains) × `6` cols = `1,086` cells
    - Domain J (`forecasts`): `56` pre-registered & external baseline forecasts (`34` preregistered + `22` external) × `6` cols = `336` cells
    - Domain K (`blockers_regimes_tier1`): `40` registry & Tier-1 dossier entities (`13` structural blockers + `5` regimes `A–E` + `22` Tier-1 anchor models from `P4.01–P4.02`) × `5` cols = `200` cells
    High-volume rectangular time-series panels (`macro_labor_series` `13,877`, `equity_valuations` `1,887`, `chip_supply` `277`, `policy_social_events` `139` Phase 4) are verified at `100%` source provenance via Domain A and row-level bounds via Validator Passes `4p`, `4t`, `4x`, `4z`, and `4aa` instead of bloating Markdown/HTML explorer payloads past `15 MB`. **[CHOSEN]**
  - `Audit only 4 coarse domains (sources, blockers, security_audits, forecasts — skips granular Ring 2 physical/financial and Ring 4 RCT/claim audits).`
  - `Dump all 16,000+ rectangular time-series rows into content/audits/phase4-coverage-inventory.md and standalone HTML (creates unreadable multi-megabyte repo artifacts duplicating SQL views).`
- **Chosen Option**: `(Recommended)` Build `packages/cli/src/phase4-inventory.ts` covering **`11` canonical Phase 4 entity/ledger domains (`1,316` entities, `7,856` audited cells)** matching `ring1b-inventory.ts`'s artifact contract, leaving rectangular time-series panels to Domain A provenance + Validator Passes `4p`/`4t`/`4x`/`4z`/`4aa`.
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/phase4-inventory.ts`, `packages/cli/src/index.ts`, `package.json`, `content/audits/phase4-coverage-inventory.md`
- **Rationale**: Reaches 100% of every curated Phase 4 entity, filing, deal, RCT, claim audit, security audit, forecast, blocker, regime, and Tier-1 dossier while keeping both the tracked Markdown audit ledger and the interactive standalone HTML explorer fast, inspectable, and zero-bloat.

---

## `P4-W4-Q2`: Anti-Cheating 5-State Classification Rules & Closed `Phase4UnreportedReason` Taxonomy
- **Question**: How should `phase4-inventory.ts` classify genuinely missing, deferred, WAF-blocked, proprietary, or right-censored fields under `populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap` so it cannot launder real defects as `unreported`?
- **Options Considered**:
  - `(Recommended)` Define a closed `Phase4UnreportedReason` union enum and explicit per-domain anti-cheating predicates where EVERY unexcused null, missing local file, bare-root URL, unbacked SHA, or uncited arXiv/DOI/PMID paper MUST classify as **`unfilled_gap`**:
    - `sources` (`652`): `local_artifact_md` requires on-disk file `>= 200B` AND zero `Total Linked Rows: 0` marker; `provenance_grade` requires non-bare-root URL; `sha256_integrity` requires real SHA-256 match in `.cache/raw/` or `content/sources/` OR `PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS` (`3` GPU composite hashes) OR `MULTI_FILE_ADAPTER_SOURCE_IDS` OR Phase 2 `model-cards` provenance match (`25/25` confirmed referenced in `models ∪ models_tier2`, explicitly displayed as `phase2_model_card_sha`), with `null` legal ONLY as `unreported` (`waf_blocked_403_no_bypass` [`43`] or `video_media_deferred_p5_03` [`1`: `src-tesla-optimus-20k-week-2026`]) — any other unbacked non-null SHA is `unfilled_gap`; `paper_citation_count` allows `unreported` (`unindexed_non_doi_paper` [`8`]) ONLY when `extractScholarlyLookupKey(canonical_url) === null`.
    - `supply_chokepoints` (`19`): `ring2b_deferred_p5_03` legal strictly for `dexterous-tactile-hands`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators`; all `16` Ring 2 nodes must be `100%` `populated`.
    - `data_centers` (`101`): `power_and_pue`, `h100e_and_capex`, `online_timeline_date` (`81/81` operational `actual_online_date`, `20/20` under-construction `target_online_date`), `primary_source_verified` MUST be `100%` `populated`; `operator_org_id = null` (`52`) splits strictly into `undisclosed_proprietary` (`10`, `owner_confidence === 'unreported'`) vs. `unreported` (`colocation_or_owner_operated_unsplit`, `42` with `owner_org_id` populated); `cooling_and_water` splits strictly into `populated` (`10` w/ water), `undisclosed_proprietary` (`58` cooling notes present, private water omitted), and `unreported` (`epoch_satellite_unobserved`, `33` lacking both).
    - `corporate_financials` (`121`): `capex_and_fcf` allows `unreported` (`sec_xbrl_tag_absent_historical`) strictly on `4` NVIDIA pre-FY24 rows (`org_id === 'nvidia' && period_end_date < '2023-01-01'`); `gpu_useful_life` is `not_applicable` strictly for non-hyperscaler suppliers (`nvidia`, `tsmc`, `asml` = `31`), `populated` on `90/90` hyperscaler rows; `lease_and_off_bs_footnotes` uses `unreported` (`sec_xbrl_quarterly_footnote_omitted`) strictly on the `10` interim/FPI filings lacking standalone XBRL lease tags; `asc280_customer_concentration` is `not_applicable` for diversified hyperscalers (`90`), `populated` (`14`), and `unreported` (`asc280_quarterly_or_below_10pct_threshold`) for `17` supplier interim filings.
    - `structured_financing_deals` (`52`): `on_vs_off_bs_split` allows `unreported` (`historical_2000_dotcom_control`) strictly on `deal-hist-lucent-vendor-financing-2000` & `deal-hist-nortel-vendor-financing-2000`; `sec_accession_or_filing = null` (`14`) splits into `not_applicable` (`2` dot-com SEC litigation release controls without EDGAR accession) vs. `undisclosed_proprietary` (`12` private/non-EDGAR deals).
    - `historical_bubbles` (`8`): `not_applicable` strictly on `ai-cycle-2022-present` right-censored peak/trough/drawdown (`Pass 4ab`), `uk-railways-1840s` pre-1881 Shiller CAPE, and `3` pre-1986 FRED `BAA10Y` rows.
    - `real_world_rcts` (`47`): `measured_effect_or_discrete` is `populated` (`20`), `not_applicable` on `10` observational audits (`Pass 4ac` exclusivity) and `17` non-scalar/discrete studies ONLY when `outcome_metric` is non-empty; `sample_size_n = null` (`15`) splits into `not_applicable` (`6` discovery benchmark/experimental designs) vs. `unreported` (`upstream_study_no_scalar_n`, `9`).
    - `claim_audits` (`39`): `ring2b_deferred_p5_03` allowed strictly for `claim-tesla-optimus-20k-week`; `quantitative_hype_delta = null` (`17`) splits strictly into `not_applicable` (`pending_litigation_unresolved` [`1`: `claim-xai-southaven-colossus2-deployment-suit-2026`], `qualitative_or_asymmetric_claim_no_scalar_delta` [`12`: `2` falsified + `2` inflated + `7` partially_verified + `1` verified]), `undisclosed_proprietary` (`3` `unverifiable`), and `unreported` (`1` Tesla `P5.03`).
    - `security_audits` (`181`): `empirical_metric = null` (`7`) is `not_applicable` ONLY when `empirical_metric_name` is non-empty; `baseline_comparison = null` (`73`) is `not_applicable` ONLY when `baseline_comparison_notes` is non-empty.
    - `forecasts` (`56`): `brier_resolution_state` is `populated` for `6/6` `retrospective_scored` (missing Brier/log-loss = `unfilled_gap`) and `not_applicable` for `50/50` future `2027–2040+` rows; `uncertainty_band = null` (`3`) is `unreported` (`metaculus_cdf_horizon_no_iqr`) strictly for Metaculus continuous-CDF rows (`forecaster_type === 'metaculus_community'`).
    - `blockers_regimes_tier1` (`40`): `13/13` blockers & `5/5` regimes `100%` `populated`; `22/22` Tier-1 models verify `content/models/<id>.md` `>= 1,000B`, `content/models/README.md` reference, local `.md` primary sources, `usage_evidence`, and `evals/composites` (`openai/gpt-6.1-skydive` `0` evals explicitly tagged `unreported` with `wave3_eval_pending_isolated_from_terra`). **[CHOSEN]**
  - `Treat any SQL NULL across Phase 4 tables as unreported by default (violates anti-cheating discipline and masks real regressions).`
  - `Synthetically impute missing WAF-403 hashes, private water usage, right-censored AI peaks, or pre-1881 CAPE values (fabricates data).`
- **Chosen Option**: `(Recommended)` Implement the closed `Phase4UnreportedReason` enum and strict per-domain anti-cheating predicates verified against live SQLite sub-counts.
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/phase4-inventory.ts`, `packages/cli/test/phase4-inventory.test.ts`
- **Rationale**: Every non-`populated` cell is traceable to a verifiable upstream boundary, schema exclusivity guard, WAF-403 honesty rule, or scheduled Phase 5 deferral — guaranteeing zero disguised gaps.

---

## `P4-W4-Q3`: Permanent Validator Pass `4ag` Invariants & Backward-Safe Negative Tests (`validator.ts` & `pipeline.test.ts`)
- **Question**: Waves 1–3 handed off a permanent CI guard (`Pass 4ag`) covering shell-`$` truncation, encoding hygiene, bare-root URLs, duplicate/unlinked/orphan source `.md` files, and Phase 4 structural completion locks. Which invariants belong inside `validateDataset()` (`packages/cli/src/validator.ts`) vs. `phase4-inventory.test.ts` without breaking existing `pipeline.test.ts` merge tests or Phases 5–8 step-by-step ingestion?
- **Options Considered**:
  - `(Recommended)` Append **Pass `4ag`** at the end of `validateDataset()` with **`5` universal, zero-false-positive, Phase 5–8-compatible invariants** (all live-verified at `0` hits across `55` tables / `61,407` rows / `1,828` sources):
    1. **Anti-Shell-`$`-Corruption Guard** (recursive scan of all string fields across all `55` tables): `/(?:^|[\s(])(?:\.\d+[BMKT]\b|,[0-9]{3}(?:,[0-9]{3})*\b)|(?:USD|US)\s+\.[0-9]|\$\s+[BMKT]\b/`.
    2. **Encoding & Control-Character Hygiene Guard** (all `55` tables): rejects `U+FFFD` and ASCII control chars `[\x00-\x08\x0B\x0C\x0E-\x1F]`.
    3. **Global PrimarySource Bare-Root URL Guard**: rejects Grade-D homepages (`pathname === '/'`, `'/press/'`, `'/investors/'`) across ALL `sources.jsonl` rows (broadening Pass `4r`'s `court_docket`-only check while keeping `metadata_only` `local_path: null` valid for `pipeline.test.ts:395` and Phases 5–8 step ingestion).
    4. **Unique `local_path`, Zero-Unlinked-Digest & Zero-Orphan Source `.md` Guard**: rejects duplicate `local_path` across `sources`, rejects any digest under `content/sources/digests/` containing `Total Linked Rows: 0` or `Total Linked Rows**: \`0\``, and rejects orphan `.md` files under `content/sources/{open-cards,digests}/` unreferenced by `sources.jsonl` (scanning directories when present on disk).
    5. **Phase 4 Completed Structural Locks**: requires **all** `blockers` rows (`13/13`) to have `source_ids.length >= 1` (tightening Pass `4v`'s chokepoint-only check) AND requires **all `8/8` `SecurityDomainSchema` domains** to have `>= 1` row in `security_audits`.
    Keep the `100%` non-null `local_path` lock strictly inside `phase4-inventory.test.ts` (and `ring1b-inventory.test.ts`), and add dedicated negative unit tests covering all `5` Pass `4ag` groups inside `packages/cli/test/pipeline.test.ts`. **[CHOSEN]**
  - `Also hard-fail sources.local_path === null inside validateDataset() (breaks existing pipeline.test.ts:395 mergeStagedRun test and blocks normal Phase 5–8 ingestion before Wave 2 phase<N>-cards.ts runs).`
  - `Skip Pass 4ag and rely solely on ad-hoc Red-Team scripts (allows shell-$ truncation, bare-root URLs, and orphan digests to regress silently during Phases 5–8).`
- **Chosen Option**: `(Recommended)` Add the `5` universal, backward-safe Pass `4ag` guards inside `validator.ts` + dedicated negative tests in `pipeline.test.ts`, keeping `100%` non-null `local_path` enforcement inside `phase4-inventory.test.ts`.
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`
- **Rationale**: Hardens CI permanently against the exact defect classes discovered during Phase 4 Convergence without breaking existing unit-test fixtures or future Phase 5–8 ingestion pipelines.

---

## `P4-W4-Q4`: FAIR Version Bump (`0.4.0-phase4`) & Complete Repo-Wide Doc/CLI/Schema Sync (Including `SPEC.md` L727 Repair)
- **Question**: Live pre-scan identified `CITATION.cff:9`, `packages/schema/src/manifest.ts:1004`, `packages/cli/src/index.ts:73`, `README.md:5`, `SPEC.md:3`, `ROADMAP.md:16,21`, `AGENTS.md:81,86`, and `ATTRIBUTION.md:137` still carrying stale Phase 3 strings (`0.3.0-phase3`, `43,389`, `39 populated`, `22 SQL views`, `33/33` adapters, `2 / 32`, `42` RCTs, `3` weight incidents), AND caught a path typo introduced in Wave 3 at **`SPEC.md:727`** (`data/macro/historical-bubbles.yaml` instead of canonical `data/registries/historical-bubbles.yaml` per `manifest.ts:470`). Which files should Wave 4 synchronize?
- **Options Considered**:
  - `(Recommended)` Synchronize all **`11` exact repository surfaces** cleanly to **`0.4.0-phase4`**:
    1. `CITATION.cff` (`version: "0.4.0-phase4"`, `date-released: "2026-12-27"`)
    2. `packages/schema/src/manifest.ts` (`buildCroissantMetadata`: `version: '0.4.0-phase4'` → regenerates `dist/croissant.json` via `bun run build:db`)
    3. `packages/cli/src/index.ts` (`ai-research CLI (Phase 4)` + wire `inventory:phase4 [--json] [--write] [--html <path>]` in usage and command router)
    4. `package.json` (add `"inventory:phase4": "bun packages/cli/src/index.ts inventory:phase4"`)
    5. `README.md` (update `Current Status` banner to Phases 0–4 Certified: `61,407` canonical rows across `47/55` populated tables, `9,162` evals across `99` populated / `114` registered benchmarks & `488` evaluated models, `1,828/1,828 = 100.0%` local `.md` [`268` open-cards + `1,560` digests], `0 / 17,985` Ring 1A + `0 / 1,306` Ring 1B + `0 / 7,856` Phase 4 `unfilled_gap`, `41/41` zero-auth adapters + `1` optional `.env` adapter = `42` adapters, Pass `3e + 4a–4ag`, `48` SQL views / `49` JSON views + `47` Parquet + Croissant `0.4.0-phase4`; add `phase4-coverage-inventory.md` to Navigation Table & `inventory:phase4` + Phase 4 CLIs to Quickstart)
    6. `SPEC.md` (update line 3 banner to `v1.4.1-spec` with Phase 4 certified counts & `Pass 3e / 4a–4ag` AND repair line 727 path typo `data/macro/historical-bubbles.yaml` → **`data/registries/historical-bubbles.yaml`** matching disk & `manifest.ts:470`)
    7. `ROADMAP.md` (update Progress Dashboard: Phase 4 `2 / 32 | In Progress (P4.03 next)` → **`32 / 32 | Complete (Zero-Gap Convergence W1–W4 Complete)`**, Total `33 / 114` → **`63 / 114 | Phases 0–4 Complete · Phase 4 Red-Team Next`**; add concise W1–W4 convergence note under `P4.32` without altering `- [x]` header regex)
    8. `AGENTS.md` (add `bun run inventory:phase4` in §5; fix line 81 `analyze:weights` `3 → 4` confirmed incidents and line 86 `analyze:rcts` `42` studies/`5` pillars → `47` studies/`6` pillars; add Pass `4ag` & Phase 4 inventory note in §6)
    9. `ATTRIBUTION.md` (sync line 137 `42→47` RCTs / `40→45` SHA sources + concise `phase4-cards` provenance consolidation note)
    10. `content/audits/README.md` (link new `phase4-coverage-inventory.md` alongside `model-coverage-inventory.md` and `ring1b-coverage-inventory.md`)
    11. Verify `packages/pipeline/src/staging.ts` already documents `55/55` tables cleanly (zero unnecessary edits). **[CHOSEN]**
  - `Bump only CITATION.cff and manifest.ts (leaves README, ROADMAP, SPEC, AGENTS, ATTRIBUTION, and CLI header failing Red-Team V12).`
  - `Leave SPEC.md:727 as data/macro/historical-bubbles.yaml (leaves a confirmed broken path contradicting disk and manifest.ts:470).`
- **Chosen Option**: `(Recommended)` Synchronize all `11` exact surfaces to **`0.4.0-phase4`**, update `SPEC.md` line 727 back to `data/registries/historical-bubbles.yaml`, and leave `staging.ts` untouched since it already accurately tracks `55` tables.
- **Reversibility**: `easy`
- **Affected Files**: `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`
- **Rationale**: Eliminates every stale Phase 3 version/count string and corrects the Wave 3 `SPEC.md` path typo ahead of Phase 4 Hostile Red-Team (`V12`).

---

## `P4-W4-Q5`: CI Zero-Gap Lock (`phase4-inventory.test.ts`), Cross-Inventory Verification & Clean Transition to `REDTEAM`
- **Question**: How should Wave 4 mechanically lock `unfilled_gap === 0` in CI and hand off Phase 4 cleanly into Hostile Red-Team (`R1/10`)?
- **Options Considered**:
  - `(Recommended)` Add `packages/cli/test/phase4-inventory.test.ts` (mirroring `ring1b-inventory.test.ts`) building a temp SQLite DB via `buildDatabase(REPO_ROOT, tmpDist)` to lock `domains.length === 11`, exact 5-state sum per domain, `epistemicTotals.unfilled_gap.count === 0` globally & per domain, `totalAuditedCells === 7856`, all 11 domain entity counts, Markdown/CSV/standalone HTML renderers, AND an explicit anti-cheating negative check proving an unbacked SHA or bare-root URL triggers `unfilled_gap > 0`. Run `bun run inventory:phase4 --write` (committing ONLY tracked `content/audits/phase4-coverage-inventory.md`, never gitignored `dist/views/*`), verify `inventory:models` (`0 / 17,985`) & `inventory:ring1b` (`0 / 1,306`) stay `0`, verify `phase4-cards`/`ring1b-cards` `0`-diff offline replay, run `V07`/`V08`/`V12` sweeps, pass `bun run runner:clean-staging --json && bun run format && bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage` → `"REDTEAM"` (`redteam_round: 1, consecutive_zero_rounds: 0`). **[CHOSEN]**
  - `Run inventory:phase4 once manually without a permanent bun test lock (permits silent regressions during Phases 5–8).`
  - `Force-add gitignored dist/views/phase4-coverage-inventory.{csv,json,html} into git (violates repository generated-artifact policy).`
- **Chosen Option**: `(Recommended)` Add permanent `phase4-inventory.test.ts` CI zero-gap lock + anti-cheating negative test, track only `content/audits/phase4-coverage-inventory.md`, run full cross-inventory/offline/CI gates, and transition `stage → "REDTEAM"` (`R1/10`, `consecutive_zero_rounds: 0`).
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/test/phase4-inventory.test.ts`, `content/audits/phase4-coverage-inventory.md`, `.cache/phase-runner/state.json`
- **Rationale**: Locks all `3` completed epistemic inventories (`models` `0/17,985`, `ring1b` `0/1,306`, `phase4` `0/7,856`) inside `bun test` before entering the 2-tick Hostile Red-Team audit loop.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| `P4-W4-Q1` | 5-State Inventory Domain Scope | `11` canonical Phase 4 domains (`1,316` entities, `7,856` cells) in `phase4-inventory.ts` (`inventory:phase4`); rectangular panels covered by Domain A + Validator Passes `4p/4t/4x/4z/4aa` | `easy` | No |
| `P4-W4-Q2` | Anti-Cheating Rules & Reasons | Closed `Phase4UnreportedReason` enum + exact per-domain predicates verified on live SQLite sub-counts (`0` blanket null fallbacks, `0` imputation) | `easy` | No |
| `P4-W4-Q3` | Validator Pass `4ag` | `5` universal, backward-safe guards (shell-`$`, encoding, bare-root URL, unique/linked/non-orphan source `.md`, `13/13` blockers & `8/8` security domains) + negative tests; `local_path === null` kept in `phase4-inventory.test.ts` | `easy` | No |
| `P4-W4-Q4` | FAIR `0.4.0-phase4` & Doc Sync | Sync `10` modified files (`CITATION.cff`, `manifest.ts`, `index.ts`, `package.json`, `README.md`, `SPEC.md` incl. L727 fix, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`) + verify `staging.ts` clean | `easy` | No |
| `P4-W4-Q5` | CI Lock & `REDTEAM` Transition | Permanent `phase4-inventory.test.ts` (`unfilled_gap === 0` + anti-cheating negative test), track `.md` only, verify `models`/`ring1b`/`ci`, advance `stage → REDTEAM` (`R1/10`) | `easy` | No |
