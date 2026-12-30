# Implementation Plan — `P10.01` (Ingest Pre-Web, Desktop & Video Game Annual Software Release Census (`1948–2026+`))

## Goal Description
Build and execute zero-auth Adapter **#71** (`packages/pipeline/src/adapters/software-census-preweb.ts`) to populate `data/software/supply-series.jsonl` (`append_only`) across all four required open metadata census families — **Wikidata SPARQL** (`Q7397`, `Q9135`, `Q9143`, `Q166142`, `Q341`, `Q7889`, `P1733`), **Internet Archive exact Solr** (`mediatype:software` & `collection:softwarelibrary`, `1948–2026`), **Steam** (Gamalytic public API `2003–2026` annual releases + `2026` tail-distribution snapshots, Valve official Store Search cumulative counts, and Valve Steamworks Year-in-Review `2024`/`2025` disclosures), and **CHM / IEEE Milestones** (`software-languages`, `graphics-games`, `networking-the-web`, plus Wikipedia MediaWiki API `List_of_IEEE_Milestones` computing/software filter) — anchored to **`26` unique non-colliding `src-p1001-*` `PrimarySource`s** (`7` Wikidata + `2` IA + `5` Steam + `4` CHM/IEEE + `8` OpenAlex CC0 software-history papers; `0` URL collisions preserving `dup_urls = 4` exact), **`~610–640` rows across `19` distinct metrics**, and `1` `PrismaScreeningLog` (`paper_id: "paper_10"`, `179 → 180`). Align `DataProviderSchema.ring` additively with `RingCodeSchema` (`+'2C'`, `'2D'`, `'M'`) while preserving `DATASET_MANIFEST.length === 67` and `.strict()` `SoftwareSupplySeriesSchema`, append unified SQLite **View `#77 v_software_supply_series`** (`76 → 77` SQL views / `77 → 78` JSON exports), enforce bilateral-truncation, zero-pooling, provenance, and non-investment-advice invariants via Validator **Pass `4bs`**, author the SQLite-anchored Ring 2C dossier `content/software/preweb-desktop-and-games-supply-census.md`, and append **Paper XII Finding `#101`**.

**`ROADMAP.md` Completion Gate**: Pull open metadata counts (`Wikidata` `Q7397`/`Q7889`, `Internet Archive` software collections, `CHM`/`IEEE` milestones, and `Steam` annual releases) with explicit sampling-frame and left-truncation caveats preventing naive cross-era conflation.

---

## Locked Decisions From `grill.md`
- **`P10.01-Q1` (Additive `DataProviderSchema.ring` Alignment & 67-Table Manifest)**: Keep `DATASET_MANIFEST.length === 67` and `SoftwareSupplySeriesSchema` (`.strict()`) untouched; additively extend ONLY `DataProviderSchema.ring` in `packages/schema/src/core.ts:61` to `['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M']`, add positive/negative unit tests in `packages/schema/test/schema.test.ts`, and leave `software_product_cohort`, `saas_market_panel`, `post_ai_archetypes`, `milestones`, and `cross_ring_mechanisms` untouched until their designated Phase 10–11 steps.
- **`P10.01-Q2` (Zero-Auth Adapter #71 `software-census-preweb.ts`)**: Build zero-auth Adapter `#71` (`id: 'software-census-preweb'`, `providerId: 'software-census-preweb-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`) caching raw payloads under `.cache/raw/software-census-preweb/<YYYY-MM-DD>/` with real lowercase 64-hex SHA-256 and `storage_mode: 'metadata_only'`, emitting **`26` unique non-colliding `src-p1001-*` `PrimarySource`s** (`7` Wikidata + `2` IA + `5` Steam + `4` CHM/IEEE + `8` OpenAlex; `0` URL collisions preserving `dup_urls = 4` exact), **`~610–640` append-only `SoftwareSupplySeries` rows** across `19` distinct metrics, and `1` `PrismaScreeningLog` (`paper_id: 'paper_10'`, `179 → 180`), avoiding WAF-403/202 hosts (`steamdb.info`, `ethw.org`, `ieee.org`) legally and verifying `0`-diff offline replay in `packages/pipeline/test/software-census-preweb.test.ts`.
- **`P10.01-Q3` (Deterministic Era Boundaries, Bilateral Truncation & Zero Cross-Registry Pooling)**: Assign `era_class` deterministically (`<= 2022` annual flows → `'pre_ai'`, `2023–2026` annual flows → `'ai_era'`, cumulative/distribution snapshots → `'spanning'`) with strictly disjoint `metric_name`s and `unit`s; enforce substantive `>= 40`-char `sampling_frame_notes` and `left_truncation_caveat` documenting both left and right/DRM-opacity/cataloging-lag distortions; never pool counts across registries or eras.
- **`P10.01-Q4` (Unified SQLite View `#77 v_software_supply_series` & Certified Phase 2–9 Isolation)**: Append SQLite **View `#77 v_software_supply_series`** (`76 → 77` SQL views / `77 → 78` JSON exports including `summary.json`; `pipeline.test.ts:144` `77 → 78`) with within-series `LAG()` YoY strictly on `annual_flow` rows; isolate ALL `P10.01` `software_supply_series` rows and **Paper XII Finding `#101`** strictly to `src-p1001-*` `source_ids` for exact `0`-diff replay across all `70` certified Phase 2–9 adapters.
- **`P10.01-Q5` (Validator Pass `4bs`, Dossier & Paper XII Finding `#101`)**: Append Validator **Pass `4bs`** (`6` mechanical guards incl. `>= 450` rows and `>= 26` `src-p1001-*` sources + negative tests in `packages/cli/test/pipeline.test.ts`); author `content/software/preweb-desktop-and-games-supply-census.md` (`>= 2,500` bytes); append **Paper XII Finding `#101`** (`find-multi-frame-software-census-bilateral-truncation-and-steam-ai-surge-2026`, `step_id: 'P10.01'`, `finding_kind: 'methodological_artifact'`, `src-p1001-*` isolated); update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P10.01` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Metadata & Statistics Only**: Query only open bibliographic/count metadata and public storefront aggregates — zero software binaries, ROMs, or copyrighted payloads.
  - **SPDX Snapshot Allowlist**: Use `storage_mode: "metadata_only"` (`local_path: null`) for all `26` `src-p1001-*` sources in `P10.01` (Phase 10 Wave 2 `phase10-cards.ts` generates isolated digests).
  - **WAF / Anti-Bot Non-Bypass**: `steamdb.info` (Cloudflare `HTTP 403`), `ethw.org` (Cloudflare `HTTP 403`), and `ieee.org/about/history-center/milestones.html` (Akamai `HTTP 202` empty) are NEVER bypassed. Substitute open non-WAF primary/public APIs (`api.gamalytic.com`, `store.steampowered.com`, `computerhistory.org`, Wikipedia MediaWiki API `CC-BY-SA-4.0`).
  - **Append-Only Temporal Immutability (`staging.ts`)**: `software_supply_series` (`append_only`), `prisma_logs` (`append_only`), `synthesis_findings` (`append_only`); `sources` and `providers` (`upsert`).
  - **Anti-Survivorship, Bilateral Truncation & Non-Investment-Advice**: Document both left-truncation and right-truncation/DRM-opacity distortions explicitly on every row; frame Steam revenue distributions strictly as academic economic research — never financial or investment advice.
- **Verified `2026-12-30` Upstream Quirks**:
  1. **`DataProviderSchema.ring` Gap (`packages/schema/src/core.ts:61`)**: Currently omits `'2C'`, `'2D'`, and `'M'`; extended additively in `P10.01` to match `RingCodeSchema` (`packages/schema/src/synthesis.ts:4`).
  2. **Wikidata SPARQL UA, Timeout & `Q21198342` Trap**: Placeholder `example.org` User-Agents return `HTTP 403` from Wikimedia — send `User-Agent: ai-research-academic-meta-analysis/0.10 (https://github.com/nikdelvin/ai-research; academic-research)`. Multi-class `VALUES + UNION + GROUP BY ?item` queries time out (`>20s`) — run `7` individual single-class SPARQL queries sequentially (`minIntervalMs: 1200, maxConcurrent: 1, timeoutMs: 45_000`). **`Q21198342` is `manga series`, NOT software suite — strictly banned.**
  3. **Wikidata `P1733` (`Steam App ID`) Fast Query & Overlap**: `COUNT(DISTINCT ?item)` returns in `5.7s` (`24` yrs `2003–2026`, sum `115,492` vs. nested `MIN(YEAR)` timing out at `>20s`). Multi-year port/EA dates cause `~4.3%` overlap across years (`115,492` vs. `110,709` distinct), explicitly documented. In `2026`, `P1733` collapses to `5,488` while Gamalytic tracks `34,858` (**`~84.3%–85.4%` cataloging right-truncation lag**).
  4. **Internet Archive Beta ES Bucket Cap vs. Exact Solr `rows=0`**: `archive.org/services/search/beta/page_production/` caps `aggregations=year` at `10` buckets with `doc_count_error_upper_bound > 0`; `archive.org/advancedsearch.php?q=...&rows=0&output=json` yields exact Solr `numFound` in `~28ms` (`0` approximation error). Total `mediatype:software = 1,540,204`; `collection:softwarelibrary` (`1948–2026`) `= 97,687`. Avoid `https://archive.org/about/` (already owned by Phase 3 `src-internet-archive-solr-stats-2026`).
  5. **Steam WAF Replacement & Tail Skew**: `api.gamalytic.com/steam-games/stats` (`HTTP 200`, `1,529B`) returns `145,233` games, `timeDistribution` (`2003: 1` → `2022: 11,427` → `2024: 17,241` → `2025: 20,075` → `2026: 34,858`, summing `145,224` across `2003–2026`), median (`50%`) lifetime revenue `$642`, `<$1k` share `79,671 / 145,233 = 54.86%`, and `<100` copies share `44,336 / 145,233 = 30.53%` *(note: live API omits `10` pre-2003/undated items from `timeDistribution` vs. `globalStats.gamesInDatabase`; record exact API values)*. Valve official `store.steampowered.com/search/results/?query=&start=0&count=1&category1={998,994}&infinite=1` returns `total_count` (`200,848` games, `3,157` software apps) while `ajaxgetpartnereventspageable/?clan_accountid=4145017` exposes `2024` & `2025` Steamworks Year-in-Review posts.
  6. **CHM & IEEE Curatorial Right-Truncation**: CHM static HTML timelines use `<a href="/timeline/(\d{4})/#([a-f0-9]+)">\s*<h2 class="title">...</h2>` (`software-languages` `60` in `1948–2014`, `graphics-games` `48` in `1951–2013`, `networking-the-web` `55` in `1948–2009`). Wikipedia MediaWiki API `List_of_IEEE_Milestones` (`CC-BY-SA-4.0`) contains `268` dated bullets (`153` in `1948–2026`); apply a strict computing/software/networking inclusion regex (excluding pure power-grid, radar, CT-scanner, lunar-ranging, and cable false positives) and document IEEE's statutory `25-year` maturity cutoff.
  7. **OpenAlex CC0 Traps & Date Floor**: Enforce `rawDate >= '1900-01-01'` and `expectedDoi` locking; avoid caught wrong-paper/editor-note/404 DOIs (`10.1109/mahc.2008.45`, `10.7551/mitpress/3132.001.0001`, `10.1093/icc/dtr049`, `10.1109/MAHC.2002.1047879`, `10.1109/MS.2018.2875948`, `10.1145/3204490`).
  8. **Certified Phase 2–9 Isolation**: `phase4-cards.ts:445` already skips `/^P(?:[5-9]|1[0-3])\./`; `ring1b-cards.ts` indexes `synthesis_findings.source_ids` globally, so isolating all `P10.01` citations strictly to `src-p1001-*` guarantees `0`-diff replays across all `70` certified adapters and keeps `dup_urls = 4` exact.
- **YAML / Canonical Preservation**: Preserve comments in `data/registries/providers.yaml`; zero edits to `data/software/{product-cohort.jsonl,saas-market-panel.jsonl,post-ai-archetypes.yaml}`, `data/synthesis/mechanisms.yaml`, `data/observations/milestones.jsonl`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Schema Alignment, Adapter `#71` & Pipeline Registrations (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/core.ts` & `packages/schema/test/schema.test.ts`
- Extend `DataProviderSchema.ring` (`core.ts:61`) additively from `['1A', '1B', '2', '2B', '3', '3B', '3C', '3D', '4', 'X']` to `['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M']`.
- In `schema.test.ts`, add positive assertions for `DataProviderSchema` accepting `ring: '2C' | '2D' | 'M'`, positive/negative assertions for `SoftwareSupplySeriesSchema` (`.strict()`, invalid `period`, negative `value`, `<10`-char caveats), and confirm `DATASET_MANIFEST.length === 67`.

#### [NEW] `packages/pipeline/src/adapters/software-census-preweb.ts`
- Adapter metadata: `id: 'software-census-preweb'`, `providerId: 'software-census-preweb-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`.
- Raw cache layout under `.cache/raw/software-census-preweb/<YYYY-MM-DD>/`: `wd-*.json`, `ia-total-*.json`, `ia-mediatype-software-YYYY.json`, `ia-softwarelibrary-YYYY.json`, `gamalytic-steam-stats.json`, `steam-search-games.json`, `steam-search-software.json`, `steamworks-yir-2024.json`, `steamworks-yir-2025.json`, `chm-*.html`, `wp-ieee-milestones.json`, `oa-W*.json`.
- Export pure testable helpers: `SOFTWARE_CENSUS_PREWEB_SOURCES` (`26` specs), `classifyEra`, `parseWikidataYearCounts`, `parseInternetArchiveNumFound`, `parseGamalyticSteamStats`, `parseValveStoreSearchCount`, `parseChmTimelineMilestones`, `parseWikipediaIeeeComputingMilestones`, `parseOpenAlexSoftwareWork`, `buildSoftwareCensusPrewebAdapter`, `softwareCensusPrewebAdapter`.
- **Complete `26` Unique `src-p1001-*` `PrimarySource` Records** (`0` collisions with `2,932` canonical `sources.jsonl` rows; all `storage_mode: 'metadata_only'`):

| # | `source_id` | Family | `source_kind` | `license_spdx` | Exact Endpoint / Canonical URL |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `src-p1001-wd-q7397-software` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique Q7397 SPARQL query URL)* |
| 2 | `src-p1001-wd-q9135-os` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique Q9135 query)* |
| 3 | `src-p1001-wd-q9143-lang` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique Q9143 query)* |
| 4 | `src-p1001-wd-q166142-app` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique Q166142 query)* |
| 5 | `src-p1001-wd-q341-free-sw` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique Q341 query)* |
| 6 | `src-p1001-wd-q7889-video-game` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique Q7889 query)* |
| 7 | `src-p1001-wd-p1733-steam-appid` | Wikidata | `dataset` | `CC0-1.0` | `https://query.wikidata.org/sparql?format=json&query=...` *(unique P1733 query)* |
| 8 | `src-p1001-ia-mediatype-software` | IA Solr | `dataset` | `LicenseRef-Internet-Archive-Metadata` | `https://archive.org/advancedsearch.php?q=mediatype%3Asoftware&rows=0&output=json` |
| 9 | `src-p1001-ia-softwarelibrary` | IA Solr | `dataset` | `LicenseRef-Internet-Archive-Metadata` | `https://archive.org/advancedsearch.php?q=collection%3Asoftwarelibrary+AND+year%3A%5B1948+TO+2026%5D&rows=0&output=json` |
| 10 | `src-p1001-gamalytic-steam-stats` | Steam | `dataset` | `LicenseRef-Gamalytic-Public-API` | `https://api.gamalytic.com/steam-games/stats` |
| 11 | `src-p1001-steam-store-search-games` | Steam | `dataset` | `LicenseRef-Valve-Steam-Store` | `https://store.steampowered.com/search/results/?query=&start=0&count=1&category1=998&infinite=1` |
| 12 | `src-p1001-steam-store-search-software` | Steam | `dataset` | `LicenseRef-Valve-Steam-Store` | `https://store.steampowered.com/search/results/?query=&start=0&count=1&category1=994&infinite=1` |
| 13 | `src-p1001-steamworks-yir-2024` | Steam | `lab_blog` | `LicenseRef-Valve-Steamworks` | `https://store.steampowered.com/news/group/4145017/view/751641001553035271` |
| 14 | `src-p1001-steamworks-yir-2025` | Steam | `lab_blog` | `LicenseRef-Valve-Steamworks` | `https://store.steampowered.com/news/group/4145017/view/528746884222682052` |
| 15 | `src-p1001-chm-software-languages` | CHM | `dataset` | `LicenseRef-CHM-Timeline` | `https://www.computerhistory.org/timeline/software-languages/` |
| 16 | `src-p1001-chm-graphics-games` | CHM | `dataset` | `LicenseRef-CHM-Timeline` | `https://www.computerhistory.org/timeline/graphics-games/` |
| 17 | `src-p1001-chm-networking-web` | CHM | `dataset` | `LicenseRef-CHM-Timeline` | `https://www.computerhistory.org/timeline/networking-the-web/` |
| 18 | `src-p1001-wp-ieee-milestones` | IEEE | `dataset` | `CC-BY-SA-4.0` | `https://en.wikipedia.org/w/api.php?action=parse&page=List_of_IEEE_Milestones&prop=wikitext&format=json` |
| 19 | `src-p1001-oa-mahoney-2008` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W1984165546` (`10.1109/mahc.2008.55`, *What Makes the History of Software Hard*) |
| 20 | `src-p1001-oa-visicalc-2007` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W4234894079` (`10.1109/mahc.2007.4338439`, *The Creation and the Demise of VisiCalc*) |
| 21 | `src-p1001-oa-mowery-1996` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W4388148345` (`10.1093/oso/9780195094107.003.0002`, *U.S. Software Industry*) |
| 22 | `src-p1001-oa-buxmann-2012` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2484718575` (`10.1007/978-3-642-31510-7`, *The Software Industry*) |
| 23 | `src-p1001-oa-ceruzzi-2021` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W3199076051` (`10.7551/mitpress/11436.001.0001`, *A New History of Modern Computing*) |
| 24 | `src-p1001-oa-rietveld-schilling-2020` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W3094470929` (`10.1177/0149206320969791`, *Platform Competition*) |
| 25 | `src-p1001-oa-meyerson-spn-2017` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2613987520` (`10.1045/may2017-meyerson`, *Software Preservation Network*) |
| 26 | `src-p1001-oa-backus-1978` | OpenAlex | `paper` | `CC0-1.0` | `https://api.openalex.org/works/W2172307690` (`10.1145/359576.359579`, *Can Programming Be Liberated...*) |

*(Note: OpenAlex `8` works, Steamworks YIR `2` posts, and non-series sources are all cited directly inside `P10.01` Finding `#101` `source_ids` so `100%` (`26/26`) of `src-p1001-*` sources are linked with `0` unreferenced IDs!)*

- **Complete `19` `SoftwareSupplySeries` Metric Series** (`~610–640` rows, zero duplicate `(registry_source, segment, metric_name, period)`):

| # | `registry_source` | `segment` | `metric_name` | `unit` | `period` Span | `evidence_tier` |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | `wikidata` | `desktop_creative_os_devtools` | `wikidata_q7397_software_releases` | `wikidata_items` | `1959–2026` | `E4_EMPIRICAL_FORENSIC` |
| 2 | `wikidata` | `desktop_creative_os_devtools` | `wikidata_q9135_operating_system_releases` | `wikidata_items` | `1956–2026` | `E4_EMPIRICAL_FORENSIC` |
| 3 | `wikidata` | `desktop_creative_os_devtools` | `wikidata_q9143_programming_language_releases` | `wikidata_items` | `1948–2026` | `E4_EMPIRICAL_FORENSIC` |
| 4 | `wikidata` | `desktop_creative_os_devtools` | `wikidata_q166142_application_software_releases` | `wikidata_items` | `1952–2026` | `E4_EMPIRICAL_FORENSIC` |
| 5 | `wikidata` | `oss_local_first` | `wikidata_q341_free_software_releases` | `wikidata_items` | `1971–2026` | `E4_EMPIRICAL_FORENSIC` |
| 6 | `wikidata` | `games_drm_storefronts` | `wikidata_q7889_video_game_releases` | `wikidata_items` | `1948–2026` | `E4_EMPIRICAL_FORENSIC` |
| 7 | `wikidata` | `games_drm_storefronts` | `wikidata_p1733_steam_linked_items` | `wikidata_items` | `2003–2026` | `E4_EMPIRICAL_FORENSIC` |
| 8 | `internet_archive` | `desktop_creative_os_devtools` | `ia_mediatype_software_items_by_year` | `archive_items` | `1948–2026` | `E4_EMPIRICAL_FORENSIC` |
| 9 | `internet_archive` | `desktop_creative_os_devtools` | `ia_softwarelibrary_items_by_year` | `archive_items` | `1948–2026` | `E4_EMPIRICAL_FORENSIC` |
| 10 | `steam` | `games_drm_storefronts` | `steam_gamalytic_games_released_annual` | `steam_apps` | `2003–2026` | `E4_EMPIRICAL_FORENSIC` |
| 11 | `steam` | `games_drm_storefronts` | `steam_gamalytic_median_lifetime_revenue_usd` | `usd` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 12 | `steam` | `games_drm_storefronts` | `steam_gamalytic_games_under_1k_usd_share_pct` | `pct` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 13 | `steam` | `games_drm_storefronts` | `steam_gamalytic_games_under_100_copies_share_pct` | `pct` | `2026` (`spanning`) | `E5_STRUCTURAL_ESTIMATE` |
| 14 | `steam` | `games_drm_storefronts` | `steam_store_listed_games_cumulative` | `steam_store_listings` | `2026` (`spanning`) | `E1_DISCLOSED_EXACT` |
| 15 | `steam` | `desktop_creative_os_devtools` | `steam_store_listed_software_cumulative` | `steam_store_listings` | `2026` (`spanning`) | `E1_DISCLOSED_EXACT` |
| 16 | `other_open_registry` | `desktop_creative_os_devtools` | `chm_software_languages_milestones` | `curated_milestones` | `1948–2014` | `E4_EMPIRICAL_FORENSIC` |
| 17 | `other_open_registry` | `games_drm_storefronts` | `chm_graphics_games_milestones` | `curated_milestones` | `1951–2013` | `E4_EMPIRICAL_FORENSIC` |
| 18 | `other_open_registry` | `b2b_web_saas` | `chm_networking_web_milestones` | `curated_milestones` | `1948–2009` | `E4_EMPIRICAL_FORENSIC` |
| 19 | `other_open_registry` | `desktop_creative_os_devtools` | `ieee_computing_software_milestones` | `curated_milestones` | `1948–2000` | `E4_EMPIRICAL_FORENSIC` |

*(Wait: note `b2b_web_saas` is cleanly populated by `chm_networking_web_milestones` [pre-web networking/timesharing/ARPANET/WWW foundation milestones feeding Ring 2C's SaaS lineage] with explicit sampling notes distinguishing network infrastructure milestones from modern B2B SaaS launches, so all `4/4` segments are represented without falsifying modern SaaS counts — `P10.02` & `P10.04` add commercial/web app & SaaS series!)*

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_10'`, `databasesQueried: ['wikidata-sparql', 'internet-archive-solr', 'gamalytic-steam', 'valve-steam', 'chm-timeline', 'wikipedia-mediawiki-api', 'openalex']`, `n_identified`, `n_screened`, `n_included` matching exact emitted rows + `26` sources).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `softwareCensusPrewebAdapter` as Adapter **#71** in `ADAPTER_REGISTRY` (update comment to cover `P10.01`).
- Add provider limits: `'software-census-preweb-sources': { minIntervalMs: 120, maxConcurrent: 4 }`, `'wikidata-sparql': { minIntervalMs: 1200, maxConcurrent: 1 }`, `'internet-archive-solr': { minIntervalMs: 120, maxConcurrent: 4 }`, `'gamalytic-steam': { minIntervalMs: 500, maxConcurrent: 2 }`, `'valve-steam': { minIntervalMs: 500, maxConcurrent: 2 }`, `'chm-timeline': { minIntervalMs: 300, maxConcurrent: 2 }`.

#### [NEW] `packages/pipeline/test/software-census-preweb.test.ts`
- Deterministic tests covering: (1) Wikidata SPARQL JSON parser & `Q21198342` ban, (2) IA Solr `numFound` parser, (3) Gamalytic `timeDistribution` + revenue/copies tail share calculations, (4) Valve Store Search & Steamworks YIR parsers, (5) CHM HTML timeline parser, (6) Wikipedia IEEE computing/software regex rejecting electrical-grid/medical/space false positives (e.g., `Shannon Scheme`, `Gapless Metal Oxide Surge Arrester`, `Computerized Tomography`, `Apollo 11 Lunar Laser Ranging`), (7) OpenAlex `expectedDoi` lock & `>= '1900-01-01'` floor, (8) `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and (9) `0`-diff / `0`-conflict offline replay running `runAdapter` twice.

---

### Component 2 — SQLite View `#77`, Validator Pass `4bs` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#77 v_software_supply_series`** (`76 → 77` SQL views / `77 → 78` JSON exports including `summary.json`):
  - Join `software_supply_series s` with `sources src ON src.source_id = s.source_id`.
  - Expose all `12` `software_supply_series` columns plus `src.title AS source_title`, `src.license_spdx`, `src.content_sha256`, `CAST(SUBSTR(s.period, 1, 4) AS INTEGER) AS year_int`, `series_kind` (`'annual_flow'` vs. `'cumulative_or_distribution_snapshot'` when `metric_name LIKE '%_cumulative' OR metric_name LIKE '%_median_%' OR metric_name LIKE '%_share_pct'`), `truncation_risk_class` (`'pre1990_left_truncated'`, `'drm_saas_opacity_band'`, `'curatorial_right_truncated'`, `'ai_era_catalog_divergence'`, `'snapshot_no_flow'`, `'standard_observed'`), and within-series `yoy_pct_change` computed via `LAG(s.value) OVER (PARTITION BY s.registry_source, s.segment, s.metric_name ORDER BY s.period)` strictly when `series_kind = 'annual_flow'` and prior year `= year_int - 1` and prior value `> 0` (`NULL` otherwise).
  - Zero cross-registry or cross-era pooled grand-mean columns.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bs`** after Pass `4br` (gated cleanly on `software_supply_series.length > 0` / `src-p1001-*` / `step_id === 'P10.01'` so minimal synthetic test fixtures stay green) enforcing **`6` mechanical guards**:
  1. **Multi-Frame Coverage**: `>= 450` `src-p1001-*` `software_supply_series` rows covering all `4` required `registry_source`s (`wikidata`, `internet_archive`, `steam`, `other_open_registry`), all `4/4` `SoftwareSegmentSchema` values, all `3/3` `SoftwareEraClassSchema` values, and spanning `1948` through `2026`.
  2. **Era Boundary, Bilateral Caveat & Uniqueness**: On annual flow rows, `year <= 2022` MUST be `pre_ai` and `year >= 2023` MUST be `ai_era`; cumulative/distribution snapshot metrics MUST be `spanning`; every row requires `sampling_frame_notes.trim().length >= 40` and `left_truncation_caveat.trim().length >= 40`; zero duplicate `(registry_source, segment, metric_name, period)` tuples.
  3. **Non-Investment-Advice & Encoding Hygiene**: Reject investment-advice phrases (`buy rating`, `price target`, `strong buy`, `guaranteed return`, `financial advice` outside negation) and bash-`$` corruption across `sampling_frame_notes`, `left_truncation_caveat`, dossier, and Finding `#101`.
  4. **`src-p1001-*` Provenance & 100% Linkage**: `>= 26` `src-p1001-*` sources; zero duplicate `canonical_url` across `sources`; zero bare-root URLs (`pathname === '/'`); lowercase 64-hex non-repeated SHA-256 (zero synthetic JSON-metadata SHA-256); Wave-2-safe `storage_mode` (`metadata_only` or `structured_digest_only`); `100%` of `src-p1001-*` IDs referenced in `software_supply_series` or `P10.01` Finding `#101` (`0` unreferenced).
  5. **Dossier Lock**: `content/software/preweb-desktop-and-games-supply-census.md` exists, `>= 2,500` bytes, zero `U+FFFD`/control chars/bash-`$` corruption/local `file://` URIs.
  6. **Paper XII Finding `#101` Lock**: `step_id === 'P10.01'` present in `synthesis_findings` citing strictly `src-p1001-*` `source_ids` with non-empty `counter_evidence_and_limits` and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(77)` → **`78`** (line `144`).
- Assert `v_software_supply_series.json` exists, contains `>= 450` rows, `4` registries, `4` segments, `3` eras, and `NULL` `yoy_pct_change` on snapshot rows.
- Add **Pass `4bs` negative unit tests** verifying hard-fail rejection of: (a) missing required `registry_source` / `< 450` rows, (b) `era_class` mismatch (`2025` tagged `pre_ai`), (c) short `< 40`-char truncation caveat & duplicate `(registry_source, segment, metric_name, period)`, (d) unreferenced `src-p1001-*` source & synthetic JSON-metadata SHA, (e) non-investment-advice violation, and (f) non-`src-p1001-*` bleed inside Finding `#101`.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `software-census-preweb-sources` (`ring: "2C"`, `tier: A4`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["software_supply_series", "sources"]`), preserving all YAML comments (`73 → 74`).

#### [MODIFY] `data/software/supply-series.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync software-census-preweb && bun run merge <run-id> --apply` (expected: `~610–640` rows in `supply-series.jsonl`, `2,932 → 2,958` sources with `dup_urls = 4` exact, `179 → 180` PRISMA logs). Leave `product-cohort.jsonl`, `saas-market-panel.jsonl`, and `post-ai-archetypes.yaml` untouched (`0` rows).

#### [NEW] `content/software/preweb-desktop-and-games-supply-census.md`
- SQLite-anchored Ring 2C dossier covering:
  1. Multi-frame sampling inventory across all `4` registry families (`19` metrics, `1948–2026`) queried live from `v_software_supply_series`.
  2. Bilateral truncation & opacity matrix: pre-1990 left-truncation (`Wikidata`/`IA`), `2005–2015` DRM/SaaS archival opacity trough (`IA` `2000: 23,118 → 2015: 9,275`), CHM curatorial stop (`2009–2014`), IEEE `25-year` maturity cutoff.
  3. **`2022–2026` AI-Era Divergence Forensics**: Gamalytic Steam releases surging `+3.05×` (`11,427 → 34,858`, `+73.6% YoY` in `2026`) alongside extreme power-law monetization skew (median lifetime revenue `$642`, `54.86% <$1k`, `30.53% <100` copies) vs. Wikidata `P1733` collapsing to `~15%` coverage (`5,488`) and `Q7397` spiking `+109%` (`168 → 351`) on self-registered AI-SaaS entries.
  4. Historiographical triangulation & steelmanned counter-evidence (`Mahoney 2008`, `Grad 2007`, `Mowery 1996`, `Buxmann 2012`, `Ceruzzi 2021`, `Rietveld & Schilling 2020`, `Meyerson 2017`, `Backus 1978`) testing whether `2026` supply spikes reflect lower creation barriers / AI-assisted micro-releases vs. genuine commercial expansion.
  5. Strict non-investment-advice disclaimer and handoff to `P10.02`, `P10.03`, `P10.05`, and `P10.09`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#101`**: `find-multi-frame-software-census-bilateral-truncation-and-steam-ai-surge-2026` (`step_id: 'P10.01'`, `finding_kind: 'methodological_artifact'`, `rings: ['2C', '2D', '1B']`, `paper_ids: ['paper_10', 'paper_11', 'paper_2', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-marginal-code-collapse-saas-oversupply-loop', 'mech-digital-ownership-erosion-sovereign-software-backlash']`, `linked_blocker_ids: ['blk/static-data-exhaustion']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-e-bubble-reset-digestion']`, citing strictly `src-p1001-*`).
- Update `ATTRIBUTION.md` with Wikidata SPARQL (`CC0-1.0`), Internet Archive Solr (`LicenseRef-Internet-Archive-Metadata`), Gamalytic public API, Valve Steam Store / Steamworks, CHM Timeline, and Wikipedia MediaWiki API `List_of_IEEE_Milestones` (`CC-BY-SA-4.0`).
- Record `P10.01` quirks (Adapter `#71`, `DataProviderSchema.ring` extension, Wikimedia UA + `Q21198342` manga trap, `P1733` overlap & `85%` lag, IA ES 10-bucket cap, WAF-403 `steamdb.info`/`ethw.org`/`ieee.org`, View `#77`, Pass `4bs`) in `AGENTS.md` §6.
- Mark **`P10.01`** as `[x]` with date (`2026-12-30`) and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT registry_source, segment, metric_name, COUNT(*) AS n, MIN(period) AS min_p, MAX(period) AS max_p, ROUND(SUM(value), 2) AS sum_val FROM v_software_supply_series GROUP BY registry_source, segment, metric_name ORDER BY registry_source, metric_name;"`
   - `bun run query "SELECT era_class, series_kind, COUNT(*) AS n FROM v_software_supply_series GROUP BY era_class, series_kind;"`
   - `bun run query "SELECT registry_source, segment, metric_name, period, COUNT(*) AS cnt FROM software_supply_series GROUP BY registry_source, segment, metric_name, period HAVING cnt > 1;"` *(expect `0` rows)*
   - `bun run query "SELECT COUNT(*) AS p1001_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt FROM sources WHERE source_id LIKE 'src-p1001-%';"` *(expect `26, 26, 26`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT period, registry_source, metric_name, value, yoy_pct_change FROM v_software_supply_series WHERE period IN ('2022','2023','2024','2025','2026') AND metric_name IN ('steam_gamalytic_games_released_annual','wikidata_p1733_steam_linked_items','wikidata_q7397_software_releases','ia_mediatype_software_items_by_year') ORDER BY metric_name, period;"`
   - `bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `101`, `180`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check Gamalytic `2026` Steam surge (`34,858`) against Valve's `store.steampowered.com` live listing total (`200,848`), `Wikidata P1733` (`5,488` = cataloging lag, NOT market decline), and Valve Steamworks `2024`/`2025` Year-in-Review posts — explicitly testing the steelmanned hypothesis that volume growth reflects zero-revenue asset flips/free experiments/AI-assisted micro-titles (`$642` median lifetime revenue, `54.86% <$1k`, `30.53% <100` copies) rather than commensurate growth in commercial software output.
   - Cross-check `Wikidata Q7397` `2026` spike (`168 → 351`) by inspecting real sampled entries (`AI SaaS` self-entries) to separate real supply from notability/promotional drift.
   - Cross-check Internet Archive `2005–2015` trough against DRM/cloud transition literature (`Meyerson 2017`) rather than misreading it as software output contraction.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/software-census-preweb.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync software-census-preweb --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run && bun run sync phase8-cards --offline --dry-run && bun run sync phase9-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all `8` adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bs`, `build:db` w/ `77` SQL / `78` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P10.01): ingest pre-web, desktop, and video game software release census (1948-2026)" --branch auto/phases-4-8 --mode implement --unit phase_10_step_01 --step P10.01 --json`
