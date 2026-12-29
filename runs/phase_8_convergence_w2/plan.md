# Implementation Plan — Phase 8 Convergence Wave 2 (`phase_8_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 8 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase8-cards.ts` (mirroring `ring1b-cards.ts`, `phase4-cards.ts`, `phase5-cards.ts`, `phase6-cards.ts`, and `phase7-cards.ts` rigor) to achieve **`2,613 / 2,613` (`100.0%`) global local `.md` source coverage**, **`0 / 2,613` Grade-D bare-root URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic SHAs**, **`0` `R3 D1` / `R4 D2 / R5 D1` license violations**, **`1` live verbatim `CC0-1.0` native Markdown open-card** (`277 → 278`), **`218` grounded metadata-only digests** (`2,117 → 2,335`), root-cause **`MIT → CC0-1.0`** license correction on `src-p802-deepseek-open-infra-2025`, **`206 / 206` (`100.0%`) OpenAlex CC0 citations preserved**, strengthened Validator Passes **`4be`–`4bj`**, `ADAPTER_REGISTRY` expansion **`62 → 63`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`13` adapters**.

Scope summary:
1. Mirror **`1` live `HTTP 200`-verified permissive native Markdown document** (`src-p802-deepseek-open-infra-2025`, `7,453 B`) verbatim under `content/sources/open-cards/p802-deepseek-open-infra-2025.md` (`277 → 278`, Pass `4a` exact disk SHA-256 parity `3b145f129d4a00947eadf64f4157770ab557996a243db28185f54ff8b58b0205`).
2. Fix the live-verified upstream license discrepancy (`MIT → CC0-1.0` per verbatim `https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/LICENSE`) at true root cause in **BOTH** `packages/pipeline/src/adapters/cognition-bandwidth.ts:409` and `PHASE8_LICENSE_OVERRIDES` in `phase8-cards.ts` (preserving `0`-diff offline replay for `cognition-bandwidth`; Wave 3 updates `content/cognition/human-ai-bandwidth-benchmarks.md:129`).
3. Generate **`218` grounded, metadata-only analytical digests** under `content/sources/digests/` (`2,117 → 2,335`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `7` Ring 3C / Phase 8 referencing tables with verified column names; **`278 + 2,335 = 2,613 = 100.0%`**, zero literal `'Paper VIII'` substrings to satisfy `pipeline.test.ts:7971`).
4. Preserve all **`218` `.cache/raw/`-verified SHAs** untouched (`1` open-card pins to exact raw `.md` disk SHA-256) and keep **`src-p806-mc-4966-neuralink-fda`** honestly `content_sha256: null` (WAF-403/429 on `www.metaculus.com`; never bypass WAF or synthesize hashes).
5. Protect all **`206 / 206` (`100.0%`) already-populated OpenAlex CC0 paper citations & velocities** untouched (`0` redundant live fetches; `13` non-paper rows remain honestly `null`; keep defensive `citationCount === null` lookup branch for future additions).
6. Strengthen ALL `6` Phase 8 Validator Passes **`4be`–`4bj`** (`packages/cli/src/validator.ts`) and `packages/cli/test/pipeline.test.ts` to permanently reject `'metadata_only'` regression, missing `local_path`, and non-permissive snapshots; register `phase8CardsAdapter` (`62 → 63`); verify `0`-diff / `0`-staged-file-drift offline replay across **`13` adapters**.

---

## Locked Decisions From `grill.md`
- **`P8-W2-Q1` (Target Scope)**: Close strictly the **`219` Phase 8-owned `null`-local sources** (`2,613 / 2,613 = 100.0%` global local `.md`), strictly preserving all `2,394` pre-existing Phase 2–7 local `.md` artifacts byte-for-byte. Export both `computePhase8SourceIds(rootDir)` (`219` canonical Phase 8 sources for Wave 4's `phase8-inventory.ts`) and `computePhase8CardsTargetIds(rootDir)` (`219` idempotent adapter targets, strictly disjoint from Phases 3–7).
- **`P8-W2-Q2` (Open-Card Boundary, `CC0-1.0` Fix & Zero `"Paper VIII"`)**: Mirror strictly `src-p802-deepseek-open-infra-2025` verbatim under `content/sources/open-cards/p802-deepseek-open-infra-2025.md` (`277 → 278`, Pass `4a` exact disk SHA-256 parity); fix `MIT → CC0-1.0` at root cause in BOTH `cognition-bandwidth.ts:409` AND `PHASE8_LICENSE_OVERRIDES` in `phase8-cards.ts`; keep all `218` non-Markdown payloads (`206` OpenAlex JSON, `4` ClinicalTrials.gov API v2 JSON, `2` MLCommons `.json`/`.conf`, `6` Metaculus `All-Rights-Reserved` SSR pages) as `218` grounded metadata-only digests (`2,117 → 2,335`, tagged ``generated deterministically by `phase8-cards` ``, using `'Ring 3C'` and `'### Paper X Synthesis Findings'`, ZERO literal `'Paper VIII'` substrings).
- **`P8-W2-Q3` (SHA-256 Honesty & `206/206` OpenAlex Citations)**: Preserve all `218` `.cache/raw/`-verified SHAs untouched (`1` open-card pins to exact raw `.md` disk SHA-256), keep `src-p806-mc-4966-neuralink-fda` honestly `content_sha256: null`, protect all `206 / 206` pre-populated OpenAlex citations/velocities untouched (`0` redundant fetches), and keep a defensive `citationCount === null` OpenAlex lookup branch strictly for future-proofing.
- **`P8-W2-Q4` (Validator Passes `4be`–`4bj` Hardening & Tests)**: Add `storage_mode` + non-null `local_path` locks to Passes `4be` (`:11540–11608`) & `4bf` (`:11899–11968`) and strengthen Passes `4bg` (`:12176–12190`), `4bh` (`:12651–12665`), `4bi` (`:12952–12966`), and `4bj` (`:13462–13476`) to require `(mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx)))` AND `typeof row.local_path === 'string' && row.local_path.trim().length > 0` — permanently rejecting `'metadata_only'` regression, missing `local_path`, and non-permissive snapshots. Enroll `'packages/pipeline/src/adapters/phase8-cards.ts'` in `pipeline.test.ts:7936–7957`, add explicit `4be`/`4bj` negative regression assertions, and tighten the `src-p8w1-*` test (`:11463–11508`).
- **`P8-W2-Q5` (Registration, `7`-Table Index, Dual Preservation Tests & `13`-Adapter Replay)**: Register `phase8CardsAdapter` (`id: 'phase8-cards'`, `providerId: 'phase8-cards'`, `ring: '3C'`, `paperId: 'paper_8'`) in `ADAPTER_REGISTRY` (`62 → 63`), add `'phase8-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, list `phase8-cards` in `preserveCanonicalSourceEnrichments()`'s JSDoc, index all `7` Ring 3C referencing tables with verified column names, leave `blockers.yaml`, `mechanisms.yaml`, and `content/cognition/*.md` strictly untouched until Wave 3, test BOTH `preserveCanonicalSourceEnrichments()` branches (`metadata_only → full_markdown_snapshot` AND `structured_digest_only + local_path: null → structured_digest_only + digests/...` at `staging.ts:313–324`), and verify `0`-diff / `0`-drift offline replay across `13` adapters plus all `6` certified inventories.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Neurobiological Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`, `R3 D2b`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); `0` `R3 D1` & `0` `R4 D2 / R5 D1` cached HTML license violations; zero copied copyrighted prose; **zero literal `'Paper VIII'` strings in any emitter or digest (`pipeline.test.ts:7971`)**; zero pop-neuroscience myths (`left-brain/right-brain`, `triune brain`, `reptilian brain`, `10% of the brain`, `phrenology`); zero synthetic/repeated-char SHAs; **zero WAF-403/429/CAPTCHA/Cloudflare/paywall bypass** (`src-p806-mc-4966-neuralink-fda` remains `content_sha256: null`); `dup_urls === 4` exact unchanged.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 59` · `70` SQL views / `71` JSON exports · `ADAPTER_REGISTRY.length`: `62 → 63`
  - `totalRecords === 82,517` (`57/59` populated tables; only Ring 3D `neuromodulatory_loops` and `niche_construction_equilibria` empty)
  - `sources === 2,613` (row count unchanged; `null_lp`: `219 → 0`; `open-cards`: `277 → 278`; `digests`: `2,117 → 2,335`)
  - `prisma_logs`: `167 → 168` (`+1` from `bun run merge <run-id> --apply`)
  - `computePhase3SourceIds() === 116` · `computePhase4SourceIds() === 652` · `computePhase5SourceIds() === 181` · `computePhase6SourceIds() === 326` · `computePhase7SourceIds() === 109` · `computePhase8SourceIds() === 219` (`targets === 219`)
  - `brain_subsystems === 12` · `human_ai_bandwidth === 59` · `forecasts === 115` (`27` `cognitive_bandwidth_and_bci`) · `milestones === 115` (`16` `src-p8*`) · `synthesis_findings === 94` (`6` `P8.*`) · `blockers === 13` · `cross_ring_mechanisms === 8` · `orgs === 350`
  - Certified inventories untouched: `inventory:models` `0 / 17,985` · `inventory:ring1b` `0 / 1,312` · `inventory:phase4` `0 / 7,856` · `inventory:phase5` `0 / 2,846` · `inventory:phase6` `0 / 3,940` · `inventory:phase7` `0 / 1,886`
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_8_convergence_w3`)**: Author `content/cognition/README.md` master index + dedicated 1:1 subsystem dossiers/catalog covering all `12` biological neural subsystems; re-run `analyze:cognition` & `score-forecasts`; resync all `6` Ring 3C monographs to Wave 1–2 counts & provenance (including updating `content/cognition/human-ai-bandwidth-benchmarks.md:129` from `MIT` → `CC0-1.0`); upgrade `mech-evolutionary-recency-inverse-moravec-prosthetic` in `data/synthesis/mechanisms.yaml`; couple `src-p8*` into `data/registries/blockers.yaml`; add Phase 8 Empirical Calibration Note to `SPEC.md` §4.4C & §9.5.
  - **Wave 4 (`phase_8_convergence_w4`)**: Build `packages/cli/src/phase8-inventory.ts` (`bun run inventory:phase8` reusing `computePhase8SourceIds()` = `219`, outputting `.md`/`.csv`/`.json`/standalone `.html`), `packages/cli/test/phase8-inventory.test.ts` locking **`unfilled_gap === 0`**, final consolidated Phase 8 Validator Pass **`4bk`** (+ negative tests in `pipeline.test.ts`), and FAIR **`0.8.0-phase8`** + full doc sync (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `manifest.ts`, `index.ts`, `staging.ts`).

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 8 Source Partition (`sources.jsonl`: `2,613` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `2,613` | `2,394` local / `219` `null` | `0` missing files, `0` orphans, `0` `<200B` digests, `0` `Total Linked Rows: 0` digests, `0` bare-root URLs, `dup_urls === 4`, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `277` | `277` verbatim `.md` | **`277 → 278`** after Wave 2 (`+1` Table C DeepSeek Day 6 `.md`) |
| Existing `content/sources/digests/` | `2,117` | `2,117` digest `.md` | **`2,117 → 2,335`** after Wave 2 (`+218` digests; **`278 + 2,335 = 2,613 = 100.0%`**) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner) |
| Phase 5 (`computePhase5SourceIds()`) | `181` | `181` local (`0` `null`) | Strictly untouched (`phase5-cards` owner) |
| Phase 6 (`computePhase6SourceIds()`) | `326` | `326` local (`0` `null`) | Strictly untouched (`phase6-cards` owner) |
| Phase 7 (`computePhase7SourceIds()`) | `109` | `109` local (`0` `null`) | Strictly untouched (`phase7-cards` owner) |
| **`null`-local: Phase 8-owned targets** | `219` | `null` → target | `213` `metadata_only` + `6` `structured_digest_only`; `218/218` non-null SHAs matched `.cache/raw/`; `1` honest Metaculus WAF `null` SHA; `0` overlap w/ P3–P7; `0` shared sources |
| **Phase 8 canonical universe (`computePhase8SourceIds()`)** | `219` | `0` already local + `219` `null` | Exact scope reused by Wave 4 `phase8-inventory.ts` |

### Table B — Prefix, Adapter, Domain, Kind, License & Hygiene Breakdown of All `219` Phase 8 Targets
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`219`)** | `src-p804`: `48` · `src-p803`: `40` · `src-p801`: `36` · `src-p805`: `32` · `src-p806`: `31` · `src-p802`: `30` · `src-p8w1`: `2` |
| **By Owning Adapter (`219`)** | `cognition-subsystems`: `36` (`src-p801`) · `cognition-bandwidth`: `32` (`src-p802` + `src-p8w1`) · `cognition-genomic-recycling`: `40` (`src-p803`) · `cognition-prosthetics`: `48` (`src-p804`) · `cognition-moravec-theory`: `32` (`src-p805`) · `cognition-forecasts`: `31` (`src-p806`) |
| **By Hostname (`219`)** | `api.openalex.org`: `206` · `www.metaculus.com`: `6` · `clinicaltrials.gov`: `4` · `raw.githubusercontent.com`: `3` |
| **By `source_kind` (`219`)** | `paper`: `206` · `dataset`: `12` · `lab_blog`: `1` |
| **By `storage_mode` (`219` Pre-W2)** | `metadata_only`: `213` · `structured_digest_only`: `6` (Metaculus `All-Rights-Reserved` rows, `local_path: null`) → Post-W2: **`full_markdown_snapshot`: `1`** + **`structured_digest_only`: `218`** (`local_path !== null` on `219/219`) |
| **Licenses (`1` Root-Cause Fix)** | Pre-W2: `CC0-1.0`: `210` · `Apache-2.0`: `2` (MLCommons `LICENSE.md` verified `HTTP 200` Apache 2.0) · `MIT`: `1` (`src-p802-deepseek-open-infra-2025`, **live `LICENSE` verified `HTTP 200` `CC0 1.0 Universal`** → corrected to **`CC0-1.0`**!) · `All-Rights-Reserved`: `6` (`www.metaculus.com`) → Post-W2: **`CC0-1.0`: `211` · `Apache-2.0`: `2` · `All-Rights-Reserved`: `6`** |
| **URL, SHA & Hygiene** | `0` bare-root URLs · `dup_urls === 4` exact · `0` slug collisions · `0` unreferenced (`219/219` referenced) · `0` `'Paper VIII'` in titles/authors/rows · `218/218` non-null SHAs verified in `.cache/raw/` (`4,008` unique non-meta files; `0` missing, `0` synthetic, `0` repeated-char) · `1` honest Metaculus WAF `null` SHA (`src-p806-mc-4966-neuralink-fda`) · `0` `R3 D1` / `R4 D2 / R5 D1` violations |

### Table C — Verbatim Open-Card Mirror (`1` Row, Pass `4a`) & Digest-Only Exclusions (`218` Rows)
| `source_id` / Group | Count | License SPDX | Action | Verified URL / Reason | Bytes | Target Local Path |
| :--- | ---: | :--- | :--- | :--- | ---: | :--- |
| `src-p802-deepseek-open-infra-2025` | `1` | `CC0-1.0` *(fixed from `MIT`)* | **Open-Card** | `https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md` (`HTTP 200`, SHA `3b145f129d4a00947eadf64f4157770ab557996a243db28185f54ff8b58b0205` matches `.cache/raw/`, `LICENSE` verified `CC0 1.0 Universal`, no YAML frontmatter, zero `'Paper VIII'`) | `7,453` | `content/sources/open-cards/p802-deepseek-open-infra-2025.md` |
| `api.openalex.org/works/W*` JSONs | `206` | `CC0-1.0` | **Digest Only** | Structured API JSON payloads (keeps `.cache/raw/` SHA-256 and `206/206` OpenAlex citations) | — | `content/sources/digests/*.md` |
| `clinicaltrials.gov/api/v2/studies/NCT*` JSONs | `4` | `CC0-1.0` | **Digest Only** | Structured ClinicalTrials.gov v2 JSON payloads (`NCT06429735`, `NCT05035823`, `NCT06094205`, `NCT07357428`) | — | `content/sources/digests/*.md` |
| MLCommons GitHub `.json`/`.conf` | `2` | `Apache-2.0` | **Digest Only** | Non-Markdown data/config payloads (`src-p802-mlperf-v60-results`, `src-p802-mlperf-loadgen-conf`; `LICENSE.md` verified Apache 2.0) | — | `content/sources/digests/*.md` |
| `www.metaculus.com` SSR pages | `6` | `All-Rights-Reserved` | **Digest Only** | Proprietary forecast pages (`5` cached HTML SHA + `1` honest WAF `null` SHA on `src-p806-mc-4966-neuralink-fda`) | — | `content/sources/digests/*.md` |

### Table D — OpenAlex CC0 Scholarly Citation Status (`206 / 206` Papers Populated, `13` Non-Papers Honestly `null`)
| Prefix | Papers | `citation_count` Populated | `citation_velocity_per_yr` Populated | Non-Paper Rows (`null`) | Wave 2 Action |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `src-p801` | `36` | `36` | `36` | `0` | Protect untouched |
| `src-p802` | `27` | `27` | `27` | `3` | Protect untouched (`2` MLCommons + `1` DeepSeek lab blog = `null`) |
| `src-p803` | `40` | `40` | `40` | `0` | Protect untouched |
| `src-p804` | `48` | `48` | `48` | `0` | Protect untouched |
| `src-p805` | `32` | `32` | `32` | `0` | Protect untouched |
| `src-p806` | `21` | `21` | `21` | `10` | Protect untouched (`4` ClinicalTrials.gov + `6` Metaculus = `null`) |
| `src-p8w1` | `2` | `2` | `2` | `0` | Protect untouched |
| **Total** | **`206`** | **`206` (`100.0%`)** | **`206` (`100.0%`)** | **`13`** | **`0` redundant live fetches; defensive `null`-cite lookup kept** |

### Table E — All `7` Canonical Referencing Tables Indexed by `phase8-cards.ts`
| Table | Rows (Total / Phase 8 Scope) | Distinct Phase 8 Sources | Total Row Refs | Scope Filter & Verified Display Keys |
| :--- | ---: | ---: | ---: | :--- |
| `brain_subsystems` | `12` / `12` | `36` | `50` | All rows (`id`, `name`, `modality_domain`, `evolutionary_origin_bucket`, `moravec_advantage_polarity`) |
| `human_ai_bandwidth` | `59` / `59` | `85` | `118` | All rows (`obs_id`, `task_or_channel_name`, `channel_category`, `human_metric_value`, `human_metric_unit`, `ai_metric_value`, `silicon_to_human_ratio`) |
| `forecasts` | `115` / `27` | `23` | `27` | `forecast_domain === 'cognitive_bandwidth_and_bci'` (`forecast_id`, `forecaster_type`, `horizon_bucket`, `probability_0_to_1`, `outcome_resolved`, `question_text`) |
| `milestones` | `115` / `16` | `16` | `16` | `source_id` starts with `'src-p8'` (`date`, `event_id`, `title`) |
| `synthesis_findings` | `94` / `6` | `217` | `217` | `step_id` starts with `'P8.'` (`finding_id`, `step_id`, `evidence_tier`, `title`) |
| `blockers` | `13` / `0` | `0` | `0` | All rows (`id`, `ring`, `name`; `0` until Wave 3 coupling) |
| `cross_ring_mechanisms` | `8` / `0` | `0` | `0` | All rows (`id`, `empirical_status`, `name`; `0` until Wave 3 coupling) |
| **Union** | — | **`219`** | — | **`100.0%` linked (`0` unreferenced, `0` `Total Linked Rows: 0` digests)** |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase8-cards` Adapter & Unit Tests (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase8-cards.ts`
- Reuse existing helpers with zero duplication: import `computePhase3SourceIds`, `computeVelocityFromOpenAlex` from `./ring1b-cards.ts`, `computePhase4SourceIds`, `extractScholarlyLookupKey` from `./phase4-cards.ts`, `computePhase5SourceIds` from `./phase5-cards.ts`, `computePhase6SourceIds` from `./phase6-cards.ts`, and `computePhase7SourceIds` from `./phase7-cards.ts`.
- Exports:
  - `PHASE8_CARDS_USER_AGENT`
  - `PHASE8_VERBATIM_OPEN_CARD_URLS` (exact `1` Table C entry: `'src-p802-deepseek-open-infra-2025'` → raw GitHub Day 6 `.md` URL)
  - `PHASE8_LICENSE_OVERRIDES` (exact `1` upstream-verified entry: `'src-p802-deepseek-open-infra-2025': 'CC0-1.0'`)
  - `computePhase8SourceIds(rootDir)` — unions source refs across `brain_subsystems`, `human_ai_bandwidth`, `forecasts` (`forecast_domain === 'cognitive_bandwidth_and_bci'`), `milestones` (`src-p8*`), and `synthesis_findings` (`step_id` starting `'P8.'`) → **`219` sources**
  - `computePhase8CardsTargetIds(rootDir)` — deterministic `219`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3..7SourceIds()`; includes `PHASE8_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase8Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase8-cards` ``
  - `renderPhase8DigestMarkdown()` — original factual neutral metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase8-cards` `` & zero copied copyrighted prose notice, uses `'Ring 3C'` & `'### Paper X Synthesis Findings'`, **zero literal `'Paper VIII'` substrings**, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `7` Table E tables using verified column names with zero `undefined` / `[object Object]` tokens, honest `null` SHA note for Metaculus `#4966`)
  - `createPhase8CardsAdapter()` and `phase8CardsAdapter` (`id: 'phase8-cards'`, `providerId: 'phase8-cards'`, `ring: '3C'`, `paperId: 'paper_8'`)
- Deterministic runtime logic:
  - Step 1: Apply `PHASE8_LICENSE_OVERRIDES` (`src-p802-deepseek-open-infra-2025` → `'CC0-1.0'`); leave all other `218` `license_spdx` values unchanged.
  - Step 2: Defensive OpenAlex CC0 lookup strictly when `src.source_kind === 'paper' && citationCount === null` (reusing `extractScholarlyLookupKey()` + `computeVelocityFromOpenAlex()`; `0` live OpenAlex calls triggered on the current `206/206`-populated corpus).
  - Step 3: Fetch verbatim open-card strictly for `PHASE8_VERBATIM_OPEN_CARD_URLS` where `isPermissiveSnapshotLicense(licenseSpdx)` (`content/sources/open-cards/p802-deepseek-open-infra-2025.md`); push to `stagedFiles` only when `diskSha !== snapSha` (`0` staged file drift on offline replay); set `storage_mode: 'full_markdown_snapshot'`, `local_path: relPath`, and `content_sha256: snapSha`.
  - Step 4: For all remaining `218` targets, preserve verified `.cache/raw/` `content_sha256` and honest Metaculus `#4966` `null` SHA untouched, set `storage_mode: 'structured_digest_only'` and `local_path: relPath`, render digest via `renderPhase8DigestMarkdown()`, and push to `stagedFiles` only when `diskSha !== nextSha`.

#### [NEW] `packages/pipeline/test/phase8-cards.test.ts`
- Assert `PHASE8_VERBATIM_OPEN_CARD_URLS` contains solely `'src-p802-deepseek-open-infra-2025'` pointing to a raw HTTPS `.md` URL with permissive `CC0-1.0` in `PHASE8_LICENSE_OVERRIDES`.
- Assert `computePhase8SourceIds(REPO_ROOT).size === 219` and `computePhase8CardsTargetIds(REPO_ROOT).size === 219`, strictly disjoint from `computePhase3..7SourceIds()` (`116 / 652 / 181 / 326 / 109`).
- Test **BOTH** `preserveCanonicalSourceEnrichments()` paths relevant to Phase 8:
  1. `metadata_only` + `local_path: null` → `full_markdown_snapshot` + `open-cards/p802-deepseek-open-infra-2025.md` + snapshot SHA + `CC0-1.0` (and OpenAlex citation preservation on paper rows).
  2. `structured_digest_only` + `local_path: null` → `structured_digest_only` + `digests/p806-mc-*.md` + honest `null` SHA preserved for `src-p806-mc-4966-neuralink-fda` (`staging.ts:313–324`).
- Test `renderPhase8DigestMarkdown()` across all `7` Table E tables: `>= 200B`, ownership marker, zero copied copyrighted prose notice, zero `'Paper VIII'`, exact `Total Linked Rows`, zero `undefined`/`[object Object]` tokens, and honest `null` SHA rendering for `src-p806-mc-4966-neuralink-fda`.

### Component 2 — Root-Cause License Fix, Pipeline Registry, Rate Limiter & JSDoc (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/adapters/cognition-bandwidth.ts`
- Line `409`: update `license_spdx: 'MIT'` → `license_spdx: 'CC0-1.0'` for `src-p802-deepseek-open-infra-2025` (matching verbatim `https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/LICENSE` `CC0 1.0 Universal`), preserving `0`-diff offline replay.
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase8CardsAdapter` from `./adapters/phase8-cards.ts`, register in `ADAPTER_REGISTRY` (`62 → 63`), add `export * from './adapters/phase8-cards.ts'`, and add `'phase8-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase8-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
#### [MODIFY] `packages/pipeline/src/staging.ts`
- Update the JSDoc comment on `preserveCanonicalSourceEnrichments()` (`:277–281`) to list `phase8-cards`.

### Component 3 — Validator Passes `4be`–`4bj` Hardening & Test Updates (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Enforce the strengthened post-Wave-2 invariant across **ALL `6` Phase 8 Passes**:
  - **Add** to `Pass 4be` (`:11540–11608`) and `Pass 4bf` (`:11899–11968`).
  - **Tighten** in `Pass 4bg` (`:12176–12190`), `Pass 4bh` (`:12651–12665`), `Pass 4bi` (`:12952–12966`), and `Pass 4bj` (`:13462–13476`).
  - Exact rule: `(mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))) && typeof row.local_path === 'string' && row.local_path.trim().length > 0` — permanently rejecting `'metadata_only'` regression, missing `local_path`, and non-permissive `full_markdown_snapshot`.
#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Line `7936–7957`: add `'packages/pipeline/src/adapters/phase8-cards.ts'` to `activeFiles` (stale `"Paper VIII"` guard).
- Add explicit negative regression assertions confirming `Pass 4be` and `Pass 4bj` reject `'metadata_only'` regression, missing `local_path`, and non-permissive `full_markdown_snapshot` (keeping all existing `4be`–`4bj` negative tests green).
- Lines `11463–11508`: tighten the `src-p8w1-*` provenance hygiene test to assert `['structured_digest_only', 'full_markdown_snapshot'].includes(String(r.storage_mode))` and `typeof r.local_path === 'string' && r.local_path.length > 0`.

### Component 4 — Live Sync Execution & Canonical Merge (`data/`, `content/`)
- Run `bun run sync phase8-cards` (fetches `1` permissive GitHub raw Markdown doc `src-p802-deepseek-open-infra-2025` into `.cache/raw/`; `0` redundant OpenAlex calls).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `1` open-card, `218` digests, `CC0-1.0` license correction on DeepSeek Day 6).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`2,613` rows), writes `1` open-card (`277 → 278`), writes `218` digests (`2,117 → 2,335`), appends `1` PRISMA log (`167 → 168`).
- Rebuild SQLite via `bun run build:db`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`2613 | 0 | 278 | 2335`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root URL scan across all `2,613` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; `dup_urls === 4` exact; Pass `4a` disk SHA-256 parity across all **`278`** open-cards → **`100%`**; confirm `src-p806-mc-4966-neuralink-fda` remains honestly `content_sha256: null`; confirm `src-p802-deepseek-open-infra-2025` is `license_spdx: 'CC0-1.0'` + `full_markdown_snapshot` + SHA `3b145f129d4a00947eadf64f4157770ab557996a243db28185f54ff8b58b0205`.
   - `V10`: Scan all **`2,335`** digests for `byteLength < 200`, `/- \*\*Total Linked Rows\*\*:\s*\`0\`/`, or literal `'Paper VIII'` → **`0`**.
   - Confirm **`206 / 206` (`100.0%`)** Phase 8 papers carry populated `citation_count` + `citation_velocity_per_yr` (`13` non-papers honestly `null`).
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `13` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase8-cards`, `cognition-subsystems`, `cognition-bandwidth`, `cognition-genomic-recycling`, `cognition-prosthetics`, `cognition-moravec-theory`, `cognition-forecasts`, `phase7-cards`, `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, `epoch-models`.
3. **Unit Tests & All `6` Certified Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase8-cards.test.ts packages/pipeline/test/phase7-cards.test.ts packages/pipeline/test/cognition-bandwidth.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`**.
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`**.
   - `bun run inventory:phase5 --json` → **`unfilled_gap === 0 / 2,846`**.
   - `bun run inventory:phase6 --json` → **`unfilled_gap === 0 / 3,940`**.
   - `bun run inventory:phase7 --json` → **`unfilled_gap === 0 / 1,886`**.
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-8): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_8_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
