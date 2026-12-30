# Implementation Plan — `P2-RT3` (Phase 2 Red-Team Round 3 — Round-6 Pre-Commit Convergence & Hardening)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_redteam_r3`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_phase2_round6_hardening.md`

## Goal Description
Eliminate HELM Lite WMT-14 5-pair vs EN-DE conflation, 258 EEE×HELM overlaps, `ring1a-analysis` compute fan-out, 4 MoE contradictions, 6 corrupt summaries, and lock post-GPT-4 epistemic rule.

## Locked Decisions From `grill.md`
- **Q1 (we resolve the HELM Lite WMT 2014 (5 X->EN)**: (Recommended) Register dedicated bench/wmt14-5pair-en for HELM Lite's 5 X->EN pairs (keeping bench/wmt14-en-de pure EN->DE), dedupe all 258 stanford-helm x evaleval-eee overlaps, and tag helm-lite MMLU as benchmark_version 'helm-lite-v1.13.0-5subj'
- **Q2 (classifyInventoryCell distinguish 'undisclosedproprietary' vs 'unreported' for L0closedapi models documented)**: (Recommended) Classify L0_closed_api models released >= 2023-03-01 (post-GPT-4 commercialization boundary) whose primary source is a commercial technical report/paper as 'undisclosed_proprietary' for missing architecture/params/compute, while keeping pre-2023-03 research papers and academic orgs as 'unreported'

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Phase 2 Pre-Commit Convergence & Hardening Plan (Round 6)

## Goal Description

Before consolidating all Phase 2 work into one clean commit, our 12-vector adversarial forensic audit uncovered **7 concrete bugs and regressions** introduced or surfaced across Waves 1–5. This plan eliminates every single flaw at its root, adds mechanical CI guards so none can regress, re-runs the full 12-vector audit to confirm zero residual defects, and synchronizes all statistical dossiers, findings, and inventory exports.

---

## User Review Required

> [!IMPORTANT]
> Both design/methodology decisions were resolved during `/grill-me`:
> 1. **HELM Lite `WMT 2014` & `MMLU` Purity**: Register dedicated `bench/wmt14-5pair-en` for HELM Lite's 5 X→EN pairs (`cs/de/fr/hi/ru → en`), keeping `bench/wmt14-en-de` pure EN→DE (`Vaswani 2017`); dedupe all `258` same-suite overlaps (`240` exact duplicates) between `stanford-helm` and `evaleval-eee`; tag HELM Lite 5-subject MMLU explicitly as `benchmark_version: 'helm-lite-v1.13.0-5subj'`.
> 2. **Post-GPT-4 Commercial Paper Epistemic Rule**: Classify `L0_closed_api` models released `>= 2023-03-01` from non-academic orgs (`org_type !== 'academia'`) whose primary source is a technical report/paper (e.g., `GPT-4`, `Gemini 1.5/2.5 Pro`, `GPT-3.5 Turbo`) as `undisclosed_proprietary` for missing architecture/params/compute, while keeping pre-`2023-03-01` research papers and academic orgs as `unreported`.

> [!NOTE]
> Per standing repository rules, **no `git commit` or `git push`** will be executed during this plan; all fixes will land cleanly in the working tree ready for the consolidated Phase 2 commit.

---

## Proposed Changes

### Component 1 — `stanford-helm` Benchmark Purity & `evaleval-eee` Deduplication

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Add `bench/wmt14-5pair-en` (`WMT 2014 (5-Pair X→EN BLEU-4)`, `domain: knowledge_language_understanding`, `scale_min: 0`, `scale_max: 100`, `introduced_date: '2014-06-26'`) so `bench/wmt14-en-de` remains strictly pure EN→DE (`114` registered benchmarks).

#### [MODIFY] [stanford-helm.ts](packages/pipeline/src/adapters/stanford-helm.ts)
- Map HELM Lite `WMT 2014 - BLEU-4` strictly to `bench/wmt14-5pair-en` (never `bench/wmt14-en-de`).
- Add per-column optional `benchmarkVersionOverride` so HELM Lite `MMLU - EM` emits `benchmark_version: 'helm-lite-v1.13.0-5subj'` (preventing silent confounding with full 57-subject `helm-mmlu`, which averages `+8.36pp` higher across 51 models).
- Load existing `evals.jsonl` (`obs-eee-helm-lite-*` and `obs-eee-helm-capabilities-*`) and skip any `(suiteKey, model_id, benchmark_id)` already ingested from the exact same Stanford HELM suite via `evaleval-eee` (matching `hf-open-llm`'s `0`-overlap dedupe pattern, eliminating all `258` same-suite overlaps / `240` exact duplicates while retaining `helm-lite` rows distinct from `helm-mmlu`).

#### [MODIFY] [evals.jsonl](data/observations/evals.jsonl) & [stanford-helm.test.ts](packages/pipeline/test/stanford-helm.test.ts)
- Prune the `258` superseded duplicate `eval-helm-*` rows + `73` old `eval-helm-lite-*-wmt14-en-de` rows, then re-sync & merge `stanford-helm` cleanly so `evals.jsonl` contains zero `stanford-helm × evaleval-eee` same-suite duplicates and `73` clean `bench/wmt14-5pair-en` rows.
- Update [stanford-helm.test.ts](packages/pipeline/test/stanford-helm.test.ts) to assert `bench/wmt14-5pair-en`, `helm-lite-v1.13.0-5subj`, and zero overlap against `obs-eee-helm-*`.

---

### Component 2 — `ring1a-analysis.ts` Compute Aggregation Fix

#### [MODIFY] [ring1a-analysis.ts](packages/cli/src/ring1a-analysis.ts)
- Replace ungrouped `LEFT JOIN compute c ON c.model_id = m.id` at lines `946` and `988` with a per-model aggregated CTE (`compute_agg`: `MAX(training_flops_mid)`, `MAX(training_tokens_trillions)`, `MAX(training_power_mw)` grouped by `model_id`), matching `db-builder.ts`:
  - Eliminates the `294 vs 291` ECI fan-out caused by `7` multi-row `compute` models (`deepseek-v4-pro`, `deepseek-v4-flash`, `glm-5`, `mimo-v2.5`, `a.x-k2`, `motif-3`, `ripple-65b-preview`).
  - Restores exact `eciFlopDisclosureByOpenness.openPct` and recovers the `3` newly matched `flops × tokens` ECI models into OLS Model B (`n: 32 → 35`).

#### [MODIFY] [ring1a-analysis.test.ts](packages/cli/test/ring1a-analysis.test.ts)
- Add a regression assertion verifying `sum(eciFlopDisclosureByYear.nEci) === 291` (exact 1:1 parity with distinct `epoch_eci` models, zero join fan-out).

---

### Component 3 — `4` MoE Contradictions, Pass `4b` Validator Guard, Tier-1 `OLMo-7B` Compute, `2` Open-Card Archs & `2` Families

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts) & [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Harden Pass `4b` (`models` and `models_tier2`) to hard-fail CI if `architecture_type === 'moe'` has both `params_total_b` and `params_active_b` populated with `params_active_b >= params_total_b * 0.99` (sparse MoE must satisfy `active < total`).
- Add unit test in [pipeline.test.ts](packages/cli/test/pipeline.test.ts) verifying Pass `4b` catches `moe` with `active === total`.

#### [MODIFY] [enrichment-registry.ts](packages/pipeline/src/adapters/enrichment-registry.ts), [epoch-models.ts](packages/pipeline/src/adapters/epoch-models.ts) & [families.yaml](data/registries/families.yaml)
- Fix all `4` MoE `active === total` contradictions:
  - `openai/gpt-oss-safeguard-20b`: `params_total_b: 20.91`, `params_active_b: 3.6`, `architecture_type: 'moe'` (verified `gpt-oss-20b` base architecture).
  - `google-deepmind/gshard-dense`: `architecture_type: 'dense'` (plus guard `inferDenseActiveAndArch` in `epoch-models.ts` so `(dense)` never matches `gshard` MoE regex).
  - `other-industry/pi0.5-pi-0.5` (`3.3B`) & `other-industry/pi0.6-pi-0.6` (`5.26B`): `architecture_type: 'other'` (dual-backbone VLM + Flow-Matching Action Expert VLA, not sparse token-routed MoE).
- Populate verified `architecture_type: 'diffusion'` for the last `2` open-card models missing architecture (`other-industry/chai-1`, `google-deepmind/gencast`).
- Register `mmlstm` (`other-academic/mmlstm-ptb`, `other-academic/mmlstm-wt-2`) and `mesh-tensorflow` (`google-deepmind/mesh-tensorflow-transformer-2.9b-translation`, `4.9b-language`) in [families.yaml](data/registries/families.yaml) (`126` families) and `inferFamilyId`, updating those `4` models from `is_standalone_release: true` to grouped families.

#### [MODIFY] [paper-evals.ts](packages/pipeline/src/adapters/paper-evals.ts)
- Emit curated primary-paper compute for Tier-1 `L4` anchor `allenai/olmo-7b` (`training_tokens_trillions: 2.46`, `training_flops_mid: 1.03e+23` [$6 \times 6.89\text{B} \times 2.46\text{T}$], `estimation_method: 'disclosed_exact'`, `confidence: 'high'`, anchored to its primary arXiv source `src-arxiv-2402-00838` / `src-hf-card-allenai-olmo-7b`).

---

### Component 4 — `6` Corrupt / Non-English Summary Fixes & Mechanical Quality Guard

#### [MODIFY] [model-enrichment.ts](packages/pipeline/src/adapters/model-enrichment.ts) & [model-enrichment.test.ts](packages/pipeline/test/model-enrichment.test.ts)
- Harden `isThinSummary` and `extractOpenCardIntroParagraph` to reject:
  1. Raw URL-only strings (`/^https?:\/\/\S+$/i`),
  2. Link/emoji announcement banners (containing `[[` / `](http` link lists or leading celebration emojis like `"🎉 Phi-3.5: [[mini-instruct]]..."`),
  3. Non-ASCII-dominant paragraphs (`nonAsciiRatio > 0.25`, rejecting Korean-only `vaetki` and Chinese-only `telechat2-115b` so Stage 5 synthesizes clean English factual prose).
- Re-run `model-enrichment` so `openai/gpt-5.6-cyber`, `microsoft/phi-3-{mini-3.8b,small-7.4b,medium-14b}`, `other-industry/vaetki`, and `other-industry/telechat2-115b` all receive clean English prose summaries (`0` raw URLs, `0` link banners, `0` non-English summaries).
- Add regression tests in [model-enrichment.test.ts](packages/pipeline/test/model-enrichment.test.ts).

#### [MODIFY] [model-inventory.ts](packages/cli/src/model-inventory.ts)
- Extend `classifyDescriptionQuality` with a `'corrupt_or_non_english'` defect bucket (catching raw URLs, markdown link-list banners, or `> 25%` non-ASCII prose) which `classifyInventoryCell('description_quality')` maps strictly to `unfilled_gap`, ensuring `model-inventory.test.ts` fails CI if any corrupt summary ever enters canonical data.

---

### Component 5 — Post-GPT-4 (`>= 2023-03-01`) Commercial Paper Epistemic Rule

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
- Expose `org_type` from `orgs` in `v_model_coverage_inventory`.

#### [MODIFY] [model-inventory.ts](packages/cli/src/model-inventory.ts) & [model-inventory.test.ts](packages/cli/test/model-inventory.test.ts)
- Update `classifyInventoryCell`:
  ```ts
  const isClosedCommercial =
    row.openness_level === 'L0_closed_api' &&
    (!isPaper || (row.release_date >= '2023-03-01' && row.org_type !== 'academia'))
  ```
- Re-verify `0 / 18,030` `unfilled_gap` and add unit tests covering pre-`2023-03-01` research papers (`unreported`), academic `L0` papers (`unreported`), and post-`2023-03-01` commercial API tech reports like `GPT-4` & `Gemini 1.5 Pro` (`undisclosed_proprietary`).

---

### Component 6 — Digest Refresh, Findings/Docs Sync & Final 12-Vector Re-Audit

#### [MODIFY] [findings.jsonl](data/synthesis/findings.jsonl), [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md), [README.md](README.md), [ROADMAP.md](ROADMAP.md), [SPEC.md](SPEC.md), [AGENTS.md](AGENTS.md)
- Re-run `model-cards` so digests reflect the cleaned summaries, `OLMo-7B` compute, and deduplicated `stanford-helm` eval counts.
- Re-run `bun run analyze:ring1a` and sync exact updated metrics into `find-epoch4-eci-structural-break-and-4factor-growth-2026` (and check all 21 findings + 28 milestones for parity), `epoch-0-to-4-validation.md`, `README.md`, `ROADMAP.md`, `SPEC.md`, `AGENTS.md`, and `walkthrough.md`.
- Regenerate [model-coverage-inventory.md](content/audits/model-coverage-inventory.md), `dist/views/model-coverage-inventory.{csv,json,html}`, and artifact `model_coverage_inventory.html`.

---

## Verification Plan

### Automated Tests & Mechanical Audits
1. `bun run format && bun run ci` — must exit `0` (`tsc --noEmit`, `biome check .` with `0` errors and `0` warnings, full `bun test` suite passing, 4-pass + Pass `4a–4g` validation with `0` errors, SQLite FTS5 + Parquet + Croissant exports).
2. `22 / 22` offline adapter dry-run replay check — assert exact **`0` drift** (`added === 0 && updated === 0 && conflicts === 0 && schemaErrors === 0`) across every registered adapter.
3. Re-run the complete **12-vector adversarial forensic audit**:
   - `0` `MoE` models with `active === total` (mechanically enforced by Pass `4b`).
   - `0` `dense` models with `active < total`.
   - `0` `stanford-helm × evaleval-eee` same-suite duplicates (`0` `hf-open-llm × evaleval-eee` duplicates; `bench/wmt14-en-de` pure EN→DE; `bench/wmt14-5pair-en` pure 5-pair X→EN).
   - `0` `ring1a-analysis` compute join fan-out (`sum(nEci) === 291`, OLS Model B `n = 35`).
   - `0` raw-URL, link-banner, or non-English summaries (mechanically enforced by `model-inventory.test.ts`).
   - `0 / 18,030` `unfilled_gap` cells, `1,202 / 1,202` local `.md` files (`0` orphans, `0` broken links).
   - `0 / 37` PRISMA accounting errors, `0` stale metrics in `findings.jsonl` or `epoch-0-to-4-validation.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
