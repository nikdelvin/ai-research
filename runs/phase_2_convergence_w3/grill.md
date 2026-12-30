# `/grill-me` Design Interrogation — `P2-CW3` (`phase_2_convergence_w3`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_full_inventory_completion.md`
- **Phase / Unit**: Phase `2` · `P2-CW3` (`[CONV-W3]`) — Phase 2 Convergence Wave 3 — Full 1,202-Model × 30-Column Inventory Completion
- **Prerequisites Verified**: `P2.01`–`P2.15` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: All Phase 2 tables, `packages/pipeline/src/adapters/`, `validator.ts`, `ring1a-analysis.ts`, `model-coverage-inventory.md`

---

## Q1: we treat structurally non-applicable cells (e.g. LLM context/ECI on
- **Question**: How should we treat structurally non-applicable cells (e.g. LLM context/ECI on AlphaFold or Sora, API pricing on 2018 research checkpoints) and genuinely undisclosed proprietary specs (e.g. GPT-5 / Claude 4 params & FLOPs)?
- **Options Considered**:
  - `(Recommended) Keep numeric fields strictly null (zero guesses) and add an explicit epistemic status per cell (populated / undisclosed_proprietary / not_applicable / unfilled_gap) so we measure 100% epistemic resolution cleanly` **[CHOSEN]**
  - `Allow secondary/community estimates (e.g. rumored closed-model params/FLOPs flagged low-confidence) into numeric columns alongside not_applicable tagging`
  - `Keep numeric columns strictly null with no status taxonomy and simply maximize raw non-null fill rates across all 30 columns`
- **Chosen Option**: (Recommended) Keep numeric fields strictly null (zero guesses) and add an explicit epistemic status per cell (populated / undisclosed_proprietary / not_applicable / unfilled_gap) so we measure 100% epistemic resolution cleanly
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: For local Markdown cards (currently 512/1,202 = 42.6%) and
- **Question**: For local Markdown cards (currently 512/1,202 = 42.6%) and thin descriptions (347/1,202 stubs), how far should we push local `.md` digest coverage?
- **Options Considered**:
  - `(Recommended) Full 1,202/1,202 local .md coverage: keep verbatim OSI open-cards in open-cards/ and generate grounded, primary-sourced analytical digests in digests/ for every remaining model (~600 concise ~1–2 KB digests, ~750 KB total) + upgrade all 347 thin stubs into rich summaries` **[CHOSEN]**
  - `Tiered local .md coverage: generate digests only for all LLM/multimodal/frontier models (~960 models) and keep 2017–2022 non-LLM academic papers as metadata_only with upgraded summaries`
  - `Keep digests limited to Tier-1 + ECI + Grade D/E upgrades (~350 models) and only upgrade summaries and structured fields in JSONL/SQLite`
- **Chosen Option**: (Recommended) Full 1,202/1,202 local .md coverage: keep verbatim OSI open-cards in open-cards/ and generate grounded, primary-sourced analytical digests in digests/ for every remaining model (~600 concise ~1–2 KB digests, ~750 KB total) + upgrade all 347 thin stubs into rich summaries
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: 758/1,202 models currently have 0 eval observations (516 LLMs/VLMs
- **Question**: 758/1,202 models currently have 0 eval observations (516 LLMs/VLMs + 242 scientific/diffusion/robotics models). How deeply should we expand benchmark & evaluation coverage?
- **Options Considered**:
  - `(Recommended) Automated open leaderboards + primary-paper/card extraction: ingest HF Open LLM Leaderboard v1/v2, Stanford HELM, HF model-index YAML evals, and verified paper/model-card scores (strictly tagged self_reported_paper vs independent_audited) across all LLMs/VLMs — plus domain-native anchor benchmarks (e.g. ImageNet/CASP/VLM) where verified, marking truly unevaluated models cleanly` **[CHOSEN]**
  - `Zero-auth public leaderboards only (HF Open LLM v1/v2, Stanford HELM, HF model-index YAML, OpenVLM/MMMU) without manual paper-table extraction`
  - `Focus strictly on LLM/VLM models from 2023–2026 (skipping 2017–2022 pre-LLM & scientific/diffusion benchmarks, marking pre-2023/non-LLM evals as out-of-scope N/A)`
- **Chosen Option**: (Recommended) Automated open leaderboards + primary-paper/card extraction: ingest HF Open LLM Leaderboard v1/v2, Stanford HELM, HF model-index YAML evals, and verified paper/model-card scores (strictly tagged self_reported_paper vs independent_audited) across all LLMs/VLMs — plus domain-native anchor benchmarks (e.g. ImageNet/CASP/VLM) where verified, marking truly unevaluated models cleanly
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: we close the 703 missing familyid cells and 404
- **Question**: How should we close the 703 missing `family_id` cells and 404 models where `params_total_b` is known but `params_active_b` is null?
- **Options Considered**:
  - `(Recommended) Expand families.yaml to cover every real multi-model lineage (extending architecture_lineage for diffusion/vision/science/RL/robotics/audio), mark true one-off papers cleanly as not_applicable (standalone), and backfill params_active_b = params_total_b ONLY for confirmed non-MoE dense models (verified via HF config.json / architecture / paper, never guessing MoE active counts)` **[CHOSEN]**
  - `Assign a family_id to all 1,202 models (including creating 1-model singleton families or generic org-domain families so family_id is 100% non-null) and backfill params_active_b = params_total_b for confirmed dense models`
  - `Keep families.yaml strictly to major LLM families (~60–80 families) and leave non-LLM/long-tail family_id as null without dense params_active_b backfill`
- **Chosen Option**: (Recommended) Expand families.yaml to cover every real multi-model lineage (extending architecture_lineage for diffusion/vision/science/RL/robotics/audio), mark true one-off papers cleanly as not_applicable (standalone), and backfill params_active_b = params_total_b ONLY for confirmed non-MoE dense models (verified via HF config.json / architecture / paper, never guessing MoE active counts)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q5: This is a substantial 5-wave enrichment milestone (Cache mining
- **Question**: This is a substantial 5-wave enrichment milestone (Cache mining → Live HF/arXiv/OpenAlex bulk APIs → Deep web search across Grade D/E & specs → Multi-leaderboard & paper evals → 100% digests & epistemic resolution). How would you like to stage execution?
- **Options Considered**:
  - `(Recommended) Structured 5-wave plan with 1 mid-point data inspection checkpoint after Waves 1–3 (Local Cache + HF/arXiv/OpenAlex APIs + Deep Web Grade D/E & Spec Closure) before launching Wave 4–5 (Multi-Leaderboard Evals + 100% Digests + Epistemic Status Engine)` **[CHOSEN]**
  - `Execute all 5 waves end-to-end in one continuous run after plan approval, reporting full before/after metrics at the end`
  - `Execute Wave 1–3 first as Milestone A (100% provenance, specs, families, digests & epistemic status), then plan Wave 4 (new leaderboard adapters & domain benchmarks) separately as Milestone B`
- **Chosen Option**: (Recommended) Structured 5-wave plan with 1 mid-point data inspection checkpoint after Waves 1–3 (Local Cache + HF/arXiv/OpenAlex APIs + Deep Web Grade D/E & Spec Closure) before launching Wave 4–5 (Multi-Leaderboard Evals + 100% Digests + Epistemic Status Engine)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we treat structurally non-applicable cells (e.g. LLM context/ECI on | (Recommended) Keep numeric fields strictly null (zero guesses) and add an explicit epistemic ... | `easy` | No |
| Q2 | For local Markdown cards (currently 512/1,202 = 42.6%) and | (Recommended) Full 1,202/1,202 local .md coverage: keep verbatim OSI open-cards in open-cards... | `easy` | No |
| Q3 | 758/1,202 models currently have 0 eval observations (516 LLMs/VLMs | (Recommended) Automated open leaderboards + primary-paper/card extraction: ingest HF Open LLM... | `easy` | No |
| Q4 | we close the 703 missing familyid cells and 404 | (Recommended) Expand families.yaml to cover every real multi-model lineage (extending archite... | `moderate` | No |
| Q5 | This is a substantial 5-wave enrichment milestone (Cache mining | (Recommended) Structured 5-wave plan with 1 mid-point data inspection checkpoint after Waves ... | `easy` | No |
