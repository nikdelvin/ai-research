# `/grill-me` Design Interrogation — `P2.14` (`phase_2_step_14`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_14.md`
- **Phase / Unit**: Phase `2` · `P2.14` (`[DATA]`) — Ingest Hugging Face Open Model Cards & arXiv / Semantic Scholar Primary Papers
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.14`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: We have 150 huggingface-hub aliases in aliases.yaml (plus 4
- **Question**: We have 150 huggingface-hub aliases in aliases.yaml (plus 4 classic Tier-1 HF repos like gpt2-xl, bert-large, pythia-12b, mixtral-8x7b), and live HF API verification returns exact SPDX license tags (whereas 127 Tier-2 rows currently have placeholder 'Open-Weights'). How broad should hf-cards.ts be?
- **Options Considered**:
  - `(Recommended) Curated ~30 flagship open-weight models across all eras/families (all Tier-1 open models + frontier Tier-2 open families: Qwen, DeepSeek, Llama, Gemma, Mistral/Mixtral, OLMo, GPT-OSS, GLM, Kimi, Nemotron, Phi-4, MiniMax) — mirroring full README.md into content/sources/open-cards/ ONLY when live HF SPDX passes PERMISSIVE_SNAPSHOT_LICENSES, recording structured_digest_only for restricted open-weights, and upgrading generic 'Open-Weights' licenses in models_tier2.jsonl to verified SPDX` **[CHOSEN]**
  - `Mirror ALL ~150+ HF-aliased models in aliases.yaml (adds ~100+ full Markdown model cards into Git under content/sources/open-cards/)`
  - `Mirror ONLY the 9 Tier-1 open-weight models in models.yaml (bert-large, gpt-2-xl, pythia-12b, mixtral-8x7b, olmo-7b, deepseek-v3, deepseek-r1 permissive snapshots + llama-3.1-405b & qwen-2.5-72b structured_digest_only)`
- **Chosen Option**: (Recommended) Curated ~30 flagship open-weight models across all eras/families (all Tier-1 open models + frontier Tier-2 open families: Qwen, DeepSeek, Llama, Gemma, Mistral/Mixtral, OLMo, GPT-OSS, GLM, Kimi, Nemotron, Phi-4, MiniMax) — mirroring full README.md into content/sources/open-cards/ ONLY when live HF SPDX passes PERMISSIVE_SNAPSHOT_LICENSES, recording structured_digest_only for restricted open-weights, and upgrading generic 'Open-Weights' licenses in models_tier2.jsonl to verified ...
- **Reversibility**: `easy`
- **Affected Files**: `README.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.14` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: Live probing confirmed Semantic Scholar returns HTTP 429 without
- **Question**: Live probing confirmed Semantic Scholar returns HTTP 429 without an API key, whereas arXiv Atom API and OpenAlex CC0 both return HTTP 200 zero-auth with exact cited_by_count and yearly counts_by_year velocity (e.g., Vaswani et al. Transformer = 137,305 citations). How should arxiv.ts handle citation velocity and Tier-1 paper linkage?
- **Options Considered**:
  - `(Recommended) Harvest canonical arXiv metadata via arXiv Atom API + citation counts & yearly velocity via OpenAlex CC0 (zero-auth, 200 OK; optional Semantic Scholar enrichment only when SEMANTIC_SCHOLAR_API_KEY is set), add nullable citation_count & citation_velocity_per_yr fields to PrimarySourceSchema, and wire primary_source_ids on all 22 Tier-1 models in models.yaml (plus foundational scaling/benchmark papers)` **[CHOSEN]**
  - `Use arXiv Atom API + OpenAlex CC0 for citation counts, keep PrimarySourceSchema unchanged (log citation velocity only in a Markdown audit note / walkthrough rather than structured columns), and wire primary_source_ids on models.yaml`
  - `Require SEMANTIC_SCHOLAR_API_KEY in .env and skip citation velocity whenever Semantic Scholar returns 429`
- **Chosen Option**: (Recommended) Harvest canonical arXiv metadata via arXiv Atom API + citation counts & yearly velocity via OpenAlex CC0 (zero-auth, 200 OK; optional Semantic Scholar enrichment only when SEMANTIC_SCHOLAR_API_KEY is set), add nullable citation_count & citation_velocity_per_yr fields to PrimarySourceSchema, and wire primary_source_ids on all 22 Tier-1 models in models.yaml (plus foundational scaling/benchmark papers)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/hf-cards.ts`, `packages/pipeline/src/adapters/arxiv.ts`, `data/observations/sources.jsonl`, `content/sources/open-cards/`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.14` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: ly should we enforce snapshot staging and SHA-256 integrity
- **Question**: How strictly should we enforce snapshot staging and SHA-256 integrity for mirrored open-weight model cards in content/sources/open-cards/?
- **Options Considered**:
  - `(Recommended) Stage permissive Markdown snapshots cleanly inside staging/<runId>/files/ so dry-runs never touch content/, copy them atomically into content/sources/open-cards/ during merge --apply, and add a Pass 4 invariant in validator.ts checking that every full_markdown_snapshot source has an existing local_path matching content_sha256` **[CHOSEN]**
  - `Write permissive Markdown snapshots directly to content/sources/open-cards/ during sync (skipping when dryRun=true) and add the Pass 4 local_path + SHA-256 check in validator.ts`
  - `Keep staging.ts and validator.ts unchanged; rely solely on Zod's PrimarySourceSchema PERMISSIVE_SNAPSHOT_LICENSES check`
- **Chosen Option**: (Recommended) Stage permissive Markdown snapshots cleanly inside staging/<runId>/files/ so dry-runs never touch content/, copy them atomically into content/sources/open-cards/ during merge --apply, and add a Pass 4 invariant in validator.ts checking that every full_markdown_snapshot source has an existing local_path matching content_sha256
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/hf-cards.ts`, `packages/pipeline/src/adapters/arxiv.ts`, `data/observations/sources.jsonl`, `content/sources/open-cards/`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.14` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | We have 150 huggingface-hub aliases in aliases.yaml (plus 4 | (Recommended) Curated ~30 flagship open-weight models across all eras/families (all Tier-1 op... | `easy` | No |
| Q2 | Live probing confirmed Semantic Scholar returns HTTP 429 without | (Recommended) Harvest canonical arXiv metadata via arXiv Atom API + citation counts & yearly ... | `moderate` | No |
| Q3 | ly should we enforce snapshot staging and SHA-256 integrity | (Recommended) Stage permissive Markdown snapshots cleanly inside staging/<runId>/files/ so dr... | `easy` | No |
