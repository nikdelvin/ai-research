# Implementation Plan — `P3.02` (Ingest CORE 16,260 Data Providers (`__NEXT_DATA__` + Optional API v3 `/stats`))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_02`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_02.md`

## Goal Description
Deterministically extract all ~16,260 institutional/subject repositories (`id`, `rorId`, `openDoarId`, country/geo), enrich top hubs (`arXiv #144`, `PMC #150`, `Europe PMC #4656`, `Zenodo #324`, `PhilPapers #160`, etc.) via CORE API v3 `/stats`, and inspect geographic & institutional concentration.

## Locked Decisions From `grill.md`
- **Q1 (https://core.ac.uk/data-providers is now behind a Cloudflare Managed Challenge while)**: I already have downloaded the page with list of all 16260 providers it’s in Downloads folder, for any additional info u can use zero-auth or any other public sources related to them, I don’t have any of their API key
- **Q2 (we extend SubProviderRecordSchema for the 16,260 CORE providers in)**: (Recommended) Extend SubProviderRecordSchema with 3 nullable fields (latitude, longitude, doi_count — preserving all 12,269 geo coordinates and API v3 countDoi while remaining 100% backward-compatible with P3.03 Scolary), and deterministically classify category on CORE rows (global_or_subject_hub | institutional_repository | journal_or_ojs_portal | other_provider)
- **Q3 (How many major scholarly hubs should P3.02 enrich via)**: (Recommended) Enrich the curated Top-10 global scholarly mega-hubs via zero-auth CORE API v3 /stats in a single 10-token window (#144 arXiv, #150 PMC, #4786 Crossref, #645 DOAJ, #324 Zenodo, #2973 HAL, #145 CiteSeerX, #4656 Europe PMC, #160 PhilPapers, #151 NASA NTRS — finishes in ~5 seconds, cached for 0-req offline replay, with automatic expansion if CORE_API_KEY is ever set)
- **Q4 (P3.02 populate data/corpora/field-token-stock.jsonl (avoiding double-counting against OpenAlex) and what)**: (Recommended) Emit 1 global src/core-ac-uk triangulation row into field-token-stock.jsonl (field/general-multidisciplinary, access_bucket: open_access_restricted, dedup_state: raw, anchored to CORE's published free full-text corpus so P3.11 contrasts CORE's multi-repo ceiling vs. OpenAlex's 71.8M has_fulltext without sub-vs-total double-counting), keep per-hub verified /stats counts cleanly in core-data-providers.jsonl, add Pass 4j validator guards (lat/lon bounds, fulltext <= metadata, uniqu...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.02`: Ingest CORE 16,260 Data Providers (`__NEXT_DATA__` + API v3 `/stats`)

## Goal Description

Execute atomic step **`P3.02`** (`[DATA]`) in Phase 3 (Ring 1B — Training Data Universe) to build a deterministic, zero-auth **CORE (COnnecting REpositories)** ingestion adapter (`packages/pipeline/src/adapters/core-providers.ts`) that:
1. Deterministically extracts all **`16,260` global scholarly data providers** from the user's saved `core.ac.uk/data-providers` Next.js `__NEXT_DATA__` HTML snapshot (copied cleanly into gitignored `.cache/raw/core-ac-uk/2026-12-24/` with SHA-256 provenance, while never attempting to bypass Cloudflare on `core.ac.uk/data-providers`, and also supporting future optional `CORE_API_KEY` REST API v3 scroll mode).
2. Sanitizes verified upstream CORE data traps discovered during pre-plan inspection:
   - **`8,672` Null-Island `(0, 0)` coordinate sentinels** + **`4` out-of-bounds latitudes / `6` out-of-bounds longitudes** → normalized to `null` so only the `~3,591` genuine geographic coordinates remain;
   - **`19` HTML-entity-encoded names** (`&eacute;`, `&ntilde;`, `&amp;`, etc.) → decoded cleanly;
   - Empty `institutionName` / `urlHomepage` strings → normalized to `null`.
3. Enriches the **Top-10 global scholarly mega-hubs** via zero-auth official CORE REST API v3 (`GET https://api.core.ac.uk/v3/data-providers/{id}/stats`, 1 token/call within a single 10-token anonymous window, cached under `.cache/raw/core-ac-uk/` for exact `0`-diff offline replay, with automatic expansion when `CORE_API_KEY` is provided):
   - `#144` arXiv · `#150` PubMed Central · `#4786` Crossref · `#645` DOAJ · `#324` Zenodo · `#2973` HAL · `#145` CiteSeerX · `#4656` Europe PMC · `#160` PhilPapers · `#151` NASA Technical Reports Server.
4. Emits **`16,260` schema-validated rows** to `data/corpora/directories/core-data-providers.jsonl`, **`1` non-double-counted aggregate triangulation row** (`src/core-ac-uk` → `field/general-multidisciplinary`) to `data/corpora/field-token-stock.jsonl`, and **`+1` `PrimarySource`** (`src-core-data-providers-2026`) to `data/observations/sources.jsonl`.

---

## User Review Required

> [!IMPORTANT]
> **Aligned Design Decisions from `/grill-me` (Locked for Implementation)**
> 1. **Sanctioned Input Source**: Copy the user's already-downloaded `<user-supplied-local-html-snapshot>` (`25 MB`, `2026-12-24 05:52`, `16,260` records) read-only into gitignored `.cache/raw/core-ac-uk/2026-12-24/data-providers-next-data.html` with a SHA-256 `.meta.json` sidecar (never modifying `~/Downloads` and never bypassing Cloudflare). Pair with zero-auth official CORE API v3 `/stats`.
> 2. **Schema Extension**: Extend `SubProviderRecordSchema` with 3 optional nullable columns (`latitude`, `longitude`, `doi_count`, defaulting to `null` for 100% backward compatibility with `P3.03` Scolary) and deterministically classify CORE `category` (`global_or_subject_hub | institutional_repository | journal_or_ojs_portal | other_provider`).
> 3. **Zero-Auth API v3 `/stats` Scope**: Enrich the curated **Top-10 global mega-hubs** in one 10-token anonymous window (cached for `0`-req offline replay; automatically expands to Top-20+ when `CORE_API_KEY` is present in `.env`).
> 4. **Token Stock, Validator & SQL View**: Emit **1 global `src/core-ac-uk` triangulation row** in `field-token-stock.jsonl` (`field/general-multidisciplinary`, `access_bucket: 'open_access_restricted'`, `dedup_state: 'raw'`, anchored to CORE's published `226M` free full-text corpus -> `1.13T / 1.808T / 2.712T` tokens, `confidence: 'low'` due to cross-repo duplication), keep per-hub verified `/stats` counts strictly in `core-data-providers.jsonl`, add **Pass 4j** validator guards, add SQL view **`v_core_provider_concentration`**, and record verified anomalies in `data/synthesis/findings.jsonl`.

---

## Proposed Changes

### 1. Schema Layer (`packages/schema`)

#### [MODIFY] [corpora.ts](packages/schema/src/corpora.ts)
- Extend `SubProviderRecordSchema` cleanly with 3 nullable fields (defaulting to `null`) and `.superRefine()` bounds checks:
  - `latitude: z.number().min(-90).max(90).nullable().default(null)`
  - `longitude: z.number().min(-180).max(180).nullable().default(null)`
  - `doi_count: z.number().int().nonnegative().nullable().default(null)`
  - Super-refine: `latitude` and `longitude` must be paired (both non-null or both null), and `(latitude === 0 && longitude === 0)` Null-Island sentinel is rejected mechanically.

#### [MODIFY] [schema.test.ts](packages/schema/test/schema.test.ts)
- Extend the `SubProviderRecord` test block to verify valid geo + `doi_count` fields and mechanical rejection of Null-Island `(0, 0)` and out-of-range lat/lon values.

---

### 2. Pipeline Adapter (`packages/pipeline`)

#### [NEW] [core-providers.ts](packages/pipeline/src/adapters/core-providers.ts)
- Export `createCoreProvidersAdapter(options?)` and default `coreProvidersAdapter` (`id: 'core-providers'`, `providerId: 'core-ac-uk'`, `ring: '1B'`, `paperId: 'paper_2'`, `optionalEnvVars: ['CORE_API_KEY']`).
- **Pure Deterministic Parsers & Sanitizers**:
  - `extractCoreNextDataProviders(html: string)` — parses `<script id="__NEXT_DATA__" type="application/json">` → `props.pageProps.initialState.dataProviders.data` cleanly without `eval`.
  - `decodeHtmlEntities(text: string)` — decodes named/numeric entities (`&amp;`, `&eacute;`, `&ntilde;`, `&uuml;`, `&oacute;`, `&#x...;`, `&#...;`, etc.).
  - `sanitizeCoreCoords(lat, lon)` — rejects `(0, 0)` Null-Island sentinels and out-of-bounds (`|lat| > 90 || |lon| > 180`), returning `{ latitude: null, longitude: null }` unless valid.
  - `classifyCoreProviderCategory(raw, isKnownHub)` — deterministic classification into `'global_or_subject_hub' | 'institutional_repository' | 'journal_or_ojs_portal' | 'other_provider'`.
- **Snapshot Discovery & Caching**:
  - Looks up the latest cached `.cache/raw/core-ac-uk/<YYYY-MM-DD>/data-providers-next-data.html` (verifying `.meta.json` SHA-256), with optional `snapshotPath` override for tests/imports.
  - Enriches `TOP_10_CORE_HUB_IDS` (`[144, 150, 4786, 645, 324, 2973, 145, 4656, 160, 151]`) via `ctx.http.fetch({ providerId: 'core-ac-uk', url: 'https://api.core.ac.uk/v3/data-providers/{id}/stats', headers })` (sending `Authorization: Bearer ${CORE_API_KEY}` header only if set, never in URL; expanding to `EXTENDED_CORE_HUB_IDS` `[636, 14247, 5973, 1941, 178, 660, 183, 88, 27, 432]` when `CORE_API_KEY` is present).
  - Gracefully handles HTTP `429` if a user runs without a key during an active rate-limit window (re-using cached `/stats` or leaving uncached hubs `null` rather than failing the 16,260 directory parse).
- **Outputs**:
  - `sources`: `+1` `PrimarySource` (`src-core-data-providers-2026`, `license_spdx: 'Open-Access-Metadata'`, `storage_mode: 'metadata_only'`, SHA-256 of raw HTML snapshot + enriched `/stats` digest).
  - `core_data_providers`: `16,260` sorted rows (`record_id: 'core-<id>'`), deterministic `captured_at` pinned to the snapshot metadata timestamp (`2026-12-24T05:52:00Z`) for `0`-diff offline replay.
  - `field_token_stock`: `1` non-double-counted aggregate triangulation row (`fts-core-ac-uk-general-multidisciplinary-open-access-restricted-raw-2026-12-24`, `field_id: 'field/general-multidisciplinary'`, `source_id: 'src/core-ac-uk'`, `doc_count: 226_000_000`, `5k/8k/12k` → `1.13T / 1.808T / 2.712T` tokens, `confidence: 'low'`).
  - `prisma_logs`: Exact `recordIdentified / recordScreened / recordIncluded` (`16,261`, `0` warnings).

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `coreProvidersAdapter` in `ADAPTER_REGISTRY` (Adapter #24) and re-export from `./adapters/core-providers.ts`.

#### [NEW] [core-providers.test.ts](packages/pipeline/test/core-providers.test.ts)
- Unit tests with mocked `__NEXT_DATA__` HTML fixture + mocked CORE API v3 `/stats` responses covering:
  - HTML entity decoding (`Am&eacute;rica` → `América`), Null-Island `(0, 0)` and out-of-range lat/lon sanitization (`95.0`, `-200.0` → `null`), empty `institutionName` → `null`;
  - Deterministic 4-tier `category` classification;
  - `/stats` enrichment (`metadata_count`, `fulltext_count`, `doi_count`) + `Authorization: Bearer` header isolation;
  - `field_token_stock` triangulation row & exact `0`-diff offline replay.

---

### 3. Validator, SQLite Analytical View & Docs (`packages/cli`, root docs)

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
- Add **Pass 4j (`core_data_providers` & `SubProviderRecord` directory integrity guards)**:
  - Reject duplicate `(directory_source, external_id)` pairs across `core_data_providers` and `scolary_tools`;
  - Reject `fulltext_count > metadata_count` (with `<= 1%` tolerance for async upstream index lag, or exact check verified against live Top-10 `/stats`) when both are non-null;
  - Reject `(latitude === 0 && longitude === 0)` Null-Island coordinates or unpaired lat/lon.

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
- Add analytical SQL view **`v_core_provider_concentration`** (`12` views total in `dist/views/`) summarizing `core_data_providers` by `country_iso2` (total providers, `institutional_repository` vs. `journal_or_ojs_portal` vs. `global_or_subject_hub` vs. `other_provider` counts, ROR coverage %, OpenDOAR coverage %, valid geo coverage %, and enriched metadata/full-text totals).

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Update `expect(dbResult.viewsWritten.length).toBe(12)` and add a Pass 4j violation test (duplicate `external_id` and `fulltext_count > metadata_count`).

#### [MODIFY] [providers.yaml](data/registries/providers.yaml), [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md)
- Document verified CORE upstream quirks (`core.ac.uk/data-providers` Cloudflare Managed Challenge on automated fetch vs. user-saved `__NEXT_DATA__` HTML import + open official API v3 `100 tokens/day` anonymous / `10 per 10-min` burst, `8,672` Null-Island `(0,0)` coordinates, `4` bad latitudes / `6` bad longitudes, `45.3%` OJS journal-portal fragmentation, and `#145 CiteSeerX` ROR misattribution).

---

### 4. Stage 2–6 Scientific Execution, Cross-Verification & Merge

```mermaid
flowchart LR
  A["Stage 2: Cache user HTML + sync core-providers -> staging/"] --> B["Stage 3: Audit 16,260 rows, Top-10 /stats, country & host concentration"]
  B --> C["Stage 4: Cross-verify CORE Top-10 vs OpenAlex P3.01 & arXiv/PMC/Zenodo"]
  C --> D["Stage 5: Append verified findings to findings.jsonl & update docs"]
  D --> E["Stage 6: Merge to data/, verify 0-diff offline replay, bun run ci, mark P3.02 done"]
```

1. **Stage 2**: Copy `<user-supplied-local-html-snapshot>` read-only into `.cache/raw/core-ac-uk/2026-12-24/data-providers-next-data.html` (+ `.meta.json` SHA-256), then run `bun run sync core-providers` (fetching live Top-10 `/stats` into `.cache/raw/core-ac-uk/2026-12-25/`).
2. **Stage 3 (Live Inspection & Anomalies)**:
   - Report exact Top-10 mega-hub `/stats` (`metadata_count`, `fulltext_count`, `doi_count`, full-text harvest ratio `%` — including why `#4656 Europe PMC` returned `0` and why `#324 Zenodo` is only `1.4%` FT!);
   - Quantify geographic & institutional concentration (top 20 countries, Gini / top-10 country share, Indonesian `*.ac.id` / Polish / Turkish OJS journal fragmentation vs. institutional repositories, ROR/OpenDOAR/geo missingness, and `#145 CiteSeerX` ROR misattribution).
3. **Stage 4 (Cross-Verification & Counter-Evidence)**:
   - Compare CORE Top-10 mega-hubs directly against `P3.01` OpenAlex (`#144 arXiv` `3.26M` in CORE vs OpenAlex `arXiv` indexed count; `#150 PMC` `9.65M` meta / `8.29M` FT vs `sources.yaml` `11M` PMC; `#4786 Crossref` & `#645 DOAJ` & `#2973 HAL` vs OpenAlex totals) and explain the `3.15×` gap between CORE's `~226M` raw free full texts and OpenAlex's `71.8M` `has_fulltext` (cross-repository duplication + institutional mirror overlap).
4. **Stage 5–6**: Append verified Ring 1B discovery to `data/synthesis/findings.jsonl`, merge canonical `data/`, verify exact `0`-diff offline replay (`bun run sync core-providers --offline`), run full `bun run ci`, update `P3.02` `[x]` in `ROADMAP.md`, and update `walkthrough.md`.

---

## Verification Plan

### Automated Tests
1. `bun test` — All workspace tests including updated `schema.test.ts`, new `core-providers.test.ts`, and Pass 4j tests in `pipeline.test.ts`.
2. `bun run sync core-providers` — Live ingestion into `staging/` (`16,260` `core_data_providers` + `1` `field_token_stock` + `1` `sources`, `0` conflicts, `0` schema errors).
3. `bun run sync core-providers --offline` (post-merge) — Exact `0` added / `0` updated / `0` conflicts deterministic replay.
4. `bun run ci` — Full gate (`typecheck && lint && test && validate && build:db && export:parquet`) exits `0` with `16,260`-row `dist/parquet/core_data_providers.parquet` and `dist/views/v_core_provider_concentration.json`.

### Manual Verification
- Run `bun run query "SELECT * FROM v_core_provider_concentration ORDER BY total_providers DESC LIMIT 15"` and inspect live Top-10 mega-hub `/stats` via SQLite.
- Verify `git status -s` shows zero files outside the workspace modified and zero leftover `staging/` artifacts (no `git commit`).

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
