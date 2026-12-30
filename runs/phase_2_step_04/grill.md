# `/grill-me` Design Interrogation — `P2.04` (`phase_2_step_04`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_04.md`
- **Phase / Unit**: Phase `2` · `P2.04` (`[DATA]`) — Ingest OpenRouter Public Models & Live Pricing API
- **Prerequisites Verified**: `P2.01`, `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.04`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: openrouter handle :batch/:tee/:free hosting variants, ~-prefixed rolling aliases, and
- **Question**: How should `openrouter` handle `:batch`/`:tee`/`:free` hosting variants, `~`-prefixed rolling aliases, and the 9 `"-1"` dynamic meta-routers (e.g., `openrouter/auto`)?
- **Options Considered**:
  - `(Recommended) Exclude ':batch', ':tee', ':free' hosting variants, rolling '~' aliases, and '-1' meta-routers from 'models_tier2'/'pricing-perf.jsonl' (logging exact PRISMA exclusion counts under 'variant_or_rolling_alias' and 'dynamic_pricing_sentinel'), while still guarding '-1' → 'is_dynamic_sentinel: true, price_*: null' in the parser & unit tests for any real model returning negative sentinel pricing` **[CHOSEN]**
  - `Exclude ':batch'/':tee'/':free'/'~' variants, but register the 9 '-1' dynamic routers in 'models_tier2' so they appear in 'pricing-perf.jsonl' with 'is_dynamic_sentinel: true' and 'null' prices`
  - `Ingest ALL 489 OpenRouter entries including ':batch', ':tee', ':free', '~' floating aliases, and '-1' routers as distinct pricing rows in 'pricing-perf.jsonl'`
- **Chosen Option**: (Recommended) Exclude `:batch`, `:tee`, `:free` hosting variants, rolling `~` aliases, and `-1` meta-routers from `models_tier2`/`pricing-perf.jsonl` (logging exact PRISMA exclusion counts under `variant_or_rolling_alias` and `dynamic_pricing_sentinel`), while still guarding `-1` → `is_dynamic_sentinel: true, price_*: null` in the parser & unit tests for any real model returning negative sentinel pricing
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.04` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: openrouter handle unmatched standard API models (~165–195 models) and
- **Question**: How should `openrouter` handle unmatched standard API models (~165–195 models) and `context_window_tokens` / `hugging_face_id` enrichment on already-ingested Epoch models?
- **Options Considered**:
  - `(Recommended) Auto-register unmatched standard OpenRouter base models into 'models_tier2' + 'aliases.yaml', AND backfill 'context_window_tokens' (strictly when currently 'null') on matched Epoch 'models_tier2' rows + emit 'huggingface-hub' aliases whenever 'hugging_face_id' is present` **[CHOSEN]**
  - `Auto-register unmatched OpenRouter base models into 'models_tier2' + 'aliases.yaml', without touching 'context_window_tokens' on existing 'P2.02'/'P2.03' Epoch models`
  - `Only ingest 'pricing-perf.jsonl' for OpenRouter models that ALREADY exist in canonical 'models.yaml' / 'models-tier2.jsonl' (~140–170 models), skipping unmatched OpenRouter API models`
- **Chosen Option**: (Recommended) Auto-register unmatched standard OpenRouter base models into `models_tier2` + `aliases.yaml`, AND backfill `context_window_tokens` (strictly when currently `null`) on matched Epoch `models_tier2` rows + emit `huggingface-hub` aliases whenever `hugging_face_id` is present
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.04` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: openrouter reconcile OpenRouter provider/model slugs against existing Epoch AI
- **Question**: How should `openrouter` reconcile OpenRouter provider/model slugs against existing Epoch AI canonical models?
- **Options Considered**:
  - `(Recommended) Explicit deterministic OpenRouter prefix → canonical org table ('google'→'google-deepmind', 'qwen'→'alibaba-qwen', 'z-ai'→'zhipu-ai', 'mistralai'→'mistral-ai', 'x-ai'→'xai', 'meta'/'meta-llama'→'meta-ai', 'moonshotai'→'moonshot-ai', etc.) + 3-step same-org reconciliation ('aliases.yaml' → exact '<org>/<leaf>' → unambiguous normalized leaf match strictly within the same canonical org) + curated Tier-1 OpenRouter aliases` **[CHOSEN]**
  - `Match strictly via explicit 'aliases.yaml' + exact 'canonical_id' only (no automatic org-scoped normalized leaf reconciliation — requires hand-maintaining ~150 aliases to avoid duplicate Tier-2 entries)`
- **Chosen Option**: (Recommended) Explicit deterministic OpenRouter prefix → canonical org table (`google`→`google-deepmind`, `qwen`→`alibaba-qwen`, `z-ai`→`zhipu-ai`, `mistralai`→`mistral-ai`, `x-ai`→`xai`, `meta`/`meta-llama`→`meta-ai`, `moonshotai`→`moonshot-ai`, etc.) + 3-step same-org reconciliation (`aliases.yaml` → exact `<org>/<leaf>` → unambiguous normalized leaf match strictly within the same canonical org) + curated Tier-1 OpenRouter aliases
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.04` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | openrouter handle :batch/:tee/:free hosting variants, ~-prefixed rolling aliases, and | (Recommended) Exclude `:batch`, `:tee`, `:free` hosting variants, rolling `~` aliases, and `-... | `easy` | No |
| Q2 | openrouter handle unmatched standard API models (~165–195 models) and | (Recommended) Auto-register unmatched standard OpenRouter base models into `models_tier2` + `... | `easy` | No |
| Q3 | openrouter reconcile OpenRouter provider/model slugs against existing Epoch AI | (Recommended) Explicit deterministic OpenRouter prefix → canonical org table (`google`→`googl... | `easy` | No |
