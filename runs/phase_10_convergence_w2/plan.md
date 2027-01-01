# Implementation Plan — Phase 10 Convergence Wave 2 (`phase_10_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 10 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase10-cards.ts` (mirroring `ring1b-cards.ts` and `phase4-cards.ts`..`phase9-cards.ts` rigor) to achieve **`3,583 / 3,583` (`100.0%`) global local `.md` source coverage**, **`0 / 3,583` Grade-D bare-root URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic SHAs**, **`0` `null` SHAs across Phase 10**, **`0` `R3 D1` / `R4 D2 / R5 D1` / arXiv / `R3 D2a/b` license violations** (fixing `2` genuine `R4 D2 / R5 D1` cached-HTML overclaims in exact lockstep), **`4` live `HTTP 200` verbatim permissive OSI GitHub `README.md` open-cards (`278 → 282`)**, **`647` grounded metadata-only digests (`2,654 → 3,301`)**, **`253 / 255` (`99.2%`) Phase 10 papers OpenAlex-cited (`+1` live lookup for `src-p1004-galactica-arxiv-2022` `W4320005767` + `2` pre-DOI classics Conway 1968 & Royce 1970 honestly `null`)**, **`5` total live HTTP calls in Tick 2 sync** (`4` GitHub READMEs + `1` OpenAlex work, all cached for `0`-network offline replay), strengthened Validator Passes **`4bs`–`4cb`**, `ADAPTER_REGISTRY` expansion **`80 → 81`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`19` adapters**.

Scope summary:
1. Mirror **`4` live `HTTP 200`-verified permissive OSI GitHub `README.md`s** verbatim under `content/sources/open-cards/` (`278 → 282`, `full_markdown_snapshot`, Pass `4a` exact disk SHA-256 parity; zero HTML/JSON/PDF/XHTML/CSV bloat in `open-cards/`).
2. Fix **`2` genuine `R4 D2 / R5 D1` cached-HTML license overclaims** in exact lockstep in BOTH `packages/pipeline/src/adapters/software-cohort-games-oss.ts` (`:1054`, `:1223`) AND `PHASE10_LICENSE_OVERRIDES` in `phase10-cards.ts`: `src-p1005-valkey-lf-press` (`'BSD-3-Clause' → 'All-Rights-Reserved'`) and `src-p1005-veracrypt-github` (`'Apache-2.0' → 'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'`). Keep all `649` remaining `license_spdx` labels unchanged.
3. Generate **`647` grounded, metadata-only analytical digests** under `content/sources/digests/` (`2,654 → 3,301`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `7` Ring 2C / Phase 10 referencing tables with verified column names; **`282 + 3,301 = 3,583 = 100.0%`**, using `'Ring 2C'` and `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, zero literal `'Paper VIII'` substrings to satisfy `pipeline.test.ts:8089`).
4. Preserve all **`647` digest rows' `.cache/raw/`-verified SHAs** untouched (`5,159` unique non-meta hashes across `5,278` files) and pin the `4` open-cards to exact raw README disk SHA-256; protect **`252 / 255`** pre-populated OpenAlex CC0 paper citations untouched, execute **`1` live OpenAlex lookup** for `src-p1004-galactica-arxiv-2022` (`W4320005767`, `1,577` cites → `253 / 255 = 99.2%`), and leave Conway 1968, Royce 1970, and all `396` non-paper rows honestly `null`.
5. Strengthen ALL `10` Phase 10 Validator Passes **`4bs`–`4cb`** (`packages/cli/src/validator.ts`) and `packages/cli/test/pipeline.test.ts` with directory-specific `storage_mode` + `local_path` locks; register `phase10CardsAdapter` (`80 → 81`); verify `0`-diff / `0`-staged-file-drift offline replay across **`19` adapters** plus all `8` certified inventories.

---

## Locked Decisions From `grill.md`
- **`P10-W2-Q1` (Target Scope)**: Close strictly the **`651` Phase 10-owned `null`-local sources** (`3,583 / 3,583 = 100.0%` global local `.md`), strictly preserving all `2,932` pre-existing Phase 2–9 local `.md` artifacts byte-for-byte. Export both `computePhase10SourceIds(rootDir)` (`651` canonical Phase 10 sources reused by Wave 4's `phase10-inventory.ts`) and `computePhase10CardsTargetIds(rootDir)` (`651` idempotent adapter targets, strictly disjoint from Phases 3–9).
- **`P10-W2-Q2` (Open-Cards, `2` License Fixes & Zero `"Paper VIII"`)**: Mirror strictly the `4` verified permissive OSI GitHub `README.md`s verbatim under `content/sources/open-cards/` (`278 → 282`, Pass `4a` exact disk SHA-256 parity); fix `src-p1005-valkey-lf-press` (`'All-Rights-Reserved'`) and `src-p1005-veracrypt-github` (`'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'`) in exact lockstep in BOTH `software-cohort-games-oss.ts` (`:1054`, `:1223`) AND `PHASE10_LICENSE_OVERRIDES` in `phase10-cards.ts`; keep all `649` remaining `license_spdx` labels unchanged; generate **`647` grounded metadata-only digests** (`2,654 → 3,301`, tagged ``generated deterministically by `phase10-cards` ``, using `'Ring 2C'` and `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, ZERO literal `'Paper VIII'` substrings).
- **`P10-W2-Q3` (SHA-256 Honesty & OpenAlex Citations)**: Preserve all `647` digest rows' `.cache/raw/`-verified SHAs untouched, pin the `4` verbatim open-cards to exact raw README disk SHA-256, protect all `252 / 255` pre-populated OpenAlex citations untouched, execute `1` live OpenAlex lookup for `src-p1004-galactica-arxiv-2022` (`W4320005767`, `1,577` cites → `253 / 255 = 99.2%`; `5` total live HTTP calls in Tick 2 sync = `4` GitHub READMEs + `1` OpenAlex work), keep Conway 1968 & Royce 1970 honestly `citation_count: null`, and keep all `396` non-paper rows `null`.
- **`P10-W2-Q4` (Validator Passes `4bs`–`4cb` Hardening & Tests)**: Strengthen ALL `10` Passes `4bs`–`4cb` (`packages/cli/src/validator.ts` lines `:18160, 18584, 19085, 19642, 20188, 20488, 20917, 21313, 21747, 22187`): `4bs`–`4bz` require `(mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx) && localPath.startsWith('content/sources/open-cards/'))`; `4ca` & `4cb` require `mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')`. In `packages/cli/test/pipeline.test.ts`: enroll `'packages/pipeline/src/adapters/phase10-cards.ts'` in `activeFiles` (`:8098–8121`); add negative assertions in `Pass 4bs` (`:13629–13706`), `Pass 4bw` (`:14020–14142`), and `Pass 4cb` (`:14612–14712`); tighten the Phase 10 W1 milestone test (`:14806–14913`) to assert upgraded `storage_mode`, non-empty `local_path`, and `existsSync(join(REPO_ROOT, String(src?.local_path)))`.
- **`P10-W2-Q5` (Registration, `7`-Table Index, 3-Branch Preservation Tests & `19`-Adapter Replay)**: Register `phase10CardsAdapter` (`id: 'phase10-cards'`, `providerId: 'phase10-cards'`, `ring: '2C'`, `paperId: 'paper_10'`) in `ADAPTER_REGISTRY` (`80 → 81`), add `'phase10-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, update `preserveCanonicalSourceEnrichments()` JSDoc (`staging.ts:284–289`), index all `7` Ring 2C referencing tables with verified column names, leave `blockers.yaml`, `mechanisms.yaml`, `SPEC.md`, and `content/software/*.md` strictly untouched until Wave 3, test all `3` `preserveCanonicalSourceEnrichments()` branches in `phase10-cards.test.ts`, and verify `0`-diff / `0`-drift offline replay across `19` adapters plus all `8` certified inventories.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Anti-Survivorship Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`, `R3 D2b`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); `0` `R3 D1` / `R4 D2 / R5 D1` / arXiv / `R3 D2a/b` license violations; zero copied copyrighted prose; **zero literal `'Paper VIII'` strings in any emitter or digest (`pipeline.test.ts:8089`)**; zero `"investment advice"` wording; zero synthetic/repeated-char SHAs; zero WAF-403/Cloudflare/CAPTCHA/paywall bypass; `dup_urls === 4` exact unchanged; zero local workstation `file:///` URIs.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 67` (`63/67` populated) · `80` SQL views / `81` JSON exports · `ADAPTER_REGISTRY.length`: `80 → 81`
  - `totalRecords`: `85,522` pre-merge → **`85,523` post-merge** (`+1` PRISMA log)
  - `sources === 3,583` (row count unchanged; `null_lp`: `651 → 0`; `open-cards`: `278 → 282`; `digests`: `2,654 → 3,301`)
  - `prisma_logs`: `191 → 192` (`+1` from `bun run merge <run-id> --apply`)
  - `computePhase3SourceIds() === 116` · `computePhase4SourceIds() === 652` · `computePhase5SourceIds() === 181` · `computePhase6SourceIds() === 326` · `computePhase7SourceIds() === 109` · `computePhase8SourceIds() === 219` · `computePhase9SourceIds() === 319` · `computePhase10SourceIds() === 651` (`targets === 651`)
  - `software_supply_series === 1,004` · `software_product_cohort === 296` · `policy_social_events === 216` (`31` Ring 2C `digital_ownership_consumer_law`, `0/31` `other-*`, `185` non-Ring-2C) · `milestones === 147` (`16` `src-p10*`) · `synthesis_findings === 110` (`10` `P10.*`) · `orgs === 569` · `blockers === 13` · `cross_ring_mechanisms === 10` · `forecasts === 143` · `dup_urls === 4` exact
  - Certified inventories untouched (`8/8`): `inventory:models` `0 / 17,985` · `inventory:ring1b` `0 / 1,312` · `inventory:phase4` `0 / 7,856` · `inventory:phase5` `0 / 2,846` · `inventory:phase6` `0 / 3,940` · `inventory:phase7` `0 / 1,886` · `inventory:phase8` `0 / 2,118` · `inventory:phase9` `0 / 2,499`
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_10_convergence_w3`)**: Author `content/software/README.md` master index + dedicated structured catalog/dossiers covering all `296` cohort products and `31` `pse-p1007-*` events; re-run `analyze:software-history`; reconcile all `10` `content/software/*.md` monographs to Wave 1–2 counts (`147` milestones / `16` Ring 2C, `569` orgs, `0/31` `other-government`, `253/255` OpenAlex papers cited, `4` open-cards + `647` digests); upgrade both Ring 2C→2D mechanisms in `data/synthesis/mechanisms.yaml` to **`partially_observed`** per `P10.10` §8 with verified `src-p10*` `source_ids`; couple verified `src-p10*` citations into non-Ring-2 `data/registries/blockers.yaml` (preserving `phase4-cards.ts` isolation on `ring === '2'` / `'4'` blockers); add Phase 10 Empirical Calibration Note to `SPEC.md` §9.7.
  - **Wave 4 (`phase_10_convergence_w4`)**: Build `packages/cli/src/phase10-inventory.ts` (`bun run inventory:phase10` reusing `computePhase10SourceIds()` = `651`, outputting `.md`/`.csv`/`.json`/standalone `.html`), `packages/cli/test/phase10-inventory.test.ts` locking **`unfilled_gap === 0`**, final consolidated Phase 10 Validator Pass **`4cc`** (+ negative tests in `pipeline.test.ts`), and FAIR **`0.10.0-phase10`** + full doc sync (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `packages/pipeline/src/staging.ts`).

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 10 Source Partition (`sources.jsonl`: `3,583` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `3,583` | `2,932` local / `651` `null` | `0` missing files, `0` orphans, `0` `<200B` digests, `0` `Total Linked Rows: 0` digests, `0` `'Paper VIII'` digests, `0` bare-root URLs, `dup_urls === 4`, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `278` | `278` verbatim `.md` | **`278 → 282`** after Wave 2 (`+4` Table C verified OSI GitHub `README.md`s) |
| Existing `content/sources/digests/` | `2,654` | `2,654` digest `.md` | **`2,654 → 3,301`** after Wave 2 (`+647` digests; **`282 + 3,301 = 3,583 = 100.0%`**) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner) |
| Phase 5 (`computePhase5SourceIds()`) | `181` | `181` local (`0` `null`) | Strictly untouched (`phase5-cards` owner) |
| Phase 6 (`computePhase6SourceIds()`) | `326` | `326` local (`0` `null`) | Strictly untouched (`phase6-cards` owner) |
| Phase 7 (`computePhase7SourceIds()`) | `109` | `109` local (`0` `null`) | Strictly untouched (`phase7-cards` owner) |
| Phase 8 (`computePhase8SourceIds()`) | `219` | `219` local (`0` `null`) | Strictly untouched (`phase8-cards` owner) |
| Phase 9 (`computePhase9SourceIds()`) | `319` | `319` local (`0` `null`) | Strictly untouched (`phase9-cards` owner) |
| **`null`-local: Phase 10-owned targets** | `651` | `null` → target | `100%` `metadata_only`; `651/651` `.cache/raw/` SHA-verified; `0` `null` SHAs; `0` overlap w/ P3–P9; `0` shared sources |
| **Phase 10 canonical universe (`computePhase10SourceIds()`)** | `651` | `0` already local + `651` `null` | Exact scope reused by Wave 4 `phase10-inventory.ts` |

### Table B — Prefix, Adapter, Kind, Cache Payload, License & Hygiene Breakdown of All `651` Phase 10 Targets
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`651`)** | `src-p1001`: `26` · `src-p1002`: `49` · `src-p1003`: `58` · `src-p1004`: `108` · `src-p1005`: `98` · `src-p1006`: `63` · `src-p1007`: `79` · `src-p1008`: `90` · `src-p1009`: `40` · `src-p1010`: `40` |
| **By Owning Adapter (`651`)** | `software-census-preweb`: `26` (`p1001`) · `software-census-ecosystems`: `49` (`p1002`) · `software-cohort-desktop`: `58` (`p1003`) · `software-cohort-web-ai`: `108` (`p1004`) · `software-cohort-games-oss`: `98` (`p1005`) · `software-monetization-forensics`: `63` (`p1006`) · `software-ownership-revocation`: `79` (`p1007`) · `software-release-cycles`: `90` (`p1008`) · `software-survival-methodology`: `40` (`p1009`) · `software-longevity-laws`: `40` (`p1010`) |
| **By `source_kind` (`651`)** | `paper`: `255` · `policy_doc`: `120` · `lab_blog`: `112` · `dataset`: `82` · `sec_filing`: `76` · `court_docket`: `5` · `media_interview`: `1` |
| **By `.cache/raw/` File Extension (`651`)** | `.json`: `374` · `.html`: `262` · `.pdf`: `7` · `.xhtml`: `7` · `.csv`: `1` (`651/651` matched across `5,159` unique non-meta hashes / `5,278` files; `0` missing, `0` `null`) |
| **By `storage_mode` (`651` Pre-W2 → Post-W2)** | Pre-W2: `metadata_only`: `651` → Post-W2: `full_markdown_snapshot`: **`4`** (`content/sources/open-cards/*.md`) + `structured_digest_only`: **`647`** (`content/sources/digests/*.md`) |
| **License Fixes (`2` Root-Cause Fixes, `649` Unchanged)** | `src-p1005-valkey-lf-press`: `'BSD-3-Clause' → 'All-Rights-Reserved'` (HTML footer `"Copyright © 2026 The Linux Foundation®. All rights reserved."`) · `src-p1005-veracrypt-github`: `'Apache-2.0' → 'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'` (dual TrueCrypt 3.0 + Apache-2.0; HTML `"Copyright (c) 2026 AM Crypto. All rights reserved."`). Fixed in lockstep in `software-cohort-games-oss.ts` (`:1054`, `:1223`) + `PHASE10_LICENSE_OVERRIDES`. |
| **URL, SHA & Hygiene** | `0` bare-root URLs · `dup_urls === 4` exact · `0` slug collisions (`651/651` unique `sanitizeSlug(sid.replace(/^src-/, ''), 90)`, max len `43`) · `0` unreferenced (`651/651` linked) · `0` `'Paper VIII'` hits · `0` synthetic SHAs · `0` repeated-char SHAs · `0` `R3 D1` / arXiv / `R3 D2a/b` violations (`2` `R4 D2 / R5 D1` fixes above → **`0`** post-W2) |

### Table C — All `4` Permissive Verbatim Open-Card Mirrors (`content/sources/open-cards/<slug>.md`, Pass `4a`) & Digest-Only Breakdown (`647` Rows)
| `source_id` / Group | Count | License SPDX | Payload / Verification | Action | Target Local Path |
| :--- | ---: | :--- | :--- | :--- | :--- |
| `src-p1003-adobe-brackets-eol` | `1` | `MIT` | `https://raw.githubusercontent.com/adobe/brackets/master/README.md` (`HTTP 200`, `6,933 B`, `LICENSE` MIT verified, no frontmatter, `0` `U+FFFD`/ctrl/`file:///`/`'Paper VIII'`) | **Open-Card** | `content/sources/open-cards/p1003-adobe-brackets-eol.md` |
| `src-p1005-ollama-github` | `1` | `MIT` | `https://raw.githubusercontent.com/ollama/ollama/main/README.md` (`HTTP 200`, `19,433 B`, `LICENSE` MIT verified, no frontmatter, `0` `U+FFFD`/ctrl/`file:///`/`'Paper VIII'`) | **Open-Card** | `content/sources/open-cards/p1005-ollama-github.md` |
| `src-p1005-llamacpp-github` | `1` | `MIT` | `https://raw.githubusercontent.com/ggml-org/llama.cpp/master/README.md` (`HTTP 200`, `7,221 B`, `LICENSE` MIT verified, no frontmatter, `0` `U+FFFD`/ctrl/`file:///`/`'Paper VIII'`) | **Open-Card** | `content/sources/open-cards/p1005-llamacpp-github.md` |
| `src-p1005-rethinkdb-github` | `1` | `Apache-2.0` | `https://raw.githubusercontent.com/rethinkdb/rethinkdb/main/README.md` (`HTTP 200`, `6,242 B`, `defaultBranch: main`, `LICENSE` Apache-2.0 verified, no frontmatter, `0` `U+FFFD`/ctrl/`file:///`/`'Paper VIII'`) | **Open-Card** | `content/sources/open-cards/p1005-rethinkdb-github.md` |
| `api.openalex.org/works/W*` JSONs | `252` | `CC0-1.0` | Structured API JSON payloads (incl. `80` `4ca`/`4cb`-locked `src-p1009-oa-*` / `src-p1010-oa-*`; `252/252` `.cache/raw/` SHA + citations preserved) | **Digest Only** | `content/sources/digests/*.md` |
| Non-OpenAlex API JSONs (SEC submissions, Wikipedia, Wikidata, npm, crates, ecosyste.ms, GitHub API, Zenodo, UK Parliament, etc.) | `122` | Mixed | Structured API JSON payloads (`122/122` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| SEC EDGAR 10-K / 8-K HTML filings (`www.sec.gov`) | `16` | `Public-Domain` | Large HTML regulatory filings (`34 KB–4.1 MB`; bulk HTML excluded from `open-cards/`) | **Digest Only** | `content/sources/digests/*.md` |
| Wayback Archive HTML snapshots (`web.archive.org`) | `52` | Mixed | Archived HTML snapshots (bulk HTML excluded from `open-cards/`) | **Digest Only** | `content/sources/digests/*.md` |
| Vendor, statutory, court, OSS & arXiv HTML pages (incl. `src-p1004-galactica-arxiv-2022` & corrected `valkey-lf-press` / `veracrypt-github`) | `190` | Mixed | HTML pages (`190/190` `.cache/raw/` SHA preserved; `2` `R4 D2 / R5 D1` licenses corrected in lockstep) | **Digest Only** | `content/sources/digests/*.md` |
| PDF reports & papers (incl. `src-p1008-pdf-royce-1970-waterfall`) | `7` | Mixed | Binary PDFs (`7/7` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| XHTML statutory documents | `7` | Mixed | XHTML pages (`7/7` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| CSV dataset | `1` | Mixed | CSV payload (`1/1` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| **Total** | **`651`** | `2` fixed / `649` unchanged | `651/651` real SHA-256 (`0` `null`, `0` synthetic) | **`4` open-cards / `647` digests** | `282` open-cards + `3,301` digests = **`3,583`** |

### Table D — OpenAlex CC0 Scholarly Citation Status (`255` `source_kind: 'paper'` Rows Across `src-p1001..p1010`)
| Prefix | Papers | Pre-W2 Cited & Velocity | Live W2 Lookup | Post-W2 Cited | Non-Paper (`null`) | Notes |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| `src-p1001` | `8` | `8` | `0` | `8` | `18` | Protect untouched |
| `src-p1002` | `10` | `10` | `0` | `10` | `39` | Protect untouched |
| `src-p1003` | `12` | `12` | `0` | `12` | `46` | Protect untouched |
| `src-p1004` | `15` | `14` | **`1`** | **`15`** | `93` | Live OpenAlex lookup: `src-p1004-galactica-arxiv-2022` (`arXiv:2211.09085` → `W4320005767`, `1,577` cites via `extractScholarlyLookupKey()`) |
| `src-p1005` | `14` | `14` | `0` | `14` | `84` | Protect untouched |
| `src-p1006` | `32` | `32` | `0` | `32` | `31` | Protect untouched |
| `src-p1007` | `30` | `30` | `0` | `30` | `49` | Protect untouched |
| `src-p1008` | `54` | `52` | `0` | `52` | `36` | `2` pre-DOI classics honestly `null`: `src-p1008-doc-conway-1968-committees` (*Datamation* 1968, no DOI) & `src-p1008-pdf-royce-1970-waterfall` (IEEE WESCON 1970 PDF; exclude 2021 MIT Press reprint DOI `10.7551/mitpress/12274.003.0035`) |
| `src-p1009` | `40` | `40` | `0` | `40` | `0` | Protect untouched |
| `src-p1010` | `40` | `40` | `0` | `40` | `0` | Protect untouched |
| **Total** | **`255`** | **`252`** | **`1`** | **`253` (`99.2%`)** | **`396`** | **`1` live OpenAlex HTTP call; `2` pre-DOI classics honestly `null`; `396` non-papers `null`** |

### Table E — All `7` Canonical Referencing Tables Indexed by `phase10-cards.ts`
| Table | Rows (Total / Phase 10 Scope) | Distinct Phase 10 Sources | Total Row Refs | Scope Filter & Verified Display Keys |
| :--- | ---: | ---: | ---: | :--- |
| `software_supply_series` | `1,004` / `1,004` | `50` | `1,004` | All rows (`record_id`, `registry_source`, `segment`, `period`, `metric_name`, `value`, `unit`) |
| `software_product_cohort` | `296` / `296` | `264` | `727` | All rows (`product_id`, `name`, `segment`, `release_year`, `lifecycle_status`, `ownership_revocability_tier`) |
| `policy_social_events` | `216` / `31` | `31` | `31` | `category === 'digital_ownership_consumer_law'` (`event_id`, `date`, `jurisdiction`, `docket_or_statute_id`, `legal_posture`, `summary`) |
| `milestones` | `147` / `16` | `16` | `16` | `source_id` starts with `'src-p10'` (`date`, `event_id`, `title`) |
| `synthesis_findings` | `110` / `10` | `549` | `549` | `step_id` starts with `'P10.'` (`finding_id`, `step_id`, `evidence_tier`, `title`; rendered under `### Paper XII Synthesis Findings (\`synthesis_findings\`)`) |
| `blockers` | `13` / `0` | `0` | `0` | All rows (`id`, `ring`, `name`; `0` until Wave 3 coupling) |
| `cross_ring_mechanisms` | `10` / `0` | `0` | `0` | All rows (`id`, `empirical_status`, `name`; `0` until Wave 3 coupling) |
| **Union** | — | **`651`** | — | **`100.0%` linked (`0` unreferenced, `0` `Total Linked Rows: 0` digests)** |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase10-cards` Adapter, Unit Tests & Lockstep `R4 D2 / R5 D1` Fix (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase10-cards.ts`
- Reuse existing helpers with zero duplication: import `computePhase3SourceIds`, `computeVelocityFromOpenAlex` from `./ring1b-cards.ts`, `computePhase4SourceIds`, `extractScholarlyLookupKey` from `./phase4-cards.ts`, `computePhase5SourceIds` from `./phase5-cards.ts`, `computePhase6SourceIds` from `./phase6-cards.ts`, `computePhase7SourceIds` from `./phase7-cards.ts`, `computePhase8SourceIds` from `./phase8-cards.ts`, and `computePhase9SourceIds` from `./phase9-cards.ts`.
- Exports:
  - `PHASE10_CARDS_USER_AGENT`
  - `PHASE10_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>>` (the exact `4` Table C raw GitHub `README.md` URLs)
  - `PHASE10_LICENSE_OVERRIDES: Readonly<Record<string, string>>` (`src-p1005-valkey-lf-press: 'All-Rights-Reserved'`, `src-p1005-veracrypt-github: 'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'`)
  - `computePhase10SourceIds(rootDir)` — unions source refs across `software_supply_series`, `software_product_cohort`, `policy_social_events` (`category === 'digital_ownership_consumer_law'`), `milestones` (`src-p10*`), and `synthesis_findings` (`step_id` starting `'P10.'`) → **`651` sources**
  - `computePhase10CardsTargetIds(rootDir)` — deterministic `651`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3..9SourceIds()`; includes `PHASE10_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase10Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase10-cards` ``
  - `renderPhase10DigestMarkdown()` — original factual neutral metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase10-cards` `` & zero copied copyrighted prose notice, uses `'Ring 2C'` & `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, **zero literal `'Paper VIII'` substrings**, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `7` Table E tables using verified column names with zero `undefined` / `[object Object]` tokens)
  - `createPhase10CardsAdapter()` and `phase10CardsAdapter` (`id: 'phase10-cards'`, `providerId: 'phase10-cards'`, `ring: '2C'`, `paperId: 'paper_10'`)
- Deterministic runtime logic:
  - Step 1: Apply `licenseSpdx = PHASE10_LICENSE_OVERRIDES[src.source_id] ?? src.license_spdx` (`2` fixes, `649` unchanged).
  - Step 2: Run OpenAlex CC0 lookup strictly when `src.source_kind === 'paper' && citationCount === null` (reusing `extractScholarlyLookupKey()` + `computeVelocityFromOpenAlex()`; triggers `1` live lookup for `src-p1004-galactica-arxiv-2022` → `W4320005767`, `0` calls for `252` pre-populated papers or Conway 1968 / Royce 1970).
  - Step 3: Permissive verbatim open-card branch for the `4` `PHASE10_VERBATIM_OPEN_CARD_URLS` guarded by `isPermissiveSnapshotLicense(licenseSpdx)` → writes `content/sources/open-cards/<slug>.md`, pins `content_sha256` to raw README disk SHA-256 (`Pass 4a`), sets `storage_mode: 'full_markdown_snapshot'`, pushes to `stagedFiles` only when `diskSha !== snapSha`.
  - Step 4: For the remaining `647` targets, preserve verified `.cache/raw/` `content_sha256` untouched, set `storage_mode: 'structured_digest_only'` and `local_path: relPath` (`content/sources/digests/<slug>.md`), render digest via `renderPhase10DigestMarkdown()`, push to `stagedFiles` only when `diskSha !== nextSha` (`0` staged file drift on offline replay).

#### [MODIFY] `packages/pipeline/src/adapters/software-cohort-games-oss.ts`
- Line `:1054` (`src-p1005-valkey-lf-press`): `'BSD-3-Clause'` → `'All-Rights-Reserved'`.
- Line `:1223` (`src-p1005-veracrypt-github`): `'Apache-2.0'` → `'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'`.
- Zero other edits so `software-cohort-games-oss --offline --dry-run` remains `0`-diff post-merge.

#### [NEW] `packages/pipeline/test/phase10-cards.test.ts`
- Assert `Object.keys(PHASE10_VERBATIM_OPEN_CARD_URLS)` has length `4` with the exact Table C IDs and `PHASE10_LICENSE_OVERRIDES` has length `2` (`valkey-lf-press`, `veracrypt-github`).
- Assert `computePhase10SourceIds(REPO_ROOT).size === 651` and `computePhase10CardsTargetIds(REPO_ROOT).size === 651`, strictly disjoint from `computePhase3..9SourceIds()` (`116 / 652 / 181 / 326 / 109 / 219 / 319`).
- Test **all `3` `preserveCanonicalSourceEnrichments()` replay branches**:
  1. `metadata_only` + `local_path: null` → `full_markdown_snapshot` + `open-cards/<slug>.md` with README disk SHA-256 override preserved (`src-p1005-ollama-github`).
  2. `metadata_only` + `local_path: null` + `citation_count: null` → `structured_digest_only` + `digests/...` with `.cache/raw/` SHA + OpenAlex citations preserved (`src-p1004-galactica-arxiv-2022`).
  3. `metadata_only` + `local_path: null` + fallback license → `structured_digest_only` + `digests/...` with `.cache/raw/` SHA preserved (`src-p1005-valkey-lf-press`).
- Test `renderPhase10DigestMarkdown()` across all `7` Table E tables: `>= 200B`, ownership marker, zero copied copyrighted prose notice, zero `'Paper VIII'`, exact `Total Linked Rows: 7`, `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, zero `undefined`/`[object Object]` tokens.

### Component 2 — Pipeline Registry, Rate Limiter & JSDoc (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase10CardsAdapter` from `./adapters/phase10-cards.ts`, register in `ADAPTER_REGISTRY` (`80 → 81`), add `export * from './adapters/phase10-cards.ts'`, and add `'phase10-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase10-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
#### [MODIFY] `packages/pipeline/src/staging.ts`
- Update the JSDoc comment on `preserveCanonicalSourceEnrichments()` (`:284–289`) to list `phase10-cards`.

### Component 3 — Validator Passes `4bs`–`4cb` Hardening & Test Updates (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Strengthen ALL `10` Phase 10 Passes:
  - **`4bs`–`4bz`** (`:18160`, `:18584`, `:19085`, `:19642`, `:20188`, `:20488`, `:20917`, `:21313`): require `(mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx) && localPath.startsWith('content/sources/open-cards/'))` (rejects `'metadata_only'`, missing/empty/wrong-directory `local_path`, and non-permissive `full_markdown_snapshot`).
  - **`4ca` & `4cb`** (`:21747`, `:22187`): require `mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')` (rejects `'metadata_only'`, `full_markdown_snapshot`, and missing/empty/wrong-directory `local_path`).
#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Lines `:8098–8121`: add `'packages/pipeline/src/adapters/phase10-cards.ts'` to `activeFiles` (stale `"Paper VIII"` guard).
- Add explicit negative assertions for `'metadata_only'` regression, missing/wrong-directory `local_path`, and non-permissive `full_markdown_snapshot` in **`Pass 4bs`** (`:13629–13706`), **`Pass 4bw`** (`:14020–14142`), and **`Pass 4cb`** (`:14612–14712`) (keeping all existing `4bs`–`4cb` negative tests green).
- Lines `:14806–14913`: tighten the Phase 10 W1 milestone test to assert `['structured_digest_only', 'full_markdown_snapshot'].includes(String(src?.storage_mode))`, `typeof src?.local_path === 'string' && src.local_path.length > 0`, and `existsSync(join(REPO_ROOT, String(src?.local_path)))`.

### Component 4 — Live Sync Execution & Canonical Merge (`data/`, `content/`)
- Run `bun run sync phase10-cards` (`5` outbound HTTP calls: `4` GitHub raw `README.md`s + `1` OpenAlex work lookup for `src-p1004-galactica-arxiv-2022`; stages `4` open-cards + `647` digests + `651` source updates).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `4` open-cards, `647` digests, `2` license updates, `1` citation update).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`3,583` rows), writes `4` open-cards (`278 → 282`) and `647` digests (`2,654 → 3,301`), appends `1` PRISMA log (`191 → 192`).
- Rebuild SQLite via `bun run build:db`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`3583 | 0 | 282 | 3301`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root URL scan across all `3,583` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; `dup_urls === 4` exact; Pass `4a` disk SHA-256 parity across all **`282`** open-cards → **`100%`**; confirm `0` `null` SHAs across all `651` Phase 10 rows; confirm `src-p1005-valkey-lf-press` = `'All-Rights-Reserved'` and `src-p1005-veracrypt-github` = `'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'` (`0` `R4 D2 / R5 D1` violations).
   - `V10`: Scan all **`3,301`** digests for `byteLength < 200`, `/- \*\*Total Linked Rows\*\*:\s*\`0\`/`, or literal `'Paper VIII'` → **`0`**.
   - Confirm **`253 / 255` (`99.2%`)** Phase 10 papers carry populated `citation_count` + `citation_velocity_per_yr` (`2` pre-DOI classics `src-p1008-doc-conway-1968-committees` & `src-p1008-pdf-royce-1970-waterfall` + `396` non-papers honestly `null`).
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `19` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase10-cards`, `software-census-preweb`, `software-census-ecosystems`, `software-cohort-desktop`, `software-cohort-web-ai`, `software-cohort-games-oss`, `software-monetization-forensics`, `software-ownership-revocation`, `software-release-cycles`, `software-survival-methodology`, `software-longevity-laws`, `phase9-cards`, `phase8-cards`, `phase7-cards`, `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, `epoch-models`.
3. **Unit Tests & All `8` Certified Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase10-cards.test.ts packages/pipeline/test/phase9-cards.test.ts packages/pipeline/test/software-cohort-games-oss.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`**.
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`**.
   - `bun run inventory:phase5 --json` → **`unfilled_gap === 0 / 2,846`**.
   - `bun run inventory:phase6 --json` → **`unfilled_gap === 0 / 3,940`**.
   - `bun run inventory:phase7 --json` → **`unfilled_gap === 0 / 1,886`**.
   - `bun run inventory:phase8 --json` → **`unfilled_gap === 0 / 2,118`**.
   - `bun run inventory:phase9 --json` → **`unfilled_gap === 0 / 2,499`**.
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-10): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_10_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
