# `/grill-me` Design Interrogation — `P2-RT3` (`phase_2_redteam_r3`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_phase2_round6_hardening.md`
- **Phase / Unit**: Phase `2` · `P2-RT3` (`[REDTEAM-R3]`) — Phase 2 Red-Team Round 3 — Round-6 Pre-Commit Convergence & Hardening
- **Prerequisites Verified**: `P2.01`–`P2.15` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: All Phase 2 tables, `packages/pipeline/src/adapters/`, `validator.ts`, `ring1a-analysis.ts`, `model-coverage-inventory.md`

---

## Q1: we resolve the HELM Lite WMT 2014 (5 X->EN
- **Question**: How should we resolve the HELM Lite WMT 2014 (5 X->EN pairs vs Vaswani EN->DE) conflation and EEE overlap?
- **Options Considered**:
  - `(Recommended) Register dedicated bench/wmt14-5pair-en for HELM Lite's 5 X->EN pairs (keeping bench/wmt14-en-de pure EN->DE), dedupe all 258 stanford-helm x evaleval-eee overlaps, and tag helm-lite MMLU as benchmark_version 'helm-lite-v1.13.0-5subj'` **[CHOSEN]**
  - `Drop HELM Lite WMT 2014 completely (keep only Vaswani EN->DE) while still deduping the 258 EEE overlaps and tagging helm-lite 5-subject MMLU`
  - `Keep WMT 2014 rows inside bench/wmt14-en-de with a benchmark_version tag distinguishing 5pair-en vs en-de, and only dedupe exact EEE duplicates`
- **Chosen Option**: (Recommended) Register dedicated bench/wmt14-5pair-en for HELM Lite's 5 X->EN pairs (keeping bench/wmt14-en-de pure EN->DE), dedupe all 258 stanford-helm x evaleval-eee overlaps, and tag helm-lite MMLU as benchmark_version 'helm-lite-v1.13.0-5subj'
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-RT3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: classifyInventoryCell distinguish 'undisclosedproprietary' vs 'unreported' for L0closedapi models documented
- **Question**: How should classifyInventoryCell distinguish 'undisclosed_proprietary' vs 'unreported' for L0_closed_api models documented in technical reports/papers (e.g., GPT-4, Gemini 1.5/2.5 Pro)?
- **Options Considered**:
  - `(Recommended) Classify L0_closed_api models released >= 2023-03-01 (post-GPT-4 commercialization boundary) whose primary source is a commercial technical report/paper as 'undisclosed_proprietary' for missing architecture/params/compute, while keeping pre-2023-03 research papers and academic orgs as 'unreported'` **[CHOSEN]**
  - `Classify ALL L0_closed_api models from commercial industry orgs (org_type != 'academia') as 'undisclosed_proprietary' regardless of release year or whether documented in a paper vs blog`
  - `Keep the current rule (all primary_source_kind === 'paper' models remain 'unreported', even GPT-4 and Gemini 1.5 Pro)`
- **Chosen Option**: (Recommended) Classify L0_closed_api models released >= 2023-03-01 (post-GPT-4 commercialization boundary) whose primary source is a commercial technical report/paper as 'undisclosed_proprietary' for missing architecture/params/compute, while keeping pre-2023-03 research papers and academic orgs as 'unreported'
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-RT3` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we resolve the HELM Lite WMT 2014 (5 X->EN | (Recommended) Register dedicated bench/wmt14-5pair-en for HELM Lite's 5 X->EN pairs (keeping ... | `easy` | No |
| Q2 | classifyInventoryCell distinguish 'undisclosedproprietary' vs 'unreported' for L0closedapi models documented | (Recommended) Classify L0_closed_api models released >= 2023-03-01 (post-GPT-4 commercializat... | `moderate` | No |
