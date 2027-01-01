# `/grill-me` Design Interrogation — `P4.01` (`phase_4_step_01`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Repo-local `content/audits/decision-logs/phase-4-decisions.json` & git commit `7fcc5a5` (zero auto-tick reads)
- **Phase / Unit**: Phase `4` · `P4.01` (`[DOSSIER]`) — Author Tier-1 Anchor Model Dossiers — Wave A (2017–2023)
- **Prerequisites Verified**: `P2.15`, `P3.09` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `ROADMAP.md`, `content/audits/decision-logs/phase-4-decisions.json`, `content/models/`, `data/synthesis/findings.jsonl`

---

## Q1: Should Wave A Tier-1 model dossier filenames match canonical
- **Question**: Should Wave A Tier-1 model dossier filenames match canonical models.yaml IDs 1:1 (content/models/<org_id>/<model_slug>.md) or use shortened human names (e.g. gpt-4.md, llama-1.md)?
- **Options Considered**:
  - `(Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md)` **[CHOSEN]**
  - `Shortened display slugs (e.g., gpt-4.md, llama-1.md, mixtral.md)`
- **Chosen Option**: (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md)
- **Reversibility**: `easy`
- **Affected Files**: `content/models/<org>/<model>.md (Transformer 2017`, `BERT`, `GPT-2`, `GPT-3`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: Should P4.01 add a comparative index README under content/models/README.md
- **Question**: Should P4.01 add a comparative index README under content/models/README.md linking all 10 Wave A dossiers and listing queued Wave 1 audit flags, or write strictly the 10 individual model files?
- **Options Considered**:
  - `(Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest` **[CHOSEN]**
  - `Write strictly the 10 individual <org>/<model>.md files with no index`
- **Chosen Option**: (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest
- **Reversibility**: `moderate`
- **Affected Files**: `content/models/README.md`, `README.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P4.01 uncovered 5 upstream discrepancies (GPT-3 0.238T vs 0.300T
- **Question**: P4.01 uncovered 5 upstream discrepancies (GPT-3 0.238T vs 0.300T tokens, duplicate bench/math [level-5] vs bench/math-level-5 IDs, GPT-3 MMLU source_id attribution, Google Brain merger HQ label, and coarse Epoch 0 corpus taxonomy). Should P4.01 mutate Phase 2/3 canonical rows now or document them explicitly and defer adapter-safe fixes to Phase 4 Wave 1 Convergence?
- **Options Considered**:
  - `(Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1` **[CHOSEN]**
  - `Patch compute.jsonl, evals.jsonl, and orgs.yaml directly inside P4.01`
- **Chosen Option**: (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1
- **Reversibility**: `easy`
- **Affected Files**: `content/models/<org>/<model>.md (Transformer 2017`, `BERT`, `GPT-2`, `GPT-3`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: Should P4.01 enforce a standardized 7-8 section epistemic dossier
- **Question**: Should P4.01 enforce a standardized 7-8 section epistemic dossier schema and append a verified cross-model empirical law to data/synthesis/findings.jsonl?
- **Options Considered**:
  - `(Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl` **[CHOSEN]**
  - `Free-form per-model essays with no synthesis ledger entry`
- **Chosen Option**: (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl
- **Reversibility**: `moderate`
- **Affected Files**: `data/synthesis/findings.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Should Wave A Tier-1 model dossier filenames match canonical | (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md) | `easy` | No |
| Q2 | Should P4.01 add a comparative index README under content/models/README.md | (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B m... | `moderate` | No |
| Q3 | P4.01 uncovered 5 upstream discrepancies (GPT-3 0.238T vs 0.300T | (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapte... | `easy` | No |
| Q4 | Should P4.01 enforce a standardized 7-8 section epistemic dossier | (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-a... | `moderate` | No |
