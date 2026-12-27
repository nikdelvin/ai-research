# Implementation Plan — Phase 5 Convergence Wave 2 (`phase_5_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 5 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase5-cards.ts` (mirroring `ring1b-cards.ts` and `phase4-cards.ts` rigor) to achieve **`1,996 / 1,996` (`100.0%`) global local `.md` source coverage**, **`0 / 1,996` Grade-D bare-root/hub URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic/null SHAs**, OpenAlex CC0 citation lookups across all **`19` `src-vla-arxiv-*` papers**, Wave 1 deferred `blockers.yaml` linkage (`+18` Phase 5 `source_id`s), `ADAPTER_REGISTRY` expansion **`49 → 50`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`12` adapters**.

Scope summary:
1. Mirror **`4` live `HTTP 200`-verified permissive Apache-2.0 raw Markdown READMEs** verbatim under `content/sources/open-cards/` (`268 → 272`, Pass `4a` exact disk SHA-256 parity).
2. Generate **`164` grounded, metadata-only analytical digests** under `content/sources/digests/` (`1,560 → 1,724`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `13` Phase 5 referencing tables with dedicated Ring 2B formatters; `272 + 1,724 = 1,996 = 100.0%`).
3. Explicitly exclude HF-gated `HTTP 401` `src-vla-hf-unitree-unifolm-wma-0` (`"gated": "auto"`, never bypass), CSV payload `src-eloundou-gpts-2024`, and the `6` custom-license HF model cards from verbatim open-cards (all kept as `structured_digest_only` backed by verified `.cache/raw/` SHA-256s).
4. Query OpenAlex CC0 for all **`19` `src-vla-arxiv-*` papers** (`17` `P5.02` + `2` Wave 1 `sim_to_real_rl`: `2109.11978`, `2502.01143`), leaving the `24` already-populated OpenAlex papers and shared Phase 2 `src-paper-google-deepmind-rt-1` untouched.
5. Append **`18` verified Phase 5 `source_id`s** into `data/registries/blockers.yaml` (`blk/geopolitical-chokepoint-shock` `+6`, `blk/macro-demand-fiscal-shock` `+12`) **before** running `bun run sync phase5-cards`, then run `bun run build:db && bun run inventory:phase4 --write` to keep Domain K byte-synced at `0 / 7,856`.
6. Register `phase5CardsAdapter` in `ADAPTER_REGISTRY` (`49 → 50`), add `'phase5-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, add unit tests in `phase5-cards.test.ts`, and verify `0`-diff / `0`-staged-file-drift offline replay across **`12` adapters**.

---

## Locked Decisions From `grill.md`
- **`P5-W2-Q1` (Target Scope)**: Close strictly the **`168` Phase 5-owned `null`-local sources** (`1,996 / 1,996 = 100.0%` global local `.md`), strictly preserving all `1,828` pre-existing Phase 2–4 local `.md` artifacts (including the `13` shared sources and `src-paper-google-deepmind-rt-1`). Export both `computePhase5SourceIds(rootDir)` (`181` canonical Phase 5 sources for Wave 4's `phase5-inventory.ts`) and `computePhase5CardsTargetIds(rootDir)` (`168` idempotent adapter targets, strictly disjoint from Phase 3 and Phase 4).
- **`P5-W2-Q2` (Open-Cards vs. Digests Boundary)**: Mirror strictly `4` live `HTTP 200` Apache-2.0 raw Markdown READMEs verbatim under `content/sources/open-cards/` (`268 → 272`, Pass `4a` exact disk SHA-256 parity); exclude HF-gated `401` `src-vla-hf-unitree-unifolm-wma-0`, CSV `src-eloundou-gpts-2024`, and `6` custom-license HF cards; generate `164` original metadata-only digests under `content/sources/digests/` (`1,560 → 1,724`, zero copied copyrighted prose, explicitly tagged ``generated deterministically by `phase5-cards` ``).
- **`P5-W2-Q3` (SHA-256 Honesty & `19` OpenAlex Lookups)**: Keep all `164` non-open-card `.cache/raw/`-verified SHA-256s untouched (`0` null / `0` bare-root / `0` synthetic SHAs; `4` open-cards pin to exact raw README SHA-256); query OpenAlex CC0 for all `19` `src-vla-arxiv-*` papers (`extractScholarlyLookupKey` + `computeVelocityFromOpenAlex`), protecting `24` pre-populated OpenAlex papers and leaving genuinely unindexed works honestly `null`.
- **`P5-W2-Q4` (`blockers.yaml` `+18`, `13`-Table Indexing & Domain K Sync)**: Append `18` verified Phase 5 `source_id`s to `data/registries/blockers.yaml` (`blk/geopolitical-chokepoint-shock`: `28 → 34`; `blk/macro-demand-fiscal-shock`: `22 → 34`, YAML comments preserved, `blockers === 13`) **before** running `phase5-cards`; index all `13` referencing tables with dedicated Ring 2B formatters; run `bun run build:db && bun run inventory:phase4 --write` post-merge (`0 / 7,856` D1 lock preserved).
- **`P5-W2-Q5` (Registration & `12`-Adapter Replay Gate)**: Register `phase5CardsAdapter` (`ring: '2B'`, `paperId: 'paper_6'`) in `ADAPTER_REGISTRY` (`49 → 50`), add `'phase5-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, cover `embodied-vla` `preserveCanonicalSourceEnrichments()` cases in `phase5-cards.test.ts`, and verify `0`-diff / `0`-staged-file-drift offline replay across `12` adapters.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES` in `packages/schema/src/common.ts`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); zero copied copyrighted prose; zero synthetic/repeated-char SHAs; **zero HF-gate/CAPTCHA/Cloudflare/WAF/paywall bypass** (never authenticate/bypass `unitreerobotics/UnifoLM-WMA-0-Base`); YAML comment preservation in `data/registries/blockers.yaml`.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 55` · `57` SQL views / `58` JSON exports · `ADAPTER_REGISTRY.length`: `49 → 50`
  - `sources === 1,996` (row count unchanged; `local_path IS NULL`: `168 → 0`; `open-cards`: `268 → 272`; `digests`: `1,560 → 1,724`)
  - `computePhase3SourceIds() === 116` (`ring1b-cards` untouched) · `computePhase4SourceIds() === 652` (`phase4-cards` untouched) · `computePhase4CardsTargetIds() === 649`
  - `models + models_tier2 === 1,199` · `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,306` · `inventory:phase4` `unfilled_gap === 0 / 7,856` (`1,316` entities)
  - `blockers === 13` · `regimes === 5` · `cross_ring_mechanisms === 6` · `synthesis_findings === 76` · `orgs === 293`
  - `robot_platforms === 15` · `robotics_deployments === 107` · `embodied_models === 27` · `occupation_exposure === 64` · `milestones === 69` · `real_world_rcts === 71` · `claim_audits === 48` · `forecasts === 88` · `supply_chokepoints === 19` · `macro_labor_series === 18,915`
- **Prefix & Phase Isolation**: None of the `18` `blockers.yaml` additions enter `computePhase4SourceIds()` (`blk/geopolitical-chokepoint-shock` is `ring: "3"`; `blk/macro-demand-fiscal-shock` is `ring: "2-3"`), and `phase4-cards` excludes `P[5-8].*` findings and Ring 2B slices — zero drift on `phase4-cards`, `ring1b-cards`, and `model-cards`.
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_5_convergence_w3`)**: `content/robotics/README.md` index + dedicated individual dossiers for robot platforms & VLA families, syncing all `9` Phase 5 dossiers with Wave 1–2 updates (including OpenAlex citation counts & `blockers.yaml` links), re-running all `5` Ring 2B analytical CLIs (`analyze:robotics-scaling`, `analyze:robot-labor`, `analyze:robotics-tco`, `analyze:dual-front`, `score-forecasts`), and synchronizing `mechanisms.yaml` / `findings.jsonl`.
  - **Wave 4 (`phase_5_convergence_w4`)**: `packages/cli/src/phase5-inventory.ts` (reusing `computePhase5SourceIds()` = `181`!) + `phase5-inventory.test.ts` locking `unfilled_gap === 0` + permanent `validator.ts` Pass **`4ap`** (+ negative tests) + FAIR `0.5.0-phase5` & `ROADMAP.md` Dashboard sync.

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 5 Source Partition (`sources.jsonl`: `1,996` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `1,996` | `1,828` local / `168` `null` | `0` missing files, `0` orphans, `0` non-HTTPS, `0` bare-root/hub URLs, `0` synthetic SHAs, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `268` | `268` verbatim `.md` | `268 → 272` after Wave 2 (`+4` Apache-2.0 READMEs in Table C) |
| Existing `content/sources/digests/` | `1,560` | `1,560` digest `.md` | `0` `<200B`, `0` `Total Linked Rows: 0`; `1,560 → 1,724` after Wave 2 (`+164`) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner; `649` target IDs) |
| **`null`-local: Phase 5-owned targets** | `168` | `null` → target | `100%` `storage_mode: "metadata_only"`, `168/168` real `.cache/raw/` SHA-256 verified, `0` overlap w/ P3/P4 |
| Shared already-local Phase 5 sources | `13` | `13` local (`0` `null`) | `4` Phase 4 (`src-tesla-optimus-20k-week-2026`, `src-amazon-10k-fy2025`, `src-usgs-mcs2026-rare-earths`, `src-cset-mofcom-2025-61`) + `9` Phase 2 (`src-hf-card-uc-berkeley-octo-base`, `src-lab-blog-google-deepmind-gemini-robotics-er-1-5`, `src-paper-google-deepmind-rt-{1,2,2-x}`, `src-lab-blog-other-industry-pi0-6-pi-0-6`, `src-paper-other-industry-pi0-5-pi-0-5`, `src-hf-card-stanford-university-openvla`, `src-hf-card-tsinghua-university-rdt-1b`) |
| **Phase 5 canonical universe (`computePhase5SourceIds()`)** | `181` | `13` already local + `168` `null` | Exact scope reused by Wave 4 `phase5-inventory.ts` |

### Table B — Prefix, Kind & License Breakdown of All `168` Phase 5 `null`-Local Sources
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`168`)** | `src-vla`: `39` · `src-labor`: `36` · `src-rob`: `33` · `src-p506`: `25` · `src-p503`: `19` · `src-p509`: `7` · `src-p508`: `4` · `src-onet`: `1` · `src-oews`: `1` · `src-eloundou`: `1` · `src-felten`: `1` · `src-p507`: `1` |
| **By `source_kind` (`168`)** | `paper`: `43` · `dataset`: `43` · `policy_doc`: `31` · `lab_blog`: `27` · `sec_filing`: `11` · `model_card`: `11` · `media_interview`: `2` |
| **Permissive SPDX (`78`)** | `CC-BY-4.0`: `27` · `CC0-1.0`: `24` · `Public-Domain`: `21` · `Apache-2.0`: `5` · `MIT`: `1` (`72` API/JSON/XML/ZIP/HTML + `1` CSV + `1` gated HF `401` + `4` live `200` READMEs) |
| **Non-Permissive (`90`)** | `Report-Attribution`: `24` · `Proprietary`: `21` · `arXiv-Non-Exclusive-Distribution`: `19` · `All-Rights-Reserved`: `15` · `All-Rights-Reserved-Metadata-Only`: `3` · `NVIDIA-Open-Model`: `3` · `Gemma-Terms`: `2` · `Proprietary-Metadata-Only`: `2` · `Open-Weights-Custom`: `1` |
| **URL & SHA Hygiene** | `0` bare-root/hub URLs · `0` non-HTTPS URLs · `0` duplicate URLs · `0` slug collisions · `0` `content_sha256: null` · `168/168` `.cache/raw/` SHA-256 verified · `0` challenge-HTML/tiny cached files · `0` non-`200` `.meta.json` (`39` sources cached via batch/alt-URL files lacking per-URL `.meta.json`: `19` `arxiv-vla-batch-3cdc65a1.xml`, `8` HF Hub API JSONs, `1` BLS API, `3` WB/OECD/OA dual-front, `7` P5.09 HTMLs all title-verified) |

### Table C — All `4` Permissive Verbatim Open-Card Mirrors (`content/sources/open-cards/<slug>.md`, Pass `4a`) & Exclusions
| `source_id` | SPDX License | Action | Verified URL / Reason | Bytes | Target Local Path |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `src-vla-github-isaac-groot` | `Apache-2.0` | **Open-Card** | `https://raw.githubusercontent.com/NVIDIA/Isaac-GR00T/main/README.md` (`HTTP 200`) | `39,722` | `content/sources/open-cards/vla-github-isaac-groot.md` |
| `src-vla-github-openpi` | `Apache-2.0` | **Open-Card** | `https://raw.githubusercontent.com/Physical-Intelligence/openpi/main/README.md` (`HTTP 200`) | `23,254` | `content/sources/open-cards/vla-github-openpi.md` |
| `src-vla-github-unitree-unifolm` | `Apache-2.0` | **Open-Card** | `https://raw.githubusercontent.com/unitreerobotics/unifolm-world-model-action/main/README.md` (`HTTP 200`) | `14,738` | `content/sources/open-cards/vla-github-unitree-unifolm.md` |
| `src-vla-hf-lerobot-smolvla-base` | `Apache-2.0` | **Open-Card** | `https://huggingface.co/lerobot/smolvla_base/raw/main/README.md` (`HTTP 200`) | `4,680` | `content/sources/open-cards/vla-hf-lerobot-smolvla-base.md` |
| `src-vla-hf-unitree-unifolm-wma-0` | `Apache-2.0` | **Digest Only** | HF Hub JSON `"gated": "auto"`, raw README `HTTP 401` (never bypass; keeps `943` B API JSON SHA) | `943` | `content/sources/digests/vla-hf-unitree-unifolm-wma-0.md` |
| `src-eloundou-gpts-2024` | `MIT` | **Digest Only** | Tabular CSV dataset (`occ_level.csv`, not Markdown; keeps CSV SHA) | `126,022` | `content/sources/digests/eloundou-gpts-2024.md` |
| `6` non-permissive HF cards | Custom | **Digest Only** | `agibot-world/GO-1` (`Open-Weights-Custom`), `lerobot/pi0{,5}_base` (`Gemma-Terms`), `nvidia/GR00T-N1{-2B,.5-3B,.6-3B}` (`NVIDIA-Open-Model`) | — | `content/sources/digests/*.md` |

### Table D — OpenAlex CC0 Scholarly Citation Targets (`43` Papers Among `168` + `rt-1` Isolation)
- **`19` `src-vla-arxiv-*` Target Lookups (`citation_count === null`, all `kind: 'arxiv'` via `extractScholarlyLookupKey()`)**:
  - `src-vla-arxiv-2109-11978` (`2109.11978`, Wave 1 `sim_to_real_rl`)
  - `src-vla-arxiv-2403-09227` (`2403.09227`) · `src-vla-arxiv-2403-12945` (`2403.12945`) · `src-vla-arxiv-2405-05941` (`2405.05941`) · `src-vla-arxiv-2405-12213` (`2405.12213`) · `src-vla-arxiv-2406-09246` (`2406.09246`) · `src-vla-arxiv-2410-07864` (`2410.07864`) · `src-vla-arxiv-2410-24164` (`2410.24164`)
  - `src-vla-arxiv-2501-09747` (`2501.09747`) · `src-vla-arxiv-2502-01143` (`2502.01143`, Wave 1 `sim_to_real_rl`) · `src-vla-arxiv-2502-19645` (`2502.19645`) · `src-vla-arxiv-2503-06669` (`2503.06669`) · `src-vla-arxiv-2503-14734` (`2503.14734`) · `src-vla-arxiv-2503-20020` (`2503.20020`) · `src-vla-arxiv-2506-01844` (`2506.01844`) · `src-vla-arxiv-2506-18123` (`2506.18123`) · `src-vla-arxiv-2507-05331` (`2507.05331`) · `src-vla-arxiv-2510-03342` (`2510.03342`) · `src-vla-arxiv-2511-14759` (`2511.14759`)
- **`24` Already-Populated OpenAlex Papers (Protected Untouched, `0` Missing Velocity)**: `23` `src-p506-*` causal-econometrics papers + `1` `src-p508-autor-dorn-2013-aer`.
- **Phase 2 Isolation Note (`src-paper-google-deepmind-rt-1`, `arXiv:2212.06817`)**: `citation_count: null`, owned by `model-cards.ts`. **DO NOT modify** in Wave 2 because `model-cards.ts:897` conditionally emits an OpenAlex row inside `content/sources/digests/paper-google-deepmind-rt-1.md`, which would cause staged file drift under `model-cards --offline --dry-run`.

### Table E — Exact `18` Verified Phase 5 `source_id`s to Link in `data/registries/blockers.yaml` (Apply Before Sync)
| Blocker ID (`ring`) | Count Change | Appended `source_id`s (All Verified Existing in `sources.jsonl`) |
| :--- | :---: | :--- |
| `blk/geopolitical-chokepoint-shock` (`"3"`) | `28 → 34` (`+6`) | `src-p503-mp-materials-10k-fy2025`, `src-p503-mp-materials-10q-q3-2026`, `src-p503-novanta-10k-fy2025`, `src-p503-iea-critical-minerals-2026`, `src-p503-bd-robot-hands`, `src-p503-tesla-10k-fy2025` |
| `blk/macro-demand-fiscal-shock` (`"2-3"`) | `22 → 34` (`+12`) | `src-onet-31-1-db`, `src-oews-may-2025-nat`, `src-eloundou-gpts-2024`, `src-felten-aioe-2021`, `src-p506-acemoglu-restrepo-2020-jpe`, `src-p506-dauth-2021-jeea`, `src-p506-adachi-kawaguchi-saito-2024-jole`, `src-p506-giuntella-lu-wang-2024-ej`, `src-p507-bls-ecec-2026-q3`, `src-p508-wb-pop-1564-proj-2025-2040`, `src-p508-oecd-rev-comp-s13-2022`, `src-p508-autor-dorn-2013-aer` |

### Table F — All `13` Canonical Referencing Tables Indexed by `phase5-cards.ts`
`robot_platforms` (new formatter), `robotics_deployments` (new formatter), `embodied_models` (new formatter), `occupation_exposure` (new formatter), `supply_chokepoints`, `claim_audits`, `macro_labor_series`, `real_world_rcts`, `forecasts`, `milestones`, `blockers`, `cross_ring_mechanisms`, `synthesis_findings`.

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase5-cards` Adapter & Unit Tests (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase5-cards.ts`
- Reuse existing helpers with zero duplication: import `computeVelocityFromOpenAlex`, `isChallengeHtml` from `./ring1b-cards.ts`, and import `computePhase4SourceIds`, `extractScholarlyLookupKey`, `PHASE4_FRONTIER_CLAIM_ORGS`, `PHASE4_MACRO_LABOR_PROVIDERS`, `RING2B_FORECAST_DOMAINS`, `RING2B_RCT_PILLAR`, `RING2B_SPOF_NODE_IDS` from `./phase4-cards.ts` (plus `computePhase3SourceIds` from `./ring1b-cards.ts`).
- Exports:
  - `PHASE5_CARDS_USER_AGENT`
  - `PHASE5_VERBATIM_OPEN_CARD_URLS` (exact `4` Table C Apache-2.0 README URLs)
  - `PHASE5_GATED_SKIP_OPEN_CARD_IDS` (`new Set(['src-vla-hf-unitree-unifolm-wma-0'])`)
  - `computePhase5SourceIds(rootDir)` — unions source refs across all Ring 2B slices (`robot_platforms`, `robotics_deployments`, `embodied_models`, `occupation_exposure`, `supply_chokepoints` in `RING2B_SPOF_NODE_IDS`, `claim_audits` not in `PHASE4_FRONTIER_CLAIM_ORGS` or `claim-tesla-optimus-20k-week`, `macro_labor_series` not in `PHASE4_MACRO_LABOR_PROVIDERS`, `real_world_rcts` with `domain_pillar === RING2B_RCT_PILLAR`, `forecasts` in `RING2B_FORECAST_DOMAINS`, `synthesis_findings` with `step_id` starting `'P5.'`, and `milestones` linked to any `robot_platforms`/`embodied_models`/`RING2B_SPOF_NODE_IDS` OR referencing a `src-(rob|vla|p50|labor|onet|oews|eloundou|felten)-` source → `181` sources)
  - `computePhase5CardsTargetIds(rootDir)` — deterministic `168`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3SourceIds()`, `computePhase4SourceIds()`, and pre-existing Phase 2 external cards; includes `PHASE5_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase5Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase5-cards` ``
  - `renderPhase5DigestMarkdown()` — original factual metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase5-cards` `` & zero copied copyrighted prose notice, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `13` Table F tables with zero `undefined` / `[object Object]` tokens)
  - `createPhase5CardsAdapter()` and `phase5CardsAdapter` (`id: 'phase5-cards'`, `providerId: 'phase5-cards'`, `ring: '2B'`, `paperId: 'paper_6'`)
- Deterministic runtime logic:
  - Step 1: Query OpenAlex CC0 (`providerId: 'openalex'`, `maxRetries: 1`, `timeoutMs: 12_000`) ONLY for `(source_kind === 'paper' || source_kind === 'rct_study') && citation_count === null` inside the `168` targets (`19` `src-vla-arxiv-*` papers); compute `citation_velocity_per_yr` via `computeVelocityFromOpenAlex()`; keep genuinely unindexed works honestly `null`.
  - Step 2: Fetch verbatim open-cards strictly for `PHASE5_VERBATIM_OPEN_CARD_URLS` where `isPermissiveSnapshotLicense(src.license_spdx)` and NOT in `PHASE5_GATED_SKIP_OPEN_CARD_IDS`; write `content/sources/open-cards/<slug>.md` only when `diskSha !== snapSha` (ensuring `0` staged file drift on offline replay); set `storage_mode: 'full_markdown_snapshot'` and `content_sha256: snapSha`.
  - Step 3: For all remaining `164` targets, keep verified `src.content_sha256` untouched (`164/164` already `.cache/raw/`-backed; zero needless network re-fetches), render digest via `renderPhase5DigestMarkdown()`, and push to `stagedFiles` only when `diskSha !== nextSha`.

#### [NEW] `packages/pipeline/test/phase5-cards.test.ts`
- Assert all `4` `PHASE5_VERBATIM_OPEN_CARD_URLS` target raw HTTPS `.md` URLs with permissive SPDX licenses in canonical `sources.jsonl`.
- Assert `PHASE5_GATED_SKIP_OPEN_CARD_IDS` contains `src-vla-hf-unitree-unifolm-wma-0` and excludes it plus `src-eloundou-gpts-2024` from verbatim open-cards.
- Assert `computePhase5SourceIds(REPO_ROOT).size === 181` and `computePhase5CardsTargetIds(REPO_ROOT).size === 168`, strictly disjoint from `computePhase3SourceIds()` and `computePhase4SourceIds()` and excluding `src-paper-google-deepmind-rt-1`.
- Test `preserveCanonicalSourceEnrichments()` for `embodied-vla` replays of (a) `metadata_only` → `full_markdown_snapshot` (`local_path` + snapshot SHA preserved), and (b) `metadata_only` → `structured_digest_only` + OpenAlex `citation_count`/`citation_velocity_per_yr` preserved.
- Test `renderPhase5DigestMarkdown()` across all `13` Table F tables: `>= 200B`, ownership marker, zero copyrighted prose notice, exact `Total Linked Rows`, and zero `undefined` / `[object Object]` tokens.

### Component 2 — Pipeline Registry & Rate Limiter (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase5CardsAdapter` from `./adapters/phase5-cards.ts`, register in `ADAPTER_REGISTRY` (`49 → 50`), add `export * from './adapters/phase5-cards.ts'`, and add `'phase5-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase5-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.

### Component 3 — Blocker Linkages, Live Sync Execution & Domain K Re-Sync (`data/`, `content/`)
#### [MODIFY] `data/registries/blockers.yaml`
- Append the exact `18` Table E `source_id`s (`blk/geopolitical-chokepoint-shock`: `28 → 34`; `blk/macro-demand-fiscal-shock`: `22 → 34`) preserving all YAML comments and `blockers === 13`. **Apply BEFORE running `bun run sync phase5-cards`.**
#### Execute Live Sync, Merge & Domain K Re-Sync
- Run `bun run sync phase5-cards` (fetches `4` Apache-2.0 raw READMEs + `19` OpenAlex CC0 citation records into `.cache/raw/`).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `4` open-cards, `164` digests, OpenAlex citation hit rate across `19` targets).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`1,996` rows), writes `4` open-cards (`268 → 272`), writes `164` digests (`1,560 → 1,724`), appends `1` PRISMA log.
- Run `bun run build:db && bun run inventory:phase4 --write` → updates Domain K blocker `local .md` counts (`34/34`) in `content/audits/phase4-coverage-inventory.{md,csv,json}` while locking `1,316` entities / `7,856` cells / `0` `unfilled_gap`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`1996 | 0 | 272 | 1724`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root/hub URL scan across all `1,996` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; Pass `4a` disk SHA-256 parity across all **`272`** open-cards → **`100%`**.
   - `V10`: Scan all **`1,724`** digests for `byteLength < 200` or `Total Linked Rows: 0` → **`0`**.
   - Print OpenAlex citation fill rate across the `19` `src-vla-arxiv-*` targets (and confirm `24/24` pre-populated OpenAlex papers stayed intact + `src-paper-google-deepmind-rt-1` stayed untouched).
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `12` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase5-cards`, `robotics-deployments`, `embodied-vla`, `robotics-spof-claims`, `labor-unemployment`, `onet-oews`, `robotics-econometrics`, `robotics-tco`, `phase4-cards`, `ring1b-cards`, `model-cards`, `arxiv`.
3. **Unit Tests & All 3 Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase5-cards.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`** (`1,199` models).
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,306`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`** (`1,316` entities).
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-5): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_5_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
