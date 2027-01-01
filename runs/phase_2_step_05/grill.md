# `/grill-me` Design Interrogation — `P2.05` (`phase_2_step_05`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_05.md`
- **Phase / Unit**: Phase `2` · `P2.05` (`[DATA]`) — Ingest Models.dev Open Catalog & Cross-Verify Specs vs. OpenRouter
- **Prerequisites Verified**: `P2.04` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.05`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: models.dev/catalog.json spans 330 providers (mostly proxy resellers/aggregators). Which provider
- **Question**: `models.dev/catalog.json` spans 330 providers (mostly proxy resellers/aggregators). Which provider set should `models-dev` ingest into `pricing-perf.jsonl`?
- **Options Considered**:
  - `(Recommended) Ingest the 14 first-party creator APIs ('openai', 'anthropic', 'google', 'deepseek', 'xai', 'mistral', 'cohere', 'alibaba', 'moonshotai', 'zai'/'zhipuai', 'minimax', 'nvidia', 'perplexity') PLUS 5 major open-weight inference clouds ('togetherai', 'fireworks-ai', 'groq', 'cerebras', 'deepinfra'), skipping ~310 proxy resellers (tagged cleanly via 'provider_host: models-dev:<provider>')` **[CHOSEN]**
  - `Ingest strictly the 14 first-party creator APIs only (skipping third-party inference clouds like Fireworks, Together, DeepInfra, Groq, and Cerebras)`
  - `Ingest ALL 330 providers from 'models.dev/catalog.json' (~10,000+ pricing rows including small resellers and routers)`
- **Chosen Option**: (Recommended) Ingest the 14 first-party creator APIs (`openai`, `anthropic`, `google`, `deepseek`, `xai`, `mistral`, `cohere`, `alibaba`, `moonshotai`, `zai`/`zhipuai`, `minimax`, `nvidia`, `perplexity`) PLUS 5 major open-weight inference clouds (`togetherai`, `fireworks-ai`, `groq`, `cerebras`, `deepinfra`), skipping ~310 proxy resellers (tagged cleanly via `provider_host: models-dev:<provider>`)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/models-dev.ts`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.05` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: models-dev handle unmatched provider SKUs (e.g., dated custom-tool snapshots)
- **Question**: How should `models-dev` handle unmatched provider SKUs (e.g., dated custom-tool snapshots) and `context_window_tokens` backfill on existing canonical models?
- **Options Considered**:
  - `(Recommended) Reconcile strictly against existing canonical 'models ∪ models_tier2' (1,236 models) — emitting 'pricing-perf.jsonl' + 'models-dev' aliases for matched models, backfilling 'context_window_tokens' strictly when currently 'null' on matched 'models_tier2' rows, and logging unmatched provider SKUs under PRISMA 'unmapped_provider_sku'` **[CHOSEN]**
  - `Same matched-models-only scope for 'pricing-perf.jsonl' + 'aliases.yaml', with zero modifications to 'models-tier2.jsonl' (no null 'context_window_tokens' backfill)`
  - `Auto-mint every unmatched first-party SKU from 'models.dev' into 'models-tier2.jsonl'`
- **Chosen Option**: (Recommended) Reconcile strictly against existing canonical `models ∪ models_tier2` (1,236 models) — emitting `pricing-perf.jsonl` + `models-dev` aliases for matched models, backfilling `context_window_tokens` strictly when currently `null` on matched `models_tier2` rows, and logging unmatched provider SKUs under PRISMA `unmapped_provider_sku`
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/models-dev.ts`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.05` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | models.dev/catalog.json spans 330 providers (mostly proxy resellers/aggregators). Which provider | (Recommended) Ingest the 14 first-party creator APIs (`openai`, `anthropic`, `google`, `deeps... | `easy` | No |
| Q2 | models-dev handle unmatched provider SKUs (e.g., dated custom-tool snapshots) | (Recommended) Reconcile strictly against existing canonical `models ∪ models_tier2` (1,236 mo... | `easy` | No |
