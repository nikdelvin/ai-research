# Implementation Plan — `P4.25` (Build Lab-Claim & Anti-Hype Audit Ledger (`claim-audits.jsonl`))

## Goal Description
Objectively audit dated quantitative claims from **OpenAI, Anthropic, Google DeepMind, Meta AI, and xAI** across **`Δ_hype`**, **Selective Reporting ("File-Drawer") Bias**, **scaffold and hidden test-time compute (TTC) cost inflation**, **contamination vs. holdout drops**, **retrospective timeline accuracy**, **economic/deployment claims**, **safety/RSP commitments**, and **training-data disclosures** — strictly enforcing zero ad hominem, mandatory primary citations, balanced epistemic verdicts (`verified` and `partially_verified` control claims alongside `inflated_or_cherrypicked`, `falsified`, `unverifiable`, and `pending`), and steelmanned counter-evidence on every row.

Keep the **`55`-table manifest**, line 1 of `data/audits/claim-audits.jsonl` (**`claim-tesla-optimus-20k-week`**, byte-for-byte untouched for `append_only` immutability; deferred to `P5.03`), **`security_audits` (`0` rows, `P4.26`–`P4.31`)**, **`forecasts` (`0` rows, `P4.32`)**, **`real_world_rcts` (`42` rows)**, **`blockers` count (`13`)**, **`regimes` count (`5`)**, and **`cross_ring_mechanisms` count (`6`)** strictly untouched.

**`ROADMAP.md` & `SPEC.md` §10.1 / §11 Completion Gate**: Extend `ClaimAuditRecordSchema` additively (`8` nullable/defaulted fields + `ClaimAuditRecordInput` + manifest nullable FKs & FTS5), append **`35–40` verbatim-verified symmetric 5-lab rows** (`1 → 36–41` total, `>= 6` claims each for `openai`, `anthropic`, `google-deepmind`, `meta-ai`, `xai`), reuse canonical `sources.jsonl` IDs + live-cache `~15–22` new `metadata_only` `PrimarySource` entries (`prisma_logs: 75 → 76`), ship Validator **Pass `4ad`** (`6` invariants + negative tests), SQLite view **`#46 v_claim_audits`** (`viewsWritten.length: 46 → 47`), and zero-dep Phase 4 gate engine **`packages/cli/src/claim-auditor.ts`** (**`bun run audit-claims [--json]`** + tests), author 8-section **`content/audits/frontier-lab-claim-audits.md`**, enrich `blk/verification-gap` (`5/5`) and `mech-founder-concentration-governance-drift`, append Paper VIII **Finding #60** (`59 → 60`), update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark **`P4.25` `[x]`** in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.25-Q1` (Additive Schema, FKs/FTS5 & Legacy Preservation)**: Keep `DATASET_MANIFEST.length === 55`, keep `claim_audits` `append_only` (`staging.ts:74`), and leave line 1 (`claim-tesla-optimus-20k-week`) byte-for-byte untouched. Extend `ClaimAuditRecordSchema` (`packages/schema/src/audits.ts`) additively with `8` nullable/defaulted fields (`audit_dimension`, `metric_unit`, `linked_model_id`, `linked_benchmark_id`, `independent_source_id`, `evidence_tier`, `resolution_evaluated_at`, `counter_evidence_summary`), export `ClaimAuditRecordInput = z.input<typeof ClaimAuditRecordSchema>`, add nullable manifest FKs (`linked_benchmark_id → benchmarks`, `independent_source_id → sources`) and FTS5 `searchFields` on `claim_audits` in `manifest.ts`, and preserve 100% compatibility with `packages/pipeline/src/extractors/llm-staging.ts` (`z.toJSONSchema()`).
- **`P4.25-Q2` (Symmetric 5-Lab Scope & Step Boundaries)**: Append `35–40` dated, primary-cited `append_only` rows (`1 → 36–41` total) symmetrically spanning all `5` frontier labs (`>= 6` each for `openai`, `anthropic`, `google-deepmind`, `meta-ai`, `xai`), all `5` `claim_type`s (`benchmark`, `timeline_forecast`, `economic_impact`, `safety_rsp`, `data_disclosure`), all `8` `audit_dimension`s, and balanced outcomes (`verified` and `partially_verified` control claims alongside `inflated_or_cherrypicked`, `falsified`, `unverifiable`, and `pending`). Every figure verbatim-verified in Tick 2 from live SQLite or live-cached primary sources. Leave `security_audits` (`0`, `P4.26–P4.31`), `forecasts` (`0`, `P4.32`), and `claim-tesla-optimus-20k-week` (`P5.03`) untouched.
- **`P4.25-Q3` (Exact-Version `Δ_hype`, Epoch MCQ Quarantine & File-Drawer Math)**: Join live `evals` strictly on `(model_id, benchmark_id, benchmark_version)`; quarantine Epoch AI's legacy chance-adjusted MCQ rows (`src-epoch-benchmark-data-2026-12-24` + `harness_name = 'lab-self-report'` on `winogrande`, `mmlu`, `arc-challenge`, `hellaswag`, `piqa`, `openbookqa`, `bbh`) into `scaleMismatchQuarantinedPairs`; enforce `|hype_delta - (self_reported_value - independent_value)| <= 0.05` on additive curated claims (`null` on non-additive ratios/qualitative claims; zero cross-unit pooling); compute cohort-controlled File-Drawer Bias asymmetry on `2024+` models with `>= 5` independent benchmarks separating lab omission from upstream ingestion gaps; compute within-model scaffold/TTC cost multipliers (`max_cost / min_cost`) and matched-model holdout drops separating difficulty step-ups from contamination.
- **`P4.25-Q4` (Validator Pass `4ad`, SQLite View `#46` & `audit-claims` CLI)**: Ship Pass `4ad` (`6` invariants + negative tests in `pipeline.test.ts`), SQLite view `#46 v_claim_audits` (`viewsWritten.length: 46 → 47`, joining `orgs`, primary & independent `sources`, and `benchmarks`, with SQL `COALESCE` defaults for legacy Tesla row), and zero-dep `packages/cli/src/claim-auditor.ts` (`bun run audit-claims [--json]` + `claim-auditor.test.ts`, strict `0` `NaN`/`Infinity` and zero cross-unit pooled mean guards).
- **`P4.25-Q5` (Sources, 8-Section Dossier, Blocker/Mechanism Sync & Finding #60)**: Reuse canonical `sources.jsonl` IDs + live-cache `~15–22` new `metadata_only` `PrimarySource` entries under `.cache/raw/claim-audits/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/Cloudflare/paywall hosts, ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) + `1` `PrismaScreeningLog` (`75 → 76`). Author 8-section `content/audits/frontier-lab-claim-audits.md`, enrich `blk/verification-gap` (`5/5`) and `mech-founder-concentration-governance-drift` (preserving YAML comments), append Paper VIII **Finding #60** (`59 → 60`), update `ATTRIBUTION.md`, `AGENTS.md` §5/§6, and mark `P4.25` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Zero Ad Hominem & Bidirectional Balance**: Audit *dated quantitative claims* against verifiable criteria — never partisan commentary. Every non-legacy row MUST include a steelmanned `counter_evidence_summary`, and every lab includes balanced verdicts (including `verified` / `partially_verified` control claims).
  - **EEE Anti-Contamination**: Aggregate benchmark scores, claim text summaries, and verification metadata ONLY — zero raw prompts, test items, or answer keys.
  - **Zero Synthetic SHAs & Non-Bypass Rule**: Prefer open archives (arXiv, OpenAlex CC0, GitHub/HF/LMArena public pages, SEC EDGAR, public court dockets). Record real SHA-256 for bytes cached under `.cache/raw/claim-audits/<YYYY-MM-DD>/`, or honest `content_sha256: null` on WAF-403/Cloudflare/paywall lab blogs. NEVER bypass Cloudflare, CAPTCHAs, proof-of-work gates, or paywalls.
  - **Append-Only Immutability**: `packages/pipeline/src/staging.ts:74` locks `claim_audits: 'append_only'`. Line 1 of `data/audits/claim-audits.jsonl` (`claim-tesla-optimus-20k-week`) MUST remain byte-for-byte unchanged.
- **Verified Existing Canonical `sources.jsonl` IDs (MUST Reuse — Zero Duplication)**:
  - *System cards & lab blogs*: `src-system-card-openai-o3-2025`, `src-system-card-openai-o1-2024`, `src-system-card-gpt-4o-2024`, `src-system-card-openai-gpt-5-2`, `src-system-card-claude-4-2025`, `src-model-card-claude-3-5-sonnet-2024`, `src-lab-blog-google-deepmind-gemini-2-5-pro-mar-2025`, `src-lab-blog-google-deepmind-gemini-3-pro`, `src-lab-blog-google-deepmind-gemini-3-1-pro`, `src-lab-blog-meta-ai-llama-4-behemoth-preview`, `src-hf-card-meta-ai-llama-4-maverick`, `src-lab-blog-xai-grok-3`, `src-lab-blog-xai-grok-4`.
  - *Independent leaderboards & evaluations*: `src-arc-prize-v1-2026-12-21`, `src-arc-prize-v2-2026-12-21`, `src-epoch-benchmark-data-2026-12-24`, `src-swebench-leaderboards-2026-12-24`, `src-tbench-2-0-2026-12-24`, `src-osworld-verified-2026-12-24`, `src-metr-horizon-v1-0-2026-12-24`, `src-metr-oss-dev-rct-early-2025`.
  - *Legal, data, scientific & infra corroboration*: `src-e3-bartz-v-anthropic-ndcal-2025-2026`, `src-e3-reddit-v-anthropic-sf-2025`, `src-e2-xai-grok-x-data-policy-2024`, `src-selc-xai-southaven-suit-2026`, `src-discovery-leeman-2024-alab-critique`, `src-discovery-cheetham-2024-gnome-critique`, `src-discovery-novikov-2025-alphaevolve`, `src-discovery-jumper-2021-alphafold2`.
- **Verified Codebase & Upstream Quirks**:
  - **Exact `org_id` values**: Meta is **`meta-ai`** (NOT `meta`); Google DeepMind is `google-deepmind`; OpenAI is `openai`; Anthropic is `anthropic`; xAI is `xai`.
  - **Epoch MCQ Scale Mismatch**: `src-epoch-benchmark-data-2026-12-24` + `harness_name = 'lab-self-report'` stores chance-adjusted `(acc - chance) / (1 - chance)` accuracy on 7 legacy MCQ benchmarks (`bench/winogrande`, `bench/mmlu`, `bench/arc-challenge`, `bench/hellaswag`, `bench/piqa`, `bench/openbookqa`, `bench/bbh`). MUST quarantine separately in `claim-auditor.ts`.
  - **Cross-Version Benchmark IDs**: `bench/osworld-verified` mixes `v1`/`v1-raw`/`verified`/`v2` and `bench/terminal-bench` mixes `1.0`/`2.0`/`v2` — exact `(model_id, benchmark_id, benchmark_version)` joins are mandatory.
  - **`llm-staging.ts` Structured-Output Compatibility**: `packages/pipeline/src/extractors/llm-staging.ts` wraps `ClaimAuditRecordSchema` in `z.toJSONSchema()` (`claim_audit` and `system_card` presets) — all 8 additive fields MUST stay `.nullable().default(null)` and `packages/pipeline/test/llm-staging.test.ts` MUST pass unchanged.
  - **`pipeline.test.ts:131`**: Currently locks `expect(dbResult.viewsWritten.length).toBe(46)` → bump to **`47`**.
  - **Code Style & YAML Preservation**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix. Preserve all YAML comments in `data/registries/blockers.yaml` and `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Additive Schema, Manifest FKs & FTS5 (`packages/schema`)

#### [MODIFY] `packages/schema/src/audits.ts`
- Export `ClaimAuditDimensionSchema = z.enum(['delta_hype_benchmark', 'selective_reporting_file_drawer', 'scaffold_or_ttc_inflation', 'contamination_or_holdout_drop', 'timeline_forecast_accuracy', 'economic_or_deployment_claim', 'safety_rsp_commitment', 'training_data_disclosure'])`.
- Extend `ClaimAuditRecordSchema` additively with `8` nullable/defaulted fields:
  - `audit_dimension`: `ClaimAuditDimensionSchema.nullable().default(null)`
  - `metric_unit`: `z.string().min(1).nullable().default(null)`
  - `linked_model_id`: `NamespacedIdSchema.nullable().default(null)`
  - `linked_benchmark_id`: `NamespacedIdSchema.nullable().default(null)`
  - `independent_source_id`: `SlugIdSchema.nullable().default(null)`
  - `evidence_tier`: `EvidenceTierSchema.nullable().default(null)`
  - `resolution_evaluated_at`: `IsoDateSchema.nullable().default(null)`
  - `counter_evidence_summary`: `z.string().min(10).nullable().default(null)`
- Export `export type ClaimAuditRecordInput = z.input<typeof ClaimAuditRecordSchema>` alongside `ClaimAuditRecord`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- On `claim_audits` entry (lines `844–854`), add nullable FKs:
  - `{ field: 'linked_benchmark_id', targetTable: 'benchmarks', nullable: true }`
  - `{ field: 'independent_source_id', targetTable: 'sources', nullable: true }`
- Add FTS5 `searchFields`:
  - `title: 'claim_summary'`
  - `body: ['issuer_org_id', 'claim_type', 'audit_dimension', 'verification_status', 'counter_evidence_summary']`

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add tests verifying: (1) legacy 13-field `claim-tesla-optimus-20k-week` row parses cleanly with all 8 new fields defaulting to `null`; (2) full 21-field rows parse cleanly across `verified`, `partially_verified`, `inflated_or_cherrypicked`, `falsified`, `unverifiable`, and `pending`; (3) invalid `audit_dimension` or short `counter_evidence_summary` (`< 10` chars) rejects.
- Re-run `packages/pipeline/test/llm-staging.test.ts` to confirm zero regressions in `z.toJSONSchema()` output.

---

### Component 2 — Validator Pass `4ad`, SQLite View `#46 v_claim_audits` & CLI Engine `audit-claims` (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ad`** immediately after Pass `4ac` enforcing `6` invariants on `parsed.claim_audits`:
  1. **Model Existence (`models ∪ models_tier2`)**: when `linked_model_id !== null`, require existence in `pkIndex.models` OR `pkIndex.models_tier2`.
  2. **`hype_delta` Arithmetic Parity**: when `self_reported_value !== null && independent_value !== null && hype_delta !== null`, require `Math.abs(hype_delta - (self_reported_value - independent_value)) <= 0.05`.
  3. **Resolved-Claim Grounding & Chronology**: when `verification_status` is in `['verified', 'partially_verified', 'inflated_or_cherrypicked', 'falsified']`, require `methodology_caveats.length >= 1`; for non-legacy rows (`claim_id !== 'claim-tesla-optimus-20k-week'`), also require `independent_source_id !== null` AND `resolution_evaluated_at !== null && resolution_evaluated_at >= published_at`.
  4. **Non-Legacy Structured Completeness**: for `claim_id !== 'claim-tesla-optimus-20k-week'`, require non-null `audit_dimension`, `metric_unit`, `evidence_tier`, and `counter_evidence_summary` (preserving untouched legacy row line 1).
  5. **Transformer Epoch Chronology Guard**: require `published_at >= '2017-01-01'`.
  6. **Pending Anchor Guard**: when `verification_status === 'pending'`, require `target_date !== null || methodology_caveats.length > 0`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `45` existing SQL views untouched.
- Append SQL view **`#46 v_claim_audits`** (`viewsWritten.length: 46 → 47`) joining `claim_audits c`, `orgs o ON o.id = c.issuer_org_id`, `sources ps ON ps.source_id = c.source_id`, `LEFT JOIN sources isrc ON isrc.source_id = c.independent_source_id`, and `LEFT JOIN benchmarks b ON b.id = c.linked_benchmark_id`:
  - Read-only `COALESCE` projection for untouched legacy `claim-tesla-optimus-20k-week`: `audit_dimension → 'timeline_forecast_accuracy'`, `metric_unit → 'units_per_year'`, `evidence_tier → 'E2_DISCLOSED_QUALITATIVE'`.
  - Derived columns: `computed_ratio_self_to_ind` (`CASE WHEN c.self_reported_value IS NOT NULL AND c.independent_value IS NOT NULL AND c.independent_value != 0 THEN ROUND(c.self_reported_value / c.independent_value, 4) ELSE NULL END`), `is_resolved` (`CASE WHEN c.verification_status IN ('verified','partially_verified','inflated_or_cherrypicked','falsified') THEN 1 ELSE 0 END`), `issuer_org_name`, `primary_source_url`, `primary_source_sha256`, `independent_source_url`, `independent_source_sha256`, `benchmark_name`.
  - Deterministic ordering: `ORDER BY c.issuer_org_id ASC, c.published_at DESC, c.claim_id ASC`.

#### [NEW] `packages/cli/src/claim-auditor.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `ecological-validity.ts` and `automation-demand.ts`.
- Constants & pure exported functions + `auditClaims(dbPath)`:
  - `EPOCH_CHANCE_ADJUSTED_MCQ_BENCHMARKS = new Set(['bench/winogrande', 'bench/mmlu', 'bench/arc-challenge', 'bench/hellaswag', 'bench/piqa', 'bench/openbookqa', 'bench/bbh'])`
  - `FRONTIER_LAB_ORG_IDS = ['openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai'] as const`
  1. `summarizeClaimLedger(rows)` — counts by `issuer_org_id`, `claim_type`, `audit_dimension`, `verification_status`, and `evidence_tier`, with explicit **zero cross-unit pooled `hype_delta` mean**.
  2. `computeExactVersionDeltaHype(evalRows)` — strictly matches `(model_id, benchmark_id, benchmark_version)` between `self_reported` and `independent`/`reproduced`; separates Epoch AI chance-adjusted MCQ `lab-self-report` pairs into `scaleMismatchQuarantinedPairs` (with quarantine count & example rows) and returns clean `validMatchedPairs` + per-org summary (median/min/max/count).
  3. `computeFileDrawerBias(rows)` — cohort-controlled `2024+` models with `>= 5` independent benchmarks: per-org self-report coverage/omission ratios AND within-benchmark percentile asymmetry diagnostic on models with `>= 1` self-reported eval, flagging upstream-coverage caveat explicitly.
  4. `computeScaffoldAndTtcInflation(evalRows)` — within-model `(model_id, benchmark_id)` pairs with `>= 2` variants and `score_spread_pp >= 8`, computing exact `min_score`, `max_score`, `score_spread_pp`, `min_cost_usd`, `max_cost_usd`, `cost_multiplier_x`.
  5. `computeHoldoutAndContaminationDrops(evalRows)` — matched-model pairs for `ARC-AGI-1 → ARC-AGI-2`, `FrontierMath T1–3 → T4`, `SWE-bench Verified → Full`, and `MMLU → MMLU-Pro`, computing delta pp and tagging interpretation (`difficulty_step_up_and_or_ood` vs. `contamination_plus_difficulty`).
  6. `0` `NaN`/`Infinity` recursive guard across entire serialized output.

#### [NEW] `packages/cli/test/claim-auditor.test.ts`
- Pure unit tests: Epoch MCQ quarantine isolation (fake `-64.08pp` lands strictly in `scaleMismatchQuarantinedPairs`, NEVER in `validMatchedPairs`), exact-version mismatch prevention (`OSWorld` `verified` vs. `v2` never paired), zero cross-unit pooled `hype_delta` mean contract, File-Drawer percentile asymmetry edge cases, `cost_multiplier_x` zero-cost safety (`null`, never `Infinity`).
- Live SQLite tests: `v_claim_audits` row count `>= 36`, all `5` frontier labs `>= 6` rows each, all `5` `claim_type`s & all `8` `audit_dimension`s populated, balanced outcomes (`verified >= 3`, `partially_verified >= 4`, `inflated_or_cherrypicked >= 5`, `falsified >= 2`), untouched legacy `claim-tesla-optimus-20k-week` projected via SQL `COALESCE`, `0` `NaN`/`Infinity`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Bump `expect(dbResult.viewsWritten.length).toBe(46)` → **`47`** (line `131`).
- Add `v_claim_audits.json` assertions (`length >= 36`, all `5` frontier labs `>= 6`, untouched `claim-tesla-optimus-20k-week` projected with `audit_dimension === 'timeline_forecast_accuracy'`).
- Add **Pass `4ad` negative validator tests** verifying hard failure on: (1) dangling `linked_model_id`, (2) `hype_delta` mismatch (`> 0.05`), (3) resolved non-legacy claim missing `independent_source_id` or `resolution_evaluated_at < published_at`, (4) non-legacy row missing `audit_dimension` or `counter_evidence_summary`, (5) `published_at < '2017-01-01'`, (6) `pending` claim with `target_date: null` and empty `methodology_caveats`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `audit-claims [--json]` printing structured 5-lab claim summary, clean vs. quarantined `Δ_hype`, File-Drawer asymmetry, top scaffold/TTC cost-inflation spreads, and matched-model holdout drops (full JSON on `--json`), and update CLI help header.
- Add `"audit-claims": "bun packages/cli/src/index.ts audit-claims"` to `package.json`.

---

### Component 3 — Primary Sources, Canonical `claim-audits.jsonl` (`+35–40` Rows), 8-Section Dossier, Blockers/Mechanisms, Finding #60 & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse all existing canonical `source_id`s listed under Guardrails above (`0` duplicates).
- Live-fetch & cache `~15–22` new `metadata_only` `PrimarySource` entries under `.cache/raw/claim-audits/<YYYY-MM-DD>/` (real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/Cloudflare/paywall hosts, ZERO bypass, ZERO `404`s, ZERO Grade-D bare-root URLs) covering primary independent audit corroborations (e.g., LMArena Llama 4 Maverick experimental-variant disclosure, Epoch AI FrontierMath OpenAI funding/access disclosure & contamination notes, OpenAI/Anthropic/DeepMind/Meta/xAI public RSP/FSF/timeline statements and independent evaluations, Meta Llama 4 / xAI Grok 3–4 launch claims, Anthropic RSP v2/v3 & Bartz/Reddit records, Google DeepMind Gemini 1.5/2.5/3 & GNoME/AlphaEvolve follow-ups).
- Emit `1` `PrismaScreeningLog` (`75 → 76`) recording exact identified/deduplicated/screened/excluded/included counts and WAF `null`-SHA disclosures.

#### [MODIFY] `data/audits/claim-audits.jsonl`
- Preserve line 1 (`claim-tesla-optimus-20k-week`) **byte-for-byte**.
- Append **`35–40` verbatim-verified rows** (`1 → 36–41` total), **`>= 6` per frontier lab** (`openai`, `anthropic`, `google-deepmind`, `meta-ai`, `xai`), covering all `5` `claim_type`s and all `8` `audit_dimension`s, with balanced outcomes (including `verified` and `partially_verified` controls):
  - **OpenAI (`7–8` claims)**: `o3` `ARC-AGI-1` preview/GA vs. `ARC-AGI-2` holdout & TTC cost, `o3` `FrontierMath` disclosure/funding + T1–3 vs. T4 gap, `o3` `OSWorld` native vs. `Agent S2.5` scaffold amplification, `gpt-4o-2024-05` `SWE-bench Verified` self vs. independent scaffold spread, `gpt-5.2` `ARC-AGI-2` TTC cost inflation (`476.6×`), `gpt-4`/`o1` or `2025` coding-agent timeline claim vs. `METR` early-2025 RCT, `verified`/`partially_verified` `o3` `MATH`/OpenAI API `80%` price cut or `GPT-4o` milestone accuracy, OpenAI Preparedness Framework / training-data disclosure audit.
  - **Anthropic (`7–8` claims)**: `claude-4-sonnet` `Terminal-Bench 1.0` self vs. independent spread (`+30.15pp`), `claude-opus-4.6` `Terminal-Bench 2.0` self vs. independent spread (`+15.95pp`), `claude-opus-5` `OSWorld` `verified` vs. `v2` version-shift caveat, `claude-sonnet-5` `Terminal-Bench` TTC cost inflation (`44.9×`), Anthropic CEO March 2025 "90% of code written by AI in 3–6 months" timeline vs. `METR` / empirical software audits, `verified` `Claude 3.5 Sonnet`/`Opus 4` `HarmBench` refusal leadership (`~98%`) or `METR` horizon scaling, RSP/ASL-3 safety commitment review, `Bartz v. Anthropic` / `Reddit v. Anthropic` training-data disclosure record (`E3`).
  - **Google DeepMind (`7–8` claims)**: `gemini-3.1-pro` `Terminal-Bench` scaffold/TTC spread (`+77.49pp`, `21.4×` cost), `Gemini` launch demo/eval methodology (`Gemini 1.0 Ultra` CoT@32 vs. 5-shot `GPT-4` or `Gemini 2.5`/`3` benchmark selectivity), `GNoME` `2.2M` crystal / `A-Lab` autonomous synthesis claim vs. `Cheetham & Seshadri 2024` / `Leeman et al. 2024` (`0/43`), `verified` `AlphaFold 2` CASP14 structural breakthrough (`53k+` citations), `verified`/`partially_verified` `AlphaEvolve` algorithmic improvement (`+23%` kernel / `+0.7%` Borg compute), `ARC-AGI-1 → ARC-AGI-2` holdout drop (`gemini-2.5-pro`/`3.1-pro`), Frontier Safety Framework (FSF) commitment audit, Gemini training-data disclosure audit.
  - **Meta AI (`7–8` claims)**: `llama-4-maverick` LMArena experimental chat-tuned variant (`#2` leaderboard claim vs. released open-weight checkpoint & `LMArena` policy change), `llama-4-maverick` `ARC-AGI-1`/`2` & `SWE-bench Verified` (`21.04%`) vs. "beats GPT-4o/Gemini 2.0" framing, `llama-4-behemoth` delayed/unreleased preview claim, `llama-3.1-405b` `verified`/`partially_verified` open-weight frontier parity milestone (`MMLU 84.5%` / `E1` technical disclosure), `llama-4` `10M` context marketing vs. effective retrieval/holdout caveat, Meta `Kadrey` / training-data disclosure & licensing record (`E3`), Meta open-weight safety/refusal (`HarmBench 62.7%–63.1%`) vs. safety-framework claim, Meta File-Drawer / self-report benchmark selection audit.
  - **xAI (`7–8` claims)**: `grok-3` launch "Smartest AI on Earth" / `AIME`/`LMArena` early-preview claim vs. `ARC-AGI-1` (`5.58%`) / `ARC-AGI-2` (`0.0%`) / `FrontierMath T4` (`0.0%`), `grok-4` `Cybench` `43%` self-report & benchmark-comparison claim vs. independent suites, `grok-4.5` `Terminal-Bench` TTC cost inflation (`+66.91pp`, `21.1×`), `verified`/`partially_verified` `grok-4` `ECI 146.56` / `METR` `104.85 min` parity with `o3` (`146.89` / `119.73 min`) and Colossus buildout timeline, `grok-3` `ARC-AGI`/open-ended holdout drop, xAI `X` user-data default opt-in training-data disclosure (`E2`), xAI `Southaven`/Colossus environmental/deployment claim vs. `SELC` filing (`E3`), xAI safety/risk-management disclosure gap (`0` independent pre-deployment external evals on select launches vs. peer RSPs).
  - *(Tick 2 rule: verify every exact number, date, URL, and `source_id` live before writing; if any candidate claim cannot be verbatim-verified from a primary/cached source, swap it for a verified primary-cited claim or mark `unverifiable` honestly — NEVER invent a figure!)*

#### [NEW] `content/audits/frontier-lab-claim-audits.md`
- Complete 8-section SQLite-anchored dossier grounded 100% in `bun run audit-claims --json` & `v_claim_audits`:
  1. **Executive Verdict & Anti-Hype Scorecard Summary** (*Zero Ad Hominem, Balanced 5-Lab Baseline*)
  2. **Methodology, Exact-Version `Δ_hype`, Epoch MCQ Scale-Mismatch Quarantine & Anti-Pooling Rules**
  3. **Symmetric Lab-by-Lab Quantitative Scorecards** (`OpenAI`, `Anthropic`, `Google DeepMind`, `Meta AI`, `xAI` — each showing verified achievements *and* audited gaps)
  4. **Selective Reporting ("File-Drawer") Bias Index & Upstream Coverage Confounders**
  5. **Scaffold & Hidden Test-Time Compute Cost Inflation (`10×–477×` Spend Multipliers)**
  6. **Contamination vs. Intrinsic Difficulty Holdout Drops (`ARC-AGI-1→2`, `FrontierMath T1–3→T4`, `SWE-bench V→Full`, `MMLU→Pro`)**
  7. **Retrospective Timelines, Safety/RSP Commitments & Training-Data Disclosures (`E1–E3`)**
  8. **Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs to `P4.26–P4.32`**

#### [MODIFY] `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich **`blk/verification-gap`** (`5/5`) in `data/registries/blockers.yaml` (preserving YAML comments, keeping `13` blockers, deduped valid `source_ids`).
- Enrich **`mech-founder-concentration-governance-drift`** in `data/synthesis/mechanisms.yaml` (preserving YAML comments, keeping `6` mechanisms, deduped valid `source_ids`).
- Append Paper VIII **Finding #60** (`find-frontier-lab-claim-audit-scaffold-cost-inflation-file-drawer-asymmetry-and-holdout-drops-2026`, `step_id: 'P4.25'`, `finding_kind: 'empirical_law'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `rings: ['1A', '1B', '4']`, `paper_ids: ['paper_1', 'paper_2', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`59 → 60`).
- Update `ATTRIBUTION.md` for newly introduced primary-source providers, `AGENTS.md` §5 (`46` SQL views / `47` JSON exports incl. `v_claim_audits`, `bun run audit-claims [--json]`) & §6 (verified `P4.25` quirks: Epoch chance-adjusted MCQ `lab-self-report` quarantine, cross-version `OSWorld`/`Terminal-Bench` matching, `meta-ai` org ID, `claim_audits` `append_only` legacy Tesla row `COALESCE`), and mark **`P4.25` `[x]`** with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT issuer_org_id, COUNT(*) AS n, SUM(is_resolved) AS n_resolved, SUM(CASE WHEN verification_status='verified' THEN 1 ELSE 0 END) AS n_ver, SUM(CASE WHEN verification_status='partially_verified' THEN 1 ELSE 0 END) AS n_part, SUM(CASE WHEN verification_status='inflated_or_cherrypicked' THEN 1 ELSE 0 END) AS n_inf, SUM(CASE WHEN verification_status='falsified' THEN 1 ELSE 0 END) AS n_fal FROM v_claim_audits GROUP BY issuer_org_id ORDER BY issuer_org_id;"`
   - `bun run query "SELECT audit_dimension, COUNT(*) AS n FROM v_claim_audits GROUP BY audit_dimension ORDER BY audit_dimension;"`
   - `bun run query "SELECT claim_type, COUNT(*) AS n FROM v_claim_audits GROUP BY claim_type ORDER BY claim_type;"`
   - `bun run query "SELECT COUNT(*) AS n_claim FROM claim_audits;"` *(expect `36–41`)*
   - `bun run query "SELECT COUNT(*) AS n_sec FROM security_audits;"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS n_fc FROM forecasts;"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS n_prisma FROM prisma_logs;"` *(MUST equal `76`!)*
   - `bun run query "SELECT COUNT(*) AS n_findings FROM synthesis_findings;"` *(MUST equal `60`!)*
   - `bun run audit-claims && bun run audit-claims --json` *(verify `0` `NaN`/`Infinity`, zero cross-unit pooled `hype_delta` mean, Epoch MCQ quarantine non-empty)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - Cross-check every numeric claim, delta, CI, cost multiplier, date, and `source_id` in `content/audits/frontier-lab-claim-audits.md` and `Finding #60` 1:1 against `v_claim_audits` and `bun run audit-claims --json`.
   - **Lab-Engineering Optimist Steelman**: Many positive `Δ_hype` gaps reflect rapid legitimate scaffold/tool engineering (e.g., `Agent S2.5` `+33pp` over native `o3` CUA, `Terminal-Bench` agent improvements), genuine verified breakthroughs (`AlphaFold 2`, `AlphaEvolve`, `HarmBench` `98%`, `o3` `80%` price cut, `Grok 4` `ECI 146.56`), and fast benchmark saturation forcing labs to innovate faster than third-party evaluators standardize harnesses.
   - **Measurement Skeptic Steelman**: Headline launch marketing routinely omits task cost multipliers (`21×–477×`), cherry-picks favorable harnesses/reasoning budgets, substitutes experimental leaderboard variants (`Llama 4 Maverick`) or unverified demos, misses aggressive internal timelines (e.g., coding-replacement forecasts vs. `METR` early-2025 RCT), and keeps closed-weight pretraining corpora opaque outside court discovery (`E3`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/llm-staging.test.ts packages/cli/test/claim-auditor.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(MUST exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`.)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.25): lab-claim audit ledger, Pass 4ad, View #46 & audit-claims" --branch auto/phases-4-8 --mode implement --unit phase_4_step_25 --step P4.25 --json`
