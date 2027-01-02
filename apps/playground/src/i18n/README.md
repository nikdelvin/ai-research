# Adding a New Language to `apps/playground`

This observatory uses **one single UI** (`src/pages/[...locale]/...`) driven by per-route JSON packs under `src/i18n/locales/<lang>/`. Zero `.astro` or `.tsx` edits are required to translate existing localized pages.

## 4-Step Workflow

1. **Scaffold the locale pack**:
   ```bash
   bun run playground:i18n:new es
   ```
   Copies canonical English JSON files from `src/i18n/locales/en/` into `src/i18n/locales/es/`.

2. **Translate the JSON files**:
   - Preserve every `{{variable}}` placeholder verbatim (live numbers are injected from `src/data/generated/*.json`).
   - Preserve every inline token target: `[src:<source-id>]`, `[lens:Label|/lens/...|Title]`, and `[link:Label|/path]`.
   - Never add raw HTML tags, emails, local paths, or external URLs.

3. **Register the locale**:
   - Append the new entry to `SUPPORTED_LOCALES` in `src/i18n/locales.ts` (set `code`, `bcp47`, `label`, `nativeName`, `dir`, `fallbackRoute`, and `readyRoutes`).
   - Add the two static JSON imports in `src/i18n/load.ts`.
   - At `4+` registered locales, `HudTopbar.astro` automatically switches from inline pills (`EN | RU`) to a compact native-name dropdown (`EN ▾`).

4. **Verify parity & build**:
   ```bash
   bun run playground:i18n:check && bun run playground:ci && bun run playground:pages
   ```
