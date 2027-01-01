# `/grill-me` Design Interrogation — `P3.01` (`phase_3_step_01`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan.md`
- **Phase / Unit**: Phase `3` · `P3.01` (`[DATA]`) — Ingest OpenAlex 26-Field Global Scholarly Supply (`CC0` API)
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.01`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: we structure the schema for data/corpora/directories/openalex-field-stats.jsonl so it cleanly
- **Question**: How should we structure the schema for data/corpora/directories/openalex-field-stats.jsonl so it cleanly stores 26-field OA/closed, license, oa_status, and 2010-2026 annual curves?
- **Options Considered**:
  - `(Recommended) Add a dedicated typed OpenAlexFieldStatSchema for openalex_field_stats (explicit SQL-queryable counts for all_time, pre_2022_cleanroom, and 2010-2026 annual curves, OA vs. closed, permissive/restricted/unlicensed OA, oa_status, has_fulltext, and prose-type counts), leaving SubProviderRecordSchema clean for CORE and Scolary` **[CHOSEN]**
  - `Extend SubProviderRecordSchema with optional nullable OpenAlex columns so core_data_providers, scolary_tools, and openalex_field_stats share one polymorphic schema`
  - `Keep SubProviderRecordSchema strictly unchanged and pack OA, license, and 2010-2026 year slices into category/record_id strings using only metadata_count and fulltext_count`
- **Chosen Option**: (Recommended) Add a dedicated typed OpenAlexFieldStatSchema for openalex_field_stats (explicit SQL-queryable counts for all_time, pre_2022_cleanroom, and 2010-2026 annual curves, OA vs. closed, permissive/restricted/unlicensed OA, oa_status, has_fulltext, and prose-type counts), leaving SubProviderRecordSchema clean for CORE and Scolary
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/directories/openalex-field-stats.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: we map the 26 OpenAlex fields (plus 18.3M unclassified
- **Question**: How should we map the 26 OpenAlex fields (plus 18.3M unclassified works) onto the 28 canonical fields in fields.yaml when emitting field-token-stock.jsonl?
- **Options Considered**:
  - `(Recommended) Exact 100% disjoint partition with zero double-counting in field-token-stock.jsonl: 20 fields 1:1; roll up OpenAlex 29+34+35+36 -> field/health-professions; split 3308 (Law) -> field/law-governance & rest of 33 -> field/social-sciences; split 1712 (Software) -> field/software-engineering & rest of 17 -> field/computer-science (deferring field/cybersecurity to P3.04/P3.11 rather than guessing); and map primary_topic:null unclassified works -> field/general-multidisciplinary (while openalex-field-stats.jsonl keeps all 26 raw OpenAlex fields + unclassified separately)` **[CHOSEN]**
  - `Strict field-level rollup only (no subfield splits): 20 fields 1:1; 29+34+35+36 -> field/health-professions; all of 17 -> field/computer-science; all of 33 -> field/social-sciences; unclassified -> field/general-multidisciplinary (leaving law-governance, software-engineering, and cybersecurity without OpenAlex rows until P3.11)`
  - `Split Law only (3308 -> field/law-governance) while keeping all of Field 17 -> field/computer-science (since academic CS papers span software and security broadly), rolling up 29+34+35+36 -> field/health-professions, and mapping unclassified -> field/general-multidisciplinary`
- **Chosen Option**: (Recommended) Exact 100% disjoint partition with zero double-counting in field-token-stock.jsonl: 20 fields 1:1; roll up OpenAlex 29+34+35+36 -> field/health-professions; split 3308 (Law) -> field/law-governance & rest of 33 -> field/social-sciences; split 1712 (Software) -> field/software-engineering & rest of 17 -> field/computer-science (deferring field/cybersecurity to P3.04/P3.11 rather than guessing); and map primary_topic:null unclassified works -> field/general-multidisciplinary (whil...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/openalex.ts`, `data/corpora/directories/openalex-field-stats.jsonl`, `data/corpora/field-token-stock.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: For data/corpora/field-token-stock.jsonl, what document-type filter, license source (bestoa vs.
- **Question**: For data/corpora/field-token-stock.jsonl, what document-type filter, license source (best_oa vs. primary), and token-per-doc prior should P3.01 apply?
- **Options Considered**:
  - `(Recommended) Filter field-token-stock.jsonl to scholarly prose types (article, preprint, review, conference-paper, book-chapter, dissertation, book, report — excluding datasets, paratext, conference abstracts, book reviews, editorials, and 'other'), partition 100% disjointly into 3 access buckets using best_oa_location.license (open_permissive | open_access_restricted | commercial_licensed), and apply SPEC §7.4's uniform full-text paper prior (5,000 low / 8,000 mid / 12,000 high tokens/doc, dedup_state: raw) — keeping both raw total works and works_has_fulltext in openalex-field-stats.jsonl for P3.11 calibration` **[CHOSEN]**
  - `Same 3 disjoint access buckets and 5k/8k/12k uniform prior, but count ALL OpenAlex works (301.5M, including datasets, abstracts, book reviews, and paratext) without a prose-type filter`
  - `Use prose-type works with primary_location.license (stricter publisher-only license check, ignoring permissive green-repository copies in best_oa_location) and 5k/8k/12k uniform prior`
  - `Use prose-type works with best_oa_location.license, but apply separate token priors for books/dissertations (e.g., 60k-100k) vs. articles/papers (5k-12k) already in P3.01`
- **Chosen Option**: (Recommended) Filter field-token-stock.jsonl to scholarly prose types (article, preprint, review, conference-paper, book-chapter, dissertation, book, report — excluding datasets, paratext, conference abstracts, book reviews, editorials, and 'other'), partition 100% disjointly into 3 access buckets using best_oa_location.license (open_permissive | open_access_restricted | commercial_licensed), and apply SPEC §7.4's uniform full-text paper prior (5,000 low / 8,000 mid / 12,000 high tokens/doc, ...
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/field-token-stock.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: temporal slices and canonical polish (sources.yaml refresh, Pass 4
- **Question**: Which temporal slices and canonical polish (sources.yaml refresh, Pass 4 accounting guard, SQL view, findings logging) should P3.01 include?
- **Options Considered**:
  - `(Recommended) Include all_time + pre_2022_cleanroom (<=2022 Low-Background baseline) + 2010-2026 annual curves (~119 cached zero-auth OpenAlex requests, ~$0.012 of the $0.10/day free budget, with optional OPENALEX_API_KEY hook), refresh src/openalex counts in data/corpora/sources.yaml, add a mechanical Pass 4 arithmetic invariant in validator.ts + SQL view v_openalex_field_supply in db-builder.ts, and log verified findings to data/synthesis/findings.jsonl if Stage 3-4 uncovers major anomalies` **[CHOSEN]**
  - `Include all_time + 2010-2026 annual curves only (skip pre_2022_cleanroom rows and skip SQL view / sources.yaml updates until P3.11)`
  - `Include all_time + pre_2022_cleanroom + 2010-2026 annual curves (with validator Pass 4 invariant and sources.yaml refresh), but defer SQL views and findings.jsonl logging to P3.11/P3.12`
- **Chosen Option**: (Recommended) Include all_time + pre_2022_cleanroom (<=2022 Low-Background baseline) + 2010-2026 annual curves (~119 cached zero-auth OpenAlex requests, ~$0.012 of the $0.10/day free budget, with optional OPENALEX_API_KEY hook), refresh src/openalex counts in data/corpora/sources.yaml, add a mechanical Pass 4 arithmetic invariant in validator.ts + SQL view v_openalex_field_supply in db-builder.ts, and log verified findings to data/synthesis/findings.jsonl if Stage 3-4 uncovers major anomalies
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/sources.yaml`, `data/synthesis/findings.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we structure the schema for data/corpora/directories/openalex-field-stats.jsonl so it cleanly | (Recommended) Add a dedicated typed OpenAlexFieldStatSchema for openalex_field_stats (explici... | `moderate` | No |
| Q2 | we map the 26 OpenAlex fields (plus 18.3M unclassified | (Recommended) Exact 100% disjoint partition with zero double-counting in field-token-stock.js... | `easy` | No |
| Q3 | For data/corpora/field-token-stock.jsonl, what document-type filter, license source (bestoa vs. | (Recommended) Filter field-token-stock.jsonl to scholarly prose types (article, preprint, rev... | `easy` | No |
| Q4 | temporal slices and canonical polish (sources.yaml refresh, Pass 4 | (Recommended) Include all_time + pre_2022_cleanroom (<=2022 Low-Background baseline) + 2010-2... | `easy` | No |
