# Phase 4 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `8` across `2` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase 4 execution is recorded here with all options considered, the auto-selected `(Recommended)` choice, and its scientific rationale. Reply on the Phase 4 Gmail thread with `OVERRIDE <STEP_ID>: <instruction>` or `REDO <STEP_ID>` to revise any choice.

## `P4.01` (4 decisions)

### P4.01-Q1: Dossier path naming convention
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `easy`
- **Question**: Should Wave A Tier-1 model dossier filenames match canonical models.yaml IDs 1:1 (content/models/<org_id>/<model_slug>.md) or use shortened human names (e.g. gpt-4.md, llama-1.md)?
- **Options Considered**:
  - (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md) **[CHOSEN]**
  - Shortened display slugs (e.g., gpt-4.md, llama-1.md, mixtral.md)
- **Chosen Option**: (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md)
- **Rationale**: Preserves exact 1:1 joinability with SQLite models.id, avoids future slug collisions across Wave B variants (gpt-4o, gpt-4-turbo, llama-3.1-405b, claude-4), and simplifies automated link/inventory validation in Phase 4 Convergence Wave 4.
- **Affected Files**: `content/models/google-deepmind/transformer-2017.md`, `content/models/google-deepmind/bert-large.md`, `content/models/openai/gpt-2-xl.md`, `content/models/openai/gpt-3-175b.md`, `content/models/google-deepmind/chinchilla-70b.md`, `content/models/openai/gpt-3.5-turbo.md`, `content/models/meta-ai/llama-1-65b.md`, `content/models/openai/gpt-4-0314.md`, `content/models/eleutherai/pythia-12b.md`, `content/models/mistral-ai/mixtral-8x7b.md`

### P4.01-Q2: Model dossiers comparative index
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.01 add a comparative index README under content/models/README.md linking all 10 Wave A dossiers and listing queued Wave 1 audit flags, or write strictly the 10 individual model files?
- **Options Considered**:
  - (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest **[CHOSEN]**
  - Write strictly the 10 individual <org>/<model>.md files with no index
- **Chosen Option**: (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest
- **Rationale**: Provides instant cross-era comparability (FLOP, MFU, tok/param, ECI, E1-E4, citation velocity) and a durable checklist of the 5 data-reconciliation flags discovered during Stage 3 inspection without creating empty Wave B stub files.
- **Affected Files**: `content/models/README.md`

### P4.01-Q3: Handling upstream Phase 2/3 discrepancies discovered during audit
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `moderate`
- **Question**: P4.01 uncovered 5 upstream discrepancies (GPT-3 0.238T vs 0.300T tokens, duplicate bench/math [level-5] vs bench/math-level-5 IDs, GPT-3 MMLU source_id attribution, Google Brain merger HQ label, and coarse Epoch 0 corpus taxonomy). Should P4.01 mutate Phase 2/3 canonical rows now or document them explicitly and defer adapter-safe fixes to Phase 4 Wave 1 Convergence?
- **Options Considered**:
  - (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1 **[CHOSEN]**
  - Patch compute.jsonl, evals.jsonl, and orgs.yaml directly inside P4.01
- **Chosen Option**: (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1
- **Rationale**: Ad-hoc edits to adapter-owned Phase 2/3 tables inside a [DOSSIER] step would break 33/33 zero-diff offline adapter replays and certified 0-gap Phase 2/3 inventories. Explicit in-dossier flagging ensures zero silent error propagation while preserving clean wave-scoped remediation.
- **Affected Files**: `content/models/README.md`, `content/models/openai/gpt-3-175b.md`, `content/models/openai/gpt-2-xl.md`, `content/models/eleutherai/pythia-12b.md`, `content/models/mistral-ai/mixtral-8x7b.md`, `content/models/google-deepmind/transformer-2017.md`, `content/models/google-deepmind/bert-large.md`

### P4.01-Q4: Synthesis ledger update and uniform dossier structure
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.01 enforce a standardized 7-8 section epistemic dossier schema and append a verified cross-model empirical law to data/synthesis/findings.jsonl?
- **Options Considered**:
  - (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl **[CHOSEN]**
  - Free-form per-model essays with no synthesis ledger entry
- **Chosen Option**: (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl
- **Rationale**: Standardized sections guarantee consistent coverage of architecture, compute/MFU, E1-E4 provenance, release-vs-independent evals, harness/snapshot caveats, and counter-evidence across Wave A and upcoming Wave B (P4.02); appending the synthesis finding directly feeds Paper VIII and Lens 10.
- **Affected Files**: `data/synthesis/findings.jsonl`, `content/models/README.md`

## `P4.02` (4 decisions)

### P4.02-Q1: Wave B canonical scope vs. '+ latest frontier' phrase in ROADMAP.md
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.02 author strictly the 12 canonical Wave B Tier-1 models from data/registries/models.yaml (completing 22/22 Tier-1 coverage) while embedding 2025-2026 Tier-2 frontier successor lineage notes and a Frontier Bridge table in content/models/README.md, or mint ad-hoc Tier-2 dossiers outside models.yaml?
- **Options Considered**:
  - (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md **[CHOSEN]**
  - Mint ad-hoc dossiers for selected Tier-2 frontier models outside data/registries/models.yaml
- **Chosen Option**: (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md
- **Rationale**: Preserves P4.01-Q1's exact 1:1 models.yaml path contract (22/22 Tier-1 complete), avoids arbitrary selection across 1,177 Tier-2 rows, and still anchors late-2026 frontier ceilings (GPT-Ada ECI 177.25, Claude Opus 5.6 174.70, GPT-6.3 Astra 174.66, Gemini 4 Neon 170.89, Kimi K3.1 Pro 161.08, DeepSeek V4.1 Flash 1017 158.75, Claude Opus 4.6 METR v1.1 718.8 min).
- **Affected Files**: `content/models/README.md`, `content/models/allenai/olmo-7b.md`, `content/models/google-deepmind/gemini-1.5-pro.md`, `content/models/openai/gpt-4o-2024-05.md`, `content/models/anthropic/claude-3.5-sonnet-2024-06.md`, `content/models/meta-ai/llama-3.1-405b.md`, `content/models/openai/o1-preview.md`, `content/models/alibaba-qwen/qwen-2.5-72b.md`, `content/models/deepseek/deepseek-v3.md`, `content/models/deepseek/deepseek-r1.md`, `content/models/openai/o3.md`, `content/models/anthropic/claude-4-sonnet.md`, `content/models/openai/gpt-6.1-skydive.md`

### P4.02-Q2: GPT-6.1 Skydive zero-eval posture and strict separation from GPT-6.1 Terra
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P4.02 handle openai/gpt-6.1-skydive having 0 evals, 0 composites, 0 pricing rows, and 0 compute rows 25 days post-launch?
- **Options Considered**:
  - (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13 **[CHOSEN]**
  - Backfill openai/gpt-6.1-terra evals and ECI onto openai/gpt-6.1-skydive
- **Chosen Option**: (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13
- **Rationale**: Enforces AGENTS.md Section 6 non-conflation rule (gpt-6.1-terra != gpt-6.1-skydive) and zero-fabrication standard while still synthesizing Wave 3 computer-use telemetry and the p^n reliability wall.
- **Affected Files**: `content/models/openai/gpt-6.1-skydive.md`, `content/models/README.md`

### P4.02-Q3: Handling 10 Wave B upstream data, provenance, and aliasing anomalies
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `moderate`
- **Question**: P4.02 surfaced 10 upstream anomalies (null local_path on arXiv 2402.00838 & 2407.21783, Gemini 1.5 Pro Tier-1/Tier-2 split, GPT-4o OpenRouter 2024-08-06 skew, sparse Llama 3.1 405B LMArena/pricing, o1-preview citation link, Qwen 2.5 72B duplicate MATH L5 + VLM OSWorld mis-attribution, DeepSeek-V3 license tag parity, DeepSeek-R1 consumer-HW flag & rev-05-28 mixing, o3 preview date & pre-cut pricing, Claude 4 Sonnet display scope & missing METR v1.1). Should P4.02 mutate Phase 2/3 tables now or queue them for Phase 4 Wave 1 Convergence?
- **Options Considered**:
  - (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence **[CHOSEN]**
  - Patch Phase 2/3 JSONL and YAML tables directly inside P4.02
- **Chosen Option**: (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence
- **Rationale**: Mirrors P4.01-Q3; avoids breaking 33/33 zero-diff offline adapter replays and certified 0-gap Phase 2/3 inventories while recording every discrepancy transparently as audit flags #6-#15.
- **Affected Files**: `content/models/README.md`, `content/models/allenai/olmo-7b.md`, `content/models/google-deepmind/gemini-1.5-pro.md`, `content/models/openai/gpt-4o-2024-05.md`, `content/models/meta-ai/llama-3.1-405b.md`, `content/models/openai/o1-preview.md`, `content/models/alibaba-qwen/qwen-2.5-72b.md`, `content/models/deepseek/deepseek-v3.md`, `content/models/deepseek/deepseek-r1.md`, `content/models/openai/o3.md`, `content/models/anthropic/claude-4-sonnet.md`

### P4.02-Q4: Paper VIII synthesis ledger update for Wave B empirical laws
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.02 append a single verified multi-ring finding covering MoE/FP8 compute inversion, controlled V3->R1 RLVR ablation, controlled TTC effort curves, and harness variance to data/synthesis/findings.jsonl?
- **Options Considered**:
  - (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl **[CHOSEN]**
  - Author dossiers only with no synthesis ledger entry
- **Chosen Option**: (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl
- **Rationale**: Quantitatively anchors Paper VIII and Lens 10 to Wave B's decisive structural laws (11.5x FLOP / 9.81x cost inversion, +6.90 ECI from <1% GRPO vs -4.8pp IFEval & ~46pp safety gap, OOD TTC ceilings, and 2.43x-4.28x scaffold variance).
- **Affected Files**: `data/synthesis/findings.jsonl`, `content/models/README.md`

