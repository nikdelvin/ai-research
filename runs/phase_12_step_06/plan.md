# Implementation Plan — `P12.06` (Build Lens 5 (`/lens/05-corpora`) — Training Data Universe, Copyright Moats, CORE/Scolary Explorer & Scientific Field Atlas)

## Goal Description
Build Lens 5 (`/lens/05-corpora` — *Training Data Universe & E1–E5 Ledger*) as a static-deployable 5-band Obsidian Telemetry HUD route (`apps/playground/DESIGN_SYSTEM.md` §1–§7) backed by a single segregated, dictionary-interned `<= 250 KB` (`<= 256,000 B`, simulated **`193,604 B`** = `75.63%`) build-time JSON slice (`apps/playground/src/data/generated/corpora.json`) uniting all Ring 1B canonical datasets directly via `analyzeFields(DIST_DB_PATH)`, `slop-dynamics.ts`, and read-only `bun:sqlite`: Wave 1–3 training sources (`37` rows; overlap-free `69.29T` Wave 1 [`30.88T` = `44.57%` open] + `258.00T` silos = `327.29T` vs. `300T` Epoch prior), `28` scientific fields (`n=27` domain OLS `R²=0.6004/0.6244/0.5897`, `DCRI ρ=0.8307`), `23` open corpora / `42` waterfall slices / `333` mix components, `96` strict `E1–E4` usage records (Feb-2023 opacity cliff, `8` quarantined `E4` rows, unpooled `$1,500M` / `$369M` multi-yr / `$230M/yr`), `46` copyright litigation/statutory events (`7` jurisdictions, `7` modalities), `131` Common Crawl crawls (`91` pre-2022 clean-room), granularity-separated Stack Overflow (`-99.32%`) / GitHub (`+187%`) / DPI (`120`) / Imperva+Cloudflare+C2PA (`159`) / modality-slop & CTR (`21`) / `slop-dynamics.ts` (`170.16×` Model Graying MSE), `11` metadata-only book supply ceilings, `158` CORE country rollups (`sum = 16,260`) + deterministic top-`150` CORE directory (all `21/21` hubs incl. `13/13` API v3 stats-enriched), and all `335/335` Scolary tools — passing both `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions).

**`ROADMAP.md` Completion Gate**:
- Segregated `<= 250 KB` (`<= 256,000 B`) slice + 5-band Obsidian Telemetry HUD page (`DESIGN_SYSTEM.md`) with Wave 1–3 visualizer, searchable CORE `16,260` (aggregated/top-N) & Scolary sub-provider tables, open-corpus treemaps, `E1–E5` usage evidence & copyright litigation moat tracker, AI-Slopification/bot-traffic trends, and `28`-field Token × Formalization × RLVR quadrant plots, passing `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions) with `packages/cli/src/db-builder.ts`, `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` untouched.

---

## Locked Decisions From `grill.md`
- **`P12.06-Q1` (Single Dictionary-Interned `<= 256 KB` Route Slice vs. Sharding, Direct Analyzer Reuse & Locked `db-builder.ts`)**: Keep `packages/cli/src/db-builder.ts` untouched (`86` SQL / `87` JSON views) and keep `LENSES[4]` (`05-corpora`) `primaryViews[0] === 'v_corpus_universe'` (`37` rows stable in Overview) while flipping `status: 'live'`. Reuse `analyzeFields(DIST_DB_PATH)` and `slop-dynamics.ts` directly inside build-time `apps/playground/src/data/builders/corpora.ts` over read-only `bun:sqlite` (closed in `finally`), emitting **ONE** dictionary-interned static slice `apps/playground/src/data/generated/corpora.json` (simulated `193,604 B`, `<= 256,000 B`, zero extra public shards). Represent CORE's `16,260` providers via ALL `158` `v_core_provider_concentration` country rollups (`sum = 16,260`) PLUS a deterministic top-`150` directory (all `21/21` hubs incl. all `13/13` API v3 stats-enriched hubs + top `129` ROR+OpenDOAR+Geo repos, badged `150 shown of 16,260`) alongside `335/335` Scolary tools.
- **`P12.06-Q2` (Non-Overlapping Global Token Envelope, Mixed-Horizon Deal Accounting & Multi-Granularity Time-Series Separation)**: Enforce 3 strict accounting invariants: (1) keep the overlap-free `analyzeFields()` envelope (`69.29T` Wave 1 [`30.88T` = `44.57%` open] + `258.0T` silos = `327.29T` vs. `300T` Epoch prior; `20.0T` field-attributed / `30.51T` source-catalog Wave 2; `7.0T` Wave 3) cleanly separated from the non-additive `37`-source catalog (`467.13T` raw Wave 1 sum overlaps Common Crawl/WorldCat/OpenAlex — preserve honest `null` tokens on `src/base-search`, `src/scolary-directory`, `src/wave3-embodied-robotics`); (2) never pool mixed-horizon monetized deals — display `$1,500M` *Bartz* class settlement (`E3`, `settled_paid`), `$369M` multi-year cumulative (`3` `E2` deals), and `$230M/yr` annualized (`3` `E2` deals) as separate bars/categories, with `v_copyright_litigation_timeline` booking `$1,500M` once; and (3) separate cadence series strictly (`qaMonthly`: `143` SO months vs. `qaAnnual`: `70` annual rows across `5` SE sites + `github`, excluding `47` redundant SO quarterly rows; `botAnnualImperva`: `2018–2025` vs. `botMonthlyCf`: `2026-01..2026-11` vs. `botSnapshots`: C2PA/protocols/YoY).
- **`P12.06-Q3` (Metadata-Only Shadow-Library Guardrail, `E4` Forensic Quarantine & Zero-Leak Hygiene)**: Render `v_book_supply_ceilings` strictly as aggregate metadata/token counts with ZERO shadow-domain URLs, mirrors, magnets, torrents, or payload links; badge all `8` `E4_EMPIRICAL_FORENSIC` rows explicitly as `forensic_contested` citing Duan et al. (COLM 2024) MIA near-random bounds; surface the Feb 2023 Epistemic Opacity Cliff (`16` pre-LLaMA-1 `E1` vs. `25` post-LLaMA-1 open-science-only `E1`, `0` commercial frontier labs); deep-link `source_id_citation` / `source_id` references cleanly to `/lens/04-timeline?tab=sources&q=<id>`; and mechanically verify `0` `FORBIDDEN_PATTERNS` hits in `corpora.json` and built `/lens/05-corpora` assets.
- **`P12.06-Q4` (5-Band Obsidian Telemetry HUD Layout, 6 Analytical Modules & Copy-Density Contract)**: Ship `apps/playground/src/pages/lens/05-corpora.astro` + `apps/playground/src/features/corpora/` implementing all 5 bands of `DESIGN_SYSTEM.md` §6.2 & §7 with `CorporaWavesHero.tsx` (`client:load`), `CorporaBelowFoldDeck.tsx` (`client:visible` housing `FieldQuadrantChart`, `OpenCorpusTreemapChart`, `SlopBotAttritionChart`, `UsageLitigationChart`, and 5-tab `CorporaExplorerTabs`), `4`-card KPI strip, and `5`-bullet `CounterEvidenceDrawer`.
- **`P12.06-Q5` (Pure Engine, Live SQLite & `analyzeFields()` Parity, Budget & Hygiene Test Contract)**: Implement pure TS `apps/playground/src/features/corpora/corpora-engine.ts` (zero React/DOM/SQLite imports) and add `apps/playground/test/corpora-lens.test.ts` verifying `LENSES[4]` live/`v_corpus_universe` at `[0]`, exact live SQLite & `analyzeFields()`/`slop-dynamics.ts` parity, unpooled deal-horizon separation, CORE `158`-country sum `=== 16,260` + `21/21` hubs + `13/13` stats-enriched, `corpora.json <= 256,000 B` in `mkdtempSync` & live output, `0` `FORBIDDEN_PATTERNS` hits and `0` shadow-payload URLs, pure `corpora-engine.ts` filter/sort/treemap unit tests, and zero drift in `packages/cli/src/db-builder.ts`, `DESIGN_SYSTEM.md`, `data/`, `packages/`, `content/`, and `../portfolio`.

---

## Guardrails & Upstream Quirks Verified
- **Codebase Locks (`packages/cli/test/pipeline.test.ts`)**: Keep `packages/cli/src/db-builder.ts` (`86` SQL / `87` JSON views), `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched.
- **Double-Counting Overlap Guard (`training_sources` vs. Global Envelope)**: The raw sum of `wave_1_static` across `30` `training_sources` rows (`467.13T`) overlaps Common Crawl, WorldCat, and OpenAlex. Never display `467.13T` as unique supply; keep the overlap-free `analyzeFields()` envelope (`69.29T` Wave 1 [`30.88T` = `44.57%` open] + `258.00T` silos = `327.29T`) as the primary metric and label `training_sources` explicitly as non-additive catalog entries (preserving honest `null`s on `src/base-search`, `src/scolary-directory`, `src/wave3-embodied-robotics`).
- **Mixed-Horizon Deal Accounting**: Never sum `$1,500M` (`settled_paid` class action), `$369M` (multi-year cumulative licenses), and `$230M/yr` (annualized recurring rates) into a single pooled bar.
- **Multi-Granularity Time-Series Separation**: Exclude the `47` redundant quarterly Stack Overflow rows from mixed axes; keep `qaMonthly` (`143` months) separate from `qaAnnual` (`70` rows across `5` SE sites + `github`); keep `botAnnualImperva` (`2018–2025`), `botMonthlyCf` (`2026-01..2026-11`), and `botSnapshots` (C2PA / protocols / YoY) on distinct axes.
- **Shadow-Library Metadata-Only & `E4` Quarantine (`AGENTS.md` §4)**: Never emit shadow-library URLs, mirrors, magnets, `.torrent`, `/md5/`, `/download/`, or `/book/` links; badge all `8` `E4_EMPIRICAL_FORENSIC` rows as `forensic_contested` citing Duan et al. (COLM 2024).
- **CORE Stats Sparsity Disclosure**: Only `13 / 16,260` CORE hubs carry API v3 `metadata_count`/`fulltext_count` (`243.85M` / `14.91M`), and `3,954` (`24.3%`) rows map to `country_iso2 = 'UNKNOWN'`. Disclose both explicitly in chart subtitles, table header badges, and Band 5.
- **Compile-Time & Client-Side Safety**: `.astro` and `.tsx` modules import ONLY `import type` from `@data/builders/corpora` and static JSON from `@data/generated/corpora.json` (never import `bun:sqlite`, `packages/cli/src/ring1b-field-analysis.ts`, or `packages/cli/src/slop-dynamics.ts` into client React bundles). Every chart widget renders inside `HudChart` (ErrorBoundary + fixed `min-height` + `ResizeObserver` + PNG/CSV export) with URL-synced `URLSearchParams` (zero global store).
- **Visual, Legibility & Copy Density (`DESIGN_SYSTEM.md` §1.1, §4.2, §7)**: `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges; `.font-mono-tabular` on all KPIs, axes, tables, `ρ`/`p`/`R²`; zero CRT/rain overlays; copy budgets (`<= 22` words header thesis, `<= 8` words KPI sub-label, `<= 16` words chart subtitle, `<= 15` words/cell, `3–5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets); zero external CDNs, zero local workstation paths, zero portfolio PII.
- **Biome `2.6.12` & Strict TS**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, `useImportType: error`, `useNodejsImportProtocol: error`, no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width.

---

## Proposed Changes

### Component 1 — Build-Time Segregated Corpora Pipeline (`apps/playground/src/data/builders/`, `scripts/`, `config/`)
#### [NEW] `apps/playground/src/data/builders/corpora.ts`
- Export compact dictionary-interned types (`CorporaMeta`, `CorporaDicts`, `TrainingSourceTuple`, `CommonCrawlTuple`, `CoreCountryTuple`, `CoreTopTuple`, `ScolaryTuple`, `OpenCorpusTuple`, `OpenWaterfallTuple`, `OpenMixTuple`, `UsageEvidenceTuple`, `LitigationTuple`, `FieldTuple`, `BookCeilingTuple`, `QaMonthlyTuple`, `QaAnnualTuple`, `BotImpervaTuple`, `BotMonthlyCfTuple`, `BotSnapshotTuple`, `DpiTuple`, `SlopModTuple`, `SlopSimTuple`, `CorporaDealBuckets`, `CorporaPayload`).
- Implement `buildCorporaData(paths?: { readonly dbPath?: string }): CorporaPayload`:
  - Opens `new Database(dbPath, { readonly: true })` (closed in `finally`).
  - Calls `analyzeFields(dbPath)` directly for `globalReconciliation`, `fields` (`28`), `partialVarianceDecompositions` (`27_domain_fields`), `correlations` (`27_domain_fields` × `log10_eval_rows`), `top5VsNonTop5`, and `counterEvidence`.
  - Calls `simulateSlopDynamics()`, `computeStepReliabilityCurve([1,5,10,25,50,100], 0.95 | 0.98)`, `computeCheckpointedReliability(50, 0.95, 5, 2)`, and `computeMcpCompressionGain(50, 5, 0.98)` directly from `packages/cli/src/slop-dynamics.ts`.
  - Projects `dicts` (`waves`, `classes`, `access`, `licenses`, `coreCats`, `scolCats`, `scolFields`, `orgs`, `stages`, `statuses`, `corpora`, `dedups`, `modalities`, `postures`) and compact tuples matching the verified `193,604 B` dry-run layout.
  - Builds `dealBuckets`: `{ settledUsdM: 1500, multiYearCumulativeUsdM: 369, annualizedUsdM: 230, settledCount: 1, multiYearCount: 3, annualizedCount: 3 }` — strictly unpooled.
  - Verifies CORE invariants at build time: `sum(coreCountries.totalProviders) === 16260`, `coreTop150` includes all `21/21` `global_or_subject_hub`s and all `13/13` stats-enriched hubs (plus top `129` ROR+OpenDOAR+Geo repos), deterministic sort (`metadata_count IS NOT NULL` → `metadata_count DESC` → `hub` → `ROR+OpenDOAR+Geo` → `ROR+OpenDOAR` → `ROR` → `record_id ASC`).
  - Strips/omits `metadata_stats_url` from `books` (`v_book_supply_ceilings`) so zero shadow-library domains or links ever enter `corpora.json`.
  - Populates `meta` (`trainingSourceCount: 37`, `coreTotalCount: 16260`, `coreStatsEnrichedCount: 13`, `coreHubCount: 21`, `coreShownCount: 150`, `coreCountryCount: 158`, `coreUnknownCountryCount: 3954`, `scolaryCount: 335`, `openCorporaCount: 23`, `openSliceCount: 42`, `openMixCount: 333`, `usageCount: 96`, `usagePreLlama1E1: 16`, `usagePostLlama1E1: 25`, `usageE4Count: 8`, `litigationCount: 46`, `litigationJurisdictions: 7`, `commonCrawlCount: 131`, `commonCrawlPre2022Count: 91`, `fieldCount: 28`, `zeroBenchmarkFieldCount: 6`, `bookCeilingCount: 11`, `qaMonthlyCount: 143`, `qaAnnualCount: 70`, `dpiCount: 120`, `botCount: 159`).

#### [MODIFY] `apps/playground/scripts/build-data.ts`
- Import `buildCorporaData` from `../src/data/builders/corpora.ts`, invoke it, and emit `writeGeneratedSlice(GENERATED_DATA_DIR, 'corpora.json', corpora)` into the `slices` array logged in `slice-budget.json`.

#### [MODIFY] `apps/playground/src/config/lenses.ts`
- Flip `LENSES[4]` (`slug: '05-corpora'`) from `status: 'planned'` to `status: 'live'`, retaining `primaryViews: ['v_corpus_universe', 'v_field_token_budgets', 'v_training_usage_ledger']` (`primaryViews[0] === 'v_corpus_universe'` keeps Overview `primaryViewRows: 37`).

---

### Component 2 — Lens 5 Feature Slice (`apps/playground/src/features/corpora/`)
#### [NEW] `apps/playground/src/features/corpora/url-state.ts`
- Allowlist-validated `URLSearchParams` reader/writer (mirroring `timeline/url-state.ts`) for `heroMode` (`waves|envelope|books`), `quadX` (`wave1|wave1_rlvr|dcri`), `quadY` (`evals|benchmarks|saturated|frontier`), `corpus` (selected open corpus slug for treemap zoom/filter), `slopView` (`cc|bots|qa|graying`), `govView` (`cliff|moat|deals`), `tab` (`fields|usage|litigation|core|scolary`), `coreMode` (`countries|top150`), `q`, `tier`, `modality`, `country`, `scolCat`, `sort`, using `window.history.replaceState` with zero global store.

#### [NEW] `apps/playground/src/features/corpora/corpora-engine.ts`
- Pure deterministic TS module (zero React/DOM/SQLite imports, directly unit-tested in `corpora-lens.test.ts`):
  - Dictionary unpackers (`unpackTrainingSources`, `unpackFields`, `unpackOpenMixes`, `unpackUsage`, `unpackLitigation`, `unpackCoreCountries`, `unpackCoreTop`, `unpackScolary`, `unpackBooks`).
  - `buildOpenCorpusTreemap(corpora, mixes, dicts, selectedCorpusId)` computing hierarchical treemap nodes across all `23` corpora / `42` slices / `333` components (latest/primary slice per corpus by default, drill-down into all slices when a corpus is selected).
  - Filter & sort engines (`filterFields`, `filterUsage`, `filterLitigation`, `filterCoreCountries`, `filterCoreTop`, `filterScolary`) + `computeOpacityCliffSummary(usage)` + `computeLitigationModalityMatrix(litigation)` + `buildCorporaCsvRows()` + `formatCompactTokens()`.
  - Safe deep-link builder `sourceArchiveHref(sourceId)` → `/lens/04-timeline?tab=sources&q=<encoded>`.

#### [NEW] `apps/playground/src/features/corpora/CorporaWavesHero.tsx`
- Full-width `HudChart` (`client:load`, `heightPx={400}`), URL-synced `?heroMode=waves|envelope|books`:
  - `waves`: 3-Wave transition visual (`Wave 1` overlap-free `69.29T` public + `258T` silos, `Wave 2` `20T` field-attributed RLVR [`30.51T` catalog], `Wave 3` `7T` telemetry + compact `p^n` unverified vs. `k=5` checkpointed `89.0%` & MCP `90.4%` callout chip).
  - `envelope`: Global Envelope waterfall reconciling `327.29T` (`OpenAlex 2.01T`, `Code 4.86T`, `BioSeq 5.02T`, `Patents 1.20T`, `Legal/SEC 0.37T`, `CC filtered 37.13T`, `WorldCat 18.70T`, `Silos 258T`) vs. `300T` Epoch AI prior (`100T–1,000T`) and `8` `E1` open-corpus reference proxies.
  - `books`: Metadata-only Book Supply Ceilings (`low`/`mid`/`high` error-range bars across `11` entries: WorldCat `18.7T`, Google Books `4.4T`, shadow aggregate `3.3T` + Sci-Hub `0.76T`, IA, HathiTrust PD `0.37T`, Gutenberg `0.008T`, Books3 `0.027T` — zero shadow URLs).

#### [NEW] `apps/playground/src/features/corpora/FieldQuadrantChart.tsx`
- Interactive `28`-field ECharts scatter/quadrant (`heightPx={380}`): URL-synced `?quadX=wave1|wave1_rlvr|dcri` × `?quadY=evals|benchmarks|saturated|frontier`, bubble color by `parentGroup`, Top-5 ring highlights, median quadrant `markLine`s, tooltip showing `F`/`R`/`W`/`DCRI`, Wave 1 & Wave 2 tokens, eval rows, and saturation. Compact inline `R²` readout bar sourced live from `fieldStats.pv` (`R²=0.600–0.624`, Wave 1 alone `0.020–0.055`, `DCRI ρ=0.831`).

#### [NEW] `apps/playground/src/features/corpora/OpenCorpusTreemapChart.tsx`
- Interactive ECharts treemap (`heightPx={380}`) across all `23` open corpora / `42` `v_open_corpus_waterfall` slices / `333` `open_corpus_mixes` components, dropdown/chip synced to `?corpus=`, highlighting the Cross-Snapshot Dedup Illusion (`FineWeb 36T→15T→4T`, `DCLM 240T→3.8T→1T`) and `0.464T` Open-License Scarcity Cliff (`Common Pile v0.1`).

#### [NEW] `apps/playground/src/features/corpora/SlopBotAttritionChart.tsx`
- 4-mode `HudChart` (`heightPx={360}`), URL-synced `?slopView=cc|bots|qa|graying`:
  - `cc`: Common Crawl `131` crawls (`fetch_success%`, `fetch_denied%`, `fetch_skipped%`, `eng_share%`, vertical `2022-11` clean-room split).
  - `bots`: Imperva `2018–2025` annual series separated cleanly from Cloudflare `2026` monthly HTML/all-HTTP bots (`59.75%` Dec snapshot) + compact C2PA (`29→442`, `3.05%` L2) & `robots.txt`/`Content-Signals`/`MCP 0.80%` strip.
  - `qa`: Dual-cadence clean view — Stack Overflow `143` monthly series (`-99.32%`, `105,740 → 714`) toggleable to annual `5`-site SE substitutability gradient (`SO 1.56% < Sec 7.60% < Math 12.26% < Physics 14.92% < Cooking 19.59%`) + GitHub `+187%` surge.
  - `graying`: `slop-dynamics.ts` `t=0..20` MSE curves (`Shumailov 21.00`, `Gerstgrasser 1.5984` < `1.6449` asymptote, `Model Graying 99.25`, `Verified Fresh 0.58` = `170.2×` ratio).

#### [NEW] `apps/playground/src/features/corpora/UsageLitigationChart.tsx`
- 3-mode `HudChart` (`heightPx={360}`), URL-synced `?govView=cliff|moat|deals`:
  - `cliff`: Stacked bar comparing pre-LLaMA-1 (`<= 2023-02-27`, `16` `E1`) vs. post-LLaMA-1 (`25` open-science-only `E1`, `0` commercial frontier labs) alongside `E2`/`E3`/`E4` (`8` `forensic_contested` hatched/badged).
  - `moat`: `7`-modality stacked horizontal bar (`constraining` / `mixed` / `accelerating`) proving `0` accelerating merits rulings in `music_audio`, `legal_database`, and `news_journalism` across `46` events (`7` jurisdictions).
  - `deals`: Strictly unpooled 3-horizon chart (`$1,500M` *Bartz* class settlement [`E3`], `$369M` multi-year cumulative [`3` `E2`], `$230M/yr` annualized [`3` `E2`]) with inline disclosure forbidding horizon summation.

#### [NEW] `apps/playground/src/features/corpora/CorporaExplorerTabs.tsx`
- URL-synced `5`-tab searchable/sortable explorer (`?tab=fields|usage|litigation|core|scolary`) with `<= 15`-word cells, `30`-row pagination, RFC-4180 CSV export, and `/lens/04-timeline?tab=sources&q=<id>` source deep links:
  - `fields` (`28` rows): `F/R/W/DCRI`, Wave 1/2/3, Open%, Eval rows, Saturated, Max%.
  - `usage` (`96` rows): Tier filter (`E1/E2/E3/E4`), explicit `forensic_contested` quarantine badge on `E4`, unpooled deal column (`USD M` w/ horizon tag).
  - `litigation` (`46` rows): Modality & country filters (`US/EU/DE/GB/JP/IN/CN`), posture, direction badge, docket ID, single-booked `$1,500M`.
  - `core` (`158` countries + top-`150` directory toggle): Explicit header badge `Showing top 150 of 16,260 (21/21 hubs · 13/13 stats-enriched · 3,954 UNKNOWN country)`.
  - `scolary` (`335` rows): Category & field filters, free/OSS badges, external HTTPS homepage (`rel="noopener noreferrer"`).

#### [NEW] `apps/playground/src/features/corpora/CorporaBelowFoldDeck.tsx`
- Composable `client:visible` container holding Row 2 (`FieldQuadrantChart` + `OpenCorpusTreemapChart`), Row 3 (`SlopBotAttritionChart` + `UsageLitigationChart`), and Band 4 (`CorporaExplorerTabs`) inside fixed `min-height` containers (zero CLS).

---

### Component 3 — Dedicated Astro Route, Tests & ROADMAP Gate
#### [NEW] `apps/playground/src/pages/lens/05-corpora.astro`
- Full 5-band Obsidian Telemetry HUD route importing `corpora.json`, `overview.json`, and `search-index.json`:
  - **Band 1 (`LensHeader`)**: `ringLabel="Ring 1B"`, `paper="Paper II"`, `status="live"`, `stepId="P12.06"`, `<= 22`-word thesis: `Wave 1 totals 69.29T public tokens (+258T silos); DCRI predicts capability (ρ=0.831) as bots hit 59.8% and E1 disclosures vanish.`
  - **Band 2 (`LensKpiStrip`)**: `4` corner-bracketed cards (`Wave 1 + Silos` `327.3T` [`69.29T public · 44.6% open · +9.1% Epoch`], `Field DCRI / R²` `0.831 / 62.4%` [`n=27 fields · Wave 1 alone 2.0–5.5%`], `Open-Web Enclosure` `59.8% / −99.3%` [`CF HTML bots · SO Oct-22→Nov-26`], `E1–E4 & Copyright` `96 / 46` [`8 E4 contested · 7 jurisdictions`]).
  - **Band 3 Hero**: `CorporaWavesHero` (`client:load`).
  - **Band 3 Row 2–3 + Band 4**: `CorporaBelowFoldDeck` (`client:visible`).
  - **Band 5 (`CounterEvidenceDrawer`)**: `5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets:
    1. *Math Stock Paradox & benchmark bias* → `36.46B Wave 1 (rank 22/28) vs. 10/15 sat; 79.8% eval links in Top-5+CS+Gen; 6 zero-bench fields` → *Token volume alone mispredicts frontier capability without RLVR verifiability and coverage balance.*
    2. *Exam-vs-reality split* → `Medicine 86.3% / Law 100.0% exams vs. WorkArena L3 11.5% (71 RCTs)` → *Multiple-choice saturation masks physical wet-lab friction and multi-step enterprise decay.*
    3. *CORE stats sparsity & `UNKNOWN` geo* → `13/16,260 API v3 stats-enriched hubs (243.9M meta); 3,954 UNKNOWN country` → *Repository counts proxy institutional breadth, not token volume.*
    4. *`E4` MIA quarantine & copyright moat leaks* → `8 E4 rows contested (Duan et al. 2024); 4 leaks vs. $1.5B Bartz + $369M + $230M/yr` → *Black-box MIAs cannot prove training inclusion; lawful scanning and RLVR soften text moats.*
    5. *Hybrid slop & Wave 3 enterprise wall* → `Ahrefs 74.2% any-AI vs. 4.6% pure-AI; 5/5 enterprise ZDR/HIPAA/MDM tiers` → *Consumer opt-out telemetry skews Wave 3 away from regulated enterprise workflows.*
  - **Footer**: `LensFooterNav` (`prev: 04 Timeline /lens/04-timeline`, `next: 06 Macro /lens/06-macro`).

#### [NEW] `apps/playground/test/corpora-lens.test.ts`
- Pure-TS `bun:test` suite verifying:
  - `LENSES[4]` (`05-corpora`) is `status === 'live'`, `primaryViews[0] === 'v_corpus_universe'`, `LENSES.length === 15`.
  - Exact live SQLite & `analyzeFields()`/`slop-dynamics.ts` parity (`37` training sources, `327.29T` combined, `69.29T` Wave 1 / `44.57%` open, `28` fields, `DCRI ρ=0.8307`, `R²=0.6004/0.6244/0.5897`, `6` zero-bench fields, `23` open corpora / `42` slices / `333` mixes, `96` usage [`16` pre- / `25` post-LLaMA-1 `E1`, `8` `E4`], `46` copyright events, `131` CC / `91` pre-2022, `11` book ceilings, `143` monthly SO + `70` annual QA, `slop-dynamics` `t=20` `170.16×`).
  - Unpooled deal-horizon separation (`settledUsdM === 1500`, `multiYearCumulativeUsdM === 369`, `annualizedUsdM === 230`).
  - CORE invariants (`sum(coreCountries.totalProviders) === 16260`, `coreTop150.length === 150`, `21/21` hubs, `13/13` stats-enriched, `3,954` `UNKNOWN`) + `335/335` Scolary tools.
  - Payload budget (`corpora.json <= 256,000 B` in `mkdtempSync` AND live `generated/corpora.json`).
  - Security & metadata-only hygiene (`0` `FORBIDDEN_PATTERNS` hits, `0` shadow-payload URLs/magnets/torrents/`.torrent`/`/md5/`/`/download/`/`/book/`).
  - Pure `corpora-engine.ts` unit tests (unpacking, treemap rollup, filter/sort, opacity cliff, modality matrix, CSV output, deep-link encoding).
  - Zero drift in `packages/cli/src/db-builder.ts` (`86` SQL views) and `apps/playground/DESIGN_SYSTEM.md`.

#### [MODIFY] `ROADMAP.md` (Tick 2 Only)
- Mark **`P12.06`** `[x]` with completion date, exact `corpora.json` byte size, test count, and zero-regression confirmation.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Parity & Budget Verification Queries**:
   - Confirm `bun run playground:data` emits `corpora.json` (`<= 256,000 B`, expected `~193.6–205 KB`) and updates `slice-budget.json`.
   - `bun run query "SELECT COUNT(*) n FROM training_sources"` (`37`), `"SELECT COUNT(*) n, SUM(total_providers) s, SUM(stats_enriched_count) e FROM v_core_provider_concentration"` (`158`, `16260`, `13`), `"SELECT COUNT(*) n FROM scolary_tools"` (`335`), `"SELECT COUNT(*) n FROM open_corpus_mixes"` (`333`), `"SELECT COUNT(*) n FROM usage_evidence"` (`96`), `"SELECT COUNT(*) n FROM v_copyright_litigation_timeline"` (`46`), `"SELECT COUNT(*) n FROM common_crawl_stats"` (`131`), `"SELECT COUNT(*) n FROM v_book_supply_ceilings"` (`11`).
   - Run `bun run analyze:fields --json` to confirm `327.29T`, `69.29T`, `DCRI ρ=0.8307`, `R²=0.6004/0.6244/0.5897`, and `6` zero-bench fields match `corpora.json` 1:1.
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check headline figures against `DESIGN_SYSTEM.md` §6.3 and `ROADMAP.md` `P3.03–P3.13` summaries, inspect serialized `corpora.json` directly for zero shadow-library URLs and unpooled deal buckets, and surface all `5` caveats inside Band 5 `CounterEvidenceDrawer`.

## Verification Plan (Tick 2 Stage 6)
1. **Observatory Build & Static Hygiene Gate**: `bun run playground:ci` (`playground:data`, `astro check`, `astro build`, `verify-build.ts` — `16/16` routes, `5` live routes placeholder-free, `0` CDN/PII/local-path hits across HTML/CSS/JS/JSON, all slices `<= 256,000 B`).
2. **Unit & Regression Tests + Full CI**: `bun test apps/playground/test/corpora-lens.test.ts apps/playground/test/timeline-lens.test.ts apps/playground/test/economics-lens.test.ts apps/playground/test/lineage-lens.test.ts apps/playground/test/progress-lens.test.ts apps/playground/test/playground-shell.test.ts && bun run runner:clean-staging --json && bun run format && bun run ci` (`0` errors, `0` regressions).
3. **Read-Only Guard Checks**: `git diff --stat packages/cli/src/db-builder.ts apps/playground/DESIGN_SYSTEM.md data/ content/` (empty) and `git -C ../portfolio status --short` (unchanged).
4. **Commit Gate**: `bun run runner:commit --message "auto(P12.06): build Lens 5 (/lens/05-corpora) Training Data Universe & Scientific Field Atlas" --branch auto/phases-4-8 --mode implement --unit phase_12_step_06 --step P12.06 --json`.
