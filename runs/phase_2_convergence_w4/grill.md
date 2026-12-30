# `/grill-me` Design Interrogation — `P2-CW4` (`phase_2_convergence_w4`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_waves4_5_zero_gaps.md`
- **Phase / Unit**: Phase `2` · `P2-CW4` (`[CONV-W4]`) — Phase 2 Convergence Wave 4 — Zero-Gap Epistemic Resolution & 100% Local `.md` Coverage
- **Prerequisites Verified**: `P2.01`–`P2.15` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: All Phase 2 tables, `packages/pipeline/src/adapters/`, `validator.ts`, `ring1a-analysis.ts`, `model-coverage-inventory.md`

---

## Q1: we define the epistemic taxonomy so unreported stays scientifically
- **Question**: How should we define the epistemic taxonomy so `unreported` stays scientifically transparent while achieving your `0` `unfilled_gap` target?
- **Options Considered**:
  - `(Recommended) 5 states ('populated' | 'not_applicable' | 'undisclosed_proprietary' | 'unreported' | 'unfilled_gap') with machine-readable 'unreported_reason' metadata (distinguishing author-omitted specs/compute vs. not-scored-on-ingested-benchmarks vs. no-standalone-vendor-page) — achieves 0 'unfilled_gap' with full transparency` **[CHOSEN]**
  - `6 states — split 'unreported' (author omitted params/compute/context in paper or card) from 'not_evaluated_upstream' (no Epoch ECI or benchmark suite score found after Wave 4 harvest) — still achieves 0 'unfilled_gap' with an extra top-level column in summary tables`
  - `Strict 5 states, but keep un-evaluated models ('eval_count = 0') and the 3 Grade D generic vendor hubs as 'unfilled_gap' (>0) so 'unreported' applies strictly to omitted model specs/compute/ECI`
- **Chosen Option**: (Recommended) 5 states (`populated` | `not_applicable` | `undisclosed_proprietary` | `unreported` | `unfilled_gap`) with machine-readable `unreported_reason` metadata (distinguishing author-omitted specs/compute vs. not-scored-on-ingested-benchmarks vs. no-standalone-vendor-page) — achieves 0 `unfilled_gap` with full transparency
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW4` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: Before tagging remaining un-scored models as unreported, how comprehensive
- **Question**: Before tagging remaining un-scored models as `unreported`, how comprehensive should the Wave 4 benchmark and training-token harvest be?
- **Options Considered**:
  - `(Recommended) Full Multi-Source Wave 4: (1) HF Open LLM Leaderboard v1 + v2 Parquet, (2) Stanford CRFM HELM Capabilities v1.12 + Lite v1.13 JSON, (3) Verified Primary-Paper & Domain-Anchor Evals (Tier-1 classics Transformer/BERT/GPT-3/Chinchilla + VLMs/ImageNet/CASP14/MMMU/MathVista/GenEval/LIBERO + cached HF card/Epoch abstract eval tables), plus (4) Local Open-Card training-token mining (~24+ models) and closing the last 13 open-weight param/context gaps before tagging anything 'unreported'` **[CHOSEN]**
  - `Add live OpenCompass VLMEvalKit & HuggingFace OpenVLM Leaderboard (multimodal) + PapersWithCode historical benchmark archive (WMT/WikiText/ImageNet/Atari) on top of Option 1 to maximize pre-2023 and VLM eval fill rate before Wave 5`
  - `Automated LLM Leaderboards Only (HF Open LLM v1/v2 + Stanford HELM + Tier-1 classic paper scores), skipping domain-anchor / historical paper mining and open-card token mining`
- **Chosen Option**: (Recommended) Full Multi-Source Wave 4: (1) HF Open LLM Leaderboard v1 + v2 Parquet, (2) Stanford CRFM HELM Capabilities v1.12 + Lite v1.13 JSON, (3) Verified Primary-Paper & Domain-Anchor Evals (Tier-1 classics Transformer/BERT/GPT-3/Chinchilla + VLMs/ImageNet/CASP14/MMMU/MathVista/GenEval/LIBERO + cached HF card/Epoch abstract eval tables), plus (4) Local Open-Card training-token mining (~24+ models) and closing the last 13 open-weight param/context gaps before tagging anything `unreported`
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW4` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Wave 5 resolve the 341 thin description stubs, 417
- **Question**: How should Wave 5 resolve the `341` thin description stubs, `417` standalone `family_id`s, and `693` remaining `local_card_path` cells to reach `0` `unfilled_gap`?
- **Options Considered**:
  - `(Recommended) Mine cached OpenRouter descriptions + HF README intros first, synthesize strictly factual metadata-grounded summaries for any remaining thin stubs (zero speculation), mark verified one-off models 'is_standalone_release: true' ('not_applicable' for 'family_id'), and generate 1 original analytical Markdown digest per unique non-OSI primary source under 'content/sources/digests/' (~830 small .md files, ~1.8 MB total -> 1,202/1,202 local .md)` **[CHOSEN]**
  - `Same as above, except generate digests ONLY for 2023+ models and mark pre-2023 academic papers as 'not_applicable' for 'local_card_path' (keeps 'content/sources/digests/' smaller at ~450 files, still 0 'unfilled_gap')`
  - `Generate 1 digest per model ('1,202 - 252 = 950' files) even when sibling models share a single official family card/paper (larger file count, 1-to-1 per model instead of deduplicated per source_id)`
- **Chosen Option**: (Recommended) Mine cached OpenRouter descriptions + HF README intros first, synthesize strictly factual metadata-grounded summaries for any remaining thin stubs (zero speculation), mark verified one-off models `is_standalone_release: true` (`not_applicable` for `family_id`), and generate 1 original analytical Markdown digest per unique non-OSI primary source under `content/sources/digests/` (~830 small .md files, ~1.8 MB total -> 1,202/1,202 local .md)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW4` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: Wave 5 expose the upgraded 5-state epistemic status engine
- **Question**: How should Wave 5 expose the upgraded 5-state epistemic status engine and newly enriched columns (`modality_class`, `architecture_type`, `parent_model_id`, `citation_count`) in the inventory?
- **Options Considered**:
  - `(Recommended) Upgrade 'v_model_coverage_inventory', CLI, Markdown ledger, CSV/JSON & interactive HTML explorer to surface 'modality_class', 'architecture_type', 'parent_model_id', 'citation_count', per-cell 5-state epistemic statuses + 'unreported_reason' codes, a top-level per-column 5-state summary table ('populated' | 'not_applicable' | 'undisclosed_proprietary' | 'unreported' | 'unfilled_gap' = 0), and interactive state/reason filters in HTML` **[CHOSEN]**
  - `Keep the exact 30 SQL columns unchanged in 'v_model_coverage_inventory' (only adding 'epistemic_summary' inside the CLI Markdown/JSON/HTML report, no new columns in the SQL view)`
- **Chosen Option**: (Recommended) Upgrade `v_model_coverage_inventory`, CLI, Markdown ledger, CSV/JSON & interactive HTML explorer to surface `modality_class`, `architecture_type`, `parent_model_id`, `citation_count`, per-cell 5-state epistemic statuses + `unreported_reason` codes, a top-level per-column 5-state summary table (`populated` | `not_applicable` | `undisclosed_proprietary` | `unreported` | `unfilled_gap` = 0), and interactive state/reason filters in HTML
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW4` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we define the epistemic taxonomy so unreported stays scientifically | (Recommended) 5 states (`populated` / `not_applicable` / `undisclosed_proprietary` / `unrepor... | `easy` | No |
| Q2 | Before tagging remaining un-scored models as unreported, how comprehensive | (Recommended) Full Multi-Source Wave 4: (1) HF Open LLM Leaderboard v1 + v2 Parquet, (2) Stan... | `easy` | No |
| Q3 | Wave 5 resolve the 341 thin description stubs, 417 | (Recommended) Mine cached OpenRouter descriptions + HF README intros first, synthesize strict... | `easy` | No |
| Q4 | Wave 5 expose the upgraded 5-state epistemic status engine | (Recommended) Upgrade `v_model_coverage_inventory`, CLI, Markdown ledger, CSV/JSON & interact... | `moderate` | No |
