# Implementation Plan — `P2.04` (Ingest OpenRouter Public Models & Live Pricing API)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_04`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_04.md`

## Goal Description
Parse `/api/v1/models`, handle `"-1"` dynamic router sentinels (`is_dynamic_sentinel`), compute 3:1 blended `$/M tokens`, and reconcile slugs with Epoch AI models.

## Locked Decisions From `grill.md`
- **Q1 (openrouter handle :batch/:tee/:free hosting variants, ~-prefixed rolling aliases, and)**: (Recommended) Exclude `:batch`, `:tee`, `:free` hosting variants, rolling `~` aliases, and `-1` meta-routers from `models_tier2`/`pricing-perf.jsonl` (logging exact PRISMA exclusion counts under `variant_or_rolling_alias` and `dynamic_pricing_sentinel`), while still guarding `-1` → `is_dynamic_sentinel: true, price_*: null` in the parser & unit tests for any real model returning negative sentinel pricing
- **Q2 (openrouter handle unmatched standard API models (~165–195 models) and)**: (Recommended) Auto-register unmatched standard OpenRouter base models into `models_tier2` + `aliases.yaml`, AND backfill `context_window_tokens` (strictly when currently `null`) on matched Epoch `models_tier2` rows + emit `huggingface-hub` aliases whenever `hugging_face_id` is present
- **Q3 (openrouter reconcile OpenRouter provider/model slugs against existing Epoch AI)**: (Recommended) Explicit deterministic OpenRouter prefix → canonical org table (`google`→`google-deepmind`, `qwen`→`alibaba-qwen`, `z-ai`→`zhipu-ai`, `mistralai`→`mistral-ai`, `x-ai`→`xai`, `meta`/`meta-llama`→`meta-ai`, `moonshotai`→`moonshot-ai`, etc.) + 3-step same-org reconciliation (`aliases.yaml` → exact `<org>/<leaf>` → unambiguous normalized leaf match strictly within the same canonical org) + curated Tier-1 OpenRouter aliases

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P2.04` Implementation Plan — Ingest OpenRouter Public Models & Live Pricing API

## Goal Description

Build the `openrouter` ingestion adapter targeting the zero-auth OpenRouter Public Models API (`https://openrouter.ai/api/v1/models`, `489` raw models → ~`329` standard synchronous base models), populating:

1. **Live Point-in-Time API Pricing** ([pricing-perf.jsonl](data/observations/pricing-perf.jsonl)): Native provider list prices converted from USD/token to **USD per 1M tokens** (`price_input_per_m_usd`, `price_output_per_m_usd`, `price_cached_input_per_m_usd` from `input_cache_read`), plus standardized **3:1 blended `$/M tokens`** (`(3 * input + 1 * output) / 4`), pinned to today's snapshot date (`provider_host: 'openrouter'`).
2. **Same-Org Epoch Reconciliation & Tier-2 Backfill** ([models-tier2.jsonl](data/registries/models-tier2.jsonl) & [aliases.yaml](data/registries/aliases.yaml)):
   - Reconcile OpenRouter slugs against existing `models.yaml` + `models-tier2.jsonl` via deterministic provider-prefix mapping + 3-step same-org resolution (`aliases.yaml` → exact `<org>/<leaf>` → unambiguous normalized leaf strictly within the same canonical org).
   - Backfill **`context_window_tokens`** (strictly when currently `null`) via `upsert` on matched Epoch `models_tier2` rows (giving ~140+ Epoch models their verified context length).
   - Auto-register genuinely new live API models into `models-tier2.jsonl` + `openrouter` aliases, and emit `huggingface-hub` aliases for all non-null `hugging_face_id` values (`147` models — directly accelerating `P2.14`!).
3. **Strict Sentinel & Variant Filtering (`PRISMA-AI` Logged)**:
   - Exclude `:batch` (`94`), `:tee` (`21`), `:free` (`14`), and rolling `~`-prefixed floating aliases (~`25`) under `variant_or_rolling_alias`, and exclude `-1` dynamic meta-routers (`9`: `openrouter/auto`, `openrouter/fusion`, `nvidia/switchyard`, etc.) under `dynamic_pricing_sentinel` — while building a mechanical `-1` sentinel parser guard (`is_dynamic_sentinel: true`, `price_*: null`) verified by unit tests.
4. **Primary Source Provenance** ([sources.jsonl](data/observations/sources.jsonl)): Pin the live `/api/v1/models` JSON snapshot with SHA-256 hash from `.cache/raw/openrouter/<YYYY-MM-DD>/`.

### Ingestion Dataflow

```mermaid
flowchart LR
    API["GET openrouter.ai/api/v1/models\n(489 raw JSON records, zero auth)"] --> HC["HttpCacheClient\n.cache/raw/openrouter/YYYY-MM-DD/"]
    HC --> FILT["PRISMA Filter\nDrop :batch/:tee/:free/~ rolling\nDrop -1 meta-routers (guard tested)"]
    FILT --> REC["Same-Org Slug Reconciler\nPrefix Map -> aliases.yaml ->\nExact & Normalized Leaf (Same Org Only)"]
    REC --> ENR["Backfill null context_window_tokens\nAuto-Mint New API Models\nEmit openrouter + huggingface-hub Aliases"]
    REC --> PRC["Pricing Calculator\n$/tok * 1e6 -> $/M tokens\n3:1 Blended + input_cache_read"]
    ENR & PRC --> STG["staging/<run-id>/\nsources | models_tier2 | aliases\npricing_perf"]
    STG -- "Stage 3 Live Inspection\n+ bun run merge --apply" --> DATA["Canonical data/ + 4-Pass Validate"]
```

---

## User Review Required

> [!IMPORTANT]
> **Key Design Choices Locked During `/grill-me`**:
> 1. **Clean Pricing Signal**: `:batch`, `:tee`, `:free`, rolling `~` aliases, and `-1` meta-routers are excluded from `models_tier2` / `pricing-perf.jsonl` with exact PRISMA exclusion counts (`variant_or_rolling_alias`, `dynamic_pricing_sentinel`), while the pricing parser mechanically maps any negative sentinel to `{ is_dynamic_sentinel: true, price_input_per_m_usd: null, price_output_per_m_usd: null, blended_3to1_usd: null }` (unit-tested).
> 2. **Non-Destructive Context Backfill**: Matched existing `models_tier2` rows receive `context_window_tokens` **strictly when currently `null`** (never overwriting non-null values or richer `P2.02` fields like `params_total_b`, `params_active_b`, or `summary`).
> 3. **Same-Org Reconciliation Guard**: Normalized leaf-slug matching operates strictly within the same canonical `org_id` (zero cross-org false positives).

> [!NOTE]
> **Modality Mapping**: OpenRouter's `architecture.input_modalities` includes `"file"`, which maps cleanly to `'text'` under our `ModalitySchema`.

---

## Proposed Changes

### Component 1: Curated Registry Updates (`orgs.yaml`, `aliases.yaml`, `prisma.ts`)

#### [MODIFY] [data/registries/orgs.yaml](data/registries/orgs.yaml)
- Add 4 recurring OpenRouter labs (`perplexity`, `upstage`, `sakana-ai`, `stepfun`).

#### [MODIFY] [data/registries/aliases.yaml](data/registries/aliases.yaml)
- Add verified Tier-1 OpenRouter aliases caught during live probe:
  - `qwen/qwen-2.5-72b-instruct` → `alibaba-qwen/qwen-2.5-72b`
  - `deepseek/deepseek-chat` → `deepseek/deepseek-v3`
  - `openai/gpt-6.1-terra` → `openai/gpt-6.1-skydive`
  - `openai/gpt-4o` → `openai/gpt-4o-2024-05` (distinct from already-seeded `openai/gpt-4o-2024-05-13`)

#### [MODIFY] [packages/pipeline/src/prisma.ts](packages/pipeline/src/prisma.ts)
- Add `'variant_or_rolling_alias'` to `PRISMA_EXCLUSION_REASONS`.

---

### Component 2: `openrouter` Adapter & Registration

#### [NEW] [packages/pipeline/src/adapters/openrouter.ts](packages/pipeline/src/adapters/openrouter.ts)
- Exports `parseOpenRouterPricing`, `computeBlended3To1Usd`, `mapOpenRouterPrefixToOrg`, `createOpenRouterAdapter`, and `openRouterAdapter: SyncAdapter` (`id: 'openrouter'`, `providerId: 'openrouter'`, `ring: '1A'`, `paperId: 'paper_1'`).
- **Deterministic Prefix Map (`OPENROUTER_PREFIX_TO_ORG`)**:
  - `openai` → `openai`, `anthropic` → `anthropic`, `google` → `google-deepmind`, `qwen` → `alibaba-qwen`, `z-ai` → `zhipu-ai`, `mistralai` → `mistral-ai`, `deepseek` → `deepseek`, `meta` / `meta-llama` → `meta-ai`, `x-ai` → `xai`, `moonshotai` → `moonshot-ai`, `amazon` → `amazon`, `cohere` → `cohere`, `nvidia` → `nvidia`, `microsoft` → `microsoft`, `tencent` → `tencent`, `minimax` → `minimax`, `xiaomi` → `xiaomi`, `thinkingmachines` → `thinking-machines`, `bytedance` / `bytedance-seed` → `bytedance`, `baidu` → `baidu`, `ibm-granite` → `ibm`, `allenai` → `allenai`, `perplexity` → `perplexity`, `upstage` → `upstage`, `sakana` → `sakana-ai`, `stepfun` → `stepfun`, `inflection` → `inflection-ai`, `01-ai` → `01-ai`, `ai21` → `ai21-labs`, fallback → `other-industry`.
- **Pricing Parser (`parseOpenRouterPricing`)**:
  - Detects negative sentinel strings (`"-1"` or any finite value `< 0`) → `{ isDynamicSentinel: true, priceInputPerMUsd: null, priceOutputPerMUsd: null, priceCachedInputPerMUsd: null, blended3To1Usd: null }`.
  - Otherwise converts `$/token * 1_000_000` rounded to 6 decimal places (preserving sub-cent prices like `$0.0015/M` cached input without rounding to zero!).
  - Computes 3:1 blended price: `round6((3 * inputPerM + outputPerM) / 4)` whenever both input and output are non-null.
  - Note: OpenRouter pricing reflects native provider list prices (excluding OpenRouter's ~5.5% credit top-up fee).
- **Same-Org Reconciliation & Context Backfill**:
  - Builds per-org canonical leaf index from `models.yaml` ∪ `models-tier2.jsonl` (`normalizeLeaf(leaf)` stripping non-alphanumerics, plus optional `-instruct`/`-chat` base normalization strictly when unambiguous within the same org).
  - Step 1: `ctx.aliases.lookup('model', 'openrouter', orId)`
  - Step 2: Exact `<canonicalOrg>/<sanitizedLeaf>` lookup in `models ∪ models_tier2`
  - Step 3: Unambiguous normalized leaf match strictly within `canonicalOrg`
  - If matched to an existing `models_tier2` row whose `context_window_tokens === null` and OpenRouter provides a positive integer `context_length`: emits an `upsert` row updating **only** `context_window_tokens` (leaving every other field untouched!).
  - If unmatched: auto-mints a clean `ModelRelease` (`tier: 2`, `release_date` from `new Date(created * 1000).toISOString().slice(0, 10)`, `openness_level` from `is_open_weight`, `input_modalities`/`output_modalities` mapping `'file' → 'text'`, `post_training_tags` from `reasoning.supported_efforts`, `context_window_tokens: context_length`).
  - Emits `openrouter` alias for every reconciled/minted model not yet aliased for `openrouter` (skipping duplicate `(entity_type, provider_id, external_id)` keys cleanly), PLUS `huggingface-hub` alias whenever `hugging_face_id` is non-null and not already aliased!
- **Pricing Observation (`PricingPerformancePoint`)**:
  - `point_id`: `sanitizeSlug('price-or-' + canonicalModelId.replace('/', '-') + '-' + capturedDate, 118)` (disambiguated cleanly if two distinct OpenRouter endpoints map to the same canonical model by preferring exact base slug over dated duplicate).
  - `provider_host: 'openrouter'`, `observed_at: capturedDate`, `source_id: src-openrouter-models-<YYYY-MM-DD>`.

#### [MODIFY] [packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)
- Register `openRouterAdapter` in `ADAPTER_REGISTRY` and export `adapters/openrouter.ts`.

---

### Component 3: Unit Tests, Live Ingestion & Stage 3–6 Verification

#### [NEW] [packages/pipeline/test/openrouter.test.ts](packages/pipeline/test/openrouter.test.ts)
- Unit tests covering:
  - `parseOpenRouterPricing`: standard prices (`$/token * 1e6`), cached input prices (`input_cache_read`), `$0` free prices, `"-1"` dynamic sentinels (`isDynamicSentinel: true`, all prices `null`), and 3:1 blended formula verification.
  - Variant / rolling alias / meta-router filtering (`:batch`, `:tee`, `:free`, `~google/...`, `openrouter/auto`).
  - End-to-end `runAdapter(openRouterAdapter, ...)` against fixture JSON served by local `Bun.serve`, verifying: Tier-1 reconciliation (`deepseek/deepseek-chat` → `deepseek/deepseek-v3`), same-org Epoch Tier-2 reconciliation + `context_window_tokens` backfill without clobbering `params_total_b`, `huggingface-hub` alias emission, auto-minting new live API models, and clean `mergeStagedRun`.

#### Live Execution & Stage 3–6 Scientific Loop
1. Run `bun run sync openrouter --run-id 20261224_openrouter` into `.cache/raw/openrouter/` and `staging/20261224_openrouter/`.
2. **Stage 3 Live Inspection**: Inspect PRISMA funnel, exact reconciled vs. newly minted model counts, `context_window_tokens` backfills, `huggingface-hub` aliases emitted, price distribution (`min`/`median`/`p90`/`max` 3:1 blended `$/M tokens`), top-10 most expensive vs. cheapest frontier models, cached-input discount ratios, and join live `pricing_perf` × `composites` (`epoch_eci`) in SQLite to preview our **first empirical Cost-vs-ECI Pareto Frontier**!!
3. **Stage 4 Cross-Verification**: Cross-verify flagship OpenRouter list prices (OpenAI, Anthropic, Google, DeepSeek, Qwen) against published provider list pricing priors (noting OpenRouter's ~5.5% top-up exclusion).
4. **Stage 6 Merge, CI & Roadmap**: Apply `bun run merge 20261224_openrouter --apply`, verify `--offline --dry-run` idempotency (`0` added/updated/conflicts), run `bun run ci` (`0` errors), and check off `P2.04` in [ROADMAP.md](ROADMAP.md).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — full typecheck, Biome lint, all tests, 4-pass dataset validation, SQLite FTS5 compile, and Parquet round-trip export.
2. `bun run sync openrouter --offline --dry-run` — verifies 100% deterministic offline idempotency (`0` added/updated/conflicts).

### Manual Verification
- Live SQL queries via `bun run query` against `dist/ai-research.sqlite`:
  - `pricing_perf` summary stats (`count`, `min`/`avg`/`max` `blended_3to1_usd`, cached-input discount %).
  - First **Cost-vs-ECI Pareto Frontier** SQL join (`composites` × `pricing_perf` × `models`/`models_tier2`) showing highest ECI per blended `$/M tokens` across Closed API vs. Open-Weight models!
- Confirm clean `git status -s` with zero `.cache/` or `staging/` artifacts committed and no `git commit`/`git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
