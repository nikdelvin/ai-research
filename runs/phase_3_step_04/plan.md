# Implementation Plan — `P3.04` (Ingest Software Heritage Counters, GitHub/GitLab Scale & Stack Exchange Human Q&A Influx Collapse)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_04`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_04.md`

## Goal Description
Pull live SWH Merkle-DAG blob/repo counters and Stack Exchange Data Explorer monthly question/answer volume (2015–2026) to quantify both global code token supply and the empirical post-2022 human Q&A posting collapse.

## Locked Decisions From `grill.md`
- **Q1 (stack-exchange.ts allocate its zero-auth Stack Exchange API v2.3 budget)**: (Recommended) Monthly Stack Overflow questions (2015-01 to 2026-11 = 143 reqs) + Quarterly Stack Overflow answers (2015-Q1 to 2026-Q3 plus 2026-10/11 = 49 reqs) + Annual cross-domain controls across 4 sibling sites (math, physics, security, cooking, 2015-2026 = 48 reqs) + 5 site /info snapshots = 245 requests (fits cleanly inside today's ~283 anonymous quota and proves the Code > Security > Math > Physics > Cooking collapse gradient)
- **Q2 (we extend SociologyIndicatorSchema (data/geopolitics/sociology-indicators.jsonl) to cleanly store both raw)**: (Recommended) Add optional nullable segment (e.g., 'stackoverflow', 'math.stackexchange', 'physics.stackexchange', 'security.stackexchange', 'cooking.stackexchange', 'github') and 3 explicit count metrics ('human_qa_questions_count', 'human_qa_answers_count', 'public_code_repos_created') to SociologyIndicatorSchema alongside 'human_qa_influx_index' (2022 baseline = 100), keeping 100% backward compatibility with P3.06 Cloudflare Radar
- **Q3 (P3.04 calibrate code/Q&A token bounds for Software Heritage (32.20B)**: (Recommended) Calibrate src/software-heritage on BigCode/The Stack v2 effective code-blob yields (50/150/310 tokens per raw SWH blob across 32.20B exact-dedup blobs -> 1.61T / 4.83T / 9.98T tokens, avoiding naive 64T binary-asset inflation), calibrate src/github (308.6M public repos + full 2017-2026 annual creation curve -> 1.08T / 4.01T / 12.04T) and src/stack-exchange (60.35M SO questions+answers -> 15.1B / 25.3B / 39.2B) in both field-token-stock.jsonl and sources.yaml, add SQL view v_huma...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.04`: Ingest Software Heritage Counters, GitHub/GitLab Scale & Stack Exchange Human Q&A Influx Collapse

## Goal Description

Execute atomic step **`P3.04`** (`[DATA]`) in Phase 3 (Ring 1B — Training Data Universe) to build **two** deterministic, zero-auth ingestion adapters (`packages/pipeline/src/adapters/software-heritage.ts` and `packages/pipeline/src/adapters/stack-exchange.ts`) capturing the **Two-Sided Code Squeeze** (`SPEC.md §7.6`):
1. **Global Code Supply & Surge (`software-heritage.ts`)**:
   - Pull live **Software Heritage** Merkle-DAG archive counters (`https://archive.softwareheritage.org/api/1/stat/counters/`: `32.20B` unique exact-dedup content blobs, `468.59M` origins, `6.57B` revisions, `25.04B` directories, `207.1M` releases);
   - Pull live **GitHub Public Repository Scale & 2017–2026 Annual Creation Curve** (`https://api.github.com/search/repositories`, zero-auth paced at `<=1 req/6.5s` with optional `GITHUB_TOKEN` Bearer header: `308.60M` public repos total, surging to `57.60M` in `2025` and `80.97M` in `2026`), plus live **npm** (`4.77M` packages) and **crates.io** (`424k` crates) package-registry counts;
   - Calibrate BigCode/The Stack v2-grounded token stock for `src/software-heritage` (`50 / 150 / 310` effective code tokens/blob → `1.61T / 4.83T / 9.98T` tokens, avoiding naive 64T binary-asset inflation) and `src/github` (`3.5k / 13k / 39k` tokens/public repo → `1.08T / 4.01T / 12.04T` tokens) across `field-token-stock.jsonl` and `sources.yaml`, and emit GitHub's `2017–2026` annual repo surge into `data/geopolitics/sociology-indicators.jsonl`.
2. **Post-2022 Human Q&A Influx Collapse (`stack-exchange.ts`)**:
   - Because `data.stackexchange.com` (SEDE) is gated behind a Cloudflare Managed Challenge (`HTTP 403`, never bypassed), harvest the open official **Stack Exchange REST API v2.3** (`https://api.stackexchange.com/2.3/`, zero-auth `300 req/day` quota; optional `STACK_EXCHANGE_API_KEY` unlocks `10,000/day`):
     - **Monthly Stack Overflow questions (`2015-01` → `2026-11`, `143` complete months)** + normalized **`human_qa_influx_index`** (`2022-10 = 100.0`, tracking `105,740 → 714/mo` = **`-99.32%` collapse**);
     - **Quarterly Stack Overflow answers (`2015-Q1` → `2026-Q3` + `2026-10`/`2026-11`, `49` periods)**;
     - **Annual cross-domain control series (`2015–2026`, `48` queries)** across 4 sibling Stack Exchange communities (`math`, `physics`, `security`, `cooking`) + normalized `2022 = 100.0` indices testing the `Code > Security > Math > Physics > Cooking` collapse gradient;
     - **`5` site `/info` snapshots** updating `src/stack-exchange` (`60.35M` SO questions+answers → `15.1B / 25.3B / 39.2B` tokens) in `field-token-stock.jsonl` and `sources.yaml`.

---

## User Review Required

> [!IMPORTANT]
> **Aligned Design Decisions from `/grill-me` (Locked for Implementation)**
> 1. **Stack Exchange API v2.3 Sampling Budget (`245` requests total, `< 300/day` anonymous quota)**: Monthly Stack Overflow questions (`2015-01..2026-11` = `143` reqs) + Quarterly Stack Overflow answers (`2015-Q1..2026-Q3` + `2026-10`/`2026-11` = `49` reqs) + Annual `2015–2026` across 4 sibling control sites (`math`, `physics`, `security`, `cooking` = `48` reqs) + `5` `/info` calls = `245` cached requests (`0`-req offline replay).
> 2. **Schema Extension (`SociologyIndicatorSchema`)**: Add optional nullable `segment` (`'stackoverflow'`, `'math.stackexchange'`, `'physics.stackexchange'`, `'security.stackexchange'`, `'cooking.stackexchange'`, `'github'`) and 3 explicit raw count metrics (`'human_qa_questions_count'`, `'human_qa_answers_count'`, `'public_code_repos_created'`) alongside `'human_qa_influx_index'`, preserving 100% backward compatibility with `P3.06` Cloudflare Radar.
> 3. **BigCode-Grounded Token Calibration & View**: Calibrate `src/software-heritage` (`50/150/310` tokens/raw SWH blob → `1.61T / 4.83T / 9.98T`, `dedup_state: 'exact_dedup'`), `src/github` (`308.6M` public repos → `1.08T / 4.01T / 12.04T`), and `src/stack-exchange` (`60.35M` SO posts → `15.1B / 25.3B / 39.2B`) in both `field-token-stock.jsonl` and `sources.yaml` (preserving YAML comments), add **Pass 4k** `sociology_indicators` sanity bounds, add SQL view **`v_human_qa_collapse`**, and log verified discoveries to `data/synthesis/findings.jsonl`.

---

## Proposed Changes

### 1. Schema & Rate-Limiter Layer (`packages/schema`, `packages/pipeline`)

#### [MODIFY] [history.ts](packages/schema/src/history.ts)
- Extend `SociologyIndicatorSchema`:
  - Add `segment: z.string().min(1).nullable().default(null)`
  - Expand `metric_name` enum with `'human_qa_questions_count'`, `'human_qa_answers_count'`, and `'public_code_repos_created'`.

#### [MODIFY] [schema.test.ts](packages/schema/test/schema.test.ts)
- Add unit tests verifying `SociologyIndicatorSchema` parses segmented Stack Exchange / GitHub indicators cleanly and defaults `segment` to `null` for backward compatibility.

#### [MODIFY] [rate-limiter.ts](packages/pipeline/src/rate-limiter.ts)
- Add polite defaults: `'github-search': { minIntervalMs: 6500, maxConcurrent: 1 }`, `'stack-exchange-de': { minIntervalMs: 180, maxConcurrent: 1 }`, `'software-heritage': { minIntervalMs: 250, maxConcurrent: 2 }`.

---

### 2. Pipeline Adapters (`packages/pipeline`)

#### [NEW] [software-heritage.ts](packages/pipeline/src/adapters/software-heritage.ts)
- Export `createSoftwareHeritageAdapter(options?)` and default `softwareHeritageAdapter` (`id: 'software-heritage'`, `providerId: 'software-heritage'`, `ring: '1B'`, `paperId: 'paper_2'`, `optionalEnvVars: ['GITHUB_TOKEN']`).
- **Live Zero-Auth Queries (`14` cached HTTP calls total)**:
  1. `https://archive.softwareheritage.org/api/1/stat/counters/` (9 Merkle-DAG counters)
  2. `https://api.github.com/search/repositories?q=is:public&per_page=1` + 10 annual queries `created:YYYY-01-01..YYYY-12-31` (`2017–2026`, `providerId: 'github-search'` paced cleanly at `6.5s` when `GITHUB_TOKEN` is unset; uses `Authorization: Bearer ${token}` header if set, never in URL)
  3. `https://replicate.npmjs.com/` (npm package count) and `https://crates.io/api/v1/summary` (crates.io crate count)
- **Outputs**:
  - `sources`: `+2` `PrimarySource` records (`src-software-heritage-counters-2026`, `src-github-public-scale-2026`).
  - `field_token_stock`: `+2` rows (`src/software-heritage` `exact_dedup` `32.20B` blobs → `1.61T / 4.83T / 9.98T` tokens; `src/github` `raw` `308.60M` public repos → `1.08T / 4.01T / 12.04T` tokens).
  - `sociology_indicators`: `+10` rows (`2017–2026` `public_code_repos_created`, `segment: 'github'`, `unit: 'repos_per_year'`).
  - `training_sources`: refresh `src/software-heritage` & `src/github` in `data/corpora/sources.yaml` (restoring comments after merge).

#### [NEW] [stack-exchange.ts](packages/pipeline/src/adapters/stack-exchange.ts)
- Export `createStackExchangeAdapter(options?)` and default `stackExchangeAdapter` (`id: 'stack-exchange'`, `providerId: 'stack-exchange-de'`, `ring: '1B'`, `paperId: 'paper_2'`, `optionalEnvVars: ['STACK_EXCHANGE_API_KEY']`).
- **Live Zero-Auth Queries (`245` cached HTTP calls total, sequential with `backoff` respect)**:
  1. `5` site `/info` snapshots (`stackoverflow`, `math`, `physics`, `security`, `cooking`);
  2. `143` monthly Stack Overflow question counts (`2015-01` → `2026-11`, emitting BOTH raw `human_qa_questions_count` AND normalized `human_qa_influx_index` where `2022-10 = 100.0` = `286` rows);
  3. `49` quarterly Stack Overflow answer counts (`2015-Q1` → `2026-Q3` + `2026-10`/`2026-11`, emitting `human_qa_answers_count` = `49` rows);
  4. `48` annual question counts (`2015–2026`) across 4 sibling communities (`math`, `physics`, `security`, `cooking`, emitting BOTH raw `human_qa_questions_count` AND `human_qa_influx_index` where `2022 = 100.0` = `96` rows).
  - Note: If `STACK_EXCHANGE_API_KEY` is present in `env`, append via `headers` or separate query handling (note SE API v2.3 takes `key=` in query string only, so keep anonymous zero-auth by default and warn never to commit `.cache/`).
- **Outputs**:
  - `sources`: `+1` `PrimarySource` (`src-stack-exchange-qa-collapse-2026`, `CC-BY-SA-4.0`, `storage_mode: 'metadata_only'`).
  - `sociology_indicators`: **`431` rows** (`286` monthly SO Q count + index, `49` quarterly/late-2026 SO answers, `96` annual sibling-site Q count + index).
  - `field_token_stock`: `+1` row (`src/stack-exchange`, `field/software-engineering`, `access_bucket: 'open_access_restricted'`, `doc_count: total_questions + total_answers` [`~60.35M`], `250 / 420 / 650` tokens/post → `15.1B / 25.3B / 39.2B` tokens).
  - `training_sources`: refresh `src/stack-exchange` in `data/corpora/sources.yaml`.

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `softwareHeritageAdapter` (#26) and `stackExchangeAdapter` (#27) in `ADAPTER_REGISTRY` and re-export both.

#### [NEW] [code-and-qa.test.ts](packages/pipeline/test/code-and-qa.test.ts)
- Deterministic unit & offline-replay tests for both `software-heritage` and `stack-exchange` covering:
  - SWH Merkle-DAG blob calibration, GitHub 2017–2026 repo velocity, Bearer header isolation;
  - Stack Exchange monthly/quarterly/annual date-window generation, `2022-10 = 100` & `2022 = 100` index normalization, PRISMA zero-warning accounting;
  - Merge + exact `0`-diff offline replay for BOTH adapters.

---

### 3. Validator, Analytical SQL View & Docs (`packages/cli`, root docs)

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts) & [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add **Pass 4k (`sociology_indicators` numeric sanity & percentage bounds guard)**: reject negative values on count/index metrics (`human_qa_*`, `public_code_repos_created`) and reject values outside `[0, 100]` on `*_pct` metrics. Add unit test in `pipeline.test.ts` and update `viewsWritten.length` expectation to `14`.

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
- Add analytical SQL view **`v_human_qa_collapse`** (`14` views total in `dist/views/`) pivoting Stack Overflow monthly question volume + `2022-10 = 100` collapse index alongside annual cross-domain indices (`stackoverflow`, `security`, `math`, `physics`, `cooking`) and GitHub annual public repo creation velocity.

#### [MODIFY] [providers.yaml](data/registries/providers.yaml), [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md)
- Document verified `P3.04` upstream quirks (`data.stackexchange.com` Cloudflare `403` vs. open `api.stackexchange.com/2.3` `300 req/day` zero-auth; GitHub Search API `10 req/min` anon cap; SWH `32.20B` unique blobs / BigCode binary-asset filter; npm `4.77M` & crates.io `424k`).

---

### 4. Stage 2–6 Scientific Execution, Cross-Verification & Merge

1. **Stage 2**: Run `bun run sync software-heritage` (~75s due to polite 6.5s GitHub Search pacing) and `bun run sync stack-exchange` (~55s for 245 paced API v2.3 calls) into `staging/`.
2. **Stage 3–4 (Live Audit & Cross-Verification)**:
   - Inspect the exact `143`-month Stack Overflow Q&A curve (`2015-01` → `2026-11`), pinpoint peak month vs. ChatGPT inflection (`2022-11`) vs. Agentic IDE inflection (`2024–2026`), compute exact post-ChatGPT half-life (months per `-50%` drop!), check answers-per-question ratio drift, and verify the cross-domain collapse gradient (`Code > Security > Math > Physics > Cooking`);
   - Inspect GitHub's `2017–2026` annual public repo creation curve side-by-side with Stack Overflow's collapse and Software Heritage's `32.20B` unique blobs (`468.59M` origins = `1.52×` GitHub's `308.60M` public repos, capturing deleted repos + GitLab + Bitbucket + npm/PyPI/crates tarballs!);
   - Hunt counter-evidence: test whether Stack Overflow was ALREADY declining prior to Nov 2022 (`2020-05` `186k` → `2022-10` `106k` = `-43%` pre-ChatGPT moderation/maturity decline!) and quantify pre-LLM trend vs. post-LLM structural acceleration cleanly!
3. **Stage 5–6**: Append `1–2` rigorously audited Paper VIII findings to `data/synthesis/findings.jsonl`, merge canonical `data/` (restoring YAML comments in `sources.yaml`), verify exact `0`-diff offline replay across all Phase 3 adapters (`openalex`, `core-providers`, `scolary`, `software-heritage`, `stack-exchange`), run full `bun run ci`, mark `P3.04` `[x]` in `ROADMAP.md`, and update `walkthrough.md`.

---

## Verification Plan

### Automated Tests
1. `bun test` — All workspace tests including updated `schema.test.ts`, new `code-and-qa.test.ts`, and Pass 4k tests in `pipeline.test.ts`.
2. `bun run sync software-heritage && bun run sync stack-exchange` — Live zero-auth ingestion into `staging/` with `0` conflicts, `0` schema errors, `0` PRISMA warnings.
3. `bun run sync software-heritage --offline && bun run sync stack-exchange --offline` (post-merge) — Exact `0` added / `0` updated / `0` conflicts deterministic replay.
4. `bun run ci` — Full gate exits `0` (`typecheck && lint && test && validate && build:db && export:parquet` incl. `dist/parquet/sociology_indicators.parquet` and `dist/views/v_human_qa_collapse.json`).

### Manual Verification
- Run `bun run query "SELECT * FROM v_human_qa_collapse ORDER BY period DESC LIMIT 15"` and verify clean `git status -s` (zero leftover `staging/`, no `git commit`).

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
