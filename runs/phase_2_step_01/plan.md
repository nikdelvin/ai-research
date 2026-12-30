# Implementation Plan — `P2.01` (Build `packages/pipeline/` Core Ingestion Harness & `bun run sync` CLI)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_01`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan.md`

## Goal Description
Deterministic raw caching in `.cache/raw/`, SHA-256 hashing, polite retry/backoff, `aliases.yaml` canonical resolver, human-readable `staging/` diff writer, automatic `PrismaScreeningLog` generator, and unit tests.

## Locked Decisions From `grill.md`
- **Q1 (staging/<run-id>/ represent staged adapter output and how should reviewed)**: (Recommended) Structured staging bundle + explicit CLI merge (`staging/<run-id>/{manifest.json,report.md,prisma-log.json,tables/*.jsonl}` + `bun run merge <run-id> [--apply]`)
- **Q2 (When a staged row's primary key already exists in)**: (Recommended) Table-aware write policy: strict `append_only` for observations/audits/time-series (identical PK+payload = idempotent skip; PK collision with modified payload = hard conflict), and `upsert` with field-level diffs for registries/directories (`models_tier2`, `aliases`, `core_data_providers`, `scolary_tools`, etc.)
- **Q3 (http-cache.ts manage raw payload storage, freshness, and offline replay)**: (Recommended) Date-partitioned `.cache/raw/<provider>/<YYYY-MM-DD>/<slug>-<urlHash8>.<ext>` + `.meta.json` (SHA-256, URL, status, ETag/Last-Modified) with 3 modes: default `cache-first-today`, `--refresh` (network + conditional ETag/IMS), and `--offline` (replay latest cached date)
- **Q4 (alias-resolver.ts resolve external vendor identifiers and handle unresolved entities)**: (Recommended) 3-step deterministic resolver: (1) exact lookup in `aliases.yaml` by `(entity_type, provider_id, external_id)` with case-insensitive fallback, (2) direct match against canonical IDs (`models`, `models_tier2`, `orgs`, etc.), (3) return `unresolved` with ranked normalized-slug candidate suggestions logged to `staging/<run-id>/unresolved-aliases.json` & `report.md` (never auto-merged silently)
- **Q5 (P2.01 exercise and verify packages/pipeline + bun run sync)**: (Recommended) Keep the production adapter registry clean (zero fake adapters); verify every stage end-to-end via an in-process `Bun.serve` HTTP fixture test suite in `packages/pipeline/test/` covering retries/429, rate limits, `.cache/raw/` SHA-256 + `--offline`, alias resolution, Zod guards, `staging/` diffs, PRISMA logs, and atomic `merge --apply`

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P2.01` Implementation Plan — `packages/pipeline/` Core Ingestion Harness & `bun run sync` CLI

## Goal Description

Build the deterministic, zero-bloat ingestion harness in `packages/pipeline/` (`@ai-research/pipeline`) and wire `bun run sync` and `bun run merge` into `packages/cli/`. This foundation powers all 30+ data adapters across Phases 2–5 (`P2.02`–`P5.03`) while mechanically enforcing `AGENTS.md` and `SPEC.md` guardrails:

1. **Polite rate-limited, retry-safe fetching** (`rate-limiter.ts`, `http-cache.ts`) with date-partitioned raw payload caching in gitignored `.cache/raw/<provider>/<YYYY-MM-DD>/` and SHA-256 provenance hashing.
2. **Deterministic cross-provider entity resolution** (`alias-resolver.ts`) against `data/registries/aliases.yaml` and canonical registries, with ranked human-review suggestions for unresolved external IDs (never silently auto-merged).
3. **Structured staging & table-aware diffing** (`staging.ts`) validating all candidate records against Zod v4 schemas (`@ai-research/schema`), enforcing append-only immutability on historical ledgers while permitting field-level upsert diffs on registries/directories, and writing human-readable `staging/<run-id>/` review bundles.
4. **Automatic PRISMA-AI audit trail** (`prisma.ts`) generating schema-validated `PrismaScreeningLog` records with Git SHA anchors and accounting-identity checks.
5. **CLI orchestration & atomic merge gate** (`packages/cli/src/index.ts`) exposing `bun run sync` and `bun run merge <run-id> [--apply]` backed by post-merge 4-pass `validateDataset` verification with automatic rollback on failure.

### Dataflow Architecture

```mermaid
flowchart LR
    U["Upstream HTTP / API / CSV / HTML"] --> RL["rate-limiter.ts\nPer-provider token bucket\n+ concurrency + 429 penalty"]
    RL --> HC["http-cache.ts\n.cache/raw/provider/YYYY-MM-DD/\nSHA-256 + ETag/IMS + offline replay"]
    HC --> AD["SyncAdapter.run(ctx)\n(P2.02 - P5.03)"]
    AD --> AR["alias-resolver.ts\naliases.yaml -> canonical ->\nunresolved suggestions"]
    AD --> PR["prisma.ts\nPrismaScreeningLog\n+ git SHA + accounting checks"]
    AR & PR --> ST["staging.ts\nZod v4 validate + table-aware diff\n(append_only vs upsert)"]
    ST --> BDL["staging/<run-id>/\nmanifest.json | report.md\nprisma-log.json | tables/*.jsonl\nunresolved-aliases.json"]
    BDL -- "Human Review\nbun run merge <run-id> --apply" --> MG["Atomic Merge + Rollback\n+ 4-Pass validateDataset()"]
    MG --> DATA["Canonical data/"]
```

---

## User Review Required

> [!IMPORTANT]
> **Table Write-Policy Classification (`append_only` vs. `upsert`)**:
> Per your decision in `/grill-me`, `staging.ts` enforces table-aware mutation semantics across all 45 registered tables:
> - **`append_only` (25 tables — immutable historical/observation/audit ledgers)**: Identical primary key + identical payload is skipped as an idempotent no-op; identical primary key + modified payload raises a **hard immutability conflict** blocking merge until a new dated key is issued.
>   - `sources`, `evals`, `composites`, `pricing_perf`, `compute`, `milestones`, `real_world_rcts`, `open_corpus_mixes`, `usage_evidence`, `field_token_stock`, `chip_supply`, `corporate_financials`, `equity_valuations`, `structured_financing_deals`, `policy_social_events`, `macro_labor_series`, `sovereign_macro`, `demographics_fiscal`, `metascience_tfp`, `defense_budgets`, `sociology_indicators`, `claim_audits`, `security_audits`, `forecasts`, `prisma_logs`.
> - **`upsert` (20 tables — curated registries, directories & mutable facility status)**: New rows append; matching keys with changed fields appear as explicit `{ field, before, after }` diffs in `report.md` and update cleanly on `merge --apply`.
>   - `eras`, `orgs`, `providers`, `fields`, `blockers`, `regimes`, `benchmarks`, `families`, `models`, `models_tier2`, `aliases` (keyed by composite `provider_id::external_id`), `training_sources`, `open_corpora`, `core_data_providers`, `scolary_tools`, `openalex_field_stats`, `historical_bubbles`, `long_waves`, `supply_chokepoints`, `data_centers`.
>
> Please flag if any table (e.g., `data_centers` or `sources`) should switch categories before implementation.

> [!NOTE]
> **Zero External Dependencies Added**:
> All modules use native Bun 1.4.2 + Node 24 built-ins (`fetch`, `AbortController`, `node:crypto`, `node:fs`, `node:child_process`, `Bun.YAML.parse`, `Bun.YAML.stringify`, `Bun.serve`, `bun:test`). Running `bun install` will solely link the new workspace package `@ai-research/pipeline` in `bun.lock`.

---

## Proposed Changes

### Component 1: Workspace Configuration & Package Plumbing

#### [MODIFY] [package.json](package.json)
- Add scripts:
  - `"sync": "bun packages/cli/src/index.ts sync"`
  - `"merge": "bun packages/cli/src/index.ts merge"`

#### [MODIFY] [tsconfig.json](tsconfig.json)
- Add path aliases `"@pipeline": ["packages/pipeline/src/index.ts"]` and `"@pipeline/*": ["packages/pipeline/src/*"]`.

#### [MODIFY] [packages/cli/package.json](packages/cli/package.json)
- Add workspace dependency `"@ai-research/pipeline": "workspace:*"`.

#### [NEW] [packages/pipeline/package.json](packages/pipeline/package.json)
- Package name `@ai-research/pipeline`, `"type": "module"`, `"exports": { ".": "./src/index.ts" }`, single dependency `"@ai-research/schema": "workspace:*"`.

---

### Component 2: `packages/pipeline/src/` Core Harness Modules

#### [NEW] [packages/pipeline/src/rate-limiter.ts](packages/pipeline/src/rate-limiter.ts)
- Per-key (`providerId` or host) rate limiter enforcing both `minIntervalMs` (pacing) and `maxConcurrent` (bounded in-flight slots), with clean `AbortSignal` cancellation and `penalize(key, delayMs)` for dynamic `429 Retry-After` backoff.
- Pre-configured defaults map `DEFAULT_PROVIDER_LIMITS` honoring upstream policies from `AGENTS.md` / `SPEC.md`:
  - `sec-edgar-xbrl`: `minIntervalMs: 120`, `maxConcurrent: 2` (`<= 10 req/s`)
  - `arxiv-api`: `minIntervalMs: 3100`, `maxConcurrent: 1` (`<= 1 req/3s`)
  - `core-ac-uk`: `minIntervalMs: 500`, `maxConcurrent: 2`
  - `openalex`: `minIntervalMs: 120`, `maxConcurrent: 4`
  - `huggingface-hub`: `minIntervalMs: 250`, `maxConcurrent: 4`
  - Fallback default: `minIntervalMs: 200`, `maxConcurrent: 4`.
- Injectable `sleepFn` / `nowFn` for instant deterministic unit tests.

#### [NEW] [packages/pipeline/src/http-cache.ts](packages/pipeline/src/http-cache.ts)
- `HttpCacheClient` class (namespace facade) managing `.cache/raw/<provider>/<YYYY-MM-DD>/`:
  - Deterministic filenames: `<sanitized-slug>-<sha256(url).slice(0, 8)>.<ext>` + sibling `.meta.json`.
  - Three explicit modes via `CacheMode = 'cache-first-today' | 'refresh' | 'offline'`:
    - `cache-first-today`: Returns today's cached artifact immediately after verifying on-disk SHA-256 matches `.meta.json`.
    - `refresh`: Sends conditional `If-None-Match` / `If-Modified-Since` from latest cached metadata when available; on HTTP `304`, copies cached bytes into today's partition and records refreshed metadata.
    - `offline`: Scans `.cache/raw/<provider>/` descending by `YYYY-MM-DD` date directory and replays the most recent matching artifact with zero network calls; throws descriptive `CacheMissError` if absent.
  - Polite retry & backoff engine:
    - Per-attempt timeout via `AbortSignal.timeout` / `AbortController` composed with caller `AbortSignal`.
    - Retries transient network failures and HTTP `408`, `429`, `500`, `502`, `503`, `504` up to `maxRetries` (default `3`).
    - Parses `Retry-After` header (both delta-seconds and HTTP-date), penalizes `RateLimiter`, and falls back to exponential backoff (`baseDelayMs * 2^attempt`).
    - Sets descriptive default `User-Agent`; for `sec-edgar-xbrl`, pulls `process.env.SEC_EDGAR_USER_AGENT` and rejects blank/missing values cleanly.
  - Atomic writes (`<file>.tmp.<pid>` → `renameSync`) and automatic recording of every fetched/replayed artifact (`getRecordedArtifacts()`) for `staging/<run-id>/manifest.json` provenance.

#### [NEW] [packages/pipeline/src/alias-resolver.ts](packages/pipeline/src/alias-resolver.ts)
- `AliasResolver` loaded from canonical `data/`:
  - Reads `data/registries/aliases.yaml` plus canonical primary keys from `models.yaml` ∪ `models-tier2.jsonl` (`model`), `orgs.yaml` (`org`), `benchmarks.yaml` (`benchmark`), `fields.yaml` (`field`), and `corpora/sources.yaml` (`source`).
  - 3-step deterministic `resolve(entityType, providerId, externalId)`:
    1. Exact match in `aliases.yaml` by `(entity_type, provider_id, external_id)` (`matchKind: 'alias_exact'`), then case-insensitive exact lookup (`matchKind: 'alias_case_insensitive'`).
    2. Direct match against canonical IDs — exact (`matchKind: 'canonical_exact'`) or unambiguous normalized slug match (`matchKind: 'canonical_normalized'`).
    3. Unresolved (`resolved: false`, `canonicalId: null`) returning up to 3 ranked `AliasCandidate` suggestions (using deterministic normalized token Jaccard + Dice bigram similarity `>= 0.35`, **never** auto-applied).
  - Deduplicated in-memory collector `getUnresolved()` exporting structured entries for `staging/<run-id>/unresolved-aliases.json` and `report.md`.
  - Pure helper `buildAliasEntry(...)` validated against `EntityAliasSchema`.

#### [NEW] [packages/pipeline/src/prisma.ts](packages/pipeline/src/prisma.ts)
- Standard exclusion reason constants (`PRISMA_EXCLUSION_REASONS`: `out_of_timeframe`, `derivative_finetune`, `unverifiable_source`, `duplicate_checkpoint`, `insufficient_harness_metadata`, `schema_validation_failed`, `unresolved_entity`, `dynamic_pricing_sentinel`, `non_permissive_license`).
- `resolveGitSha(rootDir)`: executes `git rev-parse --short=12 HEAD` (safe fallback `'nogit00'` if not inside a git worktree).
- `PrismaTracker`:
  - Methods: `recordIdentified(n)`, `recordDeduplicated(n)`, `recordScreened(n)`, `recordExcluded(reason, n)`, `recordIncluded(n)`, `addDatabase(name)`.
  - `finalize()`: produces a `PrismaScreeningLog` strictly validated via `PrismaScreeningLogSchema.parse(...)`, plus non-fatal accounting diagnostics (`warnings: string[]`) checking `n_identified - n_deduplicated === n_screened` and `n_screened - sum(excluded) === n_included`.

#### [NEW] [packages/pipeline/src/staging.ts](packages/pipeline/src/staging.ts)
- Exports `TABLE_WRITE_POLICY: Readonly<Record<DatasetTableName, 'append_only' | 'upsert'>>` covering all 45 tables in `DATASET_MANIFEST`.
- Primary-key & canonical-equality helpers:
  - Uses `spec.primaryKey`, falling back to composite `${row.provider_id}::${row.external_id}` for `aliases`.
  - Key-sorted deep JSON canonicalization for accurate idempotent equality & field-level diff computation (`{ field, before, after }`).
  - Cross-tier guard: flags a conflict if a staged `models_tier2` row duplicates an existing Tier-1 `models.yaml` ID.
- `stageRun(params)`:
  - Validates every candidate row per table via `spec.schema.safeParse(...)` (surface `.strict()` anti-contamination / anti-exploit errors, permissive snapshot license rejections, FLOP range errors, etc.).
  - Computes per-table `TableDiff`: `added`, `updated` (with field diffs), `unchanged`, `conflicts` (append-only PK modifications or cross-tier collisions), `schemaErrors`.
  - Unless `dryRun: true`, writes `staging/<run-id>/`:
    - `manifest.json`
    - `prisma-log.json`
    - `unresolved-aliases.json`
    - `tables/<table>.jsonl` (only actionable rows for touched tables)
    - `report.md` (PRISMA funnel, raw cache SHA-256 provenance, per-table metrics, field-level update diffs, conflicts/errors, sample new rows, and unresolved alias suggestions).
- `mergeStagedRun(rootDir, runId, options)`:
  - Loads `staging/<run-id>/manifest.json`, `tables/*.jsonl`, and `prisma-log.json`.
  - Blocks merge if `manifest.status !== 'ready'` or if live re-diff against current `data/` detects new conflicts.
  - Dry-run (`apply: false`) returns exact planned counts without modifying `data/`.
  - Apply (`apply: true`): snapshots modified target files in memory, writes canonical JSONL (sorted/deterministic appended lines, updating in-place on `upsert`) or YAML (comment-preserving append via `Bun.YAML.stringify(added, null, 2)` when pure additions, full block serialization on upserts), idempotently appends `prisma-log.json` into `data/audits/prisma-logs.jsonl`, and executes the `validateAfter(rootDir)` callback. If validation returns `!ok`, **restores every touched file from backup atomically** and returns all validation errors.

#### [NEW] [packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)
- Defines `SyncAdapter`, `SyncContext`, `AdapterRunOutput`, `SyncRunResult`, and `ADAPTER_REGISTRY: readonly SyncAdapter[]` (empty in `P2.01`; populated starting in `P2.02`).
- Exports `runAdapter(adapter, options)` orchestrator:
  1. Checks `adapter.requiredEnvVars` — returns `status: 'skipped_missing_env'` cleanly when absent.
  2. Instantiates `RateLimiter`, `HttpCacheClient`, `AliasResolver`, and `PrismaTracker`.
  3. Runs `adapter.run(ctx)`.
  4. Finalizes `PrismaScreeningLog` and calls `stageRun(...)`.
  5. Returns structured `SyncRunResult` for CLI formatting or programmatic inspection.
- Re-exports all public contracts from `rate-limiter.ts`, `http-cache.ts`, `alias-resolver.ts`, `prisma.ts`, and `staging.ts`.

---

### Component 3: CLI Integration

#### [MODIFY] [packages/cli/src/index.ts](packages/cli/src/index.ts)
- Update `main` to `async` (to await `sync` runs cleanly).
- Update usage text to document:
  - `bun run sync --list` — Display registered adapters, ring, provider, and env readiness.
  - `bun run sync <adapter|--all> [--refresh|--offline] [--dry-run] [--run-id <id>]` — Execute adapter(s) into `staging/<run-id>/` and print report path, PRISMA counts, conflicts, and unresolved aliases (exiting non-zero on schema errors or append-only conflicts).
  - `bun run merge <run-id> [--apply] [--no-prisma]` — Preview (dry-run default) or atomically apply a reviewed staging run into canonical `data/`, executing full 4-pass `validateDataset(rootDir)` with automatic rollback on any FK/schema/policy violation.

---

### Component 4: Comprehensive Verification Suite & Roadmap Update

#### [NEW] [packages/pipeline/test/harness.test.ts](packages/pipeline/test/harness.test.ts)
End-to-end deterministic unit & integration test suite using an in-process `Bun.serve` HTTP test server and isolated temp workspace copies:
1. **Rate limiter**: enforces `minIntervalMs`, `maxConcurrent`, `penalize()`, and `AbortSignal` cancellation.
2. **HTTP cache + retries**:
   - Retries HTTP `429` with `Retry-After` and HTTP `503` transient failures, then succeeds.
   - Persists raw body + `.meta.json` with verified SHA-256 in `.cache/raw/<provider>/<YYYY-MM-DD>/`.
   - Serves `cache-first-today` hit without calling the server a second time.
   - Supports `--refresh` conditional `If-None-Match` → `304 Not Modified` preservation.
   - Supports `--offline` replay from an older date partition with server shut down, and fails clearly on cache miss.
   - Enforces `SEC_EDGAR_USER_AGENT` requirement for `sec-edgar-xbrl`.
3. **Alias resolver**:
   - Resolves exact alias (`openai/gpt-4o-2024-05-13` → `openai/gpt-4o-2024-05`), case-insensitive alias, exact canonical ID, and normalized canonical slug.
   - Returns `unresolved` with ranked suggestions for near-matches (e.g., `gpt-4o-mini-preview` / `deepseek-r1-distill`) without auto-linking.
4. **PRISMA tracker**:
   - Emits schema-valid `PrismaScreeningLog` passing `PrismaScreeningLogSchema`, checks `git_sha`, and emits accounting warnings when counts do not reconcile.
5. **Staging & schema guards**:
   - Rejects contaminated `evals` rows containing `raw_prompt` (`.strict()` guard).
   - Rejects non-permissive `full_markdown_snapshot` in `sources`.
   - Enforces `append_only` immutability conflict when a staged `evals` row mutates an existing `obs_id` (while skipping byte-identical re-runs cleanly).
   - Computes field-level `before → after` diffs for `upsert` tables (`models_tier2`, `aliases`) and blocks cross-tier `models_tier2` collisions against Tier-1 `models.yaml`.
6. **Full `runAdapter` → `staging/<run-id>/` → `mergeStagedRun` lifecycle**:
   - Runs a fixture `SyncAdapter` against live local `Bun.serve`, stages `sources`, `evals`, `models_tier2`, and `aliases` into `staging/<run-id>/`, inspects generated `manifest.json`, `report.md`, `prisma-log.json`, `unresolved-aliases.json`, and `tables/*.jsonl`.
   - Runs `mergeStagedRun(..., { apply: false })` (verifies zero mutations on `data/`).
   - Runs `mergeStagedRun(..., { apply: true, validateAfter: validateDataset })` against a temp copy of canonical `data/` and verifies all rows + `prisma_logs` merge cleanly and pass 4-pass `validateDataset`.
   - Negative rollback test: injects a dangling FK in a staged row, runs `mergeStagedRun(..., { apply: true, validateAfter: validateDataset })`, and confirms `merge` fails AND atomically rolls back every canonical file to its exact pre-merge contents.
   - Verifies `.env`-gated adapter skips cleanly with `status: 'skipped_missing_env'`.

#### [MODIFY] [ROADMAP.md](ROADMAP.md)
- After Stage 6 (`bun run ci` exits `0`), check off `P2.01` as `[x]` with completion date and concise summary note.

---

## Verification Plan

### Automated Tests
1. Link new workspace package: `bun install`
2. Format & lint: `bun run format && bun run lint`
3. Full CI gate: `bun run ci` (runs `typecheck && lint && test && validate && build:db && export:parquet` — must exit `0` with zero errors)
4. CLI smoke verification:
   - `bun run sync --list`
   - `bun run sync --help` (or `bun packages/cli/src/index.ts --help`)
   - `bun run merge --help`

### Manual Verification
- Inspect a sample generated `staging/<run-id>/report.md` and `manifest.json` from our test run (Stage 3 of the 6-Stage Loop) and present real staged output, diff tables, SHA-256 cache provenance, and PRISMA log rows to the user before finalizing.
- Confirm `git status -s` shows zero stray `.cache/` or `staging/` artifacts committed and that no `git commit` or `git push` is executed.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
