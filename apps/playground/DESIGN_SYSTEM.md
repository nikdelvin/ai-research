# `DESIGN_SYSTEM.md` — Phase 12 Obsidian Telemetry HUD Specification

> **Binding UI Contract for `P12.01–P12.16`**: Every autonomous or interactive Phase 12 step building `apps/playground/` MUST follow this architecture, token system, routing contract, 5-band lens anatomy, and **§7 Editorial Voice & Copy Density Contract** verbatim. Zero external CDN dependencies, zero local workstation paths, and zero runtime backend services.

---

## 1. Framework & Charting Stack

- **Static Shell**: Custom **Astro 5** (`output: 'static'`, **NO** Astro Starlight docs-wiki template) with `<ClientRouter />` View Transitions + `data-astro-prefetch` on every internal link.
- **Interactive Islands**: **`@astrojs/react` (`React 19`)**, strictly scoped (`client:load` for hero charts / top HUD controls; `client:visible` for below-the-fold charts, data tables, and simulators).
- **Styling**: **`@tailwindcss/vite` (Tailwind CSS v4)** + **daisyUI v5** configured with custom theme `obsidian-hud` (`default: true; prefersdark: true; color-scheme: dark;`).
- **Visualization Engine**: **Apache ECharts (`echarts`)** wrapped behind one shared `HudChart` React component with our registered `obsidian-hud` theme, `ResizeObserver`, zoom/pan, and PNG/CSV export.
- **Typography**: Single font family — **`Outfit`** (variable weights `100 900`, self-hosted offline `public/fonts/outfit/{latin,latin-ext}.woff2` via `withBase(...)` inline `@font-face` in `HudLayout.astro`) across 100% of DOM elements (`body`, `code`, `pre`, `kbd`, buttons, inputs, tables, and `.font-mono-tabular` with `font-variant-numeric: tabular-nums`) and every Apache ECharts canvas. Zero monospace fonts (`JetBrains Mono` removed completely). Cyrillic glyphs on `/ru/guide` gracefully inherit OS geometric sans.
- **Zero Roundness (`0px`)**: Strictly sharp `0px` corners everywhere (`--radius-selector/field/box: 0rem` + hard `border-radius: 0 !important` overrides on controls including `status`, `toggle`, `checkbox`, `radio`, `range` track/thumb, `badge`, `btn`, `input`, `kbd`, `tab`, `modal-box`, `alert`, `collapse`, `dropdown-content`, `progress`, SVG `rx="0"`, favicon, and all ECharts primitives/markers).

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
  --color-base-100: #0a0a0a;
  --color-base-200: #121212;
  --color-base-300: #1a1a1a;
  --color-base-content: #f4f4f5;
  --color-primary: #ffffff;
  --color-primary-content: #0a0a0a;
  --color-secondary: #d4d4d8;
  --color-secondary-content: #0a0a0a;
  --color-accent: #e4e4e7;
  --color-accent-content: #0a0a0a;
  --color-neutral: #181818;
  --color-neutral-content: #e4e4e7;
  --color-info: #ffffff;
  --color-info-content: #0a0a0a;
  --color-success: #4ade80;
  --color-warning: #fbbf24;
  --color-error: #fb7185;
  --radius-selector: 0rem;
  --radius-field: 0rem;
  --radius-box: 0rem;
}

:root {
  --bg-void: #0a0a0a;
  --bg-panel: #121212;
  --bg-elevated: #1a1a1a;
  --border-hairline: rgba(255, 255, 255, 0.1);
  --border-active: rgba(255, 255, 255, 0.26);
  --text-primary: #f4f4f5;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --font-display: "Outfit", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Outfit", ui-sans-serif, system-ui, sans-serif;
}
```

### 4.2 Signature Micro-Geometry CSS Primitives

```css
.font-display { font-family: var(--font-display); font-optical-sizing: auto; }
.font-mono-tabular {
  font-family: var(--font-display);
  font-optical-sizing: auto;
  font-variant-numeric: tabular-nums;
}

/* 1px pure #fff gradient-fade corner brackets matching ../portfolio */
.border-fade-tl { border-width: 1px; border-style: solid; border-image: linear-gradient(to bottom right, #fff 0%, transparent 50%, transparent 100%) 1; }
.border-fade-tr { border-width: 1px; border-style: solid; border-image: linear-gradient(to bottom left,  #fff 0%, transparent 50%, transparent 100%) 1; }
.border-fade-bl { border-width: 1px; border-style: solid; border-image: linear-gradient(to top right,    #fff 0%, transparent 50%, transparent 100%) 1; }
.border-fade-br { border-width: 1px; border-style: solid; border-image: linear-gradient(to top left,     #fff 0%, transparent 50%, transparent 100%) 1; }

/* Luminous pure #fff center-fade bottom hairline + glassy white hover sweep */
.floating-underline { position: relative; }
.floating-underline::after {
  content: "";
  position: absolute;
  bottom: -1px;
  left: 5%;
  width: 90%;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, #fff 50%, transparent 100%);
  animation: floatUnderline 3s ease-in-out infinite;
}
.floating-underline:hover::after {
  opacity: 0.1;
  height: calc(100% + 2px);
  width: 100%;
  left: 0;
}

/* Portfolio pulsing diagonal white hatch backdrop (.lines-1 / .lines-2, peak 0.04, paused under prefers-reduced-motion) */
/* Crisp 6px 0px monochrome scrollbars (scrollbar-width: thin + ::-webkit-scrollbar) */

/* Vertical timeline spine */
.time-line {
  background: linear-gradient(to top, transparent 0%, #fff 50%, transparent 100%);
}

/* Chromatic micro-offset — exact portfolio formula, RESTRICTED strictly to hero titles, ring tags & anomaly badges */
.hud-chroma {
  text-shadow:
    0.5px 0.5px 0 rgba(255, 0, 0, 0.75),
    -0.5px -0.5px 0 rgba(0, 255, 255, 0.75);
}

/* Rotated square diamond chevron (../portfolio ListItem motif) */
.hud-diamond {
  display: inline-block;
  width: 0.45rem;
  height: 0.45rem;
  transform: rotate(135deg);
  border-width: 1px;
  border-style: solid;
  border-image: linear-gradient(to bottom right, #fff 0%, transparent 50%, transparent 100%) 1;
}

@media (prefers-reduced-motion: reduce) {
  .floating-underline::after { animation: none; }
  .lines-1 { animation: none; opacity: 0.025; }
  .lines-2 { animation: none; opacity: 0; }
}
```

> **Legibility Guardrail**: NEVER apply `.hud-chroma` to body prose, table cells, tooltips, or chart axis labels. All numeric tables and chart readouts MUST use `.font-mono-tabular` at high contrast (`>= 4.5:1`).

---

## 5. Shared Apache ECharts Dark HUD Theme & `HudChart` Wrapper

- **`src/lib/echarts-theme.ts`**: Registers `echarts.registerTheme('obsidian-hud', ...)` with:
  - `backgroundColor: 'transparent'`
  - Controlled scientific data palette: `['#22d3ee', '#fb7185', '#4ade80', '#fbbf24', '#a78bfa', '#94a3b8']`
  - Axis & splitline hairlines: `rgba(255,255,255,0.1)`, ALL text/axis/legend/tooltip labels in `HUD_FONT_FAMILY` (`"Outfit", ui-sans-serif, system-ui, sans-serif`)
  - Sharp `0px` geometry globally: `tooltip.borderRadius: 0`, `tooltip.backgroundColor: 'rgba(10,10,10,0.96)'`, `tooltip.borderColor: 'rgba(255,255,255,0.22)'`, `legend.icon: 'rect'`, `legend.pageIconColor: '#ffffff'`, `bar`/`treemap`/`sankey`/`dataZoom` `borderRadius: 0`, and `line`/`scatter`/`effectScatter`/`graph`/`tree`/`radar` `symbol: 'rect'` (or explicit `'diamond'`/`'triangle'`, zero circles)
- **`src/components/HudChart.tsx`**:
  - Props: `option`, `heightPx` (default `380`, fixed `min-height` for zero CLS), `title`, `subtitle`, `csvRows`, `ariaLabel`, `sourceBadge`.
  - Uses `ResizeObserver` for responsive canvas reflow, refreshes canvas on `document.fonts.ready` so `Outfit` paints reliably inside `<canvas>`, disposes ECharts cleanly in `useEffect` cleanup (`chart.dispose()`), wraps render in an ErrorBoundary, and exposes one-click **PNG** (`getDataURL({ pixelRatio: 2, backgroundColor: '#0a0a0a' })`) + optional **CSV** export buttons in the top-right card header.

---

## 6. Navigation Chrome & Mandatory 5-Band Lens Anatomy

### 6.1 Persistent Shell Chrome
- **Unified `56px` (`h-14`) Top Seam & 4-Section Primary Navigation (`HudTopbar.astro`, `transition:persist`)**: Identical `56px` height across both `HudTopbar` and `HudSidebar`'s brand bar (`0px` seam mismatch). Left cluster houses the mobile drawer trigger, desktop rail collapse/expand toggle (`hud-rail-collapsed` in `localStorage`, triggers `resize` for ECharts reflow), and compact active route context indicator. Center cluster hosts the 4 primary sections (**Overview · Guide · Lenses 15 · Papers 13**). Right cluster hosts the adaptive corpus count, adaptive locale switcher (`EN | RU` pills at `<= 3` locales, dropdown at `4+`), and **`Cmd+K` Quick-Jump Palette** (`shrink-0` badges, truncated paths). Reading routes (`/guide`, `/ru/guide`, future `/papers/*`) activate a **`2px` reading-progress hairline** (`#hud-reading-progress`) along the bottom edge of `HudTopbar`.
- **Contextual Collapsible Left Rail (`HudSidebar.astro`, `w-68`, `transition:persist`, slide-over drawer below `lg`)**: Houses quick-links (`Overview` · `Guide`), a **`Lenses (15) | Papers (13)`** daisyUI `tabs` switcher, and 3 compact thematic lens groups (`Core · R1–R4`, `Minds & Systems · R2B–3D`, `Software & Meta · R2C–M`) so all 15 lenses fit above the fold at `1280×800`. The `Papers (13)` tab reads `src/config/papers.ts` (`PAPERS` — showing clean Ring labels and linking unpublished papers to their live lenses until flipped to `live`), plus an `AI Exports` (`llms.txt · llms-full.txt · .md`) footer preview.
- **Prev/Next Lens HUD Footer** at the bottom of every lens page.

### 6.2 Mandatory 5-Band Scientific Report Anatomy (`P12.02–P12.16`)
1. **HUD Lens Header**: Ring badge (`1px` corner-bracket frame) + `.hud-chroma` `Outfit` title + 1-sentence empirical thesis + Paper/SQLite-view provenance chips.
2. **KPI Telemetry Strip**: `3–4` corner-bracketed stat cards with `.font-mono-tabular` primary figure, uncertainty/comparison band, and source view tag.
3. **Primary Interactive ECharts Deck**: Full-width or 2-column responsive `HudChart` panels with URL-synced filter/cohort controls, zoom, and PNG/CSV export.
4. **Evidence Table or Client-Side Simulator**: Searchable/sortable tabular evidence slice (`<= 250 KB` route budget) and/or live parameter simulator (e.g., Robotics TCO breakeven, Power-ESS replicator dynamics, 9-Archetype weight scorer).
5. **Collapsible *Counter-Evidence, Limitations & Methodology* Drawer**: Steelmanned disconfirming evidence, data gaps/censoring caveats, and non-investment/Goldwater/anti-contamination scope notice where applicable.

### 6.3 Lens 15 (`/lens/15-methodology`) — Complete 7-Pillar Research Operations Telemetry Contract

Lens 15 MUST function as the full **Research Operations & Corpus Telemetry Observatory** covering **7 zero-PII aggregate pillars** — not just active-time accounting. Every pillar MUST be snapshotted during `P12.16` (`freeze_tag: "phase12_initial"`) and refreshed in `P13.31` (`freeze_tag: "phase13_pre_squash_final"`) into tracked zero-PII aggregates under `data/methodology/` (and projected into the `<= 250 KB` build-time JSON slice for `/lens/15-methodology`), so public clean-room clones render identical Lens 15 metrics with zero runtime dependency on `.cache/`, local brain logs, or pre-squash Git history.

| # | Telemetry Pillar | Primary Sources Aggregated (Read-Only at Extraction Time) | Mandatory Metrics & Charts | Verified Baseline (`2026-12-31`) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Web Crawl, Raw Cache & Upstream Harvest Scale** | `.cache/raw/` directory walk, `packages/adapters/` | Provider count, total raw files, total bytes (`GB`), file-extension breakdown (`.json`/`.html`/`.xml`/`.md`/`.csv`/`.htm`/`.pdf`/`.raw`), open zero-auth vs. optional-key adapter counts | `179` providers · `10,386` files · `2.02 GB` (`7,772` `.json`, `1,439` `.html`, `428` `.xml`, `314` `.md`, `132` `.csv`, `123` `.htm`, `82` `.pdf`, `25` `.raw`) · `91` adapters (`90` zero-auth + `1` optional `.env`) |
| **2** | **Primary Web Sources Visited, Validated & Archived** | `data/observations/sources.jsonl`, `content/sources/` | Canonical source count, unique web domains (domain-count aggregates only — never raw URL dumps), SHA-256 verification rate (noting honest WAF-403/JS `null` SHAs), Wayback archive count, `full_markdown_snapshot` vs. `structured_digest_only` split, local `.md` corpus size, scholarly `citation_count` coverage & sum (`citation_velocity_per_yr` availability) | `4,177` sources · `624` unique domains · `4,107` SHA-256 verified · `144` Wayback · `282` verbatim open-cards + `3,895` digests = `4,177/4,177` local `.md` (`11.86 MB`) · `1,468` sources w/ numeric `citation_count` (`4,810,848` cumulative citations) |
| **3** | **PRISMA-AI Screening Funnel & Canonical Knowledge Yield** | `data/audits/prisma-logs.jsonl`, `dist/ai-research.sqlite`, `dist/views/`, `dist/parquet/`, `content/` | Sweep count, unique databases queried, funnel stages (`identified → deduplicated → screened → included`), validated canonical rows & table coverage, FTS5 row count, SQL/JSON view count & size, Parquet export count & size, authored dossier count & bytes | `210` sweeps · `386` unique DBs · `358,404 → 1,800 dedup → 356,604 screened → 192,599 included` · `87,105` rows (`65/67` tables) · `33,462` FTS5 rows · `86` SQL / `87` JSON views (`64.54 MiB` / `67.7 MB`, `117` files incl. `.html`/`.csv` inventories) · `65` Parquet (`6.09 MB`) · `268` non-`sources/` files (`246` `.md` + `22` `.json`, `>= 9.35 MB` [`~9.37 MB` post-R3; exact snapshot frozen in `P12.16`]) |
| **4** | **Planning, `/grill-me` Interrogation & Editorial Governance** | `runs/`, `content/audits/decision-logs/`, `data/methodology/decisions.yaml` | Unit run folders & plan/artifact file counts/size, total `/grill-me` decisions, recommended-option concordance %, explicit user overrides, `schema_breaking` count, curated `SPEC v1.0 → v1.10+` decision chronology | `192` unit folders · `419` files (`9.16 MB`) · `540` `/grill-me` decisions (`516/540 = 95.6%` concordance, `3` overrides, `0` `schema_breaking`) |
| **5** | **Zero-Gap Convergence, Hostile Red-Team QA & CI Hardening** | `content/audits/convergence-logs/`, epistemic inventories, `data/methodology/quality-audits.jsonl`, test suite stats | Zero-gap inventory coverage & cells audited (`unfilled_gap` count), red-team rounds executed, checks run, defects found vs. fixed (`%`), defect-decay curve by round, passing CI tests & assertions | `10/10` zero-gap inventories (`55,580+` cells, `0` gaps) · `42` RT rounds · `704` checks · `157/157` defects fixed (`100%`) · `779` CI tests (`146,665` assertions) |
| **6** | **Autonomous Runner Operations & Git Velocity** | `data/methodology/sessions.jsonl`, `.cache/phase-runner/outbox/`, local Git history (numeric count only) | Total runner ticks/sessions (by phase, stage, and action type), local Git commit count (aggregate integer — no pre-squash hashes needed post-squash), rendered HTML email outbox notification count, lock/quota-skip tally | `374+` ticks/sessions · `313` local Git commits · `107` rendered HTML outbox notifications |
| **7** | **Agentic Compute, Tokens, Cost Proxy & Hybrid Weekly Quota** | `data/methodology/sessions.jsonl`, `data/methodology/phase-metrics.jsonl`, `.cache/phase-runner/quota-log.jsonl` | Active vs. idle hours under `60s`/`180s`/`300s` turn-gap sensitivity toggles, input/output/cache-read token totals, API-cost-proxy bands, hybrid `gemini-weekly` observed gate deltas (`%/tick`, avg min/tick, skip counts, remaining usable headroom above safety floor) | `84` live gate ticks / `23.77h` (`0` `skip_quota`) · `0.589%/tick` · `17.1 min/tick` · `26.53%` remaining (`24.53%` usable above `2.0%` floor) at last snapshot |

> **Zero-PII & Clean-Room Rule for Lens 15**: All 7 pillars MUST store strictly anonymized aggregate numeric counts, histograms, and curated editorial decisions (hashed `sess-<hex>` IDs, integer counts, byte totals, percentages). Raw URLs, local workstation paths, email addresses, recipient identifiers, unhashed UUIDs, raw prompts, secrets, and raw `.cache/` blobs MUST NEVER be written to tracked `data/methodology/` files or emitted into `apps/playground/` client slices. When extracting `quota-log.jsonl`, match ticks strictly by timestamp and bucket fractions (note that `state.json` uses `active_phase` without `active_step_id`, so raw gate lines may carry `null` phase/step metadata).

---

## 7. Editorial Voice & Copy Density Contract (Zero-Fluff Scientific Telemetry)

### 7.1 Core Principle: Compact Yet Detailed

Every visible string across `/` and `/lens/01-progress` … `/lens/15-methodology` MUST read as **telegraphic, high-signal, data-centric scientific telemetry** — zero filler, zero essay prose, zero "text for the sake of text".

- **Cut *verbiage*, never *precision***: Preserve exact figures, units, sample sizes (`n`), time windows, uncertainty intervals (`95% CrI`, `p`, `R²`, Brier scores, `Δ_hype`), and `source_id` / view tags.
- **Prefer structured density over paragraphs**: Encode detail in numeric chips, key-value badges, compact tables, inline `·`-separated telemetry tags, and interactive tooltips rather than explanatory sentences.

### 7.2 Hard Copy Budgets per UI Slot

| UI Slot | Max Budget | Required Content & Format |
| :--- | :--- | :--- |
| **Lens Header Thesis** (`§6.2` Band 1) | `1` sentence · `<= 22 words` | Headline empirical finding + numeric anchor (never *"This lens explores…"*) |
| **KPI Card Sub-label** (`§6.2` Band 2) | `<= 8 words` | Delta, CI/range, `n`, or timeframe — zero filler prose |
| **Chart Subtitle & Callouts** (`§6.2` Band 3) | `1` line · `<= 16 words` | Variables, units, `n`, and window; defer point-level notes to tooltips/annotations |
| **Evidence Table Cells & Notes** (`§6.2` Band 4) | `<= 15 words`/cell | Scannable fragments; move long citations, formulas, or quotes into expandable drawers/popovers |
| **Counter-Evidence / Limitations Drawer** (`§6.2` Band 5) | `3–5` bullets · `1–2` tight sentences/bullet | Structured strictly as `[Counter-Evidence / Caveat] → [Quantitative Anchor] → [Impact]` (never multi-paragraph essays) |
| **Executive Overview (`/`) & Lens Cards** | `1` line · `<= 14 words` + `2–3` chips | Empirical hook paired with live numeric telemetry chips |

### 7.3 Forbidden Copy Anti-Patterns

1. **Meta-narration & filler openers**: Ban *"In this chart we can see…"*, *"This section provides an overview of…"*, *"It is important to note that…"*, *"In order to understand…"*, and *"As shown above…"*.
2. **Narrative redundancy**: Never restate in prose numbers already visible in an adjacent KPI strip, table column, or chart legend.
3. **Unanchored qualitative adjectives**: Ban *"massive"*, *"dramatic"*, *"significant"*, *"rapid"*, *"huge"*, or *"negligible"* unless paired inline with an exact value, ratio, delta, or statistical threshold.
4. **Explaining the obvious**: Never narrate basic chart mechanics (e.g., *"Hover over bars to see values"*), textbook definitions, or units already shown on axes/legends.

### 7.4 Format Contrast *(Illustrative Format Only — Non-Canonical)*

> Values below (`X`, `Y%`, `n=N`) are **format placeholders only**, not canonical dataset figures.

- **❌ Verbose (Rejected)**: *"In this section, we explore how unit economics evolved over recent years. It is important to note that costs experienced a dramatic decline, which can be clearly seen in the chart below when comparing the baseline cohort to newer systems."*
- **✅ Telemetry (Required)**: *"Median unit cost fell `−Y%` (`$A → $B`, `95% CI [L, U]`, `n=N`, `T1–T2`) · constant-quality parity · `v_example_view`."*

### 7.5 Scoped Exception: `/guide` & `/ru/guide` Executive Synthesis Routes

`§7.1–§7.4` remain strictly binding for `/` and all `15` `/lens/*` routes. The standalone bilingual routes `/guide` and `/ru/guide` (**Executive Guide & Research Synthesis**, single `Executive Guide` entry below Overview in `HudSidebar` and outside `LENSES.length === 15`) are the sole scoped exception permitted to use a hybrid Obsidian Telemetry HUD + long-form plain-English editorial format:

- **Single-UI N-Locale JSON i18n architecture**: `/guide`, `/ru/guide`, and any future `/<lang>/guide` render from **one** route (`src/pages/[...locale]/guide.astro`) combining the language-agnostic `guide.json` slice with typed per-locale packs under `src/i18n/locales/<lang>/{chrome,guide}.json` (zero duplicated pages, zero `isRu` ternaries, zero custom `.guide-prose` CSS). Checked `{{var}}` interpolation and `RichText.astro` safe inline tokens (`**bold**`, `*italic*`, `` `code` ``, `[kbd:...]`, `[src:...]`, `[lens:...]`, `[link:...]`) guarantee zero `set:html` injection and exact citation parity via `bun run playground:i18n:check`. Language switching lives centrally in the persistent `HudTopbar` (adaptive inline pills for `<= 3` locales, native-name dropdown for `4+`), backed by `SUPPORTED_LOCALES` in `src/i18n/locales.ts`, with automatic `<link rel="alternate" hreflang="...">` alternates.
- **Editorial ergonomics**: Full article-column prose alignment matching cards and charts (no narrow `66ch`/`70ch` caps), full-height sticky right-rail Table of Contents (`h-full` `<aside>` + `sticky top-[4.75rem]`, internally scrollable, deterministic scrollspy + reading progress bar + `Flagship` badges on Chapters `03` and `08`), `2px` topbar reading-progress hairline, sticky mobile chapter bar directly beneath the `56px` topbar, myth-vs-reality contrast cards, KPI callout strips, `5` cross-ring ECharts visuals, collapsible counter-evidence boxes, and concise inline Lens/Source proof chips.
- **Unchanged hard invariants**: All non-editorial contracts remain binding on `/guide` and `/ru/guide` — `HudLayout` / `obsidian-hud` palette / `ClientRouter`, `LENSES.length === 15` and `searchIndex.totalLenses === 15`, build-time canonical data builder (`src/data/builders/guide.ts` → `<= 250 KB` JSON slice), zero external CDNs/PII/local paths, `withBase()`, `data-astro-prefetch` on every internal link, zero `.hud-chroma` on body prose, anti-pooling (`pooledArchetypeScore: null`, `pooledInverseMoravecScore: null`), Goldwater Rule, anti-pop-neuroscience precision, anti-survivorship balance, and explicit academic / non-investment-advice framing.

### 7.6 Scoped Contract: `/papers` & `/ru/papers` Web Monograph Routes + Bilingual `llms.txt`/`.md` Static Exports

Like `/guide` and `/ru/guide`, the `13` web-native academic monographs (`/papers` index + `/papers/01-epochs-scaling` … `/papers/13-methodology-agentic-science` and `/ru/papers/*`) are scoped exceptions to the telegraphic `§7.1–§7.4` slot budgets so peer-reviewable long-form prose, proofs, and tables render cleanly inside the Obsidian Telemetry HUD:

- **Offline self-hosted KaTeX & print PDF**: Mathematical equations render via build-time **KaTeX** with locally bundled CSS and WOFF2 font assets (`withBase()` subpath safe for both `/` and `/ai-research/`, zero external CDNs). Every paper ships a clean `@media print` stylesheet for browser Print-to-PDF export.
- **Single-UI N-locale JSON i18n architecture**: `/papers/*`, `/ru/papers/*`, and any future `/<lang>/papers/*` reuse the exact same JSON slices, KaTeX equations, interactive Apache ECharts islands, and zero-ternary `src/features/papers/*` components via single `src/pages/[...locale]/papers/...` routes driven by `src/i18n/locales/<lang>/papers/*.json` (zero duplicated builders or component trees), registered in `SUPPORTED_LOCALES` (`src/i18n/locales.ts`) and validated by `bun run playground:i18n:check`.
- **Bilingual `llms.txt` & static Markdown exports**: `apps/playground/scripts/build-llms.ts` emits static AI-ready files into `apps/playground/public/` (`/llms.txt`, `/llms-full.txt`, `/ru/llms.txt`, `/ru/llms-full.txt`, `/guide.md`, `/ru/guide.md`, `/lenses/01..15.md`, `/ru/lenses/*.md`, `/papers/*.md`, and `/ru/papers/*.md`) preserving raw `$...$`/`$$...$$` LaTeX, Markdown tables, chart-data summaries, BibTeX, and citations. Every static `.txt`/`.md` file MUST pass zero-PII, zero-email, zero-local-path, and zero-external-CDN checks in `verify-build.ts`.
- **Unchanged hard invariants**: `LENSES.length === 15`, `searchIndex.totalLenses === 15`, `<= 250 KB/route` client JSON slice budget, `withBase()`, `data-astro-prefetch` on every internal link, zero `.hud-chroma` on body prose, anti-pooling, Goldwater Rule, anti-pop-neuroscience precision, anti-survivorship balance, defensive-only security, and non-investment-advice notices remain strictly binding.
