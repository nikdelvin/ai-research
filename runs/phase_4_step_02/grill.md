# `/grill-me` Design Interrogation — `P4.02` (`phase_4_step_02`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Repo-local `content/audits/decision-logs/phase-4-decisions.json` & git commit `0e3b9c3` (zero auto-tick reads)
- **Phase / Unit**: Phase `4` · `P4.02` (`[DOSSIER]`) — Author Tier-1 Anchor Model Dossiers — Wave B (2024–2026+)
- **Prerequisites Verified**: `P2.15`, `P3.09`, `P3.13` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `ROADMAP.md`, `content/audits/decision-logs/phase-4-decisions.json`, `content/models/`, `data/synthesis/findings.jsonl`

---

## Q1: Should P4.02 author strictly the 12 canonical Wave B
- **Question**: Should P4.02 author strictly the 12 canonical Wave B Tier-1 models from data/registries/models.yaml (completing 22/22 Tier-1 coverage) while embedding 2025-2026 Tier-2 frontier successor lineage notes and a Frontier Bridge table in content/models/README.md, or mint ad-hoc Tier-2 dossiers outside models.yaml?
- **Options Considered**:
  - `(Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md` **[CHOSEN]**
  - `Mint ad-hoc dossiers for selected Tier-2 frontier models outside data/registries/models.yaml`
- **Chosen Option**: (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md
- **Reversibility**: `easy`
- **Affected Files**: `data/registries/models.yaml`, `content/models/README.md`, `README.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P4.02 handle openai/gpt-6.1-skydive having 0 evals, 0 composites, 0
- **Question**: How should P4.02 handle openai/gpt-6.1-skydive having 0 evals, 0 composites, 0 pricing rows, and 0 compute rows 25 days post-launch?
- **Options Considered**:
  - `(Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13` **[CHOSEN]**
  - `Backfill openai/gpt-6.1-terra evals and ECI onto openai/gpt-6.1-skydive`
- **Chosen Option**: (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13
- **Reversibility**: `easy`
- **Affected Files**: `content/models/<org>/<model>.md (OLMo`, `Gemini 1.5 Pro`, `GPT-4o`, `Claude 3.5 Sonnet`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P4.02 surfaced 10 upstream anomalies (null localpath on arXiv
- **Question**: P4.02 surfaced 10 upstream anomalies (null local_path on arXiv 2402.00838 & 2407.21783, Gemini 1.5 Pro Tier-1/Tier-2 split, GPT-4o OpenRouter 2024-08-06 skew, sparse Llama 3.1 405B LMArena/pricing, o1-preview citation link, Qwen 2.5 72B duplicate MATH L5 + VLM OSWorld mis-attribution, DeepSeek-V3 license tag parity, DeepSeek-R1 consumer-HW flag & rev-05-28 mixing, o3 preview date & pre-cut pricing, Claude 4 Sonnet display scope & missing METR v1.1). Should P4.02 mutate Phase 2/3 tables now or queue them for Phase 4 Wave 1 Convergence?
- **Options Considered**:
  - `(Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence` **[CHOSEN]**
  - `Patch Phase 2/3 JSONL and YAML tables directly inside P4.02`
- **Chosen Option**: (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence
- **Reversibility**: `easy`
- **Affected Files**: `content/models/<org>/<model>.md (OLMo`, `Gemini 1.5 Pro`, `GPT-4o`, `Claude 3.5 Sonnet`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: Should P4.02 append a single verified multi-ring finding covering
- **Question**: Should P4.02 append a single verified multi-ring finding covering MoE/FP8 compute inversion, controlled V3->R1 RLVR ablation, controlled TTC effort curves, and harness variance to data/synthesis/findings.jsonl?
- **Options Considered**:
  - `(Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl` **[CHOSEN]**
  - `Author dossiers only with no synthesis ledger entry`
- **Chosen Option**: (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl
- **Reversibility**: `easy`
- **Affected Files**: `data/synthesis/findings.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P4.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Should P4.02 author strictly the 12 canonical Wave B | (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/m... | `easy` | No |
| Q2 | P4.02 handle openai/gpt-6.1-skydive having 0 evals, 0 composites, 0 | (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separat... | `easy` | No |
| Q3 | P4.02 surfaced 10 upstream anomalies (null localpath on arXiv | (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queu... | `easy` | No |
| Q4 | Should P4.02 append a single verified multi-ring finding covering | (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 ... | `easy` | No |
