# Phase 10 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `15` across `3` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase 10 execution is recorded here with all options considered, the auto-selected `(Recommended)` choice, and its scientific rationale. Reply on the Phase 10 Gmail thread with `OVERRIDE <STEP_ID>: <instruction>` or `REDO <STEP_ID>` to revise any choice.

## `P10.01` (5 decisions)

### P10.01-Q1: Additive DataProviderSchema.ring alignment ('2C'/'2D'/'M') while preserving 67-table manifest
- **Recorded**: `2026-12-30T07:53:00Z` · **Reversibility**: `moderate`
- **Question**: DATASET_MANIFEST (67 tables, software_supply_series append_only), SoftwareSupplySeriesSchema (.strict()), PrismaScreeningLogSchema.paper_id ('paper_10'), and RingCodeSchema ('2C') are already locked, except DataProviderSchema.ring (packages/schema/src/core.ts:61) omits '2C', '2D', and 'M'. How should P10.01 resolve this schema mismatch?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 67 and SoftwareSupplySeriesSchema (.strict()) untouched; additively extend ONLY DataProviderSchema.ring in packages/schema/src/core.ts:61 to ['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M'], add unit tests in packages/schema/test/schema.test.ts, and leave other Ring 2C/2D tables untouched until their designated steps. **[CHOSEN]**
  - Register software-census-preweb-sources under legacy ring '2' in providers.yaml, creating a mismatch with SyncAdapter.ring '2C' and DATASET_MANIFEST.
  - Add new tables to DATASET_MANIFEST splitting Wikidata, Internet Archive, Steam, and CHM/IEEE into separate files.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 67 and SoftwareSupplySeriesSchema (.strict()) untouched; additively extend ONLY DataProviderSchema.ring in packages/schema/src/core.ts:61 to ['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M'], add unit tests in packages/schema/test/schema.test.ts, and leave other Ring 2C/2D tables untouched until their designated steps.
- **Rationale**: Aligning DataProviderSchema.ring 1:1 with RingCodeSchema resolves a latent gap affecting Phases 10, 11, and Ring M in one minimal additive edit without altering existing providers.yaml rows, the locked 67-table manifest, or .strict() SoftwareSupplySeriesSchema.
- **Affected Files**: `packages/schema/src/core.ts`, `packages/schema/test/schema.test.ts`, `data/registries/providers.yaml`

### P10.01-Q2: Four-family zero-auth architecture for Adapter #71 (software-census-preweb.ts)
- **Recorded**: `2026-12-30T07:53:00Z` · **Reversibility**: `easy`
- **Question**: Wikimedia SPARQL blocks placeholder UAs and times out on multi-class UNION queries (with Q21198342 being manga series), steamdb.info/ethw.org/ieee.org are WAF-blocked, and IA beta ES caps aggregations at 10 buckets. How should Adapter #71 ingest all four required census families cleanly?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #71 (software-census-preweb.ts, ring '2C', paperId 'paper_10') over 7 sequential Wikidata SPARQL queries (Wikimedia-policy UA), 160 exact IA Solr rows=0 calls, Gamalytic public API plus Valve Steam Store/Steamworks disclosures, CHM static timelines plus Wikipedia MediaWiki API List_of_IEEE_Milestones (CC-BY-SA-4.0, computing/software filter), and 8 live-verified OpenAlex CC0 software-history papers = 26 unique non-colliding src-p1001-* metadata_only sources (dup_urls = 4), ~610-640 rows across 19 metrics, 1 PRISMA paper_10 log, and 0-diff offline replay. **[CHOSEN]**
  - Attempt automated bypasses against Cloudflare-403 steamdb.info/ethw.org or rely solely on Wikidata Q7397/Q7889 without Gamalytic/Valve Steam triangulation or Internet Archive Solr counts.
  - Hand-enter summary decade totals into supply-series.jsonl without a reproducible zero-auth pipeline adapter or offline replay test.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #71 (software-census-preweb.ts, ring '2C', paperId 'paper_10') over 7 sequential Wikidata SPARQL queries (Wikimedia-policy UA), 160 exact IA Solr rows=0 calls, Gamalytic public API plus Valve Steam Store/Steamworks disclosures, CHM static timelines plus Wikipedia MediaWiki API List_of_IEEE_Milestones (CC-BY-SA-4.0, computing/software filter), and 8 live-verified OpenAlex CC0 software-history papers = 26 unique non-colliding src-p1001-* metadata_only sources (dup_urls = 4), ~610-640 rows across 19 metrics, 1 PRISMA paper_10 log, and 0-diff offline replay.
- **Rationale**: Every selected endpoint returned HTTP 200 on 2026-12-30 with open, non-WAF zero-auth access. Sequential single-class SPARQL avoids timeouts and bans Q21198342; exact Solr rows=0 avoids the beta ES 10-bucket error; Gamalytic plus Valve endpoints replace Cloudflare-403 steamdb.info legally; and CHM plus Wikipedia IEEE Milestones replace WAF-blocked ethw.org/ieee.org.
- **Affected Files**: `packages/pipeline/src/adapters/software-census-preweb.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-census-preweb.test.ts`, `data/software/supply-series.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.01-Q3: Deterministic era boundaries, bilateral truncation caveats, and zero cross-registry pooling
- **Recorded**: `2026-12-30T07:53:00Z` · **Reversibility**: `easy`
- **Question**: Live probes revealed pre-1990 left-truncation, a 2005-2015 IA DRM/SaaS archival opacity trough, CHM/IEEE curatorial right-truncation, and severe 2025-2026 cataloging divergence. How should P10.01 encode era_class, caveats, and flow-vs-stock separation?
- **Options Considered**:
  - (Recommended) Assign era_class deterministically (annual flows <= 2022 'pre_ai', 2023-2026 'ai_era', cumulative/distribution snapshots 'spanning') with disjoint metric_names and units; require >= 40-char sampling_frame_notes and left_truncation_caveat documenting both left and right/DRM-opacity/lag distortions; enforce zero cross-registry or cross-era grand-mean pooling. **[CHOSEN]**
  - Pool annual counts across wikidata, internet_archive, steam, and CHM/IEEE into a single headline total software releases per year index.
  - Omit right-truncation and DRM archival opacity caveats because the schema field is named left_truncation_caveat.
- **Chosen Option**: (Recommended) Assign era_class deterministically (annual flows <= 2022 'pre_ai', 2023-2026 'ai_era', cumulative/distribution snapshots 'spanning') with disjoint metric_names and units; require >= 40-char sampling_frame_notes and left_truncation_caveat documenting both left and right/DRM-opacity/lag distortions; enforce zero cross-registry or cross-era grand-mean pooling.
- **Rationale**: Cross-registry summing conflates encyclopedia notability, uploaded archival binaries, storefront listings, and curated historical plaques. Disjoint flow/snapshot metrics, deterministic era boundaries, and bilateral caveats satisfy ROADMAP.md P10.01's gate and AGENTS.md Section 4 epistemic rigor.
- **Affected Files**: `packages/pipeline/src/adapters/software-census-preweb.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/validator.ts`, `content/software/preweb-desktop-and-games-supply-census.md`

### P10.01-Q4: Unified SQLite View #77 (v_software_supply_series) and Phases 2-9 zero-diff isolation
- **Recorded**: `2026-12-30T07:53:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.01 expose a single forward-compatible SQLite view (v_software_supply_series) shared with P10.02/P10.09/Lens 12, and how should it guarantee 0-diff isolation across all 70 certified Phase 2-9 adapters?
- **Options Considered**:
  - (Recommended) Append SQLite View #77 v_software_supply_series (76 -> 77 SQL / 77 -> 78 JSON exports; update pipeline.test.ts:144) joining software_supply_series with sources and computing within-series LAG() YoY strictly on annual_flow rows; isolate all P10.01 rows and Paper XII Finding #101 strictly to src-p1001-* source_ids for exact 0-diff replays across all 70 certified adapters. **[CHOSEN]**
  - Create a P10.01-specific view (v_software_census_preweb) and add a second redundant view in P10.02.
  - Reuse legacy Phase 3 src-internet-archive-solr-stats-2026 inside software_supply_series rows, triggering drift in ring1b-cards digest link counts.
- **Chosen Option**: (Recommended) Append SQLite View #77 v_software_supply_series (76 -> 77 SQL / 77 -> 78 JSON exports; update pipeline.test.ts:144) joining software_supply_series with sources and computing within-series LAG() YoY strictly on annual_flow rows; isolate all P10.01 rows and Paper XII Finding #101 strictly to src-p1001-* source_ids for exact 0-diff replays across all 70 certified adapters.
- **Rationale**: One canonical view over software_supply_series scales directly to P10.02, P10.09, and Lens 12 without duplicating SQL logic. Strict src-p1001-* isolation prevents ring1b-cards drift because ring1b-cards indexes synthesis_findings.source_ids globally, while phase4-cards already excludes P5-P13.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `data/synthesis/findings.jsonl`

### P10.01-Q5: Validator Pass 4bs, SQLite-anchored Ring 2C dossier, and Paper XII Finding #101
- **Recorded**: `2026-12-30T07:53:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.01 immediately ship mechanical Validator Pass 4bs (with negative tests), a SQLite-anchored dossier under content/software/, and Paper XII Finding #101, matching the P8.01/P9.01 standard?
- **Options Considered**:
  - (Recommended) Append Validator Pass 4bs (6 guards incl. >= 450 rows, >= 26 src-p1001-* sources, era boundaries, >= 40-char caveats, non-investment-advice hygiene, zero synthetic SHAs, 100% linkage + negative tests in pipeline.test.ts); author content/software/preweb-desktop-and-games-supply-census.md (>= 2,500B); append Paper XII Finding #101 (methodological_artifact, src-p1001-* isolated); update ATTRIBUTION.md, AGENTS.md §6, and mark P10.01 [x] in ROADMAP.md in Tick 2. **[CHOSEN]**
  - Defer Validator Pass 4bs, dossier, and Paper XII Finding #101 until P10.09, leaving supply-series.jsonl checked only by baseline Zod parsing.
  - Mutate mechanisms.yaml during P10.01 before P10.02-P10.09 complete package registries, balanced cohort, and Kaplan-Meier survival analysis.
- **Chosen Option**: (Recommended) Append Validator Pass 4bs (6 guards incl. >= 450 rows, >= 26 src-p1001-* sources, era boundaries, >= 40-char caveats, non-investment-advice hygiene, zero synthetic SHAs, 100% linkage + negative tests in pipeline.test.ts); author content/software/preweb-desktop-and-games-supply-census.md (>= 2,500B); append Paper XII Finding #101 (methodological_artifact, src-p1001-* isolated); update ATTRIBUTION.md, AGENTS.md §6, and mark P10.01 [x] in ROADMAP.md in Tick 2.
- **Rationale**: Mechanical validation, provenance checks, and primary-anchored findings from step 1 of Phase 10 replicate the certified Phase 2-9 standard while keeping Ring 2C/2D mechanisms at structural_hypothesis until downstream empirical steps finish.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/preweb-desktop-and-games-supply-census.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.02` (5 decisions)

### P10.02-Q1: Schema preservation, SoftwareSegmentSchema mapping, and mechanical supply_layer separation
- **Recorded**: `2026-12-30T08:47:00Z` · **Reversibility**: `easy`
- **Question**: P10.02 must ingest 10 registry families while keeping DATASET_MANIFEST.length === 67 and strictly separating package/code volume from commercial product launches. How should those families map onto SoftwareRegistrySourceSchema and SoftwareSegmentSchema?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 67 and ALL .strict() schemas in packages/schema/src/software.ts untouched. Map SWH and Linux kernel to other_open_registry/oss_local_first; github/npm/pypi/cargo/rubygems/debian_oss to oss_local_first; apple_app_store/google_play/chrome_web_store to b2b_web_saas (with 42matters 2026 mobile-game snapshots in games_drm_storefronts); and add supply_layer ('package_or_code_volume' | 'commercial_app_or_game_storefront' | 'encyclopedic_archival_or_curated_census') in SQLite View #77 v_software_supply_series. **[CHOSEN]**
  - Mutate SoftwareRegistrySourceSchema to add 'software_heritage' and SoftwareSegmentSchema to add 'mobile_app_stores', cascading across SPEC.md, Pass 4bs, and downstream Phase 10-13 code.
  - Place commercial app stores into desktop_creative_os_devtools without a supply_layer discriminator.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 67 and ALL .strict() schemas in packages/schema/src/software.ts untouched. Map SWH and Linux kernel to other_open_registry/oss_local_first; github/npm/pypi/cargo/rubygems/debian_oss to oss_local_first; apple_app_store/google_play/chrome_web_store to b2b_web_saas (with 42matters 2026 mobile-game snapshots in games_drm_storefronts); and add supply_layer ('package_or_code_volume' | 'commercial_app_or_game_storefront' | 'encyclopedic_archival_or_curated_census') in SQLite View #77 v_software_supply_series.
- **Rationale**: Existing .strict() enums accommodate all 10 registry sources and 3 target segments without breaking Pass 4bs or downstream Phase 10-13 schemas, while supply_layer in View #77 mechanically prevents package-registry volume from being conflated with commercial app-store launches.
- **Affected Files**: `packages/pipeline/src/adapters/software-census-ecosystems.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/validator.ts`

### P10.02-Q2: Zero-auth Adapter #72 (software-census-ecosystems.ts), non-bare-root provenance, and pure-TS PDF/Wayback parsing
- **Recorded**: `2026-12-30T08:47:00Z` · **Reversibility**: `easy`
- **Question**: Given modulecounts TLS failure, bare-root npm/PyPI URLs, absent 2022 SWH capture, Octoverse 2025 slug move, Apple 2025 PDF 404 plus footnote superscripts, and no pdftotext binary, how should Adapter #72 ingest all ecosystems cleanly and reproducibly?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #72 (software-census-ecosystems.ts, ring '2C', paperId 'paper_10') emitting 49 unique non-colliding non-bare-root (pathname !== '/') src-p1002-* metadata_only sources (dup_urls = 4), ~320-360 rows across 35 disjoint metrics (1991-2026), and 1 PRISMA paper_10 log, using Wayback modulecounts.csv, non-root npm _all_docs and Wayback PyPI, SWH ?format=json + 7 Wayback captures (2022 honest gap), pure-TS node:zlib inflateSync Apple 2022-2024 PDFs (2025 404 honest), AppBrain JSON, 42matters, chrome-stats, ecosyste.ms, Debian/Linux Wikipedia, GitHub Search + Octoverse actual slugs, and 10 OpenAlex CC0 works, verified with 0-diff offline replay. **[CHOSEN]**
  - Ignore TLS errors on www.modulecounts.com, shell out to pdftotext, or use bare-root URLs https://pypi.org/ and https://replicate.npmjs.com/.
  - Hand-enter annual totals from secondary aggregator blogs without a reproducible adapter, raw SHA cache, or offline-replay test.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #72 (software-census-ecosystems.ts, ring '2C', paperId 'paper_10') emitting 49 unique non-colliding non-bare-root (pathname !== '/') src-p1002-* metadata_only sources (dup_urls = 4), ~320-360 rows across 35 disjoint metrics (1991-2026), and 1 PRISMA paper_10 log, using Wayback modulecounts.csv, non-root npm _all_docs and Wayback PyPI, SWH ?format=json + 7 Wayback captures (2022 honest gap), pure-TS node:zlib inflateSync Apple 2022-2024 PDFs (2025 404 honest), AppBrain JSON, 42matters, chrome-stats, ecosyste.ms, Debian/Linux Wikipedia, GitHub Search + Octoverse actual slugs, and 10 OpenAlex CC0 works, verified with 0-diff offline replay.
- **Rationale**: All 49 selected URLs returned HTTP 200 on 2026-12-30 with zero TLS/WAF bypass, zero bare-root paths, and zero URL collisions against all 2,958 canonical sources; pure-TS node:zlib inflateSync decodes Apple 2022-2024 PDFs deterministically without external binaries.
- **Affected Files**: `packages/pipeline/src/adapters/software-census-ecosystems.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-census-ecosystems.test.ts`, `data/registries/providers.yaml`, `data/software/supply-series.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.02-Q3: Flow/stock/snapshot separation, non-splicing of incompatible crawlers, and View #77 upgrade
- **Recorded**: `2026-12-30T08:47:00Z` · **Reversibility**: `easy`
- **Question**: Given +31.2% npm spam/unpublished wedges and +64%/+27% 42matters vs. official Apple/AppBrain wedges alongside mixed flows, stocks, and snapshots, how should View #77 v_software_supply_series model P10.02 series?
- **Options Considered**:
  - (Recommended) Upgrade existing SQLite View #77 v_software_supply_series in place (preserving 77 SQL / 78 JSON exports) with 3-state series_kind ('annual_flow' | 'annual_stock' | 'cumulative_or_distribution_snapshot'), supply_layer, and 'platform_purge_regime'/'registry_spam_or_takedown_wedge' risk classes; compute within-series yoy_pct_change on flows and stocks (NULL on snapshots); enforce deterministic era_class; keep incompatible methodologies under disjoint metric_names; update pipeline.test.ts to 12 registries and >= 1000 rows. **[CHOSEN]**
  - Create a second redundant SQLite view v_software_ecosystems_series duplicating v_software_supply_series.
  - Splice 42matters directly onto official Apple Transparency and AppBrain series, fabricating a spurious +64% iOS jump.
- **Chosen Option**: (Recommended) Upgrade existing SQLite View #77 v_software_supply_series in place (preserving 77 SQL / 78 JSON exports) with 3-state series_kind ('annual_flow' | 'annual_stock' | 'cumulative_or_distribution_snapshot'), supply_layer, and 'platform_purge_regime'/'registry_spam_or_takedown_wedge' risk classes; compute within-series yoy_pct_change on flows and stocks (NULL on snapshots); enforce deterministic era_class; keep incompatible methodologies under disjoint metric_names; update pipeline.test.ts to 12 registries and >= 1000 rows.
- **Rationale**: Upgrading View #77 in place preserves a single canonical SQL interface across Phases 10, 11, and 13 while distinguishing flows, stocks, and snapshots explicitly and blocking spurious jumps from incompatible crawler methodologies.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`

### P10.02-Q4: Zero-diff isolation across certified Phases 2-9 and P10.01 adapters
- **Recorded**: `2026-12-30T08:47:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.02 reference Software Heritage, GitHub, and package registries without breaking replay determinism across the 71 existing certified adapters?
- **Options Considered**:
  - (Recommended) Isolate ALL P10.02 software_supply_series rows and Paper XII Finding #102 strictly to src-p1002-* source_ids (0 overlap with src-p1001-* or Phase 2 SWH/GitHub IDs), guarantee 0 URL collisions across all 3,007 canonical sources (dup_urls = 4 exact), and leave software-heritage.ts and software-census-preweb.ts untouched for exact 0-diff offline replay across all 71 existing adapters. **[CHOSEN]**
  - Reuse Phase 2's src-software-heritage-counters-2026 and src-github-public-scale-2026 inside software_supply_series and Finding #102, triggering ring1b-cards digest link-count drift.
  - Extend software-heritage.ts directly to emit software_supply_series rows, breaking Phase 2/3 frozen replay determinism.
- **Chosen Option**: (Recommended) Isolate ALL P10.02 software_supply_series rows and Paper XII Finding #102 strictly to src-p1002-* source_ids (0 overlap with src-p1001-* or Phase 2 SWH/GitHub IDs), guarantee 0 URL collisions across all 3,007 canonical sources (dup_urls = 4 exact), and leave software-heritage.ts and software-census-preweb.ts untouched for exact 0-diff offline replay across all 71 existing adapters.
- **Rationale**: ring1b-cards indexes synthesis_findings.source_ids globally, so strict src-p1002-* isolation and non-colliding URLs (?format=json on SWH, query URL on GitHub Search) eliminate cross-phase digest drift and keep all 71 existing adapters at 0-diff replay.
- **Affected Files**: `packages/pipeline/src/adapters/software-census-ecosystems.ts`, `data/observations/sources.jsonl`, `data/synthesis/findings.jsonl`

### P10.02-Q5: Validator Pass 4bt, SQLite-anchored Ring 2C dossier, and Paper XII Finding #102
- **Recorded**: `2026-12-30T08:47:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.02 immediately ship mechanical Validator Pass 4bt (with negative tests), a SQLite-anchored Ring 2C dossier, and Paper XII Finding #102?
- **Options Considered**:
  - (Recommended) Append Validator Pass 4bt (6 guards: >= 260 src-p1002-* rows across 10 registries/3 segments/3 eras/1991..2026, deterministic era_class + >= 40-char caveats + global unique composite keys, prose/non-investment-advice hygiene, >= 49 non-root src-p1002-* sources with 100% linkage, dossier oss-packages-and-app-stores-supply-census.md >= 3,000B, and Finding #102 strictly src-p1002-* isolated) + negative tests in pipeline.test.ts; update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.02 [x]). **[CHOSEN]**
  - Defer Validator Pass 4bt, dossier, and Finding #102 until P10.09.
  - Upgrade mech-marginal-code-collapse-saas-oversupply-loop in mechanisms.yaml during P10.02 before P10.03-P10.09 cohort/survival and Phase 11 SaaS financials land.
- **Chosen Option**: (Recommended) Append Validator Pass 4bt (6 guards: >= 260 src-p1002-* rows across 10 registries/3 segments/3 eras/1991..2026, deterministic era_class + >= 40-char caveats + global unique composite keys, prose/non-investment-advice hygiene, >= 49 non-root src-p1002-* sources with 100% linkage, dossier oss-packages-and-app-stores-supply-census.md >= 3,000B, and Finding #102 strictly src-p1002-* isolated) + negative tests in pipeline.test.ts; update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.02 [x]).
- **Rationale**: Pass 4bt locks non-bare-root provenance, global composite-key uniqueness across P10.01+P10.02, strict era boundaries, bilateral caveats, non-investment-advice hygiene, and 100% citation linkage in CI from day one, while keeping mechanisms.yaml at structural_hypothesis until cohort/survival and SaaS financial evidence lands.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/oss-packages-and-app-stores-supply-census.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.03` (5 decisions)

### P10.03-Q1: Cohort 1 scope, 96-product stratified design, segment purity, and anti-survivorship balance
- **Recorded**: `2026-12-30T09:32:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.03 stratify Cohort 1 (~80-100 mainframe, desktop OS, creative, and DevTools products) while preserving segment purity against P10.04/P10.05 and coding failed_bankrupt and era_class honestly?
- **Options Considered**:
  - (Recommended) Build an exact 96-product Cohort 1 (1957-2025) strictly inside segment 'desktop_creative_os_devtools' across 6 sub-domains (15 mainframe/enterprise, 15 desktop/workstation/handheld OS, 15 office/spreadsheet/WP/DB/browser, 15 creative/DTP/photo/UI, 15 CAD/3D/AV/EDA/scientific, 21 DevTools/IDE/virtualization/game engines/AI-era IDEs), including every ROADMAP.md landmark and P10.06 anchor. Reserve failed_bankrupt strictly for documented corporate insolvencies/liquidations (Kite coded sunset; RHEL and Lotus/HCL Notes coded spanning): 42 active (43.8%), 8 acquired (8.3%), 11 zombie (11.5%), 26 sunset (27.1%), 9 failed_bankrupt (9.4%) = 56.3% non-active, 47.9% distressed/dead, 36.5% terminal deaths; 34 pre_ai / 57 spanning / 5 ai_era; 35 offline_perpetual / 40 drm_tethered / 21 cloud_revocable; 23 perpetual-to-subscription shifts. **[CHOSEN]**
  - Include b2b_web_saas products or pure OSS/local-first commons (Linux, Blender, SQLite, Obsidian) inside P10.03, overlapping with P10.04 and P10.05.
  - Build a survivor-heavy list of famous active tools (>70% active) or inflate failed_bankrupt/acquired counts by mislabeling voluntary shutdowns and still-shipping acquired lines.
- **Chosen Option**: (Recommended) Build an exact 96-product Cohort 1 (1957-2025) strictly inside segment 'desktop_creative_os_devtools' across 6 sub-domains (15 mainframe/enterprise, 15 desktop/workstation/handheld OS, 15 office/spreadsheet/WP/DB/browser, 15 creative/DTP/photo/UI, 15 CAD/3D/AV/EDA/scientific, 21 DevTools/IDE/virtualization/game engines/AI-era IDEs), including every ROADMAP.md landmark and P10.06 anchor. Reserve failed_bankrupt strictly for documented corporate insolvencies/liquidations (Kite coded sunset; RHEL and Lotus/HCL Notes coded spanning): 42 active (43.8%), 8 acquired (8.3%), 11 zombie (11.5%), 26 sunset (27.1%), 9 failed_bankrupt (9.4%) = 56.3% non-active, 47.9% distressed/dead, 36.5% terminal deaths; 34 pre_ai / 57 spanning / 5 ai_era; 35 offline_perpetual / 40 drm_tethered / 21 cloud_revocable; 23 perpetual-to-subscription shifts.
- **Rationale**: Strict desktop_creative_os_devtools segment purity avoids cross-cohort overlap across P10.03-P10.05 toward the 240-310 Paper X target, and honesty-first coding of failed_bankrupt and spanning preserves epistemic rigor while exceeding every anti-survivorship threshold (>= 30% terminal deaths, >= 45% distressed/dead).
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-desktop.ts`, `data/software/product-cohort.jsonl`, `content/software/preweb-desktop-software-cohort.md`

### P10.03-Q2: Additive OrganizationSchema.org_type extension 'software_vendor' and canonical vendor org closure
- **Recorded**: `2026-12-30T09:32:00Z` · **Reversibility**: `easy`
- **Question**: Since only 11 of 63 Cohort 1 product vendors exist in orgs.yaml (357 orgs), should P10.03 leave vendor_org_id null, overload existing org_type values, or add 'software_vendor' additively?
- **Options Considered**:
  - (Recommended) Extend OrganizationSchema.org_type in packages/schema/src/core.ts additively with 'software_vendor' (11 -> 12, DATASET_MANIFEST === 67 and software.ts untouched), reuse 11 existing product-vendor orgs, and append 52 collision-free software_vendor orgs directly to data/registries/orgs.yaml (357 -> 409, comments preserved, 7 live-verified sec_ciks incl. Adobe, Autodesk, Intuit, Unity, SAP, Trimble, Figma) for 96/96 (100.0%) vendor_org_id FK coverage. **[CHOSEN]**
  - Leave vendor_org_id null across ~73% of Cohort 1, weakening vendor-level aggregation and P11.01 SEC EDGAR cross-links.
  - Mislabel desktop/creative/CAD software firms (Adobe, Autodesk, Borland, VisiCorp, JetBrains) as hyperscaler, frontier_lab, or industrial_supplier.
- **Chosen Option**: (Recommended) Extend OrganizationSchema.org_type in packages/schema/src/core.ts additively with 'software_vendor' (11 -> 12, DATASET_MANIFEST === 67 and software.ts untouched), reuse 11 existing product-vendor orgs, and append 52 collision-free software_vendor orgs directly to data/registries/orgs.yaml (357 -> 409, comments preserved, 7 live-verified sec_ciks incl. Adobe, Autodesk, Intuit, Unity, SAP, Trimble, Figma) for 96/96 (100.0%) vendor_org_id FK coverage.
- **Rationale**: Ring 2C software history and Ring 2D public SaaS economics (P11.01) need an accurate software_vendor taxonomy rather than overloading hyperscaler/frontier_lab; appending directly preserves YAML comments and gives 100% FK closure in v_software_product_cohort.
- **Affected Files**: `packages/schema/src/core.ts`, `packages/schema/test/schema.test.ts`, `data/registries/orgs.yaml`

### P10.03-Q3: Zero-auth Adapter #73 (software-cohort-desktop.ts), verified 58-source provenance, and zero-diff isolation
- **Recorded**: `2026-12-30T09:32:00Z` · **Reversibility**: `easy`
- **Question**: Given TLS/WAF-403/404 traps, existing canonical URL collisions, Wikipedia disambiguation page Invision, and Wikimedia 429 pacing, how should Cohort 1 ingest and lock its provenance reproducibly?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #73 (software-cohort-desktop.ts, ring '2C', paperId 'paper_10') emitting strictly JSONL (96 cohort rows, 58 live-verified HTTP 200 non-colliding non-bare-root src-p1003-* metadata_only sources [12 DOI-locked OpenAlex = 14,802 cites incl. Rochet & Tirole 2006, 13 SEC EDGAR CIK*.json, 27 official corporate/regulatory/Wayback docs, 6 Wikipedia batches = 91 unique canonical non-disambiguation titles], and 1 PRISMA paper_10 log), preserving dup_urls = 4 exact and zero-diff offline replay across all 72 existing adapters. **[CHOSEN]**
  - Hand-author product-cohort.jsonl directly without a reproducible adapter, raw SHA cache, or offline-replay test.
  - Reuse Phase 2-9 or P10.01-P10.02 source IDs, triggering cross-phase card-adapter digest link-count drift.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #73 (software-cohort-desktop.ts, ring '2C', paperId 'paper_10') emitting strictly JSONL (96 cohort rows, 58 live-verified HTTP 200 non-colliding non-bare-root src-p1003-* metadata_only sources [12 DOI-locked OpenAlex = 14,802 cites incl. Rochet & Tirole 2006, 13 SEC EDGAR CIK*.json, 27 official corporate/regulatory/Wayback docs, 6 Wikipedia batches = 91 unique canonical non-disambiguation titles], and 1 PRISMA paper_10 log), preserving dup_urls = 4 exact and zero-diff offline replay across all 72 existing adapters.
- **Rationale**: All 58 endpoints returned HTTP 200 on 2026-12-30 with zero TLS/WAF bypass, zero bare-root paths, zero URL collisions against 3,007 canonical sources, and verified DOI/author accuracy (correcting Rochet & Tirole vs. Armstrong attribution). Strict src-p1003-* isolation keeps all 72 existing adapters at 0-diff replay.
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-desktop.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-cohort-desktop.test.ts`, `data/registries/providers.yaml`, `data/software/product-cohort.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.03-Q4: SQLite View #78 v_software_product_cohort and mechanical Kaplan-Meier / era_class rules
- **Recorded**: `2026-12-30T09:32:00Z` · **Reversibility**: `easy`
- **Question**: How should SQLite expose cohort survival, exit-year, and pricing-transition flags for P10.04-P10.06 and P10.09 without premature cross-segment pooling?
- **Options Considered**:
  - (Recommended) Add SQLite View #78 v_software_product_cohort in db-builder.ts (77 -> 78 SQL / 78 -> 79 JSON views incl. summary.json, updating pipeline.test.ts:146), LEFT JOIN orgs, compute deterministic observed_end_year/lifespan/decade/death/shift flags (zero pooled grand mean), and enforce strict era_class, exit-year, and failure_mechanism >= 40-char rules across all 5 lifecycle statuses. **[CHOSEN]**
  - Defer creating v_software_product_cohort until P10.09, forcing P10.04-P10.06 to parse raw JSON arrays inside SQLite.
  - Leave failure_or_exit_year nullable on sunset/failed_bankrupt rows, forcing Kaplan-Meier estimators in P10.09 to drop uncensored deaths.
- **Chosen Option**: (Recommended) Add SQLite View #78 v_software_product_cohort in db-builder.ts (77 -> 78 SQL / 78 -> 79 JSON views incl. summary.json, updating pipeline.test.ts:146), LEFT JOIN orgs, compute deterministic observed_end_year/lifespan/decade/death/shift flags (zero pooled grand mean), and enforce strict era_class, exit-year, and failure_mechanism >= 40-char rules across all 5 lifecycle statuses.
- **Rationale**: Materializing View #78 now gives P10.04, P10.05, P10.06, and P10.09 a single stable Kaplan-Meier-ready SQL interface with right-censoring anchored at 2026 and zero dropped death timestamps.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`

### P10.03-Q5: Validator Pass 4bu, SQLite-anchored Cohort 1 dossier, and Paper XII Finding #103
- **Recorded**: `2026-12-30T09:32:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.03 immediately enforce mechanical Validator Pass 4bu (with negative tests), ship the Cohort 1 dossier, and append Paper XII Finding #103?
- **Options Considered**:
  - (Recommended) Append Validator Pass 4bu (6 mechanical guards: >= 80 desktop_creative_os_devtools rows with 5/5 statuses, 3/3 tiers, 3/3 eras, >= 30% terminal deaths, >= 45% distressed/dead, >= 10 perpetual-to-sub shifts, 100% vendor_org_id; mechanical era_class/exit-year/failure_mechanism checks; non-investment-advice & prose hygiene; >= 58 non-root non-dup src-p1003-* sources with 100% linkage; dossier preweb-desktop-software-cohort.md >= 4,000B; Finding #103 strictly src-p1003-* isolated) + negative tests; keep mechanisms.yaml at structural_hypothesis; update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.03 [x]). **[CHOSEN]**
  - Defer Validator Pass 4bu, dossier, and Finding #103 until P10.09.
  - Prematurely promote mech-digital-ownership-erosion-sovereign-software-backlash to empirically_observed before P10.05 and P10.07 land.
- **Chosen Option**: (Recommended) Append Validator Pass 4bu (6 mechanical guards: >= 80 desktop_creative_os_devtools rows with 5/5 statuses, 3/3 tiers, 3/3 eras, >= 30% terminal deaths, >= 45% distressed/dead, >= 10 perpetual-to-sub shifts, 100% vendor_org_id; mechanical era_class/exit-year/failure_mechanism checks; non-investment-advice & prose hygiene; >= 58 non-root non-dup src-p1003-* sources with 100% linkage; dossier preweb-desktop-software-cohort.md >= 4,000B; Finding #103 strictly src-p1003-* isolated) + negative tests; keep mechanisms.yaml at structural_hypothesis; update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.03 [x]).
- **Rationale**: Pass 4bu locks anti-survivorship balance, exit-year completeness, non-bare-root provenance, 100% citation linkage, and non-investment-advice hygiene in CI immediately, matching P10.01 (4bs) and P10.02 (4bt) while keeping mechanisms.yaml conservative until Cohort 2/3 and statutory evidence land.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/preweb-desktop-software-cohort.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

