# `/grill-me` Design Interrogation — `P2-CW1` (`phase_2_convergence_w1`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_all_model_cards.md`
- **Phase / Unit**: Phase `2` · `P2-CW1` (`[CONV-W1]`) — Phase 2 Convergence Wave 1 — Exhaustive All-Model Card Discovery & Open-Cards Mirroring
- **Prerequisites Verified**: `P2.01`–`P2.15` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: Yes — see flagged Q&A entries below
- **Codebase & Artifact Scope**: All Phase 2 tables, `packages/pipeline/src/adapters/`, `validator.ts`, `ring1a-analysis.ts`, `model-coverage-inventory.md`

---

## Q1: model population should we exhaustively hunt for official model
- **Question**: Which model population should we exhaustively hunt for official model cards / open cards across the web?
- **Options Considered**:
  - `(Recommended) All 522 open-weight models (HF Hub + GitHub fallback for pre-HF academic releases)`
  - `All 522 open-weight models + proprietary system-card metadata digests for top L0 closed frontier models (structured_digest_only, no verbatim mirrors)`
  - `Evaluated open-weight models only (~283 models: all 191 known HF repos + 92 remaining models with ECI/evals/composites, skipping unevaluated 2017–2022 diffusion/bio models)`
  - Custom user selection: `ALL models, even if model is not open-weight companies like Google, OpenAI and Anthropic still publishing model card for their model explaining capabilities, benchmarks, e.t.c.` **[CHOSEN]**
- **Chosen Option**: ALL models, even if model is not open-weight companies like Google, OpenAI and Anthropic still publishing model card for their model explaining capabilities, benchmarks, e.t.c.
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: User directed a custom/non-recommended choice during the original interactive `/grill-me` interview for `P2-CW1`, logged faithfully here from primary session transcript.

## Q2: we store proprietary system cards (OpenAI/Anthropic/Google/xAI) and custom-licensed open-weight
- **Question**: How should we store proprietary system cards (OpenAI/Anthropic/Google/xAI) and custom-licensed open-weight model cards while obeying the public-ready copyright guardrail?
- **Options Considered**:
  - `(Recommended) Store metadata + canonical URL + live SHA-256 in sources.jsonl for ALL ~1,200 models, AND generate clean original analytical Markdown digests (content/sources/digests/<slug>.md) for flagship/ECI closed & restricted cards (never verbatim copyrighted text)` **[CHOSEN]**
  - `Keep content/sources/open-cards/ strictly for verbatim OSI/CC open cards, and store all proprietary/restricted cards strictly as structured_digest_only records in data/observations/sources.jsonl (local_path: null, raw copies cached in gitignored .cache/raw/)`
  - `Generate compact original structured Markdown digests under content/sources/digests/ for EVERY non-permissive model card across all 1,202 models (~800+ files on disk)`
- **Chosen Option**: (Recommended) Store metadata + canonical URL + live SHA-256 in sources.jsonl for ALL ~1,200 models, AND generate clean original analytical Markdown digests (content/sources/digests/<slug>.md) for flagship/ECI closed & restricted cards (never verbatim copyrighted text)
- **Reversibility**: `easy`
- **Affected Files**: `data/observations/sources.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: should we propagate live-verified HF/model-card ground truth back into
- **Question**: How far should we propagate live-verified HF/model-card ground truth back into Phase 2 registries and Ring 1A analysis?
- **Options Considered**:
  - `(Recommended) Full propagation: upgrade Tier-2 licenses, openness (L1 vs L2), missing params_total_b (from safetensors.total), fix misclassified other-industry L0 open models, re-run analyze:ring1a, and update P2.14/P2.15 findings, dossier, SPEC, and walkthrough if any numbers shift` **[CHOSEN]**
  - `Link sources & upgrade licenses/openness only (keep params_total_b and other-industry IDs untouched so P2.15 lag tables stay frozen)`
  - `Sources & cards only (attach primary_source_ids and write open-cards/digests without modifying any Tier-2 model attributes or P2.15 analysis)`
- **Chosen Option**: (Recommended) Full propagation: upgrade Tier-2 licenses, openness (L1 vs L2), missing params_total_b (from safetensors.total), fix misclassified other-industry L0 open models, re-run analyze:ring1a, and update P2.14/P2.15 findings, dossier, SPEC, and walkthrough if any numbers shift
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | model population should we exhaustively hunt for official model | ALL models, even if model is not open-weight companies like Google, OpenAI and Anthropic stil... | `easy` | Yes |
| Q2 | we store proprietary system cards (OpenAI/Anthropic/Google/xAI) and custom-licensed open-weight | (Recommended) Store metadata + canonical URL + live SHA-256 in sources.jsonl for ALL ~1,200 m... | `easy` | No |
| Q3 | should we propagate live-verified HF/model-card ground truth back into | (Recommended) Full propagation: upgrade Tier-2 licenses, openness (L1 vs L2), missing params_... | `easy` | No |
