# Implementation Plan — Phase 7 Convergence Wave 2 (`phase_7_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 7 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase7-cards.ts` (mirroring `ring1b-cards.ts`, `phase4-cards.ts`, `phase5-cards.ts`, and `phase6-cards.ts` rigor) to achieve **`2,389 / 2,389` (`100.0%`) global local `.md` source coverage**, **`0 / 2,389` Grade-D bare-root URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic SHAs**, **`0` `R4 D2 / R5 D1` HTML license violations**, **`3` live `HTTP 200` verbatim permissive GitHub `README.md` open-cards** (`274 → 277`), **`100` grounded metadata-only digests** (`2,012 → 2,112`), OpenAlex CC0 citation lookups across all **`12` indexable unpopulated academic papers** (`10` arXiv + `2` `src-p705-oa-*` Work IDs), strengthened Validator Passes `4ax`–`4bc` permanently locking against `'metadata_only'` regression, `ADAPTER_REGISTRY` expansion **`55 → 56`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`10` adapters**.

Scope summary:
1. Mirror **`3` live `HTTP 200`-verified permissive native GitHub `README.md`s** verbatim under `content/sources/open-cards/` (`274 → 277`, Pass `4a` exact disk SHA-256 parity).
2. Keep all **`103` `license_spdx` values unchanged** (`0` rewrites; `0` `R4 D2 / R5 D1` violations verified across cached HTMLs; exact `0`-diff replay preserved with all `4` Phase 7 raw dataset adapters).
3. Generate **`100` grounded, metadata-only analytical digests** under `content/sources/digests/` (`2,012 → 2,112`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `10` Ring 3A / Phase 7 referencing tables with clean neutral formatters; `277 + 2,112 = 2,389 = 100.0%`).
4. Preserve all **`102` `.cache/raw/`-verified SHAs** untouched (`3` open-cards pin to exact raw README disk SHA-256) and keep **`src-p703-dod-fy2026-budget-overview`** honestly `content_sha256: null` (WAF-403 on `comptroller.defense.gov`; never bypass WAF or synthesize hashes).
5. Query OpenAlex CC0 for all **`12` indexable unpopulated academic papers** (`10` arXiv + `2` explicit Work IDs: `src-p705-oa-bloom-2020-ideas` → `W2750722266`, `src-p705-oa-scannell-2012-eroom` → `W2028279608`), protecting the `15` pre-populated `src-p706-oa-*` papers untouched and leaving unindexed `src-p706-stanford-canaries-2025` honestly `citation_count: null`.
6. Strengthen ALL `6` Phase 7 Validator Passes `4ax`–`4bc` (`packages/cli/src/validator.ts`) and `packages/cli/test/pipeline.test.ts` to permanently reject `'metadata_only'` regression and non-permissive snapshots, register `phase7CardsAdapter` (`55 → 56`), and verify `0`-diff / `0`-staged-file-drift offline replay across **`10` adapters**.

---

## Locked Decisions From `grill.md`
- **`P7-W2-Q1` (Target Scope)**: Close strictly the **`103` Phase 7-owned `null`-local sources** (`2,389 / 2,389 = 100.0%` global local `.md`), strictly preserving all `2,286` pre-existing Phase 2–6 local `.md` artifacts (including shared `src-epoch-notable-ai-models-2026-12-24`). Export both `computePhase7SourceIds(rootDir)` (`104` canonical Phase 7 sources for Wave 4's `phase7-inventory.ts`) and `computePhase7CardsTargetIds(rootDir)` (`103` idempotent adapter targets, strictly disjoint from Phases 3–6).
- **`P7-W2-Q2` (Open-Cards Boundary & Licenses)**: Mirror strictly the `3` live `HTTP 200` permissive native GitHub `README.md`s verbatim under `content/sources/open-cards/` (`274 → 277`, Pass `4a` exact disk SHA-256 parity); exclude bulk `.xlsx`/`.csv.gz`/`.pdf`/CSV/JSON/HTML payloads from open-cards (matching `P5-W2-Q2` and `P6-W2-Q2` repo hygiene); keep all `103` `license_spdx` values unchanged (`0` rewrites, `0` `R4 D2 / R5 D1` violations); generate `100` grounded metadata-only digests under `content/sources/digests/` (`2,012 → 2,112`, zero copied copyrighted prose, zero `"Paper VIII"` strings, tagged ``generated deterministically by `phase7-cards` ``).
- **`P7-W2-Q3` (SHA-256 Honesty & `12` OpenAlex Lookups)**: Keep all `102` `.cache/raw/`-verified SHAs untouched (`3` open-cards pin to exact raw README disk SHA-256), keep `src-p703-dod-fy2026-budget-overview` honestly `content_sha256: null`, query OpenAlex CC0 for `10` arXiv + `2` explicit Work IDs (`W2750722266`, `W2028279608`), protect `15` pre-populated `src-p706-oa-*` papers, and leave unindexed `src-p706-stanford-canaries-2025` honestly `citation_count: null`.
- **`P7-W2-Q4` (Strengthening Validator Passes `4ax`–`4bc` & Tests)**: Upgrade ALL `6` Passes `4ax`–`4bc` (`packages/cli/src/validator.ts` lines `8475, 8924, 9349, 9710, 10263, 10449`) to require `row.storage_mode === 'structured_digest_only' || (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))`, permanently rejecting `'metadata_only'` regression and non-permissive snapshots; enroll `phase7-cards.ts` in `pipeline.test.ts:7861`'s stale `"Paper VIII"` guard; add explicit negative assertions for Passes `4ax` & `4bc`; add a `src-p7w1-*` provenance hygiene test.
- **`P7-W2-Q5` (Registration & `10`-Adapter Replay Gate)**: Register `phase7CardsAdapter` (`id: 'phase7-cards'`, `providerId: 'phase7-cards'`, `ring: '3'`, `paperId: 'paper_4'`) in `ADAPTER_REGISTRY` (`55 → 56`), add `'phase7-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, mention `phase7-cards` in `preserveCanonicalSourceEnrichments()`'s JSDoc, index all `10` Phase 7 referencing tables cleanly, leave `blockers.yaml` and `mechanisms.yaml` strictly untouched until Wave 3, cover `preserveCanonicalSourceEnrichments()` in `phase7-cards.test.ts`, and verify `0`-diff / `0`-staged-file-drift offline replay across `10` adapters plus all `5` certified inventories.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`, `R3 D2b`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); `0` `R4 D2 / R5 D1` cached HTML license violations; strictly academic macro/geopolitical research (non-investment-advice); defensive-only security; zero copied copyrighted prose; zero `"Paper VIII"` synthesis strings (`pipeline.test.ts:7848`); zero synthetic/repeated-char SHAs; **zero WAF-403/CAPTCHA/Cloudflare/paywall bypass** (`comptroller.defense.gov` remains `content_sha256: null`); `dup_urls === 4` exact unchanged.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 59` · `66` SQL views / `67` JSON exports · `ADAPTER_REGISTRY.length`: `55 → 56`
  - `sources === 2,389` (row count unchanged; `local_path IS NULL`: `103 → 0`; `open-cards`: `274 → 277`; `digests`: `2,012 → 2,112`)
  - `prisma_logs`: `153 → 154` (`+1` from `bun run merge <run-id> --apply`)
  - `computePhase3SourceIds() === 116` (`ring1b-cards` untouched) · `computePhase4SourceIds() === 652` (`phase4-cards` untouched) · `computePhase5SourceIds() === 181` (`phase5-cards` untouched) · `computePhase6SourceIds() === 326` (`phase6-cards` untouched) · `computePhase7SourceIds() === 104` (`targets === 103`)
  - `long_waves === 7` · `sovereign_macro === 4,048` · `demographics_fiscal === 6,554` · `defense_budgets === 1,704` · `metascience_tfp === 1,890` · `supply_chokepoints === 19` · `sociology_indicators === 1,148` · `milestones === 99` · `synthesis_findings === 88` · `blockers === 13` · `cross_ring_mechanisms === 8`
  - Certified inventories untouched: `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,312` · `inventory:phase4` `unfilled_gap === 0 / 7,856` · `inventory:phase5` `unfilled_gap === 0 / 2,846` (`Domain J = 35`) · `inventory:phase6` `unfilled_gap === 0 / 3,940` (`Domain E = 14`)
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_7_convergence_w3`)**: Re-run `analyze:china-stack` and `analyze:long-duree` on expanded Wave 1 tables; sync ALL `6` Ring 3A monographs + `content/macro/README.md` to live SQLite counts (including new OpenAlex citation counts); couple verified `src-p7*` citations into `data/synthesis/mechanisms.yaml` and `data/registries/blockers.yaml`; verify Paper X Findings `#83`–`#88` synchronization.
  - **Wave 4 (`phase_7_convergence_w4`)**: `packages/cli/src/phase7-inventory.ts` (reusing `computePhase7SourceIds()` = `104`) + `packages/cli/test/phase7-inventory.test.ts` locking `unfilled_gap === 0` + consolidated Phase 7 Validator Pass **`4bd`** (+ negative tests in `pipeline.test.ts`) + FAIR **`0.7.0-phase7`** & full 11-surface doc sync (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `manifest.ts`, `index.ts`, `staging.ts`).

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 7 Source Partition (`sources.jsonl`: `2,389` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `2,389` | `2,286` local / `103` `null` | `0` missing files, `0` orphans, `0` `<200B` digests, `0` `Total Linked Rows: 0` digests, `0` bare-root URLs, `dup_urls === 4`, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `274` | `274` verbatim `.md` | **`274 → 277`** after Wave 2 (`+3` Table C GitHub READMEs) |
| Existing `content/sources/digests/` | `2,012` | `2,012` digest `.md` | **`2,012 → 2,112`** after Wave 2 (`+100` digests; `277 + 2,112 = 2,389 = 100.0%`) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner) |
| Phase 5 (`computePhase5SourceIds()`) | `181` | `181` local (`0` `null`) | Strictly untouched (`phase5-cards` owner) |
| Phase 6 (`computePhase6SourceIds()`) | `326` | `326` local (`0` `null`) | Strictly untouched (`phase6-cards` owner) |
| **`null`-local: Phase 7-owned targets** | `103` | `null` → target | `100%` `storage_mode: "metadata_only"`, `102/102` non-null SHAs matched `.cache/raw/`, `1` WAF-403 `null` SHA, `0` overlap w/ P3–P6 |
| Shared already-local Phase 7 source | `1` | `1` local (`0` `null`) | `src-epoch-notable-ai-models-2026-12-24` (cited by `10` `metascience_tfp` `epoch-acad-share-global-*` rows; strictly untouched) |
| **Phase 7 canonical universe (`computePhase7SourceIds()`)** | `104` | `1` already local + `103` `null` | Exact scope reused by Wave 4 `phase7-inventory.ts` |

### Table B — Prefix, Kind, License & Hygiene Breakdown of All `103` Phase 7 `null`-Local Sources
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`103`)** | `src-p705`: `26` · `src-p704`: `23` · `src-p703`: `16` · `src-p706`: `16` · `src-p701`: `9` · `src-p7w1`: `8` · `src-p702`: `5` |
| **By `source_kind` (`103`)** | `dataset`: `44` · `policy_doc`: `29` · `paper`: `28` · `sec_filing`: `1` · `lab_blog`: `1` |
| **Licenses (`0` Normalizations Needed)** | Permissive (`80`): `CC-BY-4.0`: `24`, `Public-Domain`: `22`, `CC0-1.0`: `17`, `CC-BY-SA-4.0`: `12`, `CC-BY-3.0-IGO`: `2`, `Apache-2.0`: `2`, `MIT`: `1` · Non-permissive (`23`): `All-Rights-Reserved-Metadata-Only`: `9`, `IMF-Open-Data`: `4`, `arXiv-Non-Exclusive-Distribution`: `4`, `Open-Attribution`: `2`, `Academic-Open`: `1`, `OECD-Open-Data`: `1`, `OGL-UK-3.0`: `1`, `CC-BY-NC-ND-4.0`: `1` |
| **Adapter-Emitted Rows (`62`)** | `jst-maddison-imf`: `9` · `un-oecd`: `7` · `sipri-defense`: `19` · `metascience-minerals`: `27` (all preserved cleanly via `preserveCanonicalSourceEnrichments()`; none of the `3` GitHub README open-cards are emitted by these `4` adapters) |
| **URL, SHA & License Hygiene** | `0` bare-root URLs · `dup_urls === 4` exact · `0` slug collisions · `0` unlinked (`103/103` referenced) · `102/102` non-null SHAs verified in `.cache/raw/` (`0` missing, `0` synthetic, `0` repeated-char) · `1` honest WAF-403 `null` SHA (`src-p703-dod-fy2026-budget-overview`) · `0` `R4 D2 / R5 D1` cached HTML license violations |

### Table C — All `3` Permissive Verbatim Open-Card Mirrors (`content/sources/open-cards/<slug>.md`, Pass `4a`) & Exclusions
| `source_id` | SPDX License | Action | Verified URL / Reason | Bytes | Target Local Path |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `src-p704-github-vllm-ascend` | `Apache-2.0` | **Open-Card** | `https://raw.githubusercontent.com/vllm-project/vllm-ascend/main/README.md` (`HTTP 200`, `LICENSE` Apache 2.0 verified, no YAML frontmatter) | `12,190` | `content/sources/open-cards/p704-github-vllm-ascend.md` |
| `src-p704-github-deepseek-v3` | `MIT` | **Open-Card** | `https://raw.githubusercontent.com/deepseek-ai/DeepSeek-V3/main/README.md` (`HTTP 200`, `LICENSE-CODE` MIT verified, no YAML frontmatter) | `20,851` | `content/sources/open-cards/p704-github-deepseek-v3.md` |
| `src-p704-github-qwen3` | `Apache-2.0` | **Open-Card** | `https://raw.githubusercontent.com/QwenLM/Qwen3/main/README.md` (`HTTP 200`, `## License Agreement` Apache 2.0 verified, no YAML frontmatter) | `24,732` | `content/sources/open-cards/p704-github-qwen3.md` |
| `17` `api.openalex.org` JSONs | `CC0-1.0` | **Digest Only** | Structured API JSON payloads (keeps cached JSON SHA; `15` `src-p706-oa-*` + `2` `src-p705-oa-*`) | — | `content/sources/digests/*.md` |
| `12` `en.wikipedia.org` pages/JSONs | `CC-BY-SA-4.0` | **Digest Only** | HTML encyclopedia pages and REST summary JSONs (repo convention excludes HTML/JSON dumps from `open-cards/`) | — | `content/sources/digests/*.md` |
| `24` bulk datasets (`.xlsx`/`.csv.gz`/CSV/JSON) | `CC-BY-*` / `PD` | **Digest Only** | UN WPP 2024 `.gz`, Maddison/PWT/BLS/FDA `.xlsx`, World Bank/OECD SDMX/FRED/USGS/USAspending/Dataverse API CSV/JSON | — | `content/sources/digests/*.md` |
| `5` CC-BY-4.0 arXiv HTMLs | `CC-BY-4.0` | **Digest Only** | HTML paper/abstract pages (`src-p704-arxiv-2506-12708`, `src-p705-arxiv-{park-2023,holst-2024,holst-2026,petersen-2024}`) | — | `content/sources/digests/*.md` |
| `4` US gov PDFs (`3` USCC + `1` DoD WAF-403) | `Public-Domain` | **Digest Only** | Binary PDF reports (`3` cached SHA + `1` honest `null` SHA on `src-p703-dod-fy2026-budget-overview`) | — | `content/sources/digests/*.md` |
| `15` remaining permissive gov HTMLs + `23` non-permissive rows | Mixed | **Digest Only** | FDA/NCES/EC/CRS/DARPA HTML pages + all `23` non-permissive rows (`IMF`/`OECD`/`SIPRI`/`OGL-UK-3.0`/`arXiv-NE`/`CC-BY-NC-ND`/`ARR`) | — | `content/sources/digests/*.md` |

### Table D — OpenAlex CC0 Scholarly Citation Targets (`28` `source_kind: 'paper'` Rows Among `103`)
- **`10` arXiv Target Lookups (`citation_count === null`, via `extractScholarlyLookupKey()`, `10/10` live-verified `HTTP 200`)**:
  - `src-p704-arxiv-2506-12708-cloudmatrix384` (`2506.12708`, `~99` cites, `49.5/yr`)
  - `src-p704-arxiv-2505-09343-deepseek-v3-hardware` (`2505.09343`, `~161` cites, `80.5/yr`)
  - `src-p704-arxiv-2512-02556-deepseek-v3-2` (`2512.02556`, `~2,090` cites, `1,044.5/yr`)
  - `src-p704-arxiv-2502-11089-deepseek-nsa` (`2502.11089`, `~852` cites, `426.0/yr`)
  - `src-p705-arxiv-park-2023-cd5` (`2106.11184`, `~1,439` cites, `437.0/yr`)
  - `src-p705-arxiv-macher-2024-truncation` (`2306.10774`, `~61` cites, `26.0/yr`)
  - `src-p705-arxiv-holst-2024-zeroref` (`2402.14583`, `~40` cites, `16.5/yr`)
  - `src-p705-arxiv-holst-2026-refcount` (`2612.11597`, `~0` cites, `0/yr`)
  - `src-p705-arxiv-petersen-2024-inflation` (`2406.15311`, `~42` cites, `18.0/yr`)
  - `src-p705-arxiv-macher-2026-crosscountry` (`2603.17881`, `~1` cite, `1.0/yr`)
- **`2` OpenAlex Work-URL Papers (`citation_count === null`, via `PHASE7_EXPLICIT_OPENALEX_LOOKUPS`)**:
  - `src-p705-oa-bloom-2020-ideas` → `https://api.openalex.org/works/W2750722266?select=cited_by_count,counts_by_year,publication_year` (`1,537` cites, `394.5/yr`)
  - `src-p705-oa-scannell-2012-eroom` → `https://api.openalex.org/works/W2028279608?select=cited_by_count,counts_by_year,publication_year` (`2,585` cites, `225.5/yr`)
- **`15` Already-Populated `src-p706-oa-*` Papers (Protected Untouched, `0` Missing Velocity)**:
  - `src-p706-oa-blanchard-2019-public-debt` (`1,360`), `src-p706-oa-ruttan-2006-war-economic-growth` (`52`), `src-p706-oa-bresnahan-trajtenberg-1995-gpt` (`4,264`), `src-p706-oa-autor-2015-still-so-many-jobs` (`7,160`), `src-p706-oa-kondratiev-1935-long-waves` (`1,265`), `src-p706-oa-freeman-louca-2001-time-goes-by` (`1,438`), `src-p706-oa-reinhart-rogoff-2010-growth-debt` (`4,569`), `src-p706-oa-reinhart-reinhart-rogoff-2012-overhangs` (`862`), `src-p706-oa-mazzucato-2013-entrepreneurial-state` (`1,032`), `src-p706-oa-mowery-2010-federal-policy-semiconductors` (`56`), `src-p706-oa-brynjolfsson-rock-syverson-2021-jcurve` (`2,267`), `src-p706-oa-turchin-2013-political-instability` (`72`), `src-p706-oa-gordon-2016-rise-fall-american-growth` (`1,513`), `src-p706-oa-jones-2022-end-economic-growth` (`341`), `src-p706-oa-schumpeter-1939-business-cycles` (`805`).
- **`1` Unindexed Working Paper PDF (Honestly Left `citation_count: null`)**:
  - `src-p706-stanford-canaries-2025` (confirmed absent from OpenAlex across 3 targeted searches; distinct from unrelated 2026 NBER paper `w35684`).

### Table E — All `10` Canonical Referencing Tables Indexed by `phase7-cards.ts`
| Table | Distinct Phase 7 Sources (Among `103`) | Total Row Refs | Scope Filter |
| :--- | ---: | ---: | :--- |
| `sovereign_macro` | `8` | `11,258` | All rows |
| `demographics_fiscal` | `6` | `14,624` | All rows |
| `defense_budgets` | `21` | `1,885` | All rows |
| `metascience_tfp` | `17` | `5,620` | All rows |
| `supply_chokepoints` | `19` | `64` | `china_parallel_source_ids` + `usgs_mineral_source_ids` only |
| `sociology_indicators` | `2` | `243` | `metric_name === 'tertiary_stem_grad_ratio'` OR `source_id` starts with `'src-p7'` |
| `milestones` | `16` | `16` | `source_id` starts with `'src-p7'` |
| `synthesis_findings` | `95` | `95` | `step_id` starts with `'P7.'` |
| `blockers` | `0` | `0` | All rows (`0` until Wave 3 coupling) |
| `cross_ring_mechanisms` | `0` | `0` | All rows (`0` until Wave 3 coupling) |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase7-cards` Adapter & Unit Tests (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase7-cards.ts`
- Reuse existing helpers with zero duplication: import `computePhase3SourceIds`, `computeVelocityFromOpenAlex` from `./ring1b-cards.ts`, `computePhase4SourceIds`, `extractScholarlyLookupKey` from `./phase4-cards.ts`, `computePhase5SourceIds` from `./phase5-cards.ts`, and `computePhase6SourceIds` from `./phase6-cards.ts`.
- Exports:
  - `PHASE7_CARDS_USER_AGENT`
  - `PHASE7_VERBATIM_OPEN_CARD_URLS` (exact `3` Table C permissive GitHub raw Markdown README URLs)
  - `PHASE7_EXPLICIT_OPENALEX_LOOKUPS` (exact `2` Table D `src-p705-oa-*` Work IDs: `W2750722266`, `W2028279608`)
  - `computePhase7SourceIds(rootDir)` — unions source refs across `sovereign_macro`, `demographics_fiscal`, `defense_budgets`, `metascience_tfp`, `supply_chokepoints` (`china_parallel_source_ids` + `usgs_mineral_source_ids`), `sociology_indicators` (`tertiary_stem_grad_ratio` / `src-p7*`), `milestones` (`src-p7*`), and `synthesis_findings` (`step_id` starting `'P7.'`) → **`104` sources**
  - `computePhase7CardsTargetIds(rootDir)` — deterministic `103`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3SourceIds()`, `computePhase4SourceIds()`, `computePhase5SourceIds()`, and `computePhase6SourceIds()`; includes `PHASE7_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase7Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase7-cards` ``
  - `renderPhase7DigestMarkdown()` — original factual neutral metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase7-cards` `` & zero copied copyrighted prose notice, zero `"Paper VIII"` strings, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `10` Table E tables with zero `undefined` / `[object Object]` tokens, honest `null` SHA note for WAF-403)
  - `createPhase7CardsAdapter()` and `phase7CardsAdapter` (`id: 'phase7-cards'`, `providerId: 'phase7-cards'`, `ring: '3'`, `paperId: 'paper_4'`)
- Deterministic runtime logic:
  - Step 1: Query OpenAlex CC0 (`providerId: 'openalex'`, `maxRetries: 1`, `timeoutMs: 12_000`) ONLY for `src.source_kind === 'paper' && citationCount === null` inside the `103` targets using `extractScholarlyLookupKey(src.canonical_url)` OR `PHASE7_EXPLICIT_OPENALEX_LOOKUPS[src.source_id]` (`10` arXiv + `2` explicit `src-p705-oa-*` Work IDs); compute `citation_velocity_per_yr` via `computeVelocityFromOpenAlex()`; leave `src-p706-stanford-canaries-2025` honestly `null`.
  - Step 2: Fetch verbatim open-cards strictly for `PHASE7_VERBATIM_OPEN_CARD_URLS` where `isPermissiveSnapshotLicense(src.license_spdx)`; write `content/sources/open-cards/<slug>.md` only when `diskSha !== snapSha` (guaranteeing `0` staged file drift on offline replay); set `storage_mode: 'full_markdown_snapshot'`, `local_path: relPath`, and `content_sha256: snapSha`.
  - Step 3: For all remaining `100` targets, keep `src.license_spdx` and verified `src.content_sha256` untouched (keeping all `102` `.cache/raw/` SHAs and `1` WAF-403 `null` SHA honest — zero synthetic hashes, zero WAF bypasses), render digest via `renderPhase7DigestMarkdown()`, and push to `stagedFiles` only when `diskSha !== nextSha`.

#### [NEW] `packages/pipeline/test/phase7-cards.test.ts`
- Assert all `3` `PHASE7_VERBATIM_OPEN_CARD_URLS` target raw HTTPS `.md` URLs with permissive SPDX licenses in canonical `sources.jsonl`.
- Assert `Object.keys(PHASE7_EXPLICIT_OPENALEX_LOOKUPS).length === 2` mapping to `src-p705-oa-bloom-2020-ideas` (`W2750722266`) and `src-p705-oa-scannell-2012-eroom` (`W2028279608`).
- Assert `computePhase7SourceIds(REPO_ROOT).size === 104` and `computePhase7CardsTargetIds(REPO_ROOT).size === 103`, strictly disjoint from `computePhase3SourceIds()`, `computePhase4SourceIds()`, `computePhase5SourceIds()`, and `computePhase6SourceIds()`.
- Test `preserveCanonicalSourceEnrichments()` for `metadata_only` → `full_markdown_snapshot` (`local_path` + snapshot SHA preserved) and `metadata_only` → `structured_digest_only` + OpenAlex `citation_count`/`citation_velocity_per_yr` preservation.
- Test `renderPhase7DigestMarkdown()` across all `10` Table E tables: `>= 200B`, ownership marker, zero copyrighted prose notice, zero `"Paper VIII"`, exact `Total Linked Rows`, zero `undefined`/`[object Object]` tokens, and honest `null` SHA rendering for `src-p703-dod-fy2026-budget-overview`.

### Component 2 — Pipeline Registry, Rate Limiter & JSDoc (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase7CardsAdapter` from `./adapters/phase7-cards.ts`, register in `ADAPTER_REGISTRY` (`55 → 56`), add `export * from './adapters/phase7-cards.ts'`, and add `'phase7-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase7-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
#### [MODIFY] `packages/pipeline/src/staging.ts`
- Update the JSDoc comment on `preserveCanonicalSourceEnrichments()` to list `phase7-cards`.

### Component 3 — Validator Passes `4ax`–`4bc` Strengthening & Test Updates (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- At lines `8475` (`Pass 4ax`), `8924` (`Pass 4ay`), `9349` (`Pass 4az`), `9710` (`Pass 4ba`), `10263` (`Pass 4bb`), and `10449` (`Pass 4bc`), enforce the strengthened post-Wave-2 invariant:
  - `row.storage_mode === 'structured_digest_only' || (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))` — permanently rejecting regression back to `'metadata_only'` AND rejecting non-permissive snapshots!
#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Add `'packages/pipeline/src/adapters/phase7-cards.ts'` to `activeFiles` at line `7861` (stale `"Paper VIII"` guard).
- Add explicit negative regression assertions confirming Passes `4ax` and `4bc` reject `'metadata_only'` regression and non-permissive `full_markdown_snapshot`.
- Add a `src-p7w1-*` provenance hygiene test asserting `['structured_digest_only', 'full_markdown_snapshot'].includes(row.storage_mode)`, non-null `local_path`, zero bare-root URLs, zero synthetic SHAs, and zero URL collisions.

### Component 4 — Live Sync Execution & Canonical Merge (`data/`, `content/`)
- Run `bun run sync phase7-cards` (fetches `3` permissive GitHub raw READMEs + `12` OpenAlex CC0 citation records into `.cache/raw/`).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `3` open-cards, `100` digests, `12/12` OpenAlex hit verification).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`2,389` rows), writes `3` open-cards (`274 → 277`), writes `100` digests (`2,012 → 2,112`), appends `1` PRISMA log (`153 → 154`).
- Rebuild SQLite via `bun run build:db`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`2389 | 0 | 277 | 2112`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root URL scan across all `2,389` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; `dup_urls === 4` exact; Pass `4a` disk SHA-256 parity across all **`277`** open-cards → **`100%`**; confirm `src-p703-dod-fy2026-budget-overview` remains honestly `content_sha256: null`.
   - `V10`: Scan all **`2,112`** digests for `byteLength < 200` or `/- \*\*Total Linked Rows\*\*:\s*\`0\`/` → **`0`**.
   - Confirm **`27 / 28`** Phase 7 papers carry populated OpenAlex `citation_count` + `citation_velocity_per_yr` (`15` protected `src-p706-oa-*` + `10` arXiv + `2` `src-p705-oa-*`), with `src-p706-stanford-canaries-2025` honestly `null`, and `0` `"Paper VIII"` strings in any digest.
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `10` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase7-cards`, `jst-maddison-imf`, `un-oecd`, `sipri-defense`, `metascience-minerals`, `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, `epoch-models`.
3. **Unit Tests & All `5` Certified Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase7-cards.test.ts packages/pipeline/test/phase6-cards.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`**.
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`**.
   - `bun run inventory:phase5 --json` → **`unfilled_gap === 0 / 2,846`** (`Domain J = 35`).
   - `bun run inventory:phase6 --json` → **`unfilled_gap === 0 / 3,940`** (`Domain E = 14`).
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-7): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_7_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
