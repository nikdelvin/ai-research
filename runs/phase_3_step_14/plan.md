# Implementation Plan — `P3.14` (Build Artificial Analysis API v2 & LLM-Assisted Staging Extractor)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_step_14`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_14.md`

## Goal Description
Add strictly optional `.env`-gated adapters for Artificial Analysis v2 (pinning `intelligence_index_version`) and Zod-constrained Gemini/OpenRouter extraction of unstructured system cards into `staging/` (gracefully skipped with zero error when keys are unset).

## Locked Decisions From `grill.md`
- **Q1 (the Artificial Analysis API v2 adapter (artificial-analysis.ts) handle model)**: (Recommended) Reconcile strictly against canonical models (models ∪ models_tier2, logging unmatched slugs in unresolved-aliases.json), emit aa_intelligence composites + pricing_perf (input/output/cached/blended + throughput_tok_s + ttft_ms), and add validator Pass 4q enforcing semantic index_version pinning (^v\d+(\.\d+)*$) & [0, 100] bounds
- **Q2 (extraction presets, CLI surface, and epistemic verification guardrails should)**: (Recommended) Dedicated `bun run extract` CLI + programmatic API supporting 4 presets (`system_card`, `sec_footnote`, `usage_evidence`, `claim_audit`), auto-routing Gemini (`x-goog-api-key`) or OpenRouter (`Authorization: Bearer`) via Zod v4 JSON Schema, enforcing verbatim-quote grounding verification against the input text, hard-clamping system-card evals to `self_reported`, and writing ONLY into `staging/<run-id>/` with `extraction-audit.json` + human-review `report.md`
- **Q3 (Do you want to keep .env unset during P3.14)**: (Recommended) Keep `.env` unset (zero-secret core guarantee), verify graceful `skipped_missing_env` exit-0 behavior for both `bun run sync artificial-analysis` / `bun run sync --all` and `bun run extract`, and validate end-to-end with comprehensive deterministic fixture/mock test suites (paginated AA v2 dual-schema payloads, version pinning, 401/429 handling, Gemini & OpenRouter structured JSON extraction, quote-grounding audit, secret-redaction checks)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.14`: Artificial Analysis API v2 Adapter & LLM-Assisted Staging Extractor (Optional `.env` Tier)

## Goal Description

Complete the final atomic step of **Phase 3 (`P3.14`)** by delivering the repository's two strictly optional, `.env`-gated **Tier-B enrichment components** while preserving the core zero-secret invariant (`bun run ci`, `bun run sync --all`, and all Tier A1–A4 adapters exit `0` with zero credentials):

1. **Artificial Analysis API v2 Adapter** ([artificial-analysis.ts](packages/pipeline/src/adapters/artificial-analysis.ts)) — registered as Adapter `#33` in `ADAPTER_REGISTRY` with `requiredEnvVars: ['ARTIFICIAL_ANALYSIS_API_KEY']`:
   - Fetches paginated `GET https://artificialanalysis.ai/api/v2/language/models/free?page=N` (supports both free-tier pagination and optional full/pro URL override) via header `x-api-key` (never in URL query params).
   - Strictly normalizes and pins top-level **`intelligence_index_version`** (e.g., `5.1` → `v5.1`) onto every emitted `CompositeIndexPoint` (`index_id: 'aa_intelligence'`).
   - Reconciles strictly against canonical `models ∪ models_tier2` (never auto-minting new `models_tier2` rows; recording unmatched vendor slugs cleanly in PRISMA exclusions and `unresolved-aliases.json` with fuzzy suggestions).
   - Emits version-pinned `aa_intelligence` rows in `composites`, latency/throughput + pricing rows (`price_input_per_m_usd`, `price_output_per_m_usd`, `price_cached_input_per_m_usd`, `blended_3to1_usd`, `throughput_tok_s`, `ttft_ms` converted from seconds → ms) in `pricing_perf`, canonical `artificial-analysis` aliases in `aliases`, and a SHA-256-hashed `metadata_only` `PrimarySource` in `sources`.
   - Hardens `packages/cli/src/validator.ts` with **Pass `4q`** enforcing normalized semantic version pinning (`^v\d+(\.\d+)*$`), `[0, 100]` plausible bounds, and `-90d` release-date temporal sanity on `aa_intelligence` composites.
2. **Zod-Constrained LLM-Assisted Staging Extractor** ([llm-staging.ts](packages/pipeline/src/extractors/llm-staging.ts)) + `bun run extract` CLI:
   - Strictly optional `.env`-gated (`GEMINI_API_KEY` or `OPENROUTER_API_KEY`); exits `0` with structured `status: 'skipped_missing_env'` when keys are unset.
   - Supports **4 curated extraction presets** (`system_card`, `sec_footnote`, `usage_evidence`, `claim_audit`) deriving JSON Schemas directly from canonical Zod v4 schemas via native `z.toJSONSchema()` (zero new npm dependencies).
   - Routes deterministically to **Gemini (`POST .../v1beta/models/<model>:generateContent` with `x-goog-api-key` header + `responseMimeType: 'application/json'` + `responseJsonSchema`)** or **OpenRouter (`POST https://openrouter.ai/api/v1/chat/completions` with `Authorization: Bearer` + `response_format: { type: 'json_schema' }`)** through `HttpCacheClient` (date-partitioned `.cache/raw/`, SHA-256 content hashes, zero secret persistence).
   - Enforces **verbatim-quote grounding verification** (every extracted record must carry an `evidence_quote` checked programmatically against whitespace-normalized source text; ungrounded extractions are flagged in `extraction-audit.json` and `report.md`), **hard-clamps** system-card `EvalObservation.source_type` to `'self_reported'`, mechanically rejects `FORBIDDEN_CONTAMINATION_KEYS` & `.strict()` violations, and writes **exclusively to `staging/<run-id>/`** for mandatory human review before `bun run merge <run-id> --apply`.

---

## User Review Required

> [!IMPORTANT]
> **Approved `/grill-me` Design Decisions Locked Into This Plan**
> 1. **Artificial Analysis Reconciliation**: Reconcile strictly against existing canonical `models ∪ models_tier2` (no auto-minting), emit `aa_intelligence` (`composites`) + pricing/throughput/TTFT (`pricing_perf`) + `aliases` + `sources`, and enforce Pass `4q` semantic `index_version` pinning (`^v\d+(\.\d+)*$`) & `[0, 100]` bounds in `validator.ts`.
> 2. **LLM Extractor Presets & Guardrails**: Expose both programmatic API (`extractToStaging`) and `bun run extract` CLI with 4 presets (`system_card`, `sec_footnote`, `usage_evidence`, `claim_audit`), auto-routing Gemini (`x-goog-api-key`) / OpenRouter (`Authorization: Bearer`), verbatim-quote grounding verification, hard-clamped `self_reported` evals on system cards, and staging-only output (`staging/<run-id>/` + `extraction-audit.json`, never inside `stagedFiles` so `merge` never pollutes repo root).
> 3. **Zero-Secret Verification**: Keep `.env` unset during `P3.14`; verify graceful `skipped_missing_env` exit `0` across `bun run sync artificial-analysis`, `bun run sync --all`, and `bun run extract`, paired with comprehensive deterministic mock/fixture unit & integration suites (including secret-redaction scans across `.cache/raw/` and `staging/`).

---

## Architecture Overview

```mermaid
flowchart LR
  subgraph TierB["Optional .env Tier (Zero-Secret Safe)"]
    AA_ENV["ARTIFICIAL_ANALYSIS_API_KEY"] --> AA["artificial-analysis.ts\n(Adapter #33)"]
    LLM_ENV["GEMINI_API_KEY |\nOPENROUTER_API_KEY"] --> EX["llm-staging.ts\n(bun run extract)"]
  end

  AA -->|"GET ?page=1..N\nx-api-key header"| CACHE[".cache/raw/<provider>/<date>/\n(SHA-256, zero secret headers)"]
  EX -->|"POST JSON Schema\nx-goog-api-key / Bearer"| CACHE

  CACHE --> AA_NORM["Dual-Schema Parser +\nCanonical Model Reconciler +\nVersion Pinning (vX.Y)"]
  CACHE --> EX_NORM["Zod v4 Validation +\nEpistemic Clamps +\nVerbatim-Quote Verifier"]

  AA_NORM --> STAGE["staging/<run-id>/\nmanifest.json · report.md · tables/*.jsonl\nprisma-log.json · unresolved-aliases.json"]
  EX_NORM --> STAGE
  EX_NORM --> AUDIT["staging/<run-id>/extraction-audit.json\n(Human Review Only — Never Merged)"]

  STAGE -->|"Manual Review +\nbun run merge --apply"| DATA["data/ Canonical Tables\n+ validator Pass 4q"]
```

---

## Proposed Changes

### 1. Pipeline Rate-Limiter & Artificial Analysis API v2 Adapter (`packages/pipeline`)

#### [MODIFY] [rate-limiter.ts](packages/pipeline/src/rate-limiter.ts)
- Add polite default rate limits to `DEFAULT_PROVIDER_LIMITS`:
  - `'artificial-analysis': { minIntervalMs: 500, maxConcurrent: 1 }` (protects 1,000 req/day free tier)
  - `'gemini-api': { minIntervalMs: 1000, maxConcurrent: 1 }`
  - `'openrouter-llm': { minIntervalMs: 1000, maxConcurrent: 1 }`

#### [NEW] [artificial-analysis.ts](packages/pipeline/src/adapters/artificial-analysis.ts)
- Export `ARTIFICIAL_ANALYSIS_FREE_MODELS_URL = 'https://artificialanalysis.ai/api/v2/language/models/free'`.
- Export `normalizeIntelligenceIndexVersion(raw: string | number | null | undefined): string | null`:
  - Normalizes numeric `5.1` or string `"5.1"` / `"v5.1"` / `"V5.1.0"` → canonical lowercase `"v5.1"` / `"v5.1.0"`.
  - Rejects blank/malformed values (returns `null`, failing loudly or excluding unversioned composite rows so unpinned scores can NEVER enter `composites.jsonl`).
- Support **both verified AA v2 response field layouts** cleanly in one strict typed normalizer (`parseArtificialAnalysisModel`):
  - Evaluation score: `evaluations.intelligence_index ?? evaluations.artificial_analysis_intelligence_index`.
  - Pricing: `pricing.input_price_per_million ?? pricing.price_1m_input_tokens`, `pricing.output_price_per_million ?? pricing.price_1m_output_tokens`, `pricing.price_1m_cache_hit_tokens ?? pricing.cache_read_price_per_million` (dropping cached price if `> input` to satisfy Pass `4d`), and computing deterministic `blended_3to1_usd = (3 * in + out) / 4`.
  - Performance: `(performance_v3 ?? performance).median_output_tokens_per_second` → `throughput_tok_s` (must be `> 0`); `(performance_v3 ?? performance).median_time_to_first_token_seconds` → `ttft_ms = Math.round(sec * 1000 * 1000) / 1000` (must be `>= 0`).
- **Paginated Fetch Loop**:
  - Loops `page = 1` up to `Math.min(pagination.total_pages, maxPages)` (safety cap `maxPages = 25`), advancing while `pagination.has_more === true` or `page < pagination.total_pages`, using `ctx.http.fetch({ providerId: 'artificial-analysis', url, headers: { 'x-api-key': apiKey, Accept: 'application/json' }, slug: 'language-models-free-p' + page, extension: 'json' })`.
  - Records exact multi-page SHA-256 cache provenance; uses page-1 payload SHA-256 (or deterministic combined SHA-256 across all fetched pages) on the single daily `PrimarySource` (`src-artificial-analysis-v2-<YYYY-MM-DD>`, `storage_mode: 'metadata_only'`, `license_spdx: 'AA-API-Attribution'`).
- **Strict Canonical Model Reconciliation (`models ∪ models_tier2`)**:
  - 4-tier lookup: (1) existing alias for `artificial-analysis`, `openrouter`, `models-dev`, or `huggingface-hub` matching `slug` or `id`; (2) exact `${orgId}/${sanitizedSlug}`; (3) same-org compact normalized leaf; (4) same-org stripped leaf (`-instruct`/`-chat`/`-preview`/`-latest`/date suffix).
  - Unmatched models are NOT auto-minted: they are recorded via `ctx.aliases.recordUnresolved('model', 'artificial-analysis', slug)` (surfacing fuzzy candidate suggestions in `unresolved-aliases.json`) and `ctx.prisma.recordExcluded('unmatched_canonical_model', 1)`.
  - Matched models emit:
    - `composites`: `point_id: sanitizeSlug('comp-aa-' + version + '-' + modelId + '-' + observedAt)`, `index_id: 'aa_intelligence'`, `index_version: pinnedVersion`, `value`, `elicitation_mode: null`, `observed_at`, `source_id`.
    - `pricing_perf` (when any pricing, throughput, or TTFT field is non-null): `point_id: sanitizeSlug('price-aa-' + modelId + '-' + observedAt)`, `provider_host: 'artificial-analysis'`, `observed_at`, `price_input_per_m_usd`, `price_output_per_m_usd`, `price_cached_input_per_m_usd`, `blended_3to1_usd`, `throughput_tok_s`, `ttft_ms`, `is_dynamic_sentinel: false`, `source_id`.
    - `aliases`: `{ canonical_id, entity_type: 'model', provider_id: 'artificial-analysis', external_id: slug }`.
  - Respects `observed_at` vs. `release_date` (`>= -90d` temporal guard) so pre-release anomalies are cleanly excluded rather than breaking Pass `4d`/`4q`.
  - Declares `requiredEnvVars: ['ARTIFICIAL_ANALYSIS_API_KEY']` so `runAdapter()` returns `{ status: 'skipped_missing_env', missingEnvVars: ['ARTIFICIAL_ANALYSIS_API_KEY'] }` with exit `0` whenever the key is absent.

---

### 2. LLM-Assisted Structured Staging Extractor (`packages/pipeline`)

#### [NEW] [llm-staging.ts](packages/pipeline/src/extractors/llm-staging.ts)
- **Supported Presets (`ExtractionPreset`)**:
  1. `system_card`: extracts `{ evals, compute, usage_evidence, claim_audits }` from a lab system/model card or technical report.
     - **Hard Epistemic Clamps**: forces every extracted `evals` row to `source_type: 'self_reported'`; strips/rejects any key in `FORBIDDEN_CONTAMINATION_KEYS` via `EvalObservationSchema.strict()`.
  2. `sec_footnote`: extracts `{ corporate_financials, structured_financing_deals }` from SEC 10-K / 10-Q footnotes (leases, SPVs/VIEs, ASC 810/842/606/280, depreciation useful life).
  3. `usage_evidence`: extracts `{ usage_evidence }` from publisher licensing announcements, EU AI Act training summaries, or court filings (`E1`–`E4`, enforcing `E4` quarantine).
  4. `claim_audit`: extracts `{ claim_audits }` from dated public quantitative capability, timeline, or economic forecasts.
- **Zod v4 JSON Schema Envelope & Verbatim-Quote Grounding**:
  - For each preset, wraps every target table item in a strict extraction envelope:
    ```ts
    z.object({
      record: TargetRecordSchema,
      verbatim_quote: z.string().min(8),
      confidence: z.enum(['high', 'medium', 'low']),
      reviewer_notes: z.string().nullable().default(null)
    })
    ```
  - Generates the wire JSON Schema directly via `z.toJSONSchema(presetEnvelopeSchema, { unrepresentable: 'any' })` with recursive post-processing (`sanitizeJsonSchemaForProvider`) so strict structured-output APIs (both Gemini `responseJsonSchema` and OpenRouter `json_schema`) accept it cleanly without unsupported JSON Schema draft keywords (`$schema`, `propertyNames`, etc.).
  - Runs **`verifyVerbatimQuote(sourceText, quote)`**: normalizes whitespace/smart-quotes/hyphens and verifies whether the exact snippet (or a ≥85% token-overlap contiguous window when minor line-wrap hyphenation occurs) exists in `sourceText`.
  - Categorizes each extracted row as `grounded_exact`, `grounded_normalized`, or `ungrounded_needs_review` — flagging all ungrounded items prominently in `staging/<run-id>/extraction-audit.json` and appending a **Human Review Grounding Audit** section to `staging/<run-id>/report.md`!
- **Provider Resolution & Zero-Secret Graceful Skip**:
  - `resolveLlmProvider(preferred: 'auto' | 'gemini' | 'openrouter', env)`:
    - `'auto'`: prefers `GEMINI_API_KEY` (`gemini-2.5-flash` default), falls back to `OPENROUTER_API_KEY` (`google/gemini-2.5-flash` default).
    - If required key(s) are unset/blank, returns `{ status: 'skipped_missing_env', missingEnvVars: [...] }` (ZERO error thrown, CLI exits `0` cleanly).
  - **Zero-Secret Request Headers**:
    - Gemini: `POST https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent` with header `x-goog-api-key: apiKey` (NEVER `?key=` in URL!) and `generationConfig: { temperature: 0, responseMimeType: 'application/json', responseJsonSchema }`.
    - OpenRouter: `POST https://openrouter.ai/api/v1/chat/completions` with headers `Authorization: Bearer ${apiKey}`, `HTTP-Referer`, `X-Title`, and `temperature: 0`, `response_format: { type: 'json_schema', json_schema: { name: ..., strict: false, schema } }`.
  - Handles raw markdown code-fence stripping if a model wraps JSON in ```` ```json ... ``` ````, strictly parses against the preset Zod schema, injects canonical `source_id` (and emits a `metadata_only` `PrimarySource` row if `--source-url` / `--source-title` are provided or references an existing `--source-id`), and routes validated records through **`stageRun()`** into `staging/<run-id>/` alongside a `PrismaScreeningLog` (`paper_id` derived from preset).
  - Writes `staging/<run-id>/extraction-audit.json` directly into the run directory (NOT via `stagedFiles`) so `bun run merge <run-id> --apply` ONLY merges canonical `tables/*.jsonl` after human review.
  - Enforces safe input-size bounding (default max `120,000` chars with clear truncation notice recorded in `extraction-audit.json`) and strictly blocks proprietary `full_markdown_snapshot` staging unless license is in `PERMISSIVE_LICENSE_SET`.

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Import and register `artificialAnalysisAdapter` in `ADAPTER_REGISTRY` (`33` adapters total).
- Export `./adapters/artificial-analysis.ts` and `./extractors/llm-staging.ts`.

---

### 3. Validator Pass `4q` & CLI `bun run extract` Surface (`packages/cli` + root `package.json`)

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
- Add **Pass `4q`** inside `validateDataset()` (extending Pass `4f` / composites invariants):
  - For any `composites` row with `index_id === 'aa_intelligence'`:
    1. Enforce normalized semantic version pinning: `index_version` MUST match `/^v\d+(?:\.\d+)*$/` (e.g., `v5.1`, `v4.0`), preventing unversioned or unpinned scores from mixing across incompatible AA Intelligence Index major methodologies.
    2. Enforce plausible composite bounds `value >= 0 && value <= 100`.
    3. Enforce the standard `-90d` release-date temporal guard against `modelReleaseById` (matching `epoch_eci` and `lmarena_*`).

#### [MODIFY] [index.ts](packages/cli/src/index.ts) & [package.json](package.json)
- Add `extract` CLI command (`bun run extract`) supporting:
  - `bun run extract --input <file-path> --preset <system_card|sec_footnote|usage_evidence|claim_audit> --source-id <id> [--provider auto|gemini|openrouter] [--model <id>] [--run-id <id>] [--dry-run] [--offline]`
  - `bun run extract --list-presets` (prints all 4 presets, target tables, epistemic clamps, and current `.env` provider readiness without needing any keys).
  - When `GEMINI_API_KEY` and `OPENROUTER_API_KEY` are both unset, prints `[SKIP] llm-staging: missing env var(s) GEMINI_API_KEY or OPENROUTER_API_KEY` and exits `0` cleanly!
- Register `"extract": "bun packages/cli/src/index.ts extract"` in root [package.json](package.json) and update `printUsage()` in `packages/cli/src/index.ts`.

---

### 4. Comprehensive Deterministic Tests & Living Documentation

#### [NEW] [artificial-analysis.test.ts](packages/pipeline/test/artificial-analysis.test.ts)
- **Zero-key graceful skip**: `runAdapter(artificialAnalysisAdapter, { env: {} })` returns `status: 'skipped_missing_env'` with `missingEnvVars: ['ARTIFICIAL_ANALYSIS_API_KEY']` and `listAdapters({})` shows `ready: false`.
- **Paginated dual-schema ingestion**: mocks 2 pages of `GET /api/v2/language/models/free?page=1..2` mixing both verified v2 shapes (`performance_v3` + `input_price_per_million` on page 1, `performance` + `price_1m_input_tokens` on page 2), verifying:
  - `intelligence_index_version: 5.1` normalizes to `'v5.1'` across every `aa_intelligence` composite row.
  - Known canonical models reconcile cleanly into `composites`, `pricing_perf` (`throughput_tok_s`, `ttft_ms`, `blended_3to1_usd`), and `aliases`.
  - Unknown vendor slugs are NOT auto-minted into `models_tier2`, are logged to `unresolved-aliases.json`, and satisfy PRISMA zero-diff accounting.
  - `cached > input` prices are nulled safely rather than violating Pass `4d`; unversioned payloads are cleanly rejected.
  - `401` and `429 Retry-After` behavior behaves deterministically.
  - **Secret-redaction audit**: scans EVERY file written inside `.cache/raw/` and `staging/` to assert the fake API key string appears `0` times on disk.
  - **Offline cache replay**: re-running in `mode: 'offline'` yields identical row counts & hashes with `0` network calls.

#### [NEW] [llm-staging.test.ts](packages/pipeline/test/llm-staging.test.ts)
- **Zero-key graceful skip**: returns `status: 'skipped_missing_env'` cleanly when neither `GEMINI_API_KEY` nor `OPENROUTER_API_KEY` is set.
- **Gemini structured extraction (`system_card` preset)**:
  - Verifies request uses `x-goog-api-key` header (NOT `?key=` in URL!) and valid sanitized `responseJsonSchema`.
  - Verifies hard epistemic clamp forces `source_type: 'self_reported'` even if the mocked LLM attempts to return `source_type: 'independent'`.
  - Verifies `EvalObservationSchema.strict()` rejects contamination keys (`raw_prompt`, `gold_answer`).
  - Verifies verbatim-quote grounding classifies exact matches as `grounded_exact` and fabricated quotes as `ungrounded_needs_review` in `staging/<run-id>/extraction-audit.json` and `report.md`.
- **OpenRouter structured extraction (`sec_footnote`, `usage_evidence`, `claim_audit` presets)**:
  - Verifies `Authorization: Bearer` routing, markdown code-fence stripping, `E4` quarantine handling, and staging-only writes (`data/` completely untouched, `extraction-audit.json` omitted from `stagedFiles` so `merge` ignores it).
- **Secret-redaction audit**: scans all files in `.cache/raw/` and `staging/` to verify neither mock `GEMINI_API_KEY` nor mock `OPENROUTER_API_KEY` ever touches disk.

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add unit tests for validator **Pass `4q`** verifying:
  - Valid `aa_intelligence` row with `index_version: 'v5.1'` and `value: 74.2` passes.
  - Unpinned `index_version: 'latest'` or `'5.1'` (missing `v` prefix) fails Pass `4q`.
  - Out-of-bounds `value: 145` or pre-release `observed_at` (`>90d` before model release) fails Pass `4q`.

#### [MODIFY] Living Docs (`AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`)
- Update `AGENTS.md` Sec 5 (`bun run extract`) and Sec 6 (`P3.14` verified Artificial Analysis API v2 pagination/version-pinning/dual-schema & zero-secret header quirks).
- Update `ATTRIBUTION.md` with the verified Artificial Analysis API v2 Tier-B attribution note.
- Check off **`P3.14`** `[x]` in `ROADMAP.md` (`Phase 3: 14 / 14 — Complete!`, `Total: 31 / 114`, `Next: P4.01`) and update `walkthrough.md`.

---

## Verification Plan

### Automated Tests
1. `bun run sync --list` — confirm `artificial-analysis` appears as Adapter `#33` with `ready: no` and `missing_env: ARTIFICIAL_ANALYSIS_API_KEY`.
2. `bun run sync artificial-analysis` — confirm `[SKIP] artificial-analysis: missing env var(s) ARTIFICIAL_ANALYSIS_API_KEY` with exit code `0`.
3. `bun run extract --list-presets` — confirm all 4 presets and `.env` readiness print cleanly with exit code `0`.
4. `bun run extract --input content/corpora/wave3-computer-use-telemetry.md --preset claim_audit --source-id src-arxiv-2404-07972 --dry-run` — confirm graceful `[SKIP]` with exit code `0` when keys are unset.
5. `bun test packages/pipeline/test/artificial-analysis.test.ts packages/pipeline/test/llm-staging.test.ts packages/cli/test/pipeline.test.ts` — verify all new mock, grounding, Pass `4q`, offline replay, and secret-redaction tests pass.
6. `bun run ci` — full workspace gate (`typecheck && lint && test && validate && build:db && export:parquet`) MUST exit `0`.

### Manual Verification
- Inspect a generated test staging `report.md` and `extraction-audit.json` output to verify human reviewers get clear side-by-side extracted records + verbatim source quotes + grounding flags before ever invoking `bun run merge <run-id> --apply`.
- Confirm `git status -s` shows zero leaked `.env`, zero leftover `staging/` directories, and strictly scoped `P3.14` changes (no `git commit` or `git push`).

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
