# `/grill-me` Design Interrogation — `P3.11` (`phase_3_step_11`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_11.md`
- **Phase / Unit**: Phase `3` · `P3.11` (`[THEORY]`) — Triangulate Per-Field Token Budgets & Validate Top-5 Scientific Capability Hypothesis
- **Prerequisites Verified**: `P2.15`, `P3.01`, `P3.02`, `P3.03`, `P3.04`, `P3.07`, `P3.08`, `P3.09` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.11`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: Our live SQL audit found 26/28 fields populated in
- **Question**: Our live SQL audit found 26/28 fields populated in `field_token_stock` (`cybersecurity` and `computer-use-workflows` have 0 rows) and overlapping multi-source observations (e.g., SWH + GitHub, WorldCat + Google Books/IA, CC 3 slices). How should P3.11 build clean non-overlapping per-field token budgets?
- **Options Considered**:
  - `(Recommended) Add missing domain-specific Wave 1-3 source rows to field-token-stock.jsonl (Cybersecurity CVE/CTF, USPTO/EPO patents, CourtListener/EUR-Lex, SEC/FRED, Wave 3 GUI/IDE traces, RLVR rollouts) so 28/28 fields have explicit stock coverage, AND build a deterministic non-overlapping 28-field budget reconciler (SQL view #21 v_field_token_budgets + ring1b-field-analysis.ts) that deduplicates overlapping sources (e.g. SWH vs GitHub, WorldCat vs Google Books/IA, OpenAlex vs arXiv/PMC) and cross-checks totals against Epoch AI's ~300T envelope and Dolma/FineWeb/Common Pile proxies without touching Pass 4i OpenAlex raw rows` **[CHOSEN]**
  - `Synthesize 28 single-row aggregated summary records directly inside field-token-stock.jsonl (one quality_filtered rollup per field) alongside existing raw source rows, relying on dedup_state filtering to separate rollups from source observations`
  - `Keep field-token-stock.jsonl untouched (leaving cybersecurity & computer-use-workflows at 0 rows) and compute all 28-field triangulations purely in prose inside content/fields/`
- **Chosen Option**: (Recommended) Add missing domain-specific Wave 1-3 source rows to field-token-stock.jsonl (Cybersecurity CVE/CTF, USPTO/EPO patents, CourtListener/EUR-Lex, SEC/FRED, Wave 3 GUI/IDE traces, RLVR rollouts) so 28/28 fields have explicit stock coverage, AND build a deterministic non-overlapping 28-field budget reconciler (SQL view #21 v_field_token_budgets + ring1b-field-analysis.ts) that deduplicates overlapping sources (e.g. SWH vs GitHub, WorldCat vs Google Books/IA, OpenAlex vs arXiv/PMC) and...
- **Reversibility**: `easy`
- **Affected Files**: `data/corpora/field-token-stock.jsonl`, `content/fields/top-5-scientific-domains-analysis.md`, `content/fields/*.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.11` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: How rigorously should P3.11 statistically test whether Token Stock
- **Question**: How rigorously should P3.11 statistically test whether `Token Stock × Formalization × RLVR Verifiability` explains the Top-5 Scientific Domains?
- **Options Considered**:
  - `(Recommended) Build deterministic TS engine packages/cli/src/ring1b-field-analysis.ts (CLI bun run analyze:fields + unit tests) running: (1) Spearman rho & OLS partial variance decomposition (R^2) over log10(tokens_low/mid/high), formalization, rlvr_verifiability, wet_lab_dependency, and open_access_share predicting empirical frontier outcomes (eval density, benchmark saturation share, active-benchmark frontier score, and post-2024 RLVR jump); (2) full low/mid/high token sensitivity sweep; and (3) explicit steelmanned counter-evidence tests for the Mathematics Stock Paradox (20th in OpenAlex prose yet #2 frontier), Exam-vs-Deployment Split (MedQA/Bar saturation vs. clinical/enterprise reality), and Benchmark Measurement Selection Bias` **[CHOSEN]**
  - `Run only simple rank-correlation checks (Spearman rho) in an ad-hoc script without adding a reusable CLI command, unit tests, or low/mid/high sensitivity sweeps`
  - `Defer all quantitative statistical modeling to Python in Phase 7 (P7.07) and keep P3.11 strictly as a qualitative table synthesis in Markdown`
- **Chosen Option**: (Recommended) Build deterministic TS engine packages/cli/src/ring1b-field-analysis.ts (CLI bun run analyze:fields + unit tests) running: (1) Spearman rho & OLS partial variance decomposition (R^2) over log10(tokens_low/mid/high), formalization, rlvr_verifiability, wet_lab_dependency, and open_access_share predicting empirical frontier outcomes (eval density, benchmark saturation share, active-benchmark frontier score, and post-2024 RLVR jump); (2) full low/mid/high token sensitivity sweep; an...
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/ring1b-field-analysis.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.11` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: dossier granularity should we author under content/fields/ for P3.11
- **Question**: What dossier granularity should we author under `content/fields/` for P3.11?
- **Options Considered**:
  - `(Recommended) Author 1 master synthesis dossier (content/fields/top-5-scientific-domains-analysis.md covering all 28 fields, regression/sensitivity tables, Epoch ~300T reconciliation, and counter-evidence) PLUS 10 substantive domain dossiers: 5 dedicated Top-5 dossiers (software-engineering, mathematics, cybersecurity, physics-astronomy, biochemistry-molecular-biology) + 5 cohesive cluster dossiers covering all remaining 23 fields (chemistry-materials, clinical-medicine, engineering-hardware, law-economics-management, humanities-social-sciences)` **[CHOSEN]**
  - `Author 1 master synthesis dossier + 5 dedicated Top-5 domain dossiers only (6 files total, leaving the lagging domains covered only inside the master synthesis)`
  - `Author 1 master synthesis dossier + all 28 individual field files (29 files total, one per row in fields.yaml)`
- **Chosen Option**: (Recommended) Author 1 master synthesis dossier (content/fields/top-5-scientific-domains-analysis.md covering all 28 fields, regression/sensitivity tables, Epoch ~300T reconciliation, and counter-evidence) PLUS 10 substantive domain dossiers: 5 dedicated Top-5 dossiers (software-engineering, mathematics, cybersecurity, physics-astronomy, biochemistry-molecular-biology) + 5 cohesive cluster dossiers covering all remaining 23 fields (chemistry-materials, clinical-medicine, engineering-hardware,...
- **Reversibility**: `easy`
- **Affected Files**: `content/fields/top-5-scientific-domains-analysis.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.11` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Our live SQL audit found 26/28 fields populated in | (Recommended) Add missing domain-specific Wave 1-3 source rows to field-token-stock.jsonl (Cy... | `easy` | No |
| Q2 | How rigorously should P3.11 statistically test whether Token Stock | (Recommended) Build deterministic TS engine packages/cli/src/ring1b-field-analysis.ts (CLI bu... | `easy` | No |
| Q3 | dossier granularity should we author under content/fields/ for P3.11 | (Recommended) Author 1 master synthesis dossier (content/fields/top-5-scientific-domains-anal... | `easy` | No |
