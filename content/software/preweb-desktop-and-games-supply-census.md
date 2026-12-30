# Pre-Web, Desktop & Video Game Annual Software Release Census (`1948–2026`)

> **Ring 2C — Paper X (`P10.01`) · Epistemic Status**: `E1`/`E4`/`E5` Multi-Frame Metadata Census · **Academic Economic Research Only** — zero raw software binaries, zero copyrighted payloads, and **never investment advice** (nor trading or financial guidance).

---

## 1. Scope & Multi-Frame Architecture

`P10.01` establishes the canonical long-horizon software-supply baseline (`data/software/supply-series.jsonl`, **742 append-only rows** across **19 disjoint metrics**, **4 registry families**, **4 segments**, and **3 `era_class` bands**) backed by **26 unique, SHA-256-verified `src-p1001-*` primary sources** (step-time `metadata_only` across `2,958` canonical sources; post-Wave 2 `phase10-cards.ts`: **`26/26` `structured_digest_only` local digests under `content/sources/digests/p1001-*.md`**, `8/8` OpenAlex = `4,530` cites, within **`3,583/3,583 = 100.0%` global local `.md` coverage**; `0` URL collisions preserving `dup_urls = 4` exact). Because **no single registry observes total human software output from 1948 to 2026**, every row carries explicit `sampling_frame_notes` (`>= 40` chars), bilateral `left_truncation_caveat` (`>= 40` chars), and deterministic `era_class` boundaries (`<= 2022` annual flows = `pre_ai`; `2023–2026` annual flows = `ai_era`; cumulative/distribution snapshots = `spanning`). **Cross-registry or cross-era pooling is strictly prohibited** — counts are comparable only *within* a fixed sampling frame, or via explicit cross-frame divergence ratios.

All data are served through unified SQLite **View `#77 v_software_supply_series`** (step-time `P10.01`: `77` SQL views / `78` JSON exports; live: `80` / `81`), which enforces `NULL` `yoy_pct_change` on cumulative/distribution snapshots and computes `LAG()` YoY growth strictly within `(registry_source, segment, metric_name)` partitions.

---

## 2. Live SQLite Census Inventory (`v_software_supply_series`, `n = 742` Rows)

| Registry Family | Segment | Metric Name | Unit | Rows (`n`) | Observed Span | Cumulative Sum / Snapshot | `2022` | `2025` | `2026` |
| :--- | :--- | :--- | :--- | ---: | :---: | ---: | ---: | ---: | ---: |
| `wikidata` | `desktop_creative_os_devtools` | `wikidata_q7397_software_releases` | `wikidata_items` | 64 | `1959–2026` | 2,746 | 49 | 168 | 351 |
| `wikidata` | `desktop_creative_os_devtools` | `wikidata_q9135_operating_system_releases` | `wikidata_items` | 70 | `1956–2026` | 378 | 5 | 3 | 4 |
| `wikidata` | `desktop_creative_os_devtools` | `wikidata_q9143_programming_language_releases` | `wikidata_items` | 78 | `1948–2026` | 806 | 5 | 4 | 4 |
| `wikidata` | `desktop_creative_os_devtools` | `wikidata_q166142_application_software_releases` | `wikidata_items` | 61 | `1952–2026` | 2,005 | 25 | 49 | 107 |
| `wikidata` | `oss_local_first` | `wikidata_q341_free_software_releases` | `wikidata_items` | 51 | `1971–2026` | 2,041 | 32 | 30 | 78 |
| `wikidata` | `games_drm_storefronts` | `wikidata_q7889_video_game_releases` | `wikidata_items` | 71 | `1948–2026` | 143,291 | 11,611 | 12,902 | 5,516 |
| `wikidata` | `games_drm_storefronts` | `wikidata_p1733_steam_linked_items` | `wikidata_items` | 24 | `2003–2026` | 115,492 | 11,793 | 13,089 | 5,488 |
| `internet_archive` | `desktop_creative_os_devtools` | `ia_mediatype_software_items_by_year` | `archive_items` | 79 | `1948–2026` | 628,007 | 24,552 | 26,527 | 36,256 |
| `internet_archive` | `desktop_creative_os_devtools` | `ia_softwarelibrary_items_by_year` | `archive_items` | 79 | `1948–2026` | 97,688 | 1,815 | 1,092 | 925 |
| `steam` | `games_drm_storefronts` | `steam_gamalytic_games_released_annual` | `steam_apps` | 24 | `2003–2026` | 145,224 | 11,427 | 20,075 | 34,858 |
| `steam` | `games_drm_storefronts` | `steam_gamalytic_median_lifetime_revenue_usd` | `usd` | 1 | `2026` (`spanning`) | `$642` | — | — | `$642` |
| `steam` | `games_drm_storefronts` | `steam_gamalytic_games_under_1k_usd_share_pct` | `pct` | 1 | `2026` (`spanning`) | `54.86%` | — | — | `54.86%` |
| `steam` | `games_drm_storefronts` | `steam_gamalytic_games_under_100_copies_share_pct` | `pct` | 1 | `2026` (`spanning`) | `30.53%` | — | — | `30.53%` |
| `steam` | `games_drm_storefronts` | `steam_store_listed_games_cumulative` | `steam_store_listings` | 1 | `2026` (`spanning`) | 200,852 | — | — | 200,852 |
| `steam` | `desktop_creative_os_devtools` | `steam_store_listed_software_cumulative` | `steam_store_listings` | 1 | `2026` (`spanning`) | 3,157 | — | — | 3,157 |
| `other_open_registry` | `b2b_web_saas`* | `chm_networking_web_milestones` | `curated_milestones` | 34 | `1949–2009` | 55 | — | — | — |
| `other_open_registry` | `desktop_creative_os_devtools` | `chm_software_languages_milestones` | `curated_milestones` | 40 | `1948–2014` | 60 | — | — | — |
| `other_open_registry` | `games_drm_storefronts` | `chm_graphics_games_milestones` | `curated_milestones` | 37 | `1951–2013` | 48 | — | — | — |
| `other_open_registry` | `desktop_creative_os_devtools` | `ieee_computing_software_milestones` | `curated_milestones` | 25 | `1948–1996` | 36 | — | — | — |

*\*`chm_networking_web_milestones` is tagged `b2b_web_saas` strictly as pre-web networking, timesharing, ARPANET, and WWW foundational lineage (`1949–2009`), NOT modern B2B SaaS product launches (`P10.02` and `P10.04` populate modern web/SaaS registries).*

### Live Total Anchors & Verified Upstream Substitutions
- **Internet Archive Solr total anchors**: `mediatype:software` = **1,540,217** items overall (`628,007` carry a `year` inside `1948–2026`, so `912,210` items are undated/outside range or multi-year tagged); `collection:softwarelibrary` = **97,687** across `[1948 TO 2026]` vs. **97,688** summing individual year queries (`1`-item live index delta from multi-year metadata or ongoing indexing).
- **WAF / Anti-Bot Legal Substitutions (Zero Bypass)**: `steamdb.info` (Cloudflare `403`), `ethw.org` (Cloudflare `403`), and `ieee.org/about/history-center/milestones.html` (Akamai `202` empty) were replaced cleanly with `api.gamalytic.com`, official Valve `store.steampowered.com` JSON/Partner Events (`2024` & `2025` Year in Review), `computerhistory.org` static HTML timelines, and Wikipedia MediaWiki API `List_of_IEEE_Milestones` (`CC-BY-SA-4.0`, computing/software regex rejecting pure electrical-grid, medical-imaging, and lunar-ranging artifacts).
- **Wikidata Traps Avoided**: `Q21198342` (`manga series`, **not** software suite) is mechanically banned in code and tests. `P1733` uses `COUNT(DISTINCT ?item)` to avoid timeouts and carries `~4.3%` multi-year port/early-access overlap (`115,492` row-sum vs. `~110.7k` distinct items).

---

## 3. Bilateral Truncation & Archival Opacity Matrix

Naive charts plotting any single series from `1948` to `2026` misread institutional measurement artifacts as real technological booms and busts:

| Distortion Regime | Affected Series | Empirical Signature (Live SQLite) | True Mechanism (Not Output Change) |
| :--- | :--- | :--- | :--- |
| **Pre-1990 Left-Truncation** | `wikidata_*`, `ia_*` | `ia_mediatype_software`: `1948 = 5`, `1970 = 13`, `1980 = 873`; `wd_q7397` starts `1959` | Missing public survival of internal mainframe, military, and early microcomputer binaries (Meyerson et al. 2017; Mahoney 2008). |
| **2005–2015 DRM / SaaS Opacity Trough** | `ia_mediatype_software_items_by_year`, `ia_softwarelibrary_items_by_year` | `ia_mediatype_software`: `2000 = 23,118 → 2005 = 14,043 → 2010 = 9,838 → 2015 = 9,275` (`-59.9%`); `ia_softwarelibrary` peaked **`1984 = 4,833`** and fell to **`2010 = 462`** (`-90.4%`) | Transition from physical floppy/CD-ROM media to DRM-tethered storefronts and cloud-hosted SaaS stripped archivists of capturable binaries (Meyerson et al. 2017). |
| **Curatorial Right-Truncation** | `chm_*`, `ieee_computing_software_milestones` | `chm_networking_web` stops **`2009`**; `chm_graphics_games` stops **`2013`**; `chm_software_languages` stops **`2014`**; `ieee_computing_software` stops **`1996`** | Editorial curation freeze plus IEEE's statutory **25-year maturity requirement** before plaque dedication. |
| **AI-Era Cataloging Divergence (`2023–2026`)** | `wikidata_p1733`, `wikidata_q7889`, `wikidata_q7397`, `steam_gamalytic_*` | `wd_p1733`: `17,061 (2024) → 13,089 (2025) → 5,488 (2026)` while `steam_gamalytic`: `17,241 → 20,075 → 34,858` | Wikidata bot/community cataloging lag collapses apparent coverage (`~103%` overlap-adjusted in `2022` → **`15.7%`** in `2026`, an **`84.3%` gap**); simultaneously `wd_q7397` jumps **`+108.9%`** (`168 → 351`) on self-submitted AI-SaaS entries. |

---

## 4. `2022–2026` AI-Era Divergence Forensics & Monetization Skew

Comparing annual flows strictly within their own sampling frames exposes the sharpest structural divergence in the 79-year census:

| Year | `steam_gamalytic_games_released_annual` | `wikidata_p1733_steam_linked_items` | `P1733 / Gamalytic` Ratio | `wikidata_q7397_software_releases` | `ia_mediatype_software_items_by_year` |
| :---: | ---: | ---: | ---: | ---: | ---: |
| `2022` | 11,427 | 11,793 | `103.2%`* | 49 | 24,552 |
| `2023` | 12,953 | 13,185 | `101.8%`* | 45 | 21,919 |
| `2024` | 17,241 | 17,061 | `99.0%` | 105 | 20,252 |
| `2025` | 20,075 | 13,089 | `65.2%` | 168 | 26,527 |
| `2026` | **34,858** (`+73.64% YoY`) | **5,488** (`-58.07% YoY`) | **`15.7%`** | **351** (`+108.93% YoY`) | **36,256** (`+36.68% YoY`) |

*\*Ratios slightly above `100%` in `2022–2023` reflect `P1733` counting items across multiple release/port/early-access years (`~4.3%` overlap) plus minor indexing differences between Gamalytic and Wikidata.*

**Power-Law Monetization Skew (`2026` Gamalytic Snapshot, `145,233` Indexed Games)**:
- Steam game launches rose **`3.05×`** between `2022` (`11,427`) and `2026` (`34,858`), accelerating sharply from `+13.35% YoY` (`2023`) and `+16.44% YoY` (`2025`) to **`+73.64% YoY` (`2026`)**.
- Yet across the `145,233`-game indexed catalog, estimated **median lifetime gross revenue is just `$642`** (`E5_STRUCTURAL_ESTIMATE`), **`54.86%`** (`79,671` games) earn **`<$1,000`**, and **`30.53%`** (`44,336` games) move **`<100` copies**.
- Valve's official Store Search JSON (`E1_DISCLOSED_EXACT`, `2026-12-30`) confirms **`200,852`** cumulative listed games (`category1=998`, exceeding Gamalytic's `145,233` because Valve includes unreleased/coming-soon and regional pages) alongside **`3,157`** cumulative non-game software apps (`category1=994`).
- Steamworks Year-in-Review official disclosures (`2024` & `2025`, `src-p1001-steamworks-yir-2024` and `src-p1001-steamworks-yir-2025`) anchor platform-side curation and discovery scale against third-party Gamalytic tracking.

---

## 5. Historiographical Triangulation & Steelmanned Counter-Evidence

All eight live-verified, DOI-locked OpenAlex CC0 primary works (`src-p1001-oa-*`) ground the interpretation of this census:
- **Mahoney (2008, `86` cites)** (*What Makes the History of Software Hard*): warns that software exists simultaneously as mathematical artifact, industrial product, and social practice — no single archival count equals "software output."
- **Grad (2007, `38` cites)** (*The Creation and the Demise of VisiCalc*) & **Mowery (1996, `109` cites)** (*U.S. Software Industry*): document how pre-web packaged software shifted rapidly from mainframe bundling to retail floppy/CD franchises, explaining why historical registries miss unbundled internal tools.
- **Buxmann, Diefenbach & Hess (2012, `63` cites)** & **Ceruzzi (2021, `176` cites)**: establish near-zero marginal reproduction cost and architectural transitions across mainframe, PC, and cloud eras.
- **Rietveld & Schilling (2020, `805` cites)** (*Platform Competition*): explain how two-sided storefront aggregators (like Steam) collapse distribution friction while intensifying winner-take-all concentration.
- **Meyerson et al. (2017, `13` cites)** (*Software Preservation Network*): directly explains the `2005–2015` Internet Archive DRM/SaaS preservation trough as legal/technical obsolescence rather than reduced innovation.
- **Backus (1978, `3,240` cites)**: anchors the programming-paradigm baseline separating conceptual language breakthroughs (`Q9143`) from mass commodity application supply.

### Steelmanned Counter-Evidence Against Naive "AI Explosion" Claims
1. **Low-Barrier Asset-Flip / Free-Title Inflation**: The `3.05×` Steam surge (`2022–2026`) coincides with near-zero listing friction, generative asset pipelines, and right-censored immature revenue tails — volume expansion may largely reflect non-commercial experiments and micro-releases (`$642` median lifetime revenue; `54.86% <$1k`; `30.53% <100` copies) rather than commensurate growth in economically durable software.
2. **Wikidata `Q7397` Promotional Drift**: The `+108.9%` jump (`168 → 351`) in `2026` Wikidata software items reflects self-registered AI-SaaS listings and editorial influx, **not** a doubling of historically significant desktop tools.
3. **Internet Archive Deposit Noise**: `ia_mediatype_software` rebounding to `36,256` in `2026` mixes ROM dumps, patches, mirrors, magazines, and automated preservation snapshots — it cannot be treated as unique commercial product launches.
4. **Right-Censoring of `2026` Tail Metrics**: Boxleiter-style review multipliers carry wide variance below `100` units sold and systematically depress apparent lifetime revenue of recently shipped `2025–2026` titles.

---

## 6. Cross-Step Links & Post-Wave 1–4 & R1–R2 Status (Ring 2C / Phase 10)

- **Master Index & Entity Catalog**: [Ring 2C Master Index](./README.md) · [Product Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md)
- **`P10.02` (Complete)**: [oss-packages-and-app-stores-supply-census.md](./oss-packages-and-app-stores-supply-census.md) adds `1991–2026` OSS, package registry (`npm`/`PyPI`/`Cargo`/`Debian`), and mobile/web app store series (`+262 → 1,004` rows) strictly separated via `supply_layer`.
- **`P10.03`–`P10.05` (Complete)**: [Desktop](./preweb-desktop-software-cohort.md) (`96`), [Web/SaaS/AI](./web-saas-mobile-ai-cohort.md) (`120`), and [Games/DRM/OSS](./games-drm-and-local-first-cohort.md) (`80`) form the balanced `296`-product `software_product_cohort` defeating survivorship bias.
- **`P10.09`–`P10.10` (Complete)**: [Survival Modeling](./software-survival-and-ownership-regimes.md) and [Historical Longevity Laws](./historical-laws-of-software-longevity.md) fit Kaplan-Meier/Cox hazards and unify `L1–L6` across the `1948–2026` multi-frame corpus; both Ring 2C→2D mechanisms were promoted strictly to `partially_observed` in Wave 3.
