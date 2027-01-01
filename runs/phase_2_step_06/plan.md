# Implementation Plan — `P2.06` (Backfill Historical API Pricing via LiteLLM Git Commit History (2023–2026))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_06`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_06.md`

## Goal Description
Sample quarterly/monthly historical snapshots of `BerriAI/litellm`'s `model_prices_and_context_window.json` to build an audited longitudinal Cost-for-Constant-Capability deflation series (GPT-4 parity cost drop over time).

## Locked Decisions From `grill.md`
- **Q1 (litellm-history sample historical commits of BerriAI/litellm/modelpricesandcontextwindow.json (which starts 2023-09-13))**: (Recommended) Quarterly snapshots (14 dates, 2023-Q3 to 2026-Q4) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live GitHub API lookup only for new future quarters
- **Q2 (litellmprovider hosts should litellm-history ingest across the 14 quarterly)**: (Recommended) Mirror P2.05's curated scope: 14 first-party creator APIs + 5 open-weight inference clouds (together_ai, fireworks_ai, groq, cerebras, deepinfra), filtered to chat/completion/responses modes and tagged litellm:<provider>
- **Q3 (litellm-history record unchanged prices across consecutive quarterly snapshots)**: (Recommended) Full rectangular quarterly panel — emit one PricingPerformancePoint per matched (model, host) in every quarterly snapshot where it appears (makes quarterly ECI-deflation SQL trivial and tracks model deprecation/entry cleanly)
- **Q4 (litellm-history reconcile historical LiteLLM API slugs (like gpt-4-0613, claude-3-5-sonnet-20240620,)**: (Recommended) Strict canonical matching (zero auto-minting into models_tier2) + deterministic dated-checkpoint normalization (e.g. -0613 <-> -jun-2023, -20240620 <-> -2024-06) + explicit date-windowed mapping for verified moving API pointers like deepseek-chat / deepseek-reasoner / gemini-1.5-pro

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.06`: Historical API Pricing Backfill via LiteLLM Git Commit History (`2023–2026`)

## Goal Description

Build and execute the deterministic **`litellm-history`** sync adapter (`providerId: 'litellm-prices'`) to reconstruct an audited **14-quarter rectangular historical API pricing panel (`2023-Q3` through `2026-Q4`)** from `BerriAI/litellm`'s `model_prices_and_context_window.json` Git commit history.

Currently, `data/observations/pricing-perf.jsonl` contains `612` live `2026-12-24` pricing points (`OpenRouter` + `Models.dev`), leaving **`159` historical Epoch ECI models from 2023–2025** (`gpt-4-0314`, `gpt-4-jun-2023`, `gpt-3.5-turbo-jun-2023`, `claude-2`, `claude-3-opus`, `claude-3.5-sonnet`, `gemini-1.5-pro`, `deepseek-v3`, `deepseek-r1`, `o1-preview`, `o3-mini`, etc.) without historical pricing observations. Backfilling LiteLLM's immutable quarterly snapshots unlocks:

1. **Audited Cost-for-Constant-Capability Deflation Curves** (Paper I & Lens 3): Exact quarterly USD/M token floor for fixed capability thresholds (`ECI >= 120` GPT-4 parity, `ECI >= 130` Claude 3.5 Sonnet parity, `ECI >= 140`, `ECI >= 150`, `ECI >= 160`) from `2023-Q3` to `2026-Q4`.
2. **Within-Model Price-Cut Forensics**: Longitudinal list-price reductions on unchanged models (e.g., `gpt-4o`, `gemini-1.5-pro`, `deepseek-chat`, `claude-3.5-sonnet`).
3. **3-Way Cross-Verification on `2026-12-24`**: Direct same-day triangulation comparing `litellm:<host>` vs. `models-dev:<host>` (`P2.05`) vs. `openrouter` (`P2.04`).

---

## Approved Design Decisions (from `/grill-me`)

> [!IMPORTANT]
> All four architectural branches were resolved interactively before authoring this plan:
> 1. **Quarterly Cadence + Pinned Immutable SHAs**: Sample **14 quarterly snapshots (`2023-Q3` to `2026-Q4`)** via pinned commit SHAs fetched from `raw.githubusercontent.com/BerriAI/litellm/<sha>/model_prices_and_context_window.json` (zero GitHub REST API rate-limit usage, 100% deterministic), with optional live GitHub API discovery (`api.github.com` + polite pacing + optional `GITHUB_TOKEN`) only for future quarters beyond `2026-Q4`.
> 2. **Curated Provider & Mode Scope (Parity with `P2.05`)**: Filter to `mode` ∈ `{chat, completion, responses}` (or legacy unset in early 2023 snapshots) across **18 canonical hosts** matching `P2.05` (`13` first-party creator APIs + `5` open-weight inference clouds), tagged `provider_host: 'litellm:<host>'`. Skip hyperscaler/reseller noise (`bedrock*`, `azure*`, `vertex_ai*`, `fal_ai`, `replicate`, `novita`, `gmi`, `databricks`, `anthropic_google_cloud`, `perplexity_orchestrator`, `fireworks_ai-embedding-models`).
> 3. **Full Rectangular Quarterly Panel**: Emit one `PricingPerformancePoint` per matched `(model_id, provider_host)` in every quarterly snapshot where it appears, keeping quarterly ECI-deflation SQL (`GROUP BY observed_at`) exact and tracking entry/deprecation cleanly.
> 4. **Strict Canonical Matching + Date-Windowed Moving Pointers**: Reconcile strictly against existing `models ∪ models_tier2` (zero auto-minting into `models_tier2`), combining `aliases.yaml`, deterministic dated-checkpoint normalization (`-0613` ↔ `-jun-2023`, `-20240620` ↔ `-2024-06`, etc.), curated historical anchor mappings, and an explicit **date-windowed resolver** for moving vendor API slugs (`deepseek/deepseek-chat`, `deepseek/deepseek-reasoner`, `gemini/gemini-1.5-pro`, `gemini/gemini-1.5-flash`, `gemini/gemini-2.0-flash`, `gemini/gemini-2.5-pro`, `gemini/gemini-2.5-flash`) — never writing moving pointers as static `aliases.yaml` entries.

---

## Pinned Quarterly Commit Manifest (Verified Live)

Each immutable snapshot emits a dedicated `PrimarySource` record (`src-litellm-prices-<quarter>`, MIT license, exact SHA-256):

| Quarter | Commit Date (`observed_at`) | Immutable Commit SHA (`BerriAI/litellm`) |
| :--- | :---: | :--- |
| `2023-Q3` | `2023-09-30` | `42cc4e2464266a05d793f9b6e50610b4c335f07c` |
| `2023-Q4` | `2023-12-30` | `d0891579258023751f774ea61cb7c6005351abb8` |
| `2024-Q1` | `2024-03-30` | `89471ba4c5c8746c292cdc107c43badbd326fafd` |
| `2024-Q2` | `2024-06-29` | `05dfc63b8848376f7adee7411ba08f9e220cf292` |
| `2024-Q3` | `2024-09-28` | `0b30e212da36d5010f97ee6a965fda89691566c0` |
| `2024-Q4` | `2024-12-29` | `406b7f43a8ba9312b2831fca4aeddcced54f3009` |
| `2025-Q1` | `2025-03-31` | `dfb838eaff82301d4101d09982fbbb251bbc1ce1` |
| `2025-Q2` | `2025-06-28` | `06c86d6130a6f0c1b2449c485dbbf55d607d15a4` |
| `2025-Q3` | `2025-09-30` | `862736e74b4b697030994078b42c98856ed9911f` |
| `2025-Q4` | `2025-12-28` | `f5024624d7b9fdc5fd888edffbb7b388f192b09f` |
| `2026-Q1` | `2026-03-29` | `92db2df2f676417fc616b9edd727b3dffaaf15c1` |
| `2026-Q2` | `2026-06-30` | `6d43c21ec641baee73e486ec3f9b72c1c36a850d` |
| `2026-Q3` | `2026-09-30` | `025292e75bda0381174a751da320645c971e06c7` |
| `2026-Q4` | `2026-12-24` | `4e46f1934d3ac6c1329dee7f080edc09a6065447` |

---

## Proposed Changes

### Pipeline PRISMA Taxonomy

#### [MODIFY] [prisma.ts](packages/pipeline/src/prisma.ts)
- Add `'non_llm_mode'` to `PRISMA_EXCLUSION_REASONS` to explicitly account for `embedding`, `image_generation`, `video_generation`, `audio_transcription`, `audio_speech`, `rerank`, `moderation`, and `ocr` entries filtered out inside the 18 curated LiteLLM providers.

---

### LiteLLM Historical Pricing Adapter

#### [NEW] [litellm-history.ts](packages/pipeline/src/adapters/litellm-history.ts)
Architecture and deterministic transformation pipeline:

```mermaid
flowchart LR
    A["14 Pinned Quarterly Commits\n(raw.githubusercontent.com)"] --> B["HttpCacheClient\n(.cache/raw/litellm-prices/...)"]
    B --> C["Provider & Mode Filter\n(18 curated hosts; chat/completion/responses)"]
    C --> D["SKU Tier Ranking\n(standard base > batch/ft/200k/priority/spot/routers)"]
    D --> E["3-Layer Canonical Resolver\n(1. Date-windowed moving pointers\n2. Static historical anchors + aliases\n3. Same-org + date-format normalizer)"]
    E --> F["Unit Conversion (* 1e6 -> USD/M)\n+ Blended 3:1 + point_id dedup"]
    F --> G["Stage: 14 sources +\npricing_perf + static aliases"]
```

1. **Provider Allowlist & Host Normalization (`LITELLM_PROVIDER_TO_HOST`)**:
   - First-party (13 hosts): `openai -> openai`, `anthropic -> anthropic`, `gemini -> google`, `deepseek -> deepseek`, `xai -> xai`, `mistral -> mistral`, `cohere` & `cohere_chat -> cohere`, `dashscope -> alibaba`, `moonshot -> moonshotai`, `zai -> zai`, `minimax -> minimax`, `nvidia_nim -> nvidia`, `perplexity -> perplexity`.
   - Open-weight inference clouds (5 hosts): `together_ai -> togetherai`, `fireworks_ai -> fireworks-ai`, `groq -> groq`, `cerebras -> cerebras`, `deepinfra -> deepinfra`.
   - Mode allowlist: `undefined | '' | 'chat' | 'completion' | 'responses'`. Any other `mode` logs PRISMA `'non_llm_mode'`.
   - Entries missing finite non-negative `input_cost_per_token` or `output_cost_per_token` log PRISMA `'missing_pricing'`.

2. **Unit Conversion & Schema Hygiene**:
   - LiteLLM stores prices in **USD per single token** (`input_cost_per_token`, `output_cost_per_token`, optional `cache_read_input_token_cost`).
   - Convert via `round6(val * 1_000_000)` and compute `blended_3to1_usd = computeBlended3To1Usd(inPerM, outPerM)`.
   - Skip non-model metadata keys (`sample_spec`), batch/fine-tuning/audio/realtime/search/priority variants when standard base SKUs exist (`rankLiteLlmSku` extends `rankProviderSku` to also penalize `:batch`, `-batch`, `ft:`, `-audio-`, `-realtime-`, `-search-`, `-200k`, `-priority`, `regional/` prefixes, `us.`, `eu.`).

3. **3-Layer Historical Model Reconciliation (Strict Canonical Only)**:
   - **Layer 1 — Date-Windowed Moving Pointers** (evaluated strictly by `snapshot.date`, NEVER emitted into static `aliases.yaml`):
     - `deepseek-chat`: `<2024-12-26 -> deepseek/deepseek-v2-moe-236b-may-2024`, `2024-12-26..2025-03-23 -> deepseek/deepseek-v3`, `2025-03-24..2025-08-20 -> deepseek/deepseek-v3-mar-2025`, `2025-08-21..2025-09-28 -> deepseek/deepseek-v3.1`, `2025-09-29..2025-12-31 -> deepseek/deepseek-v3.2-exp` (and excluded in 2026 unless a verified V3.2/V4 mapping holds, verified during Stage 3 inspection!).
     - `deepseek-reasoner`: `2025-01-20..2025-05-27 -> deepseek/deepseek-r1`, `2025-05-28..2025-12-31 -> deepseek/deepseek-r1-may-2025`.
     - `gemini-1.5-pro`: `2024-02-15..2024-09-23 -> google-deepmind/gemini-1.5-pro-may-2024`, `>=2024-09-24 -> google-deepmind/gemini-1.5-pro-sept-2024`.
     - `gemini-1.5-flash`: `2024-05-14..2024-09-23 -> google-deepmind/gemini-1.5-flash-may-2024`, `>=2024-09-24 -> google-deepmind/gemini-1.5-flash-sep-2024`.
     - `gemini-2.0-flash`: `>=2025-02-05 -> google-deepmind/gemini-2.0-flash-feb-2025`.
     - `gemini-2.5-pro`: `2025-03-25..2025-05-05 -> google-deepmind/gemini-2.5-pro-mar-2025`, `2025-05-06..2025-06-04 -> google-deepmind/gemini-2.5-pro-may-2025`, `>=2025-06-05 -> google-deepmind/gemini-2.5-pro-jun-2025`.
     - `gemini-2.5-flash`: `2025-04-17..2025-05-19 -> google-deepmind/gemini-2.5-flash-apr-2025`, `2025-05-20..2025-06-16 -> google-deepmind/gemini-2.5-flash-may-2025`, `2025-06-17..2025-09-24 -> google-deepmind/gemini-2.5-flash-jun-2025`, `>=2025-09-25 -> google-deepmind/gemini-2.5-flash-sep-2025`.
   - **Layer 2 — Curated Static Historical Checkpoint Map & Existing Aliases**:
     - Direct lookups in `ctx.aliases` across `litellm-prices`, `openrouter`, `models-dev`, and `huggingface-hub`.
     - Explicit static map for unambiguous 2023–2025 dated/named API IDs (`gpt-4-0314`, `gpt-4-0613 -> openai/gpt-4-jun-2023`, `gpt-3.5-turbo-0613 -> openai/gpt-3.5-turbo-jun-2023`, `gpt-3.5-turbo-1106 -> openai/gpt-3.5-turbo-nov-2023`, `gpt-3.5-turbo-0125 -> openai/gpt-3.5-turbo-jan-2024`, `gpt-4-1106-preview -> openai/gpt-4-turbo-nov-2023`, `gpt-4-turbo-2024-04-09 -> openai/gpt-4-turbo-apr-2024`, `gpt-4o-2024-05-13 -> openai/gpt-4o-2024-05`, `gpt-4o-2024-08-06 -> openai/gpt-4o-aug-2024`, `gpt-4o-2024-11-20 -> openai/gpt-4o-nov-2024`, `claude-2` / `claude-2.0 -> anthropic/claude-2`, `claude-2.1`, `claude-instant-1.2 -> anthropic/claude-instant`, `claude-3-opus-20240229 -> anthropic/claude-3-opus`, `claude-3-sonnet-20240229 -> anthropic/claude-3-sonnet`, `claude-3-haiku-20240307 -> anthropic/claude-3-haiku`, `claude-3-5-sonnet-20240620 -> anthropic/claude-3.5-sonnet-2024-06`, `claude-3-5-sonnet-20241022 -> anthropic/claude-3.5-sonnet-october-2024`, `claude-3-5-haiku-20241022 -> anthropic/claude-3.5-haiku`, `claude-3-7-sonnet-20250219 -> anthropic/claude-3.7-sonnet`, `claude-sonnet-4-20250514 -> anthropic/claude-4-sonnet`, `claude-opus-4-20250514 -> anthropic/claude-opus-4`, `claude-opus-4-1-20250805 -> anthropic/claude-opus-4.1`, `claude-sonnet-4-5-20250929 -> anthropic/claude-sonnet-4.5`, `o1-preview-2024-09-12 -> openai/o1-preview`, `o1-mini-2024-09-12 -> openai/o1-mini`, `o1-2024-12-17 -> openai/o1`, `o3-mini-2025-01-31 -> openai/o3-mini`, `gpt-4.5-preview -> openai/gpt-4.5`, `grok-2-1212 -> xai/grok-2-dec-2024`, `mistral-large-2402 -> mistral-ai/mistral-large`, `mistral-large-2407 -> mistral-ai/mistral-large-2-jul-2024`, `mistral-large-2411 -> mistral-ai/mistral-large-2-nov-2024`, etc.), verified against `index.allIds` so dangling targets are structurally impossible.
   - **Layer 3 — Same-Org Normalized Leaf + Date-Format Converter**:
     - Strip provider prefix (e.g. `together_ai/meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo` → org `meta-ai` + leaf; `fireworks_ai/accounts/fireworks/models/...`; `openai/...`; `anthropic/...`).
     - Match via exact sanitized slug, compact alphanumeric key, stripped suffix (`-instruct`, `-chat`, `-turbo`, `-preview`, `-it`, `-v1`), and date-format conversion (`YYYY-MM-DD` / `YYYYMMDD` → `mon-YYYY` / `YYYY-MM`).
     - Maintain in-run key-to-canonical consistency per snapshot so Run 1 === Run 2 is guaranteed mathematically.
   - Emit static `litellm-prices` aliases into `aliases.yaml` ONLY for non-moving keys, using normalized `external_id = <canonicalHost>:<rawKey>` (excluding date-windowed moving pointers).
   - Point ID format: `sanitizeSlug(\`price-lt-${host}-${canonicalModelId.replace('/', '-')}-${snapshot.date}\`, 118)`.

4. **Future-Quarter Extension Support**:
   - Export `resolveFutureQuarterlyCommits()` helper gated on `now > lastPinnedQuarterEnd` using polite `ctx.http.fetch` against `api.github.com` (automatically passing `Authorization: Bearer ${GITHUB_TOKEN}` if present in `ctx.env`), so the adapter stays live past `2026-Q4` without hitting GitHub's API during historical replays.

---

### Registry Registration & Tests

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Import and register `litellmHistoryAdapter` in `ADAPTER_REGISTRY` and re-export `./adapters/litellm-history.ts`.

#### [NEW] [litellm-history.test.ts](packages/pipeline/test/litellm-history.test.ts)
- Unit tests for `perTokenToPerMUsd`, `rankLiteLlmSku`, dated-checkpoint normalization, and date-windowed moving-pointer resolution (`deepseek-chat` across `2024-06`, `2025-01`, `2025-06`).
- End-to-end fixture test against in-process `Bun.serve` serving 3 synthetic quarterly snapshots (`2023-Q4`, `2025-Q1`, `2026-Q4`):
  - Verifies provider & mode filtering (`bedrock`, `fal_ai`, `embedding` excluded).
  - Verifies rectangular panel emission (same model emitted across all active quarters with evolving price).
  - Verifies `deepseek/deepseek-chat` resolves to `deepseek/deepseek-v3` in `2025-Q1` and is NOT emitted as a static `litellm-prices` alias.
  - Verifies SKU tier ranking (standard `gpt-4o-2024-08-06` beats `:batch` / `-priority`).
  - Verifies `mergeStagedRun(..., { apply: true })` and exact Run-2 offline replay idempotency (`0` added, `0` updated, `N === N` unchanged).

---

## Verification Plan

### Automated Tests
```bash
bun run format && bun run typecheck && bun run lint && bun test
bun run sync --list
```

### Live Ingestion, Stage 3–4 Audit & Deflation Verification
1. **Stage Live 14-Quarter Backfill**:
   ```bash
   bun run sync litellm-history --run-id 20261224_litellm-history
   ```
2. **Stage 3 Live Data Inspection**:
   - Inspect per-quarter row counts (`2023-Q3`–`2026-Q4`), per-host distribution across all `18` hosts, PRISMA exclusions (`non_llm_mode`, `missing_pricing`, `unmapped_provider_sku`, `duplicate_checkpoint`), and top unmapped keys in 2023–2025 to ensure no flagship ECI model was missed.
   - Verify no zero/negative/absurd price outliers (`>$200/M` or stray per-character entries).
3. **Stage 4 Cross-Verification & Cost-for-Constant-Capability Deflation Table**:
   - Compare `litellm:<host>` on `2026-12-24` directly against `models-dev:<host>` and `openrouter` (`>5%` price spreads and stale LiteLLM entries).
   - Compute our **first audited Cost-for-Constant-Capability Deflation Table** in SQLite joining `pricing_perf` × `composites` (`ECI >= 120`, `130`, `140`, `150`, `160`) across `2023-Q3`–`2026-Q4` and calculate annualized deflation factors (`×/yr`) — cross-checking against Epoch AI's published `~9×–40×/yr` price-deflation benchmarks!
4. **Stage 6 Canonical Merge, Exact Idempotency & Full CI**:
   ```bash
   bun run merge 20261224_litellm-history && bun run merge 20261224_litellm-history --apply
   rm -rf staging/20261224_litellm-history && rmdir staging 2>/dev/null || true
   bun run sync litellm-history --offline --dry-run
   bun run format && bun run ci && bun run stats
   ```
   - Confirm exact `N === N` offline replay idempotency (`0` added/updated/conflicts), `bun run ci` exit `0`, clean `git status -s`, and update [ROADMAP.md](ROADMAP.md) + `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
