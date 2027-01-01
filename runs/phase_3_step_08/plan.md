# Implementation Plan — `P3.08` (Compile Bibliographic, Catalog & Shadow-Library Supply Ceilings (Metadata Stats Only))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_08`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_08.md`

## Goal Description
Quantify book and paywalled-journal supply ceilings from published aggregate metadata statistics of OCLC WorldCat, Internet Archive, Project Gutenberg, HathiTrust, and Anna's Archive (`/datasets` aggregate counts ONLY — zero copyrighted files or payload links).

## Locked Decisions From `grill.md`
- **Q1 (P3.08 Source Registry Scope (1/3): Currently sources.yaml bundles HathiTrust)**: (Recommended) Refresh all 5 existing Class 4 sources in sources.yaml + add a dedicated src/hathitrust entry (separating HathiTrust's ~18.7M-19M volumes / 40% PD from Project Gutenberg's 78.6k eBooks) and record Google Books (~40M scanned) + Taycher global unique-book ceilings in field-token-stock.jsonl
- **Q2 (P3.08 Pipeline & Closed/Gated Source Handling (2/3): Anna's Archive)**: (Recommended) Build zero-auth adapter bibliographic-meta (#32, matching SPEC.md:879) that live-fetches & SHA-256-caches open HTTP 200 sources (OCLC Inside WorldCat, IA Solr API, Project Gutenberg pg_catalog.csv metadata, HathiTrust home + hathi_file_list.json, Wikipedia Anna's Archive summary), pairing them with cited pre-closure public-record aggregates for Anna's Archive & HathiTrust PD splits (zero Cloudflare bypass, zero shadow-domain scraping, zero payload links)
- **Q3 (P3.08 Denominator Calibration & Guardrails (3/3): Live data reveals)**: (Recommended) Correct WorldCat & IA overcounts using empirical P3.07 book priors (80k/110k/150k tok/unique book -> ~170M unique global books = 13.2T/18.7T/27.0T, vs naive 35T-60T), separate raw files vs unique works for Anna's Archive (books vs Sci-Hub papers without double-counting OpenAlex), and add SQL view v_book_supply_ceilings + Pass 4n shadow-library metadata-only guard

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.08`: Bibliographic, Catalog & Shadow-Library Supply Ceilings (Metadata Stats Only)

> **Atomic Step**: `P3.08` (`[DATA]`) in [ROADMAP.md](ROADMAP.md)
> **Dependencies Verified `[x]`**: `P3.01` (`[x]`)
> **User-Approved `/grill-me` Decisions**:
> 1. **Registry Scope**: Refresh all `5` existing Class 4 sources in [sources.yaml](data/corpora/sources.yaml) (`src/oclc-worldcat`, `src/internet-archive`, `src/project-gutenberg`, `src/annas-archive-meta`, `src/books3-historical`), add a dedicated **`src/hathitrust`** entry separating HathiTrust's `~18.7M–19.0M` digitized volumes (`~40%` PD / `~60%` in-copyright) from Project Gutenberg's `78,572` eBooks, and record Google Books (`~40M+` scanned) + Taycher global unique-book ceilings in [field-token-stock.jsonl](data/corpora/field-token-stock.jsonl).
> 2. **Pipeline & Gated/Closed Sources**: Build zero-auth deterministic adapter `#32` (`bibliographic-meta`, matching `SPEC.md:879`) live-fetching & SHA-256-caching open `HTTP 200` metadata sources (**OCLC Inside WorldCat**, **Internet Archive Solr API**, **Project Gutenberg `pg_catalog.csv`** [CC0 metadata catalog ONLY — zero book texts], **HathiTrust homepage + `hathi_file_list.json`**, **Epoch AI `arXiv:2211.04325`**, and **Wikipedia REST API `Anna's Archive` summary**), paired with strictly cited documentary aggregate totals for HathiTrust PD splits (since `/about/statistics/` is Cloudflare-403 gated — never bypassed) and Anna's Archive's pre-closure Dec 16, 2026 published counts (`metadata_stats_url: null` on `shadow_gray_market` entries; zero shadow-domain scraping or payload links).
> 3. **Denominator Calibration & Guardrails**: Correct naive WorldCat (`15T–60T`) & Internet Archive (`44M–54M` mixed texts) book overcounts using empirical `P3.07` + Epoch AI per-book priors (`80k / 110k / 150k` tokens/unique book), separate raw shadow files from deduplicated unique books and Sci-Hub paywalled papers (triangulated against `P3.01` OpenAlex without double-counting), add validator **Pass `4n`** (shadow-library metadata-only hygiene across `training_sources`, `sources`, and `field_token_stock`), and add SQL view #18 **`v_book_supply_ceilings`**.

> [!CAUTION]
> **Strict Metadata-Only & Anti-Bypass Legal Compliance**: Zero copyrighted books, full-text papers, torrents, magnet links, `/md5/`, `/download/`, or `/book/` URLs are ever downloaded, cached, mirrored, or linked. Anna's Archive ceased operations on `2026-12-16` and HathiTrust's `/about/statistics/` is Cloudflare-403 gated; neither is ever bypassed or scraped directly.

---

## 1. Verified Live Zero-Auth Primary Sources & Empirical Priors

| Source | Live Endpoint (`HTTP 200`, Zero-Auth) | Verified Dec 2026 Live Figures | Key Denominator Finding |
|---|---|---|---|
| **OCLC Inside WorldCat** | `https://www.oclc.org/en/worldcat/inside-worldcat.html` | **`632,502,346`** bibliographic records (`+4.21%` YoY), **`3,684,897,821`** holdings, **`488`** languages (`39%` English = `245.87M`, `61%` Non-English), `71` non-Latin scripts (`37.0M` CJK), **`103.68M`** Knowledge Base e-resources (`Nov 2026`) | Raw bibliographic records include multiple editions, serials, audio, visual, maps & scores — **not** `632M` unique books! Taycher/Google deduplication (`129.86M` in 2010) + `~2.5M/yr` new titles → **`~170M` (`165M–180M`) global unique books** (`~66M` English). |
| **Internet Archive Solr API** | `https://archive.org/advancedsearch.php?q=...&rows=0&output=json` | **`53,940,299`** `mediatype:texts` (`38.72M` English `71.8%`; `9.93M` pre-1930 `18.4%`; `1.04M` `2023–2026`), of which **`5,763,759`** are `collection:internetarchivebooks` (`4,426,710` `inlibrary` CDL lending; `5,469,841` `printdisabled`) | Only **`10.7%`** (`5.76M / 53.94M`) of IA `mediatype:texts` are digitized books; treating `53.94M` texts as books overcounts book supply by **~9.4×**. |
| **Project Gutenberg Catalog** | `https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv` (`21.26 MB` CC0 metadata CSV, zero book text) | **`79,823`** catalog rows: **`78,572`** `Type=Text` eBooks (`1,114` Sound, `89` Dataset, `33` Image), of which **`62,197` (`79.16%`)** are English (`fr` `4,230`, `fi` `3,699`, `de` `2,457`, `zh` `435`) | **`2.03×` over-indexed on English** vs. WorldCat (`79.2%` vs. `39.0%`); yields only **`8.25B` mid tokens** (`6.29B–11.0B`) — `<0.05%` of global unique books! |
| **HathiTrust Digital Library** | `https://www.hathitrust.org/` (`18M+`) + `https://www.hathitrust.org/files/hathifiles/hathi_file_list.json` (`2026-12-01` manifest `1.24 GB`) + published HathiTrust stats | **`~18.7M–19.0M`** digitized volumes (`~8.48M` unique book titles, `~469k` serial titles), **`~40%` (`~7.5M` volumes / `~3.4M` unique books)** public domain / CC (`+76k` Jan 2025, `+78k` Jan 2026 Public Domain Day) vs. **`~60%`** in-copyright | Bridges the gap between Gutenberg (`78.6k`) and Google Books (`40M+`): public-domain digitized books total **`~0.37T–0.82T` mid tokens** vs. **`~0.93T–1.24T`** in-copyright HathiTrust volumes. |
| **Google Books (Digitized Ceiling)** | Published Google Books 15th-anniversary & Taycher (2010) milestones + Epoch AI `arXiv:2211.04325` | **`40M+`** scanned distinct book titles (vs. `129.86M` unique books in history as of 2010 → `~170M` by 2026) | **`~4.40T` mid tokens (`3.20T–6.00T`)** — confirming that **every book Google ever scanned** is still `<30%` of a single `15T` frontier training run! |
| **Anna's Archive (Pre-Closure Dec 16, 2026) & `Books3`** | Wikipedia REST API (`Anna's_Archive`) + published pre-closure / *Kadrey v. Meta* court-record aggregates + `P3.07` `Books3` `E1` exact (`arXiv:2101.00027` & `arXiv:2211.04325`) | Permanently ceased operations **`2026-12-16`**. Final pre-closure published scale: **`~72M`** raw book files across editions/formats (`~25M–40M` est. deduplicated unique books across LibGen.li `214 TB`, LibGen.rs `88 TB`, Z-Library `99 TB`, DuXiu, IA lending) + **`~95M` Sci-Hub PDFs** (`94 TB`; `~240M` expanded SciDB paper links), **`~1.1 PB`** total (`81.7 TB` torrented in *Kadrey v. Meta* discovery). `Books3`: **`196,640`** books = **`26.85B` exact GPT-2 tokens (`136.6k` tok/book)**. | Triangulates directly against `P3.01` OpenAlex (`169.3M` closed-access scholarly prose works = `1.35T` mid tokens): Sci-Hub's `~95M` PDFs cover `~56%` of closed scholarly prose (`~0.76T` mid tokens), while deduplicated shadow books add **`~2.75T–4.40T`** (`~3.3T` mid) — proving shadow libraries cannot escape Wave 1 data exhaustion at `15T–36T` token budgets! |

### Empirical Per-Book Token Prior Calibration (Anchored to 5 Independent `E1` Measurements)
- `The Pile` Table 1 × Table 7 (`Books3`): `100.96 GiB × 1.0737 × 0.2477 / 196,640` = **`136.6k` GPT-2 tokens/book**
- `Epoch AI` `arXiv:2211.04325` Table 4 (`Books3`): `587,352 chars / 4.15 chars/tok` = **`141.5k` GPT-2 tokens/book**
- `The Pile` (`Gutenberg PG-19`, `28,752` books): **`108.8k` GPT-2 tokens/book**
- `Common Pile v0.1` (`Project Gutenberg`, `55,454` filtered): `5.7B / 55,454` = **`102.8k` Comma tokens/book**
- `Common Pile v0.1` (`Pre-1929 Books`, `124,898` filtered): `12.4B / 124,898` = **`99.3k` Comma tokens/book**
- **Calibrated Unique-Book Prior**: **`80,000` (low) / `110,000` (mid) / `150,000` (high) tokens per unique book** (`5,000 / 8,000 / 12,000` tokens per scholarly paper, consistent with `P3.01` OpenAlex).

---

## 2. Proposed Changes

### 2.1 Registry & Validator Updates
- **[data/corpora/sources.yaml](data/corpora/sources.yaml)**:
  - Add **`src/hathitrust`** (`HathiTrust Digital Library`, `books_catalogs_shadow`, `open_access_restricted`, `18.7M` digitized volumes / `~8.48M` unique book titles, `~40%` public domain vs. `~60%` in-copyright) cleanly separated from `src/project-gutenberg`.
  - Preserve all `# Class 1..9` YAML comments when refreshing Class 4 entries (`src/oclc-worldcat`, `src/internet-archive`, `src/project-gutenberg`, `src/hathitrust`, `src/annas-archive-meta`, `src/books3-historical`).
- **[packages/cli/src/validator.ts](packages/cli/src/validator.ts)**:
  - Add **Pass `4n`** (Shadow-Library Metadata-Only & Payload-Link Guard) mechanically verifying across `training_sources`, `sources`, and `field_token_stock` that:
    1. No `shadow_gray_market` entry in `training_sources` carries a forbidden payload/torrent/mirror URL (reinforcing schema regex with domain-level checks for `/md5/`, `/download/`, `/book/`, `.torrent`, `magnet:`, `annas-archive.*`, `libgen.*`, `z-lib.*`, `sci-hub.*`).
    2. No `PrimarySource` record in `sources.jsonl` links to a shadow-library download/payload domain or torrent URI.
    3. Every `field_token_stock` row linked to a `shadow_gray_market` source uses `access_bucket: 'shadow_gray_market'` and cites a valid `metadata_only` or `structured_digest_only` `PrimarySource` (never `full_markdown_snapshot`).
- **[packages/cli/src/db-builder.ts](packages/cli/src/db-builder.ts)**:
  - Add SQL view #18 **`v_book_supply_ceilings`** (`18` SQL views / `19` JSON view exports in `dist/views/`) joining `field_token_stock` × `training_sources` × `sources` for all `books_catalogs_shadow` sources plus `src/google-search-youtube-books` book ceilings, computing `tokens_low_trillions`, `tokens_mid_trillions`, `tokens_high_trillions`, `avg_tokens_per_doc_prior`, `access_bucket`, `dedup_state`, and `share_of_worldcat_unique_books_pct`.

### 2.2 Zero-Auth Deterministic Adapter `#32` (`bibliographic-meta`) & Tests
- **[packages/pipeline/src/adapters/bibliographic-meta.ts](packages/pipeline/src/adapters/bibliographic-meta.ts)** *(NEW)*:
  - Live-fetches & SHA-256-caches `10` zero-auth `HTTP 200` endpoints under `.cache/raw/bibliographic-meta/<date>/`:
    1. `https://www.oclc.org/en/worldcat/inside-worldcat.html` (parses exact `632,502,346` records, `3,684,897,821` holdings, `488` languages, `39%` English / `245.87M`, `103,680,306` Knowledge Base records)
    2. `https://archive.org/advancedsearch.php?q=...&rows=0&output=json` (`6` targeted metadata count queries: all texts, English texts, pre-1930 texts, `internetarchivebooks`, `inlibrary`, `2023–2026` texts)
    3. `https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv` (RFC-4180 metadata-only CSV parse: exact `78,572` `Text` eBooks, `62,197` English `79.16%`, top-10 languages)
    4. `https://www.hathitrust.org/` + `https://www.hathitrust.org/files/hathifiles/hathi_file_list.json` (verifies `18 million+` and latest `hathi_full_YYYYMMDD.txt.gz` monthly catalog snapshot date/size without bypassing `/about/statistics/` 403)
    5. `https://en.wikipedia.org/api/rest_v1/page/summary/Anna%27s_Archive` (verifies documentary public-record shutdown date `2026-12-16` with zero direct access to shadow domains)
    6. `https://arxiv.org/html/2211.04325` (Epoch AI *Will we run out of data?* Table 4 `Books3` `587,352 chars / 4.15 chars/tok` calibration check)
  - Emits:
    - **`6` refreshed `training_sources`** (`src/oclc-worldcat`, `src/internet-archive`, `src/project-gutenberg`, `src/hathitrust`, `src/annas-archive-meta`, `src/books3-historical`)
    - **`11` calibrated `field_token_stock` ceiling rows** cleanly distinguishing:
      1. `src/oclc-worldcat` — Global unique published books ceiling (`~170M` Taycher/WorldCat deduplicated books → `13.2T / 18.7T / 27.0T` tokens, `dedup_state: 'exact_dedup'`)
      2. `src/oclc-worldcat` — English unique published books subset (`39%` WorldCat English share → `~66.3M` unique English books → `5.30T / 7.29T / 9.95T`)
      3. `src/google-search-youtube-books` — Google Books digitized ceiling (`40M` scanned distinct titles → `3.20T / 4.40T / 6.00T`, `proprietary_first_party`)
      4. `src/hathitrust` — Public-domain / CC digitized book titles (`~3.4M` unique titles / `~7.5M` volumes → `0.27T / 0.37T / 0.51T`, `open_permissive`)
      5. `src/hathitrust` — In-copyright digitized book titles (`~5.08M` unique titles / `~11.2M` volumes → `0.41T / 0.56T / 0.76T`, `commercial_licensed`)
      6. `src/internet-archive` — Digitized books (`collection:internetarchivebooks` = `5.76M` live → `0.46T / 0.63T / 0.86T`, `open_access_restricted`)
      7. `src/internet-archive` — Broader non-book texts (`53.94M - 5.76M = 48.18M` periodicals/microfilm/docs/PDFs calibrated at `10k/20k/40k` tok/item → `0.48T / 0.96T / 1.93T`, explicitly separating mixed texts from books!)
      8. `src/project-gutenberg` — Public-domain Text eBooks (`78,572` live `pg_catalog.csv` → `6.29B / 8.25B / 11.00B`, `open_permissive`)
      9. `src/annas-archive-meta` — Deduplicated shadow-library books ceiling (`~30M` est. unique titles out of `~72M` raw multi-format files pre-Dec-2026 closure → `2.40T / 3.30T / 4.50T`, `shadow_gray_market`)
      10. `src/annas-archive-meta` — Sci-Hub paywalled scholarly PDFs ceiling (`~95M` full-text PDFs / `94 TB`, covering `~56%` of OpenAlex `169.3M` closed prose → `0.48T / 0.76T / 1.14T`, `shadow_gray_market`, `field/general-multidisciplinary`)
      11. `src/books3-historical` — Historical `Books3` measured baseline (`196,640` books → `21.6B / 26.85B / 28.0B` `measured_exact` from `The Pile` Table 1×7, `shadow_gray_market`)
    - **`6` `metadata_only` `PrimarySource` records** (OCLC WorldCat Nov 2026, IA Solr Dec 2026, Project Gutenberg Catalog Dec 2026, HathiTrust Digital Library Dec 2026, Epoch AI `arXiv:2211.04325`, and Anna's Archive Documentary Pre-Closure Public Record Dec 2026).
- **[packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)**: Register `bibliographicMetaAdapter` (`#32`).
- **[packages/pipeline/test/bibliographic-meta.test.ts](packages/pipeline/test/bibliographic-meta.test.ts)** *(NEW)* + **[packages/cli/test/pipeline.test.ts](packages/cli/test/pipeline.test.ts)**: Unit tests for WorldCat HTML parsing, Gutenberg `pg_catalog.csv` parsing, IA Solr parsing, HathiFiles manifest parsing, `viewsWritten.length === 19`, and Pass `4n` shadow-library URL/snapshot rejection.

### 2.3 Stage 3–6 Scientific Audit, Findings & Docs
- Run live `bun run sync bibliographic-meta` into `staging/`, audit every book/journal ceiling ratio against `P3.01` OpenAlex (`251.64M` prose / `169.3M` closed) and `P3.07` `Common Pile` / `The Pile` (`Books3`), preserve all YAML comments when merging `data/corpora/sources.yaml`, append Paper VIII finding #30 to `data/synthesis/findings.jsonl`, update `AGENTS.md`, `SPEC.md`, `ATTRIBUTION.md`, `ROADMAP.md` (`P3.08` `[x]`, Phase 3 `8/14`, Total `25/114`, Next `P3.09`), and `walkthrough.md`.

---

## 3. Verification Plan

1. `bun test packages/pipeline/test/bibliographic-meta.test.ts` — verify parsers and metadata-only invariants.
2. Live `bun run sync bibliographic-meta` → Stage 3–4 audit → `bun run merge <runId> --apply` (restoring `# Class 1..9` comments in `data/corpora/sources.yaml` cleanly!).
3. Re-run `bun run sync <adapter> --offline` across all **`10 / 10`** Phase 3 adapters verifying exact `0` diffs.
4. `bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) MUST exit `0`, plus live `bun run query "SELECT * FROM v_book_supply_ceilings"` verification.
5. Delete temporary `staging/`; do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
