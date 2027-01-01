# Implementation Plan — `P3.01` (Ingest OpenAlex 26-Field Global Scholarly Supply (`CC0` API))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_01`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan.md`

## Goal Description
Query `api.openalex.org/works?group_by=primary_topic.field.id` split by `is_oa:true/false`, license type, and publication year (2010–2026) to build the exact empirical global scholarly supply curve across all 26 academic fields.

## Locked Decisions From `grill.md`
- **Q1 (we structure the schema for data/corpora/directories/openalex-field-stats.jsonl so it cleanly)**: (Recommended) Add a dedicated typed OpenAlexFieldStatSchema for openalex_field_stats (explicit SQL-queryable counts for all_time, pre_2022_cleanroom, and 2010-2026 annual curves, OA vs. closed, permissive/restricted/unlicensed OA, oa_status, has_fulltext, and prose-type counts), leaving SubProviderRecordSchema clean for CORE and Scolary
- **Q2 (we map the 26 OpenAlex fields (plus 18.3M unclassified)**: (Recommended) Exact 100% disjoint partition with zero double-counting in field-token-stock.jsonl: 20 fields 1:1; roll up OpenAlex 29+34+35+36 -> field/health-professions; split 3308 (Law) -> field/law-governance & rest of 33 -> field/social-sciences; split 1712 (Software) -> field/software-engineering & rest of 17 -> field/computer-science (deferring field/cybersecurity to P3.04/P3.11 rather than guessing); and map primary_topic:null unclassified works -> field/general-multidisciplinary (whil...
- **Q3 (For data/corpora/field-token-stock.jsonl, what document-type filter, license source (bestoa vs.)**: (Recommended) Filter field-token-stock.jsonl to scholarly prose types (article, preprint, review, conference-paper, book-chapter, dissertation, book, report — excluding datasets, paratext, conference abstracts, book reviews, editorials, and 'other'), partition 100% disjointly into 3 access buckets using best_oa_location.license (open_permissive | open_access_restricted | commercial_licensed), and apply SPEC §7.4's uniform full-text paper prior (5,000 low / 8,000 mid / 12,000 high tokens/doc, ...
- **Q4 (temporal slices and canonical polish (sources.yaml refresh, Pass 4)**: (Recommended) Include all_time + pre_2022_cleanroom (<=2022 Low-Background baseline) + 2010-2026 annual curves (~119 cached zero-auth OpenAlex requests, ~$0.012 of the $0.10/day free budget, with optional OPENALEX_API_KEY hook), refresh src/openalex counts in data/corpora/sources.yaml, add a mechanical Pass 4 arithmetic invariant in validator.ts + SQL view v_openalex_field_supply in db-builder.ts, and log verified findings to data/synthesis/findings.jsonl if Stage 3-4 uncovers major anomalies

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.01`: Ingest OpenAlex 26-Field Global Scholarly Supply (`CC0` API)

## Goal Description

Execute atomic step **`P3.01`** (`[DATA]`) in Phase 3 (Ring 1B — Training Data Universe) to build a deterministic, zero-auth, cache-backed **OpenAlex CC0** ingestion adapter (`packages/pipeline/src/adapters/openalex.ts`) that captures the live empirical global scholarly supply curve across all **26 OpenAlex academic fields** (plus unclassified works):
- **`all_time`** complete snapshot (total works, OA vs. closed, `has_fulltext`, scholarly prose-type counts, full `best_oa_location.license` breakdown, and 6-tier `oa_status` breakdown);
- **`pre_2022_cleanroom`** (`publication_year:<2023`) "Low-Background Data" baseline for `P3.12` AI-slopification benchmarking;
- **`annual` (`2010–2026`)** 17-year field supply curves (`total`, `is_oa`, `prose`, `prose_oa`, `prose_permissive`) enabling longitudinal open-access growth and the `2025–2026` volume-surge audit;
- **100% disjoint, zero-double-counting `field-token-stock.jsonl` observations** (`78` rows: `26` mapped canonical fields × `3` disjoint access tiers: `open_permissive`, `open_access_restricted`, `commercial_licensed`) using `SPEC.md §7.4`'s transparent full-text paper prior (`5,000` low / `8,000` mid / `12,000` high tokens/doc).

All raw API responses cache strictly in gitignored `.cache/raw/openalex/<YYYY-MM-DD>/` with SHA-256 checksums, guaranteeing exact `0`-diff offline replay.

---

## User Review Required

> [!IMPORTANT]
> **Aligned Design Decisions from `/grill-me` (Locked for Implementation)**
> 1. **Dedicated Schema**: Introduce `OpenAlexFieldStatSchema` in `packages/schema/src/corpora.ts` for `openalex_field_stats` (keeping `SubProviderRecordSchema` clean for `P3.02` CORE and `P3.03` Scolary).
> 2. **Exact 100% Disjoint Field Partition**: In `field-token-stock.jsonl`, map 20 OpenAlex fields 1:1; roll up `29 + 34 + 35 + 36` → `field/health-professions`; split `3308` (Law) → `field/law-governance` and `33 \ 3308` → `field/social-sciences`; split `1712` (Software) → `field/software-engineering` and `17 \ 1712` → `field/computer-science` (deferring `field/cybersecurity` to `P3.04`/`P3.11`); and map `primary_topic:null` unclassified works → `field/general-multidisciplinary`.
> 3. **Document Scope & Access Buckets**: Filter `field-token-stock.jsonl` to scholarly prose types (`article|preprint|review|conference-paper|book-chapter|dissertation|book|report`), partition via `best_oa_location.license` into `open_permissive` (`cc-by|public-domain|cc0|cc-by-sa|mit`), `open_access_restricted` (`is_oa:true` minus `open_permissive`), and `commercial_licensed` (`is_oa:false`), with uniform `5k / 8k / 12k` tokens/doc (`dedup_state: 'raw'`).
> 4. **Temporal Slices & Polish**: Include `all_time`, `pre_2022_cleanroom` (`<2023`), and `annual` (`2010–2026`), support optional `OPENALEX_API_KEY` via `Authorization: Bearer` header (never leaked into cached URLs), refresh `src/openalex` in `data/corpora/sources.yaml`, add Pass 4i arithmetic/conservation guards in `validator.ts`, add SQL view `v_openalex_field_supply` in `db-builder.ts`, and log verified anomalies (including the `2025–2026` surge and OA-vs-permissive license gap) to `data/synthesis/findings.jsonl` after Stage 3–4 cross-verification.

---

## Proposed Changes

### 1. Schema Layer (`packages/schema`)

#### [MODIFY] [corpora.ts](packages/schema/src/corpora.ts)
- Add dedicated flat, SQL/Parquet-native **`OpenAlexFieldStatSchema`** (with `.superRefine(...)` enforcing `works_oa + works_closed === works_total`, `works_prose_oa + works_prose_closed === works_prose_total`, `works_prose_permissive + works_prose_restricted_oa === works_prose_oa`, `publication_year` required iff `period_kind === 'annual'`, and `oa_share_pct ∈ [0, 100]`):
  ```ts
  export const OpenAlexFieldStatSchema = z
    .object({
      record_id: SlugIdSchema,
      openalex_field_id: z.union([z.string().regex(/^\d{2}$/), z.literal('unclassified')]),
      openalex_field_uri: UrlSchema.nullable().default(null),
      field_name: z.string().min(1),
      domain_name: z.string().min(1),
      canonical_field_ids: z.array(NamespacedIdSchema).min(1),
      period_kind: z.enum(['all_time', 'pre_2022_cleanroom', 'annual']),
      publication_year: z.number().int().min(1900).max(2100).nullable().default(null),
      works_total: z.number().int().nonnegative(),
      works_oa: z.number().int().nonnegative(),
      works_closed: z.number().int().nonnegative(),
      oa_share_pct: z.number().min(0).max(100),
      works_has_fulltext: z.number().int().nonnegative().nullable().default(null),
      works_prose_total: z.number().int().nonnegative(),
      works_prose_oa: z.number().int().nonnegative(),
      works_prose_closed: z.number().int().nonnegative(),
      works_prose_permissive: z.number().int().nonnegative(),
      works_prose_restricted_oa: z.number().int().nonnegative(),
      // Detailed all_time license & OA-status breakdowns (null on annual rows)
      works_prose_restricted_license: z.number().int().nonnegative().nullable().default(null),
      works_prose_oa_unspecified: z.number().int().nonnegative().nullable().default(null),
      works_license_cc_by: z.number().int().nonnegative().nullable().default(null),
      works_license_public_domain: z.number().int().nonnegative().nullable().default(null),
      works_license_cc_by_sa: z.number().int().nonnegative().nullable().default(null),
      works_license_cc_by_nc: z.number().int().nonnegative().nullable().default(null),
      works_license_cc_by_nc_sa: z.number().int().nonnegative().nullable().default(null),
      works_license_cc_by_nc_nd: z.number().int().nonnegative().nullable().default(null),
      works_license_cc_by_nd: z.number().int().nonnegative().nullable().default(null),
      works_license_other_oa: z.number().int().nonnegative().nullable().default(null),
      works_license_oa_unspecified: z.number().int().nonnegative().nullable().default(null),
      works_oa_gold: z.number().int().nonnegative().nullable().default(null),
      works_oa_diamond: z.number().int().nonnegative().nullable().default(null),
      works_oa_green: z.number().int().nonnegative().nullable().default(null),
      works_oa_hybrid: z.number().int().nonnegative().nullable().default(null),
      works_oa_bronze: z.number().int().nonnegative().nullable().default(null),
      source_id: SlugIdSchema,
      captured_at: IsoTimestampSchema
    })
    .superRefine(/* arithmetic & period_kind invariants */)
  ```
- Export `OpenAlexFieldStat` type.

#### [MODIFY] [manifest.ts](packages/schema/src/manifest.ts)
- Point `openalex_field_stats` manifest entry to `OpenAlexFieldStatSchema`, declare FKs (`canonical_field_ids -> fields` array, `source_id -> sources`), and add FTS `searchFields: { title: 'field_name', body: ['domain_name', 'openalex_field_id', 'period_kind'] }`.

#### [MODIFY] [schema.test.ts](packages/schema/test/schema.test.ts)
- Add unit tests verifying valid `OpenAlexFieldStatSchema` (`all_time`, `pre_2022_cleanroom`, `annual`) and rejection of mismatched `works_oa + works_closed !== works_total`, mismatched prose partition, and `annual` rows missing `publication_year`.

---

### 2. Pipeline Adapter (`packages/pipeline`)

#### [NEW] [openalex.ts](packages/pipeline/src/adapters/openalex.ts)
- Export `createOpenAlexAdapter(options?)` and default `openAlexAdapter` (`id: 'openalex'`, `providerId: 'openalex'`, `ring: '1B'`, `paperId: 'paper_2'`, `optionalEnvVars: ['OPENALEX_API_KEY']`).
- **Constants & Taxonomy**:
  - `OPENALEX_PROSE_TYPES = 'article|preprint|review|conference-paper|book-chapter|dissertation|book|report'`
  - `OPENALEX_PERMISSIVE_LICENSES = 'cc-by|public-domain|cc0|cc-by-sa|mit'`
  - `OPENALEX_RESTRICTED_LICENSES = 'cc-by-nc|cc-by-nc-sa|cc-by-nc-nd|cc-by-nd|other-oa|publisher-specific-oa'`
  - `TOKEN_PRIOR_LOW = 5_000`, `TOKEN_PRIOR_MID = 8_000`, `TOKEN_PRIOR_HIGH = 12_000`
  - `ANNUAL_YEARS = [2010..2026]`
  - Exact 26-field canonical map (`FIELD_TO_CANONICAL_IDS`) + exact rollup/split rules (`29,34,35,36 -> field/health-professions`; `3308 -> field/law-governance`, `33 \ 3308 -> field/social-sciences`; `1712 -> field/software-engineering`, `17 \ 1712 -> field/computer-science`; `unclassified -> field/general-multidisciplinary`).
- **Query Plan (~123 cached HTTP requests, ~$0.012 out of OpenAlex `$0.10/day` anonymous free budget)**:
  1. `GET /fields?per-page=50` (`1` req) — canonical field names & domain names.
  2. **`all_time` matrix** (`21` reqs): total, `is_oa:true`, `has_fulltext:true`, prose total, prose `is_oa:true`, prose permissive, prose restricted-license, 8 individual `best_oa_location.license` buckets (`cc-by`, `public-domain|cc0`, `cc-by-sa`, `cc-by-nc`, `cc-by-nc-sa`, `cc-by-nc-nd`, `cc-by-nd`, `other-oa|publisher-specific-oa`), 1 combined all-works permissive query (`cc-by|public-domain|cc0|cc-by-sa|mit`) for exact `works_license_oa_unspecified`, and 5 OA-status queries (`gold`, `diamond`, `green`, `hybrid`, `bronze`).
  3. **`pre_2022_cleanroom` matrix (`publication_year:<2023`)** (`6` reqs): total, `is_oa:true`, `has_fulltext:true`, prose total, prose `is_oa:true`, prose permissive.
  4. **`annual` (`2010..2026`) matrix** (`17 × 5 = 85` reqs): per year total, `is_oa:true`, prose total, prose `is_oa:true`, prose permissive.
  5. **Subfield disjoint split queries** (`4` reqs): `3308` (Law) prose `group_by=is_oa` + prose permissive count; `1712` (Software) prose `group_by=is_oa` + prose permissive count.
  - All requests pass `User-Agent: ai-research/0.1 (mailto:<redacted-email>)` and, if `ctx.env.OPENALEX_API_KEY` is non-empty, `Authorization: Bearer ${key}` (never in URL, so `.meta.json` stays secret-free).
- **Outputs**:
  - `sources`: 1 canonical `PrimarySource` (`src-openalex-field-supply-2026`, `CC0-1.0`, `storage_mode: 'metadata_only'`, SHA-256 of deterministic manifest digest).
  - `openalex_field_stats`: **`513` rows** (`27` `all_time` + `27` `pre_2022_cleanroom` + `459` `annual` `2010–2026`).
  - `field_token_stock`: **`78` rows** (`26` canonical fields × `3` disjoint access buckets), using `observed_at` pinned to the cached HTTP artifact's `fetchedAt.slice(0, 10)` for deterministic `0`-diff offline replay.
  - `training_sources`: refresh `src/openalex` (`doc_count_est`, `tokens_low`, `tokens_mid`, `tokens_high`) from measured live totals while preserving all curated metadata fields.
  - PRISMA accounting: exact `recordIdentified` / `recordScreened` / `recordIncluded` across emitted field-period & token-stock rows with `0` warnings.

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `openAlexAdapter` in `ADAPTER_REGISTRY` (Adapter #23) and re-export from `./adapters/openalex.ts`.

#### [NEW] [openalex.test.ts](packages/pipeline/test/openalex.test.ts)
- Unit tests with deterministic mocked OpenAlex responses covering:
  - All 26 fields + `unclassified` extraction (`meta.count - sum(group_by)`)
  - Exact 100% conservation-of-mass across `field_token_stock` (`sum(78 rows) === global prose works_total`, zero double-counting on Field `17` & Field `33`, exact 4-field rollup on `field/health-professions`)
  - `all_time`, `pre_2022_cleanroom`, and `annual` arithmetic invariants (`oa + closed === total`, `permissive + restricted_oa === oa`, `gold+diamond+green+hybrid+bronze === works_oa`)
  - Optional `OPENALEX_API_KEY` passed via header only (absent from cached URL)
  - Offline replay `0`-diff idempotency test.

---

### 3. Validator, SQLite Analytical View & Config (`packages/cli`, root configs)

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
- Add **Pass 4i (`openalex_field_stats` & `field_token_stock` conservation & arithmetic guards)**:
  - Verify `openalex_field_stats` `all_time` rows satisfy `works_oa_gold + diamond + green + hybrid + bronze === works_oa` (when all 5 non-null) and `works_prose_total <= works_total`.
  - Verify `field_token_stock` rows from `src/openalex` satisfy exact conservation of mass against `openalex_field_stats` (`period_kind = 'all_time'`): sum of `doc_count` across all `src/openalex` rows (`dedup_state = 'raw'`) equals `sum(works_prose_total)` across all `all_time` rows, and every `access_bucket` sum matches (`open_permissive`, `open_access_restricted`, `commercial_licensed`) with zero drift.

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
- Add analytical SQL view **`v_openalex_field_supply`** joining `openalex_field_stats` (`all_time` vs `pre_2022_cleanroom` growth delta) and aggregated `field_token_stock` (`open_permissive` / `open_access_restricted` / `commercial_licensed` token bounds) onto `fields`.

#### [MODIFY] [.env.example](.env.example) & [providers.yaml](data/registries/providers.yaml)
- Document optional `OPENALEX_API_KEY=` in `.env.example` (preserving zero-auth default) and update `openalex` caveat in `providers.yaml` to note OpenAlex's `$0.10/day` anonymous free IP budget (`$0.0001/req`) vs. optional `$1/day` free key.

---

### 4. Stage 3–6 Scientific Execution, Cross-Verification & Canonical Merge

```mermaid
flowchart LR
  A["Stage 2: bun run sync openalex -> staging/"] --> B["Stage 3: Inspect 513 field-stats & 78 token-stock rows + dissect 2025-2026 surge"]
  B --> C["Stage 4: Cross-verify vs peS2o, CORE, arXiv, PMC & Epoch 300T envelope"]
  C --> D["Stage 5: Append verified findings to findings.jsonl & refine SPEC.md if needed"]
  D --> E["Stage 6: Merge to data/, test offline 0-diff replay, bun run ci, mark P3.01 done"]
```

1. **Stage 2 (Stage Live Ingest)**: Run `bun run sync openalex` into `staging/` (raw JSONs cached in `.cache/raw/openalex/<date>/`).
2. **Stage 3 (Live Data & Anomaly Inspection)**: Query staged outputs and report to the user:
   - Full 26-field table (works total, prose works, OA %, permissive license %, full-text %, `pre_2022` vs `2023–2026` growth);
   - Dissection of the **`2025–2026` volume surge** (`10.96M → 14.66M → 21.35M`) by `type` and `field` (checking whether it's Zenodo/DataCite datasets, institutional repo backfills, preprint surge, or genuine article growth);
   - Checking for any missingness, `unclassified` share drift across years, or `oa_status` vs `license` anomalies.
3. **Stage 4 (Cross-Verify & Counter-Evidence)**:
   - Triangulate OpenAlex scholarly token bounds (`~2.01T` total scholarly prose ceiling / `~224B` permissive OA prose / `~575B` `has_fulltext`) against `Ai2 peS2o` (`47B–100B` tokens), `CORE` (`~226M` full-text / `800B–3.2T`), `arXiv` (`2.7M` preprints vs OpenAlex Physics/Math/CS), `PubMed/PMC` (`11M` vs OpenAlex Medicine/Biochem), and `Epoch AI`'s `~300T` human text envelope.
   - Actively test counter-evidence: check whether **Chemistry (`33.1%` OA)**, **Materials Science (`26.9%` OA)**, **Chemical Engineering (`28.2%` OA)**, and **Engineering (`29.2%` OA)** really suffer deeper paywall locks than **Biology/Biochem (`46.2%` OA)**, **Mathematics (`42.2%` OA)**, and **Computer Science (`38.9%` OA)** — and where **Physics (`36.6%` OA)** or **Agriculture (`58.5%` OA)** complicate the naive "OA share = AI frontier" hypothesis!
4. **Stage 5 (Findings & Spec Refinement)**: Append 1–2 tightly audited empirical findings to `data/synthesis/findings.jsonl` (if warranted by Stage 3–4 cross-verification), update `AGENTS.md` Section 6 with verified OpenAlex quirks (`$0.0001/req` budget, `primary_topic:null` unclassified gap, `best_oa_location.license` null share, 2025–2026 type/volume shift), and check if `SPEC.md` needs any factual number refresh.
5. **Stage 6 (Canonical Merge & CI Gate)**: Merge staged diffs into canonical `data/`, verify exact `0`-diff offline replay (`bun run sync openalex --offline`), run full `bun run ci`, update `P3.01` `[x]` in `ROADMAP.md`, and write the Walkthrough artifact.

---

## Verification Plan

### Automated Tests
1. `bun test` — Run all workspace tests including new `packages/schema/test/schema.test.ts` cases and `packages/pipeline/test/openalex.test.ts`.
2. `bun run sync openalex` — Live ingestion into `staging/` with `0` schema errors, `0` conflicts, `0` PRISMA warnings.
3. `bun run sync openalex --offline` (after merge) — Confirm exact `0` added / `0` updated / `0` conflicts deterministic offline replay.
4. `bun run ci` — Full pipeline gate: `typecheck && lint && test && validate && build:db && export:parquet` must exit `0` (verifying Pass 4i guards, `v_openalex_field_supply.json`, `dist/parquet/openalex_field_stats.parquet`, `dist/parquet/field_token_stock.parquet`, and `dist/croissant.json`).

### Manual Verification
- Inspect live SQLite query outputs via `bun run query "SELECT * FROM v_openalex_field_supply ORDER BY works_prose_total DESC LIMIT 10"` and `bun run stats`.
- Confirm `git status -s` shows only intended `P3.01` files (no committed `.cache/` or `staging/` artifacts, and no `git commit` run).

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
