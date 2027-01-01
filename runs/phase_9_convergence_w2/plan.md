# Implementation Plan — Phase 9 Convergence Wave 2 (`phase_9_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 9 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase9-cards.ts` (mirroring `ring1b-cards.ts`, `phase4-cards.ts`, `phase5-cards.ts`, `phase6-cards.ts`, `phase7-cards.ts`, and `phase8-cards.ts` rigor) to achieve **`2,931 / 2,931` (`100.0%`) global local `.md` source coverage**, **`0 / 2,931` Grade-D bare-root URLs**, **`0` unlinked or `<200B` digests (`V10`)**, **`0` synthetic SHAs**, **`0` `R3 D1` / `R4 D2 / R5 D1` license violations**, **`0` new open-cards (`278` unchanged — `0 / 318` native Markdown documents)**, **`318` grounded metadata-only digests (`2,335 → 2,653`)**, **`308 / 308` (`100.0%`) OpenAlex CC0 citations preserved**, **`316 / 316` `.cache/raw/` SHAs preserved + `2` honest WAF-403 `null` SHAs**, **`0` outbound live HTTP calls during sync**, strengthened Validator Passes **`4bl`–`4bq`**, `ADAPTER_REGISTRY` expansion **`69 → 70`**, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`14` adapters**.

Scope summary:
1. Keep `PHASE9_VERBATIM_OPEN_CARD_URLS = {}` (`278` open-cards unchanged; `0 / 318` Phase 9 sources are native Markdown — `308` OpenAlex JSON API payloads, `4` statutory/court/UN HTML web pages, and `6` Metaculus SSR HTML pages) and keep all `318` `license_spdx` labels unchanged (`CC0-1.0: 310`, `CC-BY-4.0: 1`, `All-Rights-Reserved: 7`).
2. Generate **`318` grounded, metadata-only analytical digests** under `content/sources/digests/` (`2,335 → 2,653`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `7` Ring 3D / Phase 9 referencing tables with verified column names; **`278 + 2,653 = 2,931 = 100.0%`**, using `'Ring 3D'` and `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, zero literal `'Paper VIII'` substrings to satisfy `pipeline.test.ts:8025`).
3. Preserve all **`316` `.cache/raw/`-verified SHAs** untouched (`4,324` unique non-meta hashes across `4,439` files) and keep **`src-p906-ca-sb53-2025`** (`leginfo.legislature.ca.gov`) and **`src-p906-mc-38597-us-gov-veto`** (`www.metaculus.com`) honestly `content_sha256: null` (WAF-403 gated; never bypass WAF or synthesize hashes).
4. Protect all **`308 / 308` (`100.0%`) already-populated OpenAlex CC0 paper citations & velocities** untouched (`0` redundant outbound live fetches; `10` non-paper rows remain honestly `null`; keep defensive `citationCount === null` lookup branch for future additions).
5. Strengthen ALL `6` Phase 9 Validator Passes **`4bl`–`4bq`** (`packages/cli/src/validator.ts`) and `packages/cli/test/pipeline.test.ts` to permanently reject `'metadata_only'` regression, missing/empty/non-canonical `local_path`, and non-permissive `full_markdown_snapshot`; register `phase9CardsAdapter` (`69 → 70`); verify `0`-diff / `0`-staged-file-drift offline replay across **`14` adapters**.

---

## Locked Decisions From `grill.md`
- **`P9-W2-Q1` (Target Scope)**: Close strictly the **`318` Phase 9-owned `null`-local sources** (`2,931 / 2,931 = 100.0%` global local `.md`), strictly preserving all `2,613` pre-existing Phase 2–8 local `.md` artifacts byte-for-byte. Export both `computePhase9SourceIds(rootDir)` (`318` canonical Phase 9 sources reused by Wave 4's `phase9-inventory.ts`) and `computePhase9CardsTargetIds(rootDir)` (`318` idempotent adapter targets, strictly disjoint from Phases 3–8).
- **`P9-W2-Q2` (Open-Card Boundary, Licenses & Zero `"Paper VIII"`)**: Keep `PHASE9_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {}` (`278` open-cards unchanged — zero HTML/JSON bloat in `open-cards/`); keep all `318` `license_spdx` values unchanged (`CC0-1.0: 310`, `CC-BY-4.0: 1`, `All-Rights-Reserved: 7`); generate **`318` grounded metadata-only digests** (`2,335 → 2,653`, tagged ``generated deterministically by `phase9-cards` ``, using `'Ring 3D'` and `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, ZERO literal `'Paper VIII'` substrings).
- **`P9-W2-Q3` (SHA-256 Honesty & `308/308` OpenAlex Citations)**: Preserve all `316` `.cache/raw/`-verified SHAs untouched, keep `src-p906-ca-sb53-2025` and `src-p906-mc-38597-us-gov-veto` honestly `content_sha256: null`, protect all `308 / 308` pre-populated OpenAlex citations/velocities untouched (`0` outbound HTTP calls), and retain the defensive `citationCount === null` OpenAlex lookup branch strictly for future-proofing.
- **`P9-W2-Q4` (Validator Passes `4bl`–`4bq` Hardening & Tests)**: Add `storage_mode` + non-empty `content/sources/` `local_path` locks to `Pass 4bl` (`:14551–14626`) and tighten `Passes 4bm` (`:14827–14842`), `4bn` (`:15316–15331`), `4bo` (`:15661–15676`), `4bp` (`:16044–16059`), and `4bq` (`:16850–16874`) to require `(mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx)))` AND `typeof row.local_path === 'string' && row.local_path.trim().length > 0 && row.local_path.startsWith('content/sources/')` — permanently rejecting `'metadata_only'` regression, missing/empty/non-canonical `local_path`, and non-permissive `full_markdown_snapshot`. Enroll `'packages/pipeline/src/adapters/phase9-cards.ts'` in `pipeline.test.ts:7989–8011`, add explicit `4bl`/`4bq` negative assertions, and tighten the Phase 9 W1 milestone provenance test (`:12899–12967`).
- **`P9-W2-Q5` (Registration, `7`-Table Index, Dual Preservation Tests & `14`-Adapter Replay)**: Register `phase9CardsAdapter` (`id: 'phase9-cards'`, `providerId: 'phase9-cards'`, `ring: '3D'`, `paperId: 'paper_9'`) in `ADAPTER_REGISTRY` (`69 → 70`), add `'phase9-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` and `DEFAULT_PROVIDER_LIMITS`, list `phase9-cards` in `preserveCanonicalSourceEnrichments()`'s JSDoc, index all `7` Ring 3D referencing tables with verified column names, leave `blockers.yaml`, `mechanisms.yaml`, `SPEC.md`, and `content/evolutionary-dynamics/*.md` strictly untouched until Wave 3, test BOTH `preserveCanonicalSourceEnrichments()` branches (`metadata_only + local_path: null → structured_digest_only + digests/...` AND `structured_digest_only + local_path: null → structured_digest_only + digests/p906-mc-*.md` at `staging.ts:321–332`), and verify `0`-diff / `0`-drift offline replay across `14` adapters plus all `7` certified inventories.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Neurobiological Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`, `R3 D2b`); digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); `0` `R3 D1` & `0` `R4 D2 / R5 D1` cached HTML license violations; zero copied copyrighted prose; **zero literal `'Paper VIII'` strings in any emitter or digest (`pipeline.test.ts:8025`)**; zero pop-neuroscience clichés (`triune brain`, `reptilian brain`, `lizard brain`, `dopamine detox`, `dopamine hit`, `chemical imbalance`, `cuddle hormone`, `love hormone`, `pleasure molecule`, `happy hormone`, `alpha male`, `left-brain/right-brain`, `10% of the brain`, `phrenology`); zero Goldwater-Rule clinical labels; zero `"investment advice"` wording; zero synthetic/repeated-char SHAs; **zero WAF-403/CAPTCHA/Cloudflare/paywall bypass** (`src-p906-ca-sb53-2025` and `src-p906-mc-38597-us-gov-veto` remain `content_sha256: null`); `dup_urls === 4` exact unchanged.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 67` (`61/67` populated) · `76` SQL views / `77` JSON exports · `ADAPTER_REGISTRY.length`: `69 → 70`
  - `totalRecords`: `83,277` pre-merge → **`83,278` post-merge** (`+1` PRISMA log)
  - `sources === 2,931` (row count unchanged; `null_lp`: `318 → 0`; `open-cards`: `278` unchanged; `digests`: `2,335 → 2,653`)
  - `prisma_logs`: `176 → 177` (`+1` from `bun run merge <run-id> --apply`)
  - `computePhase3SourceIds() === 116` · `computePhase4SourceIds() === 652` · `computePhase5SourceIds() === 181` · `computePhase6SourceIds() === 326` · `computePhase7SourceIds() === 109` · `computePhase8SourceIds() === 219` · `computePhase9SourceIds() === 318` (`targets === 318`)
  - `neuromodulatory_loops === 10` · `niche_construction_equilibria === 21` · `forecasts === 143` (`28` `power_equilibria_and_coordination`) · `milestones === 131` (`16` `src-p9*`) · `synthesis_findings === 100` (`6` `P9.*`) · `blockers === 13` · `cross_ring_mechanisms === 10` · `orgs === 357` · `structured_financing_deals` `include_in_net_off_bs_sum === 8`
  - Certified inventories untouched: `inventory:models` `0 / 17,985` · `inventory:ring1b` `0 / 1,312` · `inventory:phase4` `0 / 7,856` · `inventory:phase5` `0 / 2,846` · `inventory:phase6` `0 / 3,940` · `inventory:phase7` `0 / 1,886` · `inventory:phase8` `0 / 2,118`
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_9_convergence_w3`)**: Author `content/evolutionary-dynamics/README.md` master index + dedicated catalog/dossiers covering all `10` `neuromodulatory_loops` and `21` `niche_construction_equilibria`; re-run `analyze:power-equilibria` & `score-forecasts`; resync all `6` Ring 3D monographs to Wave 1–2 counts & provenance (`131` milestones / `16` Ring 3D, `357` orgs, `15/15` institutional cases linked); upgrade `mech-performative-niche-construction-power-ess` in `data/synthesis/mechanisms.yaml`; couple verified `src-p9*` citations into `data/registries/blockers.yaml` (preserving `phase4-cards.ts` isolation on `ring === '2'` blockers); add Phase 9 Empirical Calibration Note to `SPEC.md` §9.6.
  - **Wave 4 (`phase_9_convergence_w4`)**: Build `packages/cli/src/phase9-inventory.ts` (`bun run inventory:phase9` reusing `computePhase9SourceIds()` = `318`, outputting `.md`/`.csv`/`.json`/standalone `.html`), `packages/cli/test/phase9-inventory.test.ts` locking **`unfilled_gap === 0`**, final consolidated Phase 9 Validator Pass **`4br`** (+ negative tests in `pipeline.test.ts`), and FAIR **`0.9.0-phase9`** + full doc sync (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `manifest.ts`, `index.ts`, `staging.ts`).

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 9 Source Partition (`sources.jsonl`: `2,931` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `2,931` | `2,613` local / `318` `null` | `0` missing files, `0` orphans, `0` `<200B` digests, `0` `Total Linked Rows: 0` digests, `0` bare-root URLs, `dup_urls === 4`, `0` slug collisions, `0` unlinked rows |
| Existing `content/sources/open-cards/` | `278` | `278` verbatim `.md` | **`278` unchanged** after Wave 2 (`0` native Markdown documents in Phase 9) |
| Existing `content/sources/digests/` | `2,335` | `2,335` digest `.md` | **`2,335 → 2,653`** after Wave 2 (`+318` digests; **`278 + 2,653 = 2,931 = 100.0%`**) |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Phase 4 (`computePhase4SourceIds()`) | `652` | `652` local (`0` `null`) | Strictly untouched (`phase4-cards` owner) |
| Phase 5 (`computePhase5SourceIds()`) | `181` | `181` local (`0` `null`) | Strictly untouched (`phase5-cards` owner) |
| Phase 6 (`computePhase6SourceIds()`) | `326` | `326` local (`0` `null`) | Strictly untouched (`phase6-cards` owner) |
| Phase 7 (`computePhase7SourceIds()`) | `109` | `109` local (`0` `null`) | Strictly untouched (`phase7-cards` owner) |
| Phase 8 (`computePhase8SourceIds()`) | `219` | `219` local (`0` `null`) | Strictly untouched (`phase8-cards` owner) |
| **`null`-local: Phase 9-owned targets** | `318` | `null` → target | `312` `metadata_only` + `6` `structured_digest_only`; `316/316` non-null SHAs matched `.cache/raw/`; `2` honest WAF-403 `null` SHAs; `0` overlap w/ P3–P8; `0` shared sources |
| **Phase 9 canonical universe (`computePhase9SourceIds()`)** | `318` | `0` already local + `318` `null` | Exact scope reused by Wave 4 `phase9-inventory.ts` |

### Table B — Prefix, Adapter, Host, Kind, License & Hygiene Breakdown of All `318` Phase 9 Targets
| Dimension | Exact Distribution |
| :--- | :--- |
| **By Prefix (`318`)** | `src-p901`: `56` · `src-p902`: `48` · `src-p903`: `86` · `src-p904`: `48` · `src-p905`: `40` · `src-p906`: `40` |
| **By Owning Adapter (`318`)** | `evolutionary-neuromodulation`: `56` (`src-p901`) · `evolutionary-niche-framework`: `48` (`src-p902`) · `evolutionary-equilibria-ledger`: `86` (`src-p903`) · `evolutionary-accountability-audit`: `48` (`src-p904`) · `evolutionary-replicator-theory`: `40` (`src-p905`) · `evolutionary-forecasts`: `40` (`src-p906`) |
| **By Hostname (`318`)** | `api.openalex.org`: `308` · `www.metaculus.com`: `6` · `eur-lex.europa.eu`: `1` · `www.justice.gov`: `1` · `leginfo.legislature.ca.gov`: `1` · `www.un.org`: `1` |
| **By `source_kind` (`318`)** | `paper`: `308` · `dataset`: `6` · `policy_doc`: `3` · `court_docket`: `1` |
| **By `storage_mode` (`318` Pre-W2)** | `metadata_only`: `312` · `structured_digest_only`: `6` (Metaculus `All-Rights-Reserved` rows, `local_path: null`) → Post-W2: **`structured_digest_only`: `318`** (`local_path !== null` on `318/318`, `open-cards` unchanged at `278`) |
| **Licenses (`0` Rewrites)** | `CC0-1.0`: `310` (`308` OpenAlex JSON + `1` DOJ press release + `1` CA SB 53) · `CC-BY-4.0`: `1` (EUR-Lex EU AI Act) · `All-Rights-Reserved`: `7` (`1` UN Global Digital Compact + `6` Metaculus SSR) |
| **URL, SHA & Hygiene** | `0` bare-root URLs · `dup_urls === 4` exact · `0` slug collisions (`318/318` unique `sanitizeSlug()`, max len `37`) · `0` unreferenced (`318/318` referenced) · `0` `'Paper VIII'` in titles/authors/rows (`2` `synthesis_findings` mention literal `'Paper IX'`) · `316/316` non-null SHAs verified in `.cache/raw/` (`4,324` unique non-meta hashes across `4,439` files; `0` missing, `0` synthetic, `0` repeated-char) · `2` honest WAF-403 `null` SHAs (`src-p906-ca-sb53-2025`, `src-p906-mc-38597-us-gov-veto`) · `0` `R3 D1` / `R4 D2 / R5 D1` violations |

### Table C — Open-Card Boundary (`0` Native Markdown Open-Cards) & Complete Digest-Only Breakdown (`318` Rows)
| `source_id` / Group | Count | License SPDX | Payload / Cache Status | Action | Target Local Path |
| :--- | ---: | :--- | :--- | :--- | :--- |
| `api.openalex.org/works/W*` JSONs | `308` | `CC0-1.0` | Structured API JSON payloads (`308/308` `.cache/raw/` SHA + OpenAlex citations) | **Digest Only** | `content/sources/digests/*.md` |
| `src-p906-eurlex-eu-ai-act-2024` | `1` | `CC-BY-4.0` | `1,535,278 B` HTML (`eur-lex.europa.eu`, SHA `d092a2b872f13212...`, `isGovControl`) | **Digest Only** | `content/sources/digests/p906-eurlex-eu-ai-act-2024.md` |
| `src-p906-doj-google-antitrust-2024` | `1` | `CC0-1.0` | `92,036 B` HTML (`www.justice.gov`, SHA `ab08c89fc0555edd...`, `isGovControl`) | **Digest Only** | `content/sources/digests/p906-doj-google-antitrust-2024.md` |
| `src-p906-ca-sb53-2025` | `1` | `CC0-1.0` | WAF-403 XHTML (`leginfo.legislature.ca.gov`, honest `content_sha256: null`) | **Digest Only** | `content/sources/digests/p906-ca-sb53-2025.md` |
| `src-p906-un-global-digital-compact-2024` | `1` | `All-Rights-Reserved` | `56,730 B` HTML (`www.un.org`, SHA `410ae05fca995c70...`) | **Digest Only** | `content/sources/digests/p906-un-global-digital-compact-2024.md` |
| `src-p906-mc-38597-us-gov-veto` | `1` | `All-Rights-Reserved` | WAF-403 SSR (`www.metaculus.com`, honest `content_sha256: null`) | **Digest Only** | `content/sources/digests/p906-mc-38597-us-gov-veto.md` |
| `src-p906-mc-6728-oss-imo-gold` | `1` | `All-Rights-Reserved` | `488,662 B` SSR HTML (`www.metaculus.com`, SHA `1c224b9add7c88db...`) | **Digest Only** | `content/sources/digests/p906-mc-6728-oss-imo-gold.md` |
| `src-p906-mc-45465-ow-cyber-2027` | `1` | `All-Rights-Reserved` | `416,635 B` SSR HTML (`www.metaculus.com`, SHA `34881bdf6e520123...`) | **Digest Only** | `content/sources/digests/p906-mc-45465-ow-cyber-2027.md` |
| `src-p906-mc-16005-iphone-search` | `1` | `All-Rights-Reserved` | `405,698 B` SSR HTML (`www.metaculus.com`, SHA `d9e20d076a093f05...`) | **Digest Only** | `content/sources/digests/p906-mc-16005-iphone-search.md` |
| `src-p906-mc-41336-openai-price-cut` | `1` | `All-Rights-Reserved` | `580,428 B` SSR HTML (`www.metaculus.com`, SHA `109d84fb057c8772...`) | **Digest Only** | `content/sources/digests/p906-mc-41336-openai-price-cut.md` |
| `src-p906-mc-41343-nvidia-china-gpu` | `1` | `All-Rights-Reserved` | `528,777 B` SSR HTML (`www.metaculus.com`, SHA `c3a629a9e6a228c3...`) | **Digest Only** | `content/sources/digests/p906-mc-41343-nvidia-china-gpu.md` |
| **Total** | **`318`** | `310` / `1` / `7` | `316` `.cache/raw/` SHA-verified + `2` honest WAF-403 `null` SHAs | **`0` open-cards / `318` digests** | `278` open-cards + `2,653` digests = **`2,931`** |

### Table D — OpenAlex CC0 Scholarly Citation Status (`308 / 308` Papers Populated, `10` Non-Papers Honestly `null`)
| Prefix | Papers | `citation_count` Populated | `citation_velocity_per_yr` Populated | Non-Paper Rows (`null`) | Wave 2 Action |
| :--- | ---: | ---: | ---: | ---: | :--- |
| `src-p901` | `56` | `56` | `56` | `0` | Protect untouched |
| `src-p902` | `48` | `48` | `48` | `0` | Protect untouched |
| `src-p903` | `86` | `86` | `86` | `0` | Protect untouched |
| `src-p904` | `48` | `48` | `48` | `0` | Protect untouched |
| `src-p905` | `40` | `40` | `40` | `0` | Protect untouched |
| `src-p906` | `30` | `30` | `30` | `10` | Protect untouched (`3` `policy_doc` + `1` `court_docket` + `6` `dataset` = `null`) |
| **Total** | **`308`** | **`308` (`100.0%`)** | **`308` (`100.0%`)** | **`10`** | **`0` redundant live fetches; defensive `null`-cite lookup kept** |

### Table E — All `7` Canonical Referencing Tables Indexed by `phase9-cards.ts`
| Table | Rows (Total / Phase 9 Scope) | Distinct Phase 9 Sources | Total Row Refs | Scope Filter & Verified Display Keys |
| :--- | ---: | ---: | ---: | :--- |
| `neuromodulatory_loops` | `10` / `10` | `56` | `60` | All rows (`id`, `system_name`, `primary_neuromodulator_class`, `evolutionary_conservation_level`) |
| `niche_construction_equilibria` | `21` / `21` | `86` | `88` | All rows (`case_id`, `title`, `domain_scale`, `equilibrium_polarity`, `evidence_tier`) |
| `forecasts` | `143` / `28` | `24` | `28` | `forecast_domain === 'power_equilibria_and_coordination'` (`forecast_id`, `forecaster_type`, `horizon_bucket`, `probability_0_to_1`, `outcome_resolved`, `question_text`) |
| `milestones` | `131` / `16` | `16` | `16` | `source_id` starts with `'src-p9'` (`date`, `event_id`, `title`) |
| `synthesis_findings` | `100` / `6` | `318` | `318` | `step_id` starts with `'P9.'` (`finding_id`, `step_id`, `evidence_tier`, `title`; rendered under `### Paper XII Synthesis Findings (\`synthesis_findings\`)`) |
| `blockers` | `13` / `0` | `0` | `0` | All rows (`id`, `ring`, `name`; `0` until Wave 3 coupling) |
| `cross_ring_mechanisms` | `10` / `0` | `0` | `0` | All rows (`id`, `empirical_status`, `name`; `0` until Wave 3 coupling) |
| **Union** | — | **`318`** | — | **`100.0%` linked (`0` unreferenced, `0` `Total Linked Rows: 0` digests)** |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase9-cards` Adapter & Unit Tests (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase9-cards.ts`
- Reuse existing helpers with zero duplication: import `computePhase3SourceIds`, `computeVelocityFromOpenAlex` from `./ring1b-cards.ts`, `computePhase4SourceIds`, `extractScholarlyLookupKey` from `./phase4-cards.ts`, `computePhase5SourceIds` from `./phase5-cards.ts`, `computePhase6SourceIds` from `./phase6-cards.ts`, `computePhase7SourceIds` from `./phase7-cards.ts`, and `computePhase8SourceIds` from `./phase8-cards.ts`.
- Exports:
  - `PHASE9_CARDS_USER_AGENT`
  - `PHASE9_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {}` (strictly empty — `0 / 318` native Markdown documents)
  - `computePhase9SourceIds(rootDir)` — unions source refs across `neuromodulatory_loops`, `niche_construction_equilibria`, `forecasts` (`forecast_domain === 'power_equilibria_and_coordination'`), `milestones` (`src-p9*`), and `synthesis_findings` (`step_id` starting `'P9.'`) → **`318` sources**
  - `computePhase9CardsTargetIds(rootDir)` — deterministic `318`-row set invariant across pre-merge and post-merge replays: excludes `computePhase3..8SourceIds()`; includes `PHASE9_VERBATIM_OPEN_CARD_URLS`, `local_path === null && phase9Ids.has(sid)`, and existing digests containing ownership marker ``generated deterministically by `phase9-cards` ``
  - `renderPhase9DigestMarkdown()` — original factual neutral metadata-only digest (`>= 200B`, explicit ``generated deterministically by `phase9-cards` `` & zero copied copyrighted prose notice, uses `'Ring 3D'` & `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, **zero literal `'Paper VIII'` substrings**, OpenAlex citation row, accurate `Total Linked Rows >= 1`, dedicated clean formatters for all `7` Table E tables using verified column names with zero `undefined` / `[object Object]` tokens, honest `null` SHA capture notes for `src-p906-ca-sb53-2025` and `src-p906-mc-38597-us-gov-veto`)
  - `createPhase9CardsAdapter()` and `phase9CardsAdapter` (`id: 'phase9-cards'`, `providerId: 'phase9-cards'`, `ring: '3D'`, `paperId: 'paper_9'`)
- Deterministic runtime logic:
  - Step 1: Preserve all `318` `license_spdx` values unchanged (`CC0-1.0: 310`, `CC-BY-4.0: 1`, `All-Rights-Reserved: 7`).
  - Step 2: Defensive OpenAlex CC0 lookup strictly when `src.source_kind === 'paper' && citationCount === null` (reusing `extractScholarlyLookupKey()` + `computeVelocityFromOpenAlex()`; `0` outbound live OpenAlex calls triggered on the `308/308`-populated corpus).
  - Step 3: Permissive verbatim open-card branch guarded by `PHASE9_VERBATIM_OPEN_CARD_URLS` & `isPermissiveSnapshotLicense()` (triggers `0` times on the current corpus).
  - Step 4: For all `318` targets, preserve verified `.cache/raw/` `content_sha256` and honest WAF-403 `null` SHAs (`src-p906-ca-sb53-2025`, `src-p906-mc-38597-us-gov-veto`) untouched, set `storage_mode: 'structured_digest_only'` and `local_path: relPath` (`content/sources/digests/<slug>.md`), render digest via `renderPhase9DigestMarkdown()`, and push to `stagedFiles` only when `diskSha !== nextSha` (`0` staged file drift on offline replay).

#### [NEW] `packages/pipeline/test/phase9-cards.test.ts`
- Assert `Object.keys(PHASE9_VERBATIM_OPEN_CARD_URLS)` is `[]`.
- Assert `computePhase9SourceIds(REPO_ROOT).size === 318` and `computePhase9CardsTargetIds(REPO_ROOT).size === 318`, strictly disjoint from `computePhase3..8SourceIds()` (`116 / 652 / 181 / 326 / 109 / 219`).
- Test **BOTH** `preserveCanonicalSourceEnrichments()` paths relevant to Phase 9:
  1. `metadata_only` + `local_path: null` → `structured_digest_only` + `digests/...` with preserved `.cache/raw/` SHA + OpenAlex citations on paper rows, AND honest `null` SHA preserved for `src-p906-ca-sb53-2025`.
  2. `structured_digest_only` + `local_path: null` → `structured_digest_only` + `digests/p906-mc-*.md` with honest `null` SHA preserved for `src-p906-mc-38597-us-gov-veto` (`staging.ts:321–332`).
- Test `renderPhase9DigestMarkdown()` across all `7` Table E tables: `>= 200B`, ownership marker, zero copied copyrighted prose notice, zero `'Paper VIII'`, exact `Total Linked Rows: 7`, `'### Paper XII Synthesis Findings (\`synthesis_findings\`)'`, zero `undefined`/`[object Object]` tokens, and honest `null` SHA rendering for `src-p906-ca-sb53-2025` and `src-p906-mc-38597-us-gov-veto`.

### Component 2 — Pipeline Registry, Rate Limiter & JSDoc (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase9CardsAdapter` from `./adapters/phase9-cards.ts`, register in `ADAPTER_REGISTRY` (`69 → 70`), add `export * from './adapters/phase9-cards.ts'`, and add `'phase9-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase9-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
#### [MODIFY] `packages/pipeline/src/staging.ts`
- Update the JSDoc comment on `preserveCanonicalSourceEnrichments()` (`:284–289`) to list `phase9-cards`.

### Component 3 — Validator Passes `4bl`–`4bq` Hardening & Test Updates (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- Enforce the strengthened post-Wave-2 invariant across **ALL `6` Phase 9 Passes**:
  - **Add** to `Pass 4bl` (`:14551–14626`).
  - **Tighten** in `Pass 4bm` (`:14827–14842`), `Pass 4bn` (`:15316–15331`), `Pass 4bo` (`:15661–15676`), `Pass 4bp` (`:16044–16059`), and `Pass 4bq` (`:16850–16874`).
  - Exact rule: `(mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))) && typeof row.local_path === 'string' && row.local_path.trim().length > 0 && row.local_path.startsWith('content/sources/')` — permanently rejecting `'metadata_only'` regression, missing/empty/non-canonical `local_path`, and non-permissive `full_markdown_snapshot`.
#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Lines `7989–8011`: add `'packages/pipeline/src/adapters/phase9-cards.ts'` to `activeFiles` (stale `"Paper VIII"` guard).
- Add explicit negative assertions in `Pass 4bl` (`:12140–12226`) and `Pass 4bq` (`:12705–12805`) verifying rejection of `'metadata_only'` regression, missing `local_path`, and non-permissive `full_markdown_snapshot` (keeping all existing `4bl`–`4bq` negative tests green).
- Lines `12899–12967`: tighten the Phase 9 W1 milestone provenance test to assert `['structured_digest_only', 'full_markdown_snapshot'].includes(String(src?.storage_mode))`, `typeof src?.local_path === 'string' && src.local_path.length > 0`, and `existsSync(join(REPO_ROOT, String(src?.local_path)))`.

### Component 4 — Offline Sync Execution & Canonical Merge (`data/`, `content/`)
- Run `bun run sync phase9-cards` (`0` outbound live HTTP calls; stages `318` digest files + `318` source updates).
- Inspect `staging/<run-id>/report.md` (`0` schema errors, `0` conflicts, `0` open-cards, `318` digests).
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`2,931` rows), writes `318` digests (`2,335 → 2,653`), leaves `open-cards` at `278`, appends `1` PRISMA log (`176 → 177`).
- Rebuild SQLite via `bun run build:db`.

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`2931 | 0 | 278 | 2653`**.
   - `V06`: Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` → **`0` orphans, `0` missing**.
   - `V09`: Bare-root URL scan across all `2,931` rows → **`0`**; synthetic/repeated-char SHA scan → **`0`**; `dup_urls === 4` exact; Pass `4a` disk SHA-256 parity across all **`278`** open-cards → **`100%`**; confirm `src-p906-ca-sb53-2025` and `src-p906-mc-38597-us-gov-veto` remain honestly `content_sha256: null`.
   - `V10`: Scan all **`2,653`** digests for `byteLength < 200`, `/- \*\*Total Linked Rows\*\*:\s*\`0\`/`, or literal `'Paper VIII'` → **`0`**.
   - Confirm **`308 / 308` (`100.0%`)** Phase 9 papers carry populated `citation_count` + `citation_velocity_per_yr` (`10` non-papers honestly `null`).
   - Confirm `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `14` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase9-cards`, `evolutionary-neuromodulation`, `evolutionary-niche-framework`, `evolutionary-equilibria-ledger`, `evolutionary-accountability-audit`, `evolutionary-replicator-theory`, `evolutionary-forecasts`, `phase8-cards`, `phase7-cards`, `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, `epoch-models`.
3. **Unit Tests & All `7` Certified Epistemic Inventory Locks**:
   - `bun test packages/pipeline/test/phase9-cards.test.ts packages/pipeline/test/phase8-cards.test.ts packages/pipeline/test/evolutionary-forecasts.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`**.
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`**.
   - `bun run inventory:phase5 --json` → **`unfilled_gap === 0 / 2,846`**.
   - `bun run inventory:phase6 --json` → **`unfilled_gap === 0 / 3,940`**.
   - `bun run inventory:phase7 --json` → **`unfilled_gap === 0 / 1,886`**.
   - `bun run inventory:phase8 --json` → **`unfilled_gap === 0 / 2,118`**.
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-9): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_9_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
