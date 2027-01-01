# `/grill-me` Design Interrogation — `P3.08` (`phase_3_step_08`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_08.md`
- **Phase / Unit**: Phase `3` · `P3.08` (`[DATA]`) — Compile Bibliographic, Catalog & Shadow-Library Supply Ceilings (Metadata Stats Only)
- **Prerequisites Verified**: `P3.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.08`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: P3.08 Source Registry Scope (1/3): Currently sources.yaml bundles HathiTrust
- **Question**: P3.08 Source Registry Scope (1/3): Currently sources.yaml bundles HathiTrust (~18.7M digitized volumes, ~40% public domain / ~60% in-copyright) inside src/project-gutenberg (78,572 free eBooks), while Google Books (~40M scanned titles) sits inside src/google-search-youtube-books. How should we structure the Class 4 book/catalog sources?
- **Options Considered**:
  - `(Recommended) Refresh all 5 existing Class 4 sources in sources.yaml + add a dedicated src/hathitrust entry (separating HathiTrust's ~18.7M-19M volumes / 40% PD from Project Gutenberg's 78.6k eBooks) and record Google Books (~40M scanned) + Taycher global unique-book ceilings in field-token-stock.jsonl` **[CHOSEN]**
  - `Keep strictly the 5 existing Class 4 IDs in sources.yaml (leaving HathiTrust bundled inside src/project-gutenberg) and record disaggregated rows in field-token-stock.jsonl only`
  - `Add both src/hathitrust AND a separate src/google-books-scanned entry in sources.yaml (expanding Class 4 from 5 to 7 entries)`
- **Chosen Option**: (Recommended) Refresh all 5 existing Class 4 sources in sources.yaml + add a dedicated src/hathitrust entry (separating HathiTrust's ~18.7M-19M volumes / 40% PD from Project Gutenberg's 78.6k eBooks) and record Google Books (~40M scanned) + Taycher global unique-book ceilings in field-token-stock.jsonl
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/field-token-stock.jsonl`, `data/corpora/sources.yaml`, `data/observations/sources.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P3.08 Pipeline & Closed/Gated Source Handling (2/3): Anna's Archive
- **Question**: P3.08 Pipeline & Closed/Gated Source Handling (2/3): Anna's Archive permanently shut down on 2026-12-16 and hathitrust.org/about/statistics/ returns Cloudflare HTTP 403 (never bypassed), while OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv, HathiTrust home + hathi_file_list.json, and Wikipedia REST API all return HTTP 200 zero-auth. How should we ingest and verify P3.08?
- **Options Considered**:
  - `(Recommended) Build zero-auth adapter bibliographic-meta (#32, matching SPEC.md:879) that live-fetches & SHA-256-caches open HTTP 200 sources (OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv metadata, HathiTrust home + hathi_file_list.json, Wikipedia Anna's Archive summary), pairing them with cited pre-closure public-record aggregates for Anna's Archive & HathiTrust PD splits (zero Cloudflare bypass, zero shadow-domain scraping, zero payload links)` **[CHOSEN]**
  - `Skip building an adapter and hand-edit sources.yaml + field-token-stock.jsonl statically without cached live WorldCat/IA/Gutenberg hashes`
  - `Build bibliographic-meta adapter for WorldCat/IA/Gutenberg only, and defer HathiTrust & Anna's Archive shadow-library ceilings until manual browser HTML snapshots are supplied`
- **Chosen Option**: (Recommended) Build zero-auth adapter bibliographic-meta (#32, matching SPEC.md:879) that live-fetches & SHA-256-caches open HTTP 200 sources (OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv metadata, HathiTrust home + hathi_file_list.json, Wikipedia Anna's Archive summary), pairing them with cited pre-closure public-record aggregates for Anna's Archive & HathiTrust PD splits (zero Cloudflare bypass, zero shadow-domain scraping, zero payload links)
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.08 Denominator Calibration & Guardrails (3/3): Live data reveals
- **Question**: P3.08 Denominator Calibration & Guardrails (3/3): Live data reveals our seeded WorldCat (15T-60T) & IA (44M) figures overcounted raw bibliographic records/mixed texts as unique books, while P3.07 empirically measured 99k-137k tokens/book across Books3, PG-19, and Common Pile. How should we calibrate the book & paywalled-journal ceilings?
- **Options Considered**:
  - `(Recommended) Correct WorldCat & IA overcounts using empirical P3.07 book priors (80k/110k/150k tok/unique book -> ~170M unique global books = 13.2T/18.7T/27.0T, vs naive 35T-60T), separate raw files vs unique works for Anna's Archive (books vs Sci-Hub papers without double-counting OpenAlex), and add SQL view v_book_supply_ceilings + Pass 4n shadow-library metadata-only guard` **[CHOSEN]**
  - `Apply the WorldCat/IA/Anna's Archive denominator corrections in sources.yaml & field-token-stock.jsonl, but skip adding a new SQL view and Pass 4n validator pass`
  - `Keep raw bibliographic record counts (632.5M WorldCat / 53.9M IA texts) as book denominators to stay closer to the original seeded 15T-60T range`
- **Chosen Option**: (Recommended) Correct WorldCat & IA overcounts using empirical P3.07 book priors (80k/110k/150k tok/unique book -> ~170M unique global books = 13.2T/18.7T/27.0T, vs naive 35T-60T), separate raw files vs unique works for Anna's Archive (books vs Sci-Hub papers without double-counting OpenAlex), and add SQL view v_book_supply_ceilings + Pass 4n shadow-library metadata-only guard
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/field-token-stock.jsonl`, `data/corpora/sources.yaml`, `data/observations/sources.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | P3.08 Source Registry Scope (1/3): Currently sources.yaml bundles HathiTrust | (Recommended) Refresh all 5 existing Class 4 sources in sources.yaml + add a dedicated src/ha... | `easy` | No |
| Q2 | P3.08 Pipeline & Closed/Gated Source Handling (2/3): Anna's Archive | (Recommended) Build zero-auth adapter bibliographic-meta (#32, matching SPEC.md:879) that liv... | `easy` | No |
| Q3 | P3.08 Denominator Calibration & Guardrails (3/3): Live data reveals | (Recommended) Correct WorldCat & IA overcounts using empirical P3.07 book priors (80k/110k/15... | `easy` | No |
