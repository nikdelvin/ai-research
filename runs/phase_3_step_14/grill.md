# `/grill-me` Design Interrogation — `P3.14` (`phase_3_step_14`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_14.md`
- **Phase / Unit**: Phase `3` · `P3.14` (`[DATA]`) — Build Artificial Analysis API v2 & LLM-Assisted Staging Extractor
- **Prerequisites Verified**: `P2.01`, `P2.04` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.14`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: the Artificial Analysis API v2 adapter (artificial-analysis.ts) handle model
- **Question**: How should the Artificial Analysis API v2 adapter (artificial-analysis.ts) handle model reconciliation, composite indices, and version-pinning validation?
- **Options Considered**:
  - `(Recommended) Reconcile strictly against canonical models (models ∪ models_tier2, logging unmatched slugs in unresolved-aliases.json), emit aa_intelligence composites + pricing_perf (input/output/cached/blended + throughput_tok_s + ttft_ms), and add validator Pass 4q enforcing semantic index_version pinning (^v\d+(\.\d+)*$) & [0, 100] bounds` **[CHOSEN]**
  - `Reconcile + auto-mint unmatched Artificial Analysis models directly into models_tier2 (matching OpenRouter's behavior), emitting aa_intelligence + pricing_perf + Pass 4q`
  - `Reconcile strictly against canonical models AND extend CompositeIndexPointSchema to also ingest AA sub-indices (aa_coding, aa_agentic, aa_scientific_reasoning, aa_general) alongside aa_intelligence + pricing_perf`
- **Chosen Option**: (Recommended) Reconcile strictly against canonical models (models ∪ models_tier2, logging unmatched slugs in unresolved-aliases.json), emit aa_intelligence composites + pricing_perf (input/output/cached/blended + throughput_tok_s + ttft_ms), and add validator Pass 4q enforcing semantic index_version pinning (^v\d+(\.\d+)*$) & [0, 100] bounds
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.14` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: extraction presets, CLI surface, and epistemic verification guardrails should
- **Question**: What extraction presets, CLI surface, and epistemic verification guardrails should `llm-staging.ts` implement?
- **Options Considered**:
  - `(Recommended) Dedicated 'bun run extract' CLI + programmatic API supporting 4 presets ('system_card', 'sec_footnote', 'usage_evidence', 'claim_audit'), auto-routing Gemini ('x-goog-api-key') or OpenRouter ('Authorization: Bearer') via Zod v4 JSON Schema, enforcing verbatim-quote grounding verification against the input text, hard-clamping system-card evals to 'self_reported', and writing ONLY into 'staging/<run-id>/' with 'extraction-audit.json' + human-review 'report.md'` **[CHOSEN]**
  - `Library-only module ('llm-staging.ts', no new CLI subcommand) focused strictly on 'system_card' extraction ('evals' + 'compute' + 'usage_evidence') into 'staging/<run-id>/'`
  - `Generic '--table <tableName>' CLI accepting any of the 55 manifest schemas dynamically via 'DATASET_MANIFEST' + 'z.toJSONSchema()', without preset-specific epistemic clamps or quote-grounding checks`
- **Chosen Option**: (Recommended) Dedicated `bun run extract` CLI + programmatic API supporting 4 presets (`system_card`, `sec_footnote`, `usage_evidence`, `claim_audit`), auto-routing Gemini (`x-goog-api-key`) or OpenRouter (`Authorization: Bearer`) via Zod v4 JSON Schema, enforcing verbatim-quote grounding verification against the input text, hard-clamping system-card evals to `self_reported`, and writing ONLY into `staging/<run-id>/` with `extraction-audit.json` + human-review `report.md`
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.14` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Do you want to keep .env unset during P3.14
- **Question**: Do you want to keep `.env` unset during `P3.14` (verifying zero-secret graceful skip + comprehensive deterministic mock suites), or provide live API keys in `.env` for a live capture right now?
- **Options Considered**:
  - `(Recommended) Keep '.env' unset (zero-secret core guarantee), verify graceful 'skipped_missing_env' exit-0 behavior for both 'bun run sync artificial-analysis' / 'bun run sync --all' and 'bun run extract', and validate end-to-end with comprehensive deterministic fixture/mock test suites (paginated AA v2 dual-schema payloads, version pinning, 401/429 handling, Gemini & OpenRouter structured JSON extraction, quote-grounding audit, secret-redaction checks)` **[CHOSEN]**
  - `Pause before implementation so I can add live 'ARTIFICIAL_ANALYSIS_API_KEY' / 'GEMINI_API_KEY' / 'OPENROUTER_API_KEY' into gitignored '.env' and run a real live smoke capture into 'staging/' during P3.14`
  - `Keep '.env' unset for 'P3.14', AND also run a live smoke test of 'bun run extract' if I provide a single key later in Phase 4 (same code path, no extra P3.14 wait)`
- **Chosen Option**: (Recommended) Keep `.env` unset (zero-secret core guarantee), verify graceful `skipped_missing_env` exit-0 behavior for both `bun run sync artificial-analysis` / `bun run sync --all` and `bun run extract`, and validate end-to-end with comprehensive deterministic fixture/mock test suites (paginated AA v2 dual-schema payloads, version pinning, 401/429 handling, Gemini & OpenRouter structured JSON extraction, quote-grounding audit, secret-redaction checks)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.14` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | the Artificial Analysis API v2 adapter (artificial-analysis.ts) handle model | (Recommended) Reconcile strictly against canonical models (models ∪ models_tier2, logging unm... | `easy` | No |
| Q2 | extraction presets, CLI surface, and epistemic verification guardrails should | (Recommended) Dedicated `bun run extract` CLI + programmatic API supporting 4 presets (`syste... | `moderate` | No |
| Q3 | Do you want to keep .env unset during P3.14 | (Recommended) Keep `.env` unset (zero-secret core guarantee), verify graceful `skipped_missin... | `moderate` | No |
