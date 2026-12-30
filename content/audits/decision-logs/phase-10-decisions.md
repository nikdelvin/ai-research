# Phase 10 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `45` across `9` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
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

## `P10.04` (5 decisions)

### P10.04-Q1: Cohort 2 scope (120 rows), b2b_web_saas segment purity, honest 0% offline_perpetual, and anti-survivorship balance
- **Recorded**: `2026-12-30T10:15:00Z` · **Reversibility**: `easy`
- **Question**: How should Cohort 2 be stratified, segmented across SoftwareSegmentSchema, and coded on ownership_revocability_tier and failed_bankrupt while leaving games/storefronts/local-first OSS for P10.05?
- **Options Considered**:
  - (Recommended) Keep SoftwareSegmentSchema untouched (4 unified segments; DATASET_MANIFEST === 67 untouched) and build an exact 120-product Cohort 2 (1994-2025) strictly inside segment b2b_web_saas across 6x20 sub-domains (62 web_saas / 24 mobile_app_store / 34 ai_native_agent), reserving failed_bankrupt strictly for 14 documented insolvencies/Ch. 11/liquidations (52 active, 12 acquired, 14 zombie, 28 sunset, 14 failed_bankrupt = 56.7% non-active, 46.7% distressed/dead, 35.0% terminal deaths; honest 116 cloud_revocable / 4 drm_tethered / 0 offline_perpetual; 36 pricing shifts incl. 8 seat->usage/outcome and 3 outcome_based). **[CHOSEN]**
  - Add a fifth mobile_and_ai_apps enum member to SoftwareSegmentSchema, breaking SPEC.md §4.3C 4-segment symmetry.
  - Fabricate offline_perpetual entries inside cloud/mobile SaaS or construct a survivor-heavy SaaS/AI showcase (>70% active).
- **Chosen Option**: (Recommended) Keep SoftwareSegmentSchema untouched (4 unified segments; DATASET_MANIFEST === 67 untouched) and build an exact 120-product Cohort 2 (1994-2025) strictly inside segment b2b_web_saas across 6x20 sub-domains (62 web_saas / 24 mobile_app_store / 34 ai_native_agent), reserving failed_bankrupt strictly for 14 documented insolvencies/Ch. 11/liquidations (52 active, 12 acquired, 14 zombie, 28 sunset, 14 failed_bankrupt = 56.7% non-active, 46.7% distressed/dead, 35.0% terminal deaths; honest 116 cloud_revocable / 4 drm_tethered / 0 offline_perpetual; 36 pricing shifts incl. 8 seat->usage/outcome and 3 outcome_based).
- **Rationale**: Preserving the 4-segment schema keeps Cohort 1 (96), Cohort 2 (120), and Cohort 3 (60-80) non-overlapping at 276-296 products (inside the 240-310 Paper X target). Honestly reporting 0.0% offline_perpetual and 96.7% cloud_revocable captures the empirical +74.8 pp revocability shift versus Cohort 1 desktop (21.9%).
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-web-ai.ts`, `data/software/product-cohort.jsonl`, `content/software/web-saas-mobile-ai-cohort.md`

### P10.04-Q2: Uniform calendar-year era_class boundary (>= 2023 => ai_era) vs. late-2022 GenAI catalyst tagging
- **Recorded**: `2026-12-30T10:15:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.04 shift era_class back to 2022 for late-2022 GenAI launches, drop them, or preserve uniform >= 2023 => ai_era with an explicit is_ai_native_2022_plus_flag in View #78?
- **Options Considered**:
  - (Recommended) Enforce uniform calendar-year era_class (>= 2023 => ai_era; <= 2022 terminal exit <= 2022 => pre_ai; else spanning -> 21 pre_ai / 80 spanning / 19 ai_era) and tag all 9 late-2022 GenAI catalyst launches with ai_native_agent distribution so is_ai_native_2022_plus_flag in upgraded View #78 exposes all 28 2022-2025 AI-native products cleanly. **[CHOSEN]**
  - Redefine ai_era to >= 2022 strictly inside P10.04, breaking cross-table SQL comparability with supply_series and Cohort 1.
  - Omit late-2022 generative AI launches (ChatGPT, Midjourney, Character.AI) from Cohort 2.
- **Chosen Option**: (Recommended) Enforce uniform calendar-year era_class (>= 2023 => ai_era; <= 2022 terminal exit <= 2022 => pre_ai; else spanning -> 21 pre_ai / 80 spanning / 19 ai_era) and tag all 9 late-2022 GenAI catalyst launches with ai_native_agent distribution so is_ai_native_2022_plus_flag in upgraded View #78 exposes all 28 2022-2025 AI-native products cleanly.
- **Rationale**: Uniform calendar-year era_class definitions ensure valid cross-table SQL joins and P10.09 Kaplan-Meier comparisons across P10.01-P10.04, while is_ai_native_2022_plus_flag cleanly enables 2022+ vs. 2023+ sensitivity sweeps.
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-web-ai.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/validator.ts`

### P10.04-Q3: Canonical org registry expansion (+94 software_vendor orgs, +34 SEC CIKs) and epoch-models alias-resolver parity guard
- **Recorded**: `2026-12-30T10:15:00Z` · **Reversibility**: `easy`
- **Question**: How should Cohort 2 register its 94 missing SaaS/mobile/AI vendor orgs (including 34 SEC EDGAR filers) and protect epoch-models/models-dev offline replay parity?
- **Options Considered**:
  - (Recommended) Reuse 18 existing orgs, append 94 collision-free new software_vendor orgs (409 -> 503, comments preserved, 34 live-verified sec_ciks -> 101 total) for 120/120 FK coverage, and immediately test epoch-models & models-dev offline replay in Tick 2 (updating models-tier2.jsonl + inventory:models --write only if alias-resolver triggers). **[CHOSEN]**
  - Leave vendor_org_id null across private/new SaaS and AI vendors, weakening FK joins and P11.01 SEC EDGAR linkage.
  - Append 94 orgs without checking epoch-models and models-dev offline replay parity.
- **Chosen Option**: (Recommended) Reuse 18 existing orgs, append 94 collision-free new software_vendor orgs (409 -> 503, comments preserved, 34 live-verified sec_ciks -> 101 total) for 120/120 FK coverage, and immediately test epoch-models & models-dev offline replay in Tick 2 (updating models-tier2.jsonl + inventory:models --write only if alias-resolver triggers).
- **Rationale**: Pre-seeding 34 live-verified sec_ciks eliminates redundant org creation in P11.01, preserves YAML comments, and proactively catches other-industry/* alias-resolver replay drift such as suno-v4 or go-explore.
- **Affected Files**: `data/registries/orgs.yaml`, `data/registries/models-tier2.jsonl`, `content/audits/model-coverage-inventory.md`

### P10.04-Q4: Zero-auth Adapter #74 (software-cohort-web-ai.ts), 108 verified src-p1004-* sources, and providers.yaml #76
- **Recorded**: `2026-12-30T10:15:00Z` · **Reversibility**: `easy`
- **Question**: How should Cohort 2 ingest and isolate its 108 live-verified HTTP 200 sources reproducibly without reusing prior-phase IDs or bypassing WAF/anti-bot gates?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #74 (software-cohort-web-ai.ts) reusing shared pure parsers, append software-cohort-web-ai-sources to providers.yaml (75 -> 76, leaving P10.03 omission for Wave 1 hygiene), emit JSONL-only (120 cohort rows, 108 live-verified non-colliding non-bare-root src-p1004-* metadata_only sources [14 OA 26,530 cites + 38 SEC + 50 primary/arXiv/Wayback + 6 WP batches = 108 titles], 1 PRISMA paper_10 log; dup_urls = 4 exact), and verify 0-diff offline replay. **[CHOSEN]**
  - Hand-author product-cohort.jsonl directly without a reproducible adapter, raw SHA cache, or offline-replay test.
  - Reuse src-p1003-* or P4.17 source IDs, causing cross-phase card-adapter digest link-count drift.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #74 (software-cohort-web-ai.ts) reusing shared pure parsers, append software-cohort-web-ai-sources to providers.yaml (75 -> 76, leaving P10.03 omission for Wave 1 hygiene), emit JSONL-only (120 cohort rows, 108 live-verified non-colliding non-bare-root src-p1004-* metadata_only sources [14 OA 26,530 cites + 38 SEC + 50 primary/arXiv/Wayback + 6 WP batches = 108 titles], 1 PRISMA paper_10 log; dup_urls = 4 exact), and verify 0-diff offline replay.
- **Rationale**: All 108 endpoints returned HTTP 200 on 2026-12-30 with zero WAF/anti-bot bypass, zero bare-root paths, zero collisions across 3,065 canonical sources, and verified DOI/author locks while keeping all 73 prior adapters at 0-diff replay.
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-web-ai.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-cohort-web-ai.test.ts`, `data/registries/providers.yaml`, `data/software/product-cohort.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.04-Q5: In-place View #78 upgrade, Validator Pass 4bv, Cohort 2 dossier, and Paper XII Finding #104
- **Recorded**: `2026-12-30T10:15:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.04 upgrade View #78 in place (vs. adding a redundant view) and ship Validator Pass 4bv, the Cohort 2 dossier, and Paper XII Finding #104 immediately?
- **Options Considered**:
  - (Recommended) Upgrade View #78 in place (78 SQL / 79 JSON unchanged) with 3 per-row flags (seat_to_usage_or_outcome_flag, is_ai_native_2022_plus_flag, is_cloud_revocable_flag), append Validator Pass 4bv (6 mechanical guards + negative tests), author content/software/web-saas-mobile-ai-cohort.md (>= 4,000B), append Finding #104 (empirical_law, strictly src-p1004-* isolated), keep mechanisms.yaml at structural_hypothesis, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.04 [x]) in Tick 2. **[CHOSEN]**
  - Add a redundant second cohort SQL view instead of extending View #78 in place.
  - Defer Validator Pass 4bv, Cohort 2 dossier, and Finding #104 until P10.09.
- **Chosen Option**: (Recommended) Upgrade View #78 in place (78 SQL / 79 JSON unchanged) with 3 per-row flags (seat_to_usage_or_outcome_flag, is_ai_native_2022_plus_flag, is_cloud_revocable_flag), append Validator Pass 4bv (6 mechanical guards + negative tests), author content/software/web-saas-mobile-ai-cohort.md (>= 4,000B), append Finding #104 (empirical_law, strictly src-p1004-* isolated), keep mechanisms.yaml at structural_hypothesis, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.04 [x]) in Tick 2.
- **Rationale**: Extending View #78 in place provides one unified Kaplan-Meier-ready view across all segments while Pass 4bv mechanically locks anti-survivorship, 0% offline_perpetual honesty, non-bare-root provenance, and 100% citation linkage immediately in CI.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/web-saas-mobile-ai-cohort.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.05` (5 decisions)

### P10.05-Q1: Dual-segment Cohort 3 stratification (40+40=80 -> 296 total), GOG/itch.io counterfactual & dual anti-survivorship
- **Recorded**: `2026-12-30T10:52:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.05 partition games_drm_storefronts vs. oss_local_first to hit 240-310 total rows across all 4 segments, where should DRM-free storefronts (GOG.com, itch.io) sit, and how should survivorship bias be defeated in both halves?
- **Options Considered**:
  - (Recommended) Keep SoftwareSegmentSchema (4 unified segments) and DATASET_MANIFEST.length === 67 untouched; build an exact 80-product Cohort 3 (1985-2024) split into 40 games_drm_storefronts + 40 oss_local_first (296 total across 4/4 segments), keep GOG.com/itch.io inside games_drm_storefronts (7 offline_perpetual / 17 drm_tethered / 16 cloud_revocable), defeat survivorship bias in both segments (games: 18 active / 2 acquired / 3 zombie / 13 sunset / 4 failed_bankrupt; oss: 22 active / 3 acquired / 4 zombie / 8 sunset / 3 failed_bankrupt; honest 37/3/0 revocability in OSS), and document the Fork-Survival Asymmetry. **[CHOSEN]**
  - Place GOG.com and itch.io inside oss_local_first, distorting OSS governance metrics and removing within-segment game-storefront counterfactuals.
  - Build a survivor-only OSS counter-cohort (>85% active) omitting OSS sunsets, zombies, bankruptcies, and open-core relicensing pivots.
- **Chosen Option**: (Recommended) Keep SoftwareSegmentSchema (4 unified segments) and DATASET_MANIFEST.length === 67 untouched; build an exact 80-product Cohort 3 (1985-2024) split into 40 games_drm_storefronts + 40 oss_local_first (296 total across 4/4 segments), keep GOG.com/itch.io inside games_drm_storefronts (7 offline_perpetual / 17 drm_tethered / 16 cloud_revocable), defeat survivorship bias in both segments (games: 18 active / 2 acquired / 3 zombie / 13 sunset / 4 failed_bankrupt; oss: 22 active / 3 acquired / 4 zombie / 8 sunset / 3 failed_bankrupt; honest 37/3/0 revocability in OSS), and document the Fork-Survival Asymmetry.
- **Rationale**: Symmetric 40+40 partitioning hits 296 rows squarely inside Paper X's 240-310 target while keeping GOG/itch.io directly comparable against DRM-tethered storefronts in the same market segment. Including real OSS deaths, zombies, insolvencies, and relicensing pivots defeats survivorship bias in both halves while exposing the Fork-Survival Asymmetry.
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-games-oss.ts`, `data/software/product-cohort.jsonl`, `content/software/games-drm-and-local-first-cohort.md`

### P10.05-Q2: Uniform calendar-year era_class boundary (>= 2023 => ai_era) & P10.07 statutory separation
- **Recorded**: `2026-12-30T10:52:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.05 classify 2023-2024 live-service game shutdowns and local-first AI runtimes on era_class, and where should statutory digital-ownership URLs (Stop Killing Games, CA AB 2426, EU DCD 2019/770) live?
- **Options Considered**:
  - (Recommended) Maintain 100% uniform calendar-year era_class matching P10.01-P10.04 (19 pre_ai / 53 spanning / 8 ai_era: 9/27/4 in games and 10/26/4 in OSS), and reserve statutory/regulatory primary URLs (Stop Killing Games, CA AB 2426, EU DCD 2019/770) cleanly for P10.07 to prevent canonical_url collisions. **[CHOSEN]**
  - Mix statutory CA AB 2426, EU Citizens' Initiative, and EU DCD 2019/770 URLs into P10.05 sources, creating URL collision and card-adapter isolation debt for P10.07.
  - Code 2023-2024 live-service game shutdowns or local-first AI runtimes as spanning instead of ai_era, breaking cross-table calendar consistency with P10.01-P10.04.
- **Chosen Option**: (Recommended) Maintain 100% uniform calendar-year era_class matching P10.01-P10.04 (19 pre_ai / 53 spanning / 8 ai_era: 9/27/4 in games and 10/26/4 in OSS), and reserve statutory/regulatory primary URLs (Stop Killing Games, CA AB 2426, EU DCD 2019/770) cleanly for P10.07 to prevent canonical_url collisions.
- **Rationale**: Uniform calendar-year era_class boundaries keep P10.09 Kaplan-Meier era stratification coherent across software_supply_series and all 296 cohort rows, while deferring statutory primary URLs to P10.07 keeps sources.jsonl collision-free.
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-games-oss.ts`, `packages/cli/src/validator.ts`

### P10.05-Q3: Canonical org registry expansion (+56 collision-free orgs) & zero-drift alias-resolver parity
- **Recorded**: `2026-12-30T10:52:00Z` · **Reversibility**: `easy`
- **Question**: Only 6 of the 62 unique Cohort 3 steward/vendor organizations exist in orgs.yaml (503 orgs). How should the 56 missing orgs be typed and checked for alias-resolver replay drift?
- **Options Considered**:
  - (Recommended) Reuse 6 existing canonical orgs and append 56 collision-free new orgs (39 software_vendor + 17 open_collective, comments preserved; orgs: 503 -> 559, sec_cik: 101 -> 110 w/ 9 live-verified CIKs) for 80/80 (296/296 total) vendor_org_id FK coverage, and confirm 0 drift on epoch-models / models-dev --offline --dry-run in Tick 2. **[CHOSEN]**
  - Code non-profit foundations (FSF, Debian, Blender Foundation, Apache, Document Foundation, Godot Foundation, Eclipse Foundation) inaccurately as software_vendor instead of open_collective.
  - Leave vendor_org_id: null across OSS projects and defunct game studios, degrading FK coverage below 100% in View #78.
- **Chosen Option**: (Recommended) Reuse 6 existing canonical orgs and append 56 collision-free new orgs (39 software_vendor + 17 open_collective, comments preserved; orgs: 503 -> 559, sec_cik: 101 -> 110 w/ 9 live-verified CIKs) for 80/80 (296/296 total) vendor_org_id FK coverage, and confirm 0 drift on epoch-models / models-dev --offline --dry-run in Tick 2.
- **Rationale**: Separating open_collective foundations from commercial software_vendor publishers preserves governance precision, and scanning cached epoch-models and models-dev payloads confirmed 0 alias-resolver collisions before modifying orgs.yaml.
- **Affected Files**: `data/registries/orgs.yaml`

### P10.05-Q4: Zero-auth Adapter #75 (software-cohort-games-oss.ts), 98 live-verified src-p1005-* sources & providers.yaml #77
- **Recorded**: `2026-12-30T10:52:00Z` · **Reversibility**: `easy`
- **Question**: How should Cohort 3 ingest and isolate provenance given live WAF/Cloudflare/404 blocks (blender.org, epicgames.com, ubisoft.com, truecrypt.sourceforge.net, minecraft.net), 3 already-canonical P10.02 OpenAlex papers, wrong SEC CIK 0000865752, and Overwatch disambiguation?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #75 (software-cohort-games-oss.ts) reusing shared pure parsers with p1005- cache slugs, register providers.yaml #77 (76 -> 77), emit JSONL-only (80 cohort rows, 98 live-verified non-colliding non-bare-root src-p1005-* metadata_only sources [14 OA 4,808 cites + 9 SEC + 71 primary/GitHub/Wayback + 4 WP batches = 80 titles], 1 PRISMA paper_10 log; dup_urls = 4 exact), >= 2 unique citations per row, 100% linkage, and 0-diff offline replay. **[CHOSEN]**
  - Attempt bypasses against Cloudflare-403 blender.org or WAF-403 epicgames.com, or retain live 404 ubisoft.com URLs.
  - Reuse P10.02 OpenAlex IDs or P10.03/P10.04 SEC CIKs, violating global URL uniqueness or cross-phase card-adapter isolation.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #75 (software-cohort-games-oss.ts) reusing shared pure parsers with p1005- cache slugs, register providers.yaml #77 (76 -> 77), emit JSONL-only (80 cohort rows, 98 live-verified non-colliding non-bare-root src-p1005-* metadata_only sources [14 OA 4,808 cites + 9 SEC + 71 primary/GitHub/Wayback + 4 WP batches = 80 titles], 1 PRISMA paper_10 log; dup_urls = 4 exact), >= 2 unique citations per row, 100% linkage, and 0-diff offline replay.
- **Rationale**: All 98 endpoints returned HTTP 200 on 2026-12-30 with WIKIMEDIA_USER_AGENT / SEC_EDGAR_COHORT_USER_AGENT, zero WAF/CAPTCHA bypass, zero bare-root paths, zero collisions across 3,173 canonical sources, and verified DOI/title locks. Strict src-p1005-* and p1005- slug isolation protects 0-diff offline replays across all 74 prior adapters.
- **Affected Files**: `packages/pipeline/src/adapters/software-cohort-games-oss.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-cohort-games-oss.test.ts`, `data/registries/providers.yaml`, `data/software/product-cohort.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.05-Q5: In-place View #78 upgrade, Validator Pass 4bw, Cohort 3 dossier & Paper XII Finding #105
- **Recorded**: `2026-12-30T10:52:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.05 extend View #78 in place with sovereignty flags and ship Pass 4bw, Cohort 3 dossier, and Finding #105 immediately?
- **Options Considered**:
  - (Recommended) Upgrade View #78 in place (78 SQL / 79 JSON unchanged) with is_offline_perpetual_flag and is_sovereign_or_oss_flag, append Validator Pass 4bw (6 guards + negative tests), author content/software/games-drm-and-local-first-cohort.md (>= 4,000B), append Finding #105 (empirical_law, strictly src-p1005-* isolated), keep mechanisms.yaml at structural_hypothesis, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.05 [x]) in Tick 2. **[CHOSEN]**
  - Add a separate games/OSS SQL view instead of extending View #78 in place, fracturing P10.09 Kaplan-Meier queries across two views.
  - Defer Pass 4bw, Cohort 3 dossier, and Finding #105 until P10.09.
- **Chosen Option**: (Recommended) Upgrade View #78 in place (78 SQL / 79 JSON unchanged) with is_offline_perpetual_flag and is_sovereign_or_oss_flag, append Validator Pass 4bw (6 guards + negative tests), author content/software/games-drm-and-local-first-cohort.md (>= 4,000B), append Finding #105 (empirical_law, strictly src-p1005-* isolated), keep mechanisms.yaml at structural_hypothesis, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.05 [x]) in Tick 2.
- **Rationale**: Keeping View #78 unified gives P10.09 and Lens 12 one Kaplan-Meier-ready table over all 296 rows across all 4/4 segments, while Pass 4bw mechanically locks dual-segment anti-survivorship, honest 0 cloud_revocable OSS rows, non-bare-root provenance, and 100% citation linkage immediately in CI.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/games-drm-and-local-first-cohort.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.06` (5 decisions)

### P10.06-Q1: Scope boundary, locked 67-table manifest, View #78 preservation & narrow vs. broad switch reconciliation
- **Recorded**: `2026-12-30T11:32:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.06 leave the 67-table manifest, SQLite View #78, orgs.yaml, policy_social_events, saas_market_panel, and mechanisms.yaml untouched while reconciling View #78's narrow perpetual_to_subscription_flag = 1 (26) against the broader perpetual_owned | perpetual_plus_maintenance -> recurring transition set (38)?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 67 (62/67 populated), software_product_cohort (296), software_supply_series (1,004), orgs (559), policy_social_events (reserved for P10.07), saas_market_panel (0, reserved for P11.01-P11.02), mechanisms.yaml (10, structural_hypothesis), and db-builder.ts (78 SQL / 79 JSON views) byte-untouched; reconcile narrow (26) vs. broad (38; 36/38 = 94.7% non-sovereign) switches with pooledMonetizationExtractionScore: null. **[CHOSEN]**
  - Modify packages/cli/src/db-builder.ts to add a new view or extra column inside P10.06, needlessly churning pipeline.test.ts ahead of P10.09.
  - Populate policy_social_events or saas_market_panel early inside P10.06, overlapping P10.07 and P11.01.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 67 (62/67 populated), software_product_cohort (296), software_supply_series (1,004), orgs (559), policy_social_events (reserved for P10.07), saas_market_panel (0, reserved for P11.01-P11.02), mechanisms.yaml (10, structural_hypothesis), and db-builder.ts (78 SQL / 79 JSON views) byte-untouched; reconcile narrow (26) vs. broad (38; 36/38 = 94.7% non-sovereign) switches with pooledMonetizationExtractionScore: null.
- **Rationale**: Every flagship vendor org already exists in orgs.yaml (559 rows, 110 with sec_cik, including canva and serif-europe) and View #78 already supports exact SQL decomposition across all 296 cohort rows. Holding policy_social_events for P10.07, saas_market_panel for P11.01-P11.02, and mechanism upgrades for P10.09-P10.10 preserves clean step isolation across Phases 10 and 11.
- **Affected Files**: `content/software/monetization-and-subscription-transitions.md`, `packages/cli/src/validator.ts`

### P10.06-Q2: Clean SEC EDGAR URL isolation from P11.01 via immutable historical 10-K/8-K filings
- **Recorded**: `2026-12-30T11:32:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.06 cite audited SEC financials for Adobe, Autodesk, Microsoft, Broadcom/VMware, Unity, Atlassian, Intuit, and IBM without colliding with P11.01's data.sec.gov/api/xbrl/companyfacts/ panel?
- **Options Considered**:
  - (Recommended) Reserve data.sec.gov/api/xbrl/companyfacts/CIK*.json strictly for P11.01 (enforced mechanically in Pass 4bx), and anchor P10.06 exclusively to 16 immutable HTTP 200 historical www.sec.gov/Archives/edgar/data/... 10-K/8-K HTML filings preserving dup_urls = 4 exact. **[CHOSEN]**
  - Ingest data.sec.gov/api/xbrl/companyfacts/CIK*.json directly inside P10.06, creating URL-collision debt for P11.01 and mutable live-JSON SHAs.
  - Cite secondary press summaries instead of primary audited SEC EDGAR 10-K/8-K filings.
- **Chosen Option**: (Recommended) Reserve data.sec.gov/api/xbrl/companyfacts/CIK*.json strictly for P11.01 (enforced mechanically in Pass 4bx), and anchor P10.06 exclusively to 16 immutable HTTP 200 historical www.sec.gov/Archives/edgar/data/... 10-K/8-K HTML filings preserving dup_urls = 4 exact.
- **Rationale**: Historical 10-K/8-K archive URLs never mutate once filed, yielding permanently stable SHA-256 provenance while keeping companyfacts JSON endpoints completely collision-free for Ring 2D's P11.01 automated XBRL panel.
- **Affected Files**: `packages/pipeline/src/adapters/software-monetization-forensics.ts`, `packages/cli/src/validator.ts`

### P10.06-Q3: Zero-auth Adapter #76 (software-monetization-forensics.ts), 63 live-verified src-p1006-* sources & providers.yaml #78
- **Recorded**: `2026-12-30T11:32:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.06 ingest and validate provenance given WAF-403 blocks (ftc.gov, investors.broadcom.com, investors.autodesk.com), the EC Presscorner Angular SPA shell, timed-out blog.unity.com posts, 7 already-canonical OpenAlex papers, and 8 wrong-paper DOI traps?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #76 (software-monetization-forensics.ts) with p1006- cache slugs and providers.yaml #78 (77 -> 78), emitting JSONL-only (63 live-verified non-colliding non-bare-root non-SPA src-p1006-* metadata_only sources [32 OA 21,465 cites + 16 SEC + 15 primary/regulatory/Wayback], 1 PRISMA paper_10 log; dup_urls = 4 exact), 7 canonical OA exclusions, 8 banned DOI traps, and 0-diff offline replay. **[CHOSEN]**
  - Hand-append sources.jsonl without an adapter or offline replay test, breaking repo-wide V02 replay standards.
  - Attempt bypasses on WAF-403 ftc.gov / investors.broadcom.com / investors.autodesk.com or duplicate already-canonical OpenAlex works.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #76 (software-monetization-forensics.ts) with p1006- cache slugs and providers.yaml #78 (77 -> 78), emitting JSONL-only (63 live-verified non-colliding non-bare-root non-SPA src-p1006-* metadata_only sources [32 OA 21,465 cites + 16 SEC + 15 primary/regulatory/Wayback], 1 PRISMA paper_10 log; dup_urls = 4 exact), 7 canonical OA exclusions, 8 banned DOI traps, and 0-diff offline replay.
- **Rationale**: All 63 endpoints passed live HTTP 200 verification on 2026-12-30 with 0 collisions, 0 bare-root paths, 0 SPA shells (3,915-13,293 visible HTML chars; 11,247B EC API JSON), and 0 anti-bot bypasses. Wrapping ingestion in Adapter #76 guarantees repeatable 0-diff offline replay under V02.
- **Affected Files**: `packages/pipeline/src/adapters/software-monetization-forensics.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-monetization-forensics.test.ts`, `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.06-Q4: Seven-case switch forensics, immortal-time control & six-pillar steelmanned cloud/subscription counter-evidence
- **Recorded**: `2026-12-30T11:32:00Z` · **Reversibility**: `easy`
- **Question**: How should the dossier balance historical switch forensics against genuine cloud/subscription benefits and statistical selection bias inside v_software_product_cohort (28/38 = 73.7% active among switchers vs. 8/50 = 16.0% active among perpetual stayers)?
- **Options Considered**:
  - (Recommended) Anchor all 7 ROADMAP.md regimes (1969-2026+) in audited SEC 10-K/8-K fish-curve financials plus JetBrains/ONCE/Affinity hybrid counter-models, steelman all 6 counter-evidence pillars (incl. immortal-time confounding behind 73.7% vs. 16.0% active rates, patching, CapEx, OT/CRDT, Coase quality, cloud/AI COGS), and enforce bidirectional falsification and non-investment-advice boundaries. **[CHOSEN]**
  - Frame perpetual-to-subscription conversion purely as monopolistic rent extraction without steelmanning patching, CapEx reduction, multiplayer sync, or immortal-time confounding.
  - Omit audited SEC financial troughs and report only qualitative anecdotes.
- **Chosen Option**: (Recommended) Anchor all 7 ROADMAP.md regimes (1969-2026+) in audited SEC 10-K/8-K fish-curve financials plus JetBrains/ONCE/Affinity hybrid counter-models, steelman all 6 counter-evidence pillars (incl. immortal-time confounding behind 73.7% vs. 16.0% active rates, patching, CapEx, OT/CRDT, Coase quality, cloud/AI COGS), and enforce bidirectional falsification and non-investment-advice boundaries.
- **Rationale**: Products that survived into the 2011-2024 subscription window had already cleared decades of early mortality, so raw active-rate gaps (73.7% vs 16.0%) would mislead readers without explicit immortal-time-bias correction. Auditing real GAAP fish curves alongside peer-reviewed patching, CapEx, and OT/CRDT literature fulfills AGENTS.md §3 Stage 4 rigor.
- **Affected Files**: `content/software/monetization-and-subscription-transitions.md`, `data/synthesis/findings.jsonl`

### P10.06-Q5: Validator Pass 4bx, Paper XII Finding #106 (cross_ring_paradox, strict src-p1006-* isolation) & handoffs
- **Recorded**: `2026-12-30T11:32:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.06 enforce provenance, anti-collision, and counter-evidence hygiene mechanically in CI while protecting offline replay across all 75 prior adapters?
- **Options Considered**:
  - (Recommended) Append Validator Pass 4bx (6 guards + negative tests), author content/software/monetization-and-subscription-transitions.md (>= 6,000B), append Finding #106 (cross_ring_paradox, strictly 63/63 src-p1006-* isolated), hand off cleanly to P10.07/P10.09/P11.01, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.06 [x]) in Tick 2. **[CHOSEN]**
  - Cite src-p1003-*/src-p1004-* directly inside Finding #106's source_ids, risking cross-phase card-adapter drift.
  - Defer Pass 4bx and Finding #106 until P10.10.
- **Chosen Option**: (Recommended) Append Validator Pass 4bx (6 guards + negative tests), author content/software/monetization-and-subscription-transitions.md (>= 6,000B), append Finding #106 (cross_ring_paradox, strictly 63/63 src-p1006-* isolated), hand off cleanly to P10.07/P10.09/P11.01, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.06 [x]) in Tick 2.
- **Rationale**: Strict src-p1006-* isolation matches P10.01-P10.05 and keeps every existing card-adapter replay deterministic (0 diff). Pass 4bx mechanically enforces the P11.01 companyfacts ban, 63/63 citation linkage, dossier anchors, encoding/hygiene, and non-investment-advice discipline on every CI run.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/monetization-and-subscription-transitions.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.07` (5 decisions)

### P10.07-Q1: Additive PolicySocialEventSchema taxonomy (digital_ownership_consumer_law) & zero-drift Phase 4 / Ring 1B isolation
- **Recorded**: `2026-12-30T12:09:30Z` · **Reversibility**: `moderate`
- **Question**: Should P10.07 extend PolicySocialEventSchema additively with category 'digital_ownership_consumer_law' and two disjoint friction_domain values while adding an explicit isRing2cPolicyEvent guard to phase4-cards.ts?
- **Options Considered**:
  - (Recommended) Extend PolicySocialEventSchema additively (category += 'digital_ownership_consumer_law'; friction_domain += 'digital_ownership_eula_revocation' | 'digital_ownership_statutory_law'), enforce content_modality: 'infrastructure_non_ip', bilateral_theater: null, hazard_class: null, non-null docket_or_statute_id, legal_posture, and evidence_tier, and add isRing2cPolicyEvent exclusion in phase4-cards.ts (computePhase4SourceIds & indexAllTableRefs). Keep DATASET_MANIFEST.length === 67, orgs (559), software_product_cohort (296), software_supply_series (1,004), saas_market_panel (0), mechanisms.yaml (10), v_copyright_litigation_timeline (46), and inventory:phase4 (sources: 652) untouched. **[CHOSEN]**
  - Reuse category 'liability_law' or 'copyright_ruling' for Ring 2C software-ownership laws, risking contamination of Ring 1B v_copyright_litigation_timeline or Ring 4 AI-security policy rollups.
  - Leave data/macro/policy-social-events.jsonl untouched and place revocation events only in Markdown prose, violating ROADMAP.md's explicit Target Files gate.
- **Chosen Option**: (Recommended) Extend PolicySocialEventSchema additively (category += 'digital_ownership_consumer_law'; friction_domain += 'digital_ownership_eula_revocation' | 'digital_ownership_statutory_law'), enforce content_modality: 'infrastructure_non_ip', bilateral_theater: null, hazard_class: null, non-null docket_or_statute_id, legal_posture, and evidence_tier, and add isRing2cPolicyEvent exclusion in phase4-cards.ts (computePhase4SourceIds & indexAllTableRefs). Keep DATASET_MANIFEST.length === 67, orgs (559), software_product_cohort (296), software_supply_series (1,004), saas_market_panel (0), mechanisms.yaml (10), v_copyright_litigation_timeline (46), and inventory:phase4 (sources: 652) untouched.
- **Rationale**: Every downstream Phase 4 analyzer and v_copyright_litigation_timeline (46 rows) filters policy_social_events by category/domain, so a disjoint additive category + friction_domain pair guarantees zero semantic leakage. Adding isRing2cPolicyEvent in phase4-cards.ts preserves Phase 4's locked sources: 652 inventory and 0-diff offline replay across prior card adapters.
- **Affected Files**: `packages/schema/src/macro.ts`, `packages/schema/test/schema.test.ts`, `packages/pipeline/src/adapters/phase4-cards.ts`, `data/macro/policy-social-events.jsonl`

### P10.07-Q2: Dedicated SQLite View #79 (v_digital_ownership_revocation_events) & balanced 31-event ledger
- **Recorded**: `2026-12-30T12:09:30Z` · **Reversibility**: `easy`
- **Question**: Should P10.07 expose a dedicated analytical SQLite view (v_digital_ownership_revocation_events) backed by a balanced set of 31 primary-cited digital_ownership_consumer_law events (13 EULA/shutdown + 18 statutory/judicial)?
- **Options Considered**:
  - (Recommended) Add SQLite View #79 (v_digital_ownership_revocation_events, 78 -> 79 SQL / 79 -> 80 JSON views, pooledDigitalOwnershipScore: null) backed by 31 balanced, non-duplicate digital_ownership_consumer_law events (13 EULA/shutdown + 18 statutory/judicial across 1993-2026, including adverse appellate rulings Vernor, ReDigi, Tom Kabinet, Cour de cassation 23-13.738, and the June 16, 2026 EC answer C(2026) 4110 / IP/26/1369). **[CHOSEN]**
  - Omit SQLite View #79 and force downstream P10.09, P11.05, P11.07, and Lens 12 to query raw policy_social_events with ad-hoc joins.
  - Include only consumer-favorable statutory milestones without adverse appellate rulings or the June 2026 EC non-legislative response (IP/26/1369).
- **Chosen Option**: (Recommended) Add SQLite View #79 (v_digital_ownership_revocation_events, 78 -> 79 SQL / 79 -> 80 JSON views, pooledDigitalOwnershipScore: null) backed by 31 balanced, non-duplicate digital_ownership_consumer_law events (13 EULA/shutdown + 18 statutory/judicial across 1993-2026, including adverse appellate rulings Vernor, ReDigi, Tom Kabinet, Cour de cassation 23-13.738, and the June 16, 2026 EC answer C(2026) 4110 / IP/26/1369).
- **Rationale**: A dedicated analytical view establishes a single typed SQL/JSON contract for P10.09 survival modeling, P11.05/P11.07 architecture timing, and Lens 12 UI components. Including adverse appellate rulings and the Commission's non-legislative IP/26/1369 response prevents advocacy selection bias.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `data/macro/policy-social-events.jsonl`

### P10.07-Q3: Zero-auth Adapter #77 (software-ownership-revocation.ts), 79 live-verified src-p1007-* sources & providers.yaml #79
- **Recorded**: `2026-12-30T12:09:30Z` · **Reversibility**: `easy`
- **Question**: How should P10.07 ingest its 79 primary statutory, judicial, EULA, and OpenAlex provenance cleanly given EU EUR-Lex WAF-202 challenges, Cloudflare 403 hosts, SPA shells, wrong-paper DOI traps, and 8 canonical P10.05 overlaps?
- **Options Considered**:
  - (Recommended) Register providers.yaml #79 (78 -> 79) and build zero-auth Adapter #77 (software-ownership-revocation.ts) with p1007- cache slugs emitting JSONL-only: 79 live-verified non-colliding non-bare-root non-SPA src-p1007-* metadata_only sources (30 DOI-locked OpenAlex CC0 = 4,062 live citations, mean 135.4 + 21 statutory/judicial/ECI via EU CELLAR, EC ECI/Presscorner APIs, C(2026) 4110 PDF, LegInfo, CA9 PDF, Federal Register, UK Parl. Petition/legislation.gov.uk & Wayback + 28 platform/preservation/MediaWiki), 31 policy_social_events, and 1 PRISMA paper_10 log (dup_urls = 4 exact), locked by 0-diff offline replay. **[CHOSEN]**
  - Hand-append sources.jsonl and policy-social-events.jsonl without an adapter, breaking repo-wide V02 replay guarantees.
  - Attempt WAF bypasses on eur-lex.europa.eu, amazon.com, accc.gov.au, or justia.com, or duplicate P10.05 canonical URLs.
- **Chosen Option**: (Recommended) Register providers.yaml #79 (78 -> 79) and build zero-auth Adapter #77 (software-ownership-revocation.ts) with p1007- cache slugs emitting JSONL-only: 79 live-verified non-colliding non-bare-root non-SPA src-p1007-* metadata_only sources (30 DOI-locked OpenAlex CC0 = 4,062 live citations, mean 135.4 + 21 statutory/judicial/ECI via EU CELLAR, EC ECI/Presscorner APIs, C(2026) 4110 PDF, LegInfo, CA9 PDF, Federal Register, UK Parl. Petition/legislation.gov.uk & Wayback + 28 platform/preservation/MediaWiki), 31 policy_social_events, and 1 PRISMA paper_10 log (dup_urls = 4 exact), locked by 0-diff offline replay.
- **Rationale**: All 79 endpoints passed live HTTP 200 verification on 2026-12-30 with 0 URL collisions, 0 bare-root paths, 0 SPA shells, and 0 anti-bot bypasses, using official public REST APIs and Wayback id_ captures for WAF-gated hosts. Wrapping ingestion in Adapter #77 satisfies V02 offline-replay reproducibility.
- **Affected Files**: `packages/pipeline/src/adapters/software-ownership-revocation.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-ownership-revocation.test.ts`, `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/macro/policy-social-events.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.07-Q4: Disclosure-Without-Ownership regulatory ceiling & 6-pillar steelmanned licensor counter-evidence
- **Recorded**: `2026-12-30T12:09:30Z` · **Reversibility**: `easy`
- **Question**: How should content/software/digital-ownership-revocation-and-law.md synthesize EULA revocability, transatlantic exhaustion divergence, and 2024-2026 statutory outcomes without partisan advocacy?
- **Options Considered**:
  - (Recommended) Anchor the 9-section dossier in live View #78 (153 cloud_revocable / 79 offline_perpetual / 64 drm_tethered; 0/10 terminal cloud_revocable games vs 9/11 terminal OSS fork survivals) and View #79 (13/18), cover Steam, Xbox, PlayStation, Ubisoft, Adobe + controls, transatlantic split, 2024-2026 Disclosure-Without-Ownership ceiling (AB 2426, UK 702074, EU ECI(2024)000007 -> C(2026) 4110 / IP/26/1369, DMCA 1201 2024), and steelman 6 licensor pillars with bidirectional falsification and non-investment-advice framing. **[CHOSEN]**
  - Present digital-ownership revocation as pure corporate abuse without steelmanning live-ops OPEX, third-party license expiry, anti-cheat necessity, resale cannibalization, or voluntary refund precedents.
  - Treat CA AB 2426 or Stop Killing Games registration as having already legislated binding perpetual offline ownership, ignoring the June 16, 2026 C(2026) 4110 / IP/26/1369 primary record.
- **Chosen Option**: (Recommended) Anchor the 9-section dossier in live View #78 (153 cloud_revocable / 79 offline_perpetual / 64 drm_tethered; 0/10 terminal cloud_revocable games vs 9/11 terminal OSS fork survivals) and View #79 (13/18), cover Steam, Xbox, PlayStation, Ubisoft, Adobe + controls, transatlantic split, 2024-2026 Disclosure-Without-Ownership ceiling (AB 2426, UK 702074, EU ECI(2024)000007 -> C(2026) 4110 / IP/26/1369, DMCA 1201 2024), and steelman 6 licensor pillars with bidirectional falsification and non-investment-advice framing.
- **Rationale**: Grounding the analysis in primary revocation clauses and real statutory/judicial outcomes — including June 2026's EC non-legislative answer — while steelmanning OPEX, licensing expiry, anti-cheat, resale cannibalization, disclosure fatigue, and voluntary refund precedents meets AGENTS.md Stage 4 rigor without editorializing.
- **Affected Files**: `content/software/digital-ownership-revocation-and-law.md`, `data/synthesis/findings.jsonl`

### P10.07-Q5: Pass 4p extension, Validator Pass 4by, Paper XII Finding #107 & downstream handoffs
- **Recorded**: `2026-12-30T12:09:30Z` · **Reversibility**: `easy`
- **Question**: How should P10.07 enforce schema isolation, View #79 integrity, 79/79 provenance linkage, and cross-phase zero-drift mechanically in CI?
- **Options Considered**:
  - (Recommended) Extend Pass 4p for digital_ownership_consumer_law, append Pass 4by (6 guards + negative tests), author 9-section dossier (>= 6,000B), append Finding #107 (policy_or_macro_verdict, strictly 79/79 src-p1007-* isolated), hand off cleanly to P10.09/P10.10/P11.05/P11.07, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.07 [x]) in Tick 2. **[CHOSEN]**
  - Skip Pass 4p / Pass 4by guards and defer Finding #107 to P10.10.
  - Cite src-p1005-*/src-p1006-* inside policy_social_events or Finding #107, risking cross-adapter replay coupling.
- **Chosen Option**: (Recommended) Extend Pass 4p for digital_ownership_consumer_law, append Pass 4by (6 guards + negative tests), author 9-section dossier (>= 6,000B), append Finding #107 (policy_or_macro_verdict, strictly 79/79 src-p1007-* isolated), hand off cleanly to P10.09/P10.10/P11.05/P11.07, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.07 [x]) in Tick 2.
- **Rationale**: Strict src-p1007-* isolation mirrors P10.01-P10.06 and keeps all 76 prior adapters 0-diff offline-replayable. Extending Pass 4p and adding Pass 4by prevents v_copyright_litigation_timeline contamination, WAF-202 eur-lex regressions, P11.01 companyfacts bleed, unreferenced sources, and investment-advice leakage mechanically on every CI run.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `packages/schema/test/schema.test.ts`, `content/software/digital-ownership-revocation-and-law.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.08` (5 decisions)

### P10.08-Q1: Scope boundary, locked 67-table manifest, View #79 preservation & cross-ring prerequisite linking
- **Recorded**: `2026-12-30T12:43:30Z` · **Reversibility**: `easy`
- **Question**: Should P10.08 leave the 67-table manifest, SQLite View #79 (79 SQL / 80 JSON views), all prerequisite tables, and mechanisms.yaml untouched while cross-linking live SQLite anchors from P2.05, P3.04, P4.24, P10.02, P10.01, and v_software_product_cohort?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 67 (62/67 populated), db-builder.ts (79 SQL / 80 JSON views), software_product_cohort (296), software_supply_series (1,004), orgs (559), policy_social_events (216: 185 non-Ring-2C + 31 Ring 2C), real_world_rcts (71), pricing_perf (2,893), sociology_indicators (1,148), saas_market_panel (0, reserved for P11.01-P11.02), and mechanisms.yaml (10, structural_hypothesis) byte-untouched; synthesize live SQLite anchors across P2.05, P3.04, P4.24, P10.02, P10.01, and v_software_product_cohort with pooledReleaseCompressionScore: null. **[CHOSEN]**
  - Create a new 68th table or SQLite view inside P10.08, needlessly churning DATASET_MANIFEST and pipeline.test.ts ahead of P10.09.
  - Upgrade mechanisms.yaml or mutate real_world_rcts inside P10.08, overlapping P4.24 and P10.09-P10.10.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 67 (62/67 populated), db-builder.ts (79 SQL / 80 JSON views), software_product_cohort (296), software_supply_series (1,004), orgs (559), policy_social_events (216: 185 non-Ring-2C + 31 Ring 2C), real_world_rcts (71), pricing_perf (2,893), sociology_indicators (1,148), saas_market_panel (0, reserved for P11.01-P11.02), and mechanisms.yaml (10, structural_hypothesis) byte-untouched; synthesize live SQLite anchors across P2.05, P3.04, P4.24, P10.02, P10.01, and v_software_product_cohort with pooledReleaseCompressionScore: null.
- **Rationale**: Every quantitative prerequisite (P2.05 pricing deflation, P3.04 GitHub/SWH/SO squeeze, P4.24 developer RCTs, P10.02 registry/storefront supply, P10.01 Steam, and v_software_product_cohort distribution eras) already resides in live SQLite views. Keeping the 67-table manifest, 79 SQL views, saas_market_panel, and mechanisms.yaml untouched preserves clean step isolation across Phases 10 and 11 and avoids premature mechanism upgrades ahead of P10.09-P10.10.
- **Affected Files**: `content/software/release-cycle-compression-1969-2026.md`, `packages/cli/src/validator.ts`

### P10.08-Q2: Zero-auth Adapter #78 (software-release-cycles.ts), 90 live-verified src-p1008-* sources & providers.yaml #80
- **Recorded**: `2026-12-30T12:43:30Z` · **Reversibility**: `easy`
- **Question**: How should P10.08 ingest its 90 primary engineering, release-cadence, and OpenAlex provenance cleanly given Cloudflare-403 gitclear.com, vis=0 x.com Wayback SPA shells, expired TLS on homepages.cs.ncl.ac.uk, 404/300 legacy URLs, wrong-paper DOI traps, and 13 canonical overlaps?
- **Options Considered**:
  - (Recommended) Register providers.yaml #80 (79 -> 80) and build zero-auth Adapter #78 (software-release-cycles.ts) with p1008- cache slugs emitting JSONL-only: 90 live-verified non-colliding non-bare-root non-SPA src-p1008-* metadata_only sources (52 DOI-locked OpenAlex CC0 = 58,920 live citations, mean 1,133.1 + 1 Royce 1970 PDF + 2 Wayback id_ captures for gitclear.com + 2 MediaWiki CC-BY-SA-4.0 batches + 33 primary engineering/DORA/SO/NIST/FDA/FAA docs) and 1 PRISMA paper_10 log (dup_urls = 4 exact), banning companyfacts, 4 wrong DOI traps & 13 canonical URL exclusions, locked by 0-diff offline replay. **[CHOSEN]**
  - Hand-append sources.jsonl without an adapter, breaking repo-wide V02 offline replay guarantees.
  - Attempt Cloudflare bypasses on gitclear.com or ingest vis=0 x.com Wayback SPA shells / expired-TLS homepages.cs.ncl.ac.uk URLs.
- **Chosen Option**: (Recommended) Register providers.yaml #80 (79 -> 80) and build zero-auth Adapter #78 (software-release-cycles.ts) with p1008- cache slugs emitting JSONL-only: 90 live-verified non-colliding non-bare-root non-SPA src-p1008-* metadata_only sources (52 DOI-locked OpenAlex CC0 = 58,920 live citations, mean 1,133.1 + 1 Royce 1970 PDF + 2 Wayback id_ captures for gitclear.com + 2 MediaWiki CC-BY-SA-4.0 batches + 33 primary engineering/DORA/SO/NIST/FDA/FAA docs) and 1 PRISMA paper_10 log (dup_urls = 4 exact), banning companyfacts, 4 wrong DOI traps & 13 canonical URL exclusions, locked by 0-diff offline replay.
- **Rationale**: All 90 endpoints passed live HTTP 200 verification on 2026-12-30 with 0 URL collisions, 0 bare-root paths, 0 SPA shells, and 0 anti-bot bypasses. Wrapping ingestion in Adapter #78 with reused tested parsers guarantees repeatable 0-diff offline replay under V02.
- **Affected Files**: `packages/pipeline/src/adapters/software-release-cycles.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-release-cycles.test.ts`, `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.08-Q3: Strict 4-construct separation: prototype/code-emission velocity vs. verified production lead time & observational vs. RCT evidence
- **Recorded**: `2026-12-30T12:43:30Z` · **Reversibility**: `easy`
- **Question**: How should P10.08 handle construct validity across package-registry explosions, developer surveys, vendor git-churn reports, and randomized field experiments?
- **Options Considered**:
  - (Recommended) Enforce strict four-construct separation (distribution/release cadence, code-emission & package-supply flow, randomized developer RCTs, and observational vendor/survey telemetry) with pooledReleaseCompressionScore: null; explicitly distinguish vibe coding from verified production engineering and flag severe right-censoring on 1.80 yr ai_native_agent lifespans. **[CHOSEN]**
  - Pool vendor telemetry (GitClear/DORA), package counts, and RCT speedups into a single headline AI acceleration multiplier.
  - Treat raw v_software_product_cohort dead lifespans (1.80 yr for ai_native_agent vs. 12.81 yr for physical_media_floppy_cd) as hazard-adjusted compression without flagging severe right-censoring.
- **Chosen Option**: (Recommended) Enforce strict four-construct separation (distribution/release cadence, code-emission & package-supply flow, randomized developer RCTs, and observational vendor/survey telemetry) with pooledReleaseCompressionScore: null; explicitly distinguish vibe coding from verified production engineering and flag severe right-censoring on 1.80 yr ai_native_agent lifespans.
- **Rationale**: Code volume (+187% GitHub repos, 4x clones) is not equivalent to verified production reliability (-7.2% DORA delivery stability, -18.8% experienced OSS brownfield RCT slowdown), and ai_native_agent lifespans (1.80 yr) suffer extreme right-censoring relative to 1980s cohorts. Separating constructs prevents apples-to-oranges aggregation and prepares clean strata for P10.09 Kaplan-Meier modeling.
- **Affected Files**: `content/software/release-cycle-compression-1969-2026.md`, `data/synthesis/findings.jsonl`

### P10.08-Q4: Four-epoch quantitative compression architecture (1968-2026+) & six-pillar steelmanned counter-evidence
- **Recorded**: `2026-12-30T12:43:30Z` · **Reversibility**: `easy`
- **Question**: How should content/software/release-cycle-compression-1969-2026.md organize 55 years of delivery-model history while steelmanning both engineering friction and genuine faster-release welfare gains?
- **Options Considered**:
  - (Recommended) Anchor the 9-section dossier in all 4 historical delivery epochs (1968-1994, 1995-2008, 2009-2021, 2022-2026+) linked to live P2.05/P3.04/P4.24/P10.02/P10.01/cohort SQLite data, steelman all 6 counter-evidence pillars (Brooks essential complexity & verification wall, rapid-release defect trade-offs, safety-critical/mature cadence throttling, genuine welfare/experimentation-option gains, observational/spam/right-censoring confounders, and 0->1 prototype vs. brownfield production bifurcation) with bidirectional falsification bounds and non-investment-advice framing. **[CHOSEN]**
  - Narrate a linear techno-optimist compression curve omitting Brooks's Law, METR slowdown, DORA stability penalty, and regulated-domain ceilings.
  - Narrate a pure AI-slop collapse story omitting Cui +26.08%, Peng +55.8%, lower experimentation costs, and rapid-deploy MTTR benefits.
- **Chosen Option**: (Recommended) Anchor the 9-section dossier in all 4 historical delivery epochs (1968-1994, 1995-2008, 2009-2021, 2022-2026+) linked to live P2.05/P3.04/P4.24/P10.02/P10.01/cohort SQLite data, steelman all 6 counter-evidence pillars (Brooks essential complexity & verification wall, rapid-release defect trade-offs, safety-critical/mature cadence throttling, genuine welfare/experimentation-option gains, observational/spam/right-censoring confounders, and 0->1 prototype vs. brownfield production bifurcation) with bidirectional falsification bounds and non-investment-advice framing.
- **Rationale**: Fifty-five years of software engineering show repeated compression of accidental build/distribution/syntax overhead while essential specification, verification, security, and regulatory complexity re-asserts itself at every inflection. Steelmanning all six pillars satisfies AGENTS.md Stage 4 rigor without technological determinism or doomism.
- **Affected Files**: `content/software/release-cycle-compression-1969-2026.md`, `data/synthesis/findings.jsonl`

### P10.08-Q5: Validator Pass 4bz, Paper XII Finding #108 (cross_ring_paradox, strict src-p1008-* isolation) & handoffs
- **Recorded**: `2026-12-30T12:43:30Z` · **Reversibility**: `easy`
- **Question**: How should P10.08 enforce provenance integrity, companyfacts and live-gitclear.com bans, 90/90 citation linkage, and cross-phase zero-drift mechanically in CI?
- **Options Considered**:
  - (Recommended) Append Validator Pass 4bz (6 guards + negative tests keeping viewsWritten.length === 80), author 9-section dossier (>= 6,000B), append Finding #108 (cross_ring_paradox, strictly 90/90 src-p1008-* isolated), hand off cleanly to P10.09/P10.10/P11.04/P12.11, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.08 [x]) in Tick 2. **[CHOSEN]**
  - Cite src-p2*/src-p3*/src-p4*/src-p1002-* directly in Finding #108's source_ids, risking cross-adapter replay drift.
  - Defer Pass 4bz and Finding #108 to P10.10.
- **Chosen Option**: (Recommended) Append Validator Pass 4bz (6 guards + negative tests keeping viewsWritten.length === 80), author 9-section dossier (>= 6,000B), append Finding #108 (cross_ring_paradox, strictly 90/90 src-p1008-* isolated), hand off cleanly to P10.09/P10.10/P11.04/P12.11, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.08 [x]) in Tick 2.
- **Rationale**: Strict src-p1008-* isolation mirrors P10.01-P10.07 and keeps all 77 prior adapters 0-diff offline-replayable. Pass 4bz mechanically enforces the P11.01 companyfacts ban, live-gitclear.com Wayback-only rule, 90/90 citation linkage, dossier anchors, encoding/hygiene, and non-investment-advice discipline on every CI run.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/release-cycle-compression-1969-2026.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P10.09` (5 decisions)

### P10.09-Q1: Five-module survival, competing-risks & dual anti-immortal-time architecture + scope boundary
- **Recorded**: `2026-12-30T13:13:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.09 model 75-year software survival, hazard ratios, pre-AI vs. AI-era launch deltas, and ownership-revocability transitions given retrospective outcome-contamination in era_class, post-launch migration bias in end-of-life ownership_revocability_tier, immortal-time bias in perpetual-to-subscription switching, 5 same-year 0-yr exits, 32 undated zombie rows, and 25 competing acquired exits — without inventing a cross-era composite score or mutating prerequisite tables or mechanisms.yaml?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 67 (63/67 populated), software_product_cohort (296), software_supply_series (1,004), saas_market_panel (0, reserved for P11.01), post_ai_archetypes (0), policy_social_events (216: 185 non-Ring-2C + 31 Ring 2C), orgs (559), and data/synthesis/mechanisms.yaml (10 rows, structural_hypothesis) byte-untouched. Implement a 5-Module Zero-Dependency Survival & Regime Suite (M1-M5) in packages/cli/src/software-history.ts with pooledSoftwareSurvivalScore: null: KM/Nelson-Aalen/RMST/Log-Rank/Cox PH w/ strict S(t)=null beyond maxObservedT and exogenous release_year launch epochs; Aalen-Johansen competing risks + dual anti-immortal-time controls (Mantel-Byar n=98 dated + n=100 midpoint + Simon-Makuch + L=5/10/15/20 yr landmarks, plus exogenous t=0 initial_ownership_regime KM); 3x3 ownership-revocability ratchet (8.3%->85.7%) + View #79 policy overlay + user-utility vs vendor-entity survival; disjoint supply_layer launch deltas w/ negative controls & spam/purge wedges; and left-truncation psi={1,2,5,10} + Manski zombie bounds. **[CHOSEN]**
  - Stratify KM naively by era_class and end-of-life ownership_revocability_tier, report raw active-rate differences for subscription switchers, and pool all eras into a single grand-mean software half-life.
  - Mutate software_product_cohort to back-fill imputed zombie death years and upgrade mechanisms.yaml inside P10.09 ahead of P10.10.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 67 (63/67 populated), software_product_cohort (296), software_supply_series (1,004), saas_market_panel (0, reserved for P11.01), post_ai_archetypes (0), policy_social_events (216: 185 non-Ring-2C + 31 Ring 2C), orgs (559), and data/synthesis/mechanisms.yaml (10 rows, structural_hypothesis) byte-untouched. Implement a 5-Module Zero-Dependency Survival & Regime Suite (M1-M5) in packages/cli/src/software-history.ts with pooledSoftwareSurvivalScore: null: KM/Nelson-Aalen/RMST/Log-Rank/Cox PH w/ strict S(t)=null beyond maxObservedT and exogenous release_year launch epochs; Aalen-Johansen competing risks + dual anti-immortal-time controls (Mantel-Byar n=98 dated + n=100 midpoint + Simon-Makuch + L=5/10/15/20 yr landmarks, plus exogenous t=0 initial_ownership_regime KM); 3x3 ownership-revocability ratchet (8.3%->85.7%) + View #79 policy overlay + user-utility vs vendor-entity survival; disjoint supply_layer launch deltas w/ negative controls & spam/purge wedges; and left-truncation psi={1,2,5,10} + Manski zombie bounds.
- **Rationale**: Exploratory live SQLite diagnostics proved two severe biases in naive survival tabulations: era_class='pre_ai' contains zero active products by construction, and both perpetual-to-subscription switching (chi2=37.14->3.19 dated / 0.21 midpoint) and end-of-life drm_tethered survival (S(20)=0.84 vs 0.46 offline) are dominated by immortal-time / survivor-migration bias. Separating all five modules with pooledSoftwareSurvivalScore: null delivers rigorous biostatistical inference without mutating certified prerequisite tables or prematurely altering mechanisms.yaml.
- **Affected Files**: `packages/cli/src/software-history.ts`, `content/software/software-survival-and-ownership-regimes.md`

### P10.09-Q2: SQLite View #80 v_software_survival_panel (296 rows, 1:1) & zero-dependency CLI analyzer
- **Recorded**: `2026-12-30T13:13:00Z` · **Reversibility**: `easy`
- **Question**: Should P10.09 append SQLite View #80 v_software_survival_panel (79 -> 80 SQL views / 80 -> 81 JSON exports) alongside bun run analyze:software-history [--json]?
- **Options Considered**:
  - (Recommended) Append SQLite View #80 v_software_survival_panel to packages/cli/src/db-builder.ts (79 -> 80 SQL views / 80 -> 81 JSON exports incl. summary.json, updating packages/cli/test/pipeline.test.ts:146 80 -> 81), projecting exactly 296 rows (1:1 over v_software_product_cohort, zero fan-out, zero synthetic grand-mean row, 0 'other' classifications). Build zero-dependency packages/cli/src/software-history.ts querying v_software_survival_panel, v_software_supply_series, v_digital_ownership_revocation_events, and sources; wire analyze:software-history in packages/cli/src/index.ts and package.json; add pure-math + live-SQLite unit tests in packages/cli/test/software-history.test.ts. **[CHOSEN]**
  - Keep db-builder.ts at 79 SQL views and recompute exogenous launch/ownership classifications ad hoc only inside CLI prose without an Observatory JSON view export.
  - Emit aggregated multi-era summary rows inside a SQL view that mixes strata with different follow-up horizons.
- **Chosen Option**: (Recommended) Append SQLite View #80 v_software_survival_panel to packages/cli/src/db-builder.ts (79 -> 80 SQL views / 80 -> 81 JSON exports incl. summary.json, updating packages/cli/test/pipeline.test.ts:146 80 -> 81), projecting exactly 296 rows (1:1 over v_software_product_cohort, zero fan-out, zero synthetic grand-mean row, 0 'other' classifications). Build zero-dependency packages/cli/src/software-history.ts querying v_software_survival_panel, v_software_supply_series, v_digital_ownership_revocation_events, and sources; wire analyze:software-history in packages/cli/src/index.ts and package.json; add pure-math + live-SQLite unit tests in packages/cli/test/software-history.test.ts.
- **Rationale**: Mirrors P8.05 (View #69) and P9.05 (View #73): a 1:1 296-row SQLite view with zero fan-out and zero 'other' classifications directly powers Observatory Lens 12 and keeps all exogenous t=0 covariates auditable in pure SQL without mixing follow-up horizons.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/src/software-history.ts`, `packages/cli/src/index.ts`, `package.json`, `packages/cli/test/software-history.test.ts`, `packages/cli/test/pipeline.test.ts`

### P10.09-Q3: Zero-auth Adapter #79 (software-survival-methodology.ts) over 40 DOI-locked OpenAlex CC0 works & providers.yaml #81
- **Recorded**: `2026-12-30T13:13:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.09 ingest, verify, cache, and replay the primary biostatistics, survival-econometrics, industry-shakeout, and software-ecosystem longevity literature while avoiding 4 canonical overlaps, 1 caught wrong-paper DOI trap, and 4 HTTP-404 JSTOR DOIs?
- **Options Considered**:
  - (Recommended) Register providers.yaml #81 (software-survival-methodology-sources, 80 -> 81, preserving YAML comments), add pacing { minIntervalMs: 150, maxConcurrent: 2 }, and build zero-auth Adapter #79 (packages/pipeline/src/adapters/software-survival-methodology.ts, p1009- cache slugs, reusing parseOpenAlexHistoryWork) fetching 40/40 direct DOI-locked OpenAlex CC0-1.0 works (1958-2019, 207,904 live citations, mean 5,197.6, dup_urls = 4 exact, local_path: null pending Wave 2) + 1 PRISMA paper_10 log (188 -> 189), mechanically banning companyfacts, 1 wrong-paper DOI trap (10.1007/s10664-019-09686-w), 4 HTTP-404 JSTOR DOIs, and 4 canonical overlaps, with 0-diff offline replay. **[CHOSEN]**
  - Reuse src-p1003..p1008-* inside Finding #109 without a dedicated methodology adapter, forfeiting foundational survival-analysis/shakeout citations and risking cross-step source-isolation bleed.
  - Scrape paywalled publisher pages (JASA, Biometrika, Econometrica, AER, RAND), incurring avoidable WAF-403 null SHAs.
- **Chosen Option**: (Recommended) Register providers.yaml #81 (software-survival-methodology-sources, 80 -> 81, preserving YAML comments), add pacing { minIntervalMs: 150, maxConcurrent: 2 }, and build zero-auth Adapter #79 (packages/pipeline/src/adapters/software-survival-methodology.ts, p1009- cache slugs, reusing parseOpenAlexHistoryWork) fetching 40/40 direct DOI-locked OpenAlex CC0-1.0 works (1958-2019, 207,904 live citations, mean 5,197.6, dup_urls = 4 exact, local_path: null pending Wave 2) + 1 PRISMA paper_10 log (188 -> 189), mechanically banning companyfacts, 1 wrong-paper DOI trap (10.1007/s10664-019-09686-w), 4 HTTP-404 JSTOR DOIs, and 4 canonical overlaps, with 0-diff offline replay.
- **Rationale**: Direct zero-credit OpenAlex CC0 /works/W... calls avoid paywall WAF-403 null SHAs, yield 40/40 verified lowercase 64-hex SHA-256 digests with 0 URL collisions (dup_urls = 4 exact), lock out caught wrong-paper and 404 DOI traps, preserve authentic 1958-2019 dates via HISTORICAL_DATE_FLOOR = '1900-01-01', and keep V02 offline replay deterministic across all 79 adapters.
- **Affected Files**: `packages/pipeline/src/adapters/software-survival-methodology.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/software-survival-methodology.test.ts`, `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P10.09-Q4: Six-pillar steelmanned counter-evidence & bidirectional 2027-2035 falsification matrix
- **Recorded**: `2026-12-30T13:13:00Z` · **Reversibility**: `easy`
- **Question**: What statistical, selection-bias, and economic critiques must bound P10.09's survival curves and revocability-ratchet findings so Paper X never over-claims causal mortality compression or ignores legitimate cloud/SaaS benefits?
- **Options Considered**:
  - (Recommended) Embed six steelmanned counter-evidence pillars (left-truncation & notability bias, informative censoring / M&A competing risks / zombie ambiguity, small-sample short <=4 yr follow-up & non-PH, legitimate cloud/subscription welfare gains, registry-level OSS abandonment vs. curated landmarks, supply-surge vs. commercial-survival separation) plus a bidirectional 2027-2035 falsification matrix in both analyze:software-history (H1-H5) and the 10-section monograph with strict non-investment-advice framing. **[CHOSEN]**
  - Claim 2022-2026 AI-era software dies 7x faster than 1980s software using unadjusted dead lifespans (1.80 yr vs. 12.81 yr) without left-truncation bounds.
  - Claim perpetual-to-subscription switching causes higher survival (+57.7 pp) without Mantel-Byar time-varying adjustment.
- **Chosen Option**: (Recommended) Embed six steelmanned counter-evidence pillars (left-truncation & notability bias, informative censoring / M&A competing risks / zombie ambiguity, small-sample short <=4 yr follow-up & non-PH, legitimate cloud/subscription welfare gains, registry-level OSS abandonment vs. curated landmarks, supply-surge vs. commercial-survival separation) plus a bidirectional 2027-2035 falsification matrix in both analyze:software-history (H1-H5) and the 10-section monograph with strict non-investment-advice framing.
- **Rationale**: Satisfies AGENTS.md §4's anti-survivorship, left-truncation, non-investment-advice, and bidirectional-falsification mandates while steelmanning the strongest statistical objections directly against our own curated cohort (n = 296).
- **Affected Files**: `packages/cli/src/software-history.ts`, `content/software/software-survival-and-ownership-regimes.md`, `data/synthesis/findings.jsonl`

### P10.09-Q5: Cross-phase zero-diff isolation, Validator Pass 4ca, Paper XII Finding #109 & 10-section monograph
- **Recorded**: `2026-12-30T13:13:00Z` · **Reversibility**: `easy`
- **Question**: How should P10.09 lock provenance isolation (40/40 src-p1009-oa-*), view parity (80 SQL / 81 JSON views), companyfacts & non-investment-advice hygiene, and monograph completeness mechanically in CI while handing off cleanly to P10.10, P11.03/P11.07, and P12.11?
- **Options Considered**:
  - (Recommended) Append Validator Pass 4ca directly after Pass 4bz (6 mechanical guards + >= 8 negative test assertions in pipeline.test.ts + viewsWritten.length === 81 & v_software_survival_panel.json 296-row 0-'other' check), author the 10-section SQLite- and analyze:software-history-anchored monograph content/software/software-survival-and-ownership-regimes.md (>= 8,000 bytes), append Paper XII Finding #109 (empirical_law, strictly 40/40 src-p1009-oa-* isolated, 108 -> 109), hand off to P10.10/P11.03/P11.07/P12.11, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.09 [x]) in Tick 2. **[CHOSEN]**
  - Skip Validator Pass 4ca because P10.09 is a [THEORY] step.
  - Cite src-p1001..p1008-* directly inside Finding #109, risking cross-adapter replay drift.
- **Chosen Option**: (Recommended) Append Validator Pass 4ca directly after Pass 4bz (6 mechanical guards + >= 8 negative test assertions in pipeline.test.ts + viewsWritten.length === 81 & v_software_survival_panel.json 296-row 0-'other' check), author the 10-section SQLite- and analyze:software-history-anchored monograph content/software/software-survival-and-ownership-regimes.md (>= 8,000 bytes), append Paper XII Finding #109 (empirical_law, strictly 40/40 src-p1009-oa-* isolated, 108 -> 109), hand off to P10.10/P11.03/P11.07/P12.11, and update ATTRIBUTION.md, AGENTS.md §6, and ROADMAP.md (P10.09 [x]) in Tick 2.
- **Rationale**: Mirrors P10.01-P10.08 isolation and P9.05 Pass 4bp: guarantees 0 cross-phase adapter replay drift across all 78 prior adapters, 40/40 Wave 2 digest linkage, and mechanical CI enforcement of hygiene, non-investment-advice, and prerequisite non-regression.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/software/software-survival-and-ownership-regimes.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

