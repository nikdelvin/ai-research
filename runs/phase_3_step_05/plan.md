# Implementation Plan — `P3.05` (Ingest Common Crawl Statistics & Data Provenance Initiative (`robots.txt` Attrition))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_05`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_05.md`

## Goal Description
Pull monthly Common Crawl page/byte/language statistics and Data Provenance Initiative consent/`robots.txt` restriction curves showing how fast the scrapable open web is shrinking.

## Locked Decisions From `grill.md`
- **Q1 (we store the 131-crawl Common Crawl monthly page, domain,)**: (Recommended) Add a dedicated `common_crawl_stats` table (`data/corpora/directories/common-crawl-stats.jsonl`, schema `CommonCrawlStatSchema`, mirroring `P3.01` `openalex_field_stats`) storing all 131 crawls with flat numeric page/URL/digest/domain/fetch-status/language columns, PLUS aggregate token-stock rows in `field_token_stock` and attrition curves in `sociology_indicators`
- **Q2 (data-provenance.ts structure the two live Data Provenance Initiative streams)**: (Recommended) Ingest BOTH live `arXiv:2407.14933` Consent-in-Crisis `robots.txt`/ToS attrition & per-crawler asymmetry AND live aggregated license-use/synthetic-share metrics parsed from `dataprovenance.org/data_summaries.csv` (~3,918 datasets) into `sociology_indicators` (keeping `usage_evidence` strictly for `P3.09` and keeping total tables at 55)
- **Q3 (we calibrate Common Crawl's token-stock waterfall (field-token-stock.jsonl & sources.yaml))**: (Recommended) Emit 3 waterfall rows in `field-token-stock.jsonl` — (1) `2026-12` `exact_dedup` across 324.47B unique digests (200/500/1000 tok -> 64.9T/162.2T/324.5T), (2) `2022-10` `CC-MAIN-2022-40` Pre-Nov-2022 Clean-Room `exact_dedup` baseline, and (3) `2026-12` `quality_filtered` across 106.07B unique URLs calibrated to FineWeb/DCLM yields (150/350/700 tok -> 15.9T/37.1T/74.3T) — and update `src/common-crawl` in `sources.yaml` to 346.57B cumulative pages spanning quality-filtered low (~15...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P3.05` Implementation Plan — Common Crawl Monthly Statistics & Data Provenance Initiative (`robots.txt` / ToS Attrition)

## Goal Description

Execute atomic step **`P3.05`** (`[DATA] Ingest Common Crawl Statistics & Data Provenance Initiative (robots.txt Attrition)`) in Phase 3 (Ring 1B — Training Data Universe), quantifying:
1. **Common Crawl Longitudinal Web Scale & Live Crawler Attrition (`2008-2009` → `CC-MAIN-2026-51`, Dec 2026)**: Pull all `131` monthly crawls from `commoncrawl/cc-crawl-statistics` (`Apache-2.0`, zero auth) joined with `index.commoncrawl.org/collinfo.json`, measuring monthly and cumulative pages (`346.57B`), unique content digests (`324.47B`), unique URLs (`106.07B`), domains/hosts/TLDs, language share evolution (`eng`, `zho`, `rus`, `deu`, `jpn`, `spa`, `fra`), exact Pre-Nov-2022 Clean-Room Low-Background Web (`CC-MAIN-2022-40`) vs. `2026-12` post-ChatGPT crawl share, and `107`-crawl live crawler fetch outcomes (`2016–2026`: `success`, `denied` [verified `99.3%` `fetcher:robots_denied_total`], `failed`, `skipped`).
2. **Data Provenance Initiative Consent & Licensing Attrition**: Ingest both live zero-auth DPI primary streams:
   - **`arXiv:2407.14933` (*Consent in Crisis*, Longpre et al., MIT/DPI, NeurIPS 2024)** live HTML (`515 KB`): exact longitudinal `robots.txt` & Terms of Service crawling restriction curves across C4, RefinedWeb, Dolma, HEAD-C4, and News domains plus per-organization crawler asymmetry (`OpenAI`, `Common Crawl`, `Anthropic`, `Google-Extended`, `False Anthropic`, `Cohere`, `Meta`, `Internet Archive`, `Google Search`).
   - **`dataprovenance.org/data_summaries.csv`** (`13.15 MB`, `3,917` audited AI datasets across Text, Speech, and Video): live audited license-use shares (`commercial` vs. `non-commercial` / `academic-only` / `unspecified`), modality breakdown, release-year cohort trends, and synthetic (`Model Generated`) dataset share.

---

## User Review Required

> [!IMPORTANT]
> **Resolved `/grill-me` Design Decisions**:
> 1. **Dedicated Table #55 (`common_crawl_stats`)**: Add `CommonCrawlCrawlStatSchema` and register `common_crawl_stats` (`data/corpora/directories/common-crawl-stats.jsonl`, `DATASET_MANIFEST.length === 55`) with flat numeric columns across all `131` crawls, mirroring `P3.01` `openalex_field_stats`.
> 2. **Dual-Stream DPI in `sociology_indicators`**: `data-provenance.ts` ingests both `arXiv:2407.14933` (`robots.txt` / ToS attrition + per-crawler asymmetry) and live aggregated license/synthetic metrics from `dataprovenance.org/data_summaries.csv` (`3,917` rows) into `sociology_indicators`, reserving model-to-source `usage_evidence` strictly for `P3.09`.
> 3. **3-Row Common Crawl Token Waterfall**: Emit `2026-12` `exact_dedup` (`324.47B` unique digests × `200/500/1000` tok → `64.9T/162.2T/324.5T`), `2022-10` `CC-MAIN-2022-40` Pre-Nov-2022 Clean-Room `exact_dedup` (`223.17B` digests → `44.6T/111.6T/223.2T`), and `2026-12` `quality_filtered` (`106.07B` unique URLs × `150/350/700` FineWeb/DCLM-calibrated tok → `15.9T/37.1T/74.3T`), refreshing `src/common-crawl` in `sources.yaml` to `346.57B` cumulative pages spanning quality-filtered low (`~15.9T`) to exact-dedup mid/high (`~162.2T/324.5T`).

```mermaid
flowchart LR
  subgraph CC["Common Crawl (Zero-Auth GitHub + collinfo)"]
    CC1["collinfo.json (131 crawls)"]
    CC2["monthly / cumulative / monthly_new / domain CSVs"]
    CC3["crawler metrics + fetch_status_percentage CSVs + 2022/2026 JSON"]
    CC4["languages.csv (13k rows)"]
  end
  subgraph DPI["Data Provenance Initiative (Zero-Auth)"]
    D1["arXiv:2407.14933 HTML (Consent in Crisis)"]
    D2["dataprovenance.org/data_summaries.csv (3,917 datasets)"]
  end
  CC --> A1["common-crawl.ts (#28)"]
  DPI --> A2["data-provenance.ts (#29)"]
  A1 --> T1["common_crawl_stats (131 rows)"]
  A1 --> T2["field_token_stock (+3 waterfall rows)"]
  A1 --> T3["training_sources (src/common-crawl)"]
  A1 --> T4["sociology_indicators (CC robots denied / skipped)"]
  A2 --> T4["sociology_indicators (DPI robots.txt / ToS / licenses)"]
  A1 & A2 --> T5["sources (+3 PrimarySource records)"]
  T1 & T4 --> V1["v_common_crawl_attrition & v_dpi_consent_attrition"]
```

---

## Proposed Changes

### 1. Schemas & Manifest (`packages/schema`)

#### [MODIFY] [corpora.ts](packages/schema/src/corpora.ts)
Add `CommonCrawlCrawlStatSchema` with strict arithmetic refinements:
- Core identifiers: `record_id`, `crawl_id` (`/^CC-MAIN-\d{4}-(?:\d{2}|\d{4})$/`), `crawl_date` (`IsoDateSchema`, UTC start date from `collinfo.json`), `crawl_end_date` (`IsoDateSchema.nullable()`), `is_pre_2022_cleanroom` (`boolean`, `crawl_date < '2022-11-01'`).
- Scale & cardinality (non-negative ints): `pages`, `unique_urls`, `unique_digests`, `new_urls` (`nullable`), `cumul_pages`, `cumul_urls`, `cumul_digests`, `domains`, `hosts`, `tlds`.
- Crawler fetch funnel (`2016+` nullable): `fetch_total`, `fetch_list`, `fetch_success`, `fetch_denied`, `fetch_failed`, `fetch_skipped`, `fetch_redirect`, `fetch_notmodified`, `fetch_success_pct`, `fetch_denied_pct`, `fetch_failed_pct`, `fetch_skipped_pct`, `bytes_downloaded` (`nullable`, populated on audited crawler snapshots).
- Language composition (`nullable` `[0, 100]`): `eng_share_pct`, `zho_share_pct`, `rus_share_pct`, `deu_share_pct`, `jpn_share_pct`, `spa_share_pct`, `fra_share_pct`, `languages_detected_count` (`int.nonnegative().nullable()`).
- Provenance: `source_id`, `captured_at`.
- `.superRefine()`: enforce `cumul_pages >= pages`, `fetch_success_pct + fetch_denied_pct + fetch_failed_pct + fetch_skipped_pct <= 100.5` (when non-null), and non-negative monotonic crawl totals.

#### [MODIFY] [history.ts](packages/schema/src/history.ts)
Extend `SociologyIndicatorSchema.metric_name` enum with 5 additive consent/attrition metrics (100% backward-compatible):
- `'robots_txt_restricted_pct'` (DPI token-weighted or conditional `robots.txt` block rate)
- `'tos_restricted_pct'` (DPI Terms of Service crawling restriction rate)
- `'cc_fetch_denied_pct'` (Common Crawl monthly `denied` fetch share — `99.3%` `robots.txt`)
- `'cc_fetch_skipped_pct'` (Common Crawl monthly `skipped` / per-host exception-drop share)
- `'dpi_dataset_license_share_pct'` (DPI audited dataset license / synthetic-generation share across `3,917` datasets)

#### [MODIFY] [manifest.ts](packages/schema/src/manifest.ts) & [index.ts](packages/schema/src/index.ts)
- Register `common_crawl_stats` in `DATASET_MANIFEST` (`ring: '1B'`, `filePath: 'data/corpora/directories/common-crawl-stats.jsonl'`, `format: 'jsonl'`, `primaryKey: 'record_id'`, FK `source_id -> sources`, FTS5 on `crawl_id` / `crawl_date`).
- Export `CommonCrawlCrawlStatSchema` and `type CommonCrawlCrawlStat`.
- Create empty canonical stub [common-crawl-stats.jsonl](data/corpora/directories/common-crawl-stats.jsonl) prior to staging merge.

#### [MODIFY] [schema.test.ts](packages/schema/test/schema.test.ts)
- Update `expect(DATASET_MANIFEST.length).toBe(55)`.
- Add unit tests for `CommonCrawlCrawlStatSchema` (valid crawl row + rejection of `cumul_pages < pages` and fetch percentages summing >100.5%) and the new `SociologyIndicator` consent/attrition metrics.

---

### 2. Validator, SQLite Views & CLI Tests (`packages/cli`)

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
- Add **Pass 4l** (`common_crawl_stats` integrity guard):
  - Unique `crawl_id` across `common_crawl_stats` (zero duplicates).
  - Non-decreasing `cumul_pages` when rows are sorted chronologically by `(crawl_date, crawl_id)` (allowing tiny `<0.5%` HLL tolerance only on `cumul_digests`/`cumul_urls`, exact monotonicity on `cumul_pages`).
  - Language sum sanity: `eng + zho + rus + deu + jpn + spa + fra <= 100.5`.
  - Extend Pass `4k` to enforce `[0, 100]` bounds automatically on all new `*_pct` metrics (already covered by `metric.endsWith('_pct')`).

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
Add 2 analytical SQL views (`16` total views exported to `dist/views/`):
1. **`v_common_crawl_attrition`**: Joins `common_crawl_stats` by crawl/year showing `crawl_id`, `crawl_date`, `is_pre_2022_cleanroom`, `pages`, `unique_digests`, `cumul_pages`, `cumul_digests`, `cumul_urls`, `domains`, `fetch_success_pct`, `fetch_denied_pct`, `fetch_skipped_pct`, `eng_share_pct`, `zho_share_pct`, and computed `post_2022_digest_share_pct` relative to `CC-MAIN-2022-40`.
2. **`v_dpi_consent_attrition`**: Pivots `sociology_indicators` across `robots_txt_restricted_pct`, `tos_restricted_pct`, `cc_fetch_denied_pct`, `cc_fetch_skipped_pct`, and `dpi_dataset_license_share_pct` by `period`, `segment`, `metric_name`, `value`, `unit`, and `source_id`.

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Update `expect(dbResult.viewsWritten.length).toBe(16)`.
- Add Pass `4l` test rejecting duplicate `crawl_id` and decreasing `cumul_pages`.

---

### 3. Pipeline Rate Limits, Providers & Adapters (`packages/pipeline`)

#### [MODIFY] [rate-limiter.ts](packages/pipeline/src/rate-limiter.ts) & [providers.yaml](data/registries/providers.yaml)
- Add `'common-crawl': { minIntervalMs: 150, maxConcurrent: 4 }` and `'data-provenance': { minIntervalMs: 250, maxConcurrent: 2 }`.
- Refresh `common-crawl` and `data-provenance` entries in `data/registries/providers.yaml` with verified live URLs, canonical targets, and caveats.

#### [NEW] [common-crawl.ts](packages/pipeline/src/adapters/common-crawl.ts)
Adapter #28 (`id: 'common-crawl'`, `providerId: 'common-crawl'`, zero auth):
- Fetches and SHA-256-caches 9 live official files:
  1. `https://index.commoncrawl.org/collinfo.json`
  2. `plots/crawlsize/monthly.csv`, `cumulative.csv`, `monthly_new.csv`, `domain.csv`
  3. `plots/crawler/metrics.csv`, `fetch_status_percentage.csv`
  4. `plots/languages.csv`
  5. `stats/crawler/CC-MAIN-2022-40.json` and `stats/crawler/CC-MAIN-2026-51.json` (verifying `robots_denied` vs. `HTTP 403` split and exact `bytes_downloaded`!).
- Emits:
  - **`131` `common_crawl_stats`** rows (`CC-MAIN-2008-2009` → `CC-MAIN-2026-51`).
  - **`3` `field_token_stock`** rows for `src/common-crawl` (`field/general-multidisciplinary`):
    1. `exact_dedup` (`2026-12`, `324.47B` digests × `200/500/1000` → `64.9T/162.2T/324.5T`),
    2. `exact_dedup` Pre-Nov-2022 Clean-Room (`CC-MAIN-2022-40`, `2022-10-08`, `223.17B` digests × `200/500/1000` → `44.6T/111.6T/223.2T`),
    3. `quality_filtered` (`2026-12`, `106.07B` unique URLs × `150/350/700` FineWeb/DCLM-calibrated yields → `15.9T/37.1T/74.3T`).
  - **`sociology_indicators`** annual + recent-crawl `cc_fetch_denied_pct` & `cc_fetch_skipped_pct` series (`2016`–`2026`, segment `'common-crawl-ccbot'`, `22` annual + `24` monthly `2025–2026` rows = `46` rows) directly extending DPI's `robots.txt` attrition curve through December 2026!
  - Updates `src/common-crawl` in `training_sources` (`doc_count_est: 346573154272`, `tokens_low` = quality-filtered low `~15.9T`, `tokens_mid` = exact-dedup mid `~162.2T`, `tokens_high` = exact-dedup high `~324.5T`).
  - Emits `1` canonical `PrimarySource` (`src-common-crawl-statistics-2026`).

#### [NEW] [data-provenance.ts](packages/pipeline/src/adapters/data-provenance.ts)
Adapter #29 (`id: 'data-provenance'`, `providerId: 'data-provenance'`, zero auth):
- Fetches and SHA-256-caches 2 live official primary artifacts:
  1. `https://arxiv.org/html/2407.14933` (*Consent in Crisis*, Longpre et al., MIT/DPI, NeurIPS 2024) — deterministically parses Table 2 (corpus domains: C4 `15.93M`, RefinedWeb `33.21M`, Dolma `45.25M`, intersection `10.14M`), Table 3 (conditional per-org `robots.txt` block shares: OpenAI `91.5%`, Common Crawl `83.4%`, Anthropic `83.4%`, Google-Extended `72.0%`, False Anthropic `61.6%`, Cohere `52.3%`, Meta `52.2%`, Internet Archive `32.3%`, Google Search `17.1%`), and verified text-anchored longitudinal milestones (`2023-04` vs. `2024-04` full-corpus `robots.txt` `~1% → 5–7%`, HEAD-C4 `28%`, News `3% → 45%`, ToS `45%` of C4, HEAD-C4 per-crawler token-weighted blocks `OpenAI 25.9%`, `Anthropic 13.3%`, `Common Crawl 13.3%`, `Google-Extended 9.8%`, `Cohere 4.9%`, `Meta 4.1%`, `Internet Archive 3.2%`, `Google Search 1.0%`) with strict parser assertions so any upstream drift fails loudly rather than emitting zeros.
  2. `https://www.dataprovenance.org/data_summaries.csv` (`13.15 MB`, `3,917` audited datasets) — parses via `parseCsvObjects` and computes live exact percentages across:
     - Overall license-use split (`commercial`, `non-commercial`, `academic-only`, `unspecified`, combined `restricted_or_unspecified`),
     - Per-modality (`Text`, `Speech`, `Video`) commercial vs. non-commercial/unspecified splits,
     - Release-year cohort curves (`2018–2024`) for both `restricted_or_unspecified` license share and `model_generated_synthetic` share (`Model Generated !== '[]'` and non-empty).
- Emits:
  - **`sociology_indicators`** rows covering DPI Consent-in-Crisis `robots.txt` / ToS attrition curves + per-crawler asymmetry + audited `data_summaries.csv` license & synthetic-share series (`~55–65` clean rows, all with explicit `segment` and `unit`).
  - **`2` canonical `PrimarySource`** records (`src-dpi-consent-in-crisis-2024` for `arXiv:2407.14933` and `src-dpi-data-summaries-2026` for `dataprovenance.org/data_summaries.csv`).

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
Register and re-export `commonCrawlAdapter` and `dataProvenanceAdapter` (`29` registered adapters total).

#### [NEW] [web-attrition.test.ts](packages/pipeline/test/web-attrition.test.ts)
Fixture-backed unit, parser, merge, and `0`-diff offline-replay tests for both `common-crawl` and `data-provenance` (including verifying `CC-MAIN-2022-40` clean-room split, `robots_denied` ratio parsing, `arXiv:2407.14933` Table 3 extraction, and `data_summaries.csv` license/synthetic aggregation).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test` (must pass all existing `95` tests + new `P3.05` schema, validator, and adapter tests with `0` failures).
2. Live zero-auth ingestion into `staging/`:
   - `bun run sync common-crawl`
   - `bun run sync data-provenance`
3. Stage 3–4 live empirical inspection & counter-evidence audit BEFORE merging (checking `131/131` crawls for gaps, exact `CC-MAIN-2022-40` vs. `CC-MAIN-2026-51` post-ChatGPT crawl share, English vs. non-English language drift `2013–2026`, `CCBot` `robots_denied` + `above_exception_threshold` trend through Dec 2026 vs. DPI's April 2025 SARIMA forecast, and DPI's `3,917`-dataset license & synthetic-generation cohorts).
4. Merge canonical data (`bun run merge <runId> --apply` for both runs), restore `# Class 1..9` comments + update `src/common-crawl` notes in `data/corpora/sources.yaml`, append verified Paper VIII finding(s) to `data/synthesis/findings.jsonl`, and update `AGENTS.md`, `SPEC.md`, and `ATTRIBUTION.md`.
5. Verify exact **`0`-diff offline replay across all 7 Phase 3 adapters** (`openalex`, `core-providers`, `scolary`, `software-heritage`, `stack-exchange`, `common-crawl`, `data-provenance`).
6. Run full **`bun run ci`** (`typecheck && lint && test && validate && build:db && export:parquet` — must exit `0`), clean up `staging/`, mark `P3.05` `[x]` in `ROADMAP.md` (`Phase 3: 5/14`, `Total: 22/114`, `Next: P3.06`), and append `P3.05` to `walkthrough.md`.

### Manual Verification
- Inspect live SQL outputs from `v_common_crawl_attrition` and `v_dpi_consent_attrition` via `bun run query`, verify `bun run stats` shows `55` registered tables / `36` populated tables, and verify zero leftover `staging/` runs and no `git commit` executed.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
