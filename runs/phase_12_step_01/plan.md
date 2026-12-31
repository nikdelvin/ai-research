# Implementation Plan — `P12.01` (Scaffold Custom Astro 5 Obsidian Telemetry HUD Shell, React 19 + Tailwind v4/daisyUI v5 (`obsidian-hud`), Shared Apache ECharts Kit & Build-Time JSON Pipeline (`apps/playground/`))

## Goal Description
Scaffold the static-deployable custom **Astro 5** (`output: 'static'`, `<ClientRouter />` View Transitions + `prefetchAll: true`, NO Starlight docs template) + **React 19** + **Tailwind CSS v4** + **daisyUI v5** (`obsidian-hud` theme) + **Apache ECharts** interactive observatory shell inside `apps/playground/`, governed verbatim by `apps/playground/DESIGN_SYSTEM.md`. Deliver the persistent Ring-grouped HUD chrome (`transition:persist`), top telemetry bar with `Cmd+K` quick-jump palette (`search-index.json`), self-hosted offline `Outfit` + `JetBrains Mono` typography, signature micro-geometry primitives (`.border-fade-*`, `.floating-underline`, `.hud-scan-grid`, `.time-line`, restricted `.hud-chroma`), shared `HudChart` wrapper (`ResizeObserver`, `ChartErrorBoundary`, 2x-retina PNG & neutralized CSV export), build-time `65 MB -> <= 250 KB/route` JSON slice pipeline (`shared.ts` + `overview.ts` + `slice-budget.json`), live 5-band Executive Overview (`/`), zero-404 planned-lens fallback (`/lens/[slug]`), static build hygiene verifier (`verify-build.ts`), and pure-TS unit tests (`playground-shell.test.ts`).

**`ROADMAP.md` Completion Gate**:
- Static-deployable custom Astro 5 + React 19 + Tailwind v4/daisyUI v5 (`obsidian-hud`) + Apache ECharts shell matching `apps/playground/DESIGN_SYSTEM.md`: Executive Overview (`/`), collapsible Ring-grouped left HUD rail (`transition:persist`), top telemetry bar w/ `Cmd+K` quick-jump, `Outfit` + `JetBrains Mono` fonts, `.border-fade-*` / `.floating-underline` / `.hud-scan-grid` / `.hud-chroma` primitives, shared `HudChart` wrapper (`ResizeObserver`, ErrorBoundary, PNG/CSV export), and build-time aggregator enforcing `<= 250 KB/route` compact JSON slices from `dist/views/*.json` with zero backend runtime dependency, passing both `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions) with `../portfolio` and `apps/playground/DESIGN_SYSTEM.md` untouched.

---

## Locked Decisions From `grill.md`
- **`P12.01-Q1` (Monorepo Workspace Integration, Build Pipeline & Generated Slice Lifecycle)**: Add `"apps/*"` to root `package.json` `workspaces` (unified `bun.lock`) and root scripts (`playground:data`, `playground:dev`, `playground:build`, `playground:preview`, `playground:check`, `playground:ci`). Create `apps/playground/package.json` (`@ai-research/playground`, Astro 5 `output: 'static'`, `@astrojs/react`, `react` 19, `react-dom` 19, `@tailwindcss/vite`, `tailwindcss` 4, `daisyui` 5, `echarts`, `@fontsource/jetbrains-mono`, `@astrojs/check`, `typescript`) and `apps/playground/tsconfig.json` (extending `astro/tsconfigs/strict`, `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, path aliases `@config/*`, `@styles/*`, `@layouts/*`, `@components/*`, `@features/*`, `@lib/*`, `@data/*`). Extend root `biome.json` `files.includes` with `apps/playground/src/**/*.{ts,tsx}`, `apps/playground/scripts/**/*.ts`, `apps/playground/test/**/*.ts` (excluding generated JSON and `.astro`), keeping root `tsconfig.json` scoped to `packages/**/*.ts` while `astro check` typechecks `apps/playground/`. Gitignore `apps/playground/src/data/generated/` and `apps/playground/dist/`, regenerating compact slices deterministically via `bun run playground:data` and gating every route slice at `<= 256,000` bytes. Keep root `bun run ci` backward-compatible (`bun test` runs `apps/playground/test/*.test.ts`) and run both `bun run playground:ci` and `bun run ci` in Tick 2.
- **`P12.01-Q2` (Read-Only `../portfolio` Adaptation Boundary, Complete daisyUI v5 `obsidian-hud` Theme & Offline Typography)**: Copy ONLY `public/fonts/outfit/{latin,latin-ext}.woff2` (`31 KB` + `14 KB`) read-only from `../portfolio` into `apps/playground/public/fonts/outfit/` and adapt CSS micro-geometry (`.border-fade-tl/tr/bl/br`, `.floating-underline`, `.time-line`) plus structural idioms (`Grad` -> `HudChroma.astro`, `Headline` -> `LensHeader.astro`, `Links` -> `LensFooterNav.astro`, `Timeline` -> `TimelineItem.astro`, `Divider` -> `HudDivider.astro`). Exclude `background.mp4`, 41 animated rain lines, `body.rgb-shift` CRT scanlines, `overflow: hidden` scroll lock, scrollbar-hiding hacks, `swiper`, and all personal assets/PII (`nikita-stadnik-cv.pdf`, `mockups/`, `og-image.jpg`, personal `config.ts`/socials/`pages/*`). Build `apps/playground/src/styles/hud.css` with `@import "tailwindcss";`, `@plugin "daisyui" { themes: false; }`, complete `@plugin "daisyui/theme"` block for `obsidian-hud` (`default: true; prefersdark: true; color-scheme: dark;`, all semantic `*-content`, `--radius-*`, `--size-*`, `--border: 1px`, `--depth: 0`, `--noise: 0`), `@fontsource/jetbrains-mono`, `prefers-reduced-motion: reduce`, and `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges. Leave `../portfolio` and `apps/playground/DESIGN_SYSTEM.md` byte-untouched (`pipeline.test.ts:17463`).
- **`P12.01-Q3` (Hybrid Persistent-HUD `<ClientRouter />` Shell, `Cmd+K` Quick-Jump Palette & Zero-404 Planned-Lens Route Strategy)**: Single typed source of truth `apps/playground/src/config/lenses.ts` covering `/` (`status: 'live'`) + all `15` lens routes `/lens/01-progress` … `/lens/15-methodology` (`status: 'planned'` in `P12.01`), Ring groups (`1A`, `1B`, `2 & 3A`, `4`, `2B`, `3B`, `3C`, `3D`, `2C`, `2D`, `X`, `M`), paper badges, roadmap step IDs, `<= 14`-word hooks, primary SQLite views, and Prev/Next traversal. Provide `apps/playground/src/pages/lens/[slug].astro` whose `getStaticPaths()` filters strictly to `status === 'planned'` (`0` `404`s, automatically yields to dedicated pages as `P12.02–P12.16` flip `status` to `'live'`). Persistent chrome uses daisyUI v5 `drawer lg:drawer-open`, `<ClientRouter />`, `prefetch: { prefetchAll: true }`, and `transition:persist` on backdrop, left HUD rail, and slim top telemetry bar, syncing active `.floating-underline` and closing the mobile drawer on `astro:page-load`. `CommandPalette.tsx` (`client:load`, daisyUI `<dialog class="modal">`, `Cmd+K`/`Ctrl+K`/`/` trigger, arrow/Enter/Esc navigation) searches all `15` lenses + `119` findings + top `250` highest-cited sources from `search-index.json` (`<= 120 KB`).
- **`P12.01-Q4` (Shared Apache ECharts Kit & Build-Time `overview.ts` Segregated Slices)**: Implement `echarts-theme.ts` (`HUD_PALETTE` `['#22d3ee', '#fb7185', '#34d399', '#fbbf24', '#a78bfa', '#94a3b8']`, transparent canvas, `JetBrains Mono` axis/tooltip, idempotent `registerObsidianHudTheme`), `csv-export.ts` (RFC-4180 quoting + formula-injection neutralization), `ChartErrorBoundary.tsx`, and `HudChart.tsx` (React 19, fixed `min-height` default `380px` zero-CLS, `ResizeObserver` w/ `rAF`, `chart.dispose()` + `astro:before-swap` teardown, 2x-retina `#09090b` PNG export, optional CSV export, `ariaLabel`, `sourceBadge`). Implement `shared.ts` (read-only loaders for `dist/views/*.json` and `data/**/*.yaml`, deterministic JSON writer, `MAX_ROUTE_SLICE_BYTES = 256_000` hard-fail budget guard, `slice-budget.json`) and `overview.ts` producing `overview.json` (`~15–25 KB`: live `summary.json` KPIs, 12-Ring row breakdown, 2030 vs. 2040 Regime `A–E` probability simplex + `[low, high]` bands, `13` structural blockers w/ severity `1–5`, `5` Epochs, `15` lens summary cards) and `search-index.json` (`~45–95 KB`: `15` lenses + `119` compact findings + top `250` cited sources w/ `totalSources: 4177`). Render 5-band `/` obeying `DESIGN_SYSTEM.md` §7 copy budgets.
- **`P12.01-Q5` (Mechanical Test Suite, Static Bundle Hygiene Gate & Zero-Regression Boundary)**: Add `apps/playground/test/playground-shell.test.ts` (registry parity, live temp-dir slice build, `87,105` parity, Regime `A–E` simplex `1.000 ± 1e-6`, `13` blockers, `119` findings, negative `> 256,000 B` throw test, ECharts theme & CSV formula-neutralization tests) and `apps/playground/scripts/verify-build.ts` wired into `bun run playground:ci` (`16` routes present, `0` external CDN URLs, `0` local workstation paths, `0` leaked `../portfolio` PII, `0` raw `dist/views/` blobs, every slice `<= 256,000 B`). Leave `data/`, `packages/`, `content/` dossiers, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched (`0` regressions across all `779+` existing tests).

---

## Guardrails & Upstream Quirks Verified
- **Read-Only `../portfolio` & Zero-PII Rule (`DESIGN_SYSTEM.md` §1.1)**: NEVER modify any file in `../portfolio`. NEVER copy personal assets/PII (`nikita-stadnik-cv.pdf`, `mockups/`, `og-image.jpg`, `background.mp4`, personal `config.ts`/socials/`pages/*`). `verify-build.ts` enforces zero `nikita` / `stadnik` / `nikdelv.in` / `nikita-stadnik-cv` strings in `apps/playground/dist/`.
- **Legibility & Visual Restraint (`DESIGN_SYSTEM.md` §1.1 & §4.2)**: Zero CRT scanlines, `rgb-shift`, or animated rain overlays over charts/tables. `.hud-chroma` is restricted strictly to hero titles, ring tags, and anomaly badges — never body prose, table cells, tooltips, or chart axes. Honor `prefers-reduced-motion: reduce`. Ensure `>= 4.5:1` contrast and `.font-mono-tabular` on every numeric KPI, axis tick, table cell, and timestamp.
- **Editorial Voice & Copy Density (`DESIGN_SYSTEM.md` §7)**: Every visible string is telegraphic scientific telemetry: Header thesis `1` sentence `<= 22 words`; KPI sub-label `<= 8 words`; Chart subtitle `1` line `<= 16 words`; Table cell `<= 15 words`; Overview lens card `1` line `<= 14 words` + `2–3` numeric chips; Counter-evidence drawer `3–5` tight bullets (`[Caveat] -> [Anchor] -> [Impact]`). Zero meta-narration or unanchored qualitative adjectives.
- **Epistemic, Legal & Portability Rules (`AGENTS.md` §4)**: Strictly academic research (non-investment-advice); zero local workstation paths (`/Users/`, `/home/`, `file://`); zero external CDN URLs (`googleapis`, `jsdelivr`, `unpkg`, `cdnjs`); zero raw benchmark items or third-party training corpora; zero backend runtime dependency.
- **Critical Codebase Lock (`packages/cli/test/pipeline.test.ts:17463-17478`)**: Exact Phase 11 baseline strings inside `apps/playground/DESIGN_SYSTEM.md` §6.3 are mechanically tested — **DO NOT modify `apps/playground/DESIGN_SYSTEM.md` in `P12.01`**.
- **daisyUI v5 Configuration & Component Rules**: Use `@plugin "daisyui" { themes: false; }` before defining `@plugin "daisyui/theme" { name: "obsidian-hud"; default: true; prefersdark: true; color-scheme: dark; ... }` with ALL required CSS variables (no comments copied from docs). Set `data-theme="obsidian-hud"` on `<html>`. Use semantic daisyUI colors (`base-*`, `primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error`) without `dark:` prefixes; use `drawer lg:drawer-open` with unique checkbox `id="hud-nav-drawer"`, `<dialog class="modal">` with `<form method="dialog">` for `Cmd+K`, and `collapse collapse-arrow` / `<details>` for Band 5.
- **Biome `2.6.12` & Strict TS**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, `useImportType: error`, `useNodejsImportProtocol: error`, no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width.
- **Data / Canonical Preservation**: Zero mutations to `data/`, `packages/`, `content/` dossiers, or `apps/playground/DESIGN_SYSTEM.md`. Live baseline verified at `HEAD 00df7e4aa1a5b7abffc160a3862a8b0ed500208c` (`87,105` rows across `65/67` tables, `5` eras, `5` regimes, `13` blockers [`5` sev-5, `7` sev-4, `1` sev-3], `119` findings, `174` forecasts across `12` domains, `4,177` sources).

---

## Proposed Changes

### Component 1 — Workspace, Astro 5 / React 19 / Tailwind v4 / daisyUI v5 Config & Offline Styling
#### [MODIFY] `package.json`
- Add `"apps/*"` to `"workspaces"` (`["packages/*", "apps/*"]`).
- Add scripts:
  - `"playground:data": "bun apps/playground/scripts/build-data.ts"`
  - `"playground:dev": "bun run playground:data && bun --cwd apps/playground run dev"`
  - `"playground:build": "bun run playground:data && bun --cwd apps/playground run build"`
  - `"playground:preview": "bun --cwd apps/playground run preview"`
  - `"playground:check": "bun run playground:data && bun --cwd apps/playground run check"`
  - `"playground:ci": "bun run playground:data && bun --cwd apps/playground run check && bun --cwd apps/playground run build && bun apps/playground/scripts/verify-build.ts"`
- Leave existing `ci` script unchanged (`bun test` automatically picks up `apps/playground/test/*.test.ts`).

#### [MODIFY] `biome.json`
- Update `files.includes` to `["packages/**/*.ts", "apps/playground/src/**/*.{ts,tsx}", "apps/playground/scripts/**/*.ts", "apps/playground/test/**/*.ts", "package.json", "tsconfig.json", "biome.json"]` (automatically excludes generated JSON, `dist/`, `.astro/`, and `.astro` templates while keeping strict lint/format on all TS/TSX).

#### [MODIFY] `.gitignore`
- Append `apps/playground/src/data/generated/` and `apps/playground/dist/` (plus confirm `.astro/` and `node_modules/` are already ignored).

#### [NEW] `apps/playground/package.json`
- `"name": "@ai-research/playground"`, `"private": true`, `"type": "module"`.
- Scripts: `"dev": "astro dev"`, `"build": "astro build"`, `"preview": "astro preview"`, `"check": "astro check"`.
- Dependencies: `astro` (`^5.16.0`), `@astrojs/react` (`^4.2.0`), `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `@tailwindcss/vite` (`^4.1.0`), `tailwindcss` (`^4.1.0`), `daisyui` (`^5.0.0`), `echarts` (`^5.6.0` or latest v5/v6 compatible with ESM + TypeScript types — check `bun install` resolution & TS types cleanly), `@fontsource/jetbrains-mono` (`^5.2.0`).
- DevDependencies: `@astrojs/check` (`^0.9.0`), `@types/react` (`^19.0.0`), `@types/react-dom` (`^19.0.0`), `typescript` (`^5.8.0`).

#### [NEW] `apps/playground/tsconfig.json`
- Extend `"astro/tsconfigs/strict"`, enforce `"strict": true`, `"noUncheckedIndexedAccess": true`, `"verbatimModuleSyntax": true`, `"jsx": "react-jsx"`, `"jsxImportSource": "react"`, and path aliases `@config/*`, `@styles/*`, `@layouts/*`, `@components/*`, `@features/*`, `@lib/*`, `@data/*`. Exclude `dist`, `.astro`, `node_modules`.

#### [NEW] `apps/playground/astro.config.mjs`
- `output: 'static'`, `integrations: [react()]`, `vite: { plugins: [tailwindcss()] }`, `prefetch: { prefetchAll: true }`, `devToolbar: { enabled: false }`.

#### [NEW] `apps/playground/public/fonts/outfit/latin.woff2` & `latin-ext.woff2` + `apps/playground/public/favicon.svg`
- Copy ONLY `latin.woff2` (`31 KB`) and `latin-ext.woff2` (`14 KB`) read-only from `../portfolio/public/fonts/outfit/`.
- Author a minimal custom geometric SVG HUD mark (`favicon.svg`, dark `#09090b` tile + cyan `#22d3ee` corner brackets) — NOT copied from `../portfolio`.

#### [NEW] `apps/playground/src/styles/hud.css`
- `@import "tailwindcss";`
- `@import "@fontsource/jetbrains-mono/400.css";`, `500.css`, `600.css`, `700.css` (bundled locally offline as woff2 by Vite — zero external CDN!).
- Self-hosted `@font-face` declarations for `Outfit` (`200/400/600/800`) pointing at `/fonts/outfit/{latin,latin-ext}.woff2`.
- `@plugin "daisyui" { themes: false; }`
- Complete `@plugin "daisyui/theme"` block for `obsidian-hud` (`default: true; prefersdark: true; color-scheme: dark;`) containing all required semantic variables (`--color-base-100: #09090b`, `--color-base-200: #111114`, `--color-base-300: #16161b`, `--color-base-content: #f4f4f5`, `--color-primary: #22d3ee`, `--color-primary-content: #041014`, `--color-secondary: #a78bfa`, `--color-secondary-content: #0e0a1a`, `--color-accent: #34d399`, `--color-accent-content: #04130d`, `--color-neutral: #18181b`, `--color-neutral-content: #e4e4e7`, `--color-info: #38bdf8`, `--color-info-content: #041019`, `--color-success: #34d399`, `--color-success-content: #04130d`, `--color-warning: #fbbf24`, `--color-warning-content: #1a1202`, `--color-error: #fb7185`, `--color-error-content: #1f050a`, `--radius-selector: 0.25rem`, `--radius-field: 0.25rem`, `--radius-box: 0.25rem`, `--size-selector: 0.25rem`, `--size-field: 0.25rem`, `--border: 1px`, `--depth: 0`, `--noise: 0`).
- `:root` custom tokens + `.font-display`, `.font-mono-tabular`, `.border-fade-tl/tr/bl/br`, `.floating-underline`, `.hud-scan-grid`, `.time-line`, `.hud-chroma`, and `@media (prefers-reduced-motion: reduce)` matching `DESIGN_SYSTEM.md` §4.1–§4.2 verbatim. Standard body scrolling preserved (NO `overflow: hidden` scroll lock).

---

### Component 2 — Single-Source Lens Registry, Persistent HUD Shell & 5-Band Primitives
#### [NEW] `apps/playground/src/config/lenses.ts`
- Single typed source of truth (`LensStatus`, `LensRingGroup`, `LensEntry`, `OVERVIEW_ENTRY`, `LENSES` [`15` entries], `RING_GROUPS` [`12` groups], `getLensBySlug`, `getAdjacentLenses`).
- Exact route slugs matching `DESIGN_SYSTEM.md` §2: `/lens/01-progress` … `/lens/15-methodology`, roadmap step IDs `P12.02`–`P12.16`, paper labels (`Paper I`–`Paper XIII`), primary SQLite views, telegraphic `<= 14`-word hooks, and `status: 'planned'` for `01–15` (`OVERVIEW_ENTRY.status: 'live'`). Zero Starlight imports.

#### [NEW] `apps/playground/src/layouts/HudLayout.astro`
- `<html lang="en" data-theme="obsidian-hud">`
- `<head>`: charset, viewport, SVG favicon, title/description, `Outfit` woff2 preloads, `<ClientRouter />`.
- Persistent daisyUI v5 `drawer lg:drawer-open` shell (`id="hud-nav-drawer"`) with `transition:persist` on `HudBackdrop`, `HudSidebar`, and `HudTopbar`; mounts `CommandPalette` (`client:load`, passed `search-index.json` compact array); includes inline client script binding `astro:page-load` to toggle `.floating-underline` / `menu-active` on the current pathname and close mobile drawer on navigation.

#### [NEW] `apps/playground/src/components/` (Astro Primitives)
- `HudBackdrop.astro` — static `.hud-scan-grid` + subtle radial vignette (`pointer-events-none`, `transition:persist`, zero video/rain/CRT).
- `HudSidebar.astro` — collapsible Ring-grouped left HUD rail (`transition:persist`, daisyUI `menu menu-sm`, Overview `/` + `12` Ring groups + `15` lens routes with status dot `live`/`planned` and paper badge, `data-astro-prefetch`).
- `HudTopbar.astro` — slim persistent telemetry bar (`transition:persist`): mobile drawer trigger (`<label for="hud-nav-drawer">`), live corpus badge (`87,105 rows · 13 Papers · 15 Lenses` sourced from `overview.json`), active ring/paper indicator, and `Cmd+K` trigger button.
- `HudChroma.astro` — adapted from `../portfolio` `Grad.astro`, strictly restricted to hero titles, ring tags, and anomaly badges.
- `HudCornerFrame.astro` — reusable 1px `.border-fade-tl/tr/bl/br` corner-bracket card wrapper.
- `HudDivider.astro` — subtle 1px hairline divider adapted from `../portfolio` `Divider.astro`.
- `LensHeader.astro` — Band 1 (`ring` badge, `.hud-chroma` `Outfit` title, `<= 22`-word empirical thesis, paper + SQLite view provenance chips).
- `LensKpiStrip.astro` — Band 2 (`3–4` corner-bracketed `.font-mono-tabular` stat cards w/ `<= 8`-word sub-label + source tag).
- `LensFooterNav.astro` — Prev/Next lens traversal footer adapted from `../portfolio` `Links.astro` with corner brackets and `.floating-underline`.
- `CounterEvidenceDrawer.astro` — Band 5 collapsible daisyUI `<details class="collapse collapse-arrow">` drawer (`3–5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets + scope notice).
- `TimelineItem.astro` — adapted from `../portfolio` `Timeline.astro` using `.time-line` spine + corner-bracketed monospace date badge.

#### [NEW] `apps/playground/src/components/CommandPalette.tsx`
- React 19 `client:load` island using native `<dialog class="modal">` + `<form method="dialog" class="modal-backdrop">`.
- Keyboard shortcuts: `Cmd+K` / `Ctrl+K` (or `/` outside inputs) opens modal, `ArrowUp`/`ArrowDown` moves selection, `Enter` navigates via `astro:transitions/client` `navigate()` (fallback `window.location.href`), `Esc` closes.
- Searches `15` lenses, `119` synthesis findings, and top `250` highest-cited sources from `search-index.json` (showing total-corpus indicator `Top 250 of 4,177 sources`).

---

### Component 3 — Shared Apache ECharts Kit (`obsidian-hud`) & Build-Time Segregated Data Pipeline
#### [NEW] `apps/playground/src/lib/echarts-theme.ts`
- Exports `OBSIDIAN_HUD_THEME_NAME = 'obsidian-hud'`, `HUD_PALETTE` (`['#22d3ee', '#fb7185', '#34d399', '#fbbf24', '#a78bfa', '#94a3b8']`), `buildObsidianHudTheme()`, and idempotent `registerObsidianHudTheme(echarts)` matching `DESIGN_SYSTEM.md` §5 (`backgroundColor: 'transparent'`, `JetBrains Mono` labels, `rgba(255,255,255,0.08)` hairlines, dark tooltip `rgba(9,9,11,0.92)`).

#### [NEW] `apps/playground/src/lib/csv-export.ts`
- Pure-TS RFC-4180 CSV serializer (`escapeCsvCell`, `rowsToCsv`, `triggerDownload`) with formula-injection neutralization (prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` on string values with `'`).

#### [NEW] `apps/playground/src/components/ChartErrorBoundary.tsx`
- React 19 class ErrorBoundary (narrow custom error-recovery facade) rendering a fixed `min-height` HUD error frame with retry trigger so a single chart failure never breaks a lens route.

#### [NEW] `apps/playground/src/components/HudChart.tsx`
- Props: `option: EChartsCoreOption`, `heightPx?: number` (default `380`), `title: string`, `subtitle?: string`, `csvRows?: readonly Record<string, string | number | boolean | null>[]`, `csvFilename?: string`, `ariaLabel: string`, `sourceBadge?: string`, `className?: string`.
- Registers `obsidian-hud` theme once, initializes ECharts with `{ renderer: 'canvas' }`, uses `ResizeObserver` + `requestAnimationFrame` for responsive reflow, disposes cleanly on unmount and `astro:before-swap`, wraps in `ChartErrorBoundary` with fixed `min-height` (zero CLS), and renders one-click **PNG** (`getDataURL({ pixelRatio: 2, backgroundColor: '#09090b' })`) + optional **CSV** buttons in top-right header.

#### [NEW] `apps/playground/src/data/builders/shared.ts`
- Pure Node/Bun read-only loaders: `REPO_ROOT`, `DIST_VIEWS_DIR`, `GENERATED_DATA_DIR`, `MAX_ROUTE_SLICE_BYTES = 256_000`, `readViewJson<T>(fileName)`, `readDataYaml<T>(relPath)`, `enforceSliceBudget(sliceName, bytes)`, `writeGeneratedSlice(outDir, fileName, payload)`.
- Zero mutation of `dist/` or `data/`. Deterministic JSON formatting.

#### [NEW] `apps/playground/src/data/builders/overview.ts`
- Pure builder functions accepting `outDir` (so tests run in `mkdtempSync` without clobbering real outputs):
  - `buildOverviewData(viewsDir?)`: Reads `summary.json`, `v_forecast_scorecard.json`, `data/registries/{eras,regimes,blockers}.yaml`, and `v_synthesis_findings.json` to emit compact `overview.json` (`~15–25 KB`): exact `totalRows`, `ftsIndexedRows`, `populatedTables` (`65`), `registeredTables` (`67`), `sqlViews` (`86`), `jsonViews` (`87`), `sourceCount`, `modelCount`, `evalCount`, `findingCount`, `forecastCount`, `regimeCount`, `blockerCount`, `ringBreakdown` (aggregating all `65` populated table row counts cleanly into the `12` observatory Ring buckets summing exactly to `87,105`), `regimeSimplex2030` & `regimeSimplex2040` (`A–E` point + `[low, high]`, sum verified `1.000 ± 1e-6`), `eras` (`5`), `blockers` (`13` w/ severity `1–5` & ring), `findingsByKind`, `findingsByTier`, and `lensCards` (`15` summary cards w/ live underlying view counts).
  - `buildSearchIndexData(viewsDir?)`: Projects `15` lenses + `119` compact findings (`id`, `title`, `kind`, `tier`, `ring`, target lens href) + top `250` highest-cited sources from `sources.jsonl` (`id`, `title`, `kind`, `year`, `citations`, `href: '/lens/04-timeline'`) with explicit `totalSources: 4177` header (`<= 120 KB`).
  - `writeSliceBudgetManifest(outDir, entries)`: Emits `slice-budget.json` recording exact byte sizes and `%` of `256,000 B` ceiling.

#### [NEW] `apps/playground/scripts/build-data.ts`
- CLI entrypoint running `buildOverviewData`, `buildSearchIndexData`, writing `overview.json`, `search-index.json`, and `slice-budget.json` to `apps/playground/src/data/generated/`, printing exact byte counts, and failing non-zero if any slice exceeds `256,000` bytes.

---

### Component 4 — Executive Overview (`/`), Planned-Lens Fallback, Bundle Gate & Docs
#### [NEW] `apps/playground/src/features/overview/OverviewDeck.tsx`
- React 19 `client:load` island consuming typed `OverviewPayload`:
  - **2-Column ECharts Deck (`HudChart`)**:
    1. *2030 vs. 2040 Regime `A–E` Probability Simplex* — grouped horizontal/vertical bar + custom `[low, high]` credible-interval whiskers (`#22d3ee` 2030, `#a78bfa` 2040), CSV exportable, `sourceBadge: "v_forecast_scorecard"`.
    2. *Canonical Corpus Volume by Ring (`87,105` Rows)* — horizontal log-scaled bar chart across the `12` observatory Ring groups summing to `87,105`, CSV exportable, `sourceBadge: "summary.json"`.
  - **Interactive 13-Blocker Severity Matrix & Epoch Strip**: URL-synced severity filter pills (`All` / `Sev 5` / `Sev 4` / `Sev 3` via `URLSearchParams`), compact tabular rows (`<= 15 words`/cell, zero filler), plus compact `5`-Epoch horizontal timeline markers.
  - **15-Lens Index Grid**: Corner-bracketed cards grouping all `15` lenses with `<= 14`-word empirical hook, Ring/Paper badge, live underlying row count chip, and `LIVE` / `SCHEDULED` status pill linking to `/lens/<slug>`.

#### [NEW] `apps/playground/src/pages/index.astro`
- Full 5-band Obsidian Telemetry HUD Executive Overview importing build-time `overview.json` + `search-index.json`:
  - Band 1: `LensHeader` (Ring `00` · `13`-Paper Monograph Program · telegraphic `<= 22`-word thesis).
  - Band 2: `LensKpiStrip` (`4` cards: `87,105` canonical rows, `4,177` SHA-verified sources, `1,199` deduplicated models, `119` synthesis findings / `174` forecasts).
  - Band 3 & 4: `OverviewDeck` (`client:load`, zero CLS).
  - Band 5: `CounterEvidenceDrawer` (`4` tight bullets: `65/67` populated tables w/ `P12.16` pending methodology tables; `E5` preregistered regime priors pending Brier resolution; non-investment-advice / Goldwater / anti-contamination scope; static segregated slices vs. full `65 MB` `dist/views/`).

#### [NEW] `apps/playground/src/pages/lens/[slug].astro`
- `getStaticPaths()` filters strictly to `LENSES.filter((l) => l.status === 'planned')`.
- Renders a compact HUD scheduled-telemetry view using `HudLayout`, `LensHeader`, `LensKpiStrip`, `HudCornerFrame` listing primary SQLite views, Ring/Paper code, roadmap step ID (`P12.02–P12.16`), and `LensFooterNav` — `0` `404`s across all `16` routes, automatically yielding when dedicated pages flip `status` to `'live'`.

#### [NEW] `apps/playground/scripts/verify-build.ts`
- Post-build static hygiene gate scanning `apps/playground/dist/` and `apps/playground/src/data/generated/`:
  1. Verifies `index.html` + all `15` `/lens/<slug>/index.html` files exist.
  2. Verifies every file in `src/data/generated/` (and inline payload budget) is `<= 256,000` bytes (`slice-budget.json` parity).
  3. Scans all built `.html`, `.css`, `.js` for forbidden external CDN URLs (`fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr.net`, `unpkg.com`, `cdnjs.cloudflare.com`), local workstation paths (`/Users/`, `/home/`, `file:///`), leaked `../portfolio` PII (`nikita`, `stadnik`, `nikdelv.in`, `nikita-stadnik-cv`), and raw `dist/views/` copies.
  4. Exits non-zero with exact file/line diagnostics on any hit.

#### [NEW] `apps/playground/test/playground-shell.test.ts`
- Pure-TS `bun:test` tests:
  - `LENSES` registry parity (`15` unique routes matching `DESIGN_SYSTEM.md` §2, valid Prev/Next chain, zero Starlight imports in `apps/playground/`).
  - Live temp-dir `buildOverviewData()` + `buildSearchIndexData()` asserting `<= 256,000 B`, `totalRows === summary.total_rows` (`87,105`), `ringBreakdown` sums strictly to `totalRows`, `2030` & `2040` Regime `A–E` simplex sums `=== 1.000 ± 1e-6`, `blockers.length === 13`, `sev5 === 5`, `sev4 === 7`, `sev3 === 1`, `findings === 119`.
  - Negative test asserting `enforceSliceBudget()` throws when payload exceeds `256,000` bytes.
  - `buildObsidianHudTheme()` palette/transparent background/mono font checks.
  - `rowsToCsv()` RFC-4180 quoting and formula-injection neutralization (`=SUM`, `+1`, `@cmd`, `-2`).

#### [MODIFY] `AGENTS.md` & `ROADMAP.md` (Tick 2 Only)
- Document `bun run playground:{data,dev,build,preview,check,ci}` and `apps/playground/` conventions in `AGENTS.md` §5/§6.
- Mark **`P12.01`** `[x]` in `ROADMAP.md` with completion date and verified route count, slice byte sizes, test count, and zero-regression confirmation.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & Generated-Slice Parity Checks**:
   - Confirm `bun run playground:data` outputs exact byte sizes for `overview.json`, `search-index.json`, and `slice-budget.json` (all `<< 256,000 B`).
   - Run `bun run query "SELECT SUM(n) FROM (SELECT COUNT(*) n FROM sources)"` / compare `overview.json` `totalRows`, `ringBreakdown` sum, `blockers` (`13`: `5/7/1`), `eras` (`5`), `regimes` (`5`), `macro_regime` `2030`/`2040` simplices (`1.000`), and `findings` (`119`) 1:1 against `dist/views/summary.json` and `dist/ai-research.sqlite`.
   - Confirm `git -C ../portfolio status --short` is clean/unchanged and `apps/playground/DESIGN_SYSTEM.md` diff is empty.
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Surface all four honest Observatory caveats in Band 5 of `/`: (1) `2/67` methodology tables remain empty until `P12.16` (`phase12_initial` freeze); (2) Regime `A–E` bars are preregistered `E5` priors subject to `2030–2040` Brier scoring rather than settled consensus; (3) `search-index.json` covers top `250` cited sources out of `4,177` (full table lives in Lens 4 / SQLite); (4) academic non-investment-advice, Goldwater-Rule, and anti-contamination scope applies across every lens.

## Verification Plan (Tick 2 Stage 6)
1. **Workspace Install**: `bun install` (updates root `bun.lock` cleanly for `"apps/*"`).
2. **Observatory Build & Static Hygiene Gate**: `bun run playground:ci` (runs `playground:data`, `astro check`, `astro build`, and `verify-build.ts` — must exit `0`, `16/16` routes, `0` CDN, `0` PII, `0` local paths, every slice `<= 256,000 B`).
3. **Unit & Regression Tests + Full CI**: `bun test apps/playground/test/playground-shell.test.ts && bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across all `779+` existing tests + new shell tests, `87,105` validated rows, `0` errors).
4. **Read-Only Guard Checks**: `git diff --stat apps/playground/DESIGN_SYSTEM.md` (empty) and `git -C ../portfolio status --short` (unchanged).
5. **Commit Gate**: `bun run runner:commit --message "auto(P12.01): scaffold Astro 5 Obsidian Telemetry HUD shell, ECharts kit & build-time slice pipeline" --branch auto/phases-4-8 --mode implement --unit phase_12_step_01 --step P12.01 --json`.
