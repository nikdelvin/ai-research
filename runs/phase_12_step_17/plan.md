# Implementation Plan — `P12.17` (Unify Bilingual Executive Guide `/guide` & `/ru/guide`, Site-Header `EN | RU` Switcher & Centralized `src/lib/i18n.ts` Registry)

## Goal Description
Replace PR #3's duplicated Russian guide stack with a single-source bilingual `/guide` + `/ru/guide` architecture reusing `guide.json` and `apps/playground/src/features/guide/*` (`locale?: 'en' | 'ru'`), add a persistent `EN | RU` switcher in `HudTopbar.astro` backed by `apps/playground/src/lib/i18n.ts`, consolidate sidebar and `CommandPalette` navigation while keeping `LENSES.length === 15`, and schedule Phase 12B (`P12.18–P12.33`) in `ROADMAP.md`.

## Locked Decisions From `grill.md`
- **`P12.17-Q1`**: Reuse `guide.json` and `src/features/guide/*` via `locale="ru"`; delete `guide-ru.ts`, `guide-ru.json`, `src/features/guide-ru/`, `guide-ru-page.test.ts`, and `.guide-prose` / `.guide-anchor` CSS in `hud.css`.
- **`P12.17-Q2`**: Move `EN | RU` switcher into `HudTopbar.astro` using `LOCALIZED_ROUTES` in `src/lib/i18n.ts`, with `#chapter` hash preservation and `/ru/guide` fallback on untranslated routes.
- **`P12.17-Q3`**: Single `Executive Guide` entry in `HudSidebar` (`data-guide-nav`), shared chapter anchor IDs (`ch-01-progress`…`ch-09-verification`), unified `Guide (20)` `CommandPalette` tab, `LENSES.length === 15`.
- **`P12.17-Q4`**: Append Phase 12B (`P12.18–P12.33`) in `ROADMAP.md`.

## Proposed Changes
- **Added**: `apps/playground/src/i18n/{locales,types,runtime,load,validate,README}.*`, `apps/playground/src/i18n/locales/{en,ru}/{chrome,guide}.json`, `apps/playground/src/features/guide/{guide-vars.ts,RichText.astro}`, `apps/playground/src/pages/[...locale]/guide.astro`, `apps/playground/scripts/{check-i18n,scaffold-locale}.ts`, `apps/playground/test/i18n.test.ts`, `apps/playground/src/lib/i18n.ts`.
- **Updated**: `apps/playground/tsconfig.json`, `apps/playground/src/components/HudTopbar.astro`, `apps/playground/src/layouts/HudLayout.astro`, `apps/playground/src/components/HudSidebar.astro`, `apps/playground/src/components/CommandPalette.tsx`, `apps/playground/src/config/lenses.ts`, `apps/playground/src/data/builders/overview.ts`, `apps/playground/src/features/guide/*`, `apps/playground/src/pages/index.astro`, `apps/playground/src/styles/hud.css`, `apps/playground/scripts/build-data.ts`, `apps/playground/scripts/verify-build.ts`, `apps/playground/DESIGN_SYSTEM.md`, `apps/playground/test/guide-page.test.ts`, `package.json`, `ROADMAP.md`.
- **Deleted**: `apps/playground/src/data/builders/guide-ru.ts`, `apps/playground/src/data/generated/guide-ru.json`, `apps/playground/src/features/guide-ru/*`, `apps/playground/test/guide-ru-page.test.ts`, `apps/playground/src/pages/guide.astro`, `apps/playground/src/pages/ru/guide.astro`.

## Verification
- `bun run playground:ci` (`18/18` routes, `0` errors, `<= 256,000 B` slices)
- `bun run playground:pages` (`base=/ai-research`, `18/18` routes, `814` HTML anchors, `0` CDN/PII/local-path hits)
- `bun run typecheck && bun run lint` (`0` errors)
- `bun test apps/playground/test/guide-page.test.ts apps/playground/test/playground-shell.test.ts apps/playground/test/redteam-r1-regressions.test.ts`
