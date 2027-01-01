# Implementation Plan — Phase 6 Convergence Wave 2 (`phase_6_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 6 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase6-cards.ts` (mirroring `ring1b-cards.ts`, `phase4-cards.ts`, and `phase5-cards.ts` rigor) to achieve **`2,286 / 2,286` (`100.0%`) global local `.md` source coverage**, **`0 / 2,286` Grade-D bare-root/hub URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic SHAs**, **`36` authoritative SPDX license normalizations**, OpenAlex CC0 citation lookups across all **`13` unpopulated academic papers** (`11` arXiv + `2` explicit classic works), strengthened Validator Passes `4aq`–`4av` permanently locking against `'metadata_only'` regression, `ADAPTER_REGISTRY` expansion **`50 → 51`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`7` adapters**.

Scope summary:
1. Mirror **`2` live `HTTP 200`-verified permissive Apache-2.0 native Markdown READMEs** verbatim under `content/sources/open-cards/` (`272 → 274`, Pass `4a` exact disk SHA-256 parity).
2. Deterministically normalize **`36` mis-tagged `All-Rights-Reserved-Metadata-Only` rows** via `PHASE6_LICENSE_NORMALIZATIONS` (`24` Wikipedia → `CC-BY-SA-4.0`, `8` OpenAlex JSONs → `CC0-1.0`, `1` arXiv preprint → `arXiv-Non-Exclusive-Distribution`, `1` White House speech → `Public-Domain`, `1` EC speech → `CC-BY-4.0`, `1` DeepSeek-R1 GitHub blob `LICENSE` → `MIT`).
3. Generate **`288` grounded, metadata-only analytical digests** under `content/sources/digests/` (`1,724 → 2,012`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `7` Phase 6 / Ring 3B referencing tables with clean Goldwater-neutral formatters; `274 + 2,012 = 2,286 = 100.0%`).
4. Preserve all **`285` `.cache/raw/`-verified SHAs**, keep the **`5` genuine WAF-403 `content_sha256: null` rows** honestly `null` (never bypass WAF or synthesize hashes), and keep `src-p601-sutton-bitter-lesson-2019` on `http://` (live HTTPS fails with `self signed certificate`).
5. Query OpenAlex CC0 for all **`13` unpopulated academic papers** (`11` arXiv + `2` explicit classic Work IDs: `AlexNet` → `W3147600416`, `Lina Khan 2017` → `W3122148702`), protecting the `8` pre-populated `src-p606-oa-*` papers untouched.
6. Strengthen Validator Passes `4aq`–`4av` (`packages/cli/src/validator.ts`) and `packages/cli/test/pipeline.test.ts` to permanently reject `'metadata_only'` regression and non-permissive snapshots, register `phase6CardsAdapter` (`50 → 51`), and verify `0`-diff / `0`-staged-file-drift offline replay across **`7` adapters**.

---

## Locked Decisions From `grill.md`
- **`P6-W2-Q1` (Target Scope)**: Close strictly the **`290` Phase 6-owned `null`-local sources** (`2,286 / 2,286 = 100.0%` global local `.md`), strictly preserving all `1,996` pre-existing Phase 2–5 local `.md` artifacts (including the `36` shared sources). Export both `computePhase6SourceIds(rootDir)` (`326` canonical Phase 6 sources for Wave 4's `phase6-inventory.ts`) and `computePhase6CardsTargetIds(rootDir)` (`290` idempotent adapter targets, strictly disjoint from Phases 3, 4, and 5).
- **`P6-W2-Q2` (Open-Cards Boundary & `36` SPDX Normalizations)**: Mirror strictly the `2` live `HTTP 200` Apache-2.0 native Markdown READMEs verbatim under `content/sources/open-cards/` (`272 → 274`, Pass `4a` exact disk SHA-256 parity); exclude HTML/JSON/SEC/arXiv/GitHub-blob payloads from open-cards (matching `P5-W2-Q2` repo convention); normalize `36` mis-tagged SPDX labels via `PHASE6_LICENSE_NORMALIZATIONS`; generate `288` grounded metadata-only digests under `content/sources/digests/` (`1,724 → 2,012`, zero copied copyrighted prose, zero `"Paper VIII"` strings, tagged ``generated deterministically by `phase6-cards` ``).
- **`P6-W2-Q3` (SHA-256 Honesty & `13` OpenAlex Lookups)**: Keep all `285` `.cache/raw/`-verified SHAs untouched (`2` open-cards pin to exact raw README disk SHA-256), keep the `5` WAF-403 `content_sha256: null` rows honestly `null`, keep `src-p601-sutton-bitter-lesson-2019` on `http://` (self-signed HTTPS), query OpenAlex CC0 for `11` arXiv + `2` explicit classic Work IDs (`W3147600416`, `W3122148702`), protect `8` pre-populated `src-p606-oa-*` papers, and leave unindexed recent preprints plus `6` Wikipedia-as-`paper` entries honestly `null`.
- **`P6-W2-Q4` (Strengthening Validator Passes `4aq`–`4av` & Tests)**: Upgrade all 6 Passes `4aq`–`4av` (`packages/cli/src/validator.ts` lines `6247, 6472, 6702, 6960, 7264, 7374`) to require `row.storage_mode === 'structured_digest_only' || (row.storage_mode === 'full_markdown_snapshot' && isPermissiveSnapshotLicense(String(row.license_spdx ?? '')))`, permanently rejecting `'metadata_only'` regression; update the 6 negative test fixtures + `src-p6w1-*` test in `packages/cli/test/pipeline.test.ts`, add an explicit `'metadata_only'` regression assertion, and add `phase6-cards.ts` to `pipeline.test.ts:7764`'s stale `"Paper VIII"` guard.
- **`P6-W2-Q5` (Registration & `7`-Adapter Replay Gate)**: Register `phase6CardsAdapter` (`ring: '3B'`, `paperId: 'paper_7'`) in `ADAPTER_REGISTRY` (`50 → 51`), add `'phase6-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, index all `7` Phase 6 referencing tables cleanly, leave `blockers.yaml` and `mechanisms.yaml` strictly untouched until Wave 3, cover `preserveCanonicalSourceEnrichments()` in `phase6-cards.test.ts`, and verify `0`-diff / `0`-staged-file-drift offline replay across `7` adapters plus all `4` certified inventories.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); Goldwater-Rule clinical-diagnosis & PII clean (`0` violations in rendered digest text); zero copied copyrighted prose; zero `"Paper VIII"` synthesis strings (`pipeline.test.ts:7797`); zero synthetic/repeated-char SHAs; **zero WAF-403/CAPTCHA/Cloudflare/paywall bypass** (`amturing.acm.org`, `awards.acm.org`, `commerce.gov` remain `content_sha256: null`); `dup_urls === 4` exact unchanged; `src-p601-sutton-bitter-lesson-2019` remains `http://`.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 59` · `60` SQL views / `61` JSON exports · `ADAPTER_REGISTRY.length`: `50 → 51`
  - `sources === 2,286` (row count unchanged; `local_path IS NULL`: `290 → 0`; `open-cards`: `272 → 274`; `digests`: `1,724 → 2,012`)
  - `prisma_logs`: `138 → 139` (`+1` from `bun run merge <run-id> --apply`)
  - `computePhase3SourceIds() === 116` (`ring1b-cards` untouched) · `computePhase4SourceIds() === 652` (`targets === 649`, `phase4-cards` untouched) · `computePhase5SourceIds() === 181` (`targets === 168`, `phase5-cards` untouched) · `computePhase6SourceIds() === 326` (`targets === 290`)
  - `key_figures === 59` · `figure_relationships === 117` · `figure_stance_shifts === 81` · `milestones === 83` · `synthesis_findings === 82` · `blockers === 13` · `cross_ring_mechanisms === 8` · `orgs === 346`
  - Certified inventories untouched: `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,312` · `inventory:phase4` `unfilled_gap === 0 / 7,856` · `inventory:phase5` `unfilled_gap === 0 / 2,846` (`Domain J = 35` entities)
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_6_convergence_w3`)**: `content/people/README.md` index + dedicated individual dossiers (`59` figures; updating Passes `4aq`–`4as` `dossier_path` checks cleanly), re-run all `3` Ring 3B CLIs (`analyze:people-network`, `analyze:stance-shifts`, `analyze:agency-structure`), sync ALL `6` Ring 3B monographs to live SQLite counts (including OpenAlex citation updates), and synchronize `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml` (`mech-founder-concentration-governance-drift`), and `data/synthesis/findings.jsonl`.
  - **Wave 4 (`phase_6_convergence_w4`)**: `packages/cli/src/phase6-inventory.ts` (reusing `computePhase6SourceIds()` = `326`) + `packages/cli/test/phase6-inventory.test.ts` locking `unfilled_gap === 0` + consolidated Phase 6 Validator Pass **`4aw`** (+ negative tests in `pipeline.test.ts`) + FAIR `0.6.0-phase6` & full doc sync (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `manifest.ts`, `index.ts`, `staging.ts`).

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 6 Source Partition (`sources.jsonl`: `2,286` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `2,286` | `1,996` local / `290` `null` | `0` missing files, `0` orphans, `0` `<200B` digests, `0` `Total Linked Rows: 0` digests, `0` bare-root URLs, `dup_urls === 4`, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `272` | `272` verbatim `.md` | `253` HF, `16` GitHub, `2` `raw.githubusercontent.com`, `1` `radar.cloudflare.com`; **`272 → 274`** after Wave 2 (`+2` Table C READMEs) |
| Existing `content/sources/digests/` | `1,724` | `1,724` digest `.md` | **`1,724 → 2,012`** after Wave 2 (`+288` digests; `274 + 2,012 = 2,286 = 100.0%`) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner; `649` target IDs) |
| Phase 5 (`computePhase5SourceIds()`) | `181` | `181` local (`0` `null`) | Strictly untouched (`phase5-cards` owner; `168` target IDs) |
| **`null`-local: Phase 6-owned targets** | `290` | `null` → target | `100%` `storage_mode: "metadata_only"`, `285/285` non-null SHAs matched `.cache/raw/`, `5` WAF-403 `null` SHAs, `0` overlap w/ P3/P4/P5 |
| Shared already-local Phase 6 sources | `36` | `36` local (`0` `null`) | Pre-existing Phase 2/4/5 sources referenced by Ring 3B tables (strictly untouched) |
| **Phase 6 canonical universe (`computePhase6SourceIds()`)** | `326` | `36` already local + `290` `null` | Exact scope reused by Wave 4 `phase6-inventory.ts` |

### Table B — Prefix, Kind, License & Hygiene Breakdown of All `290` Phase 6 `null`-Local Sources
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`290`)** | `src-p601`: `61` · `src-p603`: `56` · `src-p605`: `55` · `src-p602`: `47` · `src-p604`: `32` · `src-p6w1`: `21` · `src-p606`: `18` |
| **By `source_kind` (`290`)** | `book_biography`: `104` · `lab_blog`: `77` · `policy_doc`: `46` · `paper`: `27` · `sec_filing`: `22` · `court_docket`: `5` · `media_interview`: `5` · `model_card`: `2` · `dataset`: `1` · `earnings_call`: `1` |
| **Pre-Norm Licenses (`290`)** | Permissive (`124`): `CC-BY-SA-4.0`: `89`, `Public-Domain`: `29`, `CC-BY-4.0`: `4`, `Apache-2.0`: `2` · Non-permissive (`166`): `All-Rights-Reserved-Metadata-Only`: `143`, `All-Rights-Reserved`: `11`, `arXiv-Non-Exclusive-Distribution`: `8`, `OGL-UK-3.0`: `4` |
| **Post-Norm Licenses (`290`)** | Permissive (`159`): `CC-BY-SA-4.0`: `113`, `Public-Domain`: `30`, `CC0-1.0`: `8`, `CC-BY-4.0`: `5`, `Apache-2.0`: `2`, `MIT`: `1` · Non-permissive (`131`): `All-Rights-Reserved-Metadata-Only`: `107`, `All-Rights-Reserved`: `11`, `arXiv-Non-Exclusive-Distribution`: `9`, `OGL-UK-3.0`: `4` |
| **URL & SHA Hygiene** | `0` bare-root/hub URLs · `dup_urls === 4` exact · `0` slug collisions · `0` unlinked (`290/290` referenced: `key_figures`: `180`, `figure_stance_shifts`: `184`, `synthesis_findings`: `116`, `figure_relationships`: `109`, `milestones`: `14`) · `285/285` non-null SHAs matched `.cache/raw/` (`0` missing, `0` synthetic, `0` `<200B`, `0` challenge HTML) · `5` honest WAF-403 `null` SHAs (`src-p601-turing-2018-{hinton,bengio,lecun}`, `src-p601-acm-turing-2024-press`, `src-p603-commerce-raimondo`) · `1` verified HTTP-only URL (`src-p601-sutton-bitter-lesson-2019`, HTTPS fails `self signed certificate`) |

### Table C — All `2` Permissive Verbatim Open-Card Mirrors (`content/sources/open-cards/<slug>.md`, Pass `4a`) & Exclusions
| `source_id` | SPDX License | Action | Verified URL / Reason | Bytes | Target Local Path |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `src-p6w1-github-openpi` | `Apache-2.0` | **Open-Card** | `https://raw.githubusercontent.com/Physical-Intelligence/openpi/main/README.md` (`HTTP 200`) | `23,254` | `content/sources/open-cards/p6w1-github-openpi.md` |
| `src-p6w1-hf-essential-rnj1` | `Apache-2.0` | **Open-Card** | `https://huggingface.co/EssentialAI/rnj-1/raw/main/README.md` (`HTTP 200`, `"private": false`, frontmatter `license: apache-2.0`) | `19,647` | `content/sources/open-cards/p6w1-hf-essential-rnj1.md` |
| `src-p606-github-deepseek-r1-mit-license` | `MIT` (norm.) | **Digest Only** | Canonical URL is GitHub HTML blob `LICENSE` page (not raw `.md` README; keeps cached HTML SHA) | — | `content/sources/digests/p606-github-deepseek-r1-mit-license.md` |
| `113` `en.wikipedia.org` pages | `CC-BY-SA-4.0` | **Digest Only** | HTML encyclopedia pages (Pass `4a` / repo convention excludes HTML dumps from `open-cards/`) | — | `content/sources/digests/*.md` |
| `22` `www.sec.gov` filings | `Public-Domain` | **Digest Only** | Multi-MB SEC EDGAR HTML filings (keeps cached filing SHA) | — | `content/sources/digests/*.md` |
| `8` `api.openalex.org` JSONs | `CC0-1.0` (norm.) | **Digest Only** | Structured API JSON payloads (keeps cached JSON SHA) | — | `content/sources/digests/*.md` |
| `3` `www.federalregister.gov` JSONs | `Public-Domain` | **Digest Only** | Structured Federal Register API JSON payloads | — | `content/sources/digests/*.md` |
| `2` CC-BY-4.0 arXiv HTML abstracts | `CC-BY-4.0` | **Digest Only** | `src-p602-arxiv-2401-12963-autort`, `src-p6w1-arxiv-2102-11174-fwp` (HTML abstract pages) | — | `content/sources/digests/*.md` |
| `1` EC API JSON + `4` gov/court HTMLs | `CC-BY-4.0` / `PD` | **Digest Only** | `ec.europa.eu` API JSON/speech, `bidenwhitehouse.archives.gov`, `courtlistener.com`, `cand.uscourts.gov`, `commerce.gov` (`null` SHA) | — | `content/sources/digests/*.md` |

### Table D — All `36` Authoritative SPDX License Normalizations (`PHASE6_LICENSE_NORMALIZATIONS`)
| Group (`Count`) | Normalized SPDX | Exact `source_id`s (All Currently `All-Rights-Reserved-Metadata-Only`) |
| :--- | :--- | :--- |
| **Wikipedia `src-p605-*` (`17`)** | `CC-BY-SA-4.0` | `src-p605-congress-altman-2023`, `src-p605-google-deepmind-ethics-2014`, `src-p605-thiel-competition-2014`, `src-p605-wiki-ai-action-plan`, `src-p605-wiki-ai-safety-institute`, `src-p605-wiki-deepseek-r1`, `src-p605-wiki-eu-ai-act`, `src-p605-wiki-exec-order-14179`, `src-p605-wiki-export-controls-china`, `src-p605-wiki-future-of-life-letter`, `src-p605-wiki-google-ai-principles-history`, `src-p605-wiki-microsoft-layoffs-2025`, `src-p605-wiki-nvidia-china-chips`, `src-p605-wiki-openai-foundation-pbc`, `src-p605-wiki-optimus-robot`, `src-p605-wiki-sb-1047`, `src-p605-wiki-universal-basic-income-tech` |
| **Wikipedia `src-p606-*` (`7`)** | `CC-BY-SA-4.0` | `src-p606-wiki-cuda`, `src-p606-wiki-fabless`, `src-p606-wiki-foundry-model`, `src-p606-wiki-high-flyer`, `src-p606-wiki-multiple-discovery`, `src-p606-wiki-pbc`, `src-p606-wiki-tesla-microarch` |
| **OpenAlex JSON `src-p606-oa-*` (`8`)** | `CC0-1.0` | `src-p606-oa-arthur-1989-increasing-returns`, `src-p606-oa-buck-2004-brook`, `src-p606-oa-david-1985-qwerty-aer`, `src-p606-oa-dosi-1982-paradigms`, `src-p606-oa-jensen-meckling-1976`, `src-p606-oa-lindholm-2008-tesla`, `src-p606-oa-nickolls-2008-cuda`, `src-p606-oa-perez-2010-paradigms` |
| **arXiv Preprint (`1`)** | `arXiv-Non-Exclusive-Distribution` | `src-p606-arxiv-deepseek-llm-2024` (verified in `.cache/raw/` HTML: `http://arxiv.org/licenses/nonexclusive-distrib/1.0/`) |
| **US White House Speech (`1`)** | `Public-Domain` | `src-p605-sullivan-scs-2022` (`bidenwhitehouse.archives.gov`) |
| **European Commission Speech (`1`)** | `CC-BY-4.0` | `src-p605-ec-vestager-ai-speech-2024` (`ec.europa.eu`) |
| **DeepSeek-R1 MIT License (`1`)** | `MIT` | `src-p606-github-deepseek-r1-mit-license` (`raw.githubusercontent.com/.../LICENSE` verified `1,064 B` MIT License) |

### Table E — OpenAlex CC0 Scholarly Citation Targets (`27` `source_kind: 'paper'` Rows Among `290`)
- **`11` arXiv Target Lookups (`citation_count === null`, via `extractScholarlyLookupKey()`)**:
  - `src-p601-arxiv-0712-3329-universal-intel` (`0712.3329`) · `src-p601-arxiv-1404-7828-schmidhuber` (`1404.7828`) · `src-p601-arxiv-1409-0575-imagenet` (`1409.0575`) · `src-p601-arxiv-1409-3215-seq2seq` (`1409.3215`) · `src-p601-arxiv-1707-06347-ppo` (`1707.06347`) · `src-p601-arxiv-1911-02150-mqa` (`1911.02150`) · `src-p601-arxiv-2405-04434-deepseek-v2` (`2405.04434`) · `src-p602-arxiv-2401-12963-autort` (`2401.12963`) · `src-p602-arxiv-2604-15483-pi07` (`2604.15483`, leave honestly `null` if unindexed) · `src-p606-arxiv-deepseek-llm-2024` (`2401.02954`) · `src-p6w1-arxiv-2102-11174-fwp` (`2102.11174`)
- **`2` Explicit Classic Non-arXiv Work Lookups (`PHASE6_EXPLICIT_OPENALEX_LOOKUPS`, live-verified OpenAlex IDs)**:
  - `src-p604-neurips-2012-alexnet` → `https://api.openalex.org/works/W3147600416?select=cited_by_count,counts_by_year,publication_year` (NeurIPS 2012, `~58,006` citations)
  - `src-p605-khan-amazon-paradox-2017` → `https://api.openalex.org/works/W3122148702?select=cited_by_count,counts_by_year,publication_year` (Yale Law Journal, `~1,284` citations)
- **`8` Already-Populated `src-p606-oa-*` Papers (Protected Untouched, `0` Missing Velocity)**:
  - `src-p606-oa-arthur-1989-increasing-returns` (`10,075`), `src-p606-oa-buck-2004-brook` (`1,024`), `src-p606-oa-david-1985-qwerty-aer` (`9,096`), `src-p606-oa-dosi-1982-paradigms` (`9,601`), `src-p606-oa-jensen-meckling-1976` (`117,569`), `src-p606-oa-lindholm-2008-tesla` (`1,789`), `src-p606-oa-nickolls-2008-cuda` (`2,572`), `src-p606-oa-perez-2010-paradigms` (`1,661`).
- **`6` Wikipedia Articles Tagged `source_kind: 'paper'` (Honestly Left `citation_count: null`)**:
  - `src-p605-wiki-deepseek-r1`, `src-p606-wiki-cuda`, `src-p606-wiki-fabless`, `src-p606-wiki-foundry-model`, `src-p606-wiki-multiple-discovery`, `src-p606-wiki-tesla-microarch`.

### Table F — All `7` Canonical Referencing Tables Indexed by `phase6-cards.ts`
`key_figures` (`180` refs), `figure_relationships` (`109` refs), `figure_stance_shifts` (`184` refs), `synthesis_findings` (`P6.*`, `116` refs), `milestones` (Ring 3B, `14` refs), `blockers` (`0` until W3), `cross_ring_mechanisms` (`0` until W3).

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase6-cards` Adapter & Unit Tests (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase6-cards.ts`
- Reuse existing helpers with zero duplication: import `computePhase3SourceIds`, `computeVelocityFromOpenAlex` from `./ring1b-cards.ts`, `computePhase4SourceIds`, `extractScholarlyLookupKey` from `./phase4-cards.ts`, and `computePhase5SourceIds` from `./phase5-cards.ts`.
- Exports:
  - `PHASE6_CARDS_USER_AGENT`
  - `PHASE6_VERBATIM_OPEN_CARD_URLS` (exact `2` Table C Apache-2.0 raw Markdown README URLs)
  - `PHASE6_LICENSE_NORMALIZATIONS` (exact `36` Table D `source_id -> normalized SPDX` entries)
  - `PHASE6_EXPLICIT_OPENALEX_LOOKUPS` (exact `2` Table E classic work IDs: `W3147600416`, `W3122148702`)
  - `computePhase6SourceIds(rootDir)` — unions source refs across `key_figures`, `figure_relationships`, `figure_stance_shifts`, `synthesis_findings` (`step_id` starting `'P6.'`), and `milestones` (linked to any `key_figures.id` OR `source_id` matching `/^src-p6/`) → **`326` sources**
  - `computePhase6CardsTargetIds(rootDir)` — deterministic `290`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3SourceIds()`, `computePhase4SourceIds()`, and `computePhase5SourceIds()`; includes `PHASE6_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase6Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase6-cards` ``
  - `renderPhase6DigestMarkdown()` — original factual Goldwater-neutral metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase6-cards` `` & zero copied copyrighted prose notice, zero `"Paper VIII"` strings, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `7` Table F tables with zero `undefined` / `[object Object]` tokens)
  - `createPhase6CardsAdapter()` and `phase6CardsAdapter` (`id: 'phase6-cards'`, `providerId: 'phase6-cards'`, `ring: '3B'`, `paperId: 'paper_7'`)
- Deterministic runtime logic:
  - Step 1: Apply `PHASE6_LICENSE_NORMALIZATIONS[src.source_id]` when present (`36` deterministic SPDX fixes).
  - Step 2: Query OpenAlex CC0 (`providerId: 'openalex'`, `maxRetries: 1`, `timeoutMs: 12_000`) ONLY for `src.source_kind === 'paper' && citationCount === null` inside the `290` targets using `extractScholarlyLookupKey(src.canonical_url)` OR `PHASE6_EXPLICIT_OPENALEX_LOOKUPS[src.source_id]` (`11` arXiv + `2` explicit classics); compute `citation_velocity_per_yr` via `computeVelocityFromOpenAlex()`; leave unindexed/Wikipedia works honestly `null`.
  - Step 3: Fetch verbatim open-cards strictly for `PHASE6_VERBATIM_OPEN_CARD_URLS` where `isPermissiveSnapshotLicense(licenseSpdx)`; write `content/sources/open-cards/<slug>.md` only when `diskSha !== snapSha` (guaranteeing `0` staged file drift on offline replay); set `storage_mode: 'full_markdown_snapshot'` and `content_sha256: snapSha`.
  - Step 4: For all remaining `288` targets, preserve verified `src.content_sha256` untouched (keeping all `285` `.cache/raw/` SHAs and `5` WAF-403 `null`s honest — zero synthetic hashes, zero WAF bypasses), render digest via `renderPhase6DigestMarkdown()`, and push to `stagedFiles` only when `diskSha !== nextSha`.

#### [NEW] `packages/pipeline/test/phase6-cards.test.ts`
- Assert both `PHASE6_VERBATIM_OPEN_CARD_URLS` target raw HTTPS `.md` URLs with permissive SPDX licenses in canonical `sources.jsonl`.
- Assert `Object.keys(PHASE6_LICENSE_NORMALIZATIONS).length === 36` and every entry maps to a canonical `sources.jsonl` row using valid SPDX strings (`isPermissiveSnapshotLicense` or `'arXiv-Non-Exclusive-Distribution'`).
- Assert `computePhase6SourceIds(REPO_ROOT).size === 326` and `computePhase6CardsTargetIds(REPO_ROOT).size === 290`, strictly disjoint from `computePhase3SourceIds()`, `computePhase4SourceIds()`, and `computePhase5SourceIds()`.
- Test `preserveCanonicalSourceEnrichments()` for `metadata_only` → `full_markdown_snapshot` (`local_path` + snapshot SHA preserved) and `metadata_only` → `structured_digest_only` + OpenAlex `citation_count`/`citation_velocity_per_yr` preservation.
- Test `renderPhase6DigestMarkdown()` across all `7` Table F tables: `>= 200B`, ownership marker, zero copyrighted prose notice, zero `"Paper VIII"`, exact `Total Linked Rows`, zero `undefined`/`[object Object]` tokens, and honest `null` SHA rendering for WAF-403 rows.

### Component 2 — Pipeline Registry & Rate Limiter (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase6CardsAdapter` from `./adapters/phase6-cards.ts`, register in `ADAPTER_REGISTRY` (`50 → 51`), add `export * from './adapters/phase6-cards.ts'`, and add `'phase6-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase6-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.

### Component 3 — Validator Passes `4aq`–`4av` Strengthening & Test Updates (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- At lines `6247` (`Pass 4aq`), `6472` (`Pass 4ar`), `6702` (`Pass 4as`), `6960` (`Pass 4at`), `7264` (`Pass 4au`), and `7374` (`Pass 4av`), replace the temporary pre-Wave-2 `row.storage_mode !== 'metadata_only'` check with the strengthened post-Wave-2 invariant:
  - Require `row.storage_mode === 'structured_digest_only' || (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))` — rejecting regression back to `'metadata_only'` AND rejecting non-permissive snapshots!
#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Add `'packages/pipeline/src/adapters/phase6-cards.ts'` to `activeFiles` at line `7764` (stale `"Paper VIII"` guard).
- Update the 6 synthetic negative test fixtures at lines `7930, 8041, 8173, 8366, 8610, 8790` from `storage_mode: 'metadata_only'` to `storage_mode: 'structured_digest_only'` (with `local_path: null`), and add an explicit negative assertion confirming Pass `4aq` rejects `'metadata_only'` regression.
- Update line `8968` (`src-p6w1-*` hygiene test) to assert `['structured_digest_only', 'full_markdown_snapshot'].includes(row.storage_mode)` AND `typeof row.local_path === 'string'` (selecting `local_path` in the SQL query at line `8941`).

### Component 4 — Live Sync Execution & Canonical Merge (`data/`, `content/`)
- Run `bun run sync phase6-cards` (fetches `2` Apache-2.0 raw READMEs + `13` OpenAlex CC0 citation records into `.cache/raw/`).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `2` open-cards, `288` digests, `36` license updates, OpenAlex hit rate across `13` targets).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`2,286` rows), writes `2` open-cards (`272 → 274`), writes `288` digests (`1,724 → 2,012`), appends `1` PRISMA log (`138 → 139`).
- Rebuild SQLite via `bun run build:db`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`2286 | 0 | 274 | 2012`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root/hub URL scan across all `2,286` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; `dup_urls === 4` exact; Pass `4a` disk SHA-256 parity across all **`274`** open-cards → **`100%`**; confirm exact **`5`** honest WAF-403 `null`-SHA rows remain `null` and `src-p601-sutton-bitter-lesson-2019` remains `http://`.
   - `V10`: Scan all **`2,012`** digests for `byteLength < 200` or `/- \*\*Total Linked Rows\*\*:\s*\`0\`/` → **`0`**.
   - Print post-normalization license totals (`159` permissive / `131` non-permissive among the `290` Phase 6 rows), OpenAlex citation hit rate across the `13` targets, and confirm `8/8` `src-p606-oa-*` stayed untouched + `0` `"Paper VIII"` strings in any digest.
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `7` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, `model-cards`, `arxiv`, `epoch-models`.
3. **Unit Tests & All `4` Certified Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase6-cards.test.ts packages/pipeline/test/phase5-cards.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`** (`1,199` models).
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`**.
   - `bun run inventory:phase5 --json` → **`unfilled_gap === 0 / 2,846`** (`Domain J = 35`).
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-6): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_6_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
