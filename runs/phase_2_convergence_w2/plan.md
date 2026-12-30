# Implementation Plan — `P2-CW2` (Phase 2 Convergence Wave 2 — Full 1,202-Model Coverage Inventory & Provenance Grading)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_convergence_w2`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_model_inventory.md`

## Goal Description
Build SQLite view `v_model_coverage_inventory`, `bun run inventory:models`, CSV/JSON/MD/HTML deliverables, and honest Grades A–F provenance auditing across 1,202 models.

## Locked Decisions From `grill.md`
- **Q1 (deliverable format and persistence level do you want for)**: (Recommended) Reproducible CLI (`bun run inventory:models`) + SQL view (`v_model_coverage_inventory`) exporting JSON, CSV, and a browsable Markdown ledger (`content/audits/model-coverage-inventory.md`) + interactive HTML filterable artifact
- **Q2 (How detailed should each model's row schema be in)**: (Recommended) Full 30-column audit per model: 5-tier honest provenance grade (A verbatim open-card .. E weak/OpenRouter fallback), local file status (open-card / digest / none), source title & URL, description quality (curated vs auto-generated Epoch/OR boilerplate), core specs (release_date, tier, org, family, openness, license, params_total/active, context_window, compute FLOPs/tokens/power/cost), observation counts (evals, distinct benchmarks, ECI, LMArena, METR, pricing_perf), AND per-ada...
- **Q3 (Should this plan focus strictly on building the transparent)**: (Recommended) Audit & transparency first: build the reproducible 30-column inventory (SQL view, CLI, JSON/CSV, Markdown ledger, interactive filterable HTML), AND immediately qualify our overstated "100% model-specific" claims in docs (distinguishing Tier A-C dedicated cards vs Tier D shared vs Tier E 43 fallbacks) — leave data backfills for a targeted follow-up after you inspect the full gap matrix

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Full 1,202-Model Coverage Inventory, Provenance Grading & Gap Diagnostic Plan

## Goal Description

Replace the overly coarse `"1,202 / 1,202 = 100.0% model-specific primary-source coverage"` summary with a **brutally transparent, reproducible, 30-column per-model coverage & gap inventory** covering every single model in `ai-research` (`22` Tier-1 + `1,180` Tier-2 = `1,202` models), exposing exact gaps across primary-source quality, local Markdown artifacts, description/summary depth, architecture/compute specs, benchmarks/evaluations, pricing, and all `18` Phase 2 data sources.

### Baseline Reality Verified From Live `dist/ai-research.sqlite`
1. **Honest 5-Tier Primary-Source Provenance Breakdown (`1,202` models)**:
   - **Grade `A` — Verbatim OSI Open-Card on Disk (`open-cards/*.md`)**: **`252`** (`21.0%`: `238` HF Hub + `14` classic GitHub OSI)
   - **Grade `B` — Dedicated 1-to-1 Card/Paper (`1` model per official URL)**: **`736`** (`61.2%`: `176` HF restricted [`66` w/ local digest, `110` metadata-only] + `560` papers/system cards/lab blogs [`85` w/ local digest, `475` metadata-only]) → **`988 / 1,202` (`82.2%`) strictly 1-to-1 dedicated**
   - **Grade `C` — Shared Family Paper / Blog (`>1` model sharing 1 official URL)**: **`171`** (`14.2%`: `107` w/ local digest, `64` metadata-only) → **`1,159 / 1,202` (`96.4%`) backed by official lab/paper/HF/GH primary sources**
   - **Grade `D` — Generic Lab Docs / Hub URL (weak provenance gap)**: **`22`** (`1.8%`: e.g., `platform.openai.com/docs/models`, `deepmind.google/discover/model-cards/`, `docs.x.ai/developers/models`, `sakana.ai/`, `upstage.ai/solar`)
   - **Grade `E` — Aggregator Catalog Fallback (`openrouter.ai/<slug>`) or Missing**: **`21`** (`1.7%`: niche API-only models with no discovered standalone paper/blog; `0` completely unlinked)
   - **Local `.md` Artifact Status**: `510 / 1,202` (`42.4%`) have a local file (`252` in `open-cards/` + `258` linked to `digests/`); **`692 / 1,202` (`57.6%`)** are URL+metadata rows only in `sources.jsonl`.
2. **Description (`summary`) Quality Audit (`1,202` models)**:
   - `curated_prose` (Tier-1 `models.yaml`): **`22`** (`1.8%`)
   - `epoch_structured_template` (`Org | Domain | Epoch criteria`): **`833`** (`69.3%`)
   - `epoch_bench_stub` (`Auto-registered from Epoch AI Benchmarks/ECI`): **`195`** (`16.2%`)
   - `openrouter_api_stub` (`Ingested from OpenRouter API (...)`): **`152`** (`12.6%`)
3. **Quantitative Spec & Observation Completeness (`1,202` models)**:
   - `release_date`: `100.0%` (`1,202`) · `params_total_b`: `62.9%` (`756`) · `family_id`: `41.5%` (`499`) · `pricing_perf`: `37.4%` (`449`) · `evals`: `36.9%` (`444`) · `training_flops_mid`: `36.4%` (`437`) · `params_active_b`: `29.4%` (`353`) · `context_window_tokens`: `29.0%` (`349`) · `training_tokens_trillions`: `26.0%` (`313`) · `epoch_eci`: `24.2%` (`291`) · `lmarena`: `23.1%` (`278`) · `training_power_mw`: `17.6%` (`212`) · `metr_horizon`: `3.2%` (`39`).

---

## Architecture & Data Flow

```mermaid
flowchart LR
    DB["dist/ai-research.sqlite\n(models, models_tier2, sources, aliases,\ncompute, evals, composites, pricing_perf)"]
    VIEW["SQL View\nv_model_coverage_inventory\n(30 columns × 1,202 rows)"]
    CLI["bun run inventory:models\n(packages/cli/src/model-inventory.ts)"]

    JSON["dist/views/v_model_coverage_inventory.json\n& model-coverage-inventory.json"]
    CSV["dist/views/model-coverage-inventory.csv\n(RFC-4180 30-col full table)"]
    MD["content/audits/model-coverage-inventory.md\n(Executive Gap Matrices +\n43 Weak-Source Audit +\nFull 1,202-Row Ledger)"]
    HTML["dist/views/model-coverage-inventory.html\n+ Interactive Artifact Copy\n(Instant Search, Filter & Sort)"]

    DB --> VIEW --> CLI
    VIEW --> JSON
    CLI --> CSV
    CLI --> MD
    CLI --> HTML
```

---

## User Review Required

> [!NOTE]
> **Audit-First Discipline (No Silent Data Mutations)**: Per your choice, this pass builds the transparent 30-column inventory tooling and corrects the overstated `"100% model-specific"` wording across repository docs **without** running speculative data/digest backfills. Once you inspect the full interactive HTML/CSV/Markdown gap matrices, you can pick exactly which gap clusters to target next (e.g., upgrading the `43` Grade `D`/`E` URLs, mining `context_window_tokens` from HF `config.json`, backfilling `family_id`, or expanding digests beyond Tier-1/ECI).

> [!IMPORTANT]
> **Markdown Ledger Size & Readability**: A full `1,202`-row table in `content/audits/model-coverage-inventory.md` is ~`320 KB` of clean, git-diffable text (organized with executive summary matrices at the top, followed by dedicated breakdown tables for all `43` Grade `D`/`E` weak-provenance models and all `22` Tier-1 anchors, then the complete `1,202`-row compact ledger ordered by `tier ASC, eci_score DESC, release_date DESC`), while the full 30-column wide dataset lives in `dist/views/model-coverage-inventory.csv` / `.json` and the zero-dependency interactive HTML explorer (`<Artifact Directory>/model_coverage_inventory.html` + `dist/views/model-coverage-inventory.html`).

---

## Proposed Changes

### 1. Canonical 30-Column SQLite View (`packages/cli/src/db-builder.ts`)

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
Add **`v_model_coverage_inventory`** (10th analytical view) to `ANALYTICAL_VIEWS_SQL`, uniting `models` (`tier = 1`) and `models_tier2` (`tier = 2`) with `orgs`, `sources` (via `json_each(primary_source_ids)`), `compute`, `evals`, `composites`, `pricing_perf`, and `aliases` to emit **30 deterministic columns per model**:

| # | Column Group | Columns |
| :---: | :--- | :--- |
| `1–8` | **Identity & Taxonomy** | `model_id`, `name`, `tier`, `org_id`, `org_name`, `era_id`, `family_id`, `release_date` |
| `9–11` | **Access & Description** | `openness_level`, `license_spdx`, `description_quality` (`curated_prose` \| `epoch_structured_template` \| `epoch_bench_stub` \| `openrouter_api_stub`) |
| `12–18` | **Primary-Source Provenance** | `provenance_grade` (`A_verbatim_open_card` \| `B_dedicated_card_or_paper` \| `C_shared_family_card` \| `D_generic_hub_url` \| `E_aggregator_fallback` \| `F_none`), `local_card_status` (`open_card_md` \| `digest_md` \| `metadata_only` \| `none`), `primary_source_id`, `primary_source_kind`, `primary_source_title`, `primary_source_url`, `local_card_path` |
| `19–24` | **Architecture & Compute Specs** | `params_total_b`, `params_active_b`, `context_window_tokens`, `training_flops_mid`, `training_tokens_trillions`, `training_power_mw` |
| `25–28` | **Evaluation & Pricing Depth** | `eval_count`, `distinct_benchmarks`, `eci_score`, `pricing_points` |
| `29–30` | **Per-Adapter Source Presence & Gap Tags** | `present_sources` (JSON array / pipe list across all 18 Phase 2 sources: `epoch-models`, `epoch-benchmarks`, `openrouter`, `models-dev`, `litellm-history`, `lmarena`, `swebench`, `terminal-bench`, `arc-prize`, `osworld`, `browsergym-leaderboard`, `screenspot-pro`, `metr-horizon`, `evaleval-eee`, `frontier-suites`, `hf-cards`, `arxiv`, `model-cards`), `missing_gaps` (explicit diagnostic tags: `weak_provenance_url`, `no_local_md`, `thin_summary`, `missing_family`, `missing_params_total`, `missing_params_active`, `missing_context`, `missing_compute_flops`, `missing_compute_tokens`, `missing_evals`, `missing_eci`, `missing_lmarena`, `missing_pricing`) |

*(And `db-builder.ts` automatically exports `dist/views/v_model_coverage_inventory.json` during `bun run build:db`!)*

---

### 2. Reproducible Inventory Generator & CLI Command (`packages/cli`)

#### [NEW] [model-inventory.ts](packages/cli/src/model-inventory.ts)
- Exports pure, testable functions:
  - `classifyDescriptionQuality(tier: number, summary: string)`
  - `classifyProvenanceGrade(params)` (enforcing the exact 5-tier scale `A`–`E` + `F_none` and explicit `GENERIC_HUB_PATTERNS`)
  - `buildModelCoverageInventory(rootDir: string)` reading `dist/ai-research.sqlite` (`v_model_coverage_inventory` + exact per-adapter presence flags for all 18 Phase 2 sources) and returning:
    - `summary`: executive completeness percentages by provenance grade (`A`–`E`), local `.md` status, description quality, spec/compute/eval/pricing fields, openness (`L0`/`L1`/`L2`/`L4`), era (`2017–2026`), top organizations, and all `18` Phase 2 sources.
    - `rows`: all `1,202` enriched 30-column records (including explicit boolean flags for all 18 sources in CSV/JSON and pipe-delimited summary strings).
  - `renderInventoryCsv(rows)`: clean RFC-4180 CSV exporter (all `1,202` rows × `30` core columns + `18` per-source boolean columns).
  - `renderInventoryMarkdown(inventory)`: generates [content/audits/model-coverage-inventory.md](content/audits/model-coverage-inventory.md) containing:
    1. Executive Provenance & Completeness Dashboards (Overall, by Openness, by Release Year `2017–2026`, by Top 20 Orgs, and by Phase 2 Data Source `1–18`).
    2. Explicit **Weak-Provenance Gap Register** (all `43` Grade `D` generic-hub and Grade `E` OpenRouter-fallback models with their exact current URL, org, date, ECI/eval status).
    3. Explicit **High-Impact Gap Clusters** (e.g., ECI-scored models missing `params_total_b`, `context_window_tokens`, `compute`, or `pricing_perf`; open-weight models missing `open-cards/` or `params_total_b`).
    4. Full **`1,202`-Row Complete Model Inventory Ledger** (clickable links to local `open-cards/` or `digests/` files where present, provenance grade, local status, source title, release date, openness/license, params, context, FLOPs, ECI, evals/benchmarks, pricing, present source count, and explicit `missing_gaps` tags).
  - `renderInventoryHtml(inventory)`: generates a clean, self-contained, zero-CDN interactive HTML explorer (`dist/views/model-coverage-inventory.html` + optional `--html <path>`) with live search, multi-facet filters (provenance grade `A`–`E`, local `.md` status, openness, tier, description quality, missing-gap filter, source presence filter), sortable columns, KPI summary cards, and CSV download button.
- Supports `writeModelInventoryArtifacts(rootDir, { writeMarkdown, writeDist, htmlPath })`.

#### [MODIFY] [index.ts](packages/cli/src/index.ts) & [package.json](package.json)
- Wire **`bun run inventory:models [--json] [--write] [--html <path>]`** in `packages/cli/src/index.ts` and root `package.json`:
  - Default (`bun run inventory:models`): prints concise executive completeness summary tables to stdout.
  - `--json`: prints full structured inventory JSON to stdout.
  - `--write`: writes `dist/views/model-coverage-inventory.{json,csv,html}` and updates `content/audits/model-coverage-inventory.md`.
  - `--html <path>`: additionally writes the standalone interactive HTML explorer to `<path>` (used to publish `<Artifact Directory>/model_coverage_inventory.html`).

---

### 3. Unit Tests & View-Count Alignment (`packages/cli/test/`)

#### [NEW] [model-inventory.test.ts](packages/cli/test/model-inventory.test.ts)
- Unit-test `classifyDescriptionQuality`, `classifyProvenanceGrade` (`A`–`E` & generic hub/OpenRouter detection), `renderInventoryCsv` (RFC-4180 quoting), and integration-test `buildModelCoverageInventory` against `dist/ai-research.sqlite` verifying:
  - Exactly `1,202` rows (`0` duplicates, `0` dropped models)
  - Sum of provenance grades `A + B + C + D + E + F === 1,202`
  - Every `A_verbatim_open_card` row has an existing `content/sources/open-cards/*.md` path
  - Every `digest_md` row has an existing `content/sources/digests/*.md` path
  - `v_model_coverage_inventory` SQLite view returns `1,202` rows cleanly.

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Update `expect(dbResult.viewsWritten.length).toBe(10)` (reflecting the new 10th view `v_model_coverage_inventory`).

---

### 4. Honest Provenance Phrasing Recalibration Across Repository Docs

Replace the unqualified `"1,202/1,202 = 100.0% model-specific primary-source coverage"` wording with the exact audited 5-tier breakdown (`988/1,202` = `82.2%` strictly 1-to-1 dedicated [`252` verbatim OSI open-cards + `736` dedicated HF/paper/card refs], `171/1,202` = `14.2%` shared family cards/papers [`96.4%` official lab/paper provenance], `43/1,202` = `3.6%` weak hub/OpenRouter fallbacks; `510/1,202` = `42.4%` with local `.md` artifacts) and link [content/audits/model-coverage-inventory.md](content/audits/model-coverage-inventory.md) in:
- [README.md](README.md)
- [ROADMAP.md](ROADMAP.md) (`P2.14` & `P2.15` notes)
- [SPEC.md](SPEC.md)
- [AGENTS.md](AGENTS.md)
- [content/eras/epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md)
- `walkthrough.md`

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — must exit `0` (`tsc --noEmit`, `biome check .` 0 warnings/errors, `bun test` all suites passing including new `model-inventory.test.ts`, `bun run validate` 0 errors, `bun run build:db` emitting 10 JSON views incl. `v_model_coverage_inventory.json`, `bun run export:parquet`).
2. `bun run inventory:models --write --html <Artifact Directory>/model_coverage_inventory.html` — verify deterministic generation of `content/audits/model-coverage-inventory.md`, `dist/views/model-coverage-inventory.{json,csv,html}`, and the interactive HTML artifact.
3. Live SQLite verification: `bun run query "SELECT provenance_grade, COUNT(*) AS n FROM v_model_coverage_inventory GROUP BY provenance_grade ORDER BY provenance_grade"` matches TypeScript summary totals identically (`sum = 1,202`).
4. Verify all `18 / 18` adapters remain exact `0`-diff offline replay and `0` broken local Markdown links across root docs and `content/audits/model-coverage-inventory.md`.

### Manual Verification
- Inspect the generated executive gap matrices, all `43` Grade `D`/`E` weak-provenance models, and high-impact ECI/open-weight spec gaps directly in [content/audits/model-coverage-inventory.md](content/audits/model-coverage-inventory.md) and the interactive filterable HTML artifact (`model_coverage_inventory.html`).

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
