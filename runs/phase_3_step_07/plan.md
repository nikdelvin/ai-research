# Implementation Plan — `P3.07` (Compile Open Reference Pretraining Corpus Mixes (`open-corpus-mixes.jsonl`))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_07`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_07.md`

## Goal Description
Extract exact disclosed domain/token compositions from primary papers & HF cards for `The Pile`, `RedPajama v1/v2`, `peS2o`, `Dolma`, `The Stack v2`, `FineWeb`/`FineWeb-Edu`, `DCLM`, and `The Common Pile v0.1` to calibrate our deduplication & upsampling waterfall.

## Locked Decisions From `grill.md`
- **Q1 (P3.07 Scope (1/3): Which reference pretraining corpora should we)**: (Recommended) 12 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (arXiv:2412.02595, already named in SPEC.md) + OLMo 2 / Dolmino-Mix (arXiv:2501.00656)
- **Q2 (P3.07 Schema & Waterfall (2/3): How should we model)**: (Recommended) Extend OpenCorpusMixSchema with optional metadata (component_label, epoch_multiplier, doc_count_millions, raw_size_gb, retention_pct, tokenizer_basis) + record both component mixes AND multi-stage dedup/upsampling waterfall slices (each corpus+version+dedup_state slice summing to 100%)
- **Q3 (P3.07 Pipeline & Verification Architecture (3/3): How should we)**: (Recommended) Build zero-auth adapter open-corpora-cards (#31, matching SPEC.md:878) that fetches & SHA-256-caches all HTTP 200 arXiv HTML papers & HF READMEs, deterministically parses/verifies all E1 tables (0-diff offline replay), adds Pass 4m share-sum & waterfall validation, and adds SQL view v_open_corpus_waterfall

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.07`: Compile Open Reference Pretraining Corpus Mixes (`open-corpus-mixes.jsonl`)

> **Atomic Step**: `P3.07` (`[DATA]`) in [ROADMAP.md](ROADMAP.md)
> **Dependencies Verified `[x]`**: `P3.01` (`[x]`), `P3.04` (`[x]`), `P3.05` (`[x]`)
> **User-Approved `/grill-me` Decisions**:
> 1. **Scope (12 Corpora)**: All `10` corpora already in [open-corpora.yaml](data/corpora/open-corpora.yaml) + **`nemotron-cc`** (`arXiv:2412.02595`, already named in `SPEC.md:339`) + **`olmo2-dolmino`** (`arXiv:2501.00656`, OLMo 2 1124 pretrain & Dolmino mid-training annealing).
> 2. **Schema & Waterfall**: Extend `OpenCorpusMixSchema` with optional nullable waterfall metadata (`component_label`, `epoch_multiplier`, `doc_count_millions`, `raw_size_gb`, `retention_pct`, `tokenizer_basis`) and capture both granular component mixes AND multi-stage deduplication / upsampling slices (each `(corpus_id, version, dedup_state)` slice summing to `100%`).
> 3. **Pipeline & Verification**: Build zero-auth deterministic adapter #31 (`open-corpora-cards`, matching `SPEC.md:878`) that fetches & SHA-256-caches live `HTTP 200` arXiv HTML papers & Hugging Face dataset card READMEs (`0`-diff offline replay), add validator **Pass `4m`**, and add analytical SQL view **`v_open_corpus_waterfall`** (`18` views total).

---

## 1. Verified Live Primary Sources (`12` Corpora, `100%` Zero-Auth `HTTP 200`)

Every target corpus has been verified against live zero-auth primary papers or HF dataset READMEs (the gated `bigcode/the-stack-v2` HF card returns `401` and is **never** bypassed — its open primary paper `arXiv:2402.19173` returns `200 OK` with complete Table 4):

| # | `corpus_id` | Org | Primary Source(s) (`HTTP 200`, Zero-Auth) | Disclosed `E1` Slices Captured |
|---|---|---|---|---|
| 1 | `the-pile` | `eleutherai` | `arXiv:2101.00027` HTML (Table 1 & Table 8) | `22` components across `raw` (`825.18 GiB`) and `effective_upsampled` (`1,254.20 GiB`, `1.0×`–`3.0×` epochs, GPT-2 BPE token equivalents) |
| 2 | `redpajama-v1` | `together-ai` | `arXiv:2411.12372` Table 2 + `togethercomputer/RedPajama-Data-1T` README | `7` components totaling `1,210B` (`CommonCrawl` `878B`, `C4` `175B`, `GitHub` `59B`, `ArXiv` `28B`, `Books` `26B` [later removed on HF], `Wikipedia` `24B`, `StackExchange` `20B`) |
| 3 | `redpajama-v2` | `together-ai` | `arXiv:2411.12372` Table 3 (`84` CC dumps × `5` langs) | `3`-stage waterfall × `5` languages (`en`, `de`, `es`, `fr`, `it`): `raw` (`123.7T` / `113.3B` docs) → `quality_filtered` `head+middle` (`50.7T` / `32.8B` docs) → `fuzzy_dedup` (`30.4T` / `20.8B` docs, `24.6%` retention) |
| 4 | `pes2o` | `allenai` | `allenai/peS2o` HF README (`v2` exact stats) | `v2` exact `s2orc` full-text (`8.29M` docs, `36.34B` words = `86.0%`) vs. `s2ag` abstracts (`30.68M` docs, `5.94B` words = `14.0%`, `42.29B` words / `57.2B` OLMo / `70B` Llama tokens) |
| 5 | `dolma` | `allenai` | `arXiv:2402.00159` Table 1 (`v1.6`) + `allenai/dolma` README (`v1.7`) | **`v1.6`** (`6` domains, `3,059B` Llama tokens / `11,519 GB` from `~200 TB` raw = `5.76%` retention) + **`v1.7`** (`15` components, `2,308.5B` OLMo `quality_filtered` pool → `1,715.1B` `effective_upsampled` with `0.5×` CC/C4 downsampling & `2.0×` Wikipedia upsampling) |
| 6 | `the-stack-v2` | `bigcode` | `arXiv:2402.19173` HTML Table 4 (`StarCoder2`) | `13` components totaling `913.23B` unique tokens (`67.5 TB` raw SWH → `32.1 TB` dedup; `775.48B` SWH code + `137.75B` PRs/Issues/Notebooks/arXiv/Math/SO/Wiki/IR) |
| 7 | `fineweb` | `huggingface` | `arXiv:2406.17557` HTML (`96` CC snapshots) | `4`-stage deduplication waterfall: `raw` English base-filtered (`36T`) → `fuzzy_dedup` per-snapshot MinHash (`20T`, `55.6%`) → `quality_filtered` FineWeb release (`15T`, `44 TB`, `41.7%`) vs. **`exact_dedup` / global cross-snapshot MinHash ablation (`4.0T`, `11.1%` retention = `-88.9%` attrition!)** |
| 8 | `fineweb-edu` | `huggingface` | `arXiv:2406.17557` HTML + `arXiv:2412.02595` Table 4 | `quality_filtered` FineWeb-Edu (`1.3T`, `score >= 3`, `8.67%` of FineWeb) vs. `fuzzy_dedup` globally-unique real tokens audited by Nemotron-CC (`0.2T` = **`15.4%` unique / `6.5×` cross-snapshot repetition!**) + FineWeb-Edu-2 (`5.4T` → `1.1T` unique) |
| 9 | `dclm-baseline` | `apple` | `arXiv:2406.11794` HTML (incl. Table 23) + `arXiv:2412.02595` Table 4 | `raw` `DCLM-Pool` (`240T` / `200B` docs) → `quality_filtered` `DCLM-Baseline` (`3.8T` / `3.2B` docs = `1.58%` retention) vs. `fuzzy_dedup` globally-unique tokens (`1.0T` = **`26.3%` unique**; Table 23 `85%` global MinHash doc removal!) |
| 10 | `common-pile-v01` | `eleutherai` | `arXiv:2506.05209` Table 4 + `common-pile/comma_v0.1_training_dataset` README | All `30` open-licensed sources across `raw` (`7,557.9 GB` / `692.85M` docs) → `quality_filtered` (`1,838.3 GB` / `233.82M` docs = **`24.3%` byte retention**; `Stack V2` `4,774.7→259.9 GB` = `5.4%`!) → `effective_upsampled` `Comma v0.1-1T` (`~965B` main + `~35B` cooldown, **`0.25×`–`6.0×` repeats**) |
| 11 | `nemotron-cc` *(new)* | `nvidia` | `arXiv:2412.02595` HTML Tables 2, 3, 4 | `11` components totaling `6,249.1B` (`~6.3T`): `5` globally-unique real CC quality tiers (`4,376B` = `70.0%`) + `6` Wave 2 synthetic LLM rewrite prompts (`1,873.1B` = `30.0%`) |
| 12 | `olmo2-dolmino` *(new)* | `allenai` | `arXiv:2501.00656` HTML Tables 4, 5, 13 (reusing existing `src-arxiv-2501-00656`!) | **`OLMo 2 1124 Mix`** pretrain (`7` components, `3.90T`) + **`Dolmino Mix 1124`** mid-training pool (`843.3B` across HQ web + synthetic math) → `300B` `effective_upsampled` annealing slice (`4.0×` Dolmino Math / Wiki / StackExchange, `2.0×` FLAN) |

> **Existing Source Preservation**: `src-arxiv-2501-00656` (`2 OLMo 2 Furious`, `citation_count: 1072`) is already in `data/observations/sources.jsonl`; the adapter will reference it directly without clobbering its OpenAlex citation metrics, while registering clean `PrimarySource` entries (with SHA-256 hashes & `structured_digest_only` / `metadata_only` storage modes complying with SPDX allowlists) for the other corpus papers & HF READMEs.

---

## 2. Proposed Changes

### 2.1 Schema & Registry Updates
- **[packages/schema/src/corpora.ts](packages/schema/src/corpora.ts)**:
  - Extend `OpenCorpusMixSchema` with strictly additive, optional/defaulted fields:
    - `component_label: z.string().min(1)` (exact paper component name, e.g., `'Pile-CC'`, `'Refined Web'`, `'Stack V2'`, `'High-Quality Synthetic QA'`)
    - `epoch_multiplier: z.number().positive().default(1)` (explicit up-/down-sampling factor, e.g., `0.25`, `0.5`, `1.0`, `2.0`, `3.0`, `4.0`, `6.0`)
    - `doc_count_millions: z.number().nonnegative().nullable().default(null)`
    - `raw_size_gb: z.number().nonnegative().nullable().default(null)`
    - `retention_pct: z.number().min(0).max(100).nullable().default(null)` (survival vs. upstream raw pool, guarding against `> 100%`)
    - `tokenizer_basis: z.string().min(1).nullable().default(null)` (e.g., `'gpt2'`, `'llama'`, `'olmo'`, `'starcoder2'`, `'comma_v01'`, `'whitespace_words'`, `'utf8_bytes_est'`)
    - `notes: z.string().nullable().default(null)`
- **[data/corpora/open-corpora.yaml](data/corpora/open-corpora.yaml)**:
  - Append the `2` newly approved canonical corpora (`nemotron-cc` with `org_id: nvidia`, and `olmo2-dolmino` with `org_id: allenai`) — bringing `open_corpora` from `10` to `12`. (Both `nvidia` and `allenai` already exist in `data/registries/orgs.yaml`.)

### 2.2 Validator Pass `4m` & Analytical SQL View (`#18`)
- **[packages/cli/src/validator.ts](packages/cli/src/validator.ts)**:
  - Add **Pass `4m`** on `open_corpus_mixes`:
    1. Group rows by `(corpus_id, version, dedup_state)`.
    2. For multi-component slices (`>= 2` rows in a slice) or single-row full-corpus slices, verify `sum(share_pct)` lies within `[98.5, 101.5]` (allowing paper rounding while catching missing/double-counted components).
    3. Verify duplicate `(corpus_id, version, dedup_state, component_label)` keys cannot occur.
    4. Verify `retention_pct` (when non-null) is in `[0, 100]` and `epoch_multiplier > 0`.
- **[packages/cli/src/db-builder.ts](packages/cli/src/db-builder.ts)**:
  - Add view #18 **`v_open_corpus_waterfall`** joining `open_corpus_mixes` × `open_corpora` × `training_sources` (`component_source_id`), summarizing per `(corpus_id, corpus_name, org_id, release_date, version, dedup_state)`:
    - `component_count`, `total_tokens_billions`, `share_sum_pct`, `total_raw_size_gb`, `total_docs_millions`, `min_epoch_multiplier`, `max_epoch_multiplier`, `weighted_avg_epoch`, `web_crawl_share_pct`, `academic_share_pct`, `code_share_pct`, `books_share_pct`, `synthetic_share_pct`, `min_retention_pct`.

### 2.3 Zero-Auth Deterministic Adapter `#31` & Unit Tests
- **[packages/pipeline/src/adapters/open-corpora-cards.ts](packages/pipeline/src/adapters/open-corpora-cards.ts)** *(NEW)*:
  - Uses `cachedFetch` (`.cache/raw/open-corpora-cards/<date>/`) across all live `HTTP 200` arXiv HTML papers & HF dataset card READMEs (`13` raw cached documents: 8 arXiv HTML papers + 5 HF READMEs).
  - Parses exact numbers **directly from the cached HTML tables and Markdown tables** (no blind hardcoded numbers disconnected from fetched sources!):
    - Generic deterministic HTML `<table>` / LaTeXML parser + Markdown table parser with strict numeric assertions on totals (`The Pile` `825.18 / 1254.20 GiB`, `RedPajama v1` `1,210B`, `RedPajama v2` `123.7T / 50.7T / 30.4T`, `peS2o` `38.97M docs / 42.29B words`, `Dolma v1.6` `3,059B`, `Dolma v1.7` `2,308.5B / 1,715.1B`, `Stack v2` `913.23B`, `Common Pile v0.1` `7,557.9 / 1,838.3 GB`, `Comma v0.1` main + cooldown tables, `Nemotron-CC` `4,376B + 1,873.1B = 6,249.1B`, `OLMo 2` `3.90T` & `Dolmino` `843.3B / 300B`), plus prose-anchored extraction + cross-verification for single-source Common Crawl waterfalls (`FineWeb` `36T → 20T → 15T` vs. `4T` global, `FineWeb-Edu` `1.3T → 0.2T` unique, `DCLM` `240T → 3.8T → 1.0T` unique).
  - Maps every component cleanly onto canonical `src/*` IDs in [sources.yaml](data/corpora/sources.yaml) and canonical `field/*` IDs in [fields.yaml](data/registries/fields.yaml).
  - Emits normalized records into `open_corpus_mixes` and `sources` (with `PrismaScreeningLog` recording `13` screened / `12` corpora included / `1` gated HF mirror excluded in favor of open arXiv paper).
- **[packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)**:
  - Register `openCorporaCardsAdapter` (`open-corpora-cards`, adapter `#31`).
- **[packages/pipeline/test/open-corpora-cards.test.ts](packages/pipeline/test/open-corpora-cards.test.ts)** *(NEW)*:
  - Unit tests covering HTML & Markdown table parsing, `OpenCorpusMixSchema` validation, share-sum `100%` invariant across every `(corpus_id, version, dedup_state)` slice, retention-rate arithmetic, epoch-multiplier parsing, and Pass `4m` rejection of corrupt share sums / duplicate labels.

### 2.4 Stage 3–6 Scientific Audit, Findings & Documentation
- **Stage 3–4 Live Data Audit**: Run live `bun run sync open-corpora-cards` into `staging/`, inspect real row counts, share sums, per-domain composition across 2020–2025 (`The Pile` → `Dolma` → `FineWeb`/`DCLM` → `Common Pile` → `Nemotron-CC` / `Dolmino`), verify cross-dump deduplication illusions (`FineWeb` `36T→4T` global; `FineWeb-Edu` `1.3T→0.2T` unique; `DCLM` `3.8T→1.0T` unique) and open-license scarcity (`Common Pile` `7.56TB→1.84TB = 24.3%`, `Stack V2` `5.4%`, forcing `6×–12×` epoch repeats), and steelman counter-evidence (e.g., why FineWeb deliberately rejected global MinHash because older-crawl bias hurt benchmarks, and why Muennighoff et al. 2023 showed up to `4×` epochs incur minimal degradation).
- **Stage 5–6 Merge & Verification**:
  - Merge into `data/corpora/open-corpus-mixes.jsonl` and `data/observations/sources.jsonl`.
  - Append empirical finding(s) to `data/synthesis/findings.jsonl` (Paper VIII ledger).
  - Update [AGENTS.md](AGENTS.md) (Section 6 quirks), [SPEC.md](SPEC.md) (if empirical evidence refines open-corpus proxy assumptions), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md) (`P3.07` `[x]`, Phase 3 `7/14`, Total `24/114`, Next `P3.08`), and `walkthrough.md`.

---

## 3. Verification Plan

1. `bun test packages/pipeline/test/open-corpora-cards.test.ts` — verify parser, schema, and Pass `4m` negative tests.
2. `bun run sync open-corpora-cards` (live fetch into `.cache/raw/open-corpora-cards/` & `staging/`) → inspect staged JSONL & SQL stats → merge into canonical `data/`.
3. **Zero-Diff Offline Replay**: Re-run `bun run sync open-corpora-cards --offline` (and all 9 Phase 3 adapters) confirming `0` added / `0` changed / `0` removed.
4. **Full CI Gate**: `bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) MUST exit `0`, plus live `bun run query "SELECT * FROM v_open_corpus_waterfall"` output verification.
5. Delete temporary `staging/` files; do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
