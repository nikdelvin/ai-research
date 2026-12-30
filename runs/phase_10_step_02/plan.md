# Implementation Plan — `P10.02` (Ingest Open-Source, Package Registry & Mobile/Web App Store Annual Supply Series (`1991–2026+`))

## Goal Description
Build and execute zero-auth Adapter **#72** (`packages/pipeline/src/adapters/software-census-ecosystems.ts`) to expand `data/software/supply-series.jsonl` (`append_only`) across **10 open-source, package-registry, Linux-distribution, and commercial mobile/web app-store ecosystems** (`1991–2026`): **Software Heritage** (`2018–2021, 2023–2026`, `2022` honestly absent in CDX), **Linux kernel** (`1991–2026` OSS foundation anchor), **GitHub** (`2008–2026` annual public repo creation + Octoverse `2024`/`2025`), **npm** (`2011–2026`), **PyPI** (`2010–2026`), **Cargo / crates.io** (`2014–2026`), **RubyGems** (`2010–2024` mature-language control + `2026` `ecosyste.ms` cumulative), **Debian OSS** (`1995–2025` stable releases), **Apple App Store** (`2008–2017` historical disclosures + `2022–2024` official Transparency Report PDFs + `2026` `42matters` snapshot), **Google Play** (`2009–2018` historical disclosures + `2021–2026` `AppBrain` active stock, gross launches & removals + `2026` `42matters` snapshot), and **Chrome Web Store** (`2024–2026` `chrome-stats.com/stats` extensions/themes & tail-skew snapshots). Anchor every record to **`49` unique non-colliding, non-bare-root (`pathname !== '/'`) `src-p1002-*` `PrimarySource`s** (`0` URL collisions preserving `dup_urls = 4` exact), **`~320–360` rows across `35` disjoint metrics**, and `1` `PrismaScreeningLog` (`paper_id: "paper_10"`, `180 → 181`). Upgrade existing SQLite **View `#77 v_software_supply_series`** in place (`77` SQL views / `78` JSON exports unchanged) with 3-state `series_kind`, `supply_layer` (`package_or_code_volume` vs. `commercial_app_or_game_storefront` vs. `encyclopedic_archival_or_curated_census`), and purge/spam `truncation_risk_class` tags. Enforce provenance, era-boundary, uniqueness, and non-investment-advice invariants via Validator **Pass `4bt`**, author the SQLite-anchored Ring 2C dossier `content/software/oss-packages-and-app-stores-supply-census.md`, and append **Paper XII Finding `#102`**.

**`ROADMAP.md` Completion Gate**: Backfill annual active/new counts across `Software Heritage`/`GitHub`, `npm`, `PyPI`, `Cargo`, `Debian` OSS, and public `Apple App Store`/`Google Play`/`Chrome Web Store` historical disclosures (`1991–2026+`), strictly separating package volume from commercial product launches.

---

## Locked Decisions From `grill.md`
- **`P10.02-Q1` (Schema Preservation & `supply_layer` Separation)**: Keep `DATASET_MANIFEST.length === 67` and ALL `.strict()` schemas in `packages/schema/src/software.ts` untouched (zero schema-breaking churn). Map Software Heritage (`swh_*`) and Linux Kernel (`linux_kernel_*`) to `registry_source: 'other_open_registry'`, `segment: 'oss_local_first'`; map `github`, `npm`, `pypi`, `cargo`, `rubygems`, and `debian_oss` to `segment: 'oss_local_first'`; map `apple_app_store`, `google_play`, and `chrome_web_store` commercial storefront series to `segment: 'b2b_web_saas'` (with `42matters` `2026` mobile-games breakdown snapshots in `games_drm_storefronts` and explicit non-game vs. game share in `sampling_frame_notes`). Mechanically separate package/code volume from commercial product launches via `supply_layer` (`'package_or_code_volume'` | `'commercial_app_or_game_storefront'` | `'encyclopedic_archival_or_curated_census'`) in View `#77 v_software_supply_series`.
- **`P10.02-Q2` (Zero-Auth Adapter #72 `software-census-ecosystems.ts`)**: Build zero-auth Adapter `#72` (`id: 'software-census-ecosystems'`, `providerId: 'software-census-ecosystems-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`, `optionalEnvVars: ['GITHUB_TOKEN']`), caching raw payloads under `.cache/raw/software-census-ecosystems/<YYYY-MM-DD>/` with real lowercase 64-hex SHA-256 and `storage_mode: 'metadata_only'` (`local_path: null`), emitting **`49` unique non-colliding non-bare-root (`pathname !== '/'`) `src-p1002-*` `PrimarySource`s** (`0` URL collisions preserving `dup_urls = 4` exact), **`~320–360` append-only `SoftwareSupplySeries` rows across `35` disjoint metrics (`1991–2026`)**, and `1` `PrismaScreeningLog` (`paper_id: 'paper_10'`, `180 → 181`), avoiding TLS/WAF bypasses and external binaries (using pure-TS `node:zlib` `inflateSync` for Apple `2022–2024` PDFs), verified with `0`-diff offline replay in `packages/pipeline/test/software-census-ecosystems.test.ts`.
- **`P10.02-Q3` (Flow/Stock/Snapshot Separation, Non-Splicing & View `#77` Upgrade)**: Upgrade **View `#77 v_software_supply_series`** in place (`77` SQL / `78` JSON exports unchanged) with 3-state `series_kind` (`'annual_flow'`, `'annual_stock'`, `'cumulative_or_distribution_snapshot'`), `supply_layer`, and extended `truncation_risk_class` (`'platform_purge_regime'`, `'registry_spam_or_takedown_wedge'`), computing within-series `yoy_pct_change` strictly on `'annual_flow'` and `'annual_stock'` (`NULL` on snapshots). Enforce deterministic `era_class` (`<= 2022` `'pre_ai'`, `>= 2023` `'ai_era'` on flows & stocks; `'spanning'` strictly on snapshots). Never splice incompatible crawler methodologies under the same `metric_name`. Update `packages/cli/test/pipeline.test.ts:158` (`registry_source` distinct count `4 → 12`, total rows `>= 1000`).
- **`P10.02-Q4` (Certified Phases 2–9 & `P10.01` Zero-Diff Isolation)**: Isolate ALL `P10.02` `software_supply_series` rows and **Paper XII Finding `#102`** (`step_id: 'P10.02'`) strictly to `src-p1002-*` `source_ids` (`0` overlap with `src-p1001-*`, `src-software-heritage-counters-2026`, or `src-github-public-scale-2026`), preserving `dup_urls = 4` exact and guaranteeing `0`-diff offline replay across all `71` existing adapters.
- **`P10.02-Q5` (Validator Pass `4bt`, Dossier & Paper XII Finding `#102`)**: Append Validator **Pass `4bt`** (`6` mechanical guards incl. `>= 260` `src-p1002-*` rows across `10` registries / `3` segments / `3` eras / `1991..2026`, `>= 49` non-root `src-p1002-*` sources, global composite-key uniqueness across `P10.01`+`P10.02`, negative tests in `packages/cli/test/pipeline.test.ts`); author `content/software/oss-packages-and-app-stores-supply-census.md` (`>= 3,000` bytes); append **Paper XII Finding `#102`** (`find-oss-package-explosion-vs-gatekept-app-store-purge-bifurcation-2026`, `step_id: 'P10.02'`, `finding_kind: 'empirical_law'`, `src-p1002-*` isolated); update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P10.02` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Metadata & Statistics Only**: Query only open package counts, release counts, transparency PDFs, and public storefront aggregates — zero source-code archives, package tarballs, APKs, IPAs, or copyrighted payloads.
  - **SPDX Snapshot Allowlist**: Use `storage_mode: "metadata_only"` (`local_path: null`) for all `49` `src-p1002-*` sources in `P10.02` (Phase 10 Wave 2 `phase10-cards.ts` generates isolated digests).
  - **TLS / WAF / Anti-Bot Non-Bypass**: Never bypass TLS errors (`www.modulecounts.com` `ERR_TLS_CERT_ALTNAME_INVALID`, `www.softwareheritage.org/archive/` local issuer error), timeouts (`modulecounts.com`), or `401`/`404` endpoints (`softwareheritage.org/wp-json`, Apple `2025` Transparency PDF `404`, old Octoverse `2025` slug `404`). Record honest absences (`2022` SWH capture absent, Apple `2025` PDF absent) rather than interpolating.
  - **Append-Only Temporal Immutability (`staging.ts`)**: `software_supply_series` (`append_only`), `prisma_logs` (`append_only`), `synthesis_findings` (`append_only`); `sources` and `providers` (`upsert`).
  - **Zero Cross-Methodology Splicing & Non-Investment-Advice**: Never splice `42matters` onto Apple official Transparency Reports or `AppBrain`, `ecosyste.ms` cumulative onto `replicate.npmjs.com` active, or Wikipedia `2009–2018` Google Play headlines onto `AppBrain` `2021–2026` crawler stock. Frame all ecosystem and storefront counts strictly as academic economic research — never investment advice.
- **Verified `2026-12-30` Upstream Quirks**:
  1. **`modulecounts.com` TLS & Timeout Replacement**: `www.modulecounts.com/modulecounts.csv` fails TLS (`ERR_TLS_CERT_ALTNAME_INVALID`) and bare `modulecounts.com` times out — use Wayback snapshot `20241218135359id_` CSV (`5,389` daily rows `2010–2024`). Its `PyPI` column stops updating in `2024` (`2023` last year populated); bridge `2024–2026` cleanly via Wayback `pypi.org/` HTML snapshots under the same `pypi_active_projects_stock` series only after documenting the exact HTML-vs-modulecounts parity in `sampling_frame_notes`.
  2. **Strict Non-Bare-Root URLs (`parsedUrl.pathname !== '/'`)**: NEVER emit `https://replicate.npmjs.com/` or `https://pypi.org/` (flagged Grade-D bare-root by inventory/validator checks). Use `https://replicate.npmjs.com/_all_docs?limit=1` (`pathname: '/_all_docs'`, `120B`, exact `total_rows = 4,793,713`), Wayback `https://web.archive.org/web/20261202051152id_/https://pypi.org/` (`pathname !== '/'`, `28KB`, exact `956,933` projects / `10,378,195` releases), and `https://packages.ecosyste.ms/api/v1/registries/{npmjs.org,pypi.org,crates.io,rubygems.org,debian-13}`.
  3. **SWH Non-Collision & Honest `2022` Gap**: Live `2026` endpoint uses `https://archive.softwareheritage.org/api/1/stat/counters/?format=json` (disjoint from P2.01's `/counters/`); `7` Wayback `id_/` captures cover `2018–2021` & `2023–2025` (`2022` has `0` CDX captures — left honestly absent, never interpolated); `www.softwareheritage.org/archive/` fails local TLS issuer checks and `wp-json` returns `401` — avoid both.
  4. **GitHub Search API Pacing & `incomplete_results` Split**: Zero-auth limit is `10 req/min` (`'github-search'`, `minIntervalMs: 6500, maxConcurrent: 1`). Whenever `incomplete_results === true` (e.g., `2023–2026`), split the year into 4 mutually exclusive quarters `Q1..Q4` and take `Math.max(rawCount, quarterSum)`. Canonical URL uses dedicated query `https://api.github.com/search/repositories?q=created%3A2008-01-01..2026-12-31&per_page=1` (NEVER `https://github.com/about`).
  5. **GitHub Octoverse `2025` Slug Quirk**: `/octoverse-2025/` returns `HTTP 404`; the live `HTTP 200` slug is `https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/`.
  6. **Apple Transparency Report PDFs (`node:zlib` Pure-TS Parser)**: `2022`, `2023`, and `2024` PDFs return `HTTP 200`; `2025` returns `HTTP 404` (accept honestly). Decode FlateDecode streams in pure TypeScript via `node:zlib` `inflateSync` (zero `pdftotext` dependency). Strip footnote superscripts `1` (`App submissions reviewed1 6,101,913`) and `4` (`Apps removed from the App Store4 186,195`) strictly before parsing digits. Skip the uncited `2020` row (`{{citation needed}}`) in Wikipedia `App_Store_(Apple)`.
  7. **Google Play `AppBrain` Embedded JSON**: Parse `appsData = {...}` from live HTML: `apps.values` (`startTime: 1638316800` = `2021-12-01`) yields year-end active stock (`2021–2026`), while `launchedMonthly` and `unpublishedMonthly` yield exact 12-full-month annual sums (`2022–2026`, excluding partial 1-month Dec `2021`).
  8. **Spam/Takedown & Crawler Wedges**: `ecosyste.ms` (`npm: 6,291,517` vs. live `replicate.npmjs.com` `4,793,713` = `+31.2%` unpublished/spam wedge; `pypi: 1,019,336` vs. `956,933` = `+6.5%`), `42matters` (`iOS: 3,220,987` vs. Apple `1,961,596` = `+64%`; `Android: 2,849,905` vs. AppBrain `2,238,498` = `+27%`), and Wikipedia historical headlines stay strictly under disjoint `metric_name`s.
  9. **Zero-Diff Replay Isolation**: Strict `src-p1002-*` isolation across `software_supply_series` and Finding `#102` preserves `0`-diff replays across all `71` existing adapters (`software-heritage`, `software-census-preweb`, `ring1b-cards`, `phase4..9-cards`) and keeps `dup_urls = 4` exact.
- **YAML / Canonical Preservation**: Preserve comments in `data/registries/providers.yaml`; zero edits to `packages/schema/src/software.ts`, `packages/pipeline/src/adapters/{software-heritage,software-census-preweb}.ts`, `data/software/{product-cohort.jsonl,saas-market-panel.jsonl,post-ai-archetypes.yaml}`, or `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#72`, Registrations & Unit Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/software-census-ecosystems.ts`
- Adapter metadata: `id: 'software-census-ecosystems'`, `providerId: 'software-census-ecosystems-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`, `optionalEnvVars: ['GITHUB_TOKEN']`.
- Raw cache layout under `.cache/raw/software-census-ecosystems/<YYYY-MM-DD>/`: `swh-counters-live-2026.json`, `swh-wb-YYYY.json`, `github-created-YYYY[-qN].json`, `github-octoverse-2024.html`, `github-octoverse-2025.html`, `modulecounts-wb-2024.csv`, `npm-wb-2025.json`, `npm-all-docs-2026.json`, `pypi-wb-{2024,2025,2026}.html`, `crates-wb-2025.json`, `crates-live-2026.json`, `ecosystems-{npm,pypi,cargo,rubygems,debian-13}.json`, `wp-debian-releases.json`, `debian-project-history.html`, `debian-13-news.html`, `wp-linux-kernel-history.json`, `apple-transparency-{2022,2023,2024}.pdf`, `wp-apple-app-store.json`, `42matters-ios-2026.html`, `appbrain-android-2026.html`, `wp-google-play.json`, `42matters-android-2026.html`, `chromestats-wb-{2024,2025}.html`, `chromestats-live-2026.html`, `oa-W*.json`.
- Export pure testable helpers: `SOFTWARE_CENSUS_ECOSYSTEMS_SOURCES` (`49` specs), `classifyEcosystemEra`, `parseModulecountsYearEnd`, `parseSwhCounters`, `parseNpmAllDocs`, `parsePypiHomepageStats`, `parseCratesSummary`, `parseEcosystemsRegistry`, `parseWikipediaDebianReleases`, `parseWikipediaLinuxReleases`, `extractPdfStreamText`, `parseAppleTransparencyPdf`, `parseWikipediaAppleAppStore`, `parseWikipediaGooglePlay`, `parseAppBrainHtml`, `parse42MattersStats`, `parseChromeStatsHtml`, `parseOpenAlexEcosystemWork`, `buildSoftwareCensusEcosystemsAdapter`, `softwareCensusEcosystemsAdapter`.
- **Complete `49` Unique Non-Colliding Non-Bare-Root `src-p1002-*` `PrimarySource` Records** (`0` collisions with `2,958` canonical `sources.jsonl` rows; `0` `pathname === '/'` URLs; all `storage_mode: 'metadata_only'`):

| # | `source_id` | Family | `source_kind` | `license_spdx` | Exact Non-Root Canonical URL |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `src-p1002-swh-counters-2026` | SWH | `dataset` | `Open-Archive-Stats` | `https://archive.softwareheritage.org/api/1/stat/counters/?format=json` |
| 2 | `src-p1002-swh-wb-2018` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20180213161644id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 3 | `src-p1002-swh-wb-2019` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20190408191522id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 4 | `src-p1002-swh-wb-2020` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20200308124006id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 5 | `src-p1002-swh-wb-2021` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20210316115414id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 6 | `src-p1002-swh-wb-2023` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20230314110343id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 7 | `src-p1002-swh-wb-2024` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20240601080141id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 8 | `src-p1002-swh-wb-2025` | SWH | `dataset` | `Open-Archive-Stats` | `https://web.archive.org/web/20251022202409id_/https://archive.softwareheritage.org/api/1/stat/counters/` |
| 9 | `src-p1002-github-search-annual-2008-2026` | GitHub | `dataset` | `Public-API-Metadata` | `https://api.github.com/search/repositories?q=created%3A2008-01-01..2026-12-31&per_page=1` |
| 10 | `src-p1002-github-octoverse-2024` | GitHub | `lab_blog` | `LicenseRef-GitHub-Octoverse` | `https://github.blog/news-insights/octoverse/octoverse-2024/` |
| 11 | `src-p1002-github-octoverse-2025` | GitHub | `lab_blog` | `LicenseRef-GitHub-Octoverse` | `https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/` |
| 12 | `src-p1002-modulecounts-wb-2024` | Registries | `dataset` | `LicenseRef-Modulecounts-Public` | `https://web.archive.org/web/20241218135359id_/http://www.modulecounts.com/modulecounts.csv` |
| 13 | `src-p1002-npm-replicate-wb-2025` | npm | `dataset` | `Public-API-Metadata` | `https://web.archive.org/web/20251231202114id_/https://replicate.npmjs.com/` |
| 14 | `src-p1002-npm-replicate-live-2026` | npm | `dataset` | `Public-API-Metadata` | `https://replicate.npmjs.com/_all_docs?limit=1` |
| 15 | `src-p1002-pypi-home-wb-2024` | PyPI | `dataset` | `Apache-2.0` | `https://web.archive.org/web/20250101053616id_/https://pypi.org/` |
| 16 | `src-p1002-pypi-home-wb-2025` | PyPI | `dataset` | `Apache-2.0` | `https://web.archive.org/web/20251231230704id_/https://pypi.org/` |
| 17 | `src-p1002-pypi-home-wb-2026` | PyPI | `dataset` | `Apache-2.0` | `https://web.archive.org/web/20261202051152id_/https://pypi.org/` |
| 18 | `src-p1002-crates-summary-wb-2025` | Cargo | `dataset` | `Public-API-Metadata` | `https://web.archive.org/web/20260101052015id_/https://crates.io/api/v1/summary` |
| 19 | `src-p1002-crates-summary-live-2026` | Cargo | `dataset` | `Public-API-Metadata` | `https://crates.io/api/v1/summary` |
| 20 | `src-p1002-ecosystems-npm-2026` | Registries | `dataset` | `CC-BY-SA-4.0` | `https://packages.ecosyste.ms/api/v1/registries/npmjs.org` |
| 21 | `src-p1002-ecosystems-pypi-2026` | Registries | `dataset` | `CC-BY-SA-4.0` | `https://packages.ecosyste.ms/api/v1/registries/pypi.org` |
| 22 | `src-p1002-ecosystems-cargo-2026` | Registries | `dataset` | `CC-BY-SA-4.0` | `https://packages.ecosyste.ms/api/v1/registries/crates.io` |
| 23 | `src-p1002-ecosystems-rubygems-2026` | Registries | `dataset` | `CC-BY-SA-4.0` | `https://packages.ecosyste.ms/api/v1/registries/rubygems.org` |
| 24 | `src-p1002-wp-debian-releases` | Debian | `dataset` | `CC-BY-SA-4.0` | `https://en.wikipedia.org/w/api.php?action=parse&page=Debian_release_version_history&prop=wikitext&format=json` |
| 25 | `src-p1002-debian-project-history` | Debian | `dataset` | `GPL-2.0-or-later` | `https://www.debian.org/doc/manuals/project-history/releases.en.html` |
| 26 | `src-p1002-debian-13-trixie-news` | Debian | `lab_blog` | `LicenseRef-Debian-News` | `https://www.debian.org/News/2025/20250809` |
| 27 | `src-p1002-ecosystems-debian-13` | Debian | `dataset` | `CC-BY-SA-4.0` | `https://packages.ecosyste.ms/api/v1/registries/debian-13` |
| 28 | `src-p1002-wp-linux-kernel-history` | Linux OSS | `dataset` | `CC-BY-SA-4.0` | `https://en.wikipedia.org/w/api.php?action=parse&page=Linux_kernel_version_history&prop=wikitext&format=json` |
| 29 | `src-p1002-apple-transparency-2022` | App Store | `government_filing` | `LicenseRef-Apple-Transparency-Report` | `https://www.apple.com/legal/more-resources/docs/2022-App-Store-Transparency-Report.pdf` |
| 30 | `src-p1002-apple-transparency-2023` | App Store | `government_filing` | `LicenseRef-Apple-Transparency-Report` | `https://www.apple.com/legal/more-resources/docs/2023-App-Store-Transparency-Report.pdf` |
| 31 | `src-p1002-apple-transparency-2024` | App Store | `government_filing` | `LicenseRef-Apple-Transparency-Report` | `https://www.apple.com/legal/more-resources/docs/2024-App-Store-Transparency-Report.pdf` |
| 32 | `src-p1002-wp-apple-app-store` | App Store | `dataset` | `CC-BY-SA-4.0` | `https://en.wikipedia.org/w/api.php?action=parse&page=App_Store_(Apple)&prop=wikitext&format=json` |
| 33 | `src-p1002-42matters-ios-2026` | App Store | `dataset` | `LicenseRef-42matters-Public-Stats` | `https://42matters.com/ios-apple-app-store-statistics-and-trends` |
| 34 | `src-p1002-appbrain-android-2026` | Google Play | `dataset` | `LicenseRef-AppBrain-Public-Stats` | `https://www.appbrain.com/stats/number-of-android-apps` |
| 35 | `src-p1002-wp-google-play` | Google Play | `dataset` | `CC-BY-SA-4.0` | `https://en.wikipedia.org/w/api.php?action=parse&page=Google_Play&prop=wikitext&format=json` |
| 36 | `src-p1002-42matters-android-2026` | Google Play | `dataset` | `LicenseRef-42matters-Public-Stats` | `https://42matters.com/google-play-statistics-and-trends` |
| 37 | `src-p1002-chromestats-wb-2024` | CWS | `dataset` | `LicenseRef-ChromeStats-Public` | `https://web.archive.org/web/20241006165156id_/https://chrome-stats.com/stats` |
| 38 | `src-p1002-chromestats-wb-2025` | CWS | `dataset` | `LicenseRef-ChromeStats-Public` | `https://web.archive.org/web/20250110163323id_/https://chrome-stats.com/stats` |
| 39 | `src-p1002-chromestats-live-2026` | CWS | `dataset` | `LicenseRef-ChromeStats-Public` | `https://chrome-stats.com/stats` |
| 40 | `src-p1002-oa-dicosmo-swh-2020` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W3046736782` (`10.1007/978-3-030-52200-1_36`, Di Cosmo *SWH*) |
| 41 | `src-p1002-oa-decan-seven-ecosystems-2018` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2766195476` (`10.1007/s10664-017-9589-y`, Decan et al.) |
| 42 | `src-p1002-oa-decan-npm-security-2018` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2789570312` (`10.1145/3196398.3196401`, Decan et al. npm) |
| 43 | `src-p1002-oa-pinckney-npm-follower-2023` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W4389158448` (`10.1145/3611643.3613094`, Pinckney *npm-follower*) |
| 44 | `src-p1002-oa-bommarito-pypi-2019` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2964153007` (`10.2139/ssrn.3426281`, Bommarito PyPI) |
| 45 | `src-p1002-oa-schueller-rust-crates-2022` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W4309333277` (`10.1038/s41597-022-01819-z`, Schueller Rust) |
| 46 | `src-p1002-oa-claes-debian-2015` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W4230601891` (`10.1109/msr.2015.27`, Claes Debian) |
| 47 | `src-p1002-oa-wang-google-play-2019` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2914751159` (`10.1145/3308558.3313611`, Wang Google Play) |
| 48 | `src-p1002-oa-roma-app-stores-2016` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2341215452` (`10.1016/j.elerap.2016.04.007`, Roma Apple App Store) |
| 49 | `src-p1002-oa-hsu-chrome-web-store-2024` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W4399837792` (`10.1145/3634737.3637636`, Hsu Chrome Web Store) |

*(Note: Every non-series source — GitHub Octoverse `2024`/`2025`, Debian Project History, Debian `13` News, `ecosyste.ms` Debian-13, and all `10` OpenAlex CC0 works — is cited inside `P10.02` Finding `#102` `source_ids` so `49/49 = 100%` of `src-p1002-*` sources are linked with `0` unreferenced IDs!)*

- **Complete `35` Disjoint `SoftwareSupplySeries` Metrics** (`~320–360` rows across `10` `registry_source`s, `1991–2026`, zero duplicate `(registry_source, segment, metric_name, period)`):

| # | `registry_source` | `segment` | `metric_name` | `series_kind` | `period` Span | `evidence_tier` |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | `other_open_registry` | `oss_local_first` | `swh_archived_origins_stock` | `annual_stock` | `2018–2021, 2023–2026` | `E1_DISCLOSED_EXACT` |
| 2 | `other_open_registry` | `oss_local_first` | `swh_archived_unique_source_files_stock` | `annual_stock` | `2018–2021, 2023–2026` | `E1_DISCLOSED_EXACT` |
| 3 | `other_open_registry` | `oss_local_first` | `linux_kernel_mainline_releases_annual` | `annual_flow` | `1991–2026` | `E4_EMPIRICAL_FORENSIC` |
| 4 | `github` | `oss_local_first` | `github_public_repos_created_annual` | `annual_flow` | `2008–2026` | `E4_EMPIRICAL_FORENSIC` |
| 5 | `npm` | `oss_local_first` | `npm_active_packages_stock` | `annual_stock` | `2011–2026` | `E4_EMPIRICAL_FORENSIC` |
| 6 | `npm` | `oss_local_first` | `npm_net_new_packages_annual` | `annual_flow` | `2012–2026` | `E4_EMPIRICAL_FORENSIC` |
| 7 | `npm` | `oss_local_first` | `npm_ecosystems_total_packages_cumulative` | `snapshot` | `2026` (`spanning`) | `E4_EMPIRICAL_FORENSIC` |
| 8 | `pypi` | `oss_local_first` | `pypi_active_projects_stock` | `annual_stock` | `2010–2026` | `E4_EMPIRICAL_FORENSIC` |
| 9 | `pypi` | `oss_local_first` | `pypi_net_new_projects_annual` | `annual_flow` | `2011–2026` | `E4_EMPIRICAL_FORENSIC` |
| 10 | `pypi` | `oss_local_first` | `pypi_active_releases_stock` | `annual_stock` | `2024–2026` | `E1_DISCLOSED_EXACT` |
| 11 | `pypi` | `oss_local_first` | `pypi_ecosystems_total_packages_cumulative` | `snapshot` | `2026` (`spanning`) | `E4_EMPIRICAL_FORENSIC` |
| 12 | `cargo` | `oss_local_first` | `cargo_active_crates_stock` | `annual_stock` | `2014–2026` | `E4_EMPIRICAL_FORENSIC` |
| 13 | `cargo` | `oss_local_first` | `cargo_net_new_crates_annual` | `annual_flow` | `2015–2026` | `E4_EMPIRICAL_FORENSIC` |
| 14 | `cargo` | `oss_local_first` | `cargo_ecosystems_total_crates_cumulative` | `snapshot` | `2026` (`spanning`) | `E4_EMPIRICAL_FORENSIC` |
| 15 | `rubygems` | `oss_local_first` | `rubygems_active_gems_stock` | `annual_stock` | `2010–2024` | `E4_EMPIRICAL_FORENSIC` |
| 16 | `rubygems` | `oss_local_first` | `rubygems_ecosystems_total_gems_cumulative` | `snapshot` | `2026` (`spanning`) | `E4_EMPIRICAL_FORENSIC` |
| 17 | `debian_oss` | `oss_local_first` | `debian_stable_binary_packages_stock` | `annual_stock` | `1995–2025` (rel. yrs) | `E4_EMPIRICAL_FORENSIC` |
| 18 | `debian_oss` | `oss_local_first` | `debian_stable_source_packages_stock` | `annual_stock` | `2000–2025` (rel. yrs) | `E4_EMPIRICAL_FORENSIC` |
| 19 | `apple_app_store` | `b2b_web_saas` | `apple_app_store_historical_disclosed_apps_stock` | `annual_stock` | `2008–2017` | `E4_EMPIRICAL_FORENSIC` |
| 20 | `apple_app_store` | `b2b_web_saas` | `apple_app_store_transparency_active_apps_stock` | `annual_stock` | `2022–2024` | `E1_DISCLOSED_EXACT` |
| 21 | `apple_app_store` | `b2b_web_saas` | `apple_app_store_submissions_reviewed_annual` | `annual_flow` | `2022–2024` | `E1_DISCLOSED_EXACT` |
| 22 | `apple_app_store` | `b2b_web_saas` | `apple_app_store_submissions_rejected_annual` | `annual_flow` | `2022–2024` | `E1_DISCLOSED_EXACT` |
| 23 | `apple_app_store` | `b2b_web_saas` | `apple_app_store_apps_removed_annual` | `annual_flow` | `2022–2024` | `E1_DISCLOSED_EXACT` |
| 24 | `apple_app_store` | `b2b_web_saas` | `apple_app_store_42matters_apps_cumulative` | `snapshot` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 25 | `apple_app_store` | `games_drm_storefronts` | `apple_app_store_42matters_games_cumulative` | `snapshot` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 26 | `google_play` | `b2b_web_saas` | `google_play_historical_disclosed_apps_stock` | `annual_stock` | `2009–2018` | `E4_EMPIRICAL_FORENSIC` |
| 27 | `google_play` | `b2b_web_saas` | `google_play_appbrain_active_apps_stock` | `annual_stock` | `2021–2026` | `E4_EMPIRICAL_FORENSIC` |
| 28 | `google_play` | `b2b_web_saas` | `google_play_appbrain_apps_launched_annual` | `annual_flow` | `2022–2026` | `E4_EMPIRICAL_FORENSIC` |
| 29 | `google_play` | `b2b_web_saas` | `google_play_appbrain_apps_unpublished_annual` | `annual_flow` | `2022–2026` | `E4_EMPIRICAL_FORENSIC` |
| 30 | `google_play` | `b2b_web_saas` | `google_play_42matters_apps_cumulative` | `snapshot` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 31 | `google_play` | `games_drm_storefronts` | `google_play_42matters_games_cumulative` | `snapshot` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 32 | `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_extensions_stock` | `annual_stock` | `2024–2026` | `E4_EMPIRICAL_FORENSIC` |
| 33 | `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_themes_stock` | `annual_stock` | `2024–2026` | `E4_EMPIRICAL_FORENSIC` |
| 34 | `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_under_100_users_share_pct` | `snapshot` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 35 | `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_unrated_share_pct` | `snapshot` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_10'`, `databasesQueried: ['software-heritage', 'wayback-archive', 'github-search', 'github-blog', 'npm-replicate', 'pypi-wayback', 'crates-io', 'ecosystems-api', 'debian-org', 'wikipedia-mediawiki-api', 'apple-legal', 'appbrain', '42matters', 'chrome-stats', 'openalex']`, exact `n_identified`/`n_screened`/`n_included`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `softwareCensusEcosystemsAdapter` as Adapter **#72** in `ADAPTER_REGISTRY`.
- Add provider pacing limits: `'software-census-ecosystems-sources': { minIntervalMs: 250, maxConcurrent: 2 }`, `'wayback-archive': { minIntervalMs: 1200, maxConcurrent: 1 }`, `'ecosystems-api': { minIntervalMs: 150, maxConcurrent: 3 }`, `'apple-legal': { minIntervalMs: 500, maxConcurrent: 2 }`, `'appbrain': { minIntervalMs: 500, maxConcurrent: 1 }`, `'42matters': { minIntervalMs: 500, maxConcurrent: 1 }`, `'chrome-stats': { minIntervalMs: 500, maxConcurrent: 1 }`, `'debian-org': { minIntervalMs: 300, maxConcurrent: 2 }`, `'github-blog': { minIntervalMs: 500, maxConcurrent: 1 }`.

#### [NEW] `packages/pipeline/test/software-census-ecosystems.test.ts`
- Deterministic tests covering every parser (`modulecounts` CSV year-end extraction, SWH JSON counters, npm `_all_docs`, PyPI HTML, crates.io summary, `ecosyste.ms` registry metadata, Wikipedia Debian releases, Wikipedia Linux kernel releases, pure-TS `node:zlib` PDF stream inflation + footnote superscript stripping for Apple `2022–2024`, Wikipedia Apple/Google Play skipping uncited `2020`, AppBrain embedded JSON `apps`/`launchedMonthly`/`unpublishedMonthly`, `42matters`, `chrome-stats`, OpenAlex `expectedDoi` lock & `>= '1900-01-01'`), `0` bare-root URLs (`pathname !== '/'`), `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and `0`-diff / `0`-conflict offline replay.

---

### Component 2 — SQLite View `#77` Upgrade, Validator Pass `4bt` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Upgrade **View `#77 v_software_supply_series`** in place (preserving `77` SQL views / `78` JSON exports including `summary.json`):
  - Extend `series_kind`: `'cumulative_or_distribution_snapshot'` (`%_cumulative`, `%_median_%`, `%_share_pct`), `'annual_stock'` (`%_stock`), `'annual_flow'` (otherwise).
  - Add `supply_layer`: `'package_or_code_volume'` (`github`, `npm`, `pypi`, `cargo`, `rubygems`, `debian_oss`, or `swh_%`/`linux_kernel_%`), `'commercial_app_or_game_storefront'` (`steam`, `apple_app_store`, `google_play`, `chrome_web_store`), `'encyclopedic_archival_or_curated_census'` (otherwise).
  - Extend `truncation_risk_class`: preserve existing `P10.01` rules, plus `'platform_purge_regime'` (`apple_app_store` `>= 2017` or `google_play` `>= 2023`) and `'registry_spam_or_takedown_wedge'` (`registry_source IN ('npm','pypi','cargo','github') AND year_int >= 2023`).
  - Compute within-series `yoy_pct_change` via `LAG(value) OVER (PARTITION BY registry_source, segment, metric_name ORDER BY period ASC)` strictly when `series_kind IN ('annual_flow', 'annual_stock') AND prev_year_int = year_int - 1 AND prev_value > 0` (`NULL` on snapshots).

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bt`** after Pass `4bs` (gated cleanly on `src-p1002-*` / `step_id === 'P10.02'` so minimal synthetic test fixtures stay green) enforcing **`6` mechanical guards**:
  1. **Ecosystem Coverage**: `>= 260` `src-p1002-*` `software_supply_series` rows covering all `10` required `registry_source`s (`github`, `npm`, `pypi`, `cargo`, `rubygems`, `debian_oss`, `apple_app_store`, `google_play`, `chrome_web_store`, `other_open_registry`), `3` segments (`oss_local_first`, `b2b_web_saas`, `games_drm_storefronts`), all `3/3` `era_class`es, and `1991..2026` span.
  2. **Era Boundary, Bilateral Caveat & Global Uniqueness**: `annual_flow`/`annual_stock` rows require `pre_ai` (`<= 2022`) or `ai_era` (`>= 2023`); snapshots require `spanning`; every row requires `sampling_frame_notes >= 40` chars and `left_truncation_caveat >= 40` chars; zero duplicate `(registry_source, segment, metric_name, period)` tuples across the **entire** `software_supply_series` table (`P10.01` + `P10.02`).
  3. **Non-Investment-Advice & Prose Hygiene**: Reject investment-advice phrases and bash-`$` corruption across `src-p1002-*` rows, dossier, and Finding `#102`.
  4. **`src-p1002-*` Provenance & 100% Linkage**: `>= 49` `src-p1002-*` sources; zero duplicate `canonical_url` across `sources`; zero bare-root URLs (`parsedUrl.pathname === '/'` strictly rejected even when query string is non-empty!); lowercase 64-hex non-repeated non-synthetic SHA-256; Wave-2-safe `storage_mode`; `100%` of `src-p1002-*` IDs referenced in `software_supply_series` or `P10.02` Finding `#102` (`0` unreferenced).
  5. **Dossier Lock**: `content/software/oss-packages-and-app-stores-supply-census.md` exists, `>= 3,000` bytes, clean encoding/hygiene/portability.
  6. **Paper XII Finding `#102` Lock**: `step_id === 'P10.02'` present in `synthesis_findings` citing strictly `src-p1002-*` `source_ids` with non-empty `counter_evidence_and_limits` and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(78)` unchanged.
- Update `v_software_supply_series` assertions: `>= 1000` total rows, `12` distinct `registry_source`s, `3` distinct `series_kind`s, `3` distinct `supply_layer`s, and `yoy_pct_change === null` on all snapshots.
- Add **Pass `4bt` negative unit tests** verifying hard-fail rejection of: (a) missing required `registry_source` / `< 260` rows, (b) `era_class` mismatch (`2025` stock tagged `pre_ai`), (c) short caveat & global duplicate key colliding with `P10.01`, (d) bare-root URL (`https://pypi.org/?foo=1` with `pathname === '/'`) & unreferenced `src-p1002-*` source, (e) non-investment-advice violation, and (f) non-`src-p1002-*` bleed inside Finding `#102`.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `software-census-ecosystems-sources` (`ring: "2C"`, `tier: A4`, `auth_mode: none`, `license_spdx: "Public-API-Metadata"`, `canonical_targets: ["software_supply_series", "sources"]`), preserving all YAML comments (`74 → 75`).

#### [MODIFY] `data/software/supply-series.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync software-census-ecosystems && bun run merge <run-id> --apply` (expected: `supply_series: 742 → ~1,080+`, `sources: 2,958 → 3,007` with `dup_urls = 4` exact, `prisma_logs: 180 → 181`).

#### [NEW] `content/software/oss-packages-and-app-stores-supply-census.md`
- SQLite-anchored Ring 2C dossier quantifying the **Bifurcated Supply Regime (`1991–2026`)**:
  1. Complete `35`-metric sampling table separated mechanically by `supply_layer` (`package_or_code_volume` vs. `commercial_app_or_game_storefront`).
  2. Ungated OSS & package explosion (`GitHub` `2008: 20k → 2026: 95.7M`, `Cargo` `+101.1% YoY` `215k → 432k`, `PyPI` `597k → 719k → 957k`, `npm` `3.74M → 4.79M`, `SWH` `469M` origins / `32.2B` files) vs. human-curated Debian (`256 → 69,830`) and mature-language RubyGems control (`184k → 217k`).
  3. Gatekept mobile/web storefront purge regimes (Apple `2022–2024` Transparency `25%–28%` rejection rate & `186k → 83k` removals; Google Play `AppBrain` `2024` `1.32M` purge trough `1.72M` followed by `2026` `941k` launches `+77.3% YoY`; Chrome Web Store `2.41×` surge `138k → 333k` with `80% <100 users` & `58% unrated`).
  4. Accounting wedges (`npm` `1.50M` / `+31.2%` unpublished/spam wedge; `42matters` vs. official Apple/AppBrain `+64%`/`+27%`) & steelmanned counter-evidence (template/bot/spam inflation, polyrepo fragmentation, Manifest V3 & Play policy purges, absence of `2022` SWH capture & Apple `2025` PDF).
  5. Strict non-investment-advice disclaimer and handoff to `P10.04`, `P10.08`, `P10.09`, and `P11.03`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#102`**: `find-oss-package-explosion-vs-gatekept-app-store-purge-bifurcation-2026` (`step_id: 'P10.02'`, `finding_kind: 'empirical_law'`, `rings: ['2C', '2D', '1B']`, `paper_ids: ['paper_10', 'paper_11', 'paper_2', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-marginal-code-collapse-saas-oversupply-loop', 'mech-digital-ownership-erosion-sovereign-software-backlash']`, `linked_blocker_ids: ['blk/static-data-exhaustion']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-e-bubble-reset-digestion']`, citing strictly `src-p1002-*`).
- Update `ATTRIBUTION.md` with Software Heritage, Wayback Machine CDX/snapshots (`modulecounts`, npm, PyPI, Cargo, Chrome-Stats), `ecosyste.ms` (`CC-BY-SA-4.0`), Debian Project / Wikipedia (`CC-BY-SA-4.0`), Apple App Store Transparency Reports, AppBrain, `42matters`, Chrome-Stats, and GitHub Octoverse.
- Record `P10.02` quirks (Adapter `#72`, `modulecounts` TLS error, non-bare-root URLs, SWH `2022` gap, Octoverse `2025` slug, pure-TS Apple PDF parser + `2025` `404`, `AppBrain` JSON, `supply_layer` View `#77`, Pass `4bt`) in `AGENTS.md` §6.
- Mark **`P10.02`** as `[x]` with date (`2026-12-30`) and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT supply_layer, registry_source, segment, metric_name, series_kind, COUNT(*) AS n, MIN(period) AS min_p, MAX(period) AS max_p FROM v_software_supply_series WHERE source_id LIKE 'src-p1002-%' GROUP BY supply_layer, registry_source, segment, metric_name, series_kind ORDER BY supply_layer, registry_source, metric_name;"`
   - `bun run query "SELECT era_class, series_kind, supply_layer, COUNT(*) AS n FROM v_software_supply_series GROUP BY era_class, series_kind, supply_layer ORDER BY supply_layer, series_kind, era_class;"`
   - `bun run query "SELECT registry_source, segment, metric_name, period, COUNT(*) AS cnt FROM software_supply_series GROUP BY registry_source, segment, metric_name, period HAVING cnt > 1;"` *(expect `0` rows)*
   - `bun run query "SELECT COUNT(*) AS p1002_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt FROM sources WHERE source_id LIKE 'src-p1002-%';"` *(expect `49, 49, 49`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT period, registry_source, metric_name, value, yoy_pct_change FROM v_software_supply_series WHERE period IN ('2022','2023','2024','2025','2026') AND metric_name IN ('github_public_repos_created_annual','npm_active_packages_stock','pypi_active_projects_stock','cargo_active_crates_stock','rubygems_active_gems_stock','apple_app_store_transparency_active_apps_stock','google_play_appbrain_active_apps_stock','google_play_appbrain_apps_launched_annual','google_play_appbrain_apps_unpublished_annual','chrome_web_store_extensions_stock') ORDER BY metric_name, period;"`
   - `bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `102`, `181`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Triangulate `replicate.npmjs.com` (`4.79M`) against `ecosyste.ms` (`6.29M`) to quantify the `1.50M` (`+31.2%`) unpublished/spam wedge rather than reading raw package totals as clean utility supply.
   - Triangulate `42matters` (`iOS: 3.22M`, `Android: 2.85M`) against Apple official Transparency (`1.96M`) and `AppBrain` (`2.24M`) to expose `+64%`/`+27%` crawler methodology drift.
   - Test the steelmanned counter-hypothesis against "AI-era explosion = genuine product expansion" via the RubyGems mature-language control (`184k → 217k`), Debian human-maintainer ceiling (`69,830`), Apple `25%–28%` rejection gate, Google Play `1.32M` `2024` purge, and Chrome Web Store `80% <100 users` / `58% unrated` tail.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/pipeline/test/software-census-ecosystems.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync software-census-ecosystems --offline --dry-run && bun run sync software-census-preweb --offline --dry-run && bun run sync software-heritage --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run && bun run sync phase8-cards --offline --dry-run && bun run sync phase9-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all `10` adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bt`, `build:db` w/ `77` SQL / `78` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P10.02): ingest OSS, package registry, and app store supply series (1991-2026)" --branch auto/phases-4-8 --mode implement --unit phase_10_step_02 --step P10.02 --json`
