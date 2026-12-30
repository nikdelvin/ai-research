# `/grill-me` Design Interrogation — `P3.05` (`phase_3_step_05`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_05.md`
- **Phase / Unit**: Phase `3` · `P3.05` (`[DATA]`) — Ingest Common Crawl Statistics & Data Provenance Initiative (`robots.txt` Attrition)
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.05`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: we store the 131-crawl Common Crawl monthly page, domain,
- **Question**: How should we store the 131-crawl Common Crawl monthly page, domain, fetch-status (`robots.txt` denied/skipped), and language telemetry?
- **Options Considered**:
  - `(Recommended) Add a dedicated 'common_crawl_stats' table ('data/corpora/directories/common-crawl-stats.jsonl', schema 'CommonCrawlStatSchema', mirroring 'P3.01' 'openalex_field_stats') storing all 131 crawls with flat numeric page/URL/digest/domain/fetch-status/language columns, PLUS aggregate token-stock rows in 'field_token_stock' and attrition curves in 'sociology_indicators'` **[CHOSEN]**
  - `Keep existing 54 tables unchanged — fold Common Crawl fetch-denied and page counts into 'sociology_indicators' and emit only summary snapshots in 'field_token_stock'`
  - `Add 'common_crawl_stats' AND a separate 'common_crawl_languages' long table (~13k rows across all 131 crawls x languages)`
- **Chosen Option**: (Recommended) Add a dedicated `common_crawl_stats` table (`data/corpora/directories/common-crawl-stats.jsonl`, schema `CommonCrawlStatSchema`, mirroring `P3.01` `openalex_field_stats`) storing all 131 crawls with flat numeric page/URL/digest/domain/fetch-status/language columns, PLUS aggregate token-stock rows in `field_token_stock` and attrition curves in `sociology_indicators`
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/directories/common-crawl-stats.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.05` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: data-provenance.ts structure the two live Data Provenance Initiative streams
- **Question**: How should `data-provenance.ts` structure the two live Data Provenance Initiative streams (`arXiv:2407.14933` `robots.txt`/ToS attrition and `dataprovenance.org/data_summaries.csv` ~3,918 dataset audits)?
- **Options Considered**:
  - `(Recommended) Ingest BOTH live 'arXiv:2407.14933' Consent-in-Crisis 'robots.txt'/ToS attrition & per-crawler asymmetry AND live aggregated license-use/synthetic-share metrics parsed from 'dataprovenance.org/data_summaries.csv' (~3,918 datasets) into 'sociology_indicators' (keeping 'usage_evidence' strictly for 'P3.09' and keeping total tables at 55)` **[CHOSEN]**
  - `Also add a dedicated 'dpi_dataset_audits' directory table storing all ~3,918 individual dataset audit rows from 'data_summaries.csv' alongside the 'sociology_indicators' attrition curves`
  - `Scope 'data-provenance.ts' strictly to 'arXiv:2407.14933' 'robots.txt'/ToS attrition curves and skip parsing 'data_summaries.csv' until 'P3.09'`
- **Chosen Option**: (Recommended) Ingest BOTH live `arXiv:2407.14933` Consent-in-Crisis `robots.txt`/ToS attrition & per-crawler asymmetry AND live aggregated license-use/synthetic-share metrics parsed from `dataprovenance.org/data_summaries.csv` (~3,918 datasets) into `sociology_indicators` (keeping `usage_evidence` strictly for `P3.09` and keeping total tables at 55)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/common-crawl.ts`, `packages/pipeline/src/adapters/data-provenance.ts`, `data/corpora/field-token-stock.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.05` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: we calibrate Common Crawl's token-stock waterfall (field-token-stock.jsonl & sources.yaml)
- **Question**: How should we calibrate Common Crawl's token-stock waterfall (`field-token-stock.jsonl` & `sources.yaml`) from the 346.57B cumulative pages / 324.47B unique digests / 106.07B unique URLs?
- **Options Considered**:
  - `(Recommended) Emit 3 waterfall rows in 'field-token-stock.jsonl' — (1) '2026-12' 'exact_dedup' across 324.47B unique digests (200/500/1000 tok -> 64.9T/162.2T/324.5T), (2) '2022-10' 'CC-MAIN-2022-40' Pre-Nov-2022 Clean-Room 'exact_dedup' baseline, and (3) '2026-12' 'quality_filtered' across 106.07B unique URLs calibrated to FineWeb/DCLM yields (150/350/700 tok -> 15.9T/37.1T/74.3T) — and update 'src/common-crawl' in 'sources.yaml' to 346.57B cumulative pages spanning quality-filtered low (~15.9T) to exact-dedup mid/high (~162.2T/324.5T)` **[CHOSEN]**
  - `Emit only '2026-12' and '2022-10' 'quality_filtered' rows calibrated to FineWeb/DCLM yields (~15.9T/37.1T/74.3T) and set 'sources.yaml' strictly to quality-filtered tokens`
  - `Emit a single '2026-12' 'raw' row on 346.57B cumulative pages using uniform 300/600/1000 tokens/page (104T/208T/347T)`
- **Chosen Option**: (Recommended) Emit 3 waterfall rows in `field-token-stock.jsonl` — (1) `2026-12` `exact_dedup` across 324.47B unique digests (200/500/1000 tok -> 64.9T/162.2T/324.5T), (2) `2022-10` `CC-MAIN-2022-40` Pre-Nov-2022 Clean-Room `exact_dedup` baseline, and (3) `2026-12` `quality_filtered` across 106.07B unique URLs calibrated to FineWeb/DCLM yields (150/350/700 tok -> 15.9T/37.1T/74.3T) — and update `src/common-crawl` in `sources.yaml` to 346.57B cumulative pages spanning quality-filtered low (~15...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/common-crawl.ts`, `packages/pipeline/src/adapters/data-provenance.ts`, `data/corpora/field-token-stock.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.05` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we store the 131-crawl Common Crawl monthly page, domain, | (Recommended) Add a dedicated `common_crawl_stats` table (`data/corpora/directories/common-cr... | `moderate` | No |
| Q2 | data-provenance.ts structure the two live Data Provenance Initiative streams | (Recommended) Ingest BOTH live `arXiv:2407.14933` Consent-in-Crisis `robots.txt`/ToS attritio... | `easy` | No |
| Q3 | we calibrate Common Crawl's token-stock waterfall (field-token-stock.jsonl & sources.yaml) | (Recommended) Emit 3 waterfall rows in `field-token-stock.jsonl` — (1) `2026-12` `exact_dedup... | `easy` | No |
