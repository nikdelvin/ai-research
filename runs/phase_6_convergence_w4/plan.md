# Implementation Plan — Phase 6 Convergence Wave 4 (`phase_6_convergence_w4`: 5-State Epistemic Inventory (`0 unfilled_gap` Lock), HTML Explorer, Validator Pass `4aw` & Doc/FAIR Version Sync)

## Goal Description
Execute **Phase 6 Convergence Wave 4** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — delivering all 4 final Phase 6 convergence locks ahead of Hostile Red-Team (`R1/4`), with **zero canonical `data/` mutations** (`67,578` rows & `prisma_logs = 140` stay strictly byte-untouched):
1. Build **`packages/cli/src/phase6-inventory.ts`** wired to **`bun run inventory:phase6 [--json] [--write] [--html <path>]`**, auditing **`7` canonical Ring 3B domains (`670` entities, `3,940` audited cells)** under the strict 5-state epistemic partition (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`) with tracked Markdown ledger (`content/audits/phase6-coverage-inventory.md`) and gitignored CSV/JSON/standalone HTML explorer (`dist/views/phase6-coverage-inventory.{csv,json,html}`).
2. Add **`packages/cli/test/phase6-inventory.test.ts`** (shared `beforeAll` `buildDatabase` + `afterAll` cleanup + `30_000 ms` timeouts) locking `unfilled_gap === 0 / 3,940` globally and per domain inside `bun test`, locking timestamp-stripped Markdown byte-parity against disk, verifying CSV (`3,941` lines) & standalone HTML explorer output, and proving anti-cheating negative cases (synthetic JSON SHA, repeated-char SHA, bare-root URL, cached HTTP `404`/`410`, unindexed arXiv paper, non-whitelisted null `birth_year`, non-whitelisted empty `affiliated_org_ids`, and injected Goldwater clinical term) all flip to `unfilled_gap` while honest `403`/`429` stay `unreported`.
3. Add permanent **Validator Pass `4aw`** inside `packages/cli/src/validator.ts` (`5` backward-safe Phase 6 Wave 1–4 locks, closing the `src-p6w1-*` provenance gap left by Passes `4aq`–`4av`) + dedicated negative unit tests in `packages/cli/test/pipeline.test.ts`, and upgrade the existing `R8 D1 + P5 W4` synthetic-SHA test at `packages/cli/test/pipeline.test.ts:6440` from `p3 ∪ p4 ∪ p5` (`>= 915`) to **`p3 ∪ p4 ∪ p5 ∪ p6` (`>= 1,206`)**.
4. Synchronize **FAIR version `0.6.0-phase6`**, canonical counts, CLI headers, and stale Phase 5 strings across **`11` repository files** (`CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/people/README.md`), verify `packages/pipeline/src/staging.ts` already documents `59` tables cleanly, pass `bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage` → **`"REDTEAM"`** (`redteam_round: 1, consecutive_zero_rounds: 0`).

---

## Locked Decisions From `grill.md`
- **`P6-W4-Q1` (Domain Scope)**: Audit **`7` canonical Ring 3B domains (`670` entities, `3,940` cells)** matching `phase4-inventory.ts`/`phase5-inventory.ts`'s CLI and artifact contract, exact live sum **`3,567 / 344 / 0 / 29 / 0`**, with zero duplicate cross-ring rows from Phases 4–5.
- **`P6-W4-Q2` (Anti-Cheating Rules & Zero `data/` Mutation)**: Preserve **zero canonical `data/` mutations** (`67,578` rows, `prisma_logs = 140`); enforce the closed **`6`-code `Phase6UnreportedReason` enum** with strict whitelists and zero exemptions.
- **`P6-W4-Q3` (Validator Pass `4aw`)**: Append `5` backward-safe consolidated Phase 6 locks (topology/`59/59` shifts/`README.md`, milestones/`P6.*` hygiene, mechanism coupling, honest-null bounds, universal `src-p6*`/`src-p6w1-*` provenance) + negative unit tests; preserve `local_path === null` validity inside `validator.ts` for Phases 7–11 and `pipeline.test.ts:395`; extend `pipeline.test.ts:6440` to **`p3 ∪ p4 ∪ p5 ∪ p6` (`>= 1,206`)**.
- **`P6-W4-Q4` (FAIR `0.6.0-phase6` & Doc Sync)**: Sync all `11` modified repository surfaces cleanly to **`0.6.0-phase6`** and leave `staging.ts` untouched.
- **`P6-W4-Q5` (CI Lock & `REDTEAM` Transition)**: Add permanent `phase6-inventory.test.ts` (shared `beforeAll` DB, D1 byte-parity lock, anti-cheating negative test), track ONLY `content/audits/phase6-coverage-inventory.md`, verify `5/5` inventories / `5`-adapter `0`-drift replay / `V06`–`V08`–`V10`–`V12` / `bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage → "REDTEAM"` (`R1/4`, `consecutive_zero_rounds: 0`).

---

## Guardrails & Locked Baseline Counts (DO NOT BREAK)
- **Zero Canonical `data/` Mutations**: Leave ALL `data/` YAML/JSONL files strictly byte-untouched (`67,578` canonical records across `52 / 59` populated tables; `prisma_logs = 140`).
- **Locked Counts Verified Read-Only**:
  - `DATASET_MANIFEST.length === 59` (`52` populated tables; `7` empty Phase 7–9 tables: `sovereign_macro`, `demographics_fiscal`, `defense_budgets`, `brain_subsystems`, `human_ai_bandwidth`, `neuromodulatory_loops`, `niche_construction_equilibria`)
  - `60` SQL views / `61` JSON view exports (+ `12` existing + `3` new Wave 4 inventory CSV/HTML/JSON files = `76` files in `dist/views/`) · `52` Parquet files
  - `ADAPTER_REGISTRY.length === 51` (`50` zero-auth + `1` optional `.env` `artificial-analysis`)
  - `sources === 2,286` (`0` `null` `local_path`, `274` open-cards + `2,012` digests, `0` orphans, `0` missing, `0` `<200B`, `0` unlinked, `0` bare-root URLs, `460` OpenAlex-cited)
  - `computePhase6SourceIds() === 326` (`290` `phase6-cards` targets + `23` shared Phase 4 + `12` shared Phase 5 + `1` shared Phase 2 `src-hf-card-deepseek-deepseek-v4-1-flash-1214`; `3` `full_markdown_snapshot` + `323` `structured_digest_only`; `0` synthetic/unbacked SHAs; `12` honest `null` SHAs; `23/23` scholarly papers cited + `6` Wikipedia-as-paper)
  - `p3 ∪ p4 ∪ p5 ∪ p6 === 1,206` unique audited sources (`p3=116, p4=652, p5=181, p6=326`; `0` synthetic JSON metadata SHAs)
  - `key_figures === 59` (`7/7` cohorts, `0` `other-industry`, `6/59` `birth_year: null`, `2/59` `affiliated_org_ids: []`, `59/59` 1:1 `content/people/figures/<id>.md`, min `6,407B`) · `figure_relationships === 117` (`72` closed + `45` ongoing `end_year: null`, `8/8` types, `3/3` polarities, `57/59` connected) · `figure_stance_shifts === 81` (`59/59` = `100.0%`, `76/81` all-SHA + `5/81` WAF-companion, `0` zero-SHA) · `milestones === 83` (`14` Ring 3B) · `synthesis_findings === 82` (`6` `P6.01–P6.06`) · `cross_ring_mechanisms === 8` (`mech-founder-concentration-governance-drift` = `44` sources incl. `10` `src-p6*`) · `orgs === 346` · `content/people/**/*.md === 66` (`66/66` Goldwater/PII/banner/URI/encoding/`Paper VIII` clean)
  - Pre-existing certified inventories: `inventory:models` `0 / 17,985` · `inventory:ring1b` `0 / 1,312` · `inventory:phase4` `0 / 7,856` · `inventory:phase5` `0 / 2,846`
  - Test files: `78` pre-Wave-4 → `79` post-Wave-4 (`phase6-inventory.test.ts`).
- **Goldwater-Rule, Anti-Doxxing & No-Bypass Hygiene**: Zero clinical diagnoses, zero private PII, zero bypass of WAF-403/CAPTCHA/paywalls, zero local workstation `file:///` URIs anywhere in code, Markdown, or logs.
- **Artifact Hygiene**: Track ONLY `content/audits/phase6-coverage-inventory.md` in git. NEVER force-add gitignored `dist/views/phase6-coverage-inventory.{csv,json,html}`.

---

## 5-State Epistemic Inventory Blueprint (`packages/cli/src/phase6-inventory.ts`)

### Exported Contract (Mirroring `phase5-inventory.ts` / `phase4-inventory.ts`)
- Types: `Phase6UnreportedReason`, `Phase6DomainId`, `Phase6CellResolution`, `Phase6AuditRow`, `Phase6DomainSummary`, `Phase6CoverageReport`, `Phase6InventoryOptions`, `WritePhase6InventoryOptions`, `WritePhase6InventoryResult`
- Functions:
  - `buildPhase6CoverageInventory(rootDir: string, dbPath?: string, options?: Phase6InventoryOptions): Phase6CoverageReport`
  - `renderPhase6InventoryMarkdown(report: Phase6CoverageReport): string`
  - `renderPhase6InventoryCsv(report: Phase6CoverageReport): string`
  - `renderPhase6InventoryHtml(report: Phase6CoverageReport): string` *(dark-mode standalone HTML explorer w/ KPI strip, `7` domain tabs showing `gap:N`, live search input, 5-state dropdown filter, and client-side CSV export)*
  - `writePhase6InventoryArtifacts(rootDir: string, options?: WritePhase6InventoryOptions): WritePhase6InventoryResult`
- CLI Wiring: `bun run inventory:phase6 [--json] [--write] [--html <path>]`
  - `--write` emits tracked `content/audits/phase6-coverage-inventory.md` + gitignored `dist/views/phase6-coverage-inventory.{csv,json,html}`
  - Reuse `computePhase6SourceIds`, `extractScholarlyLookupKey`, `PHASE6_EXPLICIT_OPENALEX_LOOKUPS`, `PHASE4_SKIP_LIVE_FETCH_IDS`, `PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS`, `MULTI_FILE_ADAPTER_SOURCE_IDS` from `@ai-research/pipeline`, `collectLatestCachedHttpStatusByUrl` from `./phase4-inventory.ts`, and `EpistemicCellState` from `./model-inventory.ts`.

### Closed `Phase6UnreportedReason` Enum (`6` Exact Codes)
1. `video_media_oembed_only`
2. `waf_blocked_403_no_bypass`
3. `rate_limited_429_no_bypass`
4. `wikipedia_encyclopedia_tagged_paper`
5. `birth_year_undisclosed_public_record`
6. `waf_blocked_403_companion_source`

### 7-Domain × Column × Anti-Cheating Classification Matrix (`670` Entities, `3,940` Audited Cells)
| Domain ID | Entities | Cols | Cells | Live (`Pop / N/A / Undiscl / Unrep / Gap`) | Exact Audited Columns | Legal Non-`populated` Rules (Everything Else = `unfilled_gap`) |
| :--- | ---: | ---: | ---: | :---: | :--- | :--- |
| `sources` | `326` | `6` | `1,956` | `1,641 / 297 / 0 / 18 / 0` | `provenance_grade`, `local_artifact_md`, `sha256_integrity`, `paper_citation_count`, `license_spdx`, `published_at` | `provenance_grade` (non-bare-root URL), `local_artifact_md` (on-disk `>= 200B`, zero `Total Linked Rows: 0`), `license_spdx`, `published_at`: `326/326` `populated`. `sha256_integrity`: disk SHA match in `.cache/raw/` or `content/sources/` (ZERO `phase2_model_card_sha` loophole; synthetic JSON SHA / repeated-char SHA / unbacked SHA = `unfilled_gap`); `null` legal ONLY as `unreported`: `video_media_oembed_only` (`src-tesla-optimus-20k-week-2026`), `rate_limited_429_no_bypass` (cached `429`), or `waf_blocked_403_no_bypass` (cached `403` / WAF); cached HTTP `404`/`410` = `unfilled_gap`. `paper_citation_count`: `not_applicable` (`297` non-papers), `populated` (`23` scholarly papers), `unreported` (`wikipedia_encyclopedia_tagged_paper`, `6` rows strictly gated on `hostname === 'en.wikipedia.org' && extractScholarlyLookupKey === null && !explicitLookup`). |
| `key_figures` | `59` | `6` | `354` | `346 / 2 / 0 / 6 / 0` | `identity_and_cohorts`, `birth_year_record`, `org_affiliations`, `biography_and_governance`, `tension_points_and_dossier`, `primary_source_citations` | `identity_and_cohorts` (non-`other-industry` `primary_org_id`, `>= 1` cohort), `biography_and_governance` (non-empty Goldwater/PII-clean fields), `tension_points_and_dossier` (`>= 1` tension, `dossier_path === content/people/figures/<id>.md` on disk `>= 800B`), `primary_source_citations` (`>= 2` local `.md` sources): `59/59` `populated`. `birth_year_record`: `53` `populated`; `null` legal ONLY as `unreported` (`birth_year_undisclosed_public_record`) for `{bernt-bornich, beth-barnes, doug-ostrover, ian-hogarth, karol-hausman, sergey-levine}`. `org_affiliations`: `57` `populated`; `[]` legal ONLY as `not_applicable` for `{peter-wennink, ren-zhengfei}`. |
| `figure_relationships` | `117` | `6` | `702` | `657 / 45 / 0 / 0 / 0` | `endpoints_and_cohorts`, `relation_and_polarity`, `temporal_start_year`, `temporal_end_year`, `summary_and_hygiene`, `primary_source_verified` | `endpoints_and_cohorts` (distinct valid FKs), `relation_and_polarity` (`8` types × `3` polarities), `temporal_start_year` (non-null), `summary_and_hygiene` (non-empty, Goldwater/PII-clean), `primary_source_verified` (local `.md` source): `117/117` `populated`. `temporal_end_year`: `72` `populated`; `null` legal as `not_applicable` (ongoing relation) ONLY when `start_year !== null` (missing both = `unfilled_gap`). |
| `figure_stance_shifts` | `81` | `6` | `486` | `481 / 0 / 0 / 5 / 0` | `figure_and_topic`, `chronology_interval`, `positions_and_catalyst`, `alignment_classification`, `dual_source_sha_anchoring`, `goldwater_pii_clean` | `figure_and_topic`, `chronology_interval` (`earlier_date < later_date <= 2026-12-31`), `positions_and_catalyst`, `alignment_classification`, `goldwater_pii_clean`: `81/81` `populated`. `dual_source_sha_anchoring` (`>= 2` local `.md` sources): `76/81` all-sources verified disk SHA → `populated`; `5/81` legal as `unreported` (`waf_blocked_403_companion_source`) ONLY when `>= 1` source holds a verified disk SHA AND zero companion sources carry synthetic SHA or cached HTTP `404`/`410`. |
| `ring3b_milestones` | `14` | `5` | `70` | `70 / 0 / 0 / 0 / 0` | `date_and_epoch`, `category_and_title`, `summary_hygiene`, `linked_entities`, `primary_source_verified` | `14/14` **`70/70` (`100.0%`) `populated`** (non-empty date/epoch/category/title/summary, `>= 1` linked entity, local `.md` `source_id`, zero Goldwater/PII/bash-`$`). |
| `findings_and_mechanisms` | `7` | `6` | `42` | `42 / 0 / 0 / 0 / 0` | `identity_and_kind`, `quantitative_summary`, `counter_evidence_or_notes`, `falsification_or_status`, `ring_span_and_hygiene`, `primary_source_citations` | `6` `P6.01–P6.06` `synthesis_findings` + `1` `mech-founder-concentration-governance-drift` (`>= 10` `src-p6*` IDs): **`42/42` (`100.0%`) `populated`** (zero bash-`$` corruption, zero `"Paper VIII"`, all `source_ids` local `.md`). |
| `ring3b_dossiers_and_monographs` | `66` | `5` | `330` | `330 / 0 / 0 / 0 / 0` | `file_present_and_size`, `compliance_banner`, `goldwater_pii_clean`, `portability_and_hygiene`, `index_linked` | `1` `content/people/README.md` + `6` monographs + `59` 1:1 `figures/<id>.md` (`>= 800B` figures / `>= 2,000B` `README.md` & monographs, Goldwater banner present, zero clinical/PII/`file:///`/`U+FFFD`/control/`Paper VIII`, `100%` linked from `content/people/README.md` + self-index): **`330/330` (`100.0%`) `populated`**. |
| **TOTAL** | **`670`** | — | **`3,940`** | **`3,567 / 344 / 0 / 29 / 0`** | — | **CI-Locked Target: `unfilled_gap === 0 / 3,940 (0.0%)`** |

---

## Validator Pass `4aw` Specification (`packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`)

| # | Guard Name | Scope & Exact Rule | Live Baseline | Negative Test in `pipeline.test.ts` |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Complete 7-Cohort, Topology, 100% Stance-Shift & Master Index Lock** | *(Gated on full Ring 3B tables so minimal fixtures stay green)* `key_figures >= 59` (`7/7` cohorts), `figure_relationships >= 117` (`8/8` types, `3/3` polarities, `>= 57` connected figures), `figure_stance_shifts >= 81` covering `59/59` (`100%`) canonical figures (`0` zero-shift figures), and `content/people/README.md` present (`>= 2,000B`, Goldwater/PII/`file:///` clean, links every `./figures/<id>.md`) | `0` hits | Remove a figure's sole stance-shift row (or drop its link from `README.md`) → expect Pass `4aw` coverage/index error |
| 2 | **Ring 3B Milestones & Paper X `P6.01–P6.06` Hygiene Lock** | Require `>= 14` Ring 3B milestones, `>= 6` `synthesis_findings` covering every `P6.01–P6.06` with `source_ids.length >= 1`, non-empty `counter_evidence_and_limits` & `falsification_trigger`, zero bash-`$` corruption `/(?:^|[\s(])[+-]?\.\d+[BMKT]\b/`, and zero `"Paper VIII"` | `0` hits (`14`, `6/6`) | Inject `-.24B` bash-`$` string or `"Paper VIII"` into a `P6.05` finding → expect Pass `4aw` hygiene error |
| 3 | **Cross-Ring Mechanism Ring 3B Coupling Lock** | `mech-founder-concentration-governance-drift` requires `>= 10` `src-p6*` `source_ids` and non-empty `counter_mechanism_notes` | `0` hits (`10` `src-p6*`) | Drop `src-p6*` IDs below `10` on `mech-founder-concentration-governance-drift` → expect Pass `4aw` mechanism coupling error |
| 4 | **Honest-Null Boundary Guard (`key_figures`)** | Permit `birth_year === null` strictly for `{bernt-bornich, beth-barnes, doug-ostrover, ian-hogarth, karol-hausman, sergey-levine}` and `affiliated_org_ids.length === 0` strictly for `{peter-wennink, ren-zhengfei}` | `0` hits (`6`, `2`) | Set `birth_year: null` on `sam-altman` and `affiliated_org_ids: []` on `jensen-huang` → expect both Pass `4aw` honest-null errors |
| 5 | **Phase 6 Universal Zero-Synthetic-JSON-SHA & `src-p6w1-*` Provenance Guard** | Reject synthetic JSON metadata SHA, bare-root URLs, duplicate `canonical_url`, and `'metadata_only'` regression across ALL `src-p6*` (closing Wave 1 `src-p6w1-*` gap) and all Ring 3B-referenced sources (keeping `local_path === null` valid for Phases 7–11 & `pipeline.test.ts:395`) | `0` hits | Inject synthetic JSON metadata SHA + `'metadata_only'` on a `src-p6w1-*` row → expect both Pass `4aw` provenance errors |

Also upgrade existing `R8 D1 + P5 W4` test at `packages/cli/test/pipeline.test.ts:6440` from `p3 ∪ p4 ∪ p5` (`>= 915`) to **`p3 ∪ p4 ∪ p5 ∪ p6` (`>= 1,206`)**.

---

## FAIR `0.6.0-phase6` & Doc/CLI/Schema Synchronization Checklist

| File Path | Stale Value Observed in Pre-Scan | Exact Wave 4 Update |
| :--- | :--- | :--- |
| `CITATION.cff` | `version: "0.5.0-phase5"`, `date-released: "2026-12-28"` | `version: "0.6.0-phase6"`, `date-released: "2026-12-29"` |
| `packages/schema/src/manifest.ts` | `buildCroissantMetadata`: `version: '0.5.0-phase5'` (`L1125`) | `version: '0.6.0-phase6'` (rebuilds `dist/croissant.json`) |
| `packages/cli/src/index.ts` | `ai-research CLI (Phase 5)` (`L82`); no `inventory:phase6` command | `ai-research CLI (Phase 6)` + wire `inventory:phase6 [--json] [--write] [--html <path>]` |
| `package.json` | Missing `inventory:phase6` script | Add `"inventory:phase6": "bun packages/cli/src/index.ts inventory:phase6"` |
| `README.md` | `L5` Phase 5 certified (`66,972`, `50` populated, `1,996`, `50` adapters, `57 SQL / 58 JSON`, `50` Parquet, `0.5.0-phase5`, `4a–4ap`) | Update banner to Phases 0–6 Certified (`67,578` rows, `52/59` tables, `2,286/2,286` local `.md` [`274` + `2,012`, `460` OpenAlex], `5/5` zero-gap inventories incl. Phase 6 `0/3,940`, `50/50` zero-auth + `1` `.env` = `51` adapters, Pass `3e + 4a–4aw`, `60` SQL / `61` JSON views, `52` Parquet, Croissant `0.6.0-phase6`); add `phase6-coverage-inventory.md` to Nav Table & `inventory:phase6` + Ring 3B CLIs to Quickstart |
| `SPEC.md` | `L3` `1.6.0-spec` Phase 5 counts & `0.5.0-phase5`; `§4.4B` `L408` says `W1–W3` | Update `L3` to `1.6.1-spec` with Phases 2–6 certified counts, `0.6.0-phase6`, `Pass 3e / 4a–4aw`; update `§4.4B` `L408` to `W1–W4` w/ `inventory:phase6` & Pass `4aw` |
| `ROADMAP.md` | `L18` `Ready for Checkpoint 1 & Zero-Gap Convergence`, `L24` `78 / 132 | ... Checkpoint 1 & Convergence Next` | Update Dashboard to `Complete (Zero-Gap Convergence W1–W4 Complete)`, Total `78 / 132 | Phases 0–6 Complete · Phase 6 Red-Team Next`; append concise `Phase 6 Zero-Gap Convergence (W1–W4, 2026-12-29)` note beneath `P6.06` without altering any `- [x]` header |
| `AGENTS.md` | `L81` `105` / `56/59`, `L82` `68` / `46/59`, missing `inventory:phase6`, `L173` `114-Step` | Sync `L81` (`117` / `57/59` / `60` SQL / `61` JSON), `L82` (`81` / `59/59`), add `bun run inventory:phase6` after `L106`, fix `L173` (`132-Step`), append Phase 6 Convergence `W1–W4` note in §7 |
| `ATTRIBUTION.md` | No `phase6-cards` consolidation table after `L370` | Append `### Phase 6 Provenance Consolidation (phase6-cards — Zero-Gap Convergence W1–W4)` table documenting Adapter `#51`, `2,286/2,286` local `.md`, `2` Apache-2.0 READMEs, `36` SPDX fixes, `23/23` scholarly OpenAlex hits (`21` P6 + `2` shared VLA), and `5` honest WAF-403 `null` SHAs |
| `content/audits/README.md` | `L4, L8` list `4` inventories only | Update to `5` inventories and add `phase6-coverage-inventory.md` (`7` domains, `670` entities, `0 / 3,940` `unfilled_gap`), keeping Ring 4 isolated tables intact |
| `content/people/README.md` | Missing `phase6-coverage-inventory.md` / `inventory:phase6` links | Add `phase6-coverage-inventory.md` & `bun run inventory:phase6` links in §3 and §7 |
| `packages/pipeline/src/staging.ts` | Verified `all 59 registered canonical tables` at `L16` | No edits required |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — 5-State Phase 6 Epistemic Inventory & CI Zero-Gap Lock
- #### [NEW] `packages/cli/src/phase6-inventory.ts`
- #### [NEW] `packages/cli/test/phase6-inventory.test.ts`
- #### [NEW] `content/audits/phase6-coverage-inventory.md` *(generated via `bun run inventory:phase6 --write`; `dist/views/phase6-coverage-inventory.{csv,json,html}` stay gitignored)*

### Component 2 — Consolidated Validator Pass `4aw` & Negative Tests
- #### [MODIFY] `packages/cli/src/validator.ts`
- #### [MODIFY] `packages/cli/test/pipeline.test.ts` (Pass `4aw` negative tests + extend `R8 D1 + P5 W4` test at `L6440` to `p3 ∪ p4 ∪ p5 ∪ p6`, `>= 1,206`)

### Component 3 — CLI / Package / FAIR `0.6.0-phase6` & Repo-Wide Doc Sync
- #### [MODIFY] `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/people/README.md`

---

## Verification Plan (Tick 2 Stages 3 & 6)
1. **Generate & Inspect Phase 6 Inventory**: `bun run build:db && bun run inventory:phase6 --write` → verify `unfilled_gap === 0 / 3,940` across all `7` domains (`670` entities, exact `3,567 / 344 / 0 / 29 / 0`), inspect all `6` `unreported` reason buckets, and confirm `content/audits/phase6-coverage-inventory.md` + `dist/views/phase6-coverage-inventory.{csv,json,html}` exist cleanly.
2. **Verify All `5/5` Epistemic Inventory Zero-Gap Locks**:
   - `bun run inventory:models --json` → `0 / 17,985`
   - `bun run inventory:ring1b --json` → `0 / 1,312`
   - `bun run inventory:phase4 --json` → `0 / 7,856`
   - `bun run inventory:phase5 --json` → `0 / 2,846`
   - `bun run inventory:phase6 --json` → `0 / 3,940`
3. **Targeted Unit & Negative Tests**: `bun test packages/cli/test/phase6-inventory.test.ts packages/cli/test/phase5-inventory.test.ts packages/cli/test/pipeline.test.ts` → all pass.
4. **`5`-Adapter Offline Replay Check**: `bun run sync phase6-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync model-cards --offline --dry-run` → `0` data diffs & `0` staged file drift.
5. **Repo-Wide `V06`/`V07`/`V08`/`V10`/`V12` Sweeps**: Verify `0` orphan/missing source `.md`, `0` broken relative links, `0` `U+FFFD`/control chars, `0` unlinked or `<200B` digests, `0` remaining `0.5.0-phase5` strings outside `runs/` and historical notes, `dist/croissant.json` reports `"version": "0.6.0-phase6"`, and confirm zero changes under `data/`.
6. **Clean Staging, Full CI, Commit & Advance to `REDTEAM`**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-6): convergence wave 4 — 5-State Epistemic Inventory (0 unfilled_gap Lock), HTML Explorer, Validator Pass 4aw & Doc/FAIR Version Sync" --branch auto/phases-4-8 --mode implement --unit phase_6_convergence_w4 --json`.
   - Advance `state` via `bun run runner:set-state` to `stage: "REDTEAM"`, `redteam_round: 1`, `consecutive_zero_rounds: 0`, plus `append_history` (`action: "convergence_w4"`, `step_or_round: "W4"`, `status: "ok"`).
