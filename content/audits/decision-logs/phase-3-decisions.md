# Phase 3 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `43` across `14` step(s) · **User Overrides Applied**: `1` · **Schema-Impacting Choices**: `0`  
> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase 3 execution is recorded here with all options considered, the auto-selected `(Recommended)` choice, and its scientific rationale. Reply on the Phase 3 Gmail thread with `OVERRIDE <STEP_ID>: <instruction>` or `REDO <STEP_ID>` to revise any choice.

## `P3.01` (4 decisions)

### P3.01-Q1: we structure the schema for data/corpora/directories/openalex-field-stats.jsonl so it cleanly
- **Recorded**: `2026-12-25T06:30:40Z` · **Reversibility**: `moderate`
- **Question**: How should we structure the schema for data/corpora/directories/openalex-field-stats.jsonl so it cleanly stores 26-field OA/closed, license, oa_status, and 2010-2026 annual curves?
- **Options Considered**:
  - (Recommended) Add a dedicated typed OpenAlexFieldStatSchema for openalex_field_stats (explicit SQL-queryable counts for all_time, pre_2022_cleanroom, and 2010-2026 annual curves, OA vs. closed, permissive/restricted/unlicensed OA, oa_status, has_fulltext, and prose-type counts), leaving SubProviderRecordSchema clean for CORE and Scolary **[CHOSEN]**
  - Extend SubProviderRecordSchema with optional nullable OpenAlex columns so core_data_providers, scolary_tools, and openalex_field_stats share one polymorphic schema
  - Keep SubProviderRecordSchema strictly unchanged and pack OA, license, and 2010-2026 year slices into category/record_id strings using only metadata_count and fulltext_count
- **Chosen Option**: (Recommended) Add a dedicated typed OpenAlexFieldStatSchema for openalex_field_stats (explicit SQL-queryable counts for all_time, pre_2022_cleanroom, and 2010-2026 annual curves, OA vs. closed, permissive/restricted/unlicensed OA, oa_status, has_fulltext, and prose-type counts), leaving SubProviderRecordSchema clean for CORE and Scolary
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/directories/openalex-field-stats.jsonl`

### P3.01-Q2: we map the 26 OpenAlex fields (plus 18.3M unclassified
- **Recorded**: `2026-12-25T06:31:24Z` · **Reversibility**: `easy`
- **Question**: How should we map the 26 OpenAlex fields (plus 18.3M unclassified works) onto the 28 canonical fields in fields.yaml when emitting field-token-stock.jsonl?
- **Options Considered**:
  - (Recommended) Exact 100% disjoint partition with zero double-counting in field-token-stock.jsonl: 20 fields 1:1; roll up OpenAlex 29+34+35+36 -> field/health-professions; split 3308 (Law) -> field/law-governance & rest of 33 -> field/social-sciences; split 1712 (Software) -> field/software-engineering & rest of 17 -> field/computer-science (deferring field/cybersecurity to P3.04/P3.11 rather than guessing); and map primary_topic:null unclassified works -> field/general-multidisciplinary (while openalex-field-stats.jsonl keeps all 26 raw OpenAlex fields + unclassified separately)
  - Strict field-level rollup only (no subfield splits): 20 fields 1:1; 29+34+35+36 -> field/health-professions; all of 17 -> field/computer-science; all of 33 -> field/social-sciences; unclassified -> field/general-multidisciplinary (leaving law-governance, software-engineering, and cybersecurity without OpenAlex rows until P3.11)
  - Split Law only (3308 -> field/law-governance) while keeping all of Field 17 -> field/computer-science (since academic CS papers span software and security broadly), rolling up 29+34+35+36 -> field/health-professions, and mapping unclassified -> field/general-multidisciplinary
- **Chosen Option**: (Recommended) Exact 100% disjoint partition with zero double-counting in field-token-stock.jsonl: 20 fields 1:1; roll up OpenAlex 29+34+35+36 -> field/health-professions; split 3308 (Law) -> field/law-governance & rest of 33 -> field/social-sciences; split 1712 (Software) -> field/software-engineering & rest of 17 -> field/computer-science (deferring field/cybersecurity to P3.04/P3.11 rather than guessing); and map primary_topic:null unclassified works -> field/general-multidisciplinary (whil...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/openalex.ts`, `data/corpora/directories/openalex-field-stats.jsonl`, `data/corpora/field-token-stock.jsonl`

### P3.01-Q3: For data/corpora/field-token-stock.jsonl, what document-type filter, license source (bestoa vs.
- **Recorded**: `2026-12-25T06:32:53Z` · **Reversibility**: `easy`
- **Question**: For data/corpora/field-token-stock.jsonl, what document-type filter, license source (best_oa vs. primary), and token-per-doc prior should P3.01 apply?
- **Options Considered**:
  - (Recommended) Filter field-token-stock.jsonl to scholarly prose types (article, preprint, review, conference-paper, book-chapter, dissertation, book, report — excluding datasets, paratext, conference abstracts, book reviews, editorials, and 'other'), partition 100% disjointly into 3 access buckets using best_oa_location.license (open_permissive | open_access_restricted | commercial_licensed), and apply SPEC §7.4's uniform full-text paper prior (5,000 low / 8,000 mid / 12,000 high tokens/doc, dedup_state: raw) — keeping both raw total works and works_has_fulltext in openalex-field-stats.jsonl for P3.11 calibration
  - Same 3 disjoint access buckets and 5k/8k/12k uniform prior, but count ALL OpenAlex works (301.5M, including datasets, abstracts, book reviews, and paratext) without a prose-type filter
  - Use prose-type works with primary_location.license (stricter publisher-only license check, ignoring permissive green-repository copies in best_oa_location) and 5k/8k/12k uniform prior
  - Use prose-type works with best_oa_location.license, but apply separate token priors for books/dissertations (e.g., 60k-100k) vs. articles/papers (5k-12k) already in P3.01
- **Chosen Option**: (Recommended) Filter field-token-stock.jsonl to scholarly prose types (article, preprint, review, conference-paper, book-chapter, dissertation, book, report — excluding datasets, paratext, conference abstracts, book reviews, editorials, and 'other'), partition 100% disjointly into 3 access buckets using best_oa_location.license (open_permissive | open_access_restricted | commercial_licensed), and apply SPEC §7.4's uniform full-text paper prior (5,000 low / 8,000 mid / 12,000 high tokens/doc, ...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/field-token-stock.jsonl`

### P3.01-Q4: temporal slices and canonical polish (sources.yaml refresh, Pass 4
- **Recorded**: `2026-12-25T06:33:21Z` · **Reversibility**: `easy`
- **Question**: Which temporal slices and canonical polish (sources.yaml refresh, Pass 4 accounting guard, SQL view, findings logging) should P3.01 include?
- **Options Considered**:
  - (Recommended) Include all_time + pre_2022_cleanroom (<=2022 Low-Background baseline) + 2010-2026 annual curves (~119 cached zero-auth OpenAlex requests, ~$0.012 of the $0.10/day free budget, with optional OPENALEX_API_KEY hook), refresh src/openalex counts in data/corpora/sources.yaml, add a mechanical Pass 4 arithmetic invariant in validator.ts + SQL view v_openalex_field_supply in db-builder.ts, and log verified findings to data/synthesis/findings.jsonl if Stage 3-4 uncovers major anomalies **[CHOSEN]**
  - Include all_time + 2010-2026 annual curves only (skip pre_2022_cleanroom rows and skip SQL view / sources.yaml updates until P3.11)
  - Include all_time + pre_2022_cleanroom + 2010-2026 annual curves (with validator Pass 4 invariant and sources.yaml refresh), but defer SQL views and findings.jsonl logging to P3.11/P3.12
- **Chosen Option**: (Recommended) Include all_time + pre_2022_cleanroom (<=2022 Low-Background baseline) + 2010-2026 annual curves (~119 cached zero-auth OpenAlex requests, ~$0.012 of the $0.10/day free budget, with optional OPENALEX_API_KEY hook), refresh src/openalex counts in data/corpora/sources.yaml, add a mechanical Pass 4 arithmetic invariant in validator.ts + SQL view v_openalex_field_supply in db-builder.ts, and log verified findings to data/synthesis/findings.jsonl if Stage 3-4 uncovers major anomalies
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/sources.yaml`, `data/synthesis/findings.jsonl`

## `P3.02` (4 decisions)

### P3.02-Q1: https://core.ac.uk/data-providers is now behind a Cloudflare Managed Challenge while
- **Recorded**: `2026-12-25T07:03:25Z` · **Reversibility**: `easy` · **User Override Applied**
- **Question**: Since https://core.ac.uk/data-providers is now behind a Cloudflare Managed Challenge while CORE's official REST API v3 is open (100 tokens/day anonymous, 1,000-5,000/day with a free CORE_API_KEY), how should P3.02 ingest the CORE 16,260 provider directory?
- **Options Considered**:
  - (Recommended) Build the dual-mode official adapter (API v3 full scroll with CORE_API_KEY + local user-saved __NEXT_DATA__ HTML/JSON snapshot import + zero-auth /stats enrichment), and I will either add a free CORE_API_KEY to .env or save core.ac.uk/data-providers from my browser into .cache/raw/core-ac-uk/ before live ingest
  - Run zero-auth CORE API v3 now within the 100 tokens/day anonymous cap (global /aggregate country & software distributions + top 30-50 scholarly hubs via /v3/data-providers/{id} & /stats), while keeping full 16,260 scroll & __NEXT_DATA__ parsing ready for when CORE_API_KEY is added later
  - Use OpenAlex CC0 /sources?filter=type:repository (all ~5,000-10,000 global open repositories zero-auth) as a complementary zero-auth repository census alongside zero-auth CORE API v3 top-hub /stats enrichment
- **Chosen Option**: I already have downloaded the page with list of all 16260 providers it’s in Downloads folder, for any additional info u can use zero-auth or any other public sources related to them, I don’t have any of their API key
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.02; user applied custom/non-recommended direction.
- **Affected Files**: `packages/pipeline/src/adapters/core-providers.ts`, `data/corpora/directories/core-data-providers.jsonl`, `data/corpora/field-token-stock.jsonl`

### P3.02-Q2: we extend SubProviderRecordSchema for the 16,260 CORE providers in
- **Recorded**: `2026-12-25T07:07:13Z` · **Reversibility**: `moderate`
- **Question**: How should we extend SubProviderRecordSchema for the 16,260 CORE providers in data/corpora/directories/core-data-providers.jsonl?
- **Options Considered**:
  - (Recommended) Extend SubProviderRecordSchema with 3 nullable fields (latitude, longitude, doi_count — preserving all 12,269 geo coordinates and API v3 countDoi while remaining 100% backward-compatible with P3.03 Scolary), and deterministically classify category on CORE rows (global_or_subject_hub | institutional_repository | journal_or_ojs_portal | other_provider) **[CHOSEN]**
  - Extend SubProviderRecordSchema with nullable latitude, longitude, and doi_count, but leave category: null on CORE rows (avoiding any heuristic provider classification)
  - Keep SubProviderRecordSchema strictly unchanged (dropping lat/lon and countDoi, storing only the existing 15 columns)
- **Chosen Option**: (Recommended) Extend SubProviderRecordSchema with 3 nullable fields (latitude, longitude, doi_count — preserving all 12,269 geo coordinates and API v3 countDoi while remaining 100% backward-compatible with P3.03 Scolary), and deterministically classify category on CORE rows (global_or_subject_hub | institutional_repository | journal_or_ojs_portal | other_provider)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/directories/core-data-providers.jsonl`

### P3.02-Q3: How many major scholarly hubs should P3.02 enrich via
- **Recorded**: `2026-12-25T07:09:40Z` · **Reversibility**: `easy`
- **Question**: How many major scholarly hubs should P3.02 enrich via zero-auth CORE API v3 /v3/data-providers/{id}/stats (which allows 10 requests per 10-minute window without an API key)?
- **Options Considered**:
  - (Recommended) Enrich the curated Top-10 global scholarly mega-hubs via zero-auth CORE API v3 /stats in a single 10-token window (#144 arXiv, #150 PMC, #4786 Crossref, #645 DOAJ, #324 Zenodo, #2973 HAL, #145 CiteSeerX, #4656 Europe PMC, #160 PhilPapers, #151 NASA NTRS — finishes in ~5 seconds, cached for 0-req offline replay, with automatic expansion if CORE_API_KEY is ever set) **[CHOSEN]**
  - Enrich Top-20 global + university mega-hubs across two 10-minute zero-auth windows (adds #636 CERN, #14247 OSTI, #5973 SciELO, #1941 Redalyc, #178 DSpace@MIT, #660 Harvard DASH, #183 UC eScholarship, #88 Oxford ORA, #27 Cambridge Apollo, #432 Munich RePEc — takes ~11 minutes total)
  - Skip live API v3 /stats enrichment for now and ingest only the 16,260 directory metadata rows from the downloaded HTML snapshot
- **Chosen Option**: (Recommended) Enrich the curated Top-10 global scholarly mega-hubs via zero-auth CORE API v3 /stats in a single 10-token window (#144 arXiv, #150 PMC, #4786 Crossref, #645 DOAJ, #324 Zenodo, #2973 HAL, #145 CiteSeerX, #4656 Europe PMC, #160 PhilPapers, #151 NASA NTRS — finishes in ~5 seconds, cached for 0-req offline replay, with automatic expansion if CORE_API_KEY is ever set)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/core-providers.ts`, `data/corpora/directories/core-data-providers.jsonl`, `data/corpora/field-token-stock.jsonl`

### P3.02-Q4: P3.02 populate data/corpora/field-token-stock.jsonl (avoiding double-counting against OpenAlex) and what
- **Recorded**: `2026-12-25T07:10:30Z` · **Reversibility**: `easy`
- **Question**: How should P3.02 populate data/corpora/field-token-stock.jsonl (avoiding double-counting against OpenAlex) and what validator/SQL-view polish should we add?
- **Options Considered**:
  - (Recommended) Emit 1 global src/core-ac-uk triangulation row into field-token-stock.jsonl (field/general-multidisciplinary, access_bucket: open_access_restricted, dedup_state: raw, anchored to CORE's published free full-text corpus so P3.11 contrasts CORE's multi-repo ceiling vs. OpenAlex's 71.8M has_fulltext without sub-vs-total double-counting), keep per-hub verified /stats counts cleanly in core-data-providers.jsonl, add Pass 4j validator guards (lat/lon bounds, fulltext <= metadata, unique external_id) and SQL view v_core_provider_concentration, and log verified anomalies to findings.jsonl
  - Emit only verified API v3 /stats mega-hub full-text counts into field-token-stock.jsonl (mapping domain-pure hubs like #150 PMC -> field/medicine and #160 PhilPapers -> field/arts-humanities, plus remaining hubs -> field/general-multidisciplinary) without a global CORE-wide aggregate row
  - Leave field-token-stock.jsonl untouched in P3.02 (storing all 16,260 providers + Top-10 /stats strictly in core-data-providers.jsonl and deferring CORE token-stock triangulation to P3.11)
- **Chosen Option**: (Recommended) Emit 1 global src/core-ac-uk triangulation row into field-token-stock.jsonl (field/general-multidisciplinary, access_bucket: open_access_restricted, dedup_state: raw, anchored to CORE's published free full-text corpus so P3.11 contrasts CORE's multi-repo ceiling vs. OpenAlex's 71.8M has_fulltext without sub-vs-total double-counting), keep per-hub verified /stats counts cleanly in core-data-providers.jsonl, add Pass 4j validator guards (lat/lon bounds, fulltext <= metadata, uniqu...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/field-token-stock.jsonl`

## `P3.03` (3 decisions)

### P3.03-Q1: we store the rich Astro island fields (description, isOpenSource,
- **Recorded**: `2026-12-25T15:03:33Z` · **Reversibility**: `moderate`
- **Question**: How should we store the rich Astro island fields (description, isOpenSource, fieldOfScience, listedSince) for all 335 tools in data/corpora/directories/scolary-tools.jsonl?
- **Options Considered**:
  - (Recommended) Add 2 optional nullable columns to SubProviderRecordSchema (description and is_open_source, defaulting to null for 100% backward compatibility with CORE's 16,260 rows) so Scolary's tool descriptions, open-source flags, workflow categories, and fieldOfScience tags are preserved natively in SQLite and Parquet **[CHOSEN]**
  - Keep SubProviderRecordSchema strictly unchanged and store only the existing fields (slug, name, category, is_free, scolary URL, and fieldOfScience inside institution_name — dropping description and isOpenSource)
  - Introduce a separate dedicated ScolaryToolSchema for scolary_tools instead of sharing SubProviderRecordSchema
- **Chosen Option**: (Recommended) Add 2 optional nullable columns to SubProviderRecordSchema (description and is_open_source, defaulting to null for 100% backward compatibility with CORE's 16,260 rows) so Scolary's tool descriptions, open-source flags, workflow categories, and fieldOfScience tags are preserved natively in SQLite and Parquet
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.03; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/directories/scolary-tools.jsonl`

### P3.03-Q2: P3.03 handle the live preprint/repository/bio-bank counts across adapters, sources.yaml,
- **Recorded**: `2026-12-25T15:05:25Z` · **Reversibility**: `easy`
- **Question**: How should P3.03 handle the live preprint/repository/bio-bank counts across adapters, sources.yaml, and field-token-stock.jsonl?
- **Options Considered**:
  - (Recommended) Refresh all 6 live source entries in data/corpora/sources.yaml (src/scolary-directory, src/arxiv, src/pubmed-pmc, src/biorxiv-medrxiv-chemrxiv, src/zenodo-hal-openaire, src/bio-sequence-banks — preserving YAML comments and noting BASE's Anubis PoW gate) AND emit 5 audited repository-level triangulation rows into data/corpora/field-token-stock.jsonl so P3.11 can query arXiv, PMC-OA, bioRxiv/medRxiv/ChemRxiv, Zenodo/HAL/DOAJ, and GenBank/UniProt/PDB directly in SQLite **[CHOSEN]**
  - Update only ROADMAP.md's exact target files (scolary-tools.jsonl + sources.yaml + sources.jsonl) and defer specialized arXiv/PMC/bio-bank field-token-stock rows to P3.11
  - Build two separate adapters — scolary (335 Astro tools only) and scholarly-banks (live arXiv/PMC/bioRxiv/Zenodo/HAL/DOAJ/PDB/UniProt/GenBank counts -> sources.yaml & field-token-stock.jsonl) — rather than combining both inside packages/pipeline/src/adapters/scolary.ts
- **Chosen Option**: (Recommended) Refresh all 6 live source entries in data/corpora/sources.yaml (src/scolary-directory, src/arxiv, src/pubmed-pmc, src/biorxiv-medrxiv-chemrxiv, src/zenodo-hal-openaire, src/bio-sequence-banks — preserving YAML comments and noting BASE's Anubis PoW gate) AND emit 5 audited repository-level triangulation rows into data/corpora/field-token-stock.jsonl so P3.11 can query arXiv, PMC-OA, bioRxiv/medRxiv/ChemRxiv, Zenodo/HAL/DOAJ, and GenBank/UniProt/PDB directly in SQLite
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.03; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/sources.yaml`, `data/corpora/field-token-stock.jsonl`, `packages/pipeline/src/adapters/scolary.ts`, `ROADMAP.md`

### P3.03-Q3: P3.03 calibrate doccount and token bounds for src/bio-sequence-banks given
- **Recorded**: `2026-12-25T15:07:53Z` · **Reversibility**: `easy`
- **Question**: How should P3.03 calibrate doc_count and token bounds for src/bio-sequence-banks given GenBank Release 275.0's 9.99T traditional bases + 57.75T WGS/TSA/TLS bases (67.74T total bp), UniProtKB's 154.2M proteins, RCSB PDB's 265k experimental structures, and AlphaFold DB's >200M synthetic predictions?
- **Options Considered**:
  - (Recommended) Calibrate src/bio-sequence-banks strictly on experimental/curated sequences (425.32M entries = 270.83M traditional GenBank [9.99T bases] + 154.22M UniProtKB [~51B AA] + 265,176 experimental PDB structures, excluding synthetic AlphaFold DB predictions from Wave 1 doc counts) with 1.7T / 5.0T / 15.0T token bounds, while documenting GenBank's 6.90B WGS/TSA/TLS assemblies (57.75T extra bases -> 67.74T total bp) and AlphaFold DB (>200M) explicitly in notes and findings.jsonl **[CHOSEN]**
  - Include full GenBank WGS/TSA/TLS assemblies in doc_count and token bounds (7.32B experimental entries, 67.74T DNA bases -> 11.3T low / 22.6T mid / 67.8T high tokens at 6-mer / 3-bp / 1-bp tokenizers)
  - Keep curated traditional GenBank + UniProt + PDB + AlphaFold DB combined (639.3M entries) with 1.7T / 5.0T / 15.0T token bounds
- **Chosen Option**: (Recommended) Calibrate src/bio-sequence-banks strictly on experimental/curated sequences (425.32M entries = 270.83M traditional GenBank [9.99T bases] + 154.22M UniProtKB [~51B AA] + 265,176 experimental PDB structures, excluding synthetic AlphaFold DB predictions from Wave 1 doc counts) with 1.7T / 5.0T / 15.0T token bounds, while documenting GenBank's 6.90B WGS/TSA/TLS assemblies (57.75T extra bases -> 67.74T total bp) and AlphaFold DB (>200M) explicitly in notes and findings.jsonl
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.03; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/scolary.ts`, `data/corpora/directories/scolary-tools.jsonl`, `data/corpora/sources.yaml`

## `P3.04` (3 decisions)

### P3.04-Q1: stack-exchange.ts allocate its zero-auth Stack Exchange API v2.3 budget
- **Recorded**: `2026-12-25T18:55:31Z` · **Reversibility**: `easy`
- **Question**: How should stack-exchange.ts allocate its zero-auth Stack Exchange API v2.3 budget (~283 remaining requests today out of 300/day)?
- **Options Considered**:
  - (Recommended) Monthly Stack Overflow questions (2015-01 to 2026-11 = 143 reqs) + Quarterly Stack Overflow answers (2015-Q1 to 2026-Q3 plus 2026-10/11 = 49 reqs) + Annual cross-domain controls across 4 sibling sites (math, physics, security, cooking, 2015-2026 = 48 reqs) + 5 site /info snapshots = 245 requests (fits cleanly inside today's ~283 anonymous quota and proves the Code > Security > Math > Physics > Cooking collapse gradient) **[CHOSEN]**
  - Quarterly resolution 2015-2021 + Monthly resolution 2022-2026 for Stack Overflow questions AND answers (~175 reqs) + Annual 2015-2026 across 4 sibling sites (48 reqs) + 5 /info = ~228 requests (full monthly Q+A detail around the Nov 2022 ChatGPT inflection with wider quota margin)
  - Stack Overflow questions only (2015-01 to 2026-11 = 143 reqs) + quarterly answers (48 reqs) + 1 /info = 192 requests (skip sibling control communities)
- **Chosen Option**: (Recommended) Monthly Stack Overflow questions (2015-01 to 2026-11 = 143 reqs) + Quarterly Stack Overflow answers (2015-Q1 to 2026-Q3 plus 2026-10/11 = 49 reqs) + Annual cross-domain controls across 4 sibling sites (math, physics, security, cooking, 2015-2026 = 48 reqs) + 5 site /info snapshots = 245 requests (fits cleanly inside today's ~283 anonymous quota and proves the Code > Security > Math > Physics > Cooking collapse gradient)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.04; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/software-heritage.ts`, `packages/pipeline/src/adapters/stack-exchange.ts`, `data/corpora/field-token-stock.jsonl`, `data/geopolitics/sociology-indicators.jsonl`

### P3.04-Q2: we extend SociologyIndicatorSchema (data/geopolitics/sociology-indicators.jsonl) to cleanly store both raw
- **Recorded**: `2026-12-25T19:39:22Z` · **Reversibility**: `moderate`
- **Question**: How should we extend SociologyIndicatorSchema (data/geopolitics/sociology-indicators.jsonl) to cleanly store both raw Stack Exchange Q&A counts, normalized collapse indices across 5 communities, and GitHub's 2017-2026 annual public repo surge?
- **Options Considered**:
  - (Recommended) Add optional nullable segment (e.g., 'stackoverflow', 'math.stackexchange', 'physics.stackexchange', 'security.stackexchange', 'cooking.stackexchange', 'github') and 3 explicit count metrics ('human_qa_questions_count', 'human_qa_answers_count', 'public_code_repos_created') to SociologyIndicatorSchema alongside 'human_qa_influx_index' (2022 baseline = 100), keeping 100% backward compatibility with P3.06 Cloudflare Radar **[CHOSEN]**
  - Keep SociologyIndicatorSchema enum strictly unchanged (emit only 'human_qa_influx_index' with platform encoded inside unit, e.g., 'index_2022_10_100_stackoverflow', omitting raw question/answer and GitHub annual repo counts from sociology_indicators)
  - Add optional nullable segment only, keeping metric_name restricted to 'human_qa_influx_index' (emitting normalized index values only, no raw counts in sociology_indicators)
- **Chosen Option**: (Recommended) Add optional nullable segment (e.g., 'stackoverflow', 'math.stackexchange', 'physics.stackexchange', 'security.stackexchange', 'cooking.stackexchange', 'github') and 3 explicit count metrics ('human_qa_questions_count', 'human_qa_answers_count', 'public_code_repos_created') to SociologyIndicatorSchema alongside 'human_qa_influx_index' (2022 baseline = 100), keeping 100% backward compatibility with P3.06 Cloudflare Radar
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.04; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/geopolitics/sociology-indicators.jsonl`

### P3.04-Q3: P3.04 calibrate code/Q&A token bounds for Software Heritage (32.20B
- **Recorded**: `2026-12-25T19:39:48Z` · **Reversibility**: `easy`
- **Question**: How should P3.04 calibrate code/Q&A token bounds for Software Heritage (32.20B unique blobs), GitHub (308.6M public repos + 2017-2026 annual surge), and Stack Exchange (60.35M SO posts)?
- **Options Considered**:
  - (Recommended) Calibrate src/software-heritage on BigCode/The Stack v2 effective code-blob yields (50/150/310 tokens per raw SWH blob across 32.20B exact-dedup blobs -> 1.61T / 4.83T / 9.98T tokens, avoiding naive 64T binary-asset inflation), calibrate src/github (308.6M public repos + full 2017-2026 annual creation curve -> 1.08T / 4.01T / 12.04T) and src/stack-exchange (60.35M SO questions+answers -> 15.1B / 25.3B / 39.2B) in both field-token-stock.jsonl and sources.yaml, add SQL view v_human_qa_collapse, and log verified findings to findings.jsonl
  - Emit only src/software-heritage and src/stack-exchange into field-token-stock.jsonl (skip GitHub 2017-2026 annual repo creation curve and leave src/github at its 420M total-repo seed in sources.yaml)
  - Apply uniform SPEC §7.4 1k/2k/3k tokens/file directly to Software Heritage's 32.20B blobs (32.2T / 64.4T / 96.6T raw ceiling including non-code assets) and defer binary/code filtering to P3.11
- **Chosen Option**: (Recommended) Calibrate src/software-heritage on BigCode/The Stack v2 effective code-blob yields (50/150/310 tokens per raw SWH blob across 32.20B exact-dedup blobs -> 1.61T / 4.83T / 9.98T tokens, avoiding naive 64T binary-asset inflation), calibrate src/github (308.6M public repos + full 2017-2026 annual creation curve -> 1.08T / 4.01T / 12.04T) and src/stack-exchange (60.35M SO questions+answers -> 15.1B / 25.3B / 39.2B) in both field-token-stock.jsonl and sources.yaml, add SQL view v_huma...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.04; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/software-heritage.ts`, `packages/pipeline/src/adapters/stack-exchange.ts`, `data/corpora/field-token-stock.jsonl`, `data/geopolitics/sociology-indicators.jsonl`

## `P3.05` (3 decisions)

### P3.05-Q1: we store the 131-crawl Common Crawl monthly page, domain,
- **Recorded**: `2026-12-25T20:07:25Z` · **Reversibility**: `moderate`
- **Question**: How should we store the 131-crawl Common Crawl monthly page, domain, fetch-status (`robots.txt` denied/skipped), and language telemetry?
- **Options Considered**:
  - (Recommended) Add a dedicated `common_crawl_stats` table (`data/corpora/directories/common-crawl-stats.jsonl`, schema `CommonCrawlStatSchema`, mirroring `P3.01` `openalex_field_stats`) storing all 131 crawls with flat numeric page/URL/digest/domain/fetch-status/language columns, PLUS aggregate token-stock rows in `field_token_stock` and attrition curves in `sociology_indicators` **[CHOSEN]**
  - Keep existing 54 tables unchanged — fold Common Crawl fetch-denied and page counts into `sociology_indicators` and emit only summary snapshots in `field_token_stock`
  - Add `common_crawl_stats` AND a separate `common_crawl_languages` long table (~13k rows across all 131 crawls x languages)
- **Chosen Option**: (Recommended) Add a dedicated `common_crawl_stats` table (`data/corpora/directories/common-crawl-stats.jsonl`, schema `CommonCrawlStatSchema`, mirroring `P3.01` `openalex_field_stats`) storing all 131 crawls with flat numeric page/URL/digest/domain/fetch-status/language columns, PLUS aggregate token-stock rows in `field_token_stock` and attrition curves in `sociology_indicators`
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.05; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/directories/common-crawl-stats.jsonl`

### P3.05-Q2: data-provenance.ts structure the two live Data Provenance Initiative streams
- **Recorded**: `2026-12-25T20:09:32Z` · **Reversibility**: `easy`
- **Question**: How should `data-provenance.ts` structure the two live Data Provenance Initiative streams (`arXiv:2407.14933` `robots.txt`/ToS attrition and `dataprovenance.org/data_summaries.csv` ~3,918 dataset audits)?
- **Options Considered**:
  - (Recommended) Ingest BOTH live `arXiv:2407.14933` Consent-in-Crisis `robots.txt`/ToS attrition & per-crawler asymmetry AND live aggregated license-use/synthetic-share metrics parsed from `dataprovenance.org/data_summaries.csv` (~3,918 datasets) into `sociology_indicators` (keeping `usage_evidence` strictly for `P3.09` and keeping total tables at 55) **[CHOSEN]**
  - Also add a dedicated `dpi_dataset_audits` directory table storing all ~3,918 individual dataset audit rows from `data_summaries.csv` alongside the `sociology_indicators` attrition curves
  - Scope `data-provenance.ts` strictly to `arXiv:2407.14933` `robots.txt`/ToS attrition curves and skip parsing `data_summaries.csv` until `P3.09`
- **Chosen Option**: (Recommended) Ingest BOTH live `arXiv:2407.14933` Consent-in-Crisis `robots.txt`/ToS attrition & per-crawler asymmetry AND live aggregated license-use/synthetic-share metrics parsed from `dataprovenance.org/data_summaries.csv` (~3,918 datasets) into `sociology_indicators` (keeping `usage_evidence` strictly for `P3.09` and keeping total tables at 55)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.05; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/common-crawl.ts`, `packages/pipeline/src/adapters/data-provenance.ts`, `data/corpora/field-token-stock.jsonl`

### P3.05-Q3: we calibrate Common Crawl's token-stock waterfall (field-token-stock.jsonl & sources.yaml)
- **Recorded**: `2026-12-25T20:10:35Z` · **Reversibility**: `easy`
- **Question**: How should we calibrate Common Crawl's token-stock waterfall (`field-token-stock.jsonl` & `sources.yaml`) from the 346.57B cumulative pages / 324.47B unique digests / 106.07B unique URLs?
- **Options Considered**:
  - (Recommended) Emit 3 waterfall rows in `field-token-stock.jsonl` — (1) `2026-12` `exact_dedup` across 324.47B unique digests (200/500/1000 tok -> 64.9T/162.2T/324.5T), (2) `2022-10` `CC-MAIN-2022-40` Pre-Nov-2022 Clean-Room `exact_dedup` baseline, and (3) `2026-12` `quality_filtered` across 106.07B unique URLs calibrated to FineWeb/DCLM yields (150/350/700 tok -> 15.9T/37.1T/74.3T) — and update `src/common-crawl` in `sources.yaml` to 346.57B cumulative pages spanning quality-filtered low (~15.9T) to exact-dedup mid/high (~162.2T/324.5T)
  - Emit only `2026-12` and `2022-10` `quality_filtered` rows calibrated to FineWeb/DCLM yields (~15.9T/37.1T/74.3T) and set `sources.yaml` strictly to quality-filtered tokens
  - Emit a single `2026-12` `raw` row on 346.57B cumulative pages using uniform 300/600/1000 tokens/page (104T/208T/347T)
- **Chosen Option**: (Recommended) Emit 3 waterfall rows in `field-token-stock.jsonl` — (1) `2026-12` `exact_dedup` across 324.47B unique digests (200/500/1000 tok -> 64.9T/162.2T/324.5T), (2) `2022-10` `CC-MAIN-2022-40` Pre-Nov-2022 Clean-Room `exact_dedup` baseline, and (3) `2026-12` `quality_filtered` across 106.07B unique URLs calibrated to FineWeb/DCLM yields (150/350/700 tok -> 15.9T/37.1T/74.3T) — and update `src/common-crawl` in `sources.yaml` to 346.57B cumulative pages spanning quality-filtered low (~15...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.05; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/common-crawl.ts`, `packages/pipeline/src/adapters/data-provenance.ts`, `data/corpora/field-token-stock.jsonl`

## `P3.06` (2 decisions)

### P3.06-Q1: we model the Cloudflare Radar 2026, Imperva Bad Bot
- **Recorded**: `2026-12-25T20:25:51Z` · **Reversibility**: `moderate`
- **Question**: How should we model the Cloudflare Radar 2026, Imperva Bad Bot (2018–2025), and C2PA Conformance (445 products) telemetry in the canonical schema?
- **Options Considered**:
  - (Recommended) Keep 55 tables and store all three streams cleanly in `sociology_indicators` by adding 4 additive metric enums (`bad_bot_traffic_share_pct`, `traffic_yoy_growth_pct`, `web_protocol_adoption_pct`, `c2pa_conformant_products_count`) alongside existing `bot_traffic_share_pct` and `ai_crawler_share_pct`, plus a dedicated SQL view `v_bot_internet_telemetry` **[CHOSEN]**
  - Add a new dedicated table `c2pa_products` (445 rows) alongside `sociology_indicators` for Cloudflare/Imperva traffic shares (bringing total tables to 56)
  - Keep `SociologyIndicatorSchema` strictly unchanged and encode only `bot_traffic_share_pct` and `ai_crawler_share_pct` (omitting Imperva bad-bot split, Cloudflare HTML vs. all-HTTP growth divergence, Content-Signals/MCP adoption, and C2PA counts)
- **Chosen Option**: (Recommended) Keep 55 tables and store all three streams cleanly in `sociology_indicators` by adding 4 additive metric enums (`bad_bot_traffic_share_pct`, `traffic_yoy_growth_pct`, `web_protocol_adoption_pct`, `c2pa_conformant_products_count`) alongside existing `bot_traffic_share_pct` and `ai_crawler_share_pct`, plus a dedicated SQL view `v_bot_internet_telemetry`
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.06; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/cloudflare-radar.ts`, `data/geopolitics/sociology-indicators.jsonl`, `data/observations/sources.jsonl`

### P3.06-Q2: we structure the adapter(s) for Cloudflare Radar 2026, Imperva
- **Recorded**: `2026-12-25T20:40:16Z` · **Reversibility**: `easy`
- **Question**: How should we structure the adapter(s) for Cloudflare Radar 2026, Imperva Bad Bot (2018–2025), and C2PA Conformance + optional `CLOUDFLARE_RADAR_TOKEN`?
- **Options Considered**:
  - (Recommended) Consolidate all three streams into `cloudflare-radar.ts` (#30, matching ROADMAP.md): live zero-auth Cloudflare Radar 2026 CC-BY-4.0 JSONs + live `c2pa-org/conformance-public` JSON/PEM + curated primary-cited Imperva 2018–2025 Bad Bot series (each linked to its own `PrimarySource`), plus an optional `CLOUDFLARE_RADAR_TOKEN` Bearer-header hook for live rolling 7-day API enrichment **[CHOSEN]**
  - Split into two adapters: `cloudflare-radar.ts` (Cloudflare + Imperva) and `c2pa-conformance.ts` (C2PA Conforming Products + Trust List)
  - Fetch only live Cloudflare Radar 2026 JSONs in `cloudflare-radar.ts` and hand-append Imperva/C2PA rows directly to `sociology-indicators.jsonl` (not replayable via adapter)
- **Chosen Option**: (Recommended) Consolidate all three streams into `cloudflare-radar.ts` (#30, matching ROADMAP.md): live zero-auth Cloudflare Radar 2026 CC-BY-4.0 JSONs + live `c2pa-org/conformance-public` JSON/PEM + curated primary-cited Imperva 2018–2025 Bad Bot series (each linked to its own `PrimarySource`), plus an optional `CLOUDFLARE_RADAR_TOKEN` Bearer-header hook for live rolling 7-day API enrichment
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.06; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `ROADMAP.md`

## `P3.07` (3 decisions)

### P3.07-Q1: P3.07 Scope (1/3): Which reference pretraining corpora should we
- **Recorded**: `2026-12-25T21:02:28Z` · **Reversibility**: `easy`
- **Question**: P3.07 Scope (1/3): Which reference pretraining corpora should we compile into open-corpus-mixes.jsonl? (Live HTTP 200 arXiv HTML papers & HF cards verified for all 12; Nemotron-CC adds the Wave 1->2 synthetic rewrite bridge & global-unique dedup audit of FineWeb-Edu/DCLM, and OLMo 2 / Dolmino-Mix adds 2025 mid-training annealing ratios.)
- **Options Considered**:
  - (Recommended) 12 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (arXiv:2412.02595, already named in SPEC.md) + OLMo 2 / Dolmino-Mix (arXiv:2501.00656) **[CHOSEN]**
  - 11 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (matches SPEC.md:339 exactly)
  - 10 corpora only: strictly the 10 corpora currently seeded in data/corpora/open-corpora.yaml
- **Chosen Option**: (Recommended) 12 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (arXiv:2412.02595, already named in SPEC.md) + OLMo 2 / Dolmino-Mix (arXiv:2501.00656)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.07; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/open-corpora.yaml`, `SPEC.md`

### P3.07-Q2: P3.07 Schema & Waterfall (2/3): How should we model
- **Recorded**: `2026-12-25T21:04:59Z` · **Reversibility**: `moderate`
- **Question**: P3.07 Schema & Waterfall (2/3): How should we model sub-components, upsampling epochs (0.5x-6.0x), and multi-stage deduplication attrition (e.g., FineWeb 36T->20T->15T vs 4T global; DCLM 240T->3.8T vs 1.0T unique; Common Pile 7.56TB->1.84TB) in OpenCorpusMixSchema?
- **Options Considered**:
  - (Recommended) Extend OpenCorpusMixSchema with optional metadata (component_label, epoch_multiplier, doc_count_millions, raw_size_gb, retention_pct, tokenizer_basis) + record both component mixes AND multi-stage dedup/upsampling waterfall slices (each corpus+version+dedup_state slice summing to 100%) **[CHOSEN]**
  - Extend OpenCorpusMixSchema with optional metadata, but record only the single final release stage per corpus (skip intermediate raw/global-dedup waterfall stages)
  - Keep OpenCorpusMixSchema unchanged (no new fields) and collapse multiple sub-components into one row per component_source_id
- **Chosen Option**: (Recommended) Extend OpenCorpusMixSchema with optional metadata (component_label, epoch_multiplier, doc_count_millions, raw_size_gb, retention_pct, tokenizer_basis) + record both component mixes AND multi-stage dedup/upsampling waterfall slices (each corpus+version+dedup_state slice summing to 100%)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.07; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/open-corpus-mixes.jsonl`, `data/observations/sources.jsonl`

### P3.07-Q3: P3.07 Pipeline & Verification Architecture (3/3): How should we
- **Recorded**: `2026-12-25T21:11:32Z` · **Reversibility**: `moderate`
- **Question**: P3.07 Pipeline & Verification Architecture (3/3): How should we ingest and verify the 12 corpora's E1 tables? (All 12 corpora have live zero-auth HTTP 200 arXiv HTML papers or HF READMEs; bigcode/the-stack-v2 HF card is 401-gated so we use its open arXiv:2402.19173 paper instead.)
- **Options Considered**:
  - (Recommended) Build zero-auth adapter open-corpora-cards (#31, matching SPEC.md:878) that fetches & SHA-256-caches all HTTP 200 arXiv HTML papers & HF READMEs, deterministically parses/verifies all E1 tables (0-diff offline replay), adds Pass 4m share-sum & waterfall validation, and adds SQL view v_open_corpus_waterfall **[CHOSEN]**
  - Build open-corpora-cards adapter + Pass 4m validator, but skip adding a new SQL view
  - Hand-curate static data/corpora/open-corpus-mixes.jsonl directly without an ingestion adapter or cached primary paper hashes
- **Chosen Option**: (Recommended) Build zero-auth adapter open-corpora-cards (#31, matching SPEC.md:878) that fetches & SHA-256-caches all HTTP 200 arXiv HTML papers & HF READMEs, deterministically parses/verifies all E1 tables (0-diff offline replay), adds Pass 4m share-sum & waterfall validation, and adds SQL view v_open_corpus_waterfall
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.07; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/open-corpus-mixes.jsonl`, `SPEC.md`

## `P3.08` (3 decisions)

### P3.08-Q1: P3.08 Source Registry Scope (1/3): Currently sources.yaml bundles HathiTrust
- **Recorded**: `2026-12-25T21:36:00Z` · **Reversibility**: `easy`
- **Question**: P3.08 Source Registry Scope (1/3): Currently sources.yaml bundles HathiTrust (~18.7M digitized volumes, ~40% public domain / ~60% in-copyright) inside src/project-gutenberg (78,572 free eBooks), while Google Books (~40M scanned titles) sits inside src/google-search-youtube-books. How should we structure the Class 4 book/catalog sources?
- **Options Considered**:
  - (Recommended) Refresh all 5 existing Class 4 sources in sources.yaml + add a dedicated src/hathitrust entry (separating HathiTrust's ~18.7M-19M volumes / 40% PD from Project Gutenberg's 78.6k eBooks) and record Google Books (~40M scanned) + Taycher global unique-book ceilings in field-token-stock.jsonl **[CHOSEN]**
  - Keep strictly the 5 existing Class 4 IDs in sources.yaml (leaving HathiTrust bundled inside src/project-gutenberg) and record disaggregated rows in field-token-stock.jsonl only
  - Add both src/hathitrust AND a separate src/google-books-scanned entry in sources.yaml (expanding Class 4 from 5 to 7 entries)
- **Chosen Option**: (Recommended) Refresh all 5 existing Class 4 sources in sources.yaml + add a dedicated src/hathitrust entry (separating HathiTrust's ~18.7M-19M volumes / 40% PD from Project Gutenberg's 78.6k eBooks) and record Google Books (~40M scanned) + Taycher global unique-book ceilings in field-token-stock.jsonl
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/field-token-stock.jsonl`, `data/corpora/sources.yaml`, `data/observations/sources.jsonl`

### P3.08-Q2: P3.08 Pipeline & Closed/Gated Source Handling (2/3): Anna's Archive
- **Recorded**: `2026-12-25T21:45:32Z` · **Reversibility**: `easy`
- **Question**: P3.08 Pipeline & Closed/Gated Source Handling (2/3): Anna's Archive permanently shut down on 2026-12-16 and hathitrust.org/about/statistics/ returns Cloudflare HTTP 403 (never bypassed), while OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv, HathiTrust home + hathi_file_list.json, and Wikipedia REST API all return HTTP 200 zero-auth. How should we ingest and verify P3.08?
- **Options Considered**:
  - (Recommended) Build zero-auth adapter bibliographic-meta (#32, matching SPEC.md:879) that live-fetches & SHA-256-caches open HTTP 200 sources (OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv metadata, HathiTrust home + hathi_file_list.json, Wikipedia Anna's Archive summary), pairing them with cited pre-closure public-record aggregates for Anna's Archive & HathiTrust PD splits (zero Cloudflare bypass, zero shadow-domain scraping, zero payload links) **[CHOSEN]**
  - Skip building an adapter and hand-edit sources.yaml + field-token-stock.jsonl statically without cached live WorldCat/IA/Gutenberg hashes
  - Build bibliographic-meta adapter for WorldCat/IA/Gutenberg only, and defer HathiTrust & Anna's Archive shadow-library ceilings until manual browser HTML snapshots are supplied
- **Chosen Option**: (Recommended) Build zero-auth adapter bibliographic-meta (#32, matching SPEC.md:879) that live-fetches & SHA-256-caches open HTTP 200 sources (OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv metadata, HathiTrust home + hathi_file_list.json, Wikipedia Anna's Archive summary), pairing them with cited pre-closure public-record aggregates for Anna's Archive & HathiTrust PD splits (zero Cloudflare bypass, zero shadow-domain scraping, zero payload links)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `SPEC.md`

### P3.08-Q3: P3.08 Denominator Calibration & Guardrails (3/3): Live data reveals
- **Recorded**: `2026-12-25T21:49:40Z` · **Reversibility**: `easy`
- **Question**: P3.08 Denominator Calibration & Guardrails (3/3): Live data reveals our seeded WorldCat (15T-60T) & IA (44M) figures overcounted raw bibliographic records/mixed texts as unique books, while P3.07 empirically measured 99k-137k tokens/book across Books3, PG-19, and Common Pile. How should we calibrate the book & paywalled-journal ceilings?
- **Options Considered**:
  - (Recommended) Correct WorldCat & IA overcounts using empirical P3.07 book priors (80k/110k/150k tok/unique book -> ~170M unique global books = 13.2T/18.7T/27.0T, vs naive 35T-60T), separate raw files vs unique works for Anna's Archive (books vs Sci-Hub papers without double-counting OpenAlex), and add SQL view v_book_supply_ceilings + Pass 4n shadow-library metadata-only guard **[CHOSEN]**
  - Apply the WorldCat/IA/Anna's Archive denominator corrections in sources.yaml & field-token-stock.jsonl, but skip adding a new SQL view and Pass 4n validator pass
  - Keep raw bibliographic record counts (632.5M WorldCat / 53.9M IA texts) as book denominators to stay closer to the original seeded 15T-60T range
- **Chosen Option**: (Recommended) Correct WorldCat & IA overcounts using empirical P3.07 book priors (80k/110k/150k tok/unique book -> ~170M unique global books = 13.2T/18.7T/27.0T, vs naive 35T-60T), separate raw files vs unique works for Anna's Archive (books vs Sci-Hub papers without double-counting OpenAlex), and add SQL view v_book_supply_ceilings + Pass 4n shadow-library metadata-only guard
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/field-token-stock.jsonl`, `data/corpora/sources.yaml`, `data/observations/sources.jsonl`

## `P3.09` (3 decisions)

### P3.09-Q1: P3.09 Coverage & Granularity (1/3): How comprehensive should the
- **Recorded**: `2026-12-25T22:38:15Z` · **Reversibility**: `easy`
- **Question**: P3.09 Coverage & Granularity (1/3): How comprehensive should the E1-E4 training usage ledger in data/corpora/usage-evidence.jsonl be? (Live checks verified the July 2026 final approval of Bartz v. Anthropic's $1.5B settlement, Kadrey v. Meta's 81.7 TiB BitTorrent seeding discovery, and EU AI Act Art. 53(1)(d) GPAI training summary signatories vs. Meta/xAI refusals.)
- **Options Considered**:
  - (Recommended) Comprehensive ~55-65 row E1-E4 matrix covering: E1 (10 open/milestone models linked to P3.07 open_corpora), E2 (first-party silos + major 2023-2026 publisher/community licensing deals + Wave 2/3 pipelines), E3 (Bartz v. Anthropic $1.5B settlement, Kadrey v. Meta 81.7 TiB seeding, NYT v. OpenAI + EU AI Act Art. 53(1)(d) GPAI summaries & refusals), and E4 (WIMBD, Speak Memory, DE-COP, DPI — counter-balanced by Duan et al. MIA refutation) **[CHOSEN]**
  - Lean ~25-30 row matrix strictly limited to the specific labs, deals, and 3 lawsuits named verbatim in ROADMAP.md (skipping historical GPT-3/Chinchilla/LLaMA-1 E1 anchors and Wave 2/3 E2 rows)
  - Focus strictly on closed frontier labs (E2/E3/E4 only) and omit E1 open models since their raw mixes already exist in open-corpus-mixes.jsonl
- **Chosen Option**: (Recommended) Comprehensive ~55-65 row E1-E4 matrix covering: E1 (10 open/milestone models linked to P3.07 open_corpora), E2 (first-party silos + major 2023-2026 publisher/community licensing deals + Wave 2/3 pipelines), E3 (Bartz v. Anthropic $1.5B settlement, Kadrey v. Meta 81.7 TiB seeding, NYT v. OpenAI + EU AI Act Art. 53(1)(d) GPAI summaries & refusals), and E4 (WIMBD, Speak Memory, DE-COP, DPI — counter-balanced by Duan et al. MIA refutation)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.09; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/usage-evidence.jsonl`, `ROADMAP.md`

### P3.09-Q2: P3.09 Schema, Validation & SQL View (2/3): TrainingUsageEvidenceSchema currently
- **Recorded**: `2026-12-25T22:46:48Z` · **Reversibility**: `moderate`
- **Question**: P3.09 Schema, Validation & SQL View (2/3): TrainingUsageEvidenceSchema currently lacks structured fields for counterparty/docket name, disclosed deal/settlement USD value, and legal status, and validator.ts does not yet check usage_evidence model_id FKs or share-bound ordering. How should we strengthen it?
- **Options Considered**:
  - (Recommended) Extend TrainingUsageEvidenceSchema with 3 optional fields (counterparty_or_docket, deal_or_settlement_usd_m, legal_or_epistemic_status) + add validator Pass 4o (union model_id FK, share-bound order, E1 quantitative check, dedupe) + add SQL view v_training_usage_ledger **[CHOSEN]**
  - Add Pass 4o validator and v_training_usage_ledger SQL view, but keep TrainingUsageEvidenceSchema strictly unchanged (encode counterparty/USD/status only inside verification_notes prose)
  - Keep TrainingUsageEvidenceSchema, validator, and SQL views unchanged and write data/corpora/usage-evidence.jsonl + dossier only
- **Chosen Option**: (Recommended) Extend TrainingUsageEvidenceSchema with 3 optional fields (counterparty_or_docket, deal_or_settlement_usd_m, legal_or_epistemic_status) + add validator Pass 4o (union model_id FK, share-bound order, E1 quantitative check, dedupe) + add SQL view v_training_usage_ledger
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.09; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/usage-evidence.jsonl`

### P3.09-Q3: P3.09 Authoring Mode & P3.10 Boundary (3/3): P3.09 is
- **Recorded**: `2026-12-25T23:00:31Z` · **Reversibility**: `easy`
- **Question**: P3.09 Authoring Mode & P3.10 Boundary (3/3): P3.09 is an [EVIDENCE] step combining open arXiv papers (E1/E4), corporate publisher deals (E2), and court/EU regulatory records (E3), immediately followed by P3.10 (Copyright Litigation & Licensing-Moat Endgame). How should we structure P3.09's ingestion and scope boundary?
- **Options Considered**:
  - (Recommended) Curate usage-evidence.jsonl directly with SHA-256-verified open arXiv primary sources + metadata_only E2/E3 public-record sources, keeping P3.09 focused on the E1-E4 usage provenance matrix & MIA forensics (reserving full litigation timelines, Ross/music dockets & licensing-moat economics for P3.10) **[CHOSEN]**
  - Also build a dedicated pipeline sync adapter for usage-evidence (fetching open arXiv E1/E4 papers + emitting static E2/E3 rows) in addition to the dossier
  - Merge P3.10's full copyright litigation timeline (policy-social-events.jsonl) into P3.09 right now so all litigation records are authored in one pass
- **Chosen Option**: (Recommended) Curate usage-evidence.jsonl directly with SHA-256-verified open arXiv primary sources + metadata_only E2/E3 public-record sources, keeping P3.09 focused on the E1-E4 usage provenance matrix & MIA forensics (reserving full litigation timelines, Ross/music dockets & licensing-moat economics for P3.10)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.09; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/usage-evidence.jsonl`, `data/observations/sources.jsonl`, `content/corpora/training-usage-evidence-ledger.md`

## `P3.10` (3 decisions)

### P3.10-Q1: docket and jurisdictional scope should we encode into data/macro/policy-social-events.jsonl
- **Recorded**: `2026-12-25T23:32:14Z` · **Reversibility**: `easy`
- **Question**: What docket and jurisdictional scope should we encode into `data/macro/policy-social-events.jsonl` for P3.10?
- **Options Considered**:
  - (Recommended) Full cross-jurisdictional & cross-modality ledger (~38-42 chronological events, 2020-2026): U.S. books/news/legal (Thomson Reuters v. ROSS 3rd Cir. Sep 2026, Bartz $1.5B, Kadrey, NYT MDL), music (UMG/WMG settlements w/ Udio & Suno, Sony holdout, AFM 2026 union suit, Concord v. Anthropic), visual/Hollywood (Getty v. Stability UK Court of Appeal Dec 2026, Disney/Universal v. Midjourney, Andersen), code (Doe v. GitHub), plus EU/Germany (Kneschke v. LAION, GEMA v. OpenAI Munich Nov 2025, EU AI Act), USCO Part 3 & Japan Art. 30-4
  - U.S.-only litigation ledger (~22-25 events): focus strictly on U.S. federal copyright dockets (Thomson Reuters, Bartz, Kadrey, NYT, Suno/Udio, Disney/Midjourney, Andersen, Concord) and USCO Part 3, leaving UK/EU/Japan comparisons to prose only
  - Text/LLM-only scope (~18-20 events): restrict structured records to books, news, legal text, and code dockets, deferring music and visual/Hollywood lawsuits
- **Chosen Option**: (Recommended) Full cross-jurisdictional & cross-modality ledger (~38-42 chronological events, 2020-2026): U.S. books/news/legal (Thomson Reuters v. ROSS 3rd Cir. Sep 2026, Bartz $1.5B, Kadrey, NYT MDL), music (UMG/WMG settlements w/ Udio & Suno, Sony holdout, AFM 2026 union suit, Concord v. Anthropic), visual/Hollywood (Getty v. Stability UK Court of Appeal Dec 2026, Disney/Universal v. Midjourney, Andersen), code (Doe v. GitHub), plus EU/Germany (Kneschke v. LAION, GEMA v. OpenAI Munich Nov ...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.10; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/macro/policy-social-events.jsonl`

### P3.10-Q2: we structure PolicySocialEventSchema, validation, and SQL views for policy-social-events.jsonl
- **Recorded**: `2026-12-25T23:32:30Z` · **Reversibility**: `moderate`
- **Question**: How should we structure `PolicySocialEventSchema`, validation, and SQL views for `policy-social-events.jsonl` (which P3.10 populates for the first time)?
- **Options Considered**:
  - (Recommended) Extend PolicySocialEventSchema with 5 additive optional/nullable fields (docket_or_statute_id, legal_posture, content_modality, linked_org_ids, monetary_impact_usd_m), add Pass 4p validation (linked_org_ids FK, required docket+posture on copyright_ruling, duplicate guard), and add SQL view #20 v_copyright_litigation_timeline **[CHOSEN]**
  - Minimal extension: add only docket_or_statute_id and monetary_impact_usd_m to PolicySocialEventSchema without a new validator pass or SQL view
  - Keep PolicySocialEventSchema strictly unchanged and encode docket numbers, postures, parties, and dollar amounts only inside the free-text summary string
- **Chosen Option**: (Recommended) Extend PolicySocialEventSchema with 5 additive optional/nullable fields (docket_or_statute_id, legal_posture, content_modality, linked_org_ids, monetary_impact_usd_m), add Pass 4p validation (linked_org_ids FK, required docket+posture on copyright_ruling, duplicate guard), and add SQL view #20 v_copyright_litigation_timeline
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.10; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/corpora/copyright-litigation-and-licensing-moats.md`

### P3.10-Q3: P3.10 test the "oligopolistic legal data moat" hypothesis and
- **Recorded**: `2026-12-25T23:33:11Z` · **Reversibility**: `easy`
- **Question**: How should P3.10 test the "oligopolistic legal data moat" hypothesis and handle non-frontier litigants (Suno, Udio, LAION, ROSS)?
- **Options Considered**:
  - (Recommended) Quantitative 4-axis stress test ("Modality-Stratified Partial Moat"): model 17 U.S.C. § 504(c) statutory vs. realized damages (Bartz ~$3,333/work vs. ~$15-25/book lawful scanning), compare $60M-$250M licensing against hyperscaler CapEx vs. open-lab ($1M-$15M) budgets, stratify moat strength across Music/Visual vs. Books/News vs. STEM/RLVR, and steelman 4 moat leaks (lawful scanning, UK/China/Japan jurisdictional arbitrage, RLVR/synthetic bypass, and first-party silos) — keeping orgs.yaml lean at 95 orgs
  - Pure oligopoly-confirmation framing: focus strictly on how statutory damages and commercial licensing lock out open-weight labs across all domains, adding Suno/Udio/LAION to orgs.yaml and usage-evidence.jsonl
  - Qualitative legal-casebook summary only: catalog the case rulings and statutory frameworks without quantitative damages/budget math or moat-leak modeling
- **Chosen Option**: (Recommended) Quantitative 4-axis stress test ("Modality-Stratified Partial Moat"): model 17 U.S.C. § 504(c) statutory vs. realized damages (Bartz ~$3,333/work vs. ~$15-25/book lawful scanning), compare $60M-$250M licensing against hyperscaler CapEx vs. open-lab ($1M-$15M) budgets, stratify moat strength across Music/Visual vs. Books/News vs. STEM/RLVR, and steelman 4 moat leaks (lawful scanning, UK/China/Japan jurisdictional arbitrage, RLVR/synthetic bypass, and first-party silos) — keeping ...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.10; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/corpora/copyright-litigation-and-licensing-moats.md`

## `P3.11` (3 decisions)

### P3.11-Q1: Our live SQL audit found 26/28 fields populated in
- **Recorded**: `2026-12-26T01:05:00Z` · **Reversibility**: `easy`
- **Question**: Our live SQL audit found 26/28 fields populated in `field_token_stock` (`cybersecurity` and `computer-use-workflows` have 0 rows) and overlapping multi-source observations (e.g., SWH + GitHub, WorldCat + Google Books/IA, CC 3 slices). How should P3.11 build clean non-overlapping per-field token budgets?
- **Options Considered**:
  - (Recommended) Add missing domain-specific Wave 1-3 source rows to field-token-stock.jsonl (Cybersecurity CVE/CTF, USPTO/EPO patents, CourtListener/EUR-Lex, SEC/FRED, Wave 3 GUI/IDE traces, RLVR rollouts) so 28/28 fields have explicit stock coverage, AND build a deterministic non-overlapping 28-field budget reconciler (SQL view #21 v_field_token_budgets + ring1b-field-analysis.ts) that deduplicates overlapping sources (e.g. SWH vs GitHub, WorldCat vs Google Books/IA, OpenAlex vs arXiv/PMC) and cross-checks totals against Epoch AI's ~300T envelope and Dolma/FineWeb/Common Pile proxies without touching Pass 4i OpenAlex raw rows
  - Synthesize 28 single-row aggregated summary records directly inside field-token-stock.jsonl (one quality_filtered rollup per field) alongside existing raw source rows, relying on dedup_state filtering to separate rollups from source observations
  - Keep field-token-stock.jsonl untouched (leaving cybersecurity & computer-use-workflows at 0 rows) and compute all 28-field triangulations purely in prose inside content/fields/
- **Chosen Option**: (Recommended) Add missing domain-specific Wave 1-3 source rows to field-token-stock.jsonl (Cybersecurity CVE/CTF, USPTO/EPO patents, CourtListener/EUR-Lex, SEC/FRED, Wave 3 GUI/IDE traces, RLVR rollouts) so 28/28 fields have explicit stock coverage, AND build a deterministic non-overlapping 28-field budget reconciler (SQL view #21 v_field_token_budgets + ring1b-field-analysis.ts) that deduplicates overlapping sources (e.g. SWH vs GitHub, WorldCat vs Google Books/IA, OpenAlex vs arXiv/PMC) and...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.11; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/corpora/field-token-stock.jsonl`, `content/fields/top-5-scientific-domains-analysis.md`, `content/fields/*.md`

### P3.11-Q2: How rigorously should P3.11 statistically test whether Token Stock
- **Recorded**: `2026-12-26T01:06:22Z` · **Reversibility**: `easy`
- **Question**: How rigorously should P3.11 statistically test whether `Token Stock × Formalization × RLVR Verifiability` explains the Top-5 Scientific Domains?
- **Options Considered**:
  - (Recommended) Build deterministic TS engine packages/cli/src/ring1b-field-analysis.ts (CLI bun run analyze:fields + unit tests) running: (1) Spearman rho & OLS partial variance decomposition (R^2) over log10(tokens_low/mid/high), formalization, rlvr_verifiability, wet_lab_dependency, and open_access_share predicting empirical frontier outcomes (eval density, benchmark saturation share, active-benchmark frontier score, and post-2024 RLVR jump); (2) full low/mid/high token sensitivity sweep; and (3) explicit steelmanned counter-evidence tests for the Mathematics Stock Paradox (20th in OpenAlex prose yet #2 frontier), Exam-vs-Deployment Split (MedQA/Bar saturation vs. clinical/enterprise reality), and Benchmark Measurement Selection Bias
  - Run only simple rank-correlation checks (Spearman rho) in an ad-hoc script without adding a reusable CLI command, unit tests, or low/mid/high sensitivity sweeps
  - Defer all quantitative statistical modeling to Python in Phase 7 (P7.07) and keep P3.11 strictly as a qualitative table synthesis in Markdown
- **Chosen Option**: (Recommended) Build deterministic TS engine packages/cli/src/ring1b-field-analysis.ts (CLI bun run analyze:fields + unit tests) running: (1) Spearman rho & OLS partial variance decomposition (R^2) over log10(tokens_low/mid/high), formalization, rlvr_verifiability, wet_lab_dependency, and open_access_share predicting empirical frontier outcomes (eval density, benchmark saturation share, active-benchmark frontier score, and post-2024 RLVR jump); (2) full low/mid/high token sensitivity sweep; an...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.11; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/cli/src/ring1b-field-analysis.ts`

### P3.11-Q3: dossier granularity should we author under content/fields/ for P3.11
- **Recorded**: `2026-12-26T01:06:36Z` · **Reversibility**: `easy`
- **Question**: What dossier granularity should we author under `content/fields/` for P3.11?
- **Options Considered**:
  - (Recommended) Author 1 master synthesis dossier (content/fields/top-5-scientific-domains-analysis.md covering all 28 fields, regression/sensitivity tables, Epoch ~300T reconciliation, and counter-evidence) PLUS 10 substantive domain dossiers: 5 dedicated Top-5 dossiers (software-engineering, mathematics, cybersecurity, physics-astronomy, biochemistry-molecular-biology) + 5 cohesive cluster dossiers covering all remaining 23 fields (chemistry-materials, clinical-medicine, engineering-hardware, law-economics-management, humanities-social-sciences)
  - Author 1 master synthesis dossier + 5 dedicated Top-5 domain dossiers only (6 files total, leaving the lagging domains covered only inside the master synthesis)
  - Author 1 master synthesis dossier + all 28 individual field files (29 files total, one per row in fields.yaml)
- **Chosen Option**: (Recommended) Author 1 master synthesis dossier (content/fields/top-5-scientific-domains-analysis.md covering all 28 fields, regression/sensitivity tables, Epoch ~300T reconciliation, and counter-evidence) PLUS 10 substantive domain dossiers: 5 dedicated Top-5 dossiers (software-engineering, mathematics, cybersecurity, physics-astronomy, biochemistry-molecular-biology) + 5 cohesive cluster dossiers covering all remaining 23 fields (chemistry-materials, clinical-medicine, engineering-hardware,...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.11; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `content/fields/top-5-scientific-domains-analysis.md`

## `P3.12` (3 decisions)

### P3.12-Q1: SociologyIndicatorSchema already defines syntheticwebcontentpct (currently 0 rows). Should P3.12
- **Recorded**: `2026-12-26T01:37:53Z` · **Reversibility**: `moderate`
- **Question**: `SociologyIndicatorSchema` already defines `synthetic_web_content_pct` (currently 0 rows). Should P3.12 populate structured cross-modality slop & zero-click rows alongside caching the foundational collapse/slop papers?
- **Options Considered**:
  - (Recommended) Populate the currently empty `synthetic_web_content_pct` metric in `sociology-indicators.jsonl` (~18 segmented rows: Deezer 10%->50%+ 2025-2026 AI music upload series, Kobak et al. >=13.5% PubMed lexical excess, Ahrefs 74.2% hybrid vs. 2.5-4.6% pure-AI web split) + add `search_referral_ctr_pct` for Pew Research AI Overview zero-click CTR (15%->8% organic, 1% AI-link, 16%->26% abandonment), cache & SHA-256-hash the 4 foundational arXiv collapse/excess-vocab papers (Shumailov, Gerstgrasser, Kobak, Liang) in `sources.jsonl`, and synthesize everything in `content/corpora/ai-slopification-and-bot-internet.md`
  - Keep `sociology-indicators.jsonl` and `SociologyIndicatorSchema` strictly unchanged, adding only primary arXiv/report citations to `sources.jsonl` and authoring the dossier in `content/corpora/ai-slopification-and-bot-internet.md`
  - Author only `content/corpora/ai-slopification-and-bot-internet.md` synthesizing existing P3.04-P3.06 database telemetry without adding new rows to `sources.jsonl` or `sociology-indicators.jsonl`
- **Chosen Option**: (Recommended) Populate the currently empty `synthetic_web_content_pct` metric in `sociology-indicators.jsonl` (~18 segmented rows: Deezer 10%->50%+ 2025-2026 AI music upload series, Kobak et al. >=13.5% PubMed lexical excess, Ahrefs 74.2% hybrid vs. 2.5-4.6% pure-AI web split) + add `search_referral_ctr_pct` for Pew Research AI Overview zero-click CTR (15%->8% organic, 1% AI-link, 16%->26% abandonment), cache & SHA-256-hash the 4 foundational arXiv collapse/excess-vocab papers (Shumailov, Ger...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.12; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `content/corpora/ai-slopification-and-bot-internet.md`

### P3.12-Q2: P3.12 verify the mathematical distinction between Shumailov Replacement Collapse,
- **Recorded**: `2026-12-26T01:38:09Z` · **Reversibility**: `easy`
- **Question**: How should P3.12 verify the mathematical distinction between Shumailov Replacement Collapse, Gerstgrasser Accumulation, and Non-Stationary "Model Graying"?
- **Options Considered**:
  - (Recommended) Add a lean, deterministic zero-dep TS verification module `packages/cli/src/slop-dynamics.ts` (+ unit tests) evaluating exact closed-form Gaussian/tail MSE across 20 generations under (1) Shumailov replacement (linear divergence), (2) Gerstgrasser stationary accumulation (bounded finite asymptote), and (3) Non-stationary post-2022 drift ("Model Graying") parameterized with our empirical SO/CC decay rates — anchoring the dossier's LaTeX proofs in reproducible CI-tested numbers **[CHOSEN]**
  - Present Shumailov vs. Gerstgrasser vs. Non-Stationary Model Graying strictly via analytical LaTeX equations and cited literature tables inside `content/corpora/ai-slopification-and-bot-internet.md` (no new TS module)
  - Build a full Monte Carlo stochastic simulator running thousands of trials inside `packages/cli` (deferring analytical proofs to Python in Phase 7)
- **Chosen Option**: (Recommended) Add a lean, deterministic zero-dep TS verification module `packages/cli/src/slop-dynamics.ts` (+ unit tests) evaluating exact closed-form Gaussian/tail MSE across 20 generations under (1) Shumailov replacement (linear divergence), (2) Gerstgrasser stationary accumulation (bounded finite asymptote), and (3) Non-stationary post-2022 drift ("Model Graying") parameterized with our empirical SO/CC decay rates — anchoring the dossier's LaTeX proofs in reproducible CI-tested numbers
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.12; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/cli/src/slop-dynamics.ts`, `content/corpora/ai-slopification-and-bot-internet.md`

### P3.12-Q3: P3.12 calibrate the counter-evidence against alarmist "Dead Internet /
- **Recorded**: `2026-12-26T01:38:31Z` · **Reversibility**: `easy`
- **Question**: How should P3.12 calibrate the counter-evidence against alarmist "Dead Internet / Total Collapse" narratives, and should we add a unified SQL view (`v_slopification_indicators`)?
- **Options Considered**:
  - (Recommended) Frame the dossier & SPEC.md Sec 7.6 calibration around the steelmanned "Marginal Human Commons Squeeze" verdict — explicitly refuting both alarmist "Dead Internet / Inevitable Collapse" claims (Gerstgrasser accumulation, 2.5-4.6% pure-AI web vs. 71% hybrids, +27.2% all-HTTP human traffic, Nemotron-CC synthetic gains, 1-3% human listening to Deezer AI tracks) AND complacent "synthetic data solves everything" claims (SO -99.3%, Pew CTR 15%->8%, CC -14.3pp yield, Kobak >=13.5% PubMed excess, 50%+ Deezer uploads, 3.05% C2PA hardware gap) — AND add SQL view #22 `v_slopification_indicators`
  - Frame around the steelmanned "Marginal Human Commons Squeeze" verdict inside the dossier & SPEC.md Sec 7.6, without adding a new SQL view (keeping 21 SQL views)
  - Focus primarily on confirming the catastrophic Model Collapse & Dead Internet thesis across all 5 modalities without adding a separate SQL view
- **Chosen Option**: (Recommended) Frame the dossier & SPEC.md Sec 7.6 calibration around the steelmanned "Marginal Human Commons Squeeze" verdict — explicitly refuting both alarmist "Dead Internet / Inevitable Collapse" claims (Gerstgrasser accumulation, 2.5-4.6% pure-AI web vs. 71% hybrids, +27.2% all-HTTP human traffic, Nemotron-CC synthetic gains, 1-3% human listening to Deezer AI tracks) AND complacent "synthetic data solves everything" claims (SO -99.3%, Pew CTR 15%->8%, CC -14.3pp yield, Kobak >=13.5% PubM...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.12; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `SPEC.md`

## `P3.13` (3 decisions)

### P3.13-Q1: Wave 3 computer-use & behavioral telemetry ecosystems should P3.13
- **Recorded**: `2026-12-26T01:48:59Z` · **Reversibility**: `moderate`
- **Question**: Which Wave 3 computer-use & behavioral telemetry ecosystems should P3.13 audit in depth and anchor with primary policy/architecture records in `sources.jsonl`?
- **Options Considered**:
  - (Recommended) Audit all 5 flagship Wave 3 ecosystems side-by-side — OpenAI (Operator / ChatGPT Agent / GPT-6.1 Skydive), Anthropic (Claude Computer Use / Claude Code / ZDR & EFS), Google (Project Mariner / Gemini Computer Use / Vertex BAA & Model Armor), Microsoft (Recall / Copilot Computer Use / Intune MDM), and Cursor (IDE diff traces vs. enforced Enterprise Privacy Mode), plus Meta's wearable/social contrast — logging ~6 verified metadata_only policy/architecture PrimarySources in sources.jsonl
  - Focus strictly on the 3 consumer desktop computer-use apps (OpenAI Skydive/Operator, Anthropic Claude Computer Use, Google Project Mariner), excluding IDE telemetry (Cursor) and Microsoft Recall/Intune MDM
  - Author only the conceptual dossier in content/corpora/wave3-computer-use-telemetry.md using existing P2.10/P3.09 sources without adding new platform privacy/architecture records to sources.jsonl
- **Chosen Option**: (Recommended) Audit all 5 flagship Wave 3 ecosystems side-by-side — OpenAI (Operator / ChatGPT Agent / GPT-6.1 Skydive), Anthropic (Claude Computer Use / Claude Code / ZDR & EFS), Google (Project Mariner / Gemini Computer Use / Vertex BAA & Model Armor), Microsoft (Recall / Copilot Computer Use / Intune MDM), and Cursor (IDE diff traces vs. enforced Enterprise Privacy Mode), plus Meta's wearable/social contrast — logging ~6 verified metadata_only policy/architecture PrimarySources in sources....
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.13; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `content/corpora/wave3-computer-use-telemetry.md`

### P3.13-Q2: P3.13 quantify p^n compounding reliability decay, rollback/MCP bypasses, and
- **Recorded**: `2026-12-26T01:50:52Z` · **Reversibility**: `easy`
- **Question**: How should P3.13 quantify `p^n` compounding reliability decay, rollback/MCP bypasses, and empirical timelines for crossing reliable desktop automation?
- **Options Considered**:
  - (Recommended) Add a lean deterministic reliability calculator inside packages/cli/src/slop-dynamics.ts (plus unit tests) computing: (1) unverified p^n decay and required per-step p for 90%/99% end-to-end reliability across n=10..100 steps; (2) implied per-step reliability inferred from live WorkArena L1->L2->L3 decay (GPT-5 79.1%->69.4%->11.5%; Claude 3.5 56.4%->39.1%->0.4%); (3) reliability gains from MCP/API step compression (50 GUI clicks -> 5 API calls) and verifiable k-step checkpointing; and (4) explicit 2026-2032+ enterprise reliability timelines anchored to live OSWorld v1/v2, WorkArena L3, RLI, and METR time-horizon doubling curves
  - Keep the p^n compounding reliability math and empirical timelines purely as LaTeX/Markdown tables inside content/corpora/wave3-computer-use-telemetry.md without adding TS unit tests
  - Add a new SQLite table and SQL view strictly for computer-use reliability telemetry alongside the dossier
- **Chosen Option**: (Recommended) Add a lean deterministic reliability calculator inside packages/cli/src/slop-dynamics.ts (plus unit tests) computing: (1) unverified p^n decay and required per-step p for 90%/99% end-to-end reliability across n=10..100 steps; (2) implied per-step reliability inferred from live WorkArena L1->L2->L3 decay (GPT-5 79.1%->69.4%->11.5%; Claude 3.5 56.4%->39.1%->0.4%); (3) reliability gains from MCP/API step compression (50 GUI clicks -> 5 API calls) and verifiable k-step checkpointing...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.13; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/cli/src/slop-dynamics.ts`, `content/corpora/wave3-computer-use-telemetry.md`

### P3.13-Q3: Should P3.13 refresh mech-slopification-to-wave3-telemetry in data/synthesis/mechanisms.yaml with verified P3.04-P3.13
- **Recorded**: `2026-12-26T01:51:14Z` · **Reversibility**: `easy`
- **Question**: Should P3.13 refresh `mech-slopification-to-wave3-telemetry` in `data/synthesis/mechanisms.yaml` with verified P3.04-P3.13 citations while keeping the steelmanned enterprise counter-evidence balanced?
- **Options Considered**:
  - (Recommended) Upgrade `mech-slopification-to-wave3-telemetry` in `data/synthesis/mechanisms.yaml` with verified P3.04-P3.13 thresholds and primary `source_ids` (keeping `empirical_status: partially_observed` until enterprise desktop reliability exceeds 50% on WorkArena L3/RLI), AND steelman the 3 engineering bypasses to the consumer-only privacy wall (synthetic Docker enterprise sandboxes + expert contractor farms, MCP/API tool-layer compression vs. 0.80% current adoption, and verifiable transactional checkpointing) alongside Paper VIII Finding #35
  - Leave `data/synthesis/mechanisms.yaml` untouched and record all Wave 3 findings strictly in `content/corpora/wave3-computer-use-telemetry.md` and `data/synthesis/findings.jsonl`
  - Upgrade `mech-slopification-to-wave3-telemetry` to `empirically_observed` based on consumer OSWorld 93.5% saturation without emphasizing the enterprise WorkArena L3 11.5% / GDPR/HIPAA wall
- **Chosen Option**: (Recommended) Upgrade `mech-slopification-to-wave3-telemetry` in `data/synthesis/mechanisms.yaml` with verified P3.04-P3.13 thresholds and primary `source_ids` (keeping `empirical_status: partially_observed` until enterprise desktop reliability exceeds 50% on WorkArena L3/RLI), AND steelman the 3 engineering bypasses to the consumer-only privacy wall (synthetic Docker enterprise sandboxes + expert contractor farms, MCP/API tool-layer compression vs. 0.80% current adoption, and verifiable tran...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.13; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/synthesis/mechanisms.yaml`, `content/corpora/wave3-computer-use-telemetry.md`, `data/synthesis/findings.jsonl`

## `P3.14` (3 decisions)

### P3.14-Q1: the Artificial Analysis API v2 adapter (artificial-analysis.ts) handle model
- **Recorded**: `2026-12-26T02:01:54Z` · **Reversibility**: `easy`
- **Question**: How should the Artificial Analysis API v2 adapter (artificial-analysis.ts) handle model reconciliation, composite indices, and version-pinning validation?
- **Options Considered**:
  - (Recommended) Reconcile strictly against canonical models (models ∪ models_tier2, logging unmatched slugs in unresolved-aliases.json), emit aa_intelligence composites + pricing_perf (input/output/cached/blended + throughput_tok_s + ttft_ms), and add validator Pass 4q enforcing semantic index_version pinning (^v\d+(\.\d+)*$) & [0, 100] bounds **[CHOSEN]**
  - Reconcile + auto-mint unmatched Artificial Analysis models directly into models_tier2 (matching OpenRouter's behavior), emitting aa_intelligence + pricing_perf + Pass 4q
  - Reconcile strictly against canonical models AND extend CompositeIndexPointSchema to also ingest AA sub-indices (aa_coding, aa_agentic, aa_scientific_reasoning, aa_general) alongside aa_intelligence + pricing_perf
- **Chosen Option**: (Recommended) Reconcile strictly against canonical models (models ∪ models_tier2, logging unmatched slugs in unresolved-aliases.json), emit aa_intelligence composites + pricing_perf (input/output/cached/blended + throughput_tok_s + ttft_ms), and add validator Pass 4q enforcing semantic index_version pinning (^v\d+(\.\d+)*$) & [0, 100] bounds
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.14; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`

### P3.14-Q2: extraction presets, CLI surface, and epistemic verification guardrails should
- **Recorded**: `2026-12-26T02:02:47Z` · **Reversibility**: `moderate`
- **Question**: What extraction presets, CLI surface, and epistemic verification guardrails should `llm-staging.ts` implement?
- **Options Considered**:
  - (Recommended) Dedicated `bun run extract` CLI + programmatic API supporting 4 presets (`system_card`, `sec_footnote`, `usage_evidence`, `claim_audit`), auto-routing Gemini (`x-goog-api-key`) or OpenRouter (`Authorization: Bearer`) via Zod v4 JSON Schema, enforcing verbatim-quote grounding verification against the input text, hard-clamping system-card evals to `self_reported`, and writing ONLY into `staging/<run-id>/` with `extraction-audit.json` + human-review `report.md` **[CHOSEN]**
  - Library-only module (`llm-staging.ts`, no new CLI subcommand) focused strictly on `system_card` extraction (`evals` + `compute` + `usage_evidence`) into `staging/<run-id>/`
  - Generic `--table <tableName>` CLI accepting any of the 55 manifest schemas dynamically via `DATASET_MANIFEST` + `z.toJSONSchema()`, without preset-specific epistemic clamps or quote-grounding checks
- **Chosen Option**: (Recommended) Dedicated `bun run extract` CLI + programmatic API supporting 4 presets (`system_card`, `sec_footnote`, `usage_evidence`, `claim_audit`), auto-routing Gemini (`x-goog-api-key`) or OpenRouter (`Authorization: Bearer`) via Zod v4 JSON Schema, enforcing verbatim-quote grounding verification against the input text, hard-clamping system-card evals to `self_reported`, and writing ONLY into `staging/<run-id>/` with `extraction-audit.json` + human-review `report.md`
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.14; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`

### P3.14-Q3: Do you want to keep .env unset during P3.14
- **Recorded**: `2026-12-26T02:03:16Z` · **Reversibility**: `moderate`
- **Question**: Do you want to keep `.env` unset during `P3.14` (verifying zero-secret graceful skip + comprehensive deterministic mock suites), or provide live API keys in `.env` for a live capture right now?
- **Options Considered**:
  - (Recommended) Keep `.env` unset (zero-secret core guarantee), verify graceful `skipped_missing_env` exit-0 behavior for both `bun run sync artificial-analysis` / `bun run sync --all` and `bun run extract`, and validate end-to-end with comprehensive deterministic fixture/mock test suites (paginated AA v2 dual-schema payloads, version pinning, 401/429 handling, Gemini & OpenRouter structured JSON extraction, quote-grounding audit, secret-redaction checks) **[CHOSEN]**
  - Pause before implementation so I can add live `ARTIFICIAL_ANALYSIS_API_KEY` / `GEMINI_API_KEY` / `OPENROUTER_API_KEY` into gitignored `.env` and run a real live smoke capture into `staging/` during P3.14
  - Keep `.env` unset for `P3.14`, AND also run a live smoke test of `bun run extract` if I provide a single key later in Phase 4 (same code path, no extra P3.14 wait)
- **Chosen Option**: (Recommended) Keep `.env` unset (zero-secret core guarantee), verify graceful `skipped_missing_env` exit-0 behavior for both `bun run sync artificial-analysis` / `bun run sync --all` and `bun run extract`, and validate end-to-end with comprehensive deterministic fixture/mock test suites (paginated AA v2 dual-schema payloads, version pinning, 401/429 handling, Gemini & OpenRouter structured JSON extraction, quote-grounding audit, secret-redaction checks)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P3.14; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`

