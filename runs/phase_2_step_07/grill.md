# `/grill-me` Design Interrogation — `P2.07` (`phase_2_step_07`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_07.md`
- **Phase / Unit**: Phase `2` · `P2.07` (`[DATA]`) — Ingest LMArena (Chatbot Arena) Historical Leaderboard Dataset
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.07`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: lmarena sample historical snapshots from lmarena-ai/leaderboard-dataset
- **Question**: How should `lmarena` sample historical snapshots from `lmarena-ai/leaderboard-dataset`?
- **Options Considered**:
  - `(Recommended) Ingest latest unified Bradley-Terry snapshot (all 433 models from 2023 LLaMA-13B to 2026-12-23 across text, text_style_control, coding, vision, webdev) PLUS quarterly historical snapshots sampled from full Parquet (capturing longitudinal Arena Elo drift over time while keeping composites.jsonl compact)` **[CHOSEN]**
  - `Ingest the latest unified snapshot only (~1.4 MB total download, ~1,200 rows covering all 433 historical & frontier models on one consistent Bradley-Terry scale, without downloading the 67 MB full historical Parquet)`
  - `Ingest every daily/weekly snapshot from full Parquet (~159+ dates, tens of thousands of rows in composites.jsonl)`
- **Chosen Option**: (Recommended) Ingest latest unified Bradley-Terry snapshot (all 433 models from 2023 LLaMA-13B to 2026-12-23 across text, text_style_control, coding, vision, webdev) PLUS quarterly historical snapshots sampled from full Parquet (capturing longitudinal Arena Elo drift over time while keeping composites.jsonl compact)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.07` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: CompositeIndexPointSchema represent LMArena votecount, style-controlled & WebDev leaderboards, and
- **Question**: How should `CompositeIndexPointSchema` represent LMArena `vote_count`, style-controlled & WebDev leaderboards, and multiple reasoning-effort variants (e.g. `Claude Opus 4.7` vs `Claude Opus 4.7 (High)` vs `(Max)`)?
- **Options Considered**:
  - `(Recommended) Extend CompositeIndexPointSchema with nullable vote_count and nullable elicitation_mode (plus lmarena_text_style_control & lmarena_webdev index_ids) so default vs. High/Max reasoning-effort Arena ratings are both preserved cleanly without collapsing or losing data` **[CHOSEN]**
  - `Add vote_count and lmarena_text_style_control/lmarena_webdev, but collapse multiple effort variants of the same model to 1 row per (model, index, quarter) keeping the highest-voted variant`
  - `Keep CompositeIndexPointSchema strictly unchanged (omit vote_count, drop style-control & webdev, collapse effort variants to 1 row per model)`
- **Chosen Option**: (Recommended) Extend CompositeIndexPointSchema with nullable vote_count and nullable elicitation_mode (plus lmarena_text_style_control & lmarena_webdev index_ids) so default vs. High/Max reasoning-effort Arena ratings are both preserved cleanly without collapsing or losing data
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.07` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: lmarena reconcile LMArena modelname entries (which include historical community
- **Question**: How should `lmarena` reconcile LMArena `model_name` entries (which include historical community fine-tunes and anonymous test checkpoints) against our canonical model registry?
- **Options Considered**:
  - `(Recommended) Strict canonical matching against existing models ∪ models_tier2 (1,236 models) via aliases.yaml + same-org normalized/date-expanded lookup (zero auto-minting of anonymous or legacy hobbyist Arena checkpoints; unmatched rows logged under PRISMA unmapped_provider_sku)` **[CHOSEN]**
  - `Auto-mint unmatched LMArena models above a minimum vote threshold (e.g. >= 5,000 votes) into models_tier2`
- **Chosen Option**: (Recommended) Strict canonical matching against existing models ∪ models_tier2 (1,236 models) via aliases.yaml + same-org normalized/date-expanded lookup (zero auto-minting of anonymous or legacy hobbyist Arena checkpoints; unmatched rows logged under PRISMA unmapped_provider_sku)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.07` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | lmarena sample historical snapshots from lmarena-ai/leaderboard-dataset | (Recommended) Ingest latest unified Bradley-Terry snapshot (all 433 models from 2023 LLaMA-13... | `easy` | No |
| Q2 | CompositeIndexPointSchema represent LMArena votecount, style-controlled & WebDev leaderboards, and | (Recommended) Extend CompositeIndexPointSchema with nullable vote_count and nullable elicitat... | `moderate` | No |
| Q3 | lmarena reconcile LMArena modelname entries (which include historical community | (Recommended) Strict canonical matching against existing models ∪ models_tier2 (1,236 models)... | `easy` | No |
