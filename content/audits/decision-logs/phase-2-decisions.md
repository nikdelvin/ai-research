# Phase 2 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `49` across `15` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase 2 execution is recorded here with all options considered, the auto-selected `(Recommended)` choice, and its scientific rationale. Reply on the Phase 2 Gmail thread with `OVERRIDE <STEP_ID>: <instruction>` or `REDO <STEP_ID>` to revise any choice.

## `P2.01` (5 decisions)

### P2.01-Q1: staging/<run-id>/ represent staged adapter output and how should reviewed
- **Recorded**: `2026-12-24T15:33:52Z` · **Reversibility**: `moderate`
- **Question**: How should `staging/<run-id>/` represent staged adapter output and how should reviewed runs merge into canonical `data/`?
- **Options Considered**:
  - (Recommended) Structured staging bundle + explicit CLI merge (`staging/<run-id>/{manifest.json,report.md,prisma-log.json,tables/*.jsonl}` + `bun run merge <run-id> [--apply]`) **[CHOSEN]**
  - Unified text patches only (`staging/<run-id>/*.patch` + `report.md`, merged manually via `git apply`)
  - Full-file snapshots in `staging/<run-id>/data/...` copied over `data/` manually after review
- **Chosen Option**: (Recommended) Structured staging bundle + explicit CLI merge (`staging/<run-id>/{manifest.json,report.md,prisma-log.json,tables/*.jsonl}` + `bun run merge <run-id> [--apply]`)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`

### P2.01-Q2: When a staged row's primary key already exists in
- **Recorded**: `2026-12-24T15:34:43Z` · **Reversibility**: `moderate`
- **Question**: When a staged row's primary key already exists in canonical `data/`, what write policy should `staging.ts` and `merge` enforce?
- **Options Considered**:
  - (Recommended) Table-aware write policy: strict `append_only` for observations/audits/time-series (identical PK+payload = idempotent skip; PK collision with modified payload = hard conflict), and `upsert` with field-level diffs for registries/directories (`models_tier2`, `aliases`, `core_data_providers`, `scolary_tools`, etc.) **[CHOSEN]**
  - Strict `append_only` for all 45 tables (never modify an existing row via merge; any registry metadata edit must be done manually)
  - Allow `upsert` across all tables and rely on each adapter to mint unique dated primary keys for historical observations
- **Chosen Option**: (Recommended) Table-aware write policy: strict `append_only` for observations/audits/time-series (identical PK+payload = idempotent skip; PK collision with modified payload = hard conflict), and `upsert` with field-level diffs for registries/directories (`models_tier2`, `aliases`, `core_data_providers`, `scolary_tools`, etc.)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`

### P2.01-Q3: http-cache.ts manage raw payload storage, freshness, and offline replay
- **Recorded**: `2026-12-24T15:35:01Z` · **Reversibility**: `easy`
- **Question**: How should `http-cache.ts` manage raw payload storage, freshness, and offline replay under `.cache/raw/`?
- **Options Considered**:
  - (Recommended) Date-partitioned `.cache/raw/<provider>/<YYYY-MM-DD>/<slug>-<urlHash8>.<ext>` + `.meta.json` (SHA-256, URL, status, ETag/Last-Modified) with 3 modes: default `cache-first-today`, `--refresh` (network + conditional ETag/IMS), and `--offline` (replay latest cached date) **[CHOSEN]**
  - Always fetch live on `sync` and write a new timestamped snapshot; require explicit `--from-cache <dir>` to replay
  - Flat URL-hash cache with a 24h TTL across all providers (no `<YYYY-MM-DD>` date directories)
- **Chosen Option**: (Recommended) Date-partitioned `.cache/raw/<provider>/<YYYY-MM-DD>/<slug>-<urlHash8>.<ext>` + `.meta.json` (SHA-256, URL, status, ETag/Last-Modified) with 3 modes: default `cache-first-today`, `--refresh` (network + conditional ETag/IMS), and `--offline` (replay latest cached date)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`

### P2.01-Q4: alias-resolver.ts resolve external vendor identifiers and handle unresolved entities
- **Recorded**: `2026-12-24T15:35:25Z` · **Reversibility**: `easy`
- **Question**: How should `alias-resolver.ts` resolve external vendor identifiers and handle unresolved entities?
- **Options Considered**:
  - (Recommended) 3-step deterministic resolver: (1) exact lookup in `aliases.yaml` by `(entity_type, provider_id, external_id)` with case-insensitive fallback, (2) direct match against canonical IDs (`models`, `models_tier2`, `orgs`, etc.), (3) return `unresolved` with ranked normalized-slug candidate suggestions logged to `staging/<run-id>/unresolved-aliases.json` & `report.md` (never auto-merged silently) **[CHOSEN]**
  - Strict exact lookup in `aliases.yaml` and canonical IDs only; abort the adapter run on the first unresolved ID
  - Auto-link unresolved external IDs whenever fuzzy token similarity exceeds 0.85 and write aliases automatically
- **Chosen Option**: (Recommended) 3-step deterministic resolver: (1) exact lookup in `aliases.yaml` by `(entity_type, provider_id, external_id)` with case-insensitive fallback, (2) direct match against canonical IDs (`models`, `models_tier2`, `orgs`, etc.), (3) return `unresolved` with ranked normalized-slug candidate suggestions logged to `staging/<run-id>/unresolved-aliases.json` & `report.md` (never auto-merged silently)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`

### P2.01-Q5: P2.01 exercise and verify packages/pipeline + bun run sync
- **Recorded**: `2026-12-24T15:35:39Z` · **Reversibility**: `moderate`
- **Question**: How should `P2.01` exercise and verify `packages/pipeline` + `bun run sync` before `P2.02` adds the first real upstream adapter (`epoch-models`)?
- **Options Considered**:
  - (Recommended) Keep the production adapter registry clean (zero fake adapters); verify every stage end-to-end via an in-process `Bun.serve` HTTP fixture test suite in `packages/pipeline/test/` covering retries/429, rate limits, `.cache/raw/` SHA-256 + `--offline`, alias resolution, Zod guards, `staging/` diffs, PRISMA logs, and atomic `merge --apply` **[CHOSEN]**
  - Register a built-in `demo-smoke` fixture adapter in `packages/pipeline` so `bun run sync demo-smoke` can be executed manually from the CLI
  - Implement a minimal real read-only probe adapter (e.g. Software Heritage counters) inside `P2.01` to test live internet fetching early
- **Chosen Option**: (Recommended) Keep the production adapter registry clean (zero fake adapters); verify every stage end-to-end via an in-process `Bun.serve` HTTP fixture test suite in `packages/pipeline/test/` covering retries/429, rate limits, `.cache/raw/` SHA-256 + `--offline`, alias resolution, Zod guards, `staging/` diffs, PRISMA logs, and atomic `merge --apply`
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.01; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache`, `rate-limiter`, `alias-resolver`

## `P2.02` (4 decisions)

### P2.02-Q1: Epoch AI model inclusion scope should populate models-tier2.jsonl (targeting
- **Recorded**: `2026-12-24T15:47:58Z` · **Reversibility**: `easy`
- **Question**: Which Epoch AI model inclusion scope should populate `models-tier2.jsonl` (targeting SPEC.md §2.3's ~500–1,500+ non-hobbyist Tier-2 registry)?
- **Options Considered**:
  - (Recommended) Fetch and join BOTH CSVs; ingest `notable_ai_models` (2017+) ∪ `Frontier`/`Foundation` rows from `all_ai_models` (~840–870 curated high-signal models, excluding Tier-1 duplicates in `models.yaml` while linking them via `aliases.yaml` + `compute.jsonl`), enriched with `all_ai_models` FLOP bounds & estimation methods **[CHOSEN]**
  - Ingest ALL 3,250 post-2017 rows from `all_ai_models.csv` into `models-tier2.jsonl` (including smaller academic ablations and derivative fine-tunes)
  - Ingest `notable_ai_models.csv` (2017+, 829 rows) only, skipping `all_ai_models.csv` lower/upper FLOP bounds and estimation methods
- **Chosen Option**: (Recommended) Fetch and join BOTH CSVs; ingest `notable_ai_models` (2017+) ∪ `Frontier`/`Foundation` rows from `all_ai_models` (~840–870 curated high-signal models, excluding Tier-1 duplicates in `models.yaml` while linking them via `aliases.yaml` + `compute.jsonl`), enriched with `all_ai_models` FLOP bounds & estimation methods
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `SPEC.md`

### P2.02-Q2: modelstier2 enforces required foreign keys on orgid -> orgs
- **Recorded**: `2026-12-24T15:48:54Z` · **Reversibility**: `easy`
- **Question**: `models_tier2` enforces required foreign keys on `org_id -> orgs` and `family_id -> families` (currently 28 orgs and 20 families, vs. 184 primary orgs in Notable 2017+). How should we map organizations and model families?
- **Options Considered**:
  - (Recommended) Map Epoch org variants via `aliases.yaml` (`Google`/`DeepMind`/`Google Brain` → `google-deepmind`, `FAIR`/`Facebook` → `meta-ai`, `Z.ai (Zhipu AI)` → `zhipu-ai`, etc.), add recurring orgs (`>=3` notable models, ~35–45 orgs) + 4 explicit long-tail umbrella orgs (`other-academic`, `other-industry`, `other-government`, `other-collective`, preserving exact raw org names in `summary`), and expand `families.yaml` with major notable families + 5 domain catch-all families **[CHOSEN]**
  - Auto-mint a distinct `orgs.yaml` entry for all 184 unique Epoch primary organizations and a per-org family entry in `families.yaml` (~200+ rows in each registry)
  - Restrict ingestion strictly to models from the existing 28 `orgs.yaml` organizations (~400–450 models, excluding ByteDance, Baidu, Tencent, Stanford, CMU, Tsinghua, Stability AI, etc.)
- **Chosen Option**: (Recommended) Map Epoch org variants via `aliases.yaml` (`Google`/`DeepMind`/`Google Brain` → `google-deepmind`, `FAIR`/`Facebook` → `meta-ai`, `Z.ai (Zhipu AI)` → `zhipu-ai`, etc.), add recurring orgs (`>=3` notable models, ~35–45 orgs) + 4 explicit long-tail umbrella orgs (`other-academic`, `other-industry`, `other-government`, `other-collective`, preserving exact raw org names in `summary`), and expand `families.yaml` with major notable families + 5 domain catch-all families
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/epoch-models.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/compute.jsonl`

### P2.02-Q3: Only ~50.5% (419/829) of post-2017 Notable models have Training
- **Recorded**: `2026-12-24T15:49:24Z` · **Reversibility**: `easy`
- **Question**: Only ~50.5% (419/829) of post-2017 Notable models have `Training compute (FLOP)` and only ~28–42 have explicit `lower`/`upper` bounds in `all_ai_models.csv`. How should `compute.jsonl` handle partial compute metadata and missing bounds?
- **Options Considered**:
  - (Recommended) Emit a `compute.jsonl` record for every ingested Tier-1 & Tier-2 model that has at least one empirical resource field (`FLOP`, training tokens, hardware, chip count, training power, or compute cost); keep `training_flops_low`/`high` strictly `null` unless Epoch explicitly publishes bounds (zero fabricated uncertainty intervals) **[CHOSEN]**
  - Emit `compute.jsonl` ONLY for models with non-null `Training compute (FLOP)` and synthesize confidence-based ±2x/±5x `low`/`high` bounds whenever Epoch omits them
  - Emit a `compute.jsonl` row for every single ingested model (~850+ rows) even when all compute/resource fields are `null`
- **Chosen Option**: (Recommended) Emit a `compute.jsonl` record for every ingested Tier-1 & Tier-2 model that has at least one empirical resource field (`FLOP`, training tokens, hardware, chip count, training power, or compute cost); keep `training_flops_low`/`high` strictly `null` unless Epoch explicitly publishes bounds (zero fabricated uncertainty intervals)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/epoch-models.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/compute.jsonl`

### P2.02-Q4: we record Epoch AI's 2017–2026 Academic vs. Industry Frontier
- **Recorded**: `2026-12-24T15:50:01Z` · **Reversibility**: `moderate`
- **Question**: How should we record Epoch AI's 2017–2026 Academic vs. Industry Frontier Share in `data/history/metascience-tfp.jsonl`?
- **Options Considered**:
  - (Recommended) Allow `'GLOBAL'` on `MetascienceTfpSeriesSchema.country_iso2` (matching `SociologyIndicatorSchema`), populate 2017–2026 `GLOBAL` rows in `data/history/metascience-tfp.jsonl` using Pure-Academic share of Notable AI models (34.5% in 2017 → 0.0% in 2026), and report Pure-Academic, Any-Academic (52.7% → 0.8%), Collaboration, and Strict-Frontier curves in our inspection report **[CHOSEN]**
  - Allow `'GLOBAL'` on `MetascienceTfpSeriesSchema.country_iso2`, but populate `academic_share_of_frontier_ai_pct` using Any Academic involvement (Pure Academia + Industry-Academia collaborations: 52.7% in 2017 → 0.8% in 2026)
  - Do not modify `history.ts` or write `metascience-tfp.jsonl` in P2.02; only compute and report Academic vs. Industry shares in our live inspection output and defer `metascience-tfp.jsonl` to P5.05
- **Chosen Option**: (Recommended) Allow `'GLOBAL'` on `MetascienceTfpSeriesSchema.country_iso2` (matching `SociologyIndicatorSchema`), populate 2017–2026 `GLOBAL` rows in `data/history/metascience-tfp.jsonl` using Pure-Academic share of Notable AI models (34.5% in 2017 → 0.0% in 2026), and report Pure-Academic, Any-Academic (52.7% → 0.8%), Collaboration, and Strict-Frontier curves in our inspection report
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.02; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/history/metascience-tfp.jsonl`

## `P2.03` (3 decisions)

### P2.03-Q1: 159 of the 292 models in Epoch's eciscores.csv (including
- **Recorded**: `2026-12-24T16:05:53Z` · **Reversibility**: `easy`
- **Question**: 159 of the 292 models in Epoch's `eci_scores.csv` (including late-2026 frontier releases) were not in `notable_ai_models.csv`, and `evals`/`composites` enforce a required FK on `model_id`. How should `epoch-benchmarks` handle unmatched models?
- **Options Considered**:
  - (Recommended) Auto-register unmatched models from `eci_scores.csv` / `model_metadata.csv` into `models_tier2` + `aliases.yaml` (mapping `GPT-6.1 Terra` → Tier-1 `openai/gpt-6.1-skydive` first) so we retain 100% of all 292 ECI trajectories and linked benchmark rows **[CHOSEN]**
  - Strictly skip models not already in `models.yaml` / `models-tier2.jsonl` (drops 159/292 = 54.5% of ECI models, including GPT-Ada, Claude Opus 5.6, Claude Opus 4.6, Gemini 3.1 Pro, and Grok 4.6)
  - Auto-register unmatched models ONLY if they appear in `eci_scores.csv` (the 159 ECI models), skipping models that appear exclusively in external per-benchmark CSVs
- **Chosen Option**: (Recommended) Auto-register unmatched models from `eci_scores.csv` / `model_metadata.csv` into `models_tier2` + `aliases.yaml` (mapping `GPT-6.1 Terra` → Tier-1 `openai/gpt-6.1-skydive` first) so we retain 100% of all 292 ECI trajectories and linked benchmark rows
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.03; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/epoch-benchmarks.ts`, `data/observations/evals.jsonl`, `data/observations/composites.jsonl`

### P2.03-Q2: benchmark suites inside benchmarkdata.zip should epoch-benchmarks ingest into data/observations/evals.jsonl
- **Recorded**: `2026-12-24T16:49:12Z` · **Reversibility**: `easy`
- **Question**: Which benchmark suites inside `benchmark_data.zip` should `epoch-benchmarks` ingest into `data/observations/evals.jsonl`?
- **Options Considered**:
  - (Recommended) Ingest ALL 59 ECI benchmarks from `processed_data_for_eci.csv` (enriched with raw per-CSV `stderr`, harness/agent, reasoning effort, cost, and `source_type`) PLUS Epoch's in-house `swe_bench_verified.csv` — mapping ~24 to existing `benchmarks.yaml` IDs and adding the remaining ~35 ECI benchmarks to `benchmarks.yaml` so `P5.08` can reproduce full Bayesian IRT ECI directly from `evals.jsonl` **[CHOSEN]**
  - Ingest ONLY the ~24 benchmarks already seeded in `benchmarks.yaml` (keeps `evals.jsonl` smaller at ~1,500 rows, but `P5.08` cannot reproduce full ECI from `evals.jsonl` alone)
  - Ingest ONLY Epoch's in-house Inspect AI runs (`gpqa_diamond`, `frontiermath*`, `math_level_5`, `otis_mock_aime`, `simpleqa_verified`, `swe_bench_verified`) plus `eci_scores.csv`, skipping all `*_external.csv` rows inside `benchmark_data.zip`
- **Chosen Option**: (Recommended) Ingest ALL 59 ECI benchmarks from `processed_data_for_eci.csv` (enriched with raw per-CSV `stderr`, harness/agent, reasoning effort, cost, and `source_type`) PLUS Epoch's in-house `swe_bench_verified.csv` — mapping ~24 to existing `benchmarks.yaml` IDs and adding the remaining ~35 ECI benchmarks to `benchmarks.yaml` so `P5.08` can reproduce full Bayesian IRT ECI directly from `evals.jsonl`
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.03; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/observations/evals.jsonl`

### P2.03-Q3: epoch-benchmarks classify sourcetype (independent vs. selfreported) and handle multiple
- **Recorded**: `2026-12-24T16:51:56Z` · **Reversibility**: `easy`
- **Question**: How should `epoch-benchmarks` classify `source_type` (`independent` vs. `self_reported`) and handle multiple reasoning-effort variants (`_low`/`_medium`/`_high`/`_xhigh`/`_max`) per model?
- **Options Considered**:
  - (Recommended) Classify `source_type` deterministically (`independent` for Epoch Inspect AI + verified 3rd-party leaderboards; `self_reported` for lab tech reports/model cards/announcements) AND preserve per-reasoning-effort variants (`_low`/`_medium`/`_high`/`_xhigh`/`_max`) on Epoch's flagship Inspect AI suites (`gpqa_diamond`, `frontiermath*`, `math_level_5`, `otis_mock_aime`, `simpleqa_verified`, `swe_bench_verified`) alongside the 59-benchmark ECI matrix so test-time compute scaling is directly measurable on the same model
  - Classify `source_type` (`independent` vs `self_reported`), but ingest strictly the 1-row-per-(model, benchmark) `processed_data_for_eci.csv` matrix (+ `swe_bench_verified.csv`) without multi-effort reasoning variants
  - Mark every row from `benchmark_data.zip` as `source_type: independent` without separating lab technical reports from independent evaluations
- **Chosen Option**: (Recommended) Classify `source_type` deterministically (`independent` for Epoch Inspect AI + verified 3rd-party leaderboards; `self_reported` for lab tech reports/model cards/announcements) AND preserve per-reasoning-effort variants (`_low`/`_medium`/`_high`/`_xhigh`/`_max`) on Epoch's flagship Inspect AI suites (`gpqa_diamond`, `frontiermath*`, `math_level_5`, `otis_mock_aime`, `simpleqa_verified`, `swe_bench_verified`) alongside the 59-benchmark ECI matrix so test-time compute scaling is di...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.03; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/epoch-benchmarks.ts`, `data/observations/evals.jsonl`, `data/observations/composites.jsonl`

## `P2.04` (3 decisions)

### P2.04-Q1: openrouter handle :batch/:tee/:free hosting variants, ~-prefixed rolling aliases, and
- **Recorded**: `2026-12-24T17:07:02Z` · **Reversibility**: `easy`
- **Question**: How should `openrouter` handle `:batch`/`:tee`/`:free` hosting variants, `~`-prefixed rolling aliases, and the 9 `"-1"` dynamic meta-routers (e.g., `openrouter/auto`)?
- **Options Considered**:
  - (Recommended) Exclude `:batch`, `:tee`, `:free` hosting variants, rolling `~` aliases, and `-1` meta-routers from `models_tier2`/`pricing-perf.jsonl` (logging exact PRISMA exclusion counts under `variant_or_rolling_alias` and `dynamic_pricing_sentinel`), while still guarding `-1` → `is_dynamic_sentinel: true, price_*: null` in the parser & unit tests for any real model returning negative sentinel pricing **[CHOSEN]**
  - Exclude `:batch`/`:tee`/`:free`/`~` variants, but register the 9 `-1` dynamic routers in `models_tier2` so they appear in `pricing-perf.jsonl` with `is_dynamic_sentinel: true` and `null` prices
  - Ingest ALL 489 OpenRouter entries including `:batch`, `:tee`, `:free`, `~` floating aliases, and `-1` routers as distinct pricing rows in `pricing-perf.jsonl`
- **Chosen Option**: (Recommended) Exclude `:batch`, `:tee`, `:free` hosting variants, rolling `~` aliases, and `-1` meta-routers from `models_tier2`/`pricing-perf.jsonl` (logging exact PRISMA exclusion counts under `variant_or_rolling_alias` and `dynamic_pricing_sentinel`), while still guarding `-1` → `is_dynamic_sentinel: true, price_*: null` in the parser & unit tests for any real model returning negative sentinel pricing
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.04; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`

### P2.04-Q2: openrouter handle unmatched standard API models (~165–195 models) and
- **Recorded**: `2026-12-24T17:11:45Z` · **Reversibility**: `easy`
- **Question**: How should `openrouter` handle unmatched standard API models (~165–195 models) and `context_window_tokens` / `hugging_face_id` enrichment on already-ingested Epoch models?
- **Options Considered**:
  - (Recommended) Auto-register unmatched standard OpenRouter base models into `models_tier2` + `aliases.yaml`, AND backfill `context_window_tokens` (strictly when currently `null`) on matched Epoch `models_tier2` rows + emit `huggingface-hub` aliases whenever `hugging_face_id` is present **[CHOSEN]**
  - Auto-register unmatched OpenRouter base models into `models_tier2` + `aliases.yaml`, without touching `context_window_tokens` on existing `P2.02`/`P2.03` Epoch models
  - Only ingest `pricing-perf.jsonl` for OpenRouter models that ALREADY exist in canonical `models.yaml` / `models-tier2.jsonl` (~140–170 models), skipping unmatched OpenRouter API models
- **Chosen Option**: (Recommended) Auto-register unmatched standard OpenRouter base models into `models_tier2` + `aliases.yaml`, AND backfill `context_window_tokens` (strictly when currently `null`) on matched Epoch `models_tier2` rows + emit `huggingface-hub` aliases whenever `hugging_face_id` is present
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.04; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`

### P2.04-Q3: openrouter reconcile OpenRouter provider/model slugs against existing Epoch AI
- **Recorded**: `2026-12-24T17:15:10Z` · **Reversibility**: `easy`
- **Question**: How should `openrouter` reconcile OpenRouter provider/model slugs against existing Epoch AI canonical models?
- **Options Considered**:
  - (Recommended) Explicit deterministic OpenRouter prefix → canonical org table (`google`→`google-deepmind`, `qwen`→`alibaba-qwen`, `z-ai`→`zhipu-ai`, `mistralai`→`mistral-ai`, `x-ai`→`xai`, `meta`/`meta-llama`→`meta-ai`, `moonshotai`→`moonshot-ai`, etc.) + 3-step same-org reconciliation (`aliases.yaml` → exact `<org>/<leaf>` → unambiguous normalized leaf match strictly within the same canonical org) + curated Tier-1 OpenRouter aliases **[CHOSEN]**
  - Match strictly via explicit `aliases.yaml` + exact `canonical_id` only (no automatic org-scoped normalized leaf reconciliation — requires hand-maintaining ~150 aliases to avoid duplicate Tier-2 entries)
- **Chosen Option**: (Recommended) Explicit deterministic OpenRouter prefix → canonical org table (`google`→`google-deepmind`, `qwen`→`alibaba-qwen`, `z-ai`→`zhipu-ai`, `mistralai`→`mistral-ai`, `x-ai`→`xai`, `meta`/`meta-llama`→`meta-ai`, `moonshotai`→`moonshot-ai`, etc.) + 3-step same-org reconciliation (`aliases.yaml` → exact `<org>/<leaf>` → unambiguous normalized leaf match strictly within the same canonical org) + curated Tier-1 OpenRouter aliases
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.04; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`

## `P2.05` (2 decisions)

### P2.05-Q1: models.dev/catalog.json spans 330 providers (mostly proxy resellers/aggregators). Which provider
- **Recorded**: `2026-12-24T17:27:45Z` · **Reversibility**: `easy`
- **Question**: `models.dev/catalog.json` spans 330 providers (mostly proxy resellers/aggregators). Which provider set should `models-dev` ingest into `pricing-perf.jsonl`?
- **Options Considered**:
  - (Recommended) Ingest the 14 first-party creator APIs (`openai`, `anthropic`, `google`, `deepseek`, `xai`, `mistral`, `cohere`, `alibaba`, `moonshotai`, `zai`/`zhipuai`, `minimax`, `nvidia`, `perplexity`) PLUS 5 major open-weight inference clouds (`togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`), skipping ~310 proxy resellers (tagged cleanly via `provider_host: models-dev:<provider>`) **[CHOSEN]**
  - Ingest strictly the 14 first-party creator APIs only (skipping third-party inference clouds like Fireworks, Together, DeepInfra, Groq, and Cerebras)
  - Ingest ALL 330 providers from `models.dev/catalog.json` (~10,000+ pricing rows including small resellers and routers)
- **Chosen Option**: (Recommended) Ingest the 14 first-party creator APIs (`openai`, `anthropic`, `google`, `deepseek`, `xai`, `mistral`, `cohere`, `alibaba`, `moonshotai`, `zai`/`zhipuai`, `minimax`, `nvidia`, `perplexity`) PLUS 5 major open-weight inference clouds (`togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`), skipping ~310 proxy resellers (tagged cleanly via `provider_host: models-dev:<provider>`)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.05; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/models-dev.ts`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`

### P2.05-Q2: models-dev handle unmatched provider SKUs (e.g., dated custom-tool snapshots)
- **Recorded**: `2026-12-24T17:31:40Z` · **Reversibility**: `easy`
- **Question**: How should `models-dev` handle unmatched provider SKUs (e.g., dated custom-tool snapshots) and `context_window_tokens` backfill on existing canonical models?
- **Options Considered**:
  - (Recommended) Reconcile strictly against existing canonical `models ∪ models_tier2` (1,236 models) — emitting `pricing-perf.jsonl` + `models-dev` aliases for matched models, backfilling `context_window_tokens` strictly when currently `null` on matched `models_tier2` rows, and logging unmatched provider SKUs under PRISMA `unmapped_provider_sku` **[CHOSEN]**
  - Same matched-models-only scope for `pricing-perf.jsonl` + `aliases.yaml`, with zero modifications to `models-tier2.jsonl` (no null `context_window_tokens` backfill)
  - Auto-mint every unmatched first-party SKU from `models.dev` into `models-tier2.jsonl`
- **Chosen Option**: (Recommended) Reconcile strictly against existing canonical `models ∪ models_tier2` (1,236 models) — emitting `pricing-perf.jsonl` + `models-dev` aliases for matched models, backfilling `context_window_tokens` strictly when currently `null` on matched `models_tier2` rows, and logging unmatched provider SKUs under PRISMA `unmapped_provider_sku`
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.05; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/models-dev.ts`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`

## `P2.06` (4 decisions)

### P2.06-Q1: litellm-history sample historical commits of BerriAI/litellm/modelpricesandcontextwindow.json (which starts 2023-09-13)
- **Recorded**: `2026-12-24T17:50:14Z` · **Reversibility**: `easy`
- **Question**: How should `litellm-history` sample historical commits of `BerriAI/litellm/model_prices_and_context_window.json` (which starts 2023-09-13)?
- **Options Considered**:
  - (Recommended) Quarterly snapshots (14 dates, 2023-Q3 to 2026-Q4) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live GitHub API lookup only for new future quarters **[CHOSEN]**
  - Monthly snapshots (40 dates, 2023-09 to 2026-12) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live lookup for new future months
  - Dynamic GitHub API commit discovery at runtime on every sync (quarterly, 14 API calls) with polite pacing and optional GITHUB_TOKEN
- **Chosen Option**: (Recommended) Quarterly snapshots (14 dates, 2023-Q3 to 2026-Q4) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live GitHub API lookup only for new future quarters
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.06; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`

### P2.06-Q2: litellmprovider hosts should litellm-history ingest across the 14 quarterly
- **Recorded**: `2026-12-24T17:57:08Z` · **Reversibility**: `easy`
- **Question**: Which `litellm_provider` hosts should `litellm-history` ingest across the 14 quarterly snapshots (2023-Q3 to 2026-Q4)?
- **Options Considered**:
  - (Recommended) Mirror P2.05's curated scope: 14 first-party creator APIs + 5 open-weight inference clouds (together_ai, fireworks_ai, groq, cerebras, deepinfra), filtered to chat/completion/responses modes and tagged litellm:<provider> **[CHOSEN]**
  - First-party creator APIs only (openai, anthropic, gemini, deepseek, xai, mistral, cohere, dashscope, moonshot, zai, minimax, perplexity) — skip inference clouds to keep historical panel focused strictly on direct lab list prices
  - Broad coverage including enterprise cloud resellers (bedrock, azure, vertex_ai) in addition to first-party APIs and inference clouds
- **Chosen Option**: (Recommended) Mirror P2.05's curated scope: 14 first-party creator APIs + 5 open-weight inference clouds (together_ai, fireworks_ai, groq, cerebras, deepinfra), filtered to chat/completion/responses modes and tagged litellm:<provider>
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.06; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`

### P2.06-Q3: litellm-history record unchanged prices across consecutive quarterly snapshots
- **Recorded**: `2026-12-24T17:57:21Z` · **Reversibility**: `easy`
- **Question**: How should `litellm-history` record unchanged prices across consecutive quarterly snapshots?
- **Options Considered**:
  - (Recommended) Full rectangular quarterly panel — emit one PricingPerformancePoint per matched (model, host) in every quarterly snapshot where it appears (makes quarterly ECI-deflation SQL trivial and tracks model deprecation/entry cleanly) **[CHOSEN]**
  - Change-point event log — only emit a new row when a (model, host) price changes from the previous quarter (plus initial entry), minimizing row count but requiring as-of forward-fill joins in SQL/Python
- **Chosen Option**: (Recommended) Full rectangular quarterly panel — emit one PricingPerformancePoint per matched (model, host) in every quarterly snapshot where it appears (makes quarterly ECI-deflation SQL trivial and tracks model deprecation/entry cleanly)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.06; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`

### P2.06-Q4: litellm-history reconcile historical LiteLLM API slugs (like gpt-4-0613, claude-3-5-sonnet-20240620,
- **Recorded**: `2026-12-24T17:58:38Z` · **Reversibility**: `easy`
- **Question**: How should `litellm-history` reconcile historical LiteLLM API slugs (like `gpt-4-0613`, `claude-3-5-sonnet-20240620`, and moving pointers like `deepseek/deepseek-chat`) against our canonical model registry?
- **Options Considered**:
  - (Recommended) Strict canonical matching (zero auto-minting into models_tier2) + deterministic dated-checkpoint normalization (e.g. -0613 <-> -jun-2023, -20240620 <-> -2024-06) + explicit date-windowed mapping for verified moving API pointers like deepseek-chat / deepseek-reasoner / gemini-1.5-pro **[CHOSEN]**
  - Strict canonical matching + dated-checkpoint normalization ONLY — exclude all moving floating API pointers (deepseek-chat, deepseek-reasoner, unversioned gemini-1.5-pro) even if that omits DeepSeek direct historical pricing
  - Strict canonical matching plus auto-minting unmatched historical LiteLLM models into models_tier2
- **Chosen Option**: (Recommended) Strict canonical matching (zero auto-minting into models_tier2) + deterministic dated-checkpoint normalization (e.g. -0613 <-> -jun-2023, -20240620 <-> -2024-06) + explicit date-windowed mapping for verified moving API pointers like deepseek-chat / deepseek-reasoner / gemini-1.5-pro
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.06; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`

## `P2.07` (3 decisions)

### P2.07-Q1: lmarena sample historical snapshots from lmarena-ai/leaderboard-dataset
- **Recorded**: `2026-12-24T18:50:06Z` · **Reversibility**: `easy`
- **Question**: How should `lmarena` sample historical snapshots from `lmarena-ai/leaderboard-dataset`?
- **Options Considered**:
  - (Recommended) Ingest latest unified Bradley-Terry snapshot (all 433 models from 2023 LLaMA-13B to 2026-12-23 across text, text_style_control, coding, vision, webdev) PLUS quarterly historical snapshots sampled from full Parquet (capturing longitudinal Arena Elo drift over time while keeping composites.jsonl compact) **[CHOSEN]**
  - Ingest the latest unified snapshot only (~1.4 MB total download, ~1,200 rows covering all 433 historical & frontier models on one consistent Bradley-Terry scale, without downloading the 67 MB full historical Parquet)
  - Ingest every daily/weekly snapshot from full Parquet (~159+ dates, tens of thousands of rows in composites.jsonl)
- **Chosen Option**: (Recommended) Ingest latest unified Bradley-Terry snapshot (all 433 models from 2023 LLaMA-13B to 2026-12-23 across text, text_style_control, coding, vision, webdev) PLUS quarterly historical snapshots sampled from full Parquet (capturing longitudinal Arena Elo drift over time while keeping composites.jsonl compact)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.07; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`

### P2.07-Q2: CompositeIndexPointSchema represent LMArena votecount, style-controlled & WebDev leaderboards, and
- **Recorded**: `2026-12-24T18:51:33Z` · **Reversibility**: `moderate`
- **Question**: How should `CompositeIndexPointSchema` represent LMArena `vote_count`, style-controlled & WebDev leaderboards, and multiple reasoning-effort variants (e.g. `Claude Opus 4.7` vs `Claude Opus 4.7 (High)` vs `(Max)`)?
- **Options Considered**:
  - (Recommended) Extend CompositeIndexPointSchema with nullable vote_count and nullable elicitation_mode (plus lmarena_text_style_control & lmarena_webdev index_ids) so default vs. High/Max reasoning-effort Arena ratings are both preserved cleanly without collapsing or losing data **[CHOSEN]**
  - Add vote_count and lmarena_text_style_control/lmarena_webdev, but collapse multiple effort variants of the same model to 1 row per (model, index, quarter) keeping the highest-voted variant
  - Keep CompositeIndexPointSchema strictly unchanged (omit vote_count, drop style-control & webdev, collapse effort variants to 1 row per model)
- **Chosen Option**: (Recommended) Extend CompositeIndexPointSchema with nullable vote_count and nullable elicitation_mode (plus lmarena_text_style_control & lmarena_webdev index_ids) so default vs. High/Max reasoning-effort Arena ratings are both preserved cleanly without collapsing or losing data
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.07; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`

### P2.07-Q3: lmarena reconcile LMArena modelname entries (which include historical community
- **Recorded**: `2026-12-24T18:51:57Z` · **Reversibility**: `easy`
- **Question**: How should `lmarena` reconcile LMArena `model_name` entries (which include historical community fine-tunes and anonymous test checkpoints) against our canonical model registry?
- **Options Considered**:
  - (Recommended) Strict canonical matching against existing models ∪ models_tier2 (1,236 models) via aliases.yaml + same-org normalized/date-expanded lookup (zero auto-minting of anonymous or legacy hobbyist Arena checkpoints; unmatched rows logged under PRISMA unmapped_provider_sku) **[CHOSEN]**
  - Auto-mint unmatched LMArena models above a minimum vote threshold (e.g. >= 5,000 votes) into models_tier2
- **Chosen Option**: (Recommended) Strict canonical matching against existing models ∪ models_tier2 (1,236 models) via aliases.yaml + same-org normalized/date-expanded lookup (zero auto-minting of anonymous or legacy hobbyist Arena checkpoints; unmatched rows logged under PRISMA unmapped_provider_sku)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.07; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`

## `P2.08` (4 decisions)

### P2.08-Q1: Live inspection shows SWE-bench leaderboards.json has 5 splits (323
- **Recorded**: `2026-12-24T19:26:40Z` · **Reversibility**: `easy`
- **Question**: Live inspection shows SWE-bench leaderboards.json has 5 splits (323 rows: Verified 180 incl. 47 mini-SWE-agent Bash-Only w/ per-task cost, Lite 84, Test 24, Multimodal 22, Multilingual 13 w/ cost) and Terminal-Bench spans 6 releases (~374 rows: TB 1.0 in GitHub data.ts + TB 2.0, 2.1, 3.0, 4.0, 4.1 live via Harbor Hub's zero-auth leaderboard-read API, with per-trial cost, tokens & 95% CIs on TB 2.1–4.1). How should splits and versions map into benchmarks.yaml and evals.jsonl?
- **Options Considered**:
  - (Recommended) All 5 SWE-bench splits as distinct benchmark IDs (swe-bench-verified, -lite, -full, -multimodal, -multilingual; Bash-Only tagged via harness_name="mini-SWE-agent") + all 6 Terminal-Bench releases (1.0–4.1) under bench/terminal-bench pinned by benchmark_version **[CHOSEN]**
  - Active frontier splits only: SWE-bench Verified + Multilingual, and Terminal-Bench 2.0–4.1 (skip legacy SWE-bench Lite/Test/Multimodal and TB 1.0)
  - Separate benchmark_id per Terminal-Bench major release (bench/terminal-bench-1..4) in addition to separate SWE-bench split IDs
- **Chosen Option**: (Recommended) All 5 SWE-bench splits as distinct benchmark IDs (swe-bench-verified, -lite, -full, -multimodal, -multilingual; Bash-Only tagged via harness_name="mini-SWE-agent") + all 6 Terminal-Bench releases (1.0–4.1) under bench/terminal-bench pinned by benchmark_version
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`

### P2.08-Q2: Terminal-Bench 2.1–4.1 evaluates the exact same model+harness at up
- **Recorded**: `2026-12-24T19:29:27Z` · **Reversibility**: `moderate`
- **Question**: Terminal-Bench 2.1–4.1 evaluates the exact same model+harness at up to 5 concurrent reasoning efforts (none, low, medium, high, xhigh, max — e.g. GPT-6 Astra + Codex has 5 separate rows), and SWE-bench reports medium/high. Currently EvalObservationSchema has elicitation_mode (stopping at ttc_high) and no reasoning_effort field. How should we model scaffold vs. reasoning effort?
- **Options Considered**:
  - (Recommended) Add nullable reasoning_effort (none|low|medium|high|xhigh|max) + 'ttc_max' to EvalObservationSchema; tag all SWE-bench/Terminal-Bench runs elicitation_mode='agent_scaffold' with exact reasoning_effort orthogonal **[CHOSEN]**
  - Add nullable reasoning_effort + 'ttc_max', but set elicitation_mode to ttc_low/ttc_med/ttc_high/ttc_max whenever effort is non-none (matching P2.03 Epoch conventions) and 'agent_scaffold' otherwise
  - Keep EvalObservationSchema untouched (no reasoning_effort field; fold xhigh/max into ttc_high and encode effort only in obs_id/harness_version)
- **Chosen Option**: (Recommended) Add nullable reasoning_effort (none|low|medium|high|xhigh|max) + 'ttc_max' to EvalObservationSchema; tag all SWE-bench/Terminal-Bench runs elicitation_mode='agent_scaffold' with exact reasoning_effort orthogonal
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`

### P2.08-Q3: Both leaderboards contain non-single-model entries: SWE-bench has 50 Undisclosed-model
- **Recorded**: `2026-12-24T19:29:50Z` · **Reversibility**: `easy`
- **Question**: Both leaderboards contain non-single-model entries: SWE-bench has 50 Undisclosed-model rows, 33 'Multiple' rows, and 36 rows with >1 'Model:' tag (e.g. Claude 4 Sonnet + o3-mini + o4-mini), while Terminal-Bench has ~10 multi-model rows plus TB 4.1 #1 (71.21%) which is GitHub's dynamic router 'Copilot Fusion' (is_router: true). How should we handle these?
- **Options Considered**:
  - (Recommended) Strict single-model attribution: exclude Undisclosed, multi-model ensembles (>1 base model, incl. SWE-bench rows with multiple Model: tags), and dynamic routers (is_router: true like Copilot Fusion) w/ explicit PRISMA reason codes **[CHOSEN]**
  - Exclude Undisclosed, Multiple, and routers, but include SWE-bench rows where model_display names one primary model even when tags list secondary helper models (e.g. Claude 4 Sonnet + o3-mini)
  - Mint synthetic Tier-2 model entries for named multi-model routers (e.g. github/copilot-fusion) so TB 4.1 Rank #1 enters evals.jsonl
- **Chosen Option**: (Recommended) Strict single-model attribution: exclude Undisclosed, multi-model ensembles (>1 base model, incl. SWE-bench rows with multiple Model: tags), and dynamic routers (is_router: true like Copilot Fusion) w/ explicit PRISMA reason codes
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`

### P2.08-Q4: 1's frontier models are already in models ∪ modelstier2,
- **Recorded**: `2026-12-24T19:30:24Z` · **Reversibility**: `easy`
- **Question**: Good news: ~98% of TB 4.1's frontier models are already in models ∪ models_tier2, so strict match-only (zero auto-minting) gives high coverage cleanly. Both leaderboards also flag maintainer-checked vs. unverified community runs (SWE-bench: 139 checked / 184 unchecked; TB 2.0: 73 verified / 69 unverified; TB 2.1–4.1: all Harbor-audited). How should we filter and tag source_type?
- **Options Considered**:
  - (Recommended) Ingest both verified & unverified single-model runs (match-only against existing models, zero auto-minting): maintainer-run (mini-SWE-agent, Harbor TB 2.1–4.1) -> 'independent', maintainer-audited external (checked/verified=true) -> 'reproduced', unchecked/unverified -> 'self_reported' **[CHOSEN]**
  - Ingest both verified & unverified single-model runs using binary provenance: checked/verified=true & TB 2.1–4.1 -> 'independent', unchecked/unverified -> 'self_reported'
  - Ingest verified/checked runs ONLY (drop SWE-bench checked=false and TB 1.0/2.0 verified=false via PRISMA 'unverified_submission')
- **Chosen Option**: (Recommended) Ingest both verified & unverified single-model runs (match-only against existing models, zero auto-minting): maintainer-run (mini-SWE-agent, Harbor TB 2.1–4.1) -> 'independent', maintainer-audited external (checked/verified=true) -> 'reproduced', unchecked/unverified -> 'self_reported'
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.08; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`

## `P2.09` (3 decisions)

### P2.09-Q1: json (404) and migrated to 3 pre-joined zero-auth JSONs:
- **Recorded**: `2026-12-24T20:08:57Z` · **Reversibility**: `easy`
- **Question**: Live probing showed ARC Prize retired evaluations.json (404) and migrated to 3 pre-joined zero-auth JSONs: v1.json (ARC-AGI-1, 350 rows w/ costPerTask), v2.json (ARC-AGI-2, 350 rows w/ costPerTask), and v3.json (ARC-AGI-3 interactive games, 190 rows split into 105 Standard Harness vs. 84 Provider Adapter Harness showing +17pp to +37pp harness jumps, e.g. GPT-6 Astra 62.7% -> 99.9%). Which versions and harnesses should P2.09 ingest?
- **Options Considered**:
  - (Recommended) Ingest all 3 live JSONs (v1.json ARC-AGI-1, v2.json ARC-AGI-2, AND v3.json ARC-AGI-3), register bench/arc-agi-3 in benchmarks.yaml, update human_baseline (98 / 100), and preserve ARC-AGI-3 Standard vs Provider Adapter harnesses **[CHOSEN]**
  - Ingest ARC-AGI-1 (v1.json) and ARC-AGI-2 (v2.json) only, deferring ARC-AGI-3 to P2.13 (Frontier Suites)
  - Ingest all 3 (v1, v2, v3) but include ARC-AGI-3 Standard harness only (exclude Provider Adapter runs)
- **Chosen Option**: (Recommended) Ingest all 3 live JSONs (v1.json ARC-AGI-1, v2.json ARC-AGI-2, AND v3.json ARC-AGI-3), register bench/arc-agi-3 in benchmarks.yaml, update human_baseline (98 / 100), and preserve ARC-AGI-3 Standard vs Provider Adapter harnesses
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.09; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`

### P2.09-Q2: ARC-AGI-1 and ARC-AGI-2 publish exact costPerTask ($0.001–$200/task), whereas ARC-AGI-3
- **Recorded**: `2026-12-24T20:15:16Z` · **Reversibility**: `moderate`
- **Question**: ARC-AGI-1 and ARC-AGI-2 publish exact costPerTask ($0.001–$200/task), whereas ARC-AGI-3 Semi-Private publishes ONLY total suite cost (e.g. $7,697–$27,046 across all games, without a published n_games denominator in v3.json). Mixing suite cost into inference_cost_usd_per_task would corrupt cross-benchmark $/task queries by ~100x. How should we store ARC-AGI-3 cost?
- **Options Considered**:
  - (Recommended) Add nullable inference_cost_usd_total to EvalObservationSchema so v1/v2 store exact inference_cost_usd_per_task and v3 stores exact inference_cost_usd_total (zero unit mixing) **[CHOSEN]**
  - Keep EvalObservationSchema untouched and leave inference_cost_usd_per_task = null on v3 semi-private rows (dropping v3 total suite cost)
  - Divide v3 total suite cost by an estimated semi-private game count to populate inference_cost_usd_per_task
- **Chosen Option**: (Recommended) Add nullable inference_cost_usd_total to EvalObservationSchema so v1/v2 store exact inference_cost_usd_per_task and v3 stores exact inference_cost_usd_total (zero unit mixing)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.09; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`

### P2.09-Q3: Across v1/v2/v3 (890 rows), besides standard lab Base/CoT/Diffusion evaluations,
- **Recorded**: `2026-12-24T20:19:19Z` · **Reversibility**: `moderate`
- **Question**: Across v1/v2/v3 (890 rows), besides standard lab Base/CoT/Diffusion evaluations, there are 4 Human rows (recorded in benchmarks.yaml human_baseline), 11 bespoke Kaggle/non-LLM architectures (Fields Model, Tufa Labs, NVARC, HRM, TRM — excluded via strict match-only), 7 third-party Refinement scaffolds wrapping canonical models (poetiq Gemini 3 Pro, johan_land GPT-5.2, j_berman/e_pang Grok 4), and 13 display=false archived rows (incl. historic Dec-2024 o3-preview-low at $200/task and Opus 4.5 1K/32K). How should we handle Refinement scaffolds and display=false rows?
- **Options Considered**:
  - (Recommended) Strict match-only (exclude Human & bespoke Kaggle systems); INCLUDE 3rd-party Refinement scaffolds on canonical models (poetiq/johan_land/j_berman w/ exact harness_name) AND exclude display=false deprecated rows (hidden_leaderboard_row) **[CHOSEN]**
  - Same as above, EXCEPT also include display=false rows when they match canonical models (preserving historic Dec-2024 o3-preview-low at $200/task and Opus 4.5 1K/32K thinking points, tagged harness_version='archived-display-false')
  - Standard lab models only: exclude Human, bespoke Kaggle, 3rd-party Refinement scaffolds, AND display=false rows
- **Chosen Option**: (Recommended) Strict match-only (exclude Human & bespoke Kaggle systems); INCLUDE 3rd-party Refinement scaffolds on canonical models (poetiq/johan_land/j_berman w/ exact harness_name) AND exclude display=false deprecated rows (hidden_leaderboard_row)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.09; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`

## `P2.10` (3 decisions)

### P2.10-Q1: Live probing located 3 zero-auth machine-readable 2026 GUI sources:
- **Recorded**: `2026-12-24T20:38:22Z` · **Reversibility**: `easy`
- **Question**: Live probing located 3 zero-auth machine-readable 2026 GUI sources: (1) os-world.github.io XLSX files (144 OSWorld-Verified + 105 Self-Reported rows, updated Dec 22, 2026), (2) ServiceNow/browsergym-leaderboard HF Space (54 JSONs across WebArena, VisualWebArena, and WorkArena L1/L2/L3 w/ std_err 95% CIs — showing GPT-5 dropping 79.1% L1 -> 69.4% L2 -> 11.5% L3!), and (3) gui-agent.github.io ScreenSpot-Pro JSON (101 entries, Apache-2.0, Dec 4, 2026). WindowsAgentArena has no live leaderboard API (only static NeurIPS/arXiv:2409.08264 paper baselines). How should we structure P2.10?
- **Options Considered**:
  - (Recommended) Build zero-dep pure-TS xlsx.ts + 3 clean provider-scoped adapters (osworld for OSWorld-Verified/Self-Reported XLSX, browsergym for ServiceNow WebArena/VisualWebArena/WorkArena L1-L3 JSONs, screenspot-pro for ScreenSpot-Pro JSON) + curated WindowsAgentArena arXiv:2409.08264 baseline rows **[CHOSEN]**
  - Keep a single osworld.ts adapter pulling OSWorld XLSX + BrowserGym JSONs + ScreenSpot-Pro JSON together, skipping static WindowsAgentArena paper rows
  - Ingest OSWorld-Verified/Self-Reported XLSX + ServiceNow BrowserGym (WebArena & WorkArena L1-L3) only, deferring ScreenSpot-Pro and WindowsAgentArena
- **Chosen Option**: (Recommended) Build zero-dep pure-TS xlsx.ts + 3 clean provider-scoped adapters (osworld for OSWorld-Verified/Self-Reported XLSX, browsergym for ServiceNow WebArena/VisualWebArena/WorkArena L1-L3 JSONs, screenspot-pro for ScreenSpot-Pro JSON) + curated WindowsAgentArena arXiv:2409.08264 baseline rows
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.10; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld`, `browsergym`, `screenspot-pro}.ts`

### P2.10-Q2: BrowserGym (~85%) and OSWorld-Verified (~50%+, incl. CUA, UI-TARS-1.5-7B, Seed-1.8,
- **Recorded**: `2026-12-24T20:40:46Z` · **Reversibility**: `easy`
- **Question**: BrowserGym (~85%) and OSWorld-Verified (~50%+, incl. CUA, UI-TARS-1.5-7B, Seed-1.8, Claude 3.7-5/Fable 5, GPT-5, o3, Gemini 2.5/3.1, Kimi K2.5/2.6, Muse Spark 1.1) match existing canonical models cleanly, whereas ScreenSpot-Pro's 101 rows are ~10% canonical general/VL models (GPT-4o 0.8%, GPT-5 18.5%, Claude 17.1%, Qwen2.5-VL-72B 53.3%, Seed1.5-VL 60.9%, UI-TARS-1.5 61.6%) and ~90% specialized academic GUI grounding checkpoints (Holo2, Indeed-UI, MAI-UI, GUI-Owl, OS-Atlas, GroundCascade). How should we handle specialized GUI checkpoints?
- **Options Considered**:
  - (Recommended) Strict match-only against existing models ∪ models_tier2 (zero auto-minting; exclude multi-model cascades like AnyAgent Kimi+Qwen & GroundCascade via multi_model_ensemble), capturing all general/VL & already-registered CUA models (CUA, UI-TARS-1.5, Seed1.5-VL, Qwen2.5-VL-72B, GPT-4o/5/o3, Claude 3.5-5/Fable 5, Gemini, Kimi, Muse Spark) while noting specialized GUI ceilings in Stage 3-4 audit **[CHOSEN]**
  - Curate and register ~8-10 flagship specialized GUI-native models (UI-TARS-2, OpenCUA-72B, GUI-Owl-1.5-32B, Holo2-235B, Indeed-UI-32B, OS-Atlas-7B) into models-tier2.jsonl (modality_class='computer_use_agent') so specialized GUI SOTA sits directly beside general models in SQL queries
- **Chosen Option**: (Recommended) Strict match-only against existing models ∪ models_tier2 (zero auto-minting; exclude multi-model cascades like AnyAgent Kimi+Qwen & GroundCascade via multi_model_ensemble), capturing all general/VL & already-registered CUA models (CUA, UI-TARS-1.5, Seed1.5-VL, Qwen2.5-VL-72B, GPT-4o/5/o3, Claude 3.5-5/Fable 5, Gemini, Kimi, Muse Spark) while noting specialized GUI ceilings in Stage 3-4 audit
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.10; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld`, `browsergym`, `screenspot-pro}.ts`

### P2.10-Q3: OSWorld publishes both osworldverifiedresults.xlsx (144 audited runs w/ max
- **Recorded**: `2026-12-24T20:43:41Z` · **Reversibility**: `easy`
- **Question**: OSWorld publishes both osworld_verified_results.xlsx (144 audited runs w/ max steps 15-150, a11y, coding-action & multi-rollout flags) and self_reported_results.xlsx (105 rows mixing 2024 pre-Verified runs like GPT-4o 11.4% and late-2026 unverified Verified claims like NVIDIA NOCA Opus 5.5 90.8%). BrowserGym publishes WebArena, VisualWebArena, and WorkArena L1/L2/L3. How should we separate splits and self-reported OSWorld rows?
- **Options Considered**:
  - (Recommended) Ingest BOTH OSWorld-Verified (source_type='independent') AND OSWorld Self-Reported (source_type='self_reported'), strictly separating verified vs raw pre-Verified via benchmark_version ('verified' vs 'v1-raw') and encoding step budget/a11y/coding/rollout in harness_version; pin BrowserGym splits via benchmark_version ('webarena'/'visualwebarena' under bench/webarena; 'l1'/'l2'/'l3' under bench/workarena) **[CHOSEN]**
  - Ingest OSWorld-Verified ONLY (skip self_reported_results.xlsx completely) + BrowserGym WebArena/VisualWebArena/WorkArena L1-L3 + ScreenSpot-Pro + WindowsAgentArena paper baselines
  - Register separate benchmark_id entries for bench/osworld-raw, bench/visualwebarena, bench/workarena-l1, bench/workarena-l2, and bench/workarena-l3 instead of pinning via benchmark_version
- **Chosen Option**: (Recommended) Ingest BOTH OSWorld-Verified (source_type='independent') AND OSWorld Self-Reported (source_type='self_reported'), strictly separating verified vs raw pre-Verified via benchmark_version ('verified' vs 'v1-raw') and encoding step budget/a11y/coding/rollout in harness_version; pin BrowserGym splits via benchmark_version ('webarena'/'visualwebarena' under bench/webarena; 'l1'/'l2'/'l3' under bench/workarena)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.10; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld`, `browsergym`, `screenspot-pro}.ts`

## `P2.11` (3 decisions)

### P2.11-Q1: Live probes verified official zero-auth METR assets: benchmarkresults{10,11}.yaml (33
- **Recorded**: `2026-12-24T21:07:08Z` · **Reversibility**: `easy`
- **Question**: Live probes verified official zero-auth METR assets: benchmark_results_{1_0,1_1}.yaml (33 v1.0 + 26 v1.1 models through Claude Mythos Preview at 17.4h p50), eval-analysis-public runs.jsonl (containing 33 v1.0 + 20 v1.1 models' audited RE-Bench scores + USD generation costs, zero raw prompts), Measuring-Early-2025-AI-on-Exp-OSS-Devs/data_complete.csv (246 tasks), plus METR's Feb 2026 Late-2025 RCT update and Nov 2026 fixed-task uplift pilot. Meanwhile, cross-domain-horizon uses heuristic slope_method: guess extrapolations across external benchmarks. Which ingestion scope do you want for P2.11?
- **Options Considered**:
  - (Recommended) Ingest TH v1.0 & v1.1 (p50 + p80) + RE-Bench audited runs.jsonl (v1.0 & v1.1) + Early/Late-2025 & Nov-2026 METR RCTs; use cross-domain-horizon strictly for Stage 4 cross-verification **[CHOSEN]**
  - Also extend CompositeIndexPointSchema to ingest cross-domain-horizon synthetic domain horizons (slope_method: guess) into composites.jsonl
  - Minimal scope: ingest TH v1.0 & v1.1 YAMLs + Early/Late-2025 OSS Dev RCTs only (skip RE-Bench runs.jsonl aggregation)
- **Chosen Option**: (Recommended) Ingest TH v1.0 & v1.1 (p50 + p80) + RE-Bench audited runs.jsonl (v1.0 & v1.1) + Early/Late-2025 & Nov-2026 METR RCTs; use cross-domain-horizon strictly for Stage 4 cross-verification
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.11; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/metr.ts`, `data/observations/composites.jsonl`, `data/observations/evals.jsonl`, `data/observations/real-world-rcts.jsonl`

### P2.11-Q2: In METR's audited eval-analysis-public runs.jsonl (1,676 RE-Bench v1.0 runs
- **Recorded**: `2026-12-24T21:08:27Z` · **Reversibility**: `easy`
- **Question**: In METR's audited eval-analysis-public runs.jsonl (1,676 RE-Bench v1.0 runs across 7 tasks + 545 v1.1 runs across 5 Inspect tasks), every run records both score_cont (strictly in [0.0, 1.0]; human 8h baseline = 70.3 in v1.0 / 73.8 in v1.1) and score_binarized (% beating human threshold; human = 51.6% / 54.9%). How should we represent RE-Bench in evals.jsonl?
- **Options Considered**:
  - (Recommended) Record score_cont * 100 as canonical score (matching benchmarks.yaml metric_unit: score_0_100, strictly [0, 100], w/ 95% CI & mean USD cost/run), pinning benchmark_version to th1.0-7tasks vs th1.1-5tasks, and audit score_binarized pass rates in Stage 4 **[CHOSEN]**
  - Record score_binarized * 100 (% pass rate vs human threshold) as canonical score and change benchmarks.yaml metric_unit to pct
  - Ingest BOTH metrics under bench/re-bench using distinct benchmark_version suffixes (th1.0-7tasks-cont / th1.0-7tasks-bin)
- **Chosen Option**: (Recommended) Record score_cont * 100 as canonical score (matching benchmarks.yaml metric_unit: score_0_100, strictly [0, 100], w/ 95% CI & mean USD cost/run), pinning benchmark_version to th1.0-7tasks vs th1.1-5tasks, and audit score_binarized pass rates in Stage 4
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.11; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/metr.ts`, `data/observations/composites.jsonl`, `data/observations/evals.jsonl`, `data/observations/real-world-rcts.jsonl`

### P2.11-Q3: P2.11 will populate data/observations/real-world-rcts.jsonl for the first time (0
- **Recorded**: `2026-12-24T21:08:49Z` · **Reversibility**: `easy`
- **Question**: P2.11 will populate data/observations/real-world-rcts.jsonl for the first time (0 rows today). Locking one sign convention now prevents inverted signs across future clinical/legal/coding RCTs. Which sign convention and METR RCT row scope do you want?
- **Options Considered**:
  - (Recommended) Standardize positive '+' = productivity speedup / faster completion and negative '-' = slowdown across real-world-rcts.jsonl; log Early-2025 (-18.8%, perceived +20%), Late-2025 Returning (+18.0%) & New (+4.0%), plus Nov-2026 Fable 5 vs Opus 4.6 pilot (+80.0% / 1.8x) with exact raw time-ratio definitions in caveats **[CHOSEN]**
  - Use raw completion-time change sign ('+' = slower/longer, '-' = faster/shorter) to match METR regression.py directly across those 4 rows
  - Use positive '+' = speedup, but log ONLY the 3 AI-vs-No-AI OSS Developer RCT rows (Early-2025 + Late-2025 Returning & New) and cover the n=14 Nov-2026 model-vs-model pilot in Stage 4 audit prose only
- **Chosen Option**: (Recommended) Standardize positive '+' = productivity speedup / faster completion and negative '-' = slowdown across real-world-rcts.jsonl; log Early-2025 (-18.8%, perceived +20%), Late-2025 Returning (+18.0%) & New (+4.0%), plus Nov-2026 Fable 5 vs Opus 4.6 pilot (+80.0% / 1.8x) with exact raw time-ratio definitions in caveats
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.11; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/observations/real-world-rcts.jsonl`

## `P2.12` (3 decisions)

### P2.12-Q1: Live probing of evaleval/EEEdatastore uncovered two key facts: (1)
- **Recorded**: `2026-12-24T21:20:50Z` · **Reversibility**: `moderate`
- **Question**: Live probing of evaleval/EEE_datastore uncovered two key facts: (1) viewer_parquets/*/dataset.parquet are capped at 100 preview rows per benchmark, while (2) EvalEval Coalition's companion evaleval/card_backend (CC BY 4.0, updated 2026-12-24, pinned directly to EEE_datastore commit 6b0e274266b3) ships a single 14.4MB ZSTD-compressed aggregate Parquet (eval_results_view.parquet, 339,447 rows, zero raw prompts) readable natively via hyparquet + node:zlib zstdDecompressSync. Which transport should evaleval-eee.ts use?
- **Options Considered**:
  - (Recommended) Ingest official EvalEval Coalition CC-BY-4.0 warehouse snapshot (evaleval/card_backend/warehouse/latest/manifest.json + eval_results_view.parquet, 14.4MB, pinned to EEE_datastore SHA) via hyparquet + native node:zlib zstdDecompressSync — 1 fast download, 339K aggregate rows, zero raw prompts **[CHOSEN]**
  - Fetch evaleval/EEE_datastore flat/indexes/by_collection/*.jsonl + individual flat/objects/*.json files directly via HTTP (hundreds of requests, skipping *_samples.jsonl)
  - Ingest viewer_parquets/*/dataset.parquet directly despite the 100-row Hugging Face viewer preview cap per collection
- **Chosen Option**: (Recommended) Ingest official EvalEval Coalition CC-BY-4.0 warehouse snapshot (evaleval/card_backend/warehouse/latest/manifest.json + eval_results_view.parquet, 14.4MB, pinned to EEE_datastore SHA) via hyparquet + native node:zlib zstdDecompressSync — 1 fast download, 339K aggregate rows, zero raw prompts
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.12; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`

### P2.12-Q2: evalresultsview.parquet spans 176 source configs (339K rows), including both
- **Recorded**: `2026-12-24T21:21:23Z` · **Reversibility**: `easy`
- **Question**: eval_results_view.parquet spans 176 source configs (339K rows), including both independent multi-harness evaluations (lm-eval-harness, HELM, Inspect AI, HAL, TIGER-Lab, Vals.ai, OpenEval, tau-bench, RULER) and mirrors of sources we already ingest directly (Epoch, ARC, SWE-bench, Terminal-Bench, LMArena) or cover in P2.13/P3.14. Which collection allowlist should P2.12 ingest?
- **Options Considered**:
  - (Recommended) Curated independent multi-harness allowlist: lm-evaluation-harness (hf-open-llm-v2), Stanford HELM, Inspect AI (Arcadia/Kensho/UK AISI), Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Sierra tau-bench, NVIDIA RULER, Scale SEAL HLE & LiveBench — strictly excluding already-ingested mirrors (Epoch/ARC/SWE/TB/Arena/PWC) and Artificial Analysis (P3.14), match-only against existing 1,236 canonical models **[CHOSEN]**
  - Restrict P2.12 strictly to multi-harness frameworks (lm-evaluation-harness, HELM, Inspect AI, HAL, TIGER-Lab, Vals.ai, OpenEval, tau-bench, RULER) and leave HLE, LiveBench, SciCode, and Cybench completely for P2.13
  - Also include artificial-analysis-llms rows from EvalEval warehouse (adding AA's HLE, SciCode, GPQA, MMLU-Pro, and LiveCodeBench scores without requiring an AA API key)
- **Chosen Option**: (Recommended) Curated independent multi-harness allowlist: lm-evaluation-harness (hf-open-llm-v2), Stanford HELM, Inspect AI (Arcadia/Kensho/UK AISI), Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Sierra tau-bench, NVIDIA RULER, Scale SEAL HLE & LiveBench — strictly excluding already-ingested mirrors (Epoch/ARC/SWE/TB/Arena/PWC) and Artificial Analysis (P3.14), match-only against existing 1,236 canonical models
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.12; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`

### P2.12-Q3: Auditing exact metrics in evalresultsview.parquet surfaced two key split-hygiene
- **Recorded**: `2026-12-24T21:22:23Z` · **Reversibility**: `easy`
- **Question**: Auditing exact metrics in eval_results_view.parquet surfaced two key split-hygiene details: (1) IFEval is one of the richest 4-harness overlaps (lm-evaluation-harness, HELM, Inspect AI, OpenEval) but is not yet in benchmarks.yaml, and (2) hf-open-llm-v2::gpqa is GPQA Main (448Q), distinct from GPQA Diamond (198Q). How should we handle benchmarks.yaml for P2.12?
- **Options Considered**:
  - (Recommended) Add bench/ifeval to benchmarks.yaml (unlocking a 4-harness overlap across lm-eval-harness, HELM, Inspect AI & OpenEval); keep bench/gpqa-diamond strictly Diamond-only (excluding GPQA Main); encode tau-bench pass^1..pass^4 and MATH full vs level-5 via benchmark_version **[CHOSEN]**
  - Add BOTH bench/ifeval and bench/gpqa-main to benchmarks.yaml so hf-open-llm-v2's GPQA Main (448Q) is also preserved alongside GPQA Diamond (198Q)
  - Zero changes to benchmarks.yaml: map strictly to the existing 97 canonical benchmark IDs only (dropping IFEval and GPQA Main)
- **Chosen Option**: (Recommended) Add bench/ifeval to benchmarks.yaml (unlocking a 4-harness overlap across lm-eval-harness, HELM, Inspect AI & OpenEval); keep bench/gpqa-diamond strictly Diamond-only (excluding GPQA Main); encode tau-bench pass^1..pass^4 and MATH full vs level-5 via benchmark_version
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.12; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`

## `P2.13` (3 decisions)

### P2.13-Q1: 5 of the 10 P2.13 suites already have canonical
- **Recorded**: `2026-12-24T21:43:06Z` · **Reversibility**: `easy`
- **Question**: 5 of the 10 P2.13 suites already have canonical coverage (FrontierMath 427 rows to Dec 2026, LiveBench 177, SimpleBench 104 to Dec 2026, HLE 56, Cybench 27), while 5 are at 0 rows (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI — all verified live zero-auth). Which suite scope should P2.13's `frontier-suites` adapter ingest?
- **Options Considered**:
  - (Recommended) Ingest the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) + official LiveBench dated CSVs (up to 2026-06-25), avoiding duplication of FrontierMath/SimpleBench/HLE/Cybench already populated in P2.03 & P2.12 **[CHOSEN]**
  - Ingest ONLY the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) and leave LiveBench solely on P2.12 EEE
  - Ingest all 5 empty suites + LiveBench dated CSVs + also add official Cybench/SimpleBench HTML scrapes for cross-verification against Epoch/EEE
- **Chosen Option**: (Recommended) Ingest the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) + official LiveBench dated CSVs (up to 2026-06-25), avoiding duplication of FrontierMath/SimpleBench/HLE/Cybench already populated in P2.03 & P2.12
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.13; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`

### P2.13-Q2: How granular should the benchmarkversion splits be across the
- **Recorded**: `2026-12-24T21:44:24Z` · **Reversibility**: `easy`
- **Question**: How granular should the benchmark_version splits be across the 6 ingested suites?
- **Options Considered**:
  - (Recommended) Store headline + scientifically diagnostic splits cleanly pinned in benchmark_version: LiveCodeBench (v5, v6, and strictly post-cutoff v6-post-cutoff to measure contamination deltas), MLE-bench (all + low/medium/high), PaperBench (full + code-dev), KernelBench (L1/L2/L3 fast_1 over PyTorch eager & torch.compile + iterative G+E+P), FrontierRSI (overall + 4 domain splits pretrain/posttrain/inference/kernels with exact suite USD cost), and LiveBench (dated snapshots 2024-11-25, 2025-05-30, 2025-11-25, 2026-06-25 overall)
  - Headline scores only per suite (e.g. LiveCodeBench v5/v6 overall, MLE-bench All only, KernelBench L1-L3 eager only, FrontierRSI overall only, LiveBench 2026-06-25 overall only)
  - Store every single historical LiveBench monthly CSV (all 10 CSVs x 23 subtasks) and every individual FrontierRSI task score (18 x 27 tasks) as separate EvalObservation rows
- **Chosen Option**: (Recommended) Store headline + scientifically diagnostic splits cleanly pinned in benchmark_version: LiveCodeBench (v5, v6, and strictly post-cutoff v6-post-cutoff to measure contamination deltas), MLE-bench (all + low/medium/high), PaperBench (full + code-dev), KernelBench (L1/L2/L3 fast_1 over PyTorch eager & torch.compile + iterative G+E+P), FrontierRSI (overall + 4 domain splits pretrain/posttrain/inference/kernels with exact suite USD cost), and LiveBench (dated snapshots 2024-11-25, 202...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.13; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`

### P2.13-Q3: All 18 FrontierRSI models already match canonical IDs 100%,
- **Recorded**: `2026-12-24T21:44:51Z` · **Reversibility**: `easy`
- **Question**: All 18 FrontierRSI models already match canonical IDs 100%, and MLE-bench's README has 28 main rows (mix of OpenAI baselines, open-code PRs, and closed-code PRs with verified grading reports) plus 2 separate 'Test-set feedback' rows. How should we handle MLE-bench provenance/exclusions and LiveCodeBench post-cutoff minimum sample sizes?
- **Options Considered**:
  - (Recommended) Exclude MLE-bench non-standard 'Test-set feedback' rows, undisclosed models, and multi-model ensembles; include single-LLM rows with source_type='independent' for OpenAI original baselines (AIDE/OpenHands/MLAB) and 'self_reported' for external PR submissions (tagging harness_version with hours + open/closed code status); for LiveCodeBench v6-post-cutoff require >= 30 post-release problems so noisy tiny-tail models are omitted **[CHOSEN]**
  - Include ONLY open-source-code MLE-bench submissions (excluding closed-source Famou-Agent 2.0 / AIBuildAI / CAIR MARS+ even though OpenAI verified their grading reports)
  - Include ALL MLE-bench rows including the 2 'Test-set feedback' rows tagged under a separate benchmark_version='test-feedback'
- **Chosen Option**: (Recommended) Exclude MLE-bench non-standard 'Test-set feedback' rows, undisclosed models, and multi-model ensembles; include single-LLM rows with source_type='independent' for OpenAI original baselines (AIDE/OpenHands/MLAB) and 'self_reported' for external PR submissions (tagging harness_version with hours + open/closed code status); for LiveCodeBench v6-post-cutoff require >= 30 post-release problems so noisy tiny-tail models are omitted
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.13; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`

## `P2.14` (3 decisions)

### P2.14-Q1: We have 150 huggingface-hub aliases in aliases.yaml (plus 4
- **Recorded**: `2026-12-24T21:59:01Z` · **Reversibility**: `easy`
- **Question**: We have 150 huggingface-hub aliases in aliases.yaml (plus 4 classic Tier-1 HF repos like gpt2-xl, bert-large, pythia-12b, mixtral-8x7b), and live HF API verification returns exact SPDX license tags (whereas 127 Tier-2 rows currently have placeholder 'Open-Weights'). How broad should hf-cards.ts be?
- **Options Considered**:
  - (Recommended) Curated ~30 flagship open-weight models across all eras/families (all Tier-1 open models + frontier Tier-2 open families: Qwen, DeepSeek, Llama, Gemma, Mistral/Mixtral, OLMo, GPT-OSS, GLM, Kimi, Nemotron, Phi-4, MiniMax) — mirroring full README.md into content/sources/open-cards/ ONLY when live HF SPDX passes PERMISSIVE_SNAPSHOT_LICENSES, recording structured_digest_only for restricted open-weights, and upgrading generic 'Open-Weights' licenses in models_tier2.jsonl to verified SPDX
  - Mirror ALL ~150+ HF-aliased models in aliases.yaml (adds ~100+ full Markdown model cards into Git under content/sources/open-cards/)
  - Mirror ONLY the 9 Tier-1 open-weight models in models.yaml (bert-large, gpt-2-xl, pythia-12b, mixtral-8x7b, olmo-7b, deepseek-v3, deepseek-r1 permissive snapshots + llama-3.1-405b & qwen-2.5-72b structured_digest_only)
- **Chosen Option**: (Recommended) Curated ~30 flagship open-weight models across all eras/families (all Tier-1 open models + frontier Tier-2 open families: Qwen, DeepSeek, Llama, Gemma, Mistral/Mixtral, OLMo, GPT-OSS, GLM, Kimi, Nemotron, Phi-4, MiniMax) — mirroring full README.md into content/sources/open-cards/ ONLY when live HF SPDX passes PERMISSIVE_SNAPSHOT_LICENSES, recording structured_digest_only for restricted open-weights, and upgrading generic 'Open-Weights' licenses in models_tier2.jsonl to verified ...
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.14; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `README.md`

### P2.14-Q2: Live probing confirmed Semantic Scholar returns HTTP 429 without
- **Recorded**: `2026-12-24T21:59:27Z` · **Reversibility**: `moderate`
- **Question**: Live probing confirmed Semantic Scholar returns HTTP 429 without an API key, whereas arXiv Atom API and OpenAlex CC0 both return HTTP 200 zero-auth with exact cited_by_count and yearly counts_by_year velocity (e.g., Vaswani et al. Transformer = 137,305 citations). How should arxiv.ts handle citation velocity and Tier-1 paper linkage?
- **Options Considered**:
  - (Recommended) Harvest canonical arXiv metadata via arXiv Atom API + citation counts & yearly velocity via OpenAlex CC0 (zero-auth, 200 OK; optional Semantic Scholar enrichment only when SEMANTIC_SCHOLAR_API_KEY is set), add nullable citation_count & citation_velocity_per_yr fields to PrimarySourceSchema, and wire primary_source_ids on all 22 Tier-1 models in models.yaml (plus foundational scaling/benchmark papers) **[CHOSEN]**
  - Use arXiv Atom API + OpenAlex CC0 for citation counts, keep PrimarySourceSchema unchanged (log citation velocity only in a Markdown audit note / walkthrough rather than structured columns), and wire primary_source_ids on models.yaml
  - Require SEMANTIC_SCHOLAR_API_KEY in .env and skip citation velocity whenever Semantic Scholar returns 429
- **Chosen Option**: (Recommended) Harvest canonical arXiv metadata via arXiv Atom API + citation counts & yearly velocity via OpenAlex CC0 (zero-auth, 200 OK; optional Semantic Scholar enrichment only when SEMANTIC_SCHOLAR_API_KEY is set), add nullable citation_count & citation_velocity_per_yr fields to PrimarySourceSchema, and wire primary_source_ids on all 22 Tier-1 models in models.yaml (plus foundational scaling/benchmark papers)
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.14; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/hf-cards.ts`, `packages/pipeline/src/adapters/arxiv.ts`, `data/observations/sources.jsonl`, `content/sources/open-cards/`

### P2.14-Q3: ly should we enforce snapshot staging and SHA-256 integrity
- **Recorded**: `2026-12-24T21:59:50Z` · **Reversibility**: `easy`
- **Question**: How strictly should we enforce snapshot staging and SHA-256 integrity for mirrored open-weight model cards in content/sources/open-cards/?
- **Options Considered**:
  - (Recommended) Stage permissive Markdown snapshots cleanly inside staging/<runId>/files/ so dry-runs never touch content/, copy them atomically into content/sources/open-cards/ during merge --apply, and add a Pass 4 invariant in validator.ts checking that every full_markdown_snapshot source has an existing local_path matching content_sha256 **[CHOSEN]**
  - Write permissive Markdown snapshots directly to content/sources/open-cards/ during sync (skipping when dryRun=true) and add the Pass 4 local_path + SHA-256 check in validator.ts
  - Keep staging.ts and validator.ts unchanged; rely solely on Zod's PrimarySourceSchema PERMISSIVE_SNAPSHOT_LICENSES check
- **Chosen Option**: (Recommended) Stage permissive Markdown snapshots cleanly inside staging/<runId>/files/ so dry-runs never touch content/, copy them atomically into content/sources/open-cards/ during merge --apply, and add a Pass 4 invariant in validator.ts checking that every full_markdown_snapshot source has an existing local_path matching content_sha256
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.14; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/pipeline/src/adapters/hf-cards.ts`, `packages/pipeline/src/adapters/arxiv.ts`, `data/observations/sources.jsonl`, `content/sources/open-cards/`

## `P2.15` (3 decisions)

### P2.15-Q1: we compute and verify the quantitative statistics for P2.15
- **Recorded**: `2026-12-24T23:22:45Z` · **Reversibility**: `easy`
- **Question**: How should we compute and verify the quantitative statistics for P2.15?
- **Options Considered**:
  - (Recommended) Add a deterministic TS analyzer (packages/cli/src/ring1a-analysis.ts + `bun run analyze:ring1a` + math unit tests) so every slope, Chow structural-break F-test, 4-factor regression, proliferation lag, and bio-efficiency ratio in the dossier is 100% reproducible from SQLite **[CHOSEN]**
  - Keep the analytical computation inside an ephemeral scratch script (.gemini/.../scratch/) and commit only the curated Markdown dossier and milestones.jsonl (deferring formal analysis code entirely to Phase 7 Python/uv)
  - Add a lightweight standalone script under scripts/ without wiring it into packages/cli or bun test
- **Chosen Option**: (Recommended) Add a deterministic TS analyzer (packages/cli/src/ring1a-analysis.ts + `bun run analyze:ring1a` + math unit tests) so every slope, Chow structural-break F-test, 4-factor regression, proliferation lag, and bio-efficiency ratio in the dossier is 100% reproducible from SQLite
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.15; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `packages/cli/src/ring1a-analysis.ts`

### P2.15-Q2: P2.15 operationalize Lag 2 (Consumer Hardware) and the Biological
- **Recorded**: `2026-12-24T23:23:36Z` · **Reversibility**: `easy`
- **Question**: How should P2.15 operationalize Lag 2 (Consumer Hardware) and the Biological ~20W Energy Baseline?
- **Options Considered**:
  - (Recommended) Measure Lag 2 across two explicit total-parameter 4-bit envelopes (Consumer 24-32GB GPU <=36B total params AND Prosumer 128GB unified-memory <=125B total params, excluding >=400B MoEs), without fabricating Tier-2 consumer_hw_runnable_date; derive Biological ratios from exact training tokens/MW in compute.jsonl plus transparent first-principles Joules/task bounds (low/mid/high) from measured evals inference_tokens_per_task vs. 20W human METR task time **[CHOSEN]**
  - Use only a single strict Consumer 24GB GPU envelope (<=36B total params) for Lag 2, and restrict the Biological Baseline strictly to training tokens + training MW (omitting derived inference Joules/task until empirical power-meter benchmarks are ingested)
  - Backfill estimated consumer_hw_runnable_date onto all <=36B open-weight rows in data/registries/models-tier2.jsonl AND estimated energy_joules_per_task_est onto compute.jsonl so the SQL tables store the derived values directly
- **Chosen Option**: (Recommended) Measure Lag 2 across two explicit total-parameter 4-bit envelopes (Consumer 24-32GB GPU <=36B total params AND Prosumer 128GB unified-memory <=125B total params, excluding >=400B MoEs), without fabricating Tier-2 consumer_hw_runnable_date; derive Biological ratios from exact training tokens/MW in compute.jsonl plus transparent first-principles Joules/task bounds (low/mid/high) from measured evals inference_tokens_per_task vs. 20W human METR task time
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.15; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/registries/models-tier2.jsonl`

### P2.15-Q3: P2.15 handle Stage 5 hypothesis refinements across SPEC.md and
- **Recorded**: `2026-12-24T23:23:54Z` · **Reversibility**: `easy`
- **Question**: How should P2.15 handle Stage 5 hypothesis refinements across SPEC.md and canonical registries?
- **Options Considered**:
  - (Recommended) Keep the 5 canonical era_ids intact in eras.yaml (noting Epoch 4A RLVR vs. 4B Agentic/Computer Use in SPEC.md & the dossier), refine contradicted priors in SPEC.md (v1.3.1-spec) & data/synthesis/mechanisms.yaml (updating the 2-6mo lag prior to the audited 4.3-8.0mo U-curve), populate ~25-30 primary-source-cited rows in milestones.jsonl, and append 2-3 non-duplicative capstone Ring 1A findings to data/synthesis/findings.jsonl **[CHOSEN]**
  - Split epoch-4-rlvr-agents-computer-use in eras.yaml into two separate canonical eras (epoch-4a-rlvr and epoch-4b-agents-computer-use) and migrate affected models in models.yaml / models-tier2.jsonl, in addition to SPEC.md / mechanisms.yaml / milestones.jsonl / findings.jsonl
  - Keep SPEC.md, eras.yaml, and mechanisms.yaml frozen in P2.15 — log all empirical surprises solely inside content/eras/epoch-0-to-4-validation.md, milestones.jsonl, and findings.jsonl
- **Chosen Option**: (Recommended) Keep the 5 canonical era_ids intact in eras.yaml (noting Epoch 4A RLVR vs. 4B Agentic/Computer Use in SPEC.md & the dossier), refine contradicted priors in SPEC.md (v1.3.1-spec) & data/synthesis/mechanisms.yaml (updating the 2-6mo lag prior to the audited 4.3-8.0mo U-curve), populate ~25-30 primary-source-cited rows in milestones.jsonl, and append 2-3 non-duplicative capstone Ring 1A findings to data/synthesis/findings.jsonl
- **Rationale**: Retrospectively reconstructed from interactive /grill-me interview for P2.15; aligned with AGENTS.md and SPEC.md.
- **Affected Files**: `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `content/eras/epoch-0-to-4-validation.md`, `SPEC.md`

