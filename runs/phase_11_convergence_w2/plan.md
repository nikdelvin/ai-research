# Implementation Plan — Phase 11 Convergence Wave 2 (`phase_11_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 11 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase11-cards.ts` (mirroring `ring1b-cards.ts` and `phase4-cards.ts`..`phase10-cards.ts` rigor) to achieve **`4,177 / 4,177` (`100.0%`) global local `.md` source coverage**, **`0 / 4,177` Grade-D bare-root URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic SHAs**, **`590` `.cache/raw/`-verified SHAs + `4` honest WAF-403/JS `null` SHAs**, **`0` `R3 D1` / `R4 D2 / R5 D1` / arXiv / `R3 D2a/b` license violations** (fixing `1` genuine license overclaim on `src-p1105-fsl-template` `'Apache-2.0' → 'All-Rights-Reserved'` in exact lockstep), **`0` new verbatim open-cards (`282` unchanged, following `phase9-cards.ts` precedent)**, **`594` grounded metadata-only digests (`3,301 → 3,895`)**, **`214 / 214` (`100.0%`) Phase 11 papers with BOTH `citation_count` AND `citation_velocity_per_yr`** (fixing `5` `src-p1103-oa-*` velocities `11.5 / 6.5 / 14 / 8 / 102` in exact lockstep from cached `.cache/raw/openalex/2026-12-30/` JSONs), **`0` live HTTP calls in Tick 2 sync**, strengthened Validator Passes **`4cd`–`4cl`**, `ADAPTER_REGISTRY` expansion **`90 → 91`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`19` adapters**.

Scope summary:
1. Fix **`1` genuine license overclaim** in exact lockstep in BOTH `packages/pipeline/src/adapters/local-first-sovereign-resurgence.ts` (`:664`) AND `PHASE11_LICENSE_OVERRIDES` in `phase11-cards.ts`: `src-p1105-fsl-template` (`'Apache-2.0' → 'All-Rights-Reserved'`, because `getsentry/fsl.software` returns `license: null` with zero `LICENSE` file and `Apache-2.0` is solely the 2-year future conversion clause for adopting software). Keep all `593` remaining `license_spdx` labels unchanged. Keep **`PHASE11_VERBATIM_OPEN_CARD_URLS = {}`** (`282` existing open-cards unchanged; zero unlicensed `.md` or bulk HTML/JSON/PDF/XHTML/CSV dumps in `open-cards/`).
2. Generate **`594` grounded, metadata-only analytical digests** under `content/sources/digests/` (`3,301 → 3,895`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `8` Ring 2D / Phase 11 referencing tables with verified column names; **`282 + 3,895 = 4,177 = 100.0%`**, using `'Ring 2D'` and `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, zero literal `'Paper VIII'` substrings to satisfy `pipeline.test.ts:8182`).
3. Preserve all **`590` `.cache/raw/`-verified SHAs** untouched (`5,792` unique non-meta hashes across `5,933` files) and preserve all **`4` honest WAF-403/JS `null` SHAs** strictly as `null` (`src-p1109-ca-ab1921-bill`, `src-p1109-mc-14145-vscode-2030`, `src-p1109-mc-47028-agent-pi-breach`, `src-p1109-mc-20039-adobe-figma-2024`).
4. Protect **`209 / 214`** complete OpenAlex CC0 papers untouched and fix the **`5` `src-p1103-oa-*` papers missing `citation_velocity_per_yr`** (`11.5 / 6.5 / 14 / 8 / 102`) in exact lockstep in BOTH `packages/pipeline/src/adapters/ai-micro-saas-oversupply.ts` (`:920`, `:2132`) AND cached-first OpenAlex resolution in `phase11-cards.ts` (**`0` live HTTP calls**, zero temporal drift vs. `2026-12-30`, `214 / 214 = 100.0%` complete; `380` non-paper rows honestly `null`).
5. Strengthen ALL `9` Phase 11 Validator Passes **`4cd`–`4cl`** (`packages/cli/src/validator.ts`) and `packages/cli/test/pipeline.test.ts` with directory-specific `storage_mode` + `local_path` locks; register `phase11CardsAdapter` (`90 → 91`); verify `0`-diff / `0`-staged-file-drift offline replay across **`19` adapters** plus all `9` certified zero-gap inventories.

---

## Locked Decisions From `grill.md`
- **`P11-W2-Q1` (Target Scope)**: Close strictly the **`594` Phase 11-owned `null`-local sources** (`4,177 / 4,177 = 100.0%` global local `.md`), strictly preserving all `3,583` pre-existing Phase 2–10 local `.md` artifacts byte-for-byte. Export both `computePhase11SourceIds(rootDir)` (`594` canonical Phase 11 sources reused by Wave 4's `phase11-inventory.ts`) and `computePhase11CardsTargetIds(rootDir)` (`594` idempotent adapter targets, strictly disjoint from Phases 3–10).
- **`P11-W2-Q2` (Open-Cards `0`, `fsl-template` License Fix & Zero `"Paper VIII"`)**: Fix `src-p1105-fsl-template` (`'Apache-2.0' → 'All-Rights-Reserved'`) in exact lockstep in BOTH `local-first-sovereign-resurgence.ts` (`:664`) AND `PHASE11_LICENSE_OVERRIDES` in `phase11-cards.ts`; keep all `593` remaining `license_spdx` labels unchanged; keep **`PHASE11_VERBATIM_OPEN_CARD_URLS = {}`** (`282` open-cards unchanged); generate **`594` grounded metadata-only digests** (`3,301 → 3,895`, tagged ``generated deterministically by `phase11-cards` ``, using `'Ring 2D'` and `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, ZERO literal `'Paper VIII'` substrings).
- **`P11-W2-Q3` (SHA-256 Honesty & `5` `src-p1103-oa-*` Velocity Fixes)**: Preserve all `590` `.cache/raw/`-verified SHAs and all `4` honest WAF-403/JS `null` SHAs strictly untouched; fix the `5` `src-p1103-oa-*` missing `citation_velocity_per_yr` values (`11.5 / 6.5 / 14 / 8 / 102`) in exact lockstep in BOTH `ai-micro-saas-oversupply.ts` (`:920`, `:2132`) AND cached-first `.cache/raw/` OpenAlex resolution in `phase11-cards.ts` (`0` live HTTP calls, `214 / 214 = 100.0%` complete); protect `209/214` complete papers and keep all `380` non-paper rows honestly `null`.
- **`P11-W2-Q4` (Validator Passes `4cd`–`4cl` Hardening & Tests)**: Strengthen ALL `9` Passes `4cd`–`4cl` (`packages/cli/src/validator.ts` lines `:23557, 24004, 24443, 24774, 25146, 25672, 25998, 26305, 27057–27079`): `4cd`–`4cj` & `4cl` require `(mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdxOrLic) && localPath.startsWith('content/sources/open-cards/'))`; `4ck` requires `mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')`. In `packages/cli/test/pipeline.test.ts`: enroll `'packages/pipeline/src/adapters/phase11-cards.ts'` in `activeFiles` (`:8191–8200`); add negative assertions in `Pass 4cd` (`:15693–15758`), `Pass 4ch` (`:16045–16171`), `Pass 4ck` (`:16447–16535`), and `Pass 4cl` (`:16537–16623`); tighten the Phase 11 W1 milestone test (`:16682–16805`) to assert `structured_digest_only`, `content/sources/digests/` prefix, and disk existence.
- **`P11-W2-Q5` (Registration, `8`-Table Index, 4-Branch Preservation Tests & `19`-Adapter Replay)**: Register `phase11CardsAdapter` (`id: 'phase11-cards'`, `providerId: 'phase11-cards'`, `ring: '2D'`, `paperId: 'paper_11'`) in `ADAPTER_REGISTRY` (`90 → 91`), add `'phase11-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, update `preserveCanonicalSourceEnrichments()` JSDoc (`staging.ts:284–289`), index all `8` Ring 2D referencing tables with verified column names, leave `blockers.yaml`, `mechanisms.yaml`, `SPEC.md`, and `content/software/*.md` strictly untouched until Wave 3, test all `4` `preserveCanonicalSourceEnrichments()` branches + cached OpenAlex velocity resolution in `phase11-cards.test.ts`, and verify `0`-diff / `0`-drift offline replay across `19` adapters plus all `9` certified inventories.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Non-Investment-Advice / Anti-Survivorship Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`, `R3 D2b`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); `0` `R3 D1` / `R4 D2 / R5 D1` / arXiv / `R3 D2a/b` license violations; zero copied copyrighted prose; **zero literal `'Paper VIII'` strings in any emitter or digest (`pipeline.test.ts:8182`)**; zero `"investment advice"` wording; zero synthetic/repeated-char SHAs; zero WAF-403/Cloudflare/CAPTCHA/paywall bypass; `dup_urls === 4` exact unchanged; zero local workstation `file:///` URIs.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 67` (`65/67` populated) · `86` SQL views / `87` JSON exports · `ADAPTER_REGISTRY.length`: `90 → 91`
  - `totalRecords`: `87,099` pre-merge → **`87,100` post-merge** (`+1` PRISMA log)
  - `sources === 4,177` (row count unchanged; `null_lp`: `594 → 0`; `open-cards === 282`; `digests`: `3,301 → 3,895`)
  - `prisma_logs`: `204 → 205` (`+1` from `bun run merge <run-id> --apply`)
  - `computePhase3SourceIds() === 116` · `computePhase4SourceIds() === 652` · `computePhase5SourceIds() === 181` · `computePhase6SourceIds() === 326` · `computePhase7SourceIds() === 109` · `computePhase8SourceIds() === 219` · `computePhase9SourceIds() === 319` · `computePhase10SourceIds() === 651` · `computePhase11SourceIds() === 594` (`targets === 594`)
  - `saas_market_panel === 679` · `post_ai_archetypes === 9` · `software_supply_series === 1,204` (`200` `src-p1103*`) · `software_product_cohort === 296` · `forecasts === 174` (`31` `software_and_saas_evolution`) · `milestones === 163` (`16` `src-p11*`) · `synthesis_findings === 119` (`9` `P11.*`) · `orgs === 586` · `blockers === 13` · `cross_ring_mechanisms === 10` · `dup_urls === 4` exact
  - Certified inventories untouched (`9/9`): `inventory:models` `0 / 17,985` · `inventory:ring1b` `0 / 1,312` · `inventory:phase4` `0 / 7,856` · `inventory:phase5` `0 / 2,846` · `inventory:phase6` `0 / 3,940` · `inventory:phase7` `0 / 1,886` · `inventory:phase8` `0 / 2,118` · `inventory:phase9` `0 / 2,499` · `inventory:phase10` `0 / 6,488`
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_11_convergence_w3`)**: Update `content/software/README.md` to integrate all `9` Phase 11 monographs alongside Ring 2C's `12` files; author dedicated structured Ring 2D catalog covering all `40` public SaaS issuers (`+3` cohorts) & `9` `post_ai_archetypes`; re-run `analyze:saas-apocalypse` & `score-forecasts`; reconcile all `9` Ring 2D monographs to Wave 1–2 counts (`163` milestones / `16` Ring 2D, `586` orgs, `9/9` findings linked, `214/214` papers w/ citation count + velocity, `src-p1105-fsl-template` `All-Rights-Reserved`, `594` digests / `0` open-cards); promote BOTH Ring 2C→2D mechanisms in `data/synthesis/mechanisms.yaml` from `partially_observed` → **`empirically_observed`** (permitted by Pass `4cc` `:23200`) with verified `src-p11*` IDs; couple verified `src-p11*` citations into non-Ring-2 `data/registries/blockers.yaml` (preserving `phase4-cards.ts` isolation on `ring === '2'`/`'4'` blockers & Pass `4cc` `src-p10*` lock); add Phase 11 Empirical Calibration Note to `SPEC.md` §4.3C.
  - **Wave 4 (`phase_11_convergence_w4`)**: Build `packages/cli/src/phase11-inventory.ts` (`bun run inventory:phase11` reusing `computePhase11SourceIds()` = `594`, outputting `.md`/`.csv`/`.json`/standalone `.html`), `packages/cli/test/phase11-inventory.test.ts` locking **`unfilled_gap === 0`**, final consolidated Phase 11 Validator Pass **`4cm`** (+ negative tests in `pipeline.test.ts`), and FAIR **`0.11.0-phase11`** + full doc sync (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `packages/pipeline/src/staging.ts`).

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 11 Source Partition (`sources.jsonl`: `4,177` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `4,177` | `3,583` local / `594` `null` | `0` missing files, `0` orphans, `0` `<200B` digests, `0` `Total Linked Rows: 0` digests, `0` `'Paper VIII'` digests, `0` bare-root URLs, `dup_urls === 4`, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `282` | `282` verbatim `.md` | **Unchanged at `282`** (`0` new Phase 11 open-cards; `src-p1105-fsl-template` has no upstream permissive license grant) |
| Existing `content/sources/digests/` | `3,301` | `3,301` digest `.md` | **`3,301 → 3,895`** after Wave 2 (`+594` digests; **`282 + 3,895 = 4,177 = 100.0%`**) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner) |
| Phase 5 (`computePhase5SourceIds()`) | `181` | `181` local (`0` `null`) | Strictly untouched (`phase5-cards` owner) |
| Phase 6 (`computePhase6SourceIds()`) | `326` | `326` local (`0` `null`) | Strictly untouched (`phase6-cards` owner) |
| Phase 7 (`computePhase7SourceIds()`) | `109` | `109` local (`0` `null`) | Strictly untouched (`phase7-cards` owner) |
| Phase 8 (`computePhase8SourceIds()`) | `219` | `219` local (`0` `null`) | Strictly untouched (`phase8-cards` owner) |
| Phase 9 (`computePhase9SourceIds()`) | `319` | `319` local (`0` `null`) | Strictly untouched (`phase9-cards` owner) |
| Phase 10 (`computePhase10SourceIds()`) | `651` | `651` local (`0` `null`) | Strictly untouched (`phase10-cards` owner) |
| **`null`-local: Phase 11-owned targets** | `594` | `null` → digest | `585` `metadata_only` + `9` pre-W2 `structured_digest_only` Metaculus rows; `590` `.cache/raw/` SHA-verified + `4` honest WAF-403/JS `null` SHAs; `0` overlap w/ P3–P10; `0` shared sources |
| **Phase 11 canonical universe (`computePhase11SourceIds()`)** | `594` | `0` already local + `594` `null` | Exact scope reused by Wave 4 `phase11-inventory.ts` |

### Table B — Prefix, Adapter, Kind, Cache Payload, License & Hygiene Breakdown of All `594` Phase 11 Targets
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`594`)** | `src-p1101`: `41` · `src-p1102`: `154` · `src-p1103`: `34` · `src-p1104`: `64` · `src-p1105`: `81` · `src-p1106`: `67` · `src-p1107`: `67` · `src-p1108`: `40` · `src-p1109`: `46` |
| **By Owning Adapter (`594`)** | `saas-edgar-panel`: `41` (`p1101`) · `saas-benchmarks-pivots`: `154` (`p1102`) · `ai-micro-saas-oversupply`: `34` (`p1103`) · `build-vs-buy-moats`: `64` (`p1104`) · `local-first-sovereign-resurgence`: `81` (`p1105`) · `post-ai-archetypes`: `67` (`p1106`) · `platform-timing-framework`: `67` (`p1107`) · `saas-equilibrium-methodology`: `40` (`p1108`) · `software-saas-forecasts`: `46` (`p1109`) |
| **By `source_kind` (`594`)** | `paper`: `214` · `dataset`: `138` · `sec_filing`: `92` · `lab_blog`: `81` · `policy_doc`: `69` |
| **By `.cache/raw/` File Extension (`594`)** | `.json`: `324` · `.html`: `262` · `.pdf`: `1` · `.xhtml`: `1` · `.csv`: `1` · `.md`: `1` · `null` (WAF-403/JS): `4` (`590/590` non-null SHAs matched across `5,792` unique non-meta hashes / `5,933` files; `0` missing) |
| **By `storage_mode` (`594` Pre-W2 → Post-W2)** | Pre-W2: `metadata_only`: `585` + `structured_digest_only`: `9` (Metaculus `src-p1109-mc-*`) → Post-W2: `structured_digest_only`: **`594`** (`content/sources/digests/*.md`), `full_markdown_snapshot`: **`0`** (`282` existing open-cards unchanged) |
| **License Fix (`1` Root-Cause Fix, `593` Unchanged)** | `src-p1105-fsl-template`: `'Apache-2.0' → 'All-Rights-Reserved'` (`getsentry/fsl.software` GitHub API returns `license: null`, zero `LICENSE` file; `Apache-2.0` is solely the 2-year future conversion grant for adopting software). Fixed in lockstep in `local-first-sovereign-resurgence.ts:664` + `PHASE11_LICENSE_OVERRIDES`. |
| **URL, SHA & Hygiene** | `0` bare-root URLs · `dup_urls === 4` exact · `0` slug collisions (`594/594` unique `sanitizeSlug(sid.replace(/^src-/, ''), 90)`, max len `47`) · `0` unreferenced (`594/594` linked) · `0` `U+FFFD`/ctrl/local-URI/advice/`'Paper VIII'` · `0` synthetic SHAs · `0` repeated-char SHAs · `0` `R3 D1` / `R4 D2 / R5 D1` (`12` non-gov permissive HTMLs checked) / arXiv (`0` rows) / `R3 D2a/b` violations |

### Table C — Complete Payload-Type & Open-Card Audit (`0` Open-Cards, `594` Grounded Digests)
| Group | Count | License SPDX | Payload / Verification | Action | Target Local Path |
| :--- | ---: | :--- | :--- | :--- | :--- |
| `src-p1105-fsl-template` | `1` | `Apache-2.0` → **`All-Rights-Reserved`** | `.md` (`3,751 B`, `fsl.software/FSL-1.1-ALv2.template.md`); `getsentry/fsl.software` returns `license: null` & zero `LICENSE` file — unlicensed template text, not OSI-permissive | **Digest Only** | `content/sources/digests/p1105-fsl-template.md` |
| `api.openalex.org/works/W*` JSONs | `214` | `CC0-1.0` | Structured API JSON payloads (incl. `40` `4ck`-locked `src-p1108-oa-*` & `5` `src-p1103-oa-*` velocity-repaired from cached JSON; `214/214` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| `SEC EDGAR` XBRL / submissions JSONs | `40` | `Public-Domain` | Structured regulatory JSON payloads (`40/40` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| Non-OpenAlex API JSONs (GitHub API, Federal Register, EC Presscorner, HuggingFace JSONs, YC OSS, npm, etc.) | `70` | Mixed | Structured API JSON payloads (`70/70` `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| `SEC EDGAR` 10-K / 10-Q / 8-K / 20-F HTML filings | `92` | `Public-Domain` | Regulatory HTML filings (bulk HTML excluded from `open-cards/`) | **Digest Only** | `content/sources/digests/*.md` |
| Government `.gov` / `.gov.uk` / `.europa.eu` HTML pages | `12` | `Public-Domain` / `CC-BY-4.0` / `CC0-1.0` | Government HTML pages (bulk HTML excluded from `open-cards/`) | **Digest Only** | `content/sources/digests/*.md` |
| Non-gov vendor, benchmark, docs, blog & Wayback HTML pages (incl. `13` Wayback & `9` Metaculus SSR) | `158` | Mixed | HTML pages (`12` non-gov permissive HTMLs audited: `0` `R4 D2` violations; `modelcontextprotocol`, `sqlite.org`, `opensource.org`, `genai.owasp.org` verified; bulk HTML excluded from `open-cards/`) | **Digest Only** | `content/sources/digests/*.md` |
| PDF (`src-p1104-omb-m24-15-pdf`) | `1` | `Public-Domain` | Binary PDF (`336,948 B`, `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| XHTML (`src-p1104-eu-dora-32022r2554`) | `1` | `CC-BY-4.0` | Statutory XHTML (`746,866 B`, `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| CSV (`src-p1101-fred-exuseu-2018-2026`) | `1` | `Public-Domain` | Macro FX CSV (`1,950 B`, `.cache/raw/` SHA preserved) | **Digest Only** | `content/sources/digests/*.md` |
| Honest WAF-403 / JS-gate `null`-SHA rows (`src-p1109-ca-ab1921-bill`, `src-p1109-mc-14145-vscode-2030`, `src-p1109-mc-47028-agent-pi-breach`, `src-p1109-mc-20039-adobe-figma-2024`) | `4` | `CC0-1.0` / `All-Rights-Reserved` | WAF-403/JS-gated upstream (`content_sha256: null` strictly preserved; zero bypass, zero synthetic SHA) | **Digest Only** | `content/sources/digests/*.md` |
| **Total** | **`594`** | `1` fixed / `593` unchanged | `590` real SHA-256 + `4` honest `null` (`0` synthetic) | **`0` open-cards / `594` digests** | `282` open-cards + `3,895` digests = **`4,177`** |

### Table D — OpenAlex CC0 Scholarly Citation & Velocity Status (`214` `source_kind: 'paper'` Rows Across `src-p1101..p1109`)
| Prefix | Papers | Pre-W2 Cited | Pre-W2 Velocity | Cached W2 Fix | Post-W2 Cited & Velocity | Non-Paper (`null`) | Notes |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `src-p1101` | `0` | `0` | `0` | `0` | `0` | `41` | SEC EDGAR & FRED only |
| `src-p1102` | `5` | `5` | `5` | `0` | `5` | `149` | Protect untouched |
| `src-p1103` | `5` | `5` | **`0`** | **`5`** | **`5`** | `29` | Lockstep fix (`ai-micro-saas-oversupply.ts:920,2132` + cached-first `phase11-cards.ts`): `w2015355316`=`11.5`, `w2134262660`=`6.5`, `w2626931015`=`14`, `w2744045543`=`8`, `w2888230425`=`102` |
| `src-p1104` | `32` | `32` | `32` | `0` | `32` | `32` | Protect untouched |
| `src-p1105` | `32` | `32` | `32` | `0` | `32` | `49` | Protect untouched |
| `src-p1106` | `33` | `33` | `33` | `0` | `33` | `34` | Protect untouched |
| `src-p1107` | `35` | `35` | `35` | `0` | `35` | `32` | Protect untouched |
| `src-p1108` | `40` | `40` | `40` | `0` | `40` | `0` | Protect untouched |
| `src-p1109` | `32` | `32` | `32` | `0` | `32` | `14` | Protect untouched |
| **Total** | **`214`** | **`214`** | **`209`** | **`5`** | **`214` (`100.0%`)** | **`380`** | **`0` live HTTP calls; `214/214` complete count + velocity; `380` non-papers `null`** |

### Table E — All `8` Canonical Referencing Tables Indexed by `phase11-cards.ts`
| Table | Rows (Total / Phase 11 Scope) | Distinct Phase 11 Sources | Total Row Refs | Scope Filter & Verified Display Keys |
| :--- | ---: | ---: | ---: | :--- |
| `saas_market_panel` | `679` / `679` | `158` | `679` | All rows (`snapshot_id`, `ticker_or_cohort`, `period`, `period_kind`, `segment`, `era_class`, `pricing_model_type`) |
| `post_ai_archetypes` | `9` / `9` | `67` | `83` | All rows (`id`, `name`, `archetype_class`, `target_horizon_window`, `is_negative_control`) |
| `software_supply_series` | `1,204` / `200` | `26` | `200` | `source_id` starts with `'src-p11'` (`record_id`, `registry_source`, `segment`, `period`, `metric_name`, `value`, `unit`) |
| `forecasts` | `174` / `31` | `26` | `31` | `forecast_domain === 'software_and_saas_evolution'` (`forecast_id`, `forecaster_type`, `horizon_bucket`, `probability_0_to_1`, `outcome_resolved`, `question_text`) |
| `milestones` | `163` / `16` | `16` | `16` | `source_id` starts with `'src-p11'` (`date`, `event_id`, `title`) |
| `synthesis_findings` | `119` / `9` | `489` | `489` | `step_id` starts with `'P11.'` (`finding_id`, `step_id`, `evidence_tier`, `title`; rendered under `### Paper XII Synthesis Findings (\`synthesis_findings\`)`) |
| `blockers` | `13` / `0` | `0` | `0` | All rows (`id`, `ring`, `name`; `0` until Wave 3 coupling) |
| `cross_ring_mechanisms` | `10` / `0` | `0` | `0` | All rows (`id`, `empirical_status`, `name`; `0` until Wave 3 coupling) |
| **Union** | — | **`594`** | — | **`100.0%` linked (`0` unreferenced, `0` `Total Linked Rows: 0` digests)** |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase11-cards` Adapter, Unit Tests & Two Lockstep Upstream Fixes (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase11-cards.ts`
- Reuse existing helpers with zero duplication: import `computePhase3SourceIds`, `computeVelocityFromOpenAlex` from `./ring1b-cards.ts`, `computePhase4SourceIds`, `extractScholarlyLookupKey` from `./phase4-cards.ts`, `computePhase5SourceIds` from `./phase5-cards.ts`, `computePhase6SourceIds` from `./phase6-cards.ts`, `computePhase7SourceIds` from `./phase7-cards.ts`, `computePhase8SourceIds` from `./phase8-cards.ts`, `computePhase9SourceIds` from `./phase9-cards.ts`, and `computePhase10SourceIds` from `./phase10-cards.ts`.
- Exports:
  - `PHASE11_CARDS_USER_AGENT`
  - `PHASE11_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {}` (strictly empty — `src-p1105-fsl-template` lacks permissive upstream license; `282` existing open-cards preserved)
  - `PHASE11_LICENSE_OVERRIDES: Readonly<Record<string, string>> = { 'src-p1105-fsl-template': 'All-Rights-Reserved' }`
  - `computePhase11SourceIds(rootDir)` — unions source refs across `saas_market_panel`, `post_ai_archetypes`, `software_supply_series` (`src-p11*`), `forecasts` (`forecast_domain === 'software_and_saas_evolution'`), `milestones` (`src-p11*`), and `synthesis_findings` (`step_id` starting `'P11.'`) → **`594` sources**
  - `computePhase11CardsTargetIds(rootDir)` — deterministic `594`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3..10SourceIds()`; includes `PHASE11_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase11Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase11-cards` ``
  - `resolveCachedOpenAlexWorkBySha(rootDir, sha256)` — walks `.cache/raw/openalex/` (or indexes once per adapter run) to locate the SHA-256-matched cached OpenAlex JSON for zero-HTTP deterministic repair of missing `citation_velocity_per_yr` / `citation_count`
  - `renderPhase11DigestMarkdown()` — original factual neutral metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase11-cards` `` & zero copied copyrighted prose notice, uses `'Ring 2D'` & `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, **zero literal `'Paper VIII'` substrings**, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `8` Table E tables using verified column names with zero `undefined` / `[object Object]` tokens)
  - `createPhase11CardsAdapter()` and `phase11CardsAdapter` (`id: 'phase11-cards'`, `providerId: 'phase11-cards'`, `ring: '2D'`, `paperId: 'paper_11'`)
- Deterministic runtime logic:
  - Step 1: Apply `licenseSpdx = PHASE11_LICENSE_OVERRIDES[src.source_id] ?? src.license_spdx` (`1` fix on `src-p1105-fsl-template`, `593` unchanged).
  - Step 2: When `src.source_kind === 'paper' && (citationCount === null || citationVelocity === null)`: first check `resolveCachedOpenAlexWorkBySha(ctx.rootDir, contentSha256)` (triggers **`0` live HTTP calls** for the `5` `src-p1103-oa-*` papers, computing `11.5 / 6.5 / 14 / 8 / 102` via `computeVelocityFromOpenAlex()`), falling back to live OpenAlex via `extractScholarlyLookupKey()` only if cache miss; fill only missing fields (`citationCount ?? ...`, `citationVelocity ?? ...`).
  - Step 3: Permissive verbatim open-card branch guarded by `PHASE11_VERBATIM_OPEN_CARD_URLS` (empty — `0` open-cards staged, `282` untouched).
  - Step 4: For all `594` targets, preserve verified `.cache/raw/` `content_sha256` (`590`) AND honest WAF-403/JS `null` SHAs (`4`) untouched, set `storage_mode: 'structured_digest_only'` and `local_path: relPath` (`content/sources/digests/<slug>.md`), render digest via `renderPhase11DigestMarkdown()`, push to `stagedFiles` only when `diskSha !== nextSha` (`0` staged file drift on offline replay).

#### [MODIFY] `packages/pipeline/src/adapters/local-first-sovereign-resurgence.ts`
- Line `:664` (`src-p1105-fsl-template`): `'Apache-2.0'` → `'All-Rights-Reserved'`. Zero other edits so `local-first-sovereign-resurgence --offline --dry-run` remains `0`-diff post-merge.

#### [MODIFY] `packages/pipeline/src/adapters/ai-micro-saas-oversupply.ts`
- Line `:920` (`OpenAlexWork` interface): add `readonly publication_year?: number | null`.
- Line `:2132`: pass `{ cited_by_count: w.cited_by_count, publication_year: w.publication_year, counts_by_year: w.counts_by_year ? [...w.counts_by_year] : undefined }` to `computeVelocityFromOpenAlex(...)`. Zero other edits so `ai-micro-saas-oversupply --offline --dry-run` remains `0`-diff post-merge.

#### [NEW] `packages/pipeline/test/phase11-cards.test.ts`
- Assert `Object.keys(PHASE11_VERBATIM_OPEN_CARD_URLS)` has length `0` and `PHASE11_LICENSE_OVERRIDES` equals `{ 'src-p1105-fsl-template': 'All-Rights-Reserved' }`.
- Assert `computePhase11SourceIds(REPO_ROOT).size === 594` and `computePhase11CardsTargetIds(REPO_ROOT).size === 594`, strictly disjoint from `computePhase3..10SourceIds()` (`116 / 652 / 181 / 326 / 109 / 219 / 319 / 651`).
- Test cached OpenAlex velocity computation against the `5` `src-p1103-oa-*` `.cache/raw/` snapshots (`11.5 / 6.5 / 14 / 8 / 102`).
- Test **all `4` `preserveCanonicalSourceEnrichments()` replay branches**:
  1. License-corrected digest (`src-p1105-fsl-template`: `metadata_only` + `local_path: null` + fallback license → preserves `structured_digest_only`, `digests/...`, SHA, `'All-Rights-Reserved'`).
  2. Velocity-repaired OpenAlex digest (`src-p1103-oa-w2015355316`: `metadata_only` + `local_path: null` + `citation_velocity_per_yr: null` → preserves `structured_digest_only`, `digests/...`, SHA, `citation_count: 162`, `citation_velocity_per_yr: 11.5`).
  3. Pre-W2 `structured_digest_only` + `local_path: null` Metaculus replay (`staging.ts:321` branch, `src-p1109-mc-38867-openai-15m-biz` → preserves `digests/...` & SHA).
  4. Honest `null`-SHA WAF-403 Metaculus digest (`src-p1109-mc-14145-vscode-2030` → preserves `structured_digest_only`, `digests/...`, `content_sha256: null`).
- Test `renderPhase11DigestMarkdown()` across all `8` Table E tables: `>= 200B`, ownership marker, zero copied copyrighted prose notice, zero `'Paper VIII'`, exact `Total Linked Rows: 8`, `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, zero `undefined`/`[object Object]` tokens.

### Component 2 — Pipeline Registry, Rate Limiter & JSDoc (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase11CardsAdapter` from `./adapters/phase11-cards.ts`, register in `ADAPTER_REGISTRY` (`90 → 91`), add `export * from './adapters/phase11-cards.ts'`, and add `'phase11-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` (`:355–367`).
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase11-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
#### [MODIFY] `packages/pipeline/src/staging.ts`
- Update the JSDoc comment on `preserveCanonicalSourceEnrichments()` (`:284–289`) to list `phase11-cards`.

### Component 3 — Validator Passes `4cd`–`4cl` Hardening & Test Updates (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Strengthen ALL `9` Phase 11 Passes (carefully matching local variable names `row`/`spdx` vs `src`/`lic`):
  - **`4cd`–`4cj` & `4cl`** (`:23557`, `:24004`, `:24443`, `:24774`, `:25146`, `:25672`, `:25998`, `:27057–27079`): require `(mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdxOrLic) && localPath.startsWith('content/sources/open-cards/'))` (rejects `'metadata_only'`, missing/null/empty/wrong-directory `local_path`, and non-permissive `full_markdown_snapshot`).
  - **`4ck`** (`:26305`): require `mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')` (rejects `'metadata_only'`, `full_markdown_snapshot`, and missing/null/empty/wrong-directory `local_path`).
#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Lines `:8191–8200`: add `'packages/pipeline/src/adapters/phase11-cards.ts'` to `activeFiles` (stale `"Paper VIII"` guard).
- Add explicit negative assertions for `'metadata_only'` regression, missing/null/wrong-directory `local_path`, and non-permissive `full_markdown_snapshot` in **`Pass 4cd`** (`:15693–15758`), **`Pass 4ch`** (`:16045–16171`), **`Pass 4ck`** (`:16447–16535`), and **`Pass 4cl`** (`:16537–16623`) (keeping all existing `4cd`–`4cl` negative tests green).
- Lines `:16682–16805`: tighten the Phase 11 W1 milestone test to assert `src?.storage_mode === 'structured_digest_only'`, `typeof src?.local_path === 'string' && src.local_path.startsWith('content/sources/digests/')`, and `existsSync(join(REPO_ROOT, String(src?.local_path)))`.

### Component 4 — Sync Execution & Canonical Merge (`data/`, `content/`)
- Run `bun run sync phase11-cards` (`0` outbound HTTP calls; stages `594` digests + `594` source updates; `0` open-cards).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `0` open-cards, `594` digests, `1` license correction on `src-p1105-fsl-template`, `5` cached velocity repairs on `src-p1103-oa-*`, `4` honest `null` SHAs preserved).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`4,177` rows), writes `594` digests (`3,301 → 3,895`), appends `1` PRISMA log (`204 → 205`).
- Rebuild SQLite via `bun run build:db`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`4177 | 0 | 282 | 3895`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root URL scan across all `4,177` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; `dup_urls === 4` exact; Pass `4a` disk SHA-256 parity across all **`282`** open-cards → **`100%`**; confirm **`590` real SHAs + `4` honest WAF-403/JS `null` SHAs** across all `594` Phase 11 rows; confirm `src-p1105-fsl-template` = `'All-Rights-Reserved'` (`0` `R3 D1` / `R4 D2 / R5 D1` / `R3 D2a/b` violations).
   - `V10`: Scan all **`3,895`** digests for `byteLength < 200`, `/- \*\*Total Linked Rows\*\*:\s*\`0\`/`, or literal `'Paper VIII'` → **`0`**.
   - Confirm **`214 / 214` (`100.0%`)** Phase 11 papers carry BOTH populated `citation_count` AND `citation_velocity_per_yr` (`src-p1103-oa-*` = `11.5 / 6.5 / 14 / 8 / 102`; all `380` non-papers honestly `null`).
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `19` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase11-cards`, `saas-edgar-panel`, `saas-benchmarks-pivots`, `ai-micro-saas-oversupply`, `build-vs-buy-moats`, `local-first-sovereign-resurgence`, `post-ai-archetypes`, `platform-timing-framework`, `saas-equilibrium-methodology`, `software-saas-forecasts`, `phase10-cards`, `phase9-cards`, `phase8-cards`, `phase7-cards`, `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, `epoch-models`.
3. **Unit Tests & All `9` Certified Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase11-cards.test.ts packages/pipeline/test/phase10-cards.test.ts packages/pipeline/test/ai-micro-saas-oversupply.test.ts packages/pipeline/test/local-first-sovereign-resurgence.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`**.
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`**.
   - `bun run inventory:phase5 --json` → **`unfilled_gap === 0 / 2,846`**.
   - `bun run inventory:phase6 --json` → **`unfilled_gap === 0 / 3,940`**.
   - `bun run inventory:phase7 --json` → **`unfilled_gap === 0 / 1,886`**.
   - `bun run inventory:phase8 --json` → **`unfilled_gap === 0 / 2,118`**.
   - `bun run inventory:phase9 --json` → **`unfilled_gap === 0 / 2,499`**.
   - `bun run inventory:phase10 --json` → **`unfilled_gap === 0 / 6,488`**.
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-11): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_11_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
