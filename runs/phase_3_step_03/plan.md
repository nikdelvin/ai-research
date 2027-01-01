# Implementation Plan — `P3.03` (Ingest Scolary Scholarly Tools (Astro JSON Decoder) & Preprint/Bio-Bank Metadata Stats)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_03`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_03.md`

## Goal Description
Build deterministic Astro `<astro-island props>` tuple decoder (`[0, val]`/`[1, arr]`) for `scolary.com/tools`, plus refresh live metadata counts for arXiv, PubMed/PMC, bioRxiv/medRxiv/ChemRxiv, BASE, Zenodo, and PDB/GenBank/UniProt.

## Locked Decisions From `grill.md`
- **Q1 (we store the rich Astro island fields (description, isOpenSource,)**: (Recommended) Add 2 optional nullable columns to SubProviderRecordSchema (description and is_open_source, defaulting to null for 100% backward compatibility with CORE's 16,260 rows) so Scolary's tool descriptions, open-source flags, workflow categories, and fieldOfScience tags are preserved natively in SQLite and Parquet
- **Q2 (P3.03 handle the live preprint/repository/bio-bank counts across adapters, sources.yaml,)**: (Recommended) Refresh all 6 live source entries in data/corpora/sources.yaml (src/scolary-directory, src/arxiv, src/pubmed-pmc, src/biorxiv-medrxiv-chemrxiv, src/zenodo-hal-openaire, src/bio-sequence-banks — preserving YAML comments and noting BASE's Anubis PoW gate) AND emit 5 audited repository-level triangulation rows into data/corpora/field-token-stock.jsonl so P3.11 can query arXiv, PMC-OA, bioRxiv/medRxiv/ChemRxiv, Zenodo/HAL/DOAJ, and GenBank/UniProt/PDB directly in SQLite
- **Q3 (P3.03 calibrate doccount and token bounds for src/bio-sequence-banks given)**: (Recommended) Calibrate src/bio-sequence-banks strictly on experimental/curated sequences (425.32M entries = 270.83M traditional GenBank [9.99T bases] + 154.22M UniProtKB [~51B AA] + 265,176 experimental PDB structures, excluding synthetic AlphaFold DB predictions from Wave 1 doc counts) with 1.7T / 5.0T / 15.0T token bounds, while documenting GenBank's 6.90B WGS/TSA/TLS assemblies (57.75T extra bases -> 67.74T total bp) and AlphaFold DB (>200M) explicitly in notes and findings.jsonl

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.03`: Ingest Scolary Scholarly Tools (Astro JSON Decoder) & Preprint/Bio-Bank Metadata Stats

## Goal Description

Execute atomic step **`P3.03`** (`[DATA]`) in Phase 3 (Ring 1B — Training Data Universe) to build a deterministic, zero-auth ingestion adapter (`packages/pipeline/src/adapters/scolary.ts`) that:
1. **Decodes all `335 / 335` (`100%`) Scolary scholarly workflow tools** via a pure TypeScript Astro `<astro-island props>` tuple decoder (`[0, val]` primitives/objects, `[1, arr]` arrays, `[0]` 1-element `undefined`/`null` sentinel) fetched from Scolary's 5 `robots.txt`-permitted category pages (`/category/{planning,exploring,analyzing,documenting,publishing}`, since `/tools` returns S3 `AccessDenied`), deduplicating cross-category overlaps (`619 → 335` unique tools) and sanitizing `8` parenthesized slugs + `2` `\u00a0` non-breaking spaces.
2. **Refreshes live zero-auth official metadata counts** for all reachable preprint, repository, and biological-sequence banks in `data/corpora/sources.yaml`:
   - **arXiv** (`https://arxiv.org/stats/get_monthly_submissions` CSV, `426` months `1991–2026`): **`3,318,515`** cumulative submissions (`41,457` in Dec 2026);
   - **PubMed & PMC** (NCBI E-utilities sequential JSON): PubMed **`41,640,639`**, PMC Total **`12,927,496`**, PMC Open Access **`8,514,506`** (`65.9%`);
   - **bioRxiv / medRxiv / ChemRxiv**: `api.biorxiv.org` bioRxiv **`367,512`** unique (`505,485` versioned), medRxiv **`94,679`** unique (`117,501` versioned), OpenAlex `S4393918830` ChemRxiv **`13,827`** → **`476,018`** unique preprints (`636,813` versioned);
   - **Zenodo / HAL / DOAJ / SSRN / OpenAIRE**: Zenodo **`8,191,492`** (`5,390,416` pubs), HAL **`4,798,349`**, DOAJ **`14,247,383`**, SSRN (OpenAlex `S4210172589`) **`910,306`** (`28,147,530` direct repo works; plus OpenAIRE **`242,790,038`** aggregator pubs);
   - **Experimental Bio-Sequence & Structure Banks**: RCSB PDB **`265,176`** experimental 3D structures, UniProtKB **`154,222,205`** protein sequences (`576,073` reviewed Swiss-Prot), **NCBI GenBank Release 275.0 (`2026-12-15` `gbrel.txt`)** **`270,832,765`** traditional sequences (**`9.99T` bases**) + **`6,898,588,046`** WGS/TSA/TLS sequences (**`57.75T` bases** → **`67.74T` DNA/RNA bases total**), and AlphaFold DB (`>200M` synthetic structures — documented in notes, excluded from Wave 1 experimental counts);
   - **BASE (`base-search.net`)**: Currently gated behind an **Anubis proof-of-work anti-bot check** (never bypassed); retain audited `350M` baseline with explicit caveat.
3. **Emits canonical rows**:
   - `data/corpora/directories/scolary-tools.jsonl`: **`335` rows** (`SubProviderRecordSchema` with optional `description` & `is_open_source`);
   - `data/corpora/sources.yaml`: Surgical refresh of `6` entries (`src/scolary-directory`, `src/arxiv`, `src/pubmed-pmc`, `src/biorxiv-medrxiv-chemrxiv`, `src/zenodo-hal-openaire`, `src/bio-sequence-banks`) preserving all `# Class 1..9` YAML comments;
   - `data/corpora/field-token-stock.jsonl`: **`5` audited repository-level triangulation rows** (`src/arxiv`, `src/pubmed-pmc`, `src/biorxiv-medrxiv-chemrxiv`, `src/zenodo-hal-openaire`, `src/bio-sequence-banks`);
   - `data/observations/sources.jsonl`: **`+2` `PrimarySource` records** (`src-scolary-tools-2026` & `src-preprint-biobanks-snapshot-2026`).

---

## User Review Required

> [!IMPORTANT]
> **Aligned Design Decisions from `/grill-me` (Locked for Implementation)**
> 1. **Schema Extension**: Add 2 optional nullable columns (`description`, `is_open_source`, defaulting to `null` for 100% backward compatibility with CORE's 16,260 rows) to `SubProviderRecordSchema` so all 335 Scolary tool descriptions, open-source flags, workflow categories, and `fieldOfScience` tags live natively in SQLite & Parquet.
> 2. **Combined Scope (`sources.yaml` + `field-token-stock.jsonl`)**: Refresh all 6 live entries in `data/corpora/sources.yaml` (preserving comments and documenting BASE's Anubis PoW gate without bypassing) AND emit `5` audited repository-level triangulation rows into `data/corpora/field-token-stock.jsonl` for `P3.11` cross-checking.
> 3. **Experimental Bio-Bank Calibration (`src/bio-sequence-banks`)**: Calibrate strictly on experimental/curated sequences (**`425,320,146` entries** = `270.83M` traditional GenBank [`9.99T` bases] + `154.22M` UniProtKB [`~51B` AA] + `265,176` experimental PDB structures, excluding synthetic AlphaFold DB predictions from Wave 1 `doc_count`) with `1.7T / 5.0T / 15.0T` token bounds, while documenting GenBank's `6.90B` WGS/TSA/TLS assemblies (`57.75T` extra bases → `67.74T` total bp) and AlphaFold DB (`>200M`) explicitly in `notes` and `findings.jsonl`.

---

## Proposed Changes

### 1. Schema Layer (`packages/schema`)

#### [MODIFY] [corpora.ts](packages/schema/src/corpora.ts)
- Add 2 optional nullable columns to `SubProviderRecordSchema`:
  - `description: z.string().nullable().default(null)`
  - `is_open_source: z.boolean().nullable().default(null)`

#### [MODIFY] [manifest.ts](packages/schema/src/manifest.ts)
- Add FTS `searchFields: { title: 'name', body: ['category', 'institution_name', 'description'] }` on `scolary_tools` so Scolary's 335 scholarly tools are full-text searchable via `bun run search`.

#### [MODIFY] [schema.test.ts](packages/schema/test/schema.test.ts)
- Extend the `SubProviderRecord` test to cover `description` and `is_open_source` on Scolary rows alongside CORE backward compatibility.

---

### 2. Pipeline Adapter (`packages/pipeline`)

#### [NEW] [scolary.ts](packages/pipeline/src/adapters/scolary.ts)
- Export `createScolaryAdapter(options?)` and default `scolaryAdapter` (`id: 'scolary'`, `providerId: 'scolary'`, `ring: '1B'`, `paperId: 'paper_2'`, zero required/optional API keys).
- **Pure Deterministic Parsers**:
  - `decodeAstroTupleValue(val: unknown): unknown` — recursively decodes Astro's `[0, primitiveOrObject]`, `[1, array]`, and `[0]` (`null`) tuple encoding cleanly with zero `eval`.
  - `extractScolaryCategoryTools(html: string)` — extracts `<astro-island props="...">` tool arrays, unescaping HTML entities (`&quot;`, `&amp;`, `&lt;`, `&gt;`, `&#39;`) and normalizing `\u00a0` spaces.
  - `parseArxivMonthlySubmissionsCsv(csv: string)` — sums all monthly submission rows (`426` months) and extracts latest month count & date.
  - `parseGenBankReleaseNotes(text: string)` — regex-extracts Release number, release date, traditional sequence & base counts, and WGS/TSA/TLS sequence & base counts from NCBI `gbrel.txt`.
- **Live Zero-Auth Fetch Plan (`16` cached HTTP requests total, `0` auth, `0` PoW bypass)**:
  1. **Scolary (`5` requests)**: `https://scolary.com/category/{planning,exploring,analyzing,documenting,publishing}` → deduplicate `619 → 335` unique tools sorted by `record_id` (`scolary-<sanitized-slug>`), storing primary `categoryName`, `isFree`, `isOpenSource`, `description`, `fieldOfScience` (in `institution_name` when present, else `null`), and `homepage_url: https://scolary.com/tools/${encodeURIComponent(slug)}`.
  2. **Preprints & Open Repositories (`8` requests)**:
     - `https://arxiv.org/stats/get_monthly_submissions` (`arXiv` CSV)
     - Sequential NCBI E-utilities (`>=400ms` spacing honoring NCBI `<=3 req/s` limit): `pubmed`, `pmc` total, `pmc` `open+access[filter]`
     - `https://api.biorxiv.org/details/biorxiv/2013-01-01/2026-12-31/0` & `medrxiv/2019-01-01/2026-12-31/0`
     - `https://api.openalex.org/sources/S4393918830` (ChemRxiv) & `https://api.openalex.org/works?filter=primary_location.source.id:S4210172589&per-page=1` (SSRN)
     - `https://zenodo.org/api/records?size=1`, `https://zenodo.org/api/records?type=publication&size=1`, `https://api.archives-ouvertes.fr/search/?q=*:*&rows=0&wt=json` (HAL), `https://doaj.org/api/search/articles/*?pageSize=1` (DOAJ), `https://api.openaire.eu/search/publications?size=1&format=json` (OpenAIRE)
  3. **Bio-Sequence & Structure Banks (`4` requests)**:
     - `https://data.rcsb.org/rest/v1/holdings/current/entry_ids` (RCSB PDB)
     - `https://rest.uniprot.org/uniprotkb/search?query=*&size=1` & `query=reviewed:true&size=1` (UniProtKB + Swiss-Prot; note: read `x-total-results` — wait: `HttpCacheClient` caches response *body*, NOT arbitrary custom response headers! Let's check whether UniProt exposes a JSON total or stats endpoint like `https://rest.uniprot.org/uniprotkb/stream` / `https://www.uniprot.org/help/...` OR `/uniprotkb/search?format=json`? Let's verify in 1 second before writing `scolary.ts` so `--offline` replay works `100%` from cached response bodies!)
     - `https://ftp.ncbi.nih.gov/genbank/gbrel.txt` (NCBI GenBank Release 275.0 official release notes).
- **Outputs**:
  - `scolary_tools`: `335` rows (`0` duplicate `external_id`s, verified by Pass 4j).
  - `training_sources`: `6` updated rows (`src/scolary-directory`, `src/arxiv`, `src/pubmed-pmc`, `src/biorxiv-medrxiv-chemrxiv`, `src/zenodo-hal-openaire`, `src/bio-sequence-banks`) — after `bun run merge --apply`, preserve `# Class 1..9` YAML comments cleanly just as in `P3.01`.
  - `field_token_stock`: `5` repository-level triangulation rows:
    1. `src/arxiv` → `field/physics-astronomy` (`open_access_restricted`, `3.32M` docs, `10k / 13k / 16k` LaTeX paper prior → `33.2B / 43.1B / 53.1B` tokens — calibrated against `The Pile` / `RedPajama` arXiv token density!)
    2. `src/pubmed-pmc` → `field/medicine` (`open_permissive`, `8.51M` PMC Open Access XML articles, `5k / 8k / 12k` → `42.6B / 68.1B / 102.2B` tokens; total PMC `12.93M` & PubMed `41.64M` recorded in `sources.yaml`)
    3. `src/biorxiv-medrxiv-chemrxiv` → `field/biochemistry-molecular-biology` (`open_access_restricted`, `476,018` unique preprints, `5k / 8k / 12k` → `2.38B / 3.81B / 5.71B` tokens)
    4. `src/zenodo-hal-openaire` → `field/general-multidisciplinary` (`open_permissive`, `28,147,530` direct repo works [Zenodo + HAL + DOAJ + SSRN], `3k / 6k / 10k` mixed-doc prior → `84.4B / 168.9B / 281.5B` tokens)
    5. `src/bio-sequence-banks` → `field/biochemistry-molecular-biology` (`open_permissive`, `425,320,146` curated experimental sequences/structures [`9.99T` GenBank traditional bases + `154.2M` UniProt proteins + `265k` PDB], `1.7T / 5.0T / 15.0T` genomic/protein tokens, `estimation_method: 'byte_size_conversion'`, `avg_tokens_per_doc_prior: 11756`).
  - `sources`: `+2` `PrimarySource`s (`src-scolary-tools-2026`, `src-preprint-biobanks-snapshot-2026`).
  - `prisma_logs`: Exact `619` Scolary identified → `284` deduplicated → `335` screened/included + `5` token-stock rows (`0` warnings).

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `scolaryAdapter` in `ADAPTER_REGISTRY` (Adapter #25) and re-export from `./adapters/scolary.ts`.

#### [NEW] [scolary.test.ts](packages/pipeline/test/scolary.test.ts)
- Unit tests with mocked Astro HTML islands, arXiv CSV, NCBI JSON, bioRxiv/medRxiv JSON, OpenAlex JSON, Zenodo/HAL/DOAJ/OpenAIRE JSON, RCSB PDB JSON, UniProt JSON, and GenBank `gbrel.txt` covering:
  - Astro tuple decoding (`[0, val]`, `[1, arr]`, `[0]` null sentinel), cross-category deduplication, parenthesized slug sanitization, `\u00a0` cleanup;
  - arXiv CSV summation & GenBank `gbrel.txt` traditional vs. WGS base-pair parsing;
  - PRISMA zero-warning accounting (`identified - deduplicated === screened`);
  - Merge + exact `0`-diff offline replay.

---

### 3. SQLite Analytical View, Docs & CI (`packages/cli`, root docs)

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts) & [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add analytical SQL view **`v_scolary_tools_summary`** (`13` views total in `dist/views/`) summarizing `scolary_tools` by `category` and `field_of_science` (`institution_name`) with total count, `free_pct`, and `open_source_pct`.
- Update `expect(dbResult.viewsWritten.length).toBe(13)` in `pipeline.test.ts`.

#### [MODIFY] [providers.yaml](data/registries/providers.yaml), [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md)
- Document verified `P3.03` upstream quirks (`scolary.com/tools` S3 `403` vs. `scolary.com/category/*` `100%` Astro island catalog + `[0]` null sentinel, BASE Anubis PoW gate, NCBI `<=3 req/s` sequential pacing, GenBank `gbrel.txt` Release 275.0 `67.74T` bp).

---

### 4. Stage 2–6 Scientific Execution, Cross-Verification & Merge

1. **Stage 2**: Run `bun run sync scolary` into `staging/` (all raw payloads SHA-256 cached in `.cache/raw/scolary/2026-12-25/`).
2. **Stage 3–4 (Live Audit & Cross-Verification)**:
   - Inspect all `335` Scolary tools (workflow stage, free vs. paid, open-source share, `59.4%` Biology tool concentration);
   - Cross-verify **arXiv** (`3.32M` official CSV vs. `3.26M` CORE `#144` vs. `3.25M` OpenAlex = `<2%` triangulation across 3 independent graphs!), **PMC Open Access** (`8.51M` NCBI vs. `8.29M` CORE `#150` = `2.7%` agreement!), **DOAJ** (`14.25M` official API vs. `13.36M` OpenAlex vs. `12.70M` CORE `#645`!), **HAL** (`4.80M` official API vs. `3.20M` CORE `#2973`), and **Zenodo** (`8.19M` official API vs. `3.59M` CORE `#324` — proving CORE lags Zenodo's 2025–2026 surge by `2.28×`!).
   - Quantify the **Genomic/Biological Data Abundance Paradox**: Biology holds **`67.74T` nucleotide bases** (`9.99T` traditional + `57.75T` WGS/TSA/TLS) + **`154.2M` proteins** + **`59.4%` of Scolary's research tools** — explaining computational/sequence biology's Top-5 AI breakout while wet-lab assay latency bounds clinical translation.
3. **Stage 5–6**: Append `1` verified discovery to `data/synthesis/findings.jsonl` (`25` total), merge canonical `data/` (restoring YAML comments in `sources.yaml`), verify exact `0`-diff offline replay (`bun run sync scolary --offline`), run full `bun run ci`, mark `P3.03` `[x]` in `ROADMAP.md`, and update `walkthrough.md`.

---

## Verification Plan

### Automated Tests
1. `bun test` — All workspace tests including updated `schema.test.ts`, new `scolary.test.ts`, and `pipeline.test.ts`.
2. `bun run sync scolary` — Live zero-auth ingestion into `staging/` (`335` `scolary_tools`, `5` `field_token_stock`, `6` `training_sources` updates, `2` `sources`, `0` conflicts, `0` schema errors).
3. `bun run sync scolary --offline` (post-merge) — Exact `0` added / `0` updated / `0` conflicts deterministic offline replay.
4. `bun run ci` — Full gate (`typecheck && lint && test && validate && build:db && export:parquet`) exits `0` with `dist/parquet/scolary_tools.parquet` and `dist/views/v_scolary_tools_summary.json`.

### Manual Verification
- Run `bun run query "SELECT * FROM v_scolary_tools_summary"` and `bun run search "ClinicalTrials"` (testing FTS5 indexing on `scolary_tools`).
- Confirm clean `git status -s` (no leftover `staging/`, no `git commit`).

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
