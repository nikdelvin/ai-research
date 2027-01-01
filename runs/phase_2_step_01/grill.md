# `/grill-me` Design Interrogation — `P2.01` (`phase_2_step_01`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan.md`
- **Phase / Unit**: Phase `2` · `P2.01` (`[INFRA]`) — Build `packages/pipeline/` Core Ingestion Harness & `bun run sync` CLI
- **Prerequisites Verified**: `P1.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.01`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: staging/<run-id>/ represent staged adapter output and how should reviewed
- **Question**: How should `staging/<run-id>/` represent staged adapter output and how should reviewed runs merge into canonical `data/`?
- **Options Considered**:
  - `(Recommended) Structured staging bundle + explicit CLI merge ('staging/<run-id>/{manifest.json,report.md,prisma-log.json,tables/*.jsonl}' + 'bun run merge <run-id> [--apply]')` **[CHOSEN]**
  - `Unified text patches only ('staging/<run-id>/*.patch' + 'report.md', merged manually via 'git apply')`
  - `Full-file snapshots in 'staging/<run-id>/data/...' copied over 'data/' manually after review`
- **Chosen Option**: (Recommended) Structured staging bundle + explicit CLI merge (`staging/<run-id>/{manifest.json,report.md,prisma-log.json,tables/*.jsonl}` + `bun run merge <run-id> [--apply]`)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: When a staged row's primary key already exists in
- **Question**: When a staged row's primary key already exists in canonical `data/`, what write policy should `staging.ts` and `merge` enforce?
- **Options Considered**:
  - `(Recommended) Table-aware write policy: strict 'append_only' for observations/audits/time-series (identical PK+payload = idempotent skip; PK collision with modified payload = hard conflict), and 'upsert' with field-level diffs for registries/directories ('models_tier2', 'aliases', 'core_data_providers', 'scolary_tools', etc.)` **[CHOSEN]**
  - `Strict 'append_only' for all 45 tables (never modify an existing row via merge; any registry metadata edit must be done manually)`
  - `Allow 'upsert' across all tables and rely on each adapter to mint unique dated primary keys for historical observations`
- **Chosen Option**: (Recommended) Table-aware write policy: strict `append_only` for observations/audits/time-series (identical PK+payload = idempotent skip; PK collision with modified payload = hard conflict), and `upsert` with field-level diffs for registries/directories (`models_tier2`, `aliases`, `core_data_providers`, `scolary_tools`, etc.)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: http-cache.ts manage raw payload storage, freshness, and offline replay
- **Question**: How should `http-cache.ts` manage raw payload storage, freshness, and offline replay under `.cache/raw/`?
- **Options Considered**:
  - `(Recommended) Date-partitioned '.cache/raw/<provider>/<YYYY-MM-DD>/<slug>-<urlHash8>.<ext>' + '.meta.json' (SHA-256, URL, status, ETag/Last-Modified) with 3 modes: default 'cache-first-today', '--refresh' (network + conditional ETag/IMS), and '--offline' (replay latest cached date)` **[CHOSEN]**
  - `Always fetch live on 'sync' and write a new timestamped snapshot; require explicit '--from-cache <dir>' to replay`
  - `Flat URL-hash cache with a 24h TTL across all providers (no '<YYYY-MM-DD>' date directories)`
- **Chosen Option**: (Recommended) Date-partitioned `.cache/raw/<provider>/<YYYY-MM-DD>/<slug>-<urlHash8>.<ext>` + `.meta.json` (SHA-256, URL, status, ETag/Last-Modified) with 3 modes: default `cache-first-today`, `--refresh` (network + conditional ETag/IMS), and `--offline` (replay latest cached date)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: alias-resolver.ts resolve external vendor identifiers and handle unresolved entities
- **Question**: How should `alias-resolver.ts` resolve external vendor identifiers and handle unresolved entities?
- **Options Considered**:
  - `(Recommended) 3-step deterministic resolver: (1) exact lookup in 'aliases.yaml' by '(entity_type, provider_id, external_id)' with case-insensitive fallback, (2) direct match against canonical IDs ('models', 'models_tier2', 'orgs', etc.), (3) return 'unresolved' with ranked normalized-slug candidate suggestions logged to 'staging/<run-id>/unresolved-aliases.json' & 'report.md' (never auto-merged silently)` **[CHOSEN]**
  - `Strict exact lookup in 'aliases.yaml' and canonical IDs only; abort the adapter run on the first unresolved ID`
  - `Auto-link unresolved external IDs whenever fuzzy token similarity exceeds 0.85 and write aliases automatically`
- **Chosen Option**: (Recommended) 3-step deterministic resolver: (1) exact lookup in `aliases.yaml` by `(entity_type, provider_id, external_id)` with case-insensitive fallback, (2) direct match against canonical IDs (`models`, `models_tier2`, `orgs`, etc.), (3) return `unresolved` with ranked normalized-slug candidate suggestions logged to `staging/<run-id>/unresolved-aliases.json` & `report.md` (never auto-merged silently)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q5: P2.01 exercise and verify packages/pipeline + bun run sync
- **Question**: How should `P2.01` exercise and verify `packages/pipeline` + `bun run sync` before `P2.02` adds the first real upstream adapter (`epoch-models`)?
- **Options Considered**:
  - `(Recommended) Keep the production adapter registry clean (zero fake adapters); verify every stage end-to-end via an in-process 'Bun.serve' HTTP fixture test suite in 'packages/pipeline/test/' covering retries/429, rate limits, '.cache/raw/' SHA-256 + '--offline', alias resolution, Zod guards, 'staging/' diffs, PRISMA logs, and atomic 'merge --apply'` **[CHOSEN]**
  - `Register a built-in 'demo-smoke' fixture adapter in 'packages/pipeline' so 'bun run sync demo-smoke' can be executed manually from the CLI`
  - `Implement a minimal real read-only probe adapter (e.g. Software Heritage counters) inside 'P2.01' to test live internet fetching early`
- **Chosen Option**: (Recommended) Keep the production adapter registry clean (zero fake adapters); verify every stage end-to-end via an in-process `Bun.serve` HTTP fixture test suite in `packages/pipeline/test/` covering retries/429, rate limits, `.cache/raw/` SHA-256 + `--offline`, alias resolution, Zod guards, `staging/` diffs, PRISMA logs, and atomic `merge --apply`
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | staging/<run-id>/ represent staged adapter output and how should reviewed | (Recommended) Structured staging bundle + explicit CLI merge (`staging/<run-id>/{manifest.jso... | `moderate` | No |
| Q2 | When a staged row's primary key already exists in | (Recommended) Table-aware write policy: strict `append_only` for observations/audits/time-ser... | `moderate` | No |
| Q3 | http-cache.ts manage raw payload storage, freshness, and offline replay | (Recommended) Date-partitioned `.cache/raw/<provider>/<YYYY-MM-DD>/<slug>-<urlHash8>.<ext>` +... | `easy` | No |
| Q4 | alias-resolver.ts resolve external vendor identifiers and handle unresolved entities | (Recommended) 3-step deterministic resolver: (1) exact lookup in `aliases.yaml` by `(entity_t... | `easy` | No |
| Q5 | P2.01 exercise and verify packages/pipeline + bun run sync | (Recommended) Keep the production adapter registry clean (zero fake adapters); verify every s... | `moderate` | No |
