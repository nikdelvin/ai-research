# `/grill-me` Design Interrogation — `P3.07` (`phase_3_step_07`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_07.md`
- **Phase / Unit**: Phase `3` · `P3.07` (`[DATA]`) — Compile Open Reference Pretraining Corpus Mixes (`open-corpus-mixes.jsonl`)
- **Prerequisites Verified**: `P3.01`, `P3.04`, `P3.05` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.07`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: P3.07 Scope (1/3): Which reference pretraining corpora should we
- **Question**: P3.07 Scope (1/3): Which reference pretraining corpora should we compile into open-corpus-mixes.jsonl? (Live HTTP 200 arXiv HTML papers & HF cards verified for all 12; Nemotron-CC adds the Wave 1->2 synthetic rewrite bridge & global-unique dedup audit of FineWeb-Edu/DCLM, and OLMo 2 / Dolmino-Mix adds 2025 mid-training annealing ratios.)
- **Options Considered**:
  - `(Recommended) 12 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (arXiv:2412.02595, already named in SPEC.md) + OLMo 2 / Dolmino-Mix (arXiv:2501.00656)` **[CHOSEN]**
  - `11 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (matches SPEC.md:339 exactly)`
  - `10 corpora only: strictly the 10 corpora currently seeded in data/corpora/open-corpora.yaml`
- **Chosen Option**: (Recommended) 12 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (arXiv:2412.02595, already named in SPEC.md) + OLMo 2 / Dolmino-Mix (arXiv:2501.00656)
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/open-corpora.yaml`, `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.07` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P3.07 Schema & Waterfall (2/3): How should we model
- **Question**: P3.07 Schema & Waterfall (2/3): How should we model sub-components, upsampling epochs (0.5x-6.0x), and multi-stage deduplication attrition (e.g., FineWeb 36T->20T->15T vs 4T global; DCLM 240T->3.8T vs 1.0T unique; Common Pile 7.56TB->1.84TB) in OpenCorpusMixSchema?
- **Options Considered**:
  - `(Recommended) Extend OpenCorpusMixSchema with optional metadata (component_label, epoch_multiplier, doc_count_millions, raw_size_gb, retention_pct, tokenizer_basis) + record both component mixes AND multi-stage dedup/upsampling waterfall slices (each corpus+version+dedup_state slice summing to 100%)` **[CHOSEN]**
  - `Extend OpenCorpusMixSchema with optional metadata, but record only the single final release stage per corpus (skip intermediate raw/global-dedup waterfall stages)`
  - `Keep OpenCorpusMixSchema unchanged (no new fields) and collapse multiple sub-components into one row per component_source_id`
- **Chosen Option**: (Recommended) Extend OpenCorpusMixSchema with optional metadata (component_label, epoch_multiplier, doc_count_millions, raw_size_gb, retention_pct, tokenizer_basis) + record both component mixes AND multi-stage dedup/upsampling waterfall slices (each corpus+version+dedup_state slice summing to 100%)
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/open-corpus-mixes.jsonl`, `data/observations/sources.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.07` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.07 Pipeline & Verification Architecture (3/3): How should we
- **Question**: P3.07 Pipeline & Verification Architecture (3/3): How should we ingest and verify the 12 corpora's E1 tables? (All 12 corpora have live zero-auth HTTP 200 arXiv HTML papers or HF READMEs; bigcode/the-stack-v2 HF card is 401-gated so we use its open arXiv:2402.19173 paper instead.)
- **Options Considered**:
  - `(Recommended) Build zero-auth adapter open-corpora-cards (#31, matching SPEC.md:878) that fetches & SHA-256-caches all HTTP 200 arXiv HTML papers & HF READMEs, deterministically parses/verifies all E1 tables (0-diff offline replay), adds Pass 4m share-sum & waterfall validation, and adds SQL view v_open_corpus_waterfall` **[CHOSEN]**
  - `Build open-corpora-cards adapter + Pass 4m validator, but skip adding a new SQL view`
  - `Hand-curate static data/corpora/open-corpus-mixes.jsonl directly without an ingestion adapter or cached primary paper hashes`
- **Chosen Option**: (Recommended) Build zero-auth adapter open-corpora-cards (#31, matching SPEC.md:878) that fetches & SHA-256-caches all HTTP 200 arXiv HTML papers & HF READMEs, deterministically parses/verifies all E1 tables (0-diff offline replay), adds Pass 4m share-sum & waterfall validation, and adds SQL view v_open_corpus_waterfall
- **Reversibility**: `moderate`
- **Affected Files**: `data/corpora/open-corpus-mixes.jsonl`, `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.07` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | P3.07 Scope (1/3): Which reference pretraining corpora should we | (Recommended) 12 corpora: all 10 seeded in open-corpora.yaml + Nemotron-CC (arXiv:2412.02595,... | `easy` | No |
| Q2 | P3.07 Schema & Waterfall (2/3): How should we model | (Recommended) Extend OpenCorpusMixSchema with optional metadata (component_label, epoch_multi... | `moderate` | No |
| Q3 | P3.07 Pipeline & Verification Architecture (3/3): How should we | (Recommended) Build zero-auth adapter open-corpora-cards (#31, matching SPEC.md:878) that fet... | `moderate` | No |
