# `/grill-me` Design Interrogation — `P2.15` (`phase_2_step_15`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_15.md`
- **Phase / Unit**: Phase `2` · `P2.15` (`[THEORY]`) — Validate Epochs 0–4 Discontinuities, 4-Factor Growth, 3-Stage Proliferation Lag & Biological Efficiency Baseline
- **Prerequisites Verified**: `P2.03`, `P2.06`, `P2.07`, `P2.08`, `P2.09`, `P2.11`, `P2.13`, `P2.14` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.15`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: we compute and verify the quantitative statistics for P2.15
- **Question**: How should we compute and verify the quantitative statistics for P2.15?
- **Options Considered**:
  - `(Recommended) Add a deterministic TS analyzer (packages/cli/src/ring1a-analysis.ts + 'bun run analyze:ring1a' + math unit tests) so every slope, Chow structural-break F-test, 4-factor regression, proliferation lag, and bio-efficiency ratio in the dossier is 100% reproducible from SQLite` **[CHOSEN]**
  - `Keep the analytical computation inside an ephemeral scratch script (.gemini/.../scratch/) and commit only the curated Markdown dossier and milestones.jsonl (deferring formal analysis code entirely to Phase 7 Python/uv)`
  - `Add a lightweight standalone script under scripts/ without wiring it into packages/cli or bun test`
- **Chosen Option**: (Recommended) Add a deterministic TS analyzer (packages/cli/src/ring1a-analysis.ts + `bun run analyze:ring1a` + math unit tests) so every slope, Chow structural-break F-test, 4-factor regression, proliferation lag, and bio-efficiency ratio in the dossier is 100% reproducible from SQLite
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/ring1a-analysis.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.15` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P2.15 operationalize Lag 2 (Consumer Hardware) and the Biological
- **Question**: How should P2.15 operationalize Lag 2 (Consumer Hardware) and the Biological ~20W Energy Baseline?
- **Options Considered**:
  - `(Recommended) Measure Lag 2 across two explicit total-parameter 4-bit envelopes (Consumer 24-32GB GPU <=36B total params AND Prosumer 128GB unified-memory <=125B total params, excluding >=400B MoEs), without fabricating Tier-2 consumer_hw_runnable_date; derive Biological ratios from exact training tokens/MW in compute.jsonl plus transparent first-principles Joules/task bounds (low/mid/high) from measured evals inference_tokens_per_task vs. 20W human METR task time` **[CHOSEN]**
  - `Use only a single strict Consumer 24GB GPU envelope (<=36B total params) for Lag 2, and restrict the Biological Baseline strictly to training tokens + training MW (omitting derived inference Joules/task until empirical power-meter benchmarks are ingested)`
  - `Backfill estimated consumer_hw_runnable_date onto all <=36B open-weight rows in data/registries/models-tier2.jsonl AND estimated energy_joules_per_task_est onto compute.jsonl so the SQL tables store the derived values directly`
- **Chosen Option**: (Recommended) Measure Lag 2 across two explicit total-parameter 4-bit envelopes (Consumer 24-32GB GPU <=36B total params AND Prosumer 128GB unified-memory <=125B total params, excluding >=400B MoEs), without fabricating Tier-2 consumer_hw_runnable_date; derive Biological ratios from exact training tokens/MW in compute.jsonl plus transparent first-principles Joules/task bounds (low/mid/high) from measured evals inference_tokens_per_task vs. 20W human METR task time
- **Reversibility**: `easy`
- **Affected Files**: `data/registries/models-tier2.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.15` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P2.15 handle Stage 5 hypothesis refinements across SPEC.md and
- **Question**: How should P2.15 handle Stage 5 hypothesis refinements across SPEC.md and canonical registries?
- **Options Considered**:
  - `(Recommended) Keep the 5 canonical era_ids intact in eras.yaml (noting Epoch 4A RLVR vs. 4B Agentic/Computer Use in SPEC.md & the dossier), refine contradicted priors in SPEC.md (v1.3.1-spec) & data/synthesis/mechanisms.yaml (updating the 2-6mo lag prior to the audited 4.3-8.0mo U-curve), populate ~25-30 primary-source-cited rows in milestones.jsonl, and append 2-3 non-duplicative capstone Ring 1A findings to data/synthesis/findings.jsonl` **[CHOSEN]**
  - `Split epoch-4-rlvr-agents-computer-use in eras.yaml into two separate canonical eras (epoch-4a-rlvr and epoch-4b-agents-computer-use) and migrate affected models in models.yaml / models-tier2.jsonl, in addition to SPEC.md / mechanisms.yaml / milestones.jsonl / findings.jsonl`
  - `Keep SPEC.md, eras.yaml, and mechanisms.yaml frozen in P2.15 — log all empirical surprises solely inside content/eras/epoch-0-to-4-validation.md, milestones.jsonl, and findings.jsonl`
- **Chosen Option**: (Recommended) Keep the 5 canonical era_ids intact in eras.yaml (noting Epoch 4A RLVR vs. 4B Agentic/Computer Use in SPEC.md & the dossier), refine contradicted priors in SPEC.md (v1.3.1-spec) & data/synthesis/mechanisms.yaml (updating the 2-6mo lag prior to the audited 4.3-8.0mo U-curve), populate ~25-30 primary-source-cited rows in milestones.jsonl, and append 2-3 non-duplicative capstone Ring 1A findings to data/synthesis/findings.jsonl
- **Reversibility**: `easy`
- **Affected Files**: `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `content/eras/epoch-0-to-4-validation.md`, `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.15` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we compute and verify the quantitative statistics for P2.15 | (Recommended) Add a deterministic TS analyzer (packages/cli/src/ring1a-analysis.ts + `bun run... | `easy` | No |
| Q2 | P2.15 operationalize Lag 2 (Consumer Hardware) and the Biological | (Recommended) Measure Lag 2 across two explicit total-parameter 4-bit envelopes (Consumer 24-... | `easy` | No |
| Q3 | P2.15 handle Stage 5 hypothesis refinements across SPEC.md and | (Recommended) Keep the 5 canonical era_ids intact in eras.yaml (noting Epoch 4A RLVR vs. 4B A... | `easy` | No |
