# `/grill-me` Design Interrogation — `P12.17` (`phase_12_step_17`)

- **Date**: `2027-01-02`
- **Phase / Unit**: Phase `12B` · `P12.17` (`[UI+I18N]`) — Unify Bilingual Executive Guide (`/guide` & `/ru/guide`), Site-Header `EN | RU` Switcher & Centralized `src/lib/i18n.ts` Registry
- **Prerequisites Verified**: `P12.16` confirmed `[x]` in `ROADMAP.md`
- **Context**: Backfilled cleanly after interactive `P12.17` execution to preserve `runs/` self-containment across all completed `ROADMAP.md` steps.

---

## `P12.17-Q1`: Russian Guide Architecture vs. Duplicated PR #3 Stack
- **Question**: How should `/ru/guide` share layout width, charts, and data with `/guide`?
- **Options Considered**:
  - `(Recommended)` Reuse `guide.json` and shared `apps/playground/src/features/guide/*` components via `locale?: 'en' | 'ru'`, and delete PR #3's duplicated `guide-ru.ts`, `guide-ru.json`, `src/features/guide-ru/`, `guide-ru-page.test.ts`, and `.guide-prose` / `.guide-anchor` CSS. **[CHOSEN]**
  - Keep a parallel `src/features/guide-ru/` tree and patch width/chart regressions separately.
- **Rationale**: Single-source components eliminate layout drift (such as narrow `66ch` prose vs. full-width cards), avoid duplicating `guide.json` payloads, and keep all 5 ECharts islands consistently hydrated.

## `P12.17-Q2`: Language Switcher Placement & Routing Registry
- **Question**: Where should the `EN | RU` switcher live and how should untranslated routes behave?
- **Options Considered**:
  - `(Recommended)` Place a persistent `EN | RU` switcher in `HudTopbar.astro` backed by `LOCALIZED_ROUTES` in `apps/playground/src/lib/i18n.ts`, syncing `document.documentElement.lang`, preserving `#chapter` hashes on localized routes, and falling back untranslated routes to `/ru/guide` with a tooltip. **[CHOSEN]**
  - Embed separate language links only inside individual `/guide` pages.
- **Rationale**: Centralizing the switcher in `HudTopbar.astro` supports incremental Phase 12B (`P12.18–P12.33`) and Phase 13B (`P13.17–P13.30`) localization without redesigning page headers.

## `P12.17-Q3`: Navigation & CommandPalette Consolidation
- **Question**: How should `HudSidebar`, `/`, and `CommandPalette` expose `/guide` and `/ru/guide` without breaking `LENSES.length === 15`?
- **Options Considered**:
  - `(Recommended)` Render a single `Executive Guide` entry in `HudSidebar` (`data-guide-nav`), keep identical 9 chapter IDs (`ch-01-progress`…`ch-09-verification`) across EN and RU, unify `CommandPalette` under a single `Guide (20)` tab (`kind: 'guide'`), and preserve `LENSES.length === 15` and `searchIndex.totalLenses === 15`. **[CHOSEN]**
  - Add duplicate EN and RU sidebar links or create a 16th lens entry.
- **Rationale**: Keeps the 15-lens contract intact and removes duplicated navigation clutter.

## `P12.17-Q4`: Remaining Russian Localization Scope
- **Question**: How should the remaining Russian observatory translations be scheduled?
- **Options Considered**:
  - `(Recommended)` Append Phase 12B (`P12.18–P12.33`) to `ROADMAP.md` for `/ru/` Overview + chrome and Lenses `01–15`, each reusing existing JSON slices and components via `locale="ru"`. **[CHOSEN]**
  - Defer all remaining translations with no roadmap tracking.
- **Rationale**: Breaks localization into atomic, independently verifiable steps sharing the same contract.
