# Phase 10 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `5` across `1` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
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

