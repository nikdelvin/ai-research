# `/grill-me` Design Interrogation — `P2.02` (`phase_2_step_02`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_02.md`
- **Phase / Unit**: Phase `2` · `P2.02` (`[DATA]`) — Ingest Epoch AI Notable & All AI Models (`notable_ai_models.csv`, `all_ai_models.csv`)
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.02`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: Epoch AI model inclusion scope should populate models-tier2.jsonl (targeting
- **Question**: Which Epoch AI model inclusion scope should populate `models-tier2.jsonl` (targeting SPEC.md §2.3's ~500–1,500+ non-hobbyist Tier-2 registry)?
- **Options Considered**:
  - `(Recommended) Fetch and join BOTH CSVs; ingest 'notable_ai_models' (2017+) ∪ 'Frontier'/'Foundation' rows from 'all_ai_models' (~840–870 curated high-signal models, excluding Tier-1 duplicates in 'models.yaml' while linking them via 'aliases.yaml' + 'compute.jsonl'), enriched with 'all_ai_models' FLOP bounds & estimation methods` **[CHOSEN]**
  - `Ingest ALL 3,250 post-2017 rows from 'all_ai_models.csv' into 'models-tier2.jsonl' (including smaller academic ablations and derivative fine-tunes)`
  - `Ingest 'notable_ai_models.csv' (2017+, 829 rows) only, skipping 'all_ai_models.csv' lower/upper FLOP bounds and estimation methods`
- **Chosen Option**: (Recommended) Fetch and join BOTH CSVs; ingest `notable_ai_models` (2017+) ∪ `Frontier`/`Foundation` rows from `all_ai_models` (~840–870 curated high-signal models, excluding Tier-1 duplicates in `models.yaml` while linking them via `aliases.yaml` + `compute.jsonl`), enriched with `all_ai_models` FLOP bounds & estimation methods
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: modelstier2 enforces required foreign keys on orgid -> orgs
- **Question**: `models_tier2` enforces required foreign keys on `org_id -> orgs` and `family_id -> families` (currently 28 orgs and 20 families, vs. 184 primary orgs in Notable 2017+). How should we map organizations and model families?
- **Options Considered**:
  - `(Recommended) Map Epoch org variants via 'aliases.yaml' ('Google'/'DeepMind'/'Google Brain' → 'google-deepmind', 'FAIR'/'Facebook' → 'meta-ai', 'Z.ai (Zhipu AI)' → 'zhipu-ai', etc.), add recurring orgs ('>=3' notable models, ~35–45 orgs) + 4 explicit long-tail umbrella orgs ('other-academic', 'other-industry', 'other-government', 'other-collective', preserving exact raw org names in 'summary'), and expand 'families.yaml' with major notable families + 5 domain catch-all families` **[CHOSEN]**
  - `Auto-mint a distinct 'orgs.yaml' entry for all 184 unique Epoch primary organizations and a per-org family entry in 'families.yaml' (~200+ rows in each registry)`
  - `Restrict ingestion strictly to models from the existing 28 'orgs.yaml' organizations (~400–450 models, excluding ByteDance, Baidu, Tencent, Stanford, CMU, Tsinghua, Stability AI, etc.)`
- **Chosen Option**: (Recommended) Map Epoch org variants via `aliases.yaml` (`Google`/`DeepMind`/`Google Brain` → `google-deepmind`, `FAIR`/`Facebook` → `meta-ai`, `Z.ai (Zhipu AI)` → `zhipu-ai`, etc.), add recurring orgs (`>=3` notable models, ~35–45 orgs) + 4 explicit long-tail umbrella orgs (`other-academic`, `other-industry`, `other-government`, `other-collective`, preserving exact raw org names in `summary`), and expand `families.yaml` with major notable families + 5 domain catch-all families
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/epoch-models.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/compute.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Only ~50.5% (419/829) of post-2017 Notable models have Training
- **Question**: Only ~50.5% (419/829) of post-2017 Notable models have `Training compute (FLOP)` and only ~28–42 have explicit `lower`/`upper` bounds in `all_ai_models.csv`. How should `compute.jsonl` handle partial compute metadata and missing bounds?
- **Options Considered**:
  - `(Recommended) Emit a 'compute.jsonl' record for every ingested Tier-1 & Tier-2 model that has at least one empirical resource field ('FLOP', training tokens, hardware, chip count, training power, or compute cost); keep 'training_flops_low'/'high' strictly 'null' unless Epoch explicitly publishes bounds (zero fabricated uncertainty intervals)` **[CHOSEN]**
  - `Emit 'compute.jsonl' ONLY for models with non-null 'Training compute (FLOP)' and synthesize confidence-based ±2x/±5x 'low'/'high' bounds whenever Epoch omits them`
  - `Emit a 'compute.jsonl' row for every single ingested model (~850+ rows) even when all compute/resource fields are 'null'`
- **Chosen Option**: (Recommended) Emit a `compute.jsonl` record for every ingested Tier-1 & Tier-2 model that has at least one empirical resource field (`FLOP`, training tokens, hardware, chip count, training power, or compute cost); keep `training_flops_low`/`high` strictly `null` unless Epoch explicitly publishes bounds (zero fabricated uncertainty intervals)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/epoch-models.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/compute.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: we record Epoch AI's 2017–2026 Academic vs. Industry Frontier
- **Question**: How should we record Epoch AI's 2017–2026 Academic vs. Industry Frontier Share in `data/history/metascience-tfp.jsonl`?
- **Options Considered**:
  - `(Recommended) Allow ''GLOBAL'' on 'MetascienceTfpSeriesSchema.country_iso2' (matching 'SociologyIndicatorSchema'), populate 2017–2026 'GLOBAL' rows in 'data/history/metascience-tfp.jsonl' using Pure-Academic share of Notable AI models (34.5% in 2017 → 0.0% in 2026), and report Pure-Academic, Any-Academic (52.7% → 0.8%), Collaboration, and Strict-Frontier curves in our inspection report` **[CHOSEN]**
  - `Allow ''GLOBAL'' on 'MetascienceTfpSeriesSchema.country_iso2', but populate 'academic_share_of_frontier_ai_pct' using Any Academic involvement (Pure Academia + Industry-Academia collaborations: 52.7% in 2017 → 0.8% in 2026)`
  - `Do not modify 'history.ts' or write 'metascience-tfp.jsonl' in P2.02; only compute and report Academic vs. Industry shares in our live inspection output and defer 'metascience-tfp.jsonl' to P5.05`
- **Chosen Option**: (Recommended) Allow `'GLOBAL'` on `MetascienceTfpSeriesSchema.country_iso2` (matching `SociologyIndicatorSchema`), populate 2017–2026 `GLOBAL` rows in `data/history/metascience-tfp.jsonl` using Pure-Academic share of Notable AI models (34.5% in 2017 → 0.0% in 2026), and report Pure-Academic, Any-Academic (52.7% → 0.8%), Collaboration, and Strict-Frontier curves in our inspection report
- **Reversibility**: `moderate`
- **Affected Files**: `data/history/metascience-tfp.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.02` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Epoch AI model inclusion scope should populate models-tier2.jsonl (targeting | (Recommended) Fetch and join BOTH CSVs; ingest `notable_ai_models` (2017+) ∪ `Frontier`/`Foun... | `easy` | No |
| Q2 | modelstier2 enforces required foreign keys on orgid -> orgs | (Recommended) Map Epoch org variants via `aliases.yaml` (`Google`/`DeepMind`/`Google Brain` →... | `easy` | No |
| Q3 | Only ~50.5% (419/829) of post-2017 Notable models have Training | (Recommended) Emit a `compute.jsonl` record for every ingested Tier-1 & Tier-2 model that has... | `easy` | No |
| Q4 | we record Epoch AI's 2017–2026 Academic vs. Industry Frontier | (Recommended) Allow `'GLOBAL'` on `MetascienceTfpSeriesSchema.country_iso2` (matching `Sociol... | `moderate` | No |
