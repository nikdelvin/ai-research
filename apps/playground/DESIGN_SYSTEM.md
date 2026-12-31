# `DESIGN_SYSTEM.md` — Phase 12 Obsidian Telemetry HUD Specification

> **Binding UI Contract for `P12.01–P12.16`**: Every autonomous or interactive Phase 12 step building `apps/playground/` MUST follow this architecture, token system, routing contract, and 5-band lens anatomy verbatim. Zero external CDN dependencies, zero local workstation paths, and zero runtime backend services.

---

## 1. Framework & Charting Stack

- **Static Shell**: Custom **Astro 5** (`output: 'static'`, **NO** Astro Starlight docs-wiki template) with `<ClientRouter />` View Transitions + `data-astro-prefetch` on every internal link.
- **Interactive Islands**: **`@astrojs/react` (`React 19`)**, strictly scoped (`client:load` for hero charts / top HUD controls; `client:visible` for below-the-fold charts, data tables, and simulators).
- **Styling**: **`@tailwindcss/vite` (Tailwind CSS v4)** + **daisyUI v5** configured with custom theme `obsidian-hud` (`default: true; prefersdark: true; color-scheme: dark;`).
- **Visualization Engine**: **Apache ECharts (`echarts`)** wrapped behind one shared `HudChart` React component with our registered `obsidian-hud` theme, `ResizeObserver`, zoom/pan, and PNG/CSV export.
- **Typography**: **`Outfit`** (`200/400/600/800`, display headings & uppercase HUD labels) + **`JetBrains Mono`** (`font-variant-numeric: tabular-nums` on every KPI, axis tick, table cell, p-value, Brier score, and timestamp). Bundle locally via `@fontsource/outfit` + `@fontsource/jetbrains-mono` (or self-hosted `public/fonts/*.woff2`) so builds succeed offline.

### 1.1 Sibling Design Reference (`../portfolio` — Read-Only Starting Point)

- **Permitted Read-Only Reuse (`P12.01–P12.16`)**: The sibling `../portfolio` Astro workspace is available read-only as the canonical visual reference and starting point. `P12.01` may inspect it and copy/adapt reusable styling primitives, self-hosted `Outfit` font files (`public/fonts/outfit/*.woff2`), subtle backdrop assets (toned down for high-contrast scientific chart legibility and honoring `prefers-reduced-motion`), and Astro HUD components (`src/styles/global.css`, `src/components/Background.astro`, `Grad.astro`, `Headline.astro`, `Links.astro`, `Timeline.astro`, `Divider.astro`, `Layout.astro`) into `apps/playground/`.
- **Strict Prohibitions**:
  1. **NEVER modify** any file inside `../portfolio`.
  2. **NEVER copy personal content, assets, or PII** (`nikita-stadnik-cv.pdf`, `public/mockups/`, personal `og-image.jpg`, personal email/socials, `src/config.ts` personal identity, or `src/pages/*` personal copy).
  3. **NEVER layer heavy kinetic effects** (CRT scanlines, `rgb-shift`, animated rain lines) over dense data tables or Apache ECharts canvases — keep `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges so charts remain ultra-crisp.

---

## 2. Hybrid Persistent-HUD Routing & `ClientRouter` Contract

One Executive Overview (`/`) plus **15 dedicated static Astro routes**, each owning an isolated feature slice (`apps/playground/src/features/<domain>/`) and build-time data aggregator (`apps/playground/src/data/builders/<lens>.ts`):

| Step | Route | Ring / Paper | Feature Slice | Builder Module |
| :--- | :--- | :--- | :--- | :--- |
| `P12.01` | `/` | Overview | `src/features/overview/` | `src/data/builders/overview.ts` |
| `P12.02` | `/lens/01-progress` | `1A` · Paper I | `src/features/progress/` | `src/data/builders/progress.ts` |
| `P12.03` | `/lens/02-lineage` | `1A` · Paper I | `src/features/lineage/` | `src/data/builders/lineage.ts` |
| `P12.04` | `/lens/03-economics` | `1A` · Paper I | `src/features/economics/` | `src/data/builders/economics.ts` |
| `P12.05` | `/lens/04-timeline` | `1A/All` | `src/features/timeline/` | `src/data/builders/timeline.ts` |
| `P12.06` | `/lens/05-corpora` | `1B` · Paper II | `src/features/corpora/` | `src/data/builders/corpora.ts` |
| `P12.07` | `/lens/06-macro` | `2 & 3A` · Papers III–IV | `src/features/macro/` | `src/data/builders/macro.ts` |
| `P12.08` | `/lens/07-trajectories` | `4` · Paper V | `src/features/trajectories/` | `src/data/builders/trajectories.ts` |
| `P12.09` | `/lens/08-robotics` | `2B` · Paper VI | `src/features/robotics/` | `src/data/builders/robotics.ts` |
| `P12.10` | `/lens/09-people` | `3B` · Paper VII | `src/features/people/` | `src/data/builders/people.ts` |
| `P12.11` | `/lens/10-cognition` | `3C` · Paper VIII | `src/features/cognition/` | `src/data/builders/cognition.ts` |
| `P12.12` | `/lens/11-evolutionary` | `3D` · Paper IX | `src/features/evolutionary/` | `src/data/builders/evolutionary.ts` |
| `P12.13` | `/lens/12-software-history` | `2C` · Paper X | `src/features/software-history/` | `src/data/builders/software-history.ts` |
| `P12.14` | `/lens/13-saas-apocalypse` | `2D` · Paper XI | `src/features/saas-apocalypse/` | `src/data/builders/saas-apocalypse.ts` |
| `P12.15` | `/lens/14-synthesis` | `X` · Paper XII | `src/features/synthesis/` | `src/data/builders/synthesis.ts` |
| `P12.16` | `/lens/15-methodology` | `M` · Paper XIII | `src/features/methodology/` | `src/data/builders/methodology.ts` |

- Mark the left Ring-grouped HUD rail, top telemetry bar, and `.hud-scan-grid` backdrop with `transition:persist` so navigating between `/` and `/lens/*` feels instantaneous with zero chrome flicker.
- Keep `src/config/lenses.ts` as the single typed source of truth for route slugs, titles, ring codes, paper badges, and Prev/Next traversal.

---

## 3. Build-Time Data Segregation Contract (`65 MB` → `<= 250 KB/route`)

`dist/views/` totals `65 MB` (single views reach `10 MB`). **Never import or fetch raw multi-MB `dist/views/*.json` files directly inside client React bundles.**

- Each builder module (`src/data/builders/<lens>.ts`) executes strictly at build time in Node/Bun, reads `../../dist/views/*.json` (read-only), aggregates/projects only the fields rendered by that lens, and emits a compact, typed static payload into `src/data/generated/<lens>.json` (or Astro page props).
- **Hard Payload Ceiling**: Each route's serialized client JSON payload MUST stay **`<= 250 KB`** uncompressed (prefer pre-binned series, paginated/searchable compact arrays, and top-N projections with explicit total-count headers). Verify slice sizes in the `P12.01` / `P12.16` build gate.
- **State Taxonomy**:
  - **Server / Build Data**: Static typed JSON props passed into islands (immutable).
  - **URL**: Store active sub-tabs, entity filters, model diff IDs, and simulator scenarios in `window.location.search` (`URLSearchParams`).
  - **UI**: Local to leaf React components; wrap every chart and data-table widget in an ErrorBoundary + fixed `min-height` container (zero CLS).

---

## 4. "Obsidian Telemetry HUD" Color, Typography & CSS Primitives

### 4.1 Semantic Tokens & daisyUI v5 `obsidian-hud` Theme

```css
/* apps/playground/src/styles/hud.css */
@import "tailwindcss";
@plugin "daisyui";

@plugin "daisyui/theme" {
  name: "obsidian-hud";
  default: true;
  prefersdark: true;
  color-scheme: dark;
  --color-base-100: #09090b;
  --color-base-200: #111114;
  --color-base-300: #16161b;
  --color-base-content: #f4f4f5;
  --color-primary: #22d3ee;
  --color-primary-content: #041014;
  --color-secondary: #a78bfa;
  --color-secondary-content: #0e0a1a;
  --color-accent: #34d399;
  --color-accent-content: #04130d;
  --color-info: #38bdf8;
  --color-success: #34d399;
  --color-warning: #fbbf24;
  --color-error: #fb7185;
}

:root {
  --bg-void: #09090b;
  --bg-panel: #111114;
  --bg-elevated: #16161b;
  --border-hairline: rgba(255, 255, 255, 0.08);
  --border-active: rgba(255, 255, 255, 0.18);
  --text-primary: #f4f4f5;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --hud-cyan: #22d3ee;
  --hud-crimson: #fb7185;
  --hud-emerald: #34d399;
  --hud-amber: #fbbf24;
  --hud-violet: #a78bfa;
  --hud-slate: #94a3b8;
  --font-display: "Outfit", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}
```

### 4.2 Signature Micro-Geometry CSS Primitives

```css
.font-display { font-family: var(--font-display); }
.font-mono-tabular {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* 1px gradient-fade corner brackets for KPI cards, primary chart frames & date badges */
.border-fade-tl { border-width: 1px; border-style: solid; border-image: linear-gradient(to bottom right, rgba(255,255,255,0.65) 0%, transparent 55%) 1; }
.border-fade-tr { border-width: 1px; border-style: solid; border-image: linear-gradient(to bottom left,  rgba(255,255,255,0.65) 0%, transparent 55%) 1; }
.border-fade-bl { border-width: 1px; border-style: solid; border-image: linear-gradient(to top right,    rgba(255,255,255,0.65) 0%, transparent 55%) 1; }
.border-fade-br { border-width: 1px; border-style: solid; border-image: linear-gradient(to top left,     rgba(255,255,255,0.65) 0%, transparent 55%) 1; }

/* Luminous center-fade bottom hairline on active nav items, tabs & HUD links */
@keyframes floatUnderline {
  0%, 100% { transform: translateX(-5%); }
  50% { transform: translateX(5%); }
}
.floating-underline { position: relative; }
.floating-underline::after {
  content: "";
  position: absolute;
  bottom: -1px;
  left: 5%;
  width: 90%;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, var(--hud-cyan) 50%, transparent 100%);
  animation: floatUnderline 3.5s ease-in-out infinite;
}

/* Subtle 3% static diagonal hairline grid backdrop */
.hud-scan-grid {
  background-image:
    repeating-linear-gradient(45deg, transparent 0, transparent 14px, rgba(255,255,255,0.03) 14px, rgba(255,255,255,0.03) 15px),
    repeating-linear-gradient(315deg, transparent 0, transparent 14px, rgba(255,255,255,0.02) 14px, rgba(255,255,255,0.02) 15px);
}

/* Vertical timeline spine */
.time-line {
  background: linear-gradient(to top, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%);
}

/* Chromatic micro-offset — RESTRICTED strictly to hero titles, ring tags & anomaly badges */
.hud-chroma {
  text-shadow:
    0.5px 0.5px 0 rgba(255, 0, 68, 0.55),
    -0.5px -0.5px 0 rgba(0, 255, 255, 0.55);
}

@media (prefers-reduced-motion: reduce) {
  .floating-underline::after { animation: none; }
}
```

> **Legibility Guardrail**: NEVER apply `.hud-chroma` to body prose, table cells, tooltips, or chart axis labels. All numeric tables and chart readouts MUST use `.font-mono-tabular` at high contrast (`>= 4.5:1`).

---

## 5. Shared Apache ECharts Dark HUD Theme & `HudChart` Wrapper

- **`src/lib/echarts-theme.ts`**: Registers `echarts.registerTheme('obsidian-hud', ...)` with:
  - `backgroundColor: 'transparent'`
  - Palette: `['#22d3ee', '#fb7185', '#34d399', '#fbbf24', '#a78bfa', '#94a3b8']`
  - Axis & splitline hairlines: `rgba(255,255,255,0.08)`, axis labels in `JetBrains Mono` `#a1a1aa`
  - Tooltip: `backgroundColor: 'rgba(9,9,11,0.92)'`, `borderColor: 'rgba(255,255,255,0.14)'`, `textStyle: { color: '#f4f4f5', fontFamily: 'JetBrains Mono' }`
- **`src/components/HudChart.tsx`**:
  - Props: `option`, `heightPx` (default `380`, fixed `min-height` for zero CLS), `title`, `subtitle`, `csvRows`, `ariaLabel`, `sourceBadge`.
  - Uses `ResizeObserver` for responsive canvas reflow, disposes ECharts cleanly in `useEffect` cleanup (`chart.dispose()`), wraps render in an ErrorBoundary, and exposes one-click **PNG** (`getDataURL({ pixelRatio: 2, backgroundColor: '#09090b' })`) + optional **CSV** export buttons in the top-right card header.

---

## 6. Navigation Chrome & Mandatory 5-Band Lens Anatomy

### 6.1 Persistent Shell Chrome
- **Collapsible Left Ring-Grouped HUD Rail** (`transition:persist`, slide-over drawer below `lg`): Overview (`/`) → Ring `1A` (`01–04`) → Ring `1B` (`05`) → Rings `2 & 3A` (`06`) → Ring `4` (`07`) → Ring `2B` (`08`) → Ring `3B` (`09`) → Ring `3C` (`10`) → Ring `3D` (`11`) → Ring `2C` (`12`) → Ring `2D` (`13`) → Ring `X` (`14`) → Ring `M` (`15`).
- **Slim Top Telemetry Bar** (`transition:persist`): Live corpus badge (`87,102 rows · 13 Papers · 15 Lenses`), active ring indicator, mobile drawer trigger, and **`Cmd+K` Quick-Jump Palette** searching all `15` lenses, headline findings, and compact source index (`<= 250 KB`).
- **Prev/Next Lens HUD Footer** at the bottom of every lens page.

### 6.2 Mandatory 5-Band Scientific Report Anatomy (`P12.02–P12.16`)
1. **HUD Lens Header**: Ring badge (`1px` corner-bracket frame) + `.hud-chroma` `Outfit` title + 1-sentence empirical thesis + Paper/SQLite-view provenance chips.
2. **KPI Telemetry Strip**: `3–4` corner-bracketed stat cards with `.font-mono-tabular` primary figure, uncertainty/comparison band, and source view tag.
3. **Primary Interactive ECharts Deck**: Full-width or 2-column responsive `HudChart` panels with URL-synced filter/cohort controls, zoom, and PNG/CSV export.
4. **Evidence Table or Client-Side Simulator**: Searchable/sortable tabular evidence slice (`<= 250 KB` route budget) and/or live parameter simulator (e.g., Robotics TCO breakeven, Power-ESS replicator dynamics, 9-Archetype weight scorer).
5. **Collapsible *Counter-Evidence, Limitations & Methodology* Drawer**: Steelmanned disconfirming evidence, data gaps/censoring caveats, and non-investment/Goldwater/anti-contamination scope notice where applicable.
