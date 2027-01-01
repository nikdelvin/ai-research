# `/grill-me` Design Interrogation — `P2.06` (`phase_2_step_06`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_06.md`
- **Phase / Unit**: Phase `2` · `P2.06` (`[DATA]`) — Backfill Historical API Pricing via LiteLLM Git Commit History (2023–2026)
- **Prerequisites Verified**: `P2.04` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.06`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: litellm-history sample historical commits of BerriAI/litellm/modelpricesandcontextwindow.json (which starts 2023-09-13)
- **Question**: How should `litellm-history` sample historical commits of `BerriAI/litellm/model_prices_and_context_window.json` (which starts 2023-09-13)?
- **Options Considered**:
  - `(Recommended) Quarterly snapshots (14 dates, 2023-Q3 to 2026-Q4) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live GitHub API lookup only for new future quarters` **[CHOSEN]**
  - `Monthly snapshots (40 dates, 2023-09 to 2026-12) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live lookup for new future months`
  - `Dynamic GitHub API commit discovery at runtime on every sync (quarterly, 14 API calls) with polite pacing and optional GITHUB_TOKEN`
- **Chosen Option**: (Recommended) Quarterly snapshots (14 dates, 2023-Q3 to 2026-Q4) with pinned immutable historical commit SHAs fetched from raw.githubusercontent.com + live GitHub API lookup only for new future quarters
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.06` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: litellmprovider hosts should litellm-history ingest across the 14 quarterly
- **Question**: Which `litellm_provider` hosts should `litellm-history` ingest across the 14 quarterly snapshots (2023-Q3 to 2026-Q4)?
- **Options Considered**:
  - `(Recommended) Mirror P2.05's curated scope: 14 first-party creator APIs + 5 open-weight inference clouds (together_ai, fireworks_ai, groq, cerebras, deepinfra), filtered to chat/completion/responses modes and tagged litellm:<provider>` **[CHOSEN]**
  - `First-party creator APIs only (openai, anthropic, gemini, deepseek, xai, mistral, cohere, dashscope, moonshot, zai, minimax, perplexity) — skip inference clouds to keep historical panel focused strictly on direct lab list prices`
  - `Broad coverage including enterprise cloud resellers (bedrock, azure, vertex_ai) in addition to first-party APIs and inference clouds`
- **Chosen Option**: (Recommended) Mirror P2.05's curated scope: 14 first-party creator APIs + 5 open-weight inference clouds (together_ai, fireworks_ai, groq, cerebras, deepinfra), filtered to chat/completion/responses modes and tagged litellm:<provider>
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.06` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: litellm-history record unchanged prices across consecutive quarterly snapshots
- **Question**: How should `litellm-history` record unchanged prices across consecutive quarterly snapshots?
- **Options Considered**:
  - `(Recommended) Full rectangular quarterly panel — emit one PricingPerformancePoint per matched (model, host) in every quarterly snapshot where it appears (makes quarterly ECI-deflation SQL trivial and tracks model deprecation/entry cleanly)` **[CHOSEN]**
  - `Change-point event log — only emit a new row when a (model, host) price changes from the previous quarter (plus initial entry), minimizing row count but requiring as-of forward-fill joins in SQL/Python`
- **Chosen Option**: (Recommended) Full rectangular quarterly panel — emit one PricingPerformancePoint per matched (model, host) in every quarterly snapshot where it appears (makes quarterly ECI-deflation SQL trivial and tracks model deprecation/entry cleanly)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.06` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: litellm-history reconcile historical LiteLLM API slugs (like gpt-4-0613, claude-3-5-sonnet-20240620,
- **Question**: How should `litellm-history` reconcile historical LiteLLM API slugs (like `gpt-4-0613`, `claude-3-5-sonnet-20240620`, and moving pointers like `deepseek/deepseek-chat`) against our canonical model registry?
- **Options Considered**:
  - `(Recommended) Strict canonical matching (zero auto-minting into models_tier2) + deterministic dated-checkpoint normalization (e.g. -0613 <-> -jun-2023, -20240620 <-> -2024-06) + explicit date-windowed mapping for verified moving API pointers like deepseek-chat / deepseek-reasoner / gemini-1.5-pro` **[CHOSEN]**
  - `Strict canonical matching + dated-checkpoint normalization ONLY — exclude all moving floating API pointers (deepseek-chat, deepseek-reasoner, unversioned gemini-1.5-pro) even if that omits DeepSeek direct historical pricing`
  - `Strict canonical matching plus auto-minting unmatched historical LiteLLM models into models_tier2`
- **Chosen Option**: (Recommended) Strict canonical matching (zero auto-minting into models_tier2) + deterministic dated-checkpoint normalization (e.g. -0613 <-> -jun-2023, -20240620 <-> -2024-06) + explicit date-windowed mapping for verified moving API pointers like deepseek-chat / deepseek-reasoner / gemini-1.5-pro
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.06` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | litellm-history sample historical commits of BerriAI/litellm/modelpricesandcontextwindow.json (which starts 2023-09-13) | (Recommended) Quarterly snapshots (14 dates, 2023-Q3 to 2026-Q4) with pinned immutable histor... | `easy` | No |
| Q2 | litellmprovider hosts should litellm-history ingest across the 14 quarterly | (Recommended) Mirror P2.05's curated scope: 14 first-party creator APIs + 5 open-weight infer... | `easy` | No |
| Q3 | litellm-history record unchanged prices across consecutive quarterly snapshots | (Recommended) Full rectangular quarterly panel — emit one PricingPerformancePoint per matched... | `easy` | No |
| Q4 | litellm-history reconcile historical LiteLLM API slugs (like gpt-4-0613, claude-3-5-sonnet-20240620, | (Recommended) Strict canonical matching (zero auto-minting into models_tier2) + deterministic... | `easy` | No |
