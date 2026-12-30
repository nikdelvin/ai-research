# `/grill-me` Design Interrogation — `P2-CW2` (`phase_2_convergence_w2`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_model_inventory.md`
- **Phase / Unit**: Phase `2` · `P2-CW2` (`[CONV-W2]`) — Phase 2 Convergence Wave 2 — Full 1,202-Model Coverage Inventory & Provenance Grading
- **Prerequisites Verified**: `P2.01`–`P2.15` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: All Phase 2 tables, `packages/pipeline/src/adapters/`, `validator.ts`, `ring1a-analysis.ts`, `model-coverage-inventory.md`

---

## Q1: deliverable format and persistence level do you want for
- **Question**: What deliverable format and persistence level do you want for the full 1,202-model inventory and gap matrix?
- **Options Considered**:
  - `(Recommended) Reproducible CLI ('bun run inventory:models') + SQL view ('v_model_coverage_inventory') exporting JSON, CSV, and a browsable Markdown ledger ('content/audits/model-coverage-inventory.md') + interactive HTML filterable artifact` **[CHOSEN]**
  - `Curated Markdown ledger + CSV file only ('content/audits/model-coverage-inventory.md' + 'dist/views/model-coverage-inventory.csv')`
  - `One-off interactive HTML / Markdown report artifact only (no changes to CLI, SQL views, or repo files)`
- **Chosen Option**: (Recommended) Reproducible CLI (`bun run inventory:models`) + SQL view (`v_model_coverage_inventory`) exporting JSON, CSV, and a browsable Markdown ledger (`content/audits/model-coverage-inventory.md`) + interactive HTML filterable artifact
- **Reversibility**: `easy`
- **Affected Files**: `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW2` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: How detailed should each model's row schema be in
- **Question**: How detailed should each model's row schema be in `v_model_coverage_inventory`, CSV/JSON exports, and the Markdown/HTML inventory?
- **Options Considered**:
  - `(Recommended) Full 30-column audit per model: 5-tier honest provenance grade (A verbatim open-card .. E weak/OpenRouter fallback), local file status (open-card / digest / none), source title & URL, description quality (curated vs auto-generated Epoch/OR boilerplate), core specs (release_date, tier, org, family, openness, license, params_total/active, context_window, compute FLOPs/tokens/power/cost), observation counts (evals, distinct benchmarks, ECI, LMArena, METR, pricing_perf), AND per-adapter presence flags across all 18 Phase 2 sources + explicit missing_gaps tags` **[CHOSEN]**
  - `Compact 18-column audit per model: provenance grade, local file status, title, release_date, openness/license, params/context/compute flags, eval/benchmark/ECI/LMArena/pricing counts, and missing_gaps tags (omitting individual per-adapter boolean columns)`
  - `Split into two separate reports: (1) Source & Card Provenance Ledger (open-cards, digests, URLs, titles, descriptions) and (2) Quantitative Spec & Eval Completeness Matrix (params, context, compute, benchmarks, pricing)`
- **Chosen Option**: (Recommended) Full 30-column audit per model: 5-tier honest provenance grade (A verbatim open-card .. E weak/OpenRouter fallback), local file status (open-card / digest / none), source title & URL, description quality (curated vs auto-generated Epoch/OR boilerplate), core specs (release_date, tier, org, family, openness, license, params_total/active, context_window, compute FLOPs/tokens/power/cost), observation counts (evals, distinct benchmarks, ECI, LMArena, METR, pricing_perf), AND per-ada...
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW2` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Should this plan focus strictly on building the transparent
- **Question**: Should this plan focus strictly on building the transparent 1,202-model inventory + fixing overstated provenance phrasing first, or also run data/digest backfills in the same pass?
- **Options Considered**:
  - `(Recommended) Audit & transparency first: build the reproducible 30-column inventory (SQL view, CLI, JSON/CSV, Markdown ledger, interactive filterable HTML), AND immediately qualify our overstated "100% model-specific" claims in docs (distinguishing Tier A-C dedicated cards vs Tier D shared vs Tier E 43 fallbacks) — leave data backfills for a targeted follow-up after you inspect the full gap matrix` **[CHOSEN]**
  - `Audit + close quick provenance gaps now: build the full 30-column inventory AND generate local analytical digests for all 692 remaining metadata-only models + try to upgrade the 43 generic/OpenRouter fallback URLs in the same pass`
  - `Audit + deep spec backfill now: build the full 30-column inventory, upgrade the 43 weak URLs, mine HF config.json for missing context_window_tokens across open models, and backfill missing family_id mappings in the same pass`
- **Chosen Option**: (Recommended) Audit & transparency first: build the reproducible 30-column inventory (SQL view, CLI, JSON/CSV, Markdown ledger, interactive filterable HTML), AND immediately qualify our overstated "100% model-specific" claims in docs (distinguishing Tier A-C dedicated cards vs Tier D shared vs Tier E 43 fallbacks) — leave data backfills for a targeted follow-up after you inspect the full gap matrix
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-CW2` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | deliverable format and persistence level do you want for | (Recommended) Reproducible CLI (`bun run inventory:models`) + SQL view (`v_model_coverage_inv... | `easy` | No |
| Q2 | How detailed should each model's row schema be in | (Recommended) Full 30-column audit per model: 5-tier honest provenance grade (A verbatim open... | `moderate` | No |
| Q3 | Should this plan focus strictly on building the transparent | (Recommended) Audit & transparency first: build the reproducible 30-column inventory (SQL vie... | `easy` | No |
