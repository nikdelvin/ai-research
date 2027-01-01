# `/grill-me` Design Interrogation — `P3.02` (`phase_3_step_02`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_02.md`
- **Phase / Unit**: Phase `3` · `P3.02` (`[DATA]`) — Ingest CORE 16,260 Data Providers (`__NEXT_DATA__` + Optional API v3 `/stats`)
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: Yes — see flagged Q&A entries below
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.02`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: https://core.ac.uk/data-providers is now behind a Cloudflare Managed Challenge while
- **Question**: Since https://core.ac.uk/data-providers is now behind a Cloudflare Managed Challenge while CORE's official REST API v3 is open (100 tokens/day anonymous, 1,000-5,000/day with a free CORE_API_KEY), how should P3.02 ingest the CORE 16,260 provider directory?
- **Options Considered**:
  - `(Recommended) Build the dual-mode official adapter (API v3 full scroll with CORE_API_KEY + local user-saved __NEXT_DATA__ HTML/JSON snapshot import + zero-auth /stats enrichment), and I will either add a free CORE_API_KEY to .env or save core.ac.uk/data-providers from my browser into .cache/raw/core-ac-uk/ before live ingest`
  - `Run zero-auth CORE API v3 now within the 100 tokens/day anonymous cap (global /aggregate country & software distributions + top 30-50 scholarly hubs via /v3/data-providers/{id} & /stats), while keeping full 16,260 scroll & __NEXT_DATA__ parsing ready for when CORE_API_KEY is added later`
  - `Use OpenAlex CC0 /sources?filter=type:repository (all ~5,000-10,000 global open repositories zero-auth) as a complementary zero-auth repository census alongside zero-auth CORE API v3 top-hub /stats enrichment`
  - Custom user selection: `I already have downloaded the page with list of all 16260 providers it’s in Downloads folder, for any additional info u can use zero-auth or any other public sources related to them, I don’t have any of their API key` **[CHOSEN]**
- **Chosen Option**: I already have downloaded the page with list of all 16260 providers it’s in Downloads folder, for any additional info u can use zero-auth or any other public sources related to them, I don’t have any of their API key
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/core-providers.ts`, `data/corpora/directories/core-data-providers.jsonl`, `data/corpora/field-token-stock.jsonl`
- **Rationale**: User directed a custom/non-recommended choice during the original interactive `/grill-me` interview for `P3.02`, logged faithfully here from primary session transcript.

## Q2: we extend SubProviderRecordSchema for the 16,260 CORE providers in
- **Question**: How should we extend SubProviderRecordSchema for the 16,260 CORE providers in data/corpora/directories/core-data-providers.jsonl?
- **Options Considered**:
  - `(Recommended) Extend SubProviderRecordSchema with 3 nullable fields (latitude, longitude, doi_count — preserving all 12,269 geo coordinates and API v3 countDoi while remaining 100% backward-compatible with P3.03 Scolary), and deterministically classify category on CORE rows (global_or_subject_hub | institutional_repository | journal_or_ojs_portal | other_provider)` **[CHOSEN]**
  - `Extend SubProviderRecordSchema with nullable latitude, longitude, and doi_count, but leave category: null on CORE rows (avoiding any heuristic provider classification)`
  - `Keep SubProviderRecordSchema strictly unchanged (dropping lat/lon and countDoi, storing only the existing 15 columns)`
- **Chosen Option**: (Recommended) Extend SubProviderRecordSchema with 3 nullable fields (latitude, longitude, doi_count — preserving all 12,269 geo coordinates and API v3 countDoi while remaining 100% backward-compatible with P3.03 Scolary), and deterministically classify category on CORE rows (global_or_subject_hub | institutional_repository | journal_or_ojs_portal | other_provider)
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/directories/core-data-providers.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: How many major scholarly hubs should P3.02 enrich via
- **Question**: How many major scholarly hubs should P3.02 enrich via zero-auth CORE API v3 /v3/data-providers/{id}/stats (which allows 10 requests per 10-minute window without an API key)?
- **Options Considered**:
  - `(Recommended) Enrich the curated Top-10 global scholarly mega-hubs via zero-auth CORE API v3 /stats in a single 10-token window (#144 arXiv, #150 PMC, #4786 Crossref, #645 DOAJ, #324 Zenodo, #2973 HAL, #145 CiteSeerX, #4656 Europe PMC, #160 PhilPapers, #151 NASA NTRS — finishes in ~5 seconds, cached for 0-req offline replay, with automatic expansion if CORE_API_KEY is ever set)` **[CHOSEN]**
  - `Enrich Top-20 global + university mega-hubs across two 10-minute zero-auth windows (adds #636 CERN, #14247 OSTI, #5973 SciELO, #1941 Redalyc, #178 DSpace@MIT, #660 Harvard DASH, #183 UC eScholarship, #88 Oxford ORA, #27 Cambridge Apollo, #432 Munich RePEc — takes ~11 minutes total)`
  - `Skip live API v3 /stats enrichment for now and ingest only the 16,260 directory metadata rows from the downloaded HTML snapshot`
- **Chosen Option**: (Recommended) Enrich the curated Top-10 global scholarly mega-hubs via zero-auth CORE API v3 /stats in a single 10-token window (#144 arXiv, #150 PMC, #4786 Crossref, #645 DOAJ, #324 Zenodo, #2973 HAL, #145 CiteSeerX, #4656 Europe PMC, #160 PhilPapers, #151 NASA NTRS — finishes in ~5 seconds, cached for 0-req offline replay, with automatic expansion if CORE_API_KEY is ever set)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/core-providers.ts`, `data/corpora/directories/core-data-providers.jsonl`, `data/corpora/field-token-stock.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: P3.02 populate data/corpora/field-token-stock.jsonl (avoiding double-counting against OpenAlex) and what
- **Question**: How should P3.02 populate data/corpora/field-token-stock.jsonl (avoiding double-counting against OpenAlex) and what validator/SQL-view polish should we add?
- **Options Considered**:
  - `(Recommended) Emit 1 global src/core-ac-uk triangulation row into field-token-stock.jsonl (field/general-multidisciplinary, access_bucket: open_access_restricted, dedup_state: raw, anchored to CORE's published free full-text corpus so P3.11 contrasts CORE's multi-repo ceiling vs. OpenAlex's 71.8M has_fulltext without sub-vs-total double-counting), keep per-hub verified /stats counts cleanly in core-data-providers.jsonl, add Pass 4j validator guards (lat/lon bounds, fulltext <= metadata, unique external_id) and SQL view v_core_provider_concentration, and log verified anomalies to findings.jsonl` **[CHOSEN]**
  - `Emit only verified API v3 /stats mega-hub full-text counts into field-token-stock.jsonl (mapping domain-pure hubs like #150 PMC -> field/medicine and #160 PhilPapers -> field/arts-humanities, plus remaining hubs -> field/general-multidisciplinary) without a global CORE-wide aggregate row`
  - `Leave field-token-stock.jsonl untouched in P3.02 (storing all 16,260 providers + Top-10 /stats strictly in core-data-providers.jsonl and deferring CORE token-stock triangulation to P3.11)`
- **Chosen Option**: (Recommended) Emit 1 global src/core-ac-uk triangulation row into field-token-stock.jsonl (field/general-multidisciplinary, access_bucket: open_access_restricted, dedup_state: raw, anchored to CORE's published free full-text corpus so P3.11 contrasts CORE's multi-repo ceiling vs. OpenAlex's 71.8M has_fulltext without sub-vs-total double-counting), keep per-hub verified /stats counts cleanly in core-data-providers.jsonl, add Pass 4j validator guards (lat/lon bounds, fulltext <= metadata, uniqu...
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/field-token-stock.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | https://core.ac.uk/data-providers is now behind a Cloudflare Managed Challenge while | I already have downloaded the page with list of all 16260 providers it’s in Downloads folder,... | `easy` | Yes |
| Q2 | we extend SubProviderRecordSchema for the 16,260 CORE providers in | (Recommended) Extend SubProviderRecordSchema with 3 nullable fields (latitude, longitude, doi... | `moderate` | No |
| Q3 | How many major scholarly hubs should P3.02 enrich via | (Recommended) Enrich the curated Top-10 global scholarly mega-hubs via zero-auth CORE API v3 ... | `easy` | No |
| Q4 | P3.02 populate data/corpora/field-token-stock.jsonl (avoiding double-counting against OpenAlex) and what | (Recommended) Emit 1 global src/core-ac-uk triangulation row into field-token-stock.jsonl (fi... | `easy` | No |
