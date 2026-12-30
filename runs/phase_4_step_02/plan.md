# Implementation Plan — `P4.02` (Author Tier-1 Anchor Model Dossiers — Wave B (2024–2026+))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `4` · `phase_4_step_02`
- **Source**: Repo-local `content/audits/decision-logs/phase-4-decisions.json` & git commit `0e3b9c3` (zero auto-tick reads)

## Goal Description
Complete Wave B dossiers capturing MoE/MLA efficiency, RLVR/test-time compute, and real-time computer-use architectures.

## Locked Decisions From `grill.md`
- **Q1 (Should P4.02 author strictly the 12 canonical Wave B)**: (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md
- **Q2 (P4.02 handle openai/gpt-6.1-skydive having 0 evals, 0 composites, 0)**: (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13
- **Q3 (P4.02 surfaced 10 upstream anomalies (null localpath on arXiv)**: (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence
- **Q4 (Should P4.02 append a single verified multi-ring finding covering)**: (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Reconstruction Scope (Repo-Local Primary Records — Zero Auto-Tick Reads)
Reconstructed strictly from `content/audits/decision-logs/phase-4-decisions.json` (`4` verified decisions for `P4.02`), `ROADMAP.md`, and local git commit `0e3b9c3`.

### Committed Files & Diff Summary
```text
commit 0e3b9c3b30f8648bc3be23d5d028d69dfa5be87f
Author:     nikdelvin <<redacted-email>>
AuthorDate: Sat Dec 26 09:09:36 2026 +0400
Commit:     nikdelvin <<redacted-email>>
CommitDate: Sat Dec 26 09:09:36 2026 +0400

    auto(P4.02): author Wave B Tier-1 model dossiers (2024-2026+)

 ROADMAP.md                                         |   7 +-
 .../audits/decision-logs/phase-4-decisions.json    | 104 +++++++++++++++++++++
 content/audits/decision-logs/phase-4-decisions.md  |  44 ++++++++-
 content/models/README.md                           |  55 ++++++++++-
 content/models/alibaba-qwen/qwen-2.5-72b.md        |  93 ++++++++++++++++++
 content/models/allenai/olmo-7b.md                  |  85 +++++++++++++++++
 .../models/anthropic/claude-3.5-sonnet-2024-06.md  |  87 +++++++++++++++++
 content/models/anthropic/claude-4-sonnet.md        |  92 ++++++++++++++++++
 content/models/deepseek/deepseek-r1.md             |  93 ++++++++++++++++++
 content/models/deepseek/deepseek-v3.md             |  95 +++++++++++++++++++
 content/models/google-deepmind/gemini-1.5-pro.md   |  80 ++++++++++++++++
 content/models/meta-ai/llama-3.1-405b.md           |  86 +++++++++++++++++
 content/models/openai/gpt-4o-2024-05.md            |  92 ++++++++++++++++++
 content/models/openai/gpt-6.1-skydive.md           |  63 +++++++++++++
 content/models/openai/o1-preview.md                |  83 ++++++++++++++++
 content/models/openai/o3.md                        |  92 ++++++++++++++++++
 data/synthesis/findings.jsonl                      |   1 +
 17 files changed, 1243 insertions(+), 9 deletions(-)
```

### Locked Technical Decisions & Rationale
- **P4.02-Q1 — Wave B canonical scope vs. '+ latest frontier' phrase in ROADMAP.md** (`easy`): (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md
  - *Rationale*: Preserves P4.01-Q1's exact 1:1 models.yaml path contract (22/22 Tier-1 complete), avoids arbitrary selection across 1,177 Tier-2 rows, and still anchors late-2026 frontier ceilings (GPT-Ada ECI 177.25, Claude Opus 5.6 174.70, GPT-6.3 Astra 174.66, Gemini 4 Neon 170.89, Kimi K3.1 Pro 161.08, DeepSeek V4.1 Flash 1017 158.75, Claude Opus 4.6 METR v1.1 718.8 min).
  - *Affected files*: `content/models/README.md`, `content/models/allenai/olmo-7b.md`, `content/models/google-deepmind/gemini-1.5-pro.md`, `content/models/openai/gpt-4o-2024-05.md`, `content/models/anthropic/claude-3.5-sonnet-2024-06.md`, `content/models/meta-ai/llama-3.1-405b.md`, `content/models/openai/o1-preview.md`, `content/models/alibaba-qwen/qwen-2.5-72b.md`, `content/models/deepseek/deepseek-v3.md`, `content/models/deepseek/deepseek-r1.md`, `content/models/openai/o3.md`, `content/models/anthropic/claude-4-sonnet.md`, `content/models/openai/gpt-6.1-skydive.md`
- **P4.02-Q2 — GPT-6.1 Skydive zero-eval posture and strict separation from GPT-6.1 Terra** (`easy`): (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13
  - *Rationale*: Enforces AGENTS.md Section 6 non-conflation rule (gpt-6.1-terra != gpt-6.1-skydive) and zero-fabrication standard while still synthesizing Wave 3 computer-use telemetry and the p^n reliability wall.
  - *Affected files*: `content/models/openai/gpt-6.1-skydive.md`, `content/models/README.md`
- **P4.02-Q3 — Handling 10 Wave B upstream data, provenance, and aliasing anomalies** (`moderate`): (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence
  - *Rationale*: Mirrors P4.01-Q3; avoids breaking 33/33 zero-diff offline adapter replays and certified 0-gap Phase 2/3 inventories while recording every discrepancy transparently as audit flags #6-#15.
  - *Affected files*: `content/models/README.md`, `content/models/allenai/olmo-7b.md`, `content/models/google-deepmind/gemini-1.5-pro.md`, `content/models/openai/gpt-4o-2024-05.md`, `content/models/meta-ai/llama-3.1-405b.md`, `content/models/openai/o1-preview.md`, `content/models/alibaba-qwen/qwen-2.5-72b.md`, `content/models/deepseek/deepseek-v3.md`, `content/models/deepseek/deepseek-r1.md`, `content/models/openai/o3.md`, `content/models/anthropic/claude-4-sonnet.md`
- **P4.02-Q4 — Paper VIII synthesis ledger update for Wave B empirical laws** (`easy`): (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl
  - *Rationale*: Quantitatively anchors Paper VIII and Lens 10 to Wave B's decisive structural laws (11.5x FLOP / 9.81x cost inversion, +6.90 ECI from <1% GRPO vs -4.8pp IFEval & ~46pp safety gap, OOD TTC ceilings, and 2.43x-4.28x scaffold variance).
  - *Affected files*: `data/synthesis/findings.jsonl`, `content/models/README.md`

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
