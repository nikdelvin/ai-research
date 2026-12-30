# Implementation Plan — `P2.07` (Ingest LMArena (Chatbot Arena) Historical Leaderboard Dataset)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_07`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_07.md`

## Goal Description
Pull `lmarena-ai/leaderboard-dataset` historical snapshots (text, coding, vision), capture `rating_lower`/`rating_upper` and vote counts, and examine rank drift vs. objective benchmarks.

## Locked Decisions From `grill.md`
- **Q1 (lmarena sample historical snapshots from lmarena-ai/leaderboard-dataset)**: (Recommended) Ingest latest unified Bradley-Terry snapshot (all 433 models from 2023 LLaMA-13B to 2026-12-23 across text, text_style_control, coding, vision, webdev) PLUS quarterly historical snapshots sampled from full Parquet (capturing longitudinal Arena Elo drift over time while keeping composites.jsonl compact)
- **Q2 (CompositeIndexPointSchema represent LMArena votecount, style-controlled & WebDev leaderboards, and)**: (Recommended) Extend CompositeIndexPointSchema with nullable vote_count and nullable elicitation_mode (plus lmarena_text_style_control & lmarena_webdev index_ids) so default vs. High/Max reasoning-effort Arena ratings are both preserved cleanly without collapsing or losing data
- **Q3 (lmarena reconcile LMArena modelname entries (which include historical community)**: (Recommended) Strict canonical matching against existing models ∪ models_tier2 (1,236 models) via aliases.yaml + same-org normalized/date-expanded lookup (zero auto-minting of anonymous or legacy hobbyist Arena checkpoints; unmatched rows logged under PRISMA unmapped_provider_sku)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.07`: Ingest LMArena (Chatbot Arena) Historical Leaderboard Dataset

## Goal Description

Build and execute the deterministic zero-auth **`lmarena`** sync adapter (`providerId: 'lmarena'`) ingesting CC BY 4.0 Parquet snapshots from [`lmarena-ai/leaderboard-dataset`](https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset) natively in pure TypeScript via `hyparquet` (`SNAPPY`-compressed Parquet, zero new npm dependencies).

Currently, `data/observations/composites.jsonl` contains `292` objective `epoch_eci` points (`P2.03`). Adding LMArena's crowdsourced Bradley-Terry preference ratings across **Text (`overall`)**, **Text Style-Controlled (`text_style_control`)**, **Coding (`text` category `coding`)**, **Vision (`vision`)**, and **WebDev (`webdev`)** — for both the unified **`latest` (`2026-12-23`) scale** (`433` models from 2023 `LLaMA 13B` / `GPT-4-0314` through `GPT-6.3 Astra` / `Gemini 4 Carbon` / `Claude Fable 5.1`) AND **quarterly historical snapshots sampled from `full`** — unlocks:

1. **Crowdsourced Style & Verbosity Bias Measurement**: Direct per-model delta (`lmarena_text - lmarena_text_style_control`) in Elo points.
2. **Objective vs. Preference Rank Drift**: Spearman/Kendall rank correlation and largest outlier divergences between **LMArena crowdsourced Elo** and **Epoch ECI objective capability** (`P2.03`) across matched models.
3. **Longitudinal Arena Score Drift**: Quarterly tracking of how a fixed model's Arena Elo shifts over time as prompt difficulty and opponent pools evolve.

---

## Approved Design Decisions (from `/grill-me`)

> [!IMPORTANT]
> All three architectural branches were resolved interactively before drafting this plan:
> 1. **Unified `latest` + Quarterly `full` Historical Drift**: Ingest the unified `latest` snapshot (`2026-12-23`) across `text` (`overall` + `coding`), `text_style_control` (`overall`), `vision` (`overall`), and `webdev` (`overall`), **PLUS** sample the latest snapshot per calendar quarter (e.g., `2024-Q2` through `2026-Q4`) from `text/full`, `text_style_control/full`, `vision/full`, and `webdev/full` to capture longitudinal Arena Elo drift while keeping `composites.jsonl` compact.
> 2. **Clean `CompositeIndexPointSchema` Extensions**: Extend `CompositeIndexPointSchema` in `packages/schema/src/core.ts` with:
>    - `vote_count: z.number().int().nonnegative().nullable().default(null)` (preserving LMArena vote counts),
>    - `elicitation_mode: z.enum(['zero_shot', 'cot', 'agent_scaffold', 'ttc_low', 'ttc_med', 'ttc_high', 'ttc_max']).nullable().default(null)` (preserving default vs. `(High)` vs. `(Max)`/`(xHigh)` vs. `(Codex Harness)` Arena ratings without collapsing or discarding effort tiers),
>    - New `index_id` values `'lmarena_text_style_control'` and `'lmarena_webdev'` alongside existing `'lmarena_text'`, `'lmarena_code'`, and `'lmarena_vision'`.
> 3. **Strict Canonical Matching (Zero Auto-Minting)**: Match strictly against canonical `models ∪ models_tier2` (`1,236` models) via `aliases.yaml`, organization mapping (`63` LMArena orgs incl. `thinky -> thinking-machines`, `zeroone-ai -> 01-ai`, `zai -> zhipu-ai`), parenthetical effort/date parsing, and date-format expansion — logging anonymous/hobbyist/unmapped Arena checkpoints under PRISMA `unmapped_provider_sku` with zero bloat in `models_tier2`.

---

## Proposed Changes

### 1. Schema Extension (`packages/schema`)

#### [MODIFY] [core.ts](packages/schema/src/core.ts)
- Extend `CompositeIndexPointSchema`:
  - Add `'lmarena_text_style_control'` and `'lmarena_webdev'` to `index_id`.
  - Add `vote_count: z.number().int().nonnegative().nullable().default(null)`.
  - Add `elicitation_mode: z.enum(['zero_shot', 'cot', 'agent_scaffold', 'ttc_low', 'ttc_med', 'ttc_high', 'ttc_max']).nullable().default(null)`.
- Existing `292` Epoch ECI rows remain 100% schema-valid with `vote_count: null` and `elicitation_mode: null`.

---

### 2. LMArena Ingestion Adapter (`packages/pipeline`)

#### [NEW] [lmarena.ts](packages/pipeline/src/adapters/lmarena.ts)
Architecture and deterministic pipeline:

```mermaid
flowchart LR
    A["HF Parquet Files\n(text, text_style_control,\nvision, webdev — full + latest)"] --> B["HttpCacheClient\n(.cache/raw/lmarena/...)"]
    B --> C["hyparquet Pure-TS Reader\n(SNAPPY Parquet -> objects)"]
    C --> D["Quarterly Date Sampler\n(latest date per quarter +\ncurrent latest publish_date)"]
    D --> E["Parenthetical Parser\n(effort -> elicitation_mode,\ndate -> checkpoint slug)"]
    E --> F["Strict Canonical Resolver\n(aliases + 63-org map +\ndate/leaf normalization)"]
    F --> G["Stage: sources +\naliases + composites\n(Elo, CI low/high, vote_count)"]
```

1. **Upstream Sources & Efficient Fetching**:
   - Note that `full-00000-of-00001.parquet` ALREADY includes the latest `leaderboard_publish_date` (`2026-12-23`), so fetching the 4 `full` Parquet files (`text/full` `67 MB`, `text_style_control/full` `61 MB`, `vision/full` `2.5 MB`, `webdev/full` `2.1 MB`) via `HttpCacheClient` (`timeoutMs: 120_000`, `extension: 'parquet'`) gives **both** every historical quarterly snapshot AND the `2026-12-23` latest snapshot in just 4 cached HTTP requests (emitting `4` CC BY 4.0 `PrimarySource` records with SHA-256 hashes!).
   - *Verify during implementation*: Confirm `text/full` includes `2026-12-23`; if any `full` split lags `latest`, automatically merge `latest` too.
2. **Category & Quarterly Snapshot Selection (`selectQuarterlySnapshots`)**:
   - From `text/full`: filter to `category === 'overall'` (`index_id: 'lmarena_text'`) and `category === 'coding'` (`index_id: 'lmarena_code'`).
   - From `text_style_control/full`: filter to `category === 'overall'` (`index_id: 'lmarena_text_style_control'`).
   - From `vision/full`: filter to `category === 'overall'` (`index_id: 'lmarena_vision'`).
   - From `webdev/full`: filter to `category === 'overall'` (`index_id: 'lmarena_webdev'`).
   - Group available `leaderboard_publish_date` values by calendar quarter (`YYYY-Q[1-4]`) and select the **latest publish date within each quarter** (plus the absolute latest publish date), deterministically turning ~160 daily dumps into ~10–14 clean quarterly snapshots per suite.
3. **Parenthetical Effort & Date Parser (`parseLmArenaModelName`)**:
   - Parses trailing parenthetical metadata such as `"GPT-6.3 Astra (Max)"`, `"Claude Opus 4.7 (High)"`, `"Claude 3.5 Sonnet (20241022)"`, `"Claude Opus 4.5 (High, 32K, 20251101)"`, `"GPT-6.2 Sol (xHigh, Codex Harness)"`, `"Grok 4.20 (Reasoning, 0309)"`:
     - Effort/harness tokens → `elicitation_mode`:
       - `Codex Harness` / `Harness` → `'agent_scaffold'`
       - `Max` / `xHigh` → `'ttc_max'`
       - `High` / `Thinking` / `Reasoning` → `'ttc_high'`
       - `Medium` → `'ttc_med'`
       - `Low` / `Minimal` → `'ttc_low'`
       - `Instant` / `Non-Thinking` / `No Thinking` → `'zero_shot'`
       - Default (no effort tag) → `null`
     - Date/version tokens (`YYYY-MM-DD`, `YYYYMMDD`, `YYMM`, `MMDD`, `001`, `002`) → re-attached as checkpoint date hints for exact reconciliation (`Claude 3.5 Sonnet (20241022)` → `anthropic/claude-3.5-sonnet-october-2024`).
     - Quantization tokens (`NVFP4`, `FP8`, `32K`) → penalized in tie-breaking so base precision wins if two Arena entries map to the same `(model_id, index_id, elicitation_mode, observed_at)`.
4. **Canonical Reconciliation & Exact Idempotency**:
   - Maps all 63 LMArena `organization` identifiers (`thinky -> thinking-machines`, `zeroone-ai -> 01-ai`, `zai -> zhipu-ai`, `moonshot -> moonshot-ai`, `alibaba -> alibaba-qwen`, `google -> google-deepmind`, `meta -> meta-ai`, `mistral -> mistral-ai`, `microsoft-ai -> microsoft`, etc.).
   - Reuses curated historical anchor mappings + `expandDateVariants` from `litellm-history.ts` + O(1) `ctx.aliases.lookup()` + in-run static resolution cache (guaranteeing exact Run-1 === Run-2 replay idempotency).
   - `point_id` format: `sanitizeSlug(\`lma-${shortIdx}-${modelId.replace('/', '-')}${effortSuffix}-${observedAt}\`, 118)`.
   - `index_version`: `\`lmarena-${observedAt}\``.
   - Emits static `lmarena` aliases (`external_id = rawModelName`) into `aliases.yaml` for matched base models.

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts) & [package.json](packages/pipeline/package.json)
- Register `lmarenaAdapter` in `ADAPTER_REGISTRY` and re-export `./adapters/lmarena.ts`.
- Add `"hyparquet": "^1.24.0"` to `packages/pipeline/package.json` dependencies (already resolved in root `bun.lock`, zero new downloads!).

---

### 3. Automated Tests (`packages/pipeline` + `packages/schema`)

#### [NEW] [lmarena.test.ts](packages/pipeline/test/lmarena.test.ts)
- Unit tests for `parseLmArenaModelName` (effort extraction, compound `(High, 32K, 20251101)`, `(xHigh, Codex Harness)`, date extraction), `selectQuarterlyDates`, and org mapping.
- End-to-end fixture test generating real Parquet buffers on the fly using `hyparquet-writer` served via in-process `Bun.serve` across 2 quarters and 4 suites (`text`, `text_style_control`, `vision`, `webdev`):
  - Verifies quarterly sampling (drops mid-quarter duplicate dates), `overall` + `coding` extraction from `text`, `vote_count` + `ci_low`/`ci_high` preservation, `elicitation_mode` separation (`null` vs `ttc_high` vs `ttc_max`), unmapped anonymous checkpoint exclusion, `mergeStagedRun(..., { apply: true })`, and exact Run-2 offline replay idempotency.

---

## Verification Plan

### Automated Tests
```bash
bun run format && bun run typecheck && bun run lint && bun test
bun run sync --list
```

### Live Ingestion & Stage 3–4 Empirical Audits
1. **Live Sync into `staging/`**:
   ```bash
   bun run sync lmarena --run-id 20261224_lmarena
   ```
2. **Stage 3 Live Data Inspection**:
   - Inspect per-suite row counts (`lmarena_text`, `lmarena_text_style_control`, `lmarena_code`, `lmarena_vision`, `lmarena_webdev`), quarterly snapshot coverage, PRISMA funnel, top unmapped Arena models (checking if any major frontier model was missed by naming), and `ci_low <= value <= ci_high` sanity.
3. **Stage 4 Cross-Verification & Rank-Drift Analysis**:
   - **Style/Verbosity Bias Leaderboard**: Compute `raw_elo - style_controlled_elo` for all `2026-12-23` matched models — identifying which frontier labs gain or lose the most Elo points purely from verbose/markdown formatting!
   - **LMArena Elo vs. Epoch ECI Rank Drift**: Join `lmarena_text` / `lmarena_text_style_control` against `epoch_eci` (`P2.03`) in SQLite, computing Spearman rank correlation and highlighting models ranked much higher in human crowd preference than on objective benchmarks (and vice versa!).
   - **Longitudinal Arena Score Drift**: Inspect how anchor models (e.g., `gpt-4-0314`, `claude-3.5-sonnet`, `gpt-4o`, `deepseek-v3`, `gpt-5`) drifted in raw Elo across quarterly snapshots.
4. **Stage 6 Merge, Offline Replay Idempotency & Full CI**:
   ```bash
   bun run merge 20261224_lmarena && bun run merge 20261224_lmarena --apply
   rm -rf staging/20261224_lmarena && rmdir staging 2>/dev/null || true
   bun run sync lmarena --offline --dry-run
   bun run format && bun run ci && bun run stats
   ```
   - Confirm exact `N === N` offline replay idempotency, `bun run ci` exit `0`, clean `git status -s`, and update [ROADMAP.md](ROADMAP.md) (`7 / 15` Phase 2, `9 / 111` total) + `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
