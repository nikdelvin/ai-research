# Open-Source, Package Registry & Mobile/Web App Store Annual Supply Census (`1991–2026`)

> **Ring 2C — Paper X (`P10.02`) · Epistemic Status**: `E1`/`E4`/`E5` Multi-Ecosystem Supply Census · **Academic Economic Research Only** — zero raw source archives, zero package tarballs/APKs/IPAs, zero copyrighted payloads, and **never investment advice** (nor trading or financial guidance).

---

## 1. Scope & Mechanical `supply_layer` Separation

`P10.02` expands `data/software/supply-series.jsonl` (`742 → 1,004` canonical append-only rows) by ingesting **262 rows across 35 disjoint metrics**, **10 ecosystem registry sources**, **3 segments**, and **3 `era_class` bands (`1991–2026`)** via zero-auth Adapter `#72` (`software-census-ecosystems`), backed by **49 unique, non-bare-root (`pathname !== '/'`), SHA-256-verified `src-p1002-*` primary sources** (step-time `metadata_only` across `3,007` canonical sources; post-Wave 2 `phase10-cards.ts`: **`49/49` `structured_digest_only` local digests under `content/sources/digests/p1002-*.md`**, `10/10` OpenAlex = `1,324` cites, within **`3,583/3,583 = 100.0%` global local `.md` coverage**; `0` URL collisions preserving `dup_urls = 4` exact).

To mechanically enforce the `P10.02` separation gate — **never conflating micro-package/code volume with commercial product launches** — SQLite **View `#77 v_software_supply_series`** (step-time `P10.02`: `77` SQL views / `78` JSON exports unchanged; live: `80` / `81`) is upgraded in place with:
1. **3-State `series_kind`**: `'annual_flow'`, `'annual_stock'` (`%_stock`), and `'cumulative_or_distribution_snapshot'` (`%_cumulative`, `%_median_%`, `%_share_pct`). Within-series `yoy_pct_change` computes strictly on `'annual_flow'` and `'annual_stock'` (`prev_year_int = year_int - 1 AND prev_value > 0`) and returns `NULL` on snapshots.
2. **3-State `supply_layer`**: `'package_or_code_volume'` (`github`, `npm`, `pypi`, `cargo`, `rubygems`, `debian_oss`, `swh_*`, `linux_kernel_*`), `'commercial_app_or_game_storefront'` (`steam`, `apple_app_store`, `google_play`, `chrome_web_store`), and `'encyclopedic_archival_or_curated_census'` (`wikidata`, `internet_archive`, `chm_*`, `ieee_*`).
3. **Extended `truncation_risk_class`**: adds `'platform_purge_regime'` (`apple_app_store >= 2017` or `google_play >= 2023`) and `'registry_spam_or_takedown_wedge'` (`npm`/`pypi`/`cargo`/`github >= 2023`) without altering `P10.01` tags.

All `49` `src-p1002-*` sources are isolated from `P2.01` (`software-heritage`) and `P10.01` (`software-census-preweb`), using dedicated cache buckets (`swh-ecosystems`, `github-search-ecosystems`) and explicit `source_kind: 'policy_doc'` for Apple's official legal Transparency Report PDFs. **Zero cross-methodology splicing** is permitted: `ecosyste.ms` cumulative snapshots, `42matters` third-party crawls, and Wikipedia historical press headlines stay strictly under disjoint `metric_name`s.

---

## 2. Live SQLite Census Inventory (`supply_layer` Separated, `n = 262` `P10.02` Rows)

### 2A. `package_or_code_volume` Layer (`18` Metrics, `205` Rows)

| Registry | Segment | Metric Name | Kind | Rows | Span | `2022` | `2025` | `2026` |
| :--- | :--- | :--- | :--- | ---: | :---: | ---: | ---: | ---: |
| `other_open_registry` | `oss_local_first` | `swh_archived_origins_stock` | `annual_stock` | 8 | `2018–2026`* | *(gap)* | 407,770,529 | 469,350,266 |
| `other_open_registry` | `oss_local_first` | `swh_archived_unique_source_files_stock` | `annual_stock` | 8 | `2018–2026`* | *(gap)* | 26,422,009,703 | 32,244,505,708 |
| `other_open_registry` | `oss_local_first` | `linux_kernel_mainline_releases_annual` | `annual_flow` | 31 | `1991–2026` | 6 | 5 | 4 |
| `github` | `oss_local_first` | `github_public_repos_created_annual` | `annual_flow` | 19 | `2008–2026` | 33,291,381 | 57,552,954 | 96,943,074 |
| `npm` | `oss_local_first` | `npm_active_packages_stock` | `annual_stock` | 16 | `2011–2026` | 2,229,074 | 3,743,799 | 4,793,766 |
| `npm` | `oss_local_first` | `npm_net_new_packages_annual` | `annual_flow` | 15 | `2012–2026` | 396,198 | 340,865 | 1,049,967 |
| `npm` | `oss_local_first` | `npm_ecosystems_total_packages_cumulative` | `snapshot` | 1 | `2026` | — | — | 6,291,517 |
| `pypi` | `oss_local_first` | `pypi_active_projects_stock` | `annual_stock` | 17 | `2010–2026` | 425,139 | 719,255 | 956,933 |
| `pypi` | `oss_local_first` | `pypi_net_new_projects_annual` | `annual_flow` | 16 | `2011–2026` | 76,993 | 122,265 | 237,678 |
| `pypi` | `oss_local_first` | `pypi_active_releases_stock` | `annual_stock` | 3 | `2024–2026` | — | 7,841,679 | 10,378,195 |
| `pypi` | `oss_local_first` | `pypi_ecosystems_total_packages_cumulative` | `snapshot` | 1 | `2026` | — | — | 1,019,336 |
| `cargo` | `oss_local_first` | `cargo_active_crates_stock` | `annual_stock` | 13 | `2014–2026` | 100,623 | 214,639 | 431,564 |
| `cargo` | `oss_local_first` | `cargo_net_new_crates_annual` | `annual_flow` | 12 | `2015–2026` | 26,940 | 49,068 | 216,925 |
| `cargo` | `oss_local_first` | `cargo_ecosystems_total_crates_cumulative` | `snapshot` | 1 | `2026` | — | — | 415,871 |
| `rubygems` | `oss_local_first` | `rubygems_active_gems_stock` | `annual_stock` | 15 | `2010–2024` | 174,592 | — | — |
| `rubygems` | `oss_local_first` | `rubygems_ecosystems_total_gems_cumulative` | `snapshot` | 1 | `2026` | — | — | 216,592 |
| `debian_oss` | `oss_local_first` | `debian_stable_binary_packages_stock` | `annual_stock` | 18 | `1995–2025` | — | 69,830 | — |
| `debian_oss` | `oss_local_first` | `debian_stable_source_packages_stock` | `annual_stock` | 10 | `2000–2025` | — | 30,000 | — |

*\*Software Heritage Wayback CDX has zero captures in `2022` (left honestly absent, never interpolated). `2025` and `2026` GitHub Search annual queries returned `incomplete_results: true` and were summed exactly across four mutually exclusive quarters `Q1..Q4`.*

### 2B. `commercial_app_or_game_storefront` Layer (`17` Metrics, `57` Rows)

| Registry | Segment | Metric Name | Kind | Rows | Span | `2022` | `2024` | `2025` | `2026` |
| :--- | :--- | :--- | :--- | ---: | :---: | ---: | ---: | ---: | ---: |
| `apple_app_store` | `b2b_web_saas` | `apple_app_store_historical_disclosed_apps_stock` | `annual_stock` | 10 | `2008–2017` | — | — | — | — |
| `apple_app_store` | `b2b_web_saas` | `apple_app_store_transparency_active_apps_stock` | `annual_stock` | 3 | `2022–2024` | 1,783,232 | 1,961,596 | *(404)* | — |
| `apple_app_store` | `b2b_web_saas` | `apple_app_store_submissions_reviewed_annual` | `annual_flow` | 3 | `2022–2024` | 6,101,913 | 7,771,599 | *(404)* | — |
| `apple_app_store` | `b2b_web_saas` | `apple_app_store_submissions_rejected_annual` | `annual_flow` | 3 | `2022–2024` | 1,679,694 | 1,931,400 | *(404)* | — |
| `apple_app_store` | `b2b_web_saas` | `apple_app_store_apps_removed_annual` | `annual_flow` | 3 | `2022–2024` | 186,195 | 82,509 | *(404)* | — |
| `apple_app_store` | `b2b_web_saas` | `apple_app_store_42matters_apps_cumulative` | `snapshot` | 1 | `2026` | — | — | — | 3,220,987 |
| `apple_app_store` | `games_drm_storefronts` | `apple_app_store_42matters_games_cumulative` | `snapshot` | 1 | `2026` | — | — | — | 352,580 |
| `google_play` | `b2b_web_saas` | `google_play_historical_disclosed_apps_stock` | `annual_stock` | 7 | `2009–2018` | — | — | — | — |
| `google_play` | `b2b_web_saas` | `google_play_appbrain_active_apps_stock` | `annual_stock` | 6 | `2021–2026` | 2,867,511 | 1,719,475 | 1,781,432 | 2,238,498 |
| `google_play` | `b2b_web_saas` | `google_play_appbrain_apps_launched_annual` | `annual_flow` | 5 | `2022–2026` | 793,564 | 468,781 | 531,054 | 941,313 |
| `google_play` | `b2b_web_saas` | `google_play_appbrain_apps_unpublished_annual` | `annual_flow` | 5 | `2022–2026` | 708,742 | 1,318,654 | 467,752 | 484,796 |
| `google_play` | `b2b_web_saas` | `google_play_42matters_apps_cumulative` | `snapshot` | 1 | `2026` | — | — | — | 2,849,905 |
| `google_play` | `games_drm_storefronts` | `google_play_42matters_games_cumulative` | `snapshot` | 1 | `2026` | — | — | — | 403,289 |
| `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_extensions_stock` | `annual_stock` | 3 | `2024–2026` | — | 138,186 | 145,540 | 333,263 |
| `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_themes_stock` | `annual_stock` | 3 | `2024–2026` | — | 33,128 | 39,362 | 70,673 |
| `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_under_100_users_share_pct` | `snapshot` | 1 | `2026` | — | — | — | `80%` |
| `chrome_web_store` | `b2b_web_saas` | `chrome_web_store_unrated_share_pct` | `snapshot` | 1 | `2026` | — | — | — | `58%` |

---

## 3. The Bifurcated Supply Regime (`1991–2026`): Ungated Explosion vs. Gatekept Purges

1. **Ungated Code & Package Explosion (`package_or_code_volume`)**:
   - **GitHub** surviving public repository creations surged **`2.91×`** from `2022` (`33,291,381`) to `2026` (`96,943,074`, **`+68.44% YoY`** vs. `57,552,954` in `2025`), anchored contextually by GitHub Octoverse `2024` and `2025` reports.
   - **Software Heritage** grew **`5.75×`** in archived origins (`81.66M → 469.35M`) and **`7.78×`** in deduplicated source-file blobs (`4.14B → 32.24B`) between `2018` and `2026` (`2022` honestly absent in CDX).
   - **Cargo (crates.io)** more than doubled in a single year (**`+101.07% YoY`**, `214,639 → 431,564`, `+216,925` net-new crates; **`4.29×`** vs. `2022`'s `100,623`).
   - **PyPI** climbed **`2.25×`** vs. `2022` (`425,139 → 956,933`, **`+33.05% YoY`**; `+237,678` net-new projects; `10,378,195` active version releases as of `2026-12-02`).
   - **npm** reached **`4,793,766`** live active packages (**`2.15×`** vs. `2022`'s `2,229,074`, **`+28.05% YoY`**, `+1,049,967` net-new in `2026`).
   - **Human-Curated & Mature Controls**: **Debian OSS** stable binary packages scaled smoothly from `256` (`1995`) to `69,830` (`2025` *Trixie*, cross-verified against official `debian.org/News/2025/20250809`: 14,100+ new, 8,840+ removed, 44,326 updated); **RubyGems** grew just **`+2.39% YoY`** (`179,331 → 183,623`, `2023–2024`, `+5.17%` over `2022–2024`); **Linux kernel** mainline releases stayed pinned to Linus Torvalds's governance cadence (`4–6` releases/yr across `2005–2026`).

2. **Gatekept Storefront Purge Regimes vs. Extension Oversupply (`commercial_app_or_game_storefront`)**:
   - **Apple App Store (Official Transparency PDFs, `E1`)**: Active apps crept steadily upward (`1,783,232 → 1,870,119 → 1,961,596`, `2022–2024`) only because Apple's review gate rejected **`24.85%–27.53%`** of submissions (`1,679,694` of `6,101,913` in `2022`; `1,763,812` of `6,892,500` in `2023`; `1,931,400` of `7,771,599` in `2024`) while removing `186,195 → 116,117 → 82,509` live apps annually. The `2025` Transparency PDF returned `HTTP 404` on `2026-12-30` and is recorded honestly as absent.
   - **Google Play (`AppBrain`, `E4`)**: Policy enforcement triggered a **`-40.04%`** stock purge from `2022` (`2,867,511`) to the `2024` trough (`1,719,475`), driven by **`1,318,654`** unpublishes/removals in `2024` alone (vs. `468,781` launches). Once the purge stabilized, gross launches rebounded **`+77.25% YoY`** in `2026` (`531,054 → 941,313`), lifting active stock back to **`2,238,498`** (`484,796` removed).
   - **Chrome Web Store (`chrome-stats`, `E4`/`E5`)**: With far lighter gating than iOS, extensions jumped **`2.41×`** (`138,186 → 145,540 → 333,263`, `2024–2026`, **`+128.98% YoY`** in `2026`) and themes rose **`2.13×`** (`33,128 → 70,673`) — **yet `80%` of listings have fewer than `100` users and `58%` have zero ratings**.

---

## 4. Cross-Frame Accounting Wedges & Upstream Substitutions

| Frame Pair | Primary Baseline | Comparison Crawler / Archive | Exact Divergence Wedge | Root Cause (Not Real Supply Change) |
| :--- | :--- | :--- | :--- | :--- |
| **npm** | `replicate.npmjs.com` (`4,793,766`) | `ecosyste.ms` (`6,291,517`) | **`+1,497,751` (`+31.24%`)** | Unpublished, spam, and removed package documents retained in crawler index (Pinckney et al. 2023). |
| **PyPI** | Wayback `pypi.org` (`956,933`, `2026-12-02`) | `ecosyste.ms` (`1,019,336`) | **`+62,403` (`+6.52%`)** | Deleted/removed packages plus `~28`-day Dec 2026 drift between captures. |
| **Cargo** | Live `crates.io` (`431,564`) | `ecosyste.ms` (`415,871`) | **`-15,693` (`-3.64%`)** | Crawler sync lag unable to keep pace with Rust's `+101.07% YoY` `2026` surge (Schueller et al. 2022). |
| **Debian 13 (`Trixie`)** | Wikipedia source (`≈30,000`) | `ecosyste.ms debian-13` (`38,027`) | **`+8,027` (`+26.8%`)** | Rough rounded source-package text vs. automated registry package index (`69,830` binary confirmed verbatim in official `debian.org/News/2025/20250809`). |
| **Apple App Store** | Official `2024` PDF (`1,961,596`) | `42matters` `2026` (`3,220,987`, `352,580` games = `10.9%`) | **`+64.20%`** | Multi-region third-party crawler aggregation & unpurged listings vs. Apple's audited active storefront denominator. |
| **Google Play** | `AppBrain` `2026` (`2,238,498`) | `42matters` `2026` (`2,849,905`, `403,289` games = `14.2%`) | **`+27.31%`** | Crawler retention/delisting lag vs. AppBrain daily active listing tracking (excludes third-party Chinese stores; Wang et al. 2019). |

**Non-Bypass Legal & Technical Substitutions**: Replaced TLS-broken `www.modulecounts.com` (`ERR_TLS_CERT_ALTNAME_INVALID`) and timed-out `modulecounts.com` with Wayback `20241218135359id_` CSV; replaced bare-root `replicate.npmjs.com/` and `pypi.org/` URLs with non-root `_all_docs?limit=1` and Wayback `id_/` captures; decoded Apple `2022–2024` FlateDecode PDFs in pure TypeScript via `node:zlib` `inflateSync` (stripping superscript digits `reviewed1`, `App Store4`); parsed SWH's `2020–2025` Wayback DRF HTML API pages via embedded `<code class=json>` extraction; used live Octoverse `2025` slug after `/octoverse-2025/` returned `404`; and fixed Debian's `1.0` (`Never released`) `rowspan="8"` decrement bug before ingestion so `1998` maps cleanly to `1,500` binary packages and `source` begins at `2000` (`2,600`).

---

## 5. Scholarly Grounding, Steelmanned Counter-Evidence & Downstream Handoff

All `10` live-verified, DOI-locked OpenAlex CC0 primary works (`src-p1002-oa-*`, **`1,324` cumulative citations**) anchor interpretation: **Di Cosmo (2020, `62` cites)** on Software Heritage Merkle-DAG archiving; **Decan et al. (2018a, `450` cites; 2018b, `408` cites)** on cross-ecosystem dependency evolution and npm vulnerabilities; **Pinckney et al. (2023, `13` cites)** on npm unpublished/spam tracking; **Bommarito & Katz (2019, `60` cites)** on PyPI growth; **Schueller et al. (2022, `37` cites)** on Rust crates.io evolution; **Claes et al. (2015, `55` cites)** on Debian compatibility ceilings; **Wang et al. (2019, `86` cites)** on Chinese third-party Android markets omitted by Google Play; **Roma & Ragaglia (2016, `119` cites)** on mobile app monetization skew; and **Hsu et al. (2024, `34` cites)** on Chrome Web Store security/abandonment tails.

### Steelmanned Counter-Evidence Against Naive "AI Boom = Product Expansion" Claims
1. **Spam, Token-Farming & Template Inflation**: `npm`'s `+1.50M` (`+31.24%`) unpublished/spam wedge and `GitHub`'s `96.94M` public repos include `tea.xyz` token-farming spam, automated forks, homework, and AI-scaffolded micro-packages — raw counts heavily overstate durable software creation.
2. **Polyrepo & Workspace Fragmentation**: Rust's `+101.07% YoY` `2026` crates doubling mixes organic systems adoption with workspace-split sub-crates and namespace reservations on an append-only registry that disallows routine deletion.
3. **Policy Regime Volatility**: Google Play's `2024` `-40.04%` contraction reflects platform policy enforcement (target API, 20-tester gate, malware sweeps), **not** developer abandonment; conversely, Apple's `24.85%–27.53%` rejection rate caps storefront supply artificially.
4. **Long-Tail Demand Dilution**: Mirroring `P10.01`'s Steam skew (`$642` median lifetime revenue; `54.86% <$1k`), Chrome Web Store's **`2.41×`** extension boom yields **`80% <100 users`** and **`58% unrated`**.
5. **Documented Measurement Gaps**: Zero Wayback CDX capture exists for SWH `2022`; Apple's `2025` Transparency Report PDF returned `404`; `modulecounts.csv` ended `2024-12-18` (leaving RubyGems active stock capped at `2024`); and `PyPI`'s `2026` Wayback capture ends `2026-12-02`.

**Completed Ring 2C Links & Phase 11 Handoff**: See [Ring 2C Master Index](./README.md) and [Entity Catalog](./product-cohort-and-ownership-events-catalog.md). `P10.04` ([web-saas-mobile-ai-cohort.md](./web-saas-mobile-ai-cohort.md)), `P10.08` ([release-cycle-compression-1969-2026.md](./release-cycle-compression-1969-2026.md)), `P10.09` ([software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md)), and `P10.10` ([historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md)) are complete (both Ring 2C→2D mechanisms upgraded strictly to `partially_observed` in Wave 3). `P11.03` remains reserved for Phase 11 to couple OSS/extension oversupply against audited public SaaS retention/CAC compression.
