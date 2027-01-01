# Implementation Plan — `P2.05` (Ingest Models.dev Open Catalog & Cross-Verify Specs vs. OpenRouter)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_05`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_05.md`

## Goal Description
Fetch `https://models.dev/catalog.json`, cross-check context lengths, reasoning/tool flags, and list prices against OpenRouter, and inspect any provider pricing discrepancies.

## Locked Decisions From `grill.md`
- **Q1 (models.dev/catalog.json spans 330 providers (mostly proxy resellers/aggregators). Which provider)**: (Recommended) Ingest the 14 first-party creator APIs (`openai`, `anthropic`, `google`, `deepseek`, `xai`, `mistral`, `cohere`, `alibaba`, `moonshotai`, `zai`/`zhipuai`, `minimax`, `nvidia`, `perplexity`) PLUS 5 major open-weight inference clouds (`togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`), skipping ~310 proxy resellers (tagged cleanly via `provider_host: models-dev:<provider>`)
- **Q2 (models-dev handle unmatched provider SKUs (e.g., dated custom-tool snapshots))**: (Recommended) Reconcile strictly against existing canonical `models ∪ models_tier2` (1,236 models) — emitting `pricing-perf.jsonl` + `models-dev` aliases for matched models, backfilling `context_window_tokens` strictly when currently `null` on matched `models_tier2` rows, and logging unmatched provider SKUs under PRISMA `unmapped_provider_sku`

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P2.05` Implementation Plan — Ingest Models.dev Open Catalog & Cross-Verify Specs vs. OpenRouter

## Goal Description

Build the `models-dev` ingestion adapter targeting the zero-auth open catalog `https://models.dev/catalog.json` (`330` providers, `736` canonical models, CC/Open-Source CI-validated TOML registry) to populate multi-host direct & inference-cloud pricing and cross-verify specs against `P2.04` OpenRouter:

1. **Multi-Host Direct & Inference-Cloud Pricing** ([pricing-perf.jsonl](data/observations/pricing-perf.jsonl)):
   - Ingests the **`14` first-party creator APIs** (`openai`, `anthropic`, `google`, `deepseek`, `xai`, `mistral`, `cohere`, `alibaba`, `moonshotai`, `zai`, `zhipuai`, `minimax`, `nvidia`, `perplexity`) **PLUS `5` major open-weight inference clouds** (`togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`), skipping ~`311` proxy resellers/aggregators cleanly.
   - Emits point-in-time `PricingPerformancePoint` rows tagged cleanly with `provider_host: 'models-dev:<provider>'` (`price_input_per_m_usd`, `price_output_per_m_usd`, `price_cached_input_per_m_usd` from `cost.cache_read`, and 3:1 `blended_3to1_usd`), enabling direct head-to-head comparison of **First-Party Lab List Price vs. OpenRouter vs. Third-Party Inference Clouds**.
2. **Matched-Model Reconciliation & Null Context Backfill** ([aliases.yaml](data/registries/aliases.yaml) & [models-tier2.jsonl](data/registries/models-tier2.jsonl)):
   - Reconciles entries strictly against existing canonical `models ∪ models_tier2` (`1,236` models) using `canonical_model_id` (100% populated across all 5 inference clouds and ~68% across first-party providers!), `aliases.yaml` (`models-dev` + `openrouter`), and same-org normalized leaf matching.
   - Emits `models-dev` `EntityAlias` records (`external_id: "<provider>:<modelKey>"` or `canonical_model_id`) for matched models, logs unmatched provider SKUs cleanly under PRISMA `unmapped_provider_sku`, and backfills `context_window_tokens` **strictly when currently `null`** on matched `models_tier2` rows.
3. **Cross-Verification Audit vs. OpenRouter (Stages 3–4)**:
   - Programmatically compares `models.dev` first-party list prices, context lengths, reasoning flags, and open-weight flags against `P2.04` OpenRouter + Epoch canonical data, surfacing exact `>5%` price spreads (direct lab vs. OpenRouter vs. third-party hosts) and context-length discrepancies (`400K` vs. `128K`, decimal `1M` vs. binary `1MiB`)!
4. **Primary Source Provenance** ([sources.jsonl](data/observations/sources.jsonl)): Pin `https://models.dev/catalog.json` snapshot with SHA-256 hash in `.cache/raw/models-dev/<YYYY-MM-DD>/`.

### Ingestion Dataflow

```mermaid
flowchart LR
    API["GET models.dev/catalog.json\n(330 providers, 736 canonical models)"] --> HC["HttpCacheClient\n.cache/raw/models-dev/YYYY-MM-DD/"]
    HC --> SEL["Curated 19-Provider Filter\n14 First-Party Creator APIs +\n5 Open-Weight Inference Clouds"]
    SEL --> REC["Canonical Model Reconciler\ncanonical_model_id -> aliases.yaml ->\nSame-Org Leaf Match (Existing 1,236 Only)"]
    REC --> PRC["Pricing Point Emitter\nprovider_host: models-dev:<provider>\n$/M tokens + cache_read + 3:1 blended"]
    REC --> BKF["Null-Only context_window_tokens\nBackfill + models-dev Aliases"]
    PRC & BKF --> STG["staging/<run-id>/\nsources | models_tier2 | aliases\npricing_perf"]
    STG -- "Stage 3 Cross-Check vs OpenRouter\n+ bun run merge --apply" --> DATA["Canonical data/ + 4-Pass Validate"]
```

---

## User Review Required

> [!IMPORTANT]
> **Key Design Choices Locked During `/grill-me`**:
> 1. **19 Curated Providers (`14` First-Party + `5` Inference Clouds)**: Focuses strictly on authoritative direct creator APIs and major independent inference hosts (`togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`), filtering out ~`311` minor proxy resellers.
> 2. **Strict Existing-Model Scope**: Matches strictly against canonical `models ∪ models_tier2` (`1,236` models) with zero auto-minting of provider-specific SKU wrappers; backfills `context_window_tokens` strictly when currently `null` on `models_tier2`.
> 3. **Cross-Verification Deliverable**: Stage 3/4 inspection runs a live SQL/script audit comparing `models.dev` direct prices & context windows against `P2.04` OpenRouter rows (flagging `>5%` spreads, decimal vs. binary context conventions, and reasoning-flag mismatches).

---

## Proposed Changes

### Component 1: `models-dev` Adapter, PRISMA Reason & Registration

#### [MODIFY] [packages/pipeline/src/prisma.ts](packages/pipeline/src/prisma.ts)
- Add `'unmapped_provider_sku'` and `'missing_pricing'` to `PRISMA_EXCLUSION_REASONS`.

#### [NEW] [packages/pipeline/src/adapters/models-dev.ts](packages/pipeline/src/adapters/models-dev.ts)
- Exports `MODELS_DEV_CATALOG_URL`, `MODELS_DEV_TRACKED_PROVIDERS` (`14` first-party + `5` inference clouds), `reconcileModelsDevEntry`, `createModelsDevAdapter`, and `modelsDevAdapter: SyncAdapter` (`id: 'models-dev'`, `providerId: 'models-dev'`, `ring: '1A'`, `paperId: 'paper_1'`).
- **Provider Allowlist (`19` providers)**:
  - First-party creator APIs (`14`): `openai`, `anthropic`, `google`, `deepseek`, `xai`, `mistral`, `cohere`, `alibaba`, `moonshotai`, `zai`, `zhipuai`, `minimax`, `nvidia`, `perplexity`
  - Open-weight inference clouds (`5`): `togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`
- **Canonical Reconciliation**:
  - Uses `entry.canonical_model_id` (e.g. `deepseek/deepseek-v4.1-flash-1017`, `zhipuai/glm-5.3`, `alibaba/qwen3.8-27b`, `thinkingmachines/inkling-2-small`) normalized through our prefix-to-org table (`zhipuai`→`zhipu-ai`, `alibaba`→`alibaba-qwen`, `xai`→`xai`, `mistral`→`mistral-ai`, etc.) + `aliases.yaml` (`models-dev` & `openrouter` & `huggingface-hub`) + exact `<org>/<leaf>` and unambiguous same-org compact/stripped leaf match against existing `models ∪ models_tier2`.
  - Records unmatched entries under PRISMA `unmapped_provider_sku` without minting noisy SKU rows into `models_tier2`.
- **Pricing Point Extraction**:
  - `models.dev` `cost.{input, output, cache_read}` are ALREADY in **USD per 1M tokens** (verify non-negative finite numbers; entries lacking both `input` and `output` are logged under PRISMA `missing_pricing`).
  - Computes 3:1 blended `$/M tokens` via `computeBlended3To1Usd(input, output)` shared from `openrouter.ts`.
  - Emits `point_id: sanitizeSlug('price-md-' + providerKey + '-' + canonicalModelId.replace('/', '-') + '-' + capturedDate, 118)` with `provider_host: 'models-dev:' + providerKey` (deduplicating when multiple provider SKUs like `gpt-5.5` and `gpt-5.5-2026-04-23` map to the same canonical model on the same provider, preferring exact un-dated base SKU first!).
- **Alias & Context Backfill**:
  - Emits `models-dev` alias (`external_id: canonical_model_id || `${providerKey}:${modelKey}``) if not already registered.
  - Backfills `context_window_tokens` on matched `models_tier2` rows **strictly when currently `null`** and `limit.context > 0`.

#### [MODIFY] [packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)
- Register `modelsDevAdapter` in `ADAPTER_REGISTRY` and export `adapters/models-dev.ts`.

---

### Component 2: Unit Tests, Live Cross-Verification & Stage 3–6 Execution

#### [NEW] [packages/pipeline/test/models-dev.test.ts](packages/pipeline/test/models-dev.test.ts)
- Deterministic unit + local `Bun.serve` fixture tests covering:
  - Filtering to the 19 curated providers (ignoring uncurated proxy resellers like `cheapllm`).
  - Reconciling first-party SKUs and third-party inference-cloud `canonical_model_id`s (`accounts/fireworks/models/deepseek-v4p1-flash` → `deepseek/deepseek-v4.1-flash`), skipping unmapped SKUs cleanly under PRISMA `unmapped_provider_sku`.
  - Multi-host pricing emission (`models-dev:openai`, `models-dev:fireworks-ai`), 3:1 blended calculation, cached-input price preservation, null-only `context_window_tokens` backfill, and clean `mergeStagedRun`.

#### Live Execution & Cross-Verification (Stages 2–6)
1. Run `bun run sync models-dev --run-id 20261224_models-dev` into `.cache/raw/models-dev/` and `staging/20261224_models-dev/`.
2. **Stage 3 & 4 Cross-Verification Audit**: Run live cross-check script comparing `models.dev` (`14` first-party + `5` inference clouds) vs. `openrouter` (`P2.04`) on:
   - Price spreads (`>5%`) between direct lab pricing, OpenRouter, and inference clouds (`fireworks-ai`, `togetherai`, `deepinfra`, `cerebras`, `groq`) — identifying exact cases where third-party open-weight hosts undercut first-party APIs or where OpenRouter includes/excludes tier markups.
   - Context-window discrepancies (genuine `400K` vs `128K` mismatches vs. harmless decimal `1,000,000` vs. binary `1,048,576` reporting conventions).
   - Reasoning / open-weight metadata parity.
3. **Stage 6 Merge, CI & Roadmap**: Apply `bun run merge 20261224_models-dev --apply`, verify `--offline --dry-run` idempotency (`0` added/updated/conflicts), run full `bun run ci` (`0` errors), and check off `P2.05` in [ROADMAP.md](ROADMAP.md).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — full typecheck, Biome lint, all unit & integration tests, 4-pass validation across all 45 tables, SQLite FTS5 build, and Parquet round-trip export.
2. `bun run sync models-dev --offline --dry-run` — confirms 100% offline idempotency (`0` added/updated/conflicts).

### Manual Verification
- Live SQL queries via `bun run query` against `dist/ai-research.sqlite`:
  - `pricing_perf` row counts grouped by `provider_host`.
  - Head-to-head SQL spread table comparing `models-dev:<first-party>` vs. `openrouter` vs. `models-dev:fireworks-ai`/`deepinfra`/`togetherai` blended `$/M` on the same canonical models!
- Verify `git status -s` has zero `.cache/` or `staging/` files and no `git commit`/`git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
