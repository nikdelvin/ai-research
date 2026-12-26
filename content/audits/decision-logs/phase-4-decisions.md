# Phase 4 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `4` across `1` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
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

