# Implementation Plan — `P12.05` (Build Lens 4 (`/lens/04-timeline`) — Primary Source & Unified Timeline Reader)

## Goal Description
Build Lens 4 (`/lens/04-timeline` — *Unified Timeline & Source Archive*) as a static-deployable 5-band Obsidian Telemetry HUD route (`apps/playground/DESIGN_SYSTEM.md` §1–§7) backed by a segregated `<= 250 KB` (`<= 256,000 B`) core build-time JSON slice (`apps/playground/src/data/generated/timeline.json`) plus **`6`** reverse-chronological static JSON source shards (`apps/playground/public/data/timeline/sources-{0..5}.json`, each strictly `<= 256,000 B`, target `<= 210,000 B`, gitignored) uniting **100% (`4,177 / 4,177`)** of canonical primary sources (`1865-01-01 → 2026-12-30`, `4,107` SHA-256 verified / `70` honest WAF `null` SHAs, `144` Wayback URLs, `282` verbatim OSI open-cards / `3,895` digests, `1,468` citation-indexed totaling `4,810,848` citations, `624` normalized domains, `0` bare-root URLs, `4` intentional multi-role dup URLs) alongside `163` milestones (`5` epochs, `6` categories, `162` distinct sources), `216` policy/court/statutory events (`13` categories), and `91` data providers — cross-linked across all `48` source-referencing SQLite tables (`87,069` row citations, `0` unlinked) to models (`1,153`), fields (`74`: `17` direct + `57` indirect-only via `usage_evidence → training_sources`), figures (`305`), blockers (`404`), milestones (`162`), findings (`2,552`), and policy events (`185`). Upgrade `Cmd+K` source deep links, precision-harden `verify-build.ts` regexes via `apps/playground/src/lib/build-hygiene.ts` without redacting legitimate records, and pass both `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions).

**`ROADMAP.md` Completion Gate**:
- Segregated `<= 250 KB` (`<= 256,000 B`) slice (+ paged/compact `6`-shard index) + 5-band Obsidian Telemetry HUD page (`DESIGN_SYSTEM.md`) with searchable, filterable `.time-line` reader uniting all `4,177+` primary papers, open model cards, proprietary blog digests, court dockets, SEC filings, and milestones linked to models, fields, figures, and blockers, passing `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions) with `packages/cli/src/db-builder.ts`, `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` untouched.

---

## Locked Decisions From `grill.md`
- **`P12.05-Q1` (Core Route Slice vs. Sharded Full `4,177`-Source Static Archive, `.gitignore` & Locked `db-builder.ts` View Count)**: Keep `packages/cli/src/db-builder.ts` untouched at `86` SQL / `87` JSON views and keep `LENSES[3]` (`04-timeline`) `primaryViews[0] === 'v_provider_catalog'` (`91` rows stable in Overview) while flipping `status: 'live'`. Emit core `apps/playground/src/data/generated/timeline.json` (`<= 256,000 B`, ~`185–210 KB`) holding KPIs, chart aggregates, `5` eras, `91`-provider rollups, all `163` milestones, all `216` policy/court/statutory events, `dicts: { kinds, domains, licenses }`, and a `6`-shard manifest — PLUS **`6`** reverse-chronological static JSON shards under gitignored `apps/playground/public/data/timeline/sources-{0..5}.json` (each strictly `<= 256,000 B`, target `<= 210,000 B`, written via `writeGeneratedSlice()` and logged in `slice-budget.json`) covering **100% (`4,177/4,177`)** of canonical sources with zero backend runtime. Add `apps/playground/public/data/` to `.gitignore` and update `apps/playground/src/data/builders/overview.ts` so `Cmd+K` source results deep-link to `/lens/04-timeline?tab=sources&q=<source_id>`.
- **`P12.05-Q2` (Cross-Ring Entity Reverse-Linkage Engine & SQLite `figure_stance_shifts` Wildcard Guard)**: Scan all `48` source-referencing canonical tables over read-only `bun:sqlite` (closed in `finally`) using strict JS FTS table filtering (`!n.startsWith('sqlite_') && !n.startsWith('fts_') && !n.endsWith('_fts') && !n.includes('_fts_')` — avoiding SQLite's `NOT LIKE '%_fts%'` underscore-wildcard bug that silently drops `figure_stance_shifts` and strands `46` Ring 3B sources). Guarantee **`4,177/4,177` (`100.0%`, `0` unlinked, `87,069` row citations)** with packed bitmask flags + capped top-ID samples for `models` (`1,153`), `fields` (`74`: **`17` direct** `field_token_stock`/`openalex_field_stats` + **`57` indirect-only** via `usage_evidence → training_sources.primary_field_ids`, explicitly disclosed as direct vs. indirect), `figures` (`305`), `blockers` (`404`), `milestones` (`162` sources / `163` milestones), `findings` (`2,552`), and `policy_social_events` (`185` sources / `216` events), plus sorted multi-ring codes (`1A, 1B, 2, 2B, 2C, 2D, 3A, 3B, 3C, 3D, 4, X`).
- **`P12.05-Q3` (`verify-build.ts` Regex Precision-Hardening & Shard Budget Enforcement Without Redacting Canonical Sources)**: Extract `FORBIDDEN_PATTERNS` into a tiny import-safe shared module `apps/playground/src/lib/build-hygiene.ts` (so tests import patterns without executing `verify-build.ts`'s top-level `main()`). Narrow `local /home/ path` to `` /(?:^|[\s"'`(=])\/home\/[a-z0-9_-]+\//i `` (still rejecting local `/home/<user>/` paths and local `<file-uri>` `/home/` paths while allowing HTTPS `/news/home/...` URL segments) and narrow `portfolio PII (nikita)` to `/\bnikita[\s_-]+stadnik\b/i` (keeping `/\bstadnik\b/i`, `/nikdelv\.in/i`, `/nikita-stadnik-cv/i`, `/\/Users\//`, and `/file:\/\/\//i` intact). Extend `verify-build.ts` to assert every JSON shard under `dist/data/timeline/` stays `<= MAX_ROUTE_SLICE_BYTES` (`256,000 B`). NEVER drop, censor, or redact canonical primary sources.
- **`P12.05-Q4` (5-Band Obsidian Telemetry HUD Layout, Progressive `.time-line` Reader & Copy-Density Contract)**: Ship the 5-band Obsidian Telemetry HUD route `apps/playground/src/pages/lens/04-timeline.astro` with `TimelineDensityHero.tsx` (`client:load`), `ProvenanceCitationCharts.tsx`, `UnifiedTimelineReader.tsx` (`4` tabs + progressive `6`-shard `AbortController` loader w/ concurrency `<= 3` + `.time-line` spine), `TimelineBelowFoldDeck.tsx` (`client:visible`), `4`-card KPI strip, and `5`-bullet `CounterEvidenceDrawer` honoring every `DESIGN_SYSTEM.md` §6.2 & §7 copy budget.
- **`P12.05-Q5` (Pure Filtering Engine, Live SQLite Parity, Shard Completeness & Regex Precision Tests)**: Implement pure TS `apps/playground/src/features/timeline/timeline-engine.ts` (zero React/DOM/SQLite imports) and add `apps/playground/test/timeline-lens.test.ts` verifying: (1) `LENSES[3]` (`04-timeline`) has `status === 'live'`, `primaryViews[0] === 'v_provider_catalog'`, and `LENSES.length === 15`; (2) exact live SQLite parity (`4,177` sources, **`4,177` linked / `0` unlinked across `48` tables / `87,069` row citations**, `4,107` SHA-verified / `70` `null`, `144` Wayback, `282` open-cards / `3,895` digests, `1,468` citation-indexed / `4,810,848` cites, `624` normalized domains, `0` bare-root URLs, `4` dup URLs, `163` milestones / `162` distinct sources, `216` policy events, `91` providers, `1,153` model / `74` field [`17` direct] / `305` figure / `404` blocker / `2,552` finding links); (3) shard completeness (`sum(shards.count) === 4,177`, `0` duplicate `source_id`s, `timeline.json` AND all `6` shards `<= 256,000 B` in `mkdtempSync` and live output); (4) pure `timeline-engine.ts` bitmask, filter, search, and sort unit tests; (5) `build-hygiene.ts` regex precision tests confirming local `/home/alice/repo`, `/Users/dev/`, `file:///`, `Nikita Stadnik`, `stadnik`, and `nikdelv.in` are REJECTED while `https://www.businesswire.com/news/home/20260616574153/en/`, `https://www.atlantaga.gov/Home/Components/News/News/14605/672`, and `Nikita Rudin` are PERMITTED; (6) zero drift in `packages/cli/src/db-builder.ts` (`86` SQL views) and `apps/playground/DESIGN_SYSTEM.md`. Leave `data/`, `packages/`, `content/`, and `../portfolio` byte-untouched.

---

## Guardrails & Upstream Quirks Verified
- **Codebase Locks (`packages/cli/test/pipeline.test.ts`)**: Keep `packages/cli/src/db-builder.ts` (`86` SQL / `87` JSON views), `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched.
- **SQLite Pitfall — `NOT LIKE '%_fts%'` Underscore Wildcard**: `_` in SQLite `LIKE` matches any single character, silently excluding `figure_stance_shifts` (contains `ifts`) and stranding `46` Ring 3B sources. Filter FTS tables exclusively in JS (`!n.startsWith('sqlite_') && !n.startsWith('fts_') && !n.endsWith('_fts') && !n.includes('_fts_')`).
- **`verify-build.ts` False Positives on Canonical Primary Sources**: Four legitimate public records (`src-siemens-energy-omterra-q4-fy2026`, `src-amkor-tsmc-arizona-packaging-2026`, `src-atlanta-beltline-ban-2024`, `src-vla-arxiv-2109-11978`) trigger current naive `/home/` and `nikita` regexes. Precision-harden via `build-hygiene.ts` with positive and negative tests (`P12.05-Q3`). NEVER drop or redact canonical sources.
- **Honest Provenance & Missingness**: Surface `70 / 4,177` honest `null` SHA-256 WAF/403 hosts (`7` with Wayback fallback), `2,709 / 4,177` non-OpenAlex unindexed citation counts, 2026 citation recency lag (`4,379` cites across `1,152` 2026 sources), `4` intentional multi-role duplicate URLs, and direct (`17`) vs. indirect (`57` via `usage_evidence → training_sources`) field linkage honestly. Zero synthetic SHAs, zero synthetic citations, zero anti-bot bypass.
- **Compile-Time & Client-Side Safety**: `.astro` / `.tsx` modules import ONLY `import type` from `@data/builders/timeline` and static JSON from `@data/generated/timeline.json` (never bundle `bun:sqlite`). Progressive shard fetches MUST use `AbortController` cleanup in `useEffect` return, bounded concurrency (`<= 3`), error handling with retry button, zero global store, URL-synced `URLSearchParams`, and fixed `min-height` containers (zero CLS).
- **Visual, Legibility & Copy Density (`DESIGN_SYSTEM.md` §1.1, §4.2, §7)**: `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges; `.font-mono-tabular` on all numeric cells/axes/KPIs; `.time-line` vertical gradient spine + `.border-fade-*` date badges; zero CRT/rain overlays; copy budgets (`<= 22` words header thesis, `<= 8` words KPI sub-label, `<= 16` words chart subtitle, `<= 15` words/cell, `3–5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets); zero external CDNs, zero local workstation paths, zero portfolio PII.
- **Biome `2.6.12` & Strict TS**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, `useImportType: error`, `useNodejsImportProtocol: error`, no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width.

---

## Proposed Changes

### Component 1 — Build-Time Segregated Timeline & Sharded Source Pipeline (`apps/playground/src/data/builders/`, `scripts/`, `config/`, `lib/`, `.gitignore`)
#### [NEW] `apps/playground/src/data/builders/timeline.ts`
- Export `SOURCE_FLAG` bitmask constants (`MODEL = 1`, `FIELD = 2`, `FIGURE = 4`, `BLOCKER = 8`, `MILESTONE = 16`, `FINDING = 32`, `HAS_SHA = 64`, `HAS_WAYBACK = 128`, `OPEN_CARD = 256`, `FIELD_DIRECT = 512`).
- Export compact types (`TimelineMeta`, `TimelineDicts`, `TimelineYearBucket`, `TimelineKindSummary`, `TimelineRingSummary`, `TimelineNamedCount`, `TimelineLicenseSummary`, `TimelineTopCitedRow`, `TimelineEraRow`, `TimelineMilestoneTuple`, `TimelinePolicyTuple`, `TimelineProviderRow`, `TimelineShardMeta`, `TimelineSourceTuple`, `TimelinePayload`, `TimelineShardPayload`, `TimelineBuildOutput`).
- Implement `buildTimelineData(paths?: { readonly dbPath?: string }): TimelineBuildOutput`:
  - Opens `new Database(dbPath, { readonly: true })` (closed in `finally`).
  - Scans all `48` source-referencing canonical tables using strict JS FTS exclusion (`!n.startsWith('sqlite_') && !n.startsWith('fts_') && !n.endsWith('_fts') && !n.includes('_fts_')`).
  - Populates exact reverse entity sets: `models` (`models UNION ALL models_tier2` + `evals`/`composites`/`pricing_perf`/`compute`), `fieldsDirect` (`field_token_stock` + `openalex_field_stats`), `fieldsIndirect` (`usage_evidence → training_sources.primary_field_ids`), `figures` (`key_figures` + `figure_relationships` + `figure_stance_shifts`), `blockers` (`blockers`), `milestones` (`milestones`), `findings` (`synthesis_findings`), `policyEvents` (`policy_social_events`).
  - Computes `meta` (`totalSources: 4177`, `linkedSources: 4177`, `unlinkedSources: 0`, `referencingTables: 48`, `totalRowRefs: 87069`, `shaVerifiedCount: 4107`, `shaNullCount: 70`, `waybackCount: 144`, `openCardCount: 282`, `digestCount: 3895`, `citationIndexedCount: 1468`, `totalCitations: 4810848`, `uniqueDomains: 624`, `rawHostnames: 628`, `bareRootUrls: 0`, `duplicateUrlGroups: 4`, `milestoneCount: 163`, `milestoneDistinctSources: 162`, `policyEventCount: 216`, `providerCount: 91`, `modelLinkedCount: 1153`, `fieldLinkedCount: 74`, `fieldDirectCount: 17`, `fieldIndirectOnlyCount: 57`, `figureLinkedCount: 305`, `blockerLinkedCount: 404`, `findingLinkedCount: 2552`, `policyLinkedCount: 185`, `minPublishedDate: '1865-01-01'`, `maxPublishedDate: '2026-12-30'`).
  - Builds chart aggregates (`yearSeries` across `pre-2017` + individual years `1865–2026` as needed, keeping `core` `<= 256,000 B`, `kindCounts`, `ringCounts`, `topDomains` top-15, `licenseCounts` top-12 + `Other`, `topCited` top-15, `eras` `5`, compact `milestones` `163`, compact `policyEvents` `216`, compact `providers` `91`).
  - Packs all `4,177` sources reverse-chronologically (`published_at DESC, source_id ASC`) into `TimelineSourceTuple`s and splits deterministically into shards targeting `<= 210,000 B` each (`6` shards expected, hard-checked `<= 256,000 B`). Each tuple includes `sourceId`, `kindIdx`, `publishedAt`, `title` (<= 180 chars), `authors` (<= 80 chars), `domainIdx`, `licenseIdx`, `citationCount`, `citationVelocity`, `flags`, `refCount`, `ringsCsv`, `canonicalUrl`, `waybackUrl`, `sha12`, and capped linked ID samples (`models <= 3`, `fields <= 2`, `figures <= 3`, `blockers <= 2`).

#### [NEW] `apps/playground/src/lib/build-hygiene.ts`
- Pure import-safe hygiene module exporting `ForbiddenPattern`, `FORBIDDEN_PATTERNS`, and `findForbiddenPatternHits(text: string): readonly string[]`:
  - Precision-hardened `local /home/ path`: `` /(?:^|[\s"'`(=])\/home\/[a-z0-9_-]+\//i ``
  - Precision-hardened `portfolio PII (nikita)`: `/\bnikita[\s_-]+stadnik\b/i`
  - Unchanged guards: Google Fonts CDN, jsDelivr CDN, unpkg CDN, cdnjs CDN, `/\/Users\//`, `/file:\/\/\//i`, `/\bstadnik\b/i`, `/nikdelv\.in/i`, `/nikita-stadnik-cv/i`.

#### [MODIFY] `apps/playground/src/data/builders/shared.ts`
- Export `PUBLIC_TIMELINE_DATA_DIR = join(PLAYGROUND_ROOT, 'public', 'data', 'timeline')`.

#### [MODIFY] `apps/playground/src/data/builders/overview.ts`
- In `buildSearchIndexData()`, update source item `href` to `` `/lens/04-timeline?tab=sources&q=${encodeURIComponent(src.source_id)}` `` so `Cmd+K` jumps directly to the matching record in Lens 4.

#### [MODIFY] `apps/playground/scripts/build-data.ts`
- Call `buildTimelineData()`, remove stale `sources-*.json` files inside `PUBLIC_TIMELINE_DATA_DIR` before writing (preventing orphan shards if shard count shifts), write `timeline.json` via `writeGeneratedSlice(GENERATED_DATA_DIR, 'timeline.json', timeline.core)`, write each shard via `writeGeneratedSlice(PUBLIC_TIMELINE_DATA_DIR, \`sources-${shard.shardIndex}.json\`, shard)`, and include all entries in `slice-budget.json`.

#### [MODIFY] `apps/playground/scripts/verify-build.ts`
- Import `FORBIDDEN_PATTERNS` from `../src/lib/build-hygiene.ts` (replacing local duplicate array).
- Verify `dist/data/timeline/sources-*.json` exists, is non-empty, and every shard is `<= MAX_ROUTE_SLICE_BYTES` (`256,000 B`).

#### [MODIFY] `.gitignore`
- Add `apps/playground/public/data/` immediately below `apps/playground/src/data/generated/` so generated static shards remain untracked.

#### [MODIFY] `apps/playground/src/config/lenses.ts`
- Flip `LENSES[3]` (`slug: '04-timeline'`) from `status: 'planned'` to `status: 'live'`, keeping `primaryViews: ['v_provider_catalog', 'v_model_coverage_inventory', 'milestones', 'sources']` (`primaryViews[0] === 'v_provider_catalog'` keeps Overview's `primaryViewRows: 91` stable).

---

### Component 2 — Lens 4 Feature Slice (`apps/playground/src/features/timeline/`)
#### [NEW] `apps/playground/src/features/timeline/url-state.ts`
- Allowlist-validated `URLSearchParams` reader/writer for `window` (`modern|all`), `metric` (`count|citations|sha`), `mixView` (`kinds|rings|domains`), `provView` (`storage|licenses|cited`), `tab` (`milestones|sources|policy|providers`), `q`, `kind`, `ring`, `entity` (`all|model|field|figure|blocker|milestone|finding`), `epoch`, `sha` (`all|verified|null|wayback|open_card`), `sort` (`date_desc|date_asc|citations_desc|refs_desc`), and `year`. Uses `window.history.replaceState` with zero global store.

#### [NEW] `apps/playground/src/features/timeline/timeline-engine.ts`
- Pure deterministic TS helpers (zero React/DOM/SQLite imports, directly unit-tested in `timeline-lens.test.ts`):
  - `decodeSourceFlags(flags: number)` exposing boolean flags for entity classes, `hasSha`, `hasWayback`, `openCard`, `fieldDirect`.
  - `filterSources()`, `sortSources()`, `filterMilestones()`, `filterPolicyEvents()`, `filterProviders()`.
  - `buildEntityBadges(row)` labeling direct vs. indirect field links transparently.
  - `buildTimelineCsvRows()` and `formatCompactNumber()`.

#### [NEW] `apps/playground/src/features/timeline/TimelineDensityHero.tsx`
- Full-width `HudChart` (`client:load`, `heightPx={400}`): stacked publication volume (`open_card` / `digest`), scholarly citation volume, or SHA-256 verification rate with URL-synced `?window=modern|all` (default `modern`: `pre-2017` summary bar + `2017–2026` annual bars; `all`: `1865–2026` annual series), `?metric=count|citations|sha`, `E0–E4` epoch `markLine` markers, `onChartClick` cross-filter dispatching `window.dispatchEvent(new CustomEvent('timeline:select-year', { detail: { year } }))` + updating `?year=`, PNG/CSV export.

#### [NEW] `apps/playground/src/features/timeline/ProvenanceCitationCharts.tsx`
- 2-column responsive `HudChart` deck (`heightPx={360}`):
  - Left (`?mixView=kinds|rings|domains`): `12` `source_kind`s, `12` multi-membership ring codes, or top-`15` `www.`-normalized domains.
  - Right (`?provView=storage|licenses|cited`): `282` verbatim open-cards vs. `3,895` digests (stacked by SHA status), top-`12` SPDX licenses (`+ Other`), or top-`15` cited papers (`BERT 162.3k`, `Transformer 137.3k`, etc.).

#### [NEW] `apps/playground/src/features/timeline/UnifiedTimelineReader.tsx`
- Searchable, filterable Obsidian `.time-line` reader preserving `.border-fade-*` corner-bracketed date badges and the vertical gradient `.time-line` spine (`TimelineItem.astro` aesthetic):
  - `4` URL-synced tabs: `milestones` (`163`), `sources` (`4,177` via progressive `AbortController`-cleaned shard loader), `policy` (`216`), `providers` (`91`).
  - Progressive shard loader: loads Shard `0` immediately upon activating `sources` tab; auto-loads remaining shards (bounded concurrency `<= 3`, `AbortController` aborted on unmount, explicit retry on failure) whenever a search query, filter, sort (`citations_desc` / `refs_desc` / `date_asc`), year filter, or `Cmd+K` deep-link is active — OR via an explicit `Load all 4,177` button with live `loaded / 4,177` (`shards X/6`) status pill.
  - Expandable row drawer exposing `source_id`, `sha12` (or honest `null — WAF/403`), SPDX license, storage mode, canonical + Wayback external links (`rel="noopener noreferrer"`), row citation count across `48` tables, and linked `model`/`field` (`direct`/`via usage_evidence`)/`figure`/`blocker` badges.
  - `50`-row pagination controls + RFC-4180 CSV export of the currently filtered slice.

#### [NEW] `apps/playground/src/features/timeline/TimelineBelowFoldDeck.tsx`
- Composable `client:visible` container housing `ProvenanceCitationCharts` + `UnifiedTimelineReader` with fixed `min-height` containers (zero CLS) and URL/event-synced year cross-filter state.

---

### Component 3 — Dedicated Astro Route, Tests & ROADMAP Gate
#### [NEW] `apps/playground/src/pages/lens/04-timeline.astro`
- Full 5-band Obsidian Telemetry HUD route importing `timeline.json`, `overview.json`, and `search-index.json` statically:
  - **Band 1 (`LensHeader`)**: `ringLabel="Ring 1A/All"`, `paper="All Rings"`, `status="live"`, `stepId="P12.05"`, `<= 22`-word thesis: `4,177 primary sources (98.3% SHA-256, 4.81M citations), 163 milestones, and 216 legal/policy events unify 48 tables from 1865–2026.`
  - **Band 2 (`LensKpiStrip`)**: `4` corner-bracketed cards (`Primary Sources` `4,177` [`100% linked · 624 domains · 12 kinds`], `SHA-256 / Open Cards` `98.3% / 282` [`4,107 verified · 70 null · 144 WB`], `Scholarly Citations` `4.81M` [`1,468 indexed · BERT 162.3k peak`], `Unified Events` `379` [`163 milestones · 216 legal/policy`]).
  - **Band 3 Hero**: `TimelineDensityHero` (`client:load`).
  - **Band 3 Row 2 + Band 4**: `TimelineBelowFoldDeck` (`client:visible`).
  - **Band 5 (`CounterEvidenceDrawer`)**: `5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets (`70/4,177` honest `null` SHA-256 WAF/403 hosts [`37` policy, `15` court, `7` WB]; `2,709/4,177` unindexed citations + 2026 recency lag [`4,379` cites across `1,152` rows]; `282/4,177` verbatim OSI open-cards vs. `3,895` digests; `4` intentional multi-role duplicate URLs + `1` shared milestone source `src-arxiv-2302-13971`; `17` direct vs. `57` indirect-only `usage_evidence` field links + `6`-shard progressive search).
  - **Footer**: `LensFooterNav` (`prev: 03 Economics /lens/03-economics`, `next: 05 Corpora /lens/05-corpora`).

#### [NEW] `apps/playground/test/timeline-lens.test.ts`
- Pure-TS `bun:test` suite verifying:
  - `LENSES[3]` (`04-timeline`) has `status === 'live'`, `primaryViews[0] === 'v_provider_catalog'`, and `LENSES.length === 15`.
  - Exact live SQLite parity (`4,177` sources, `4,177` linked / `0` unlinked across `48` tables / `87,069` row citations, `4,107` SHA-verified / `70` `null`, `144` Wayback, `282` open-cards / `3,895` digests, `1,468` citation-indexed / `4,810,848` cites, `624` normalized domains, `0` bare-root URLs, `4` dup URLs, `163` milestones / `162` distinct sources, `216` policy events, `91` providers, `1,153` model / `74` field [`17` direct, `57` indirect-only] / `305` figure / `404` blocker / `2,552` finding links).
  - Shard completeness (`sum(shards.count) === 4,177`, `0` duplicate `source_id`s, `timeline.json` and all `6` shards `<= 256,000 B` in `mkdtempSync` AND live `generated/timeline.json` + `public/data/timeline/sources-*.json`).
  - Pure `timeline-engine.ts` unit tests (bitmask decode, search, ring/kind/SHA/year filters, sort stability, direct vs. indirect field badges).
  - `build-hygiene.ts` regex precision tests (local `/home/alice/repo`, `/Users/dev/`, `file:///`, `Nikita Stadnik`, `stadnik`, `nikdelv.in` REJECTED; `https://www.businesswire.com/news/home/20260616574153/en/`, `https://www.atlantaga.gov/Home/Components/News/News/14605/672`, `Nikita Rudin` PERMITTED).
  - Zero drift in `packages/cli/src/db-builder.ts` (`v_software_saas_forecast_scorecard`) and `apps/playground/DESIGN_SYSTEM.md` (`86` SQL / `87` JSON views).

#### [MODIFY] `ROADMAP.md` (Tick 2 Only)
- Mark **`P12.05`** `[x]` with completion date, exact `timeline.json` + `6`-shard byte sizes, test count, and zero-regression confirmation.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Parity & Budget Verification Queries**:
   - Confirm `bun run playground:data` emits `timeline.json` (`<= 256,000 B`) + `6` shards in `apps/playground/public/data/timeline/sources-{0..5}.json` (each `<= 256,000 B`) and records all slices/shards in `slice-budget.json`.
   - `bun run query "SELECT COUNT(*) n, COUNT(content_sha256) sha, COUNT(wayback_url) wb, COUNT(citation_count) cited, SUM(COALESCE(citation_count,0)) sum_cites FROM sources"` (`4177`, `4107`, `144`, `1468`, `4810848`).
   - `bun run query "SELECT COUNT(*) n, COUNT(DISTINCT source_id) ds FROM milestones"` (`163`, `162`).
   - `bun run query "SELECT COUNT(*) n FROM policy_social_events"` (`216`) and `bun run query "SELECT COUNT(*) n FROM v_provider_catalog"` (`91`).
   - Verify `0` unlinked sources across `48` tables (confirming `figure_stance_shifts` was NOT dropped by SQLite's `_%_fts` wildcard quirk).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile headline numbers against `DESIGN_SYSTEM.md` §6.3 baseline (`4,177` sources, `624` domains, `4,107` SHA-verified, `144` Wayback, `282` open-cards + `3,895` digests, `1,468` cited / `4,810,848` cites), inspect the `4` `verify-build.ts` URL/author false-positive cases directly in the built `dist/data/timeline/*.json` shards to confirm zero redaction and zero leaks, and surface all `5` caveats inside Band 5 `CounterEvidenceDrawer`.

## Verification Plan (Tick 2 Stage 6)
1. **Observatory Build & Static Hygiene Gate**: `bun run playground:ci` (`playground:data`, `astro check`, `astro build`, `verify-build.ts` — `16/16` routes, `4` live routes placeholder-free, `0` CDN/PII/local-path hits across HTML/CSS/JS/JSON incl. all `6` `dist/data/timeline/sources-*.json` shards, all slices & shards `<= 256,000 B`).
2. **Unit & Regression Tests + Full CI**: `bun test apps/playground/test/timeline-lens.test.ts apps/playground/test/economics-lens.test.ts apps/playground/test/lineage-lens.test.ts apps/playground/test/progress-lens.test.ts apps/playground/test/playground-shell.test.ts && bun run runner:clean-staging --json && bun run format && bun run ci` (`0` errors, `0` regressions).
3. **Read-Only Guard Checks**: `git diff --stat packages/cli/src/db-builder.ts apps/playground/DESIGN_SYSTEM.md data/ content/` (empty), `git status -s` (confirm `apps/playground/public/data/` is ignored and untracked), and `git -C ../portfolio status --short` (unchanged).
4. **Commit Gate**: `bun run runner:commit --message "auto(P12.05): build Lens 4 (/lens/04-timeline) Unified Timeline & 4,177-Source Archive" --branch auto/phases-4-8 --mode implement --unit phase_12_step_05 --step P12.05 --json`.
