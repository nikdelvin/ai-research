# Hostile Red-Team Audit & Remediation Plan — Phase `12` Round `1`

## Goal Description
Independent full-repo (`V01–V12`) and rotating deep-lens (`L2-cross-ring-reconciliation-and-math`, `L4-adapter-schema-and-validator-edges`) hostile red-team audit covering Phase 12 (`15`-lens Astro 5 Obsidian Telemetry HUD observatory, Ring X synthesis, and Ring M 7-pillar zero-PII methodology telemetry).

- **Outcome**: **`REMEDIATION REQUIRED (Handoff to Tick 2 Fixer)`** — **`6` genuine defects** uncovered (`3 HIGH`, `2 MEDIUM`, `1 LOW`) across **`14` executed checks**.
- **Tick 1 Constraint Honored**: Zero edits to source code, `data/`, `content/`, `ROADMAP.md`, or `../portfolio`. `runner:record-round` intentionally **NOT** called in Tick 1.
- **Orthogonal Lenses Reserved for Round 2**: `L1-raw-cache-and-primary-truth`, `L3-temporal-legal-security-goldwater`, `L5-adversarial-epistemic-and-statistical-stress`.

---

## Audit Vector & Deep Lens Execution Ledger

| Check ID | Scope | Command / Inspection Performed | Result (`PASS` / `DEFECT`) | Evidence Summary |
| :--- | :--- | :--- | :---: | :--- |
| `V01-ci-full` | Repo-wide | `bun run ci` (`tsc`, `biome`, `bun test`, `validate`, `build:db`, `export:parquet`) + `bun run playground:ci` | PASS *(w/ D6 warnings)* | Exit `0`: `tsc --noEmit` 0 errors; `biome check .` 475 files, 0 errors, 5 warnings (4 Phase 12 tracked as `D6` + 1 pre-existing `validator.ts` `1.1 MiB` size warning); `bun test` **`874 pass / 0 fail / 183,534 expect()` across `149` files (`577.82s`)**; `apps/playground/test/` `78/78 pass / 36,165 expect()` (`16` files, `7.34s`); `validate` **`87,324` rows across `67/67` tables (`0` errors)**; `build:db` `33,545` FTS5 rows, `87` SQL / `88` JSON views, `67` JSON Schemas; `export:parquet` `67` files (`6,128,302 B`); `playground:ci` `16/16` routes, `15/15` live placeholder-free, `84` text assets, `0` CDN/PII/local-path hits. |
| `V02-offline-adapter-replay` | Repo-wide | `bun run sync --all --offline --dry-run` | PASS | Exit `0`: **`90/90`** zero-auth adapters replayed with **`0` non-zero diffs** and `0` errors; `1` expected `[SKIP] artificial-analysis` (optional `.env` key unset). |
| `V03-all-epistemic-inventories-zero-gap` | Phases 2–11 | All `10` `build*CoverageInventory` suites (`models`, `ring1b`, `phase4..phase11`) | PASS | **`55,578` total cells / `0` `unfilled_gap`** (`models` 17,985 / 0; `ring1b` 1,312 / 0; `phase4` 7,856 / 0; `phase5` 2,846 / 0; `phase6` 3,940 / 0; `phase7` 1,886 / 0; `phase8` 2,118 / 0; `phase9` 2,499 / 0; `phase10` 6,488 / 0; `phase11` 8,648 / 0). |
| `V04-sqlite-integrity` | Repo-wide | `PRAGMA integrity_check` & `PRAGMA foreign_key_check` on `dist/ai-research.sqlite` | PASS | `integrity_check = "ok"`, `fk_violations = 0`, `67` non-FTS tables. |
| `V05-sql-views-and-fts5` | Repo-wide | `SELECT COUNT(*)` on every `v_*` view + 10-term FTS5 `search_index` probe | PASS | **`87/87` SQL views non-empty**, `0` errors; FTS5 `33,545` rows (`transformer:264`, `ASML:66`, `Optimus:23`, `Goldwater:8`, `Moravec:82`, `dopamine:10`, `Adobe:78`, `SaaS:1143`, `Brier:34`, `methodology:140`). |
| `V06-zero-orphan-source-md` | Repo-wide | `content/sources/{open-cards,digests}/` vs `data/observations/sources.jsonl` | PASS | `4,177` canonical sources, `4,177` disk `.md` files, `0` missing, `0` orphans. |
| `V07-zero-broken-relative-links` | Repo-wide | Relative Markdown link scan (`root *.md` + `content/**/*.md`, excl. verbatim `open-cards/`) | PASS | `4,431` `.md` files scanned, `0` broken links; `16` built HTML pages checked, `0` broken internal links. |
| `V08-zero-encoding-and-control-chars` | Repo-wide | `U+FFFD` & control-char (`\x00-\x08\x0B\x0C\x0E-\x1F`) scan over `data/` & authored `content/` | PASS | `0` hits (`encHits=0`). |
| `V09-sha-and-provenance-hygiene` | Repo-wide | Disk SHA-256 parity on `full_markdown_snapshot`, synthetic-SHA regex, bare-root URL scan | PASS | `badOpenSha=0` (`282/282`), `syntheticSha=0`, `bareRoot=0`. |
| `V10-zero-unlinked-digests` | Repo-wide | Digest byte-floor (`>= 200 B`) & `Total Linked Rows: 0` scan | PASS | `smallDigest=0`, `zeroLinkedDigest=0`. |
| `V11-workspace-and-secret-hygiene` | Repo-wide | `staging/` absence, `.env` absence, `verify-build.ts` PII/secret/local-path scan | PASS | `stagingExists=false`, `envExists=false`, `0` secret/email/local-path hits in `84` built text assets. |
| `V12-fair-and-doc-version-sync` | Repo-wide | Inspect `CITATION.cff`, `dist/croissant.json`, `manifest.ts`, `cli/src/index.ts`, `HudSidebar.astro`, `README`/`SPEC`/`AGENTS`/`ROADMAP`/`ATTRIBUTION`/`content/` | **DEFECT** | **`D1` [HIGH]**: `CITATION.cff` (`"0.11.0-phase11"`, `"2026-12-31"`), `packages/schema/src/manifest.ts:1294` (`'0.11.0-phase11'`), `packages/cli/src/index.ts:97` (`Phase 11`), `HudSidebar.astro:91` (`FAIR v0.11`), `README.md:5` (`87,105`, `65 populated / 67`, `P12.01 Next`), `SPEC.md:3,417,912`, `AGENTS.md:85,254`, `ATTRIBUTION.md`, and 3 `live repo` markers in `content/` lag live `0.12.0-phase12` (`87,324` rows, `67/67` tables, `87` SQL / `88` JSON views, `67` Parquet, `33,545` FTS5, `15/15` live lenses). |
| `L2-cross-ring-reconciliation-and-math` | Deep Lens 1 | Reconcile `dist/ai-research.sqlite` vs `data/methodology/ops-snapshots.json` & `overview.json`; audit all cross-lens `?query` deep links and `writeUrlParam` vs reader parity across all `16` features | **DEFECT** | SQLite ↔ `ops-snapshots.json` ↔ `overview.json` **100% exact** (`sources=4,177`, `sha=4,107`, `sessions=451`, `phaseMetrics=22`, `decisions=16`, `audits=67`, `fts=33,545`, `views=87`, `prismaSweeps=210`, `findings=119`, `forecasts=174`, `totalRows=87,324`, `67/67` tables, `15` lens cards). However, **`D3` [HIGH]**: `synthesis-engine.ts:703` links to invalid `section=regimes` (should be `blockers`); `SoftwareHistoryExplorerTable.tsx` never reads `productId`/`tab`/`q`; `evolutionary` `preset`/`fine`/`sNet`/`gamma`/`omega`, `saas-apocalypse` `issuerId`, and `methodology` `q` are write-only URL params. |
| `L4-adapter-schema-and-validator-edges` | Deep Lens 2 (UI Build Gate, ECharts Lifecycle & `DESIGN_SYSTEM.md`) | Audit `HudChart.tsx`, `HudLayout.astro`, `HudSidebar.astro`, `verify-build.ts`, `builders/methodology.ts`, `slice-budget.json` (`26/26`), all `185` playground src files, all `16` built HTML routes, copy budgets, `.hud-chroma`, and Biome lint | **DEFECT** | Slices `26/26 <= 256,000 B` (max `saas-apocalypse.json` `249,926 B`), `0` stale counts in playground src, `0` filler openers, `0` unanchored adjectives, `thesisW` `16–22` words, `0` `as any`/`@ts-ignore`/`biome-ignore`, `0` `.cache/` reads in builders, `.hud-chroma` restrained. Uncovered **`D2` [HIGH]** (`HudChartCanvas` destroys/recreates ECharts instance on every `[option]` change), **`D4` [MEDIUM]** (`44` internal `<a href>` callsites across `19` TSX files / `125` rendered HTML anchors missing `data-astro-prefetch`, with no HTML link/prefetch gate in `verify-build.ts`), **`D5` [MEDIUM]** (Lens 15 hardcodes `'phase12_initial'` instead of propagating `analyzeMethodology` freeze selection), and **`D6` [LOW]** (`4` Biome warnings incl. `$-X.XB` negative currency formatter bug at `PeopleHeroDeck.tsx:907`). |

---

## Proposed Remediation Plan (For Isolated Tick 2 Fixer)

1. **`[HIGH] D1 (v12_phase12_fair_and_doc_version_sync_drift)`** — `packages/schema/src/manifest.ts` (+ `CITATION.cff`, `packages/cli/src/index.ts`, `apps/playground/src/data/builders/overview.ts`, `apps/playground/src/layouts/HudLayout.astro`, `apps/playground/src/components/HudSidebar.astro`, `README.md`, `SPEC.md`, `AGENTS.md`, `ROADMAP.md`, `ATTRIBUTION.md`, `content/people/agency-vs-structure-synthesis.md`, `content/evolutionary-dynamics/README.md`, `content/software/product-cohort-and-ownership-events-catalog.md`, `packages/cli/test/pipeline.test.ts`):
   - **Defect**: Active FAIR metadata, CLI banner, HUD sidebar, root documentation, and 3 `live repo` content tags still report `0.11.0-phase11` (`87,105` rows, `65/67` tables, `86` SQL / `87` JSON views, `65` Parquet, `P12.01 Next`) instead of live `0.12.0-phase12` (`87,324` rows, `67/67` tables, `87` SQL / `88` JSON views, `67` Parquet, `33,545` FTS5 rows, `15/15` live lenses).
   - **Root-Cause Fix**:
     - Bump `packages/schema/src/manifest.ts:1294` `version` → `'0.12.0-phase12'`.
     - Bump `CITATION.cff:9-10` → `version: "0.12.0-phase12"`, `date-released: "2027-01-01"`.
     - Bump `packages/cli/src/index.ts:97` → `ai-research CLI (Phase 12)`.
     - Wire `datasetVersion` (derived from `buildCroissantMetadata([]).version` or `dist/croissant.json`) through `overview.ts` / `HudLayout.astro` into `apps/playground/src/components/HudSidebar.astro:91` (replacing hardcoded `FAIR v0.11` with dynamic `FAIR v0.12` so it cannot drift again).
     - Sync root docs (`README.md:5`, `SPEC.md:3,417,912`, `AGENTS.md:85,254`, `ROADMAP.md` Phase 12 header/summary, `ATTRIBUTION.md` Phase 11 consolidation note if referencing active version) and the 3 `live repo` content lines (`content/people/agency-vs-structure-synthesis.md:215`, `content/evolutionary-dynamics/README.md:9`, `content/software/product-cohort-and-ownership-events-catalog.md:8`) to `0.12.0-phase12`, `87,324` rows, `67/67` tables, `87` SQL / `88` JSON views, `67` Parquet, `33,545` FTS5, and `15/15` live lenses. **Do NOT alter historical Phase 6 snapshot assertions** in `content/people/worldview-evolution-and-governance.md` (`pipeline.test.ts:10750-10751`).
     - Update `packages/cli/test/pipeline.test.ts` lines `10757`, `15403`, `17208–17270` (preserving historical Phase 11 checks while adding a Phase 12 lock asserting `CITATION.cff === buildCroissantMetadata([]).version === '0.12.0-phase12'`, `packages/cli/src/index.ts` `(Phase 12)`, `HudSidebar.astro` free of hardcoded `FAIR v0.11`, and `README.md` headline sync).

2. **`[HIGH] D2 (hud_chart_destroys_recreates_canvas_on_every_option_update)`** — `apps/playground/src/components/HudChart.tsx`:
   - **Defect**: `HudChartCanvas` puts `[option]` in the dependency array of the `useEffect` (`HudChart.tsx:44-86`) that creates `echarts.init(...)`, attaches `ResizeObserver` and `astro:before-swap`, and calls `chart.dispose()`. Every filter click, tab switch, or simulator slider drag tears down and recreates the entire canvas instance, resetting zoom/pan and interrupting transitions.
   - **Root-Cause Fix**:
     - Split into: (a) mount-only `useEffect(..., [])` initializing `echarts.init(el, OBSIDIAN_HUD_THEME_NAME, { renderer: 'canvas' })`, binding `click` via `onClickRef`, applying initial `optionRef.current` with `{ notMerge: true }`, observing resize via `ResizeObserver`, registering `astro:before-swap` cleanup, and disposing strictly on unmount; and (b) update-only `useEffect(..., [option])` calling `chartRef.current.setOption(option, { notMerge: true })` in place when `!chart.isDisposed()`.
     - Add a focused unit regression test in `apps/playground/test/` verifying `HudChart.tsx` separates lifecycle (`echarts.init`/`dispose`) from `[option]` updates.

3. **`[HIGH] D3 (broken_cross_lens_deep_links_and_write_only_url_state)`** — `apps/playground/src/features/synthesis/synthesis-engine.ts` (+ `software-history/SoftwareHistoryExplorerTable.tsx`, `evolutionary/{url-state.ts,EvolutionaryHeroDeck.tsx,EvolutionaryBelowFoldDeck.tsx}`, `saas-apocalypse/{SaasApocalypseBelowFoldDeck.tsx,SaasExplorerTable.tsx}`, `methodology/MethodologyExplorerTable.tsx`, `apps/playground/test/synthesis-lens.test.ts`):
   - **Defect**: Five concrete URL-state / deep-link breaks violate `DESIGN_SYSTEM.md` §3:
     1. `synthesis-engine.ts:703` emits `/lens/07-trajectories?section=regimes&q=...`, whereas `TRAJ_SECTIONS` (`trajectories/url-state.ts:1`) only accepts `['blockers', 'security', 'audits', 'forecasts']` (silently dropping intent, though `blockers` is the default fallback).
     2. `saas-apocalypse-engine.ts:1309` emits `/lens/12-software-history?section=survival&productId=<id>`, yet `SoftwareHistoryExplorerTable.tsx` never reads `productId`, `tab`, or `q` (even though it writes `tab` and `q` at lines `163,181`).
     3. `ReplicatorSimulatorDeck.tsx:37-41` writes `preset`, `fine`, `sNet`, `gamma`, `omega`, yet neither `EvolutionaryHeroDeck.tsx` nor `EvolutionaryBelowFoldDeck.tsx` hydrates them.
     4. `SaasApocalypseHeroDeck.tsx:1036` writes `issuerId` on chart click, yet neither `SaasApocalypseBelowFoldDeck.tsx` nor `SaasExplorerTable.tsx` hydrates or consumes `issuerId`.
     5. `MethodologyExplorerTable.tsx:150` writes `q`, yet never hydrates `q` from `URLSearchParams`.
   - **Root-Cause Fix**:
     - Change `synthesis-engine.ts:703` `section=regimes` → `section=blockers` and update `apps/playground/test/synthesis-lens.test.ts:271`.
     - Add URL-hydration `useEffect` (mount + `astro:page-load`) in `SoftwareHistoryExplorerTable.tsx` reading `productId` (switching to `cohort`, expanding/filtering the matching `productId`), `tab` (`readUrlParam`), and `q` (`readFreeTextParam`) without clobbering deep-linked values during initial section sync.
     - Add pure `readSimStateFromUrl(params)` (with safe numeric clamping and preset fallback) in `apps/playground/src/features/evolutionary/url-state.ts` and hydrate `simState` in both `EvolutionaryHeroDeck.tsx` and `EvolutionaryBelowFoldDeck.tsx` on mount + `astro:page-load`.
     - Hydrate `issuerId` from `URLSearchParams` in `SaasApocalypseBelowFoldDeck.tsx`, handle `d.issuerId` in `onIssuer`, and pass `selectedIssuerId` into `SaasExplorerTable.tsx` so clicking a bar or opening `?issuerId=<orgId>` focuses/filters that issuer cleanly.
     - Hydrate `q` via `readFreeTextParam` in `MethodologyExplorerTable.tsx` on mount + `astro:page-load`.
     - Add a regression test suite in `apps/playground/test/` asserting: (a) every cross-lens deep-link helper emits a valid route, valid `section`/`tab`, and hydrated query param; and (b) **`0` write-only `writeUrlParam` keys** remain across all `apps/playground/src/features/*`.

4. **`[MEDIUM] D4 (missing_data_astro_prefetch_on_44_internal_link_callsites)`** — `19` TSX files across `apps/playground/src/features/` + `apps/playground/scripts/verify-build.ts`:
   - **Defect**: `DESIGN_SYSTEM.md` §1 requires `data-astro-prefetch` on every internal link, yet **`44` internal `<a href>` callsites across `19` TSX files** (`125` rendered anchors across built HTML: `58` in `09-people`, `16` in `10-cognition`, `21` in `11-evolutionary`, `30` in `13-saas-apocalypse`) omit `data-astro-prefetch`:
     - `cognition/`: `BandwidthAtlasDeck.tsx` (1), `CognitionExplorerTable.tsx` (4), `GenomicRecyclingDeck.tsx` (4), `MoravecLawDeck.tsx` (1), `ProstheticsForecastDeck.tsx` (3)
     - `evolutionary/`: `AccountabilityForecastDeck.tsx` (2), `EquilibriaLedgerDeck.tsx` (2), `EvolutionaryExplorerTable.tsx` (4), `NeuromodulatoryCircuitsDeck.tsx` (1)
     - `people/`: `AgencyCounterfactualDeck.tsx` (1), `BiographyDossierDeck.tsx` (1), `NetworkReconsolidationDeck.tsx` (2), `PeopleExplorerTable.tsx` (3), `StanceTimelineDeck.tsx` (1)
     - `robotics/`: `RoboticsExplorerTable.tsx` (6)
     - `saas-apocalypse/`: `MicroSaasSaturationDeck.tsx` (1), `PostAiArchetypesLab.tsx` (2), `PricingPivotsDeck.tsx` (1), `SaasExplorerTable.tsx` (4)
   - **Root-Cause Fix**:
     - Add `data-astro-prefetch` to all `44` internal `<a href>` callsites across the `19` TSX files.
     - Add a permanent HTML link-hygiene gate to `apps/playground/scripts/verify-build.ts` failing the build on any broken internal `<a href="/...">`, any internal `<a href="/...">` missing `data-astro-prefetch`, or any external `target="_blank"` missing `rel="noopener"`.

5. **`[MEDIUM] D5 (lens15_methodology_hardcoded_phase12_initial_freeze_tag)`** — `apps/playground/src/data/builders/methodology.ts` (+ `apps/playground/src/features/methodology/MethodologyHeroDeck.tsx`, `apps/playground/src/features/methodology/url-state.ts`):
   - **Defect**: `analyzeMethodology()` auto-selects `phase13_pre_squash_final > phase12_initial > phase0_to_9_baseline`, yet `builders/methodology.ts:199` and `MethodologyHeroDeck.tsx:86` hardcode `'phase12_initial'`, and `FREEZE_TAGS` (`methodology/url-state.ts:7`) omits `'phase13_pre_squash_final'`. This silently breaks automatic `P13.28` rollover.
   - **Root-Cause Fix**:
     - Add optional `readonly freezeTag?: MethodologyFreezeTag` to `MethodologyBuilderPaths` in `builders/methodology.ts` and pass it conditionally (`...(paths.freezeTag ? { freezeTag: paths.freezeTag } : {})`) into `analyzeMethodology()` so `phase13_pre_squash_final` auto-activates in `P13.28` while keeping `phase12_initial` active today.
     - Filter `p12Metrics` (rename cleanly if desired) in `MethodologyHeroDeck.tsx:86` by `m.freezeTag === data.meta.freezeTag`.
     - Add `'phase13_pre_squash_final'` to `FREEZE_TAGS` in `apps/playground/src/features/methodology/url-state.ts:7`.
     - Add a regression test in `apps/playground/test/methodology-lens.test.ts` verifying dynamic freeze-tag propagation.

6. **`[LOW] D6 (biome_lint_warnings_and_negative_currency_label_in_phase12)`** — `apps/playground/src/features/people/PeopleHeroDeck.tsx` (+ `apps/playground/src/features/people/people-engine.ts`, `apps/playground/test/saas-apocalypse-lens.test.ts`):
   - **Defect**: `biome check .` flags `4` warnings inside Phase 12 (`PeopleHeroDeck.tsx:907` `formatter: '${c}B'` triggers `lint/suspicious/noTemplateCurlyInString` and formats negative SBC-adjusted FCF values as `$-X.XB` instead of `-$X.XB`; `people-engine.ts:191` `p[0]!.toUpperCase()` triggers `noNonNullAssertion`; `saas-apocalypse-lens.test.ts:299-300` `CANONICAL_PROFILES[0]!` / `[2]!` trigger `noNonNullAssertion`).
   - **Root-Cause Fix**:
     - Replace `formatter: '${c}B'` at `PeopleHeroDeck.tsx:907` with a typed formatter callback returning `v < 0 ? \`-$${Math.abs(v)}B\` : \`$${v}B\`` (handling non-finite cleanly).
     - Replace `p[0]!.toUpperCase()` at `people-engine.ts:191` with `(p[0] ?? '').toUpperCase()`.
     - Narrow `CANONICAL_PROFILES[0]` and `CANONICAL_PROFILES[2]` cleanly at `apps/playground/test/saas-apocalypse-lens.test.ts:299-300` without `!`.
     - Leave the pre-existing `packages/cli/src/validator.ts` `1.1 MiB` size warning untouched.

---

## Verification Plan (Tick 2 Fixer)
1. Apply every root-cause fix (`D1`–`D6`) without weakening any test, validator, or build gate.
2. Add targeted regression tests locking `D1` (version sync), `D2` (`HudChart` lifecycle), `D3` (cross-lens deep links + `0` write-only URL params), `D4` (`verify-build.ts` link/prefetch gate), and `D5` (dynamic Lens 15 freeze tag).
3. Run:
   ```bash
   bun run runner:clean-staging --json && bun run format && bun run ci && bun run playground:ci
   ```
   Confirm `0` errors across all checks, `0` Biome warnings in `apps/playground/`, `0` missing `data-astro-prefetch` anchors across all `16` built HTML routes, and `CITATION.cff === dist/croissant.json === "0.12.0-phase12"`.
4. Write completed round JSON (`defects_found_count: 6`, `defects_fixed_count: 6`, `ci_passed: true`, all `14` `checks_run` IDs, populated `root_cause_fix` per defect) to `.cache/phase-runner/tmp-round.json` and run:
   ```bash
   bun run runner:record-round --phase 12 --input .cache/phase-runner/tmp-round.json --json
   ```
5. Commit atomically on `auto/phases-4-8`:
   ```bash
   bun run runner:commit --message "auto(phase-12): red-team R1 root-cause fixes (6 fixed)" --branch auto/phases-4-8 --mode implement --unit phase_12_redteam_r1 --json
   ```
6. Append history (`action: "redteam_round"`, `step_or_round: "R1"`, `status: "ok"`) via `runner:set-state` and release lock.
