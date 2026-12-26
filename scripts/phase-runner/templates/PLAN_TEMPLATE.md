# `/plan` Simulation Template — `runs/<unit_slug>/plan.md`

> **Purpose**: Simulate Antigravity's `/plan` technical specification during **Tick 1 (`plan_and_grill`)** right AFTER `runs/<unit_slug>/grill.md` is complete, so the fresh **Tick 2 (`implement`)** conversation can execute with 100% precision and zero ambiguity.
> **Hard Constraint**: Tick 1 is **STRICTLY MD-ONLY**. Do NOT edit code, `data/`, `content/` dossiers, or `ROADMAP.md` in Tick 1.
> **Tag-Specific Alignment** (mirroring `STEP_PROMPT_TEMPLATE.md`):
> - **`[DATA]`**: Specify exact upstream URLs/APIs, `.cache/raw/<provider>/<YYYY-MM-DD>/` SHA-256 layout, rate-limiter pacing, PRISMA breakdown, unresolved alias handling, offline `0`-diff replay unit test, and SQL inspection queries.
> - **`[THEORY]` / `[EVIDENCE]` / `[AUDIT]` / `[DOSSIER]` / `[FORECAST]`**: Specify live SQLite anchor queries, `E1–E5` primary citations, steelmanned counter-evidence / bidirectional falsification criteria, `low`/`mid`/`high` uncertainty bounds, target `content/` dossier(s), and candidate Paper VIII `data/synthesis/findings.jsonl` record(s).
> - **`[STATS]` / `[PAPER]`**: Specify read-only `analysis/` scripts over `dist/parquet/` & `dist/ai-research.sqlite`, deterministic seeds, 95% CIs, sensitivity sweeps, and vector figure / LaTeX exports.

---

## Required Output Structure for `runs/<unit_slug>/plan.md`

```markdown
# Implementation Plan — `<STEP_ID>` (`<Title>`)

## Goal Description
<Concise summary of the objective, scientific/engineering problem solved, and exact ROADMAP.md completion gate.>

## Locked Decisions From `grill.md`
- **Q1 (`<Topic>`)**: `<Exact chosen option from runs/<unit_slug>/grill.md>`
- **Q2 (`<Topic>`)**: `...`
- *(Every question in `grill.md` MUST be reflected here with zero contradiction.)*

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: `<Applicable rules: metadata-only, SPDX snapshot allowlist, EEE anti-contamination, defensive-only security, Goldwater Rule, E1–E5, append-only immutability, non-investment-advice>`
- **Verified Upstream Quirks (`AGENTS.md` §6)**: `<Relevant API limits, WAF/403 non-bypass rules, known upstream errors>`
- **YAML / Canonical Preservation**: `<Notes on preserving YAML comments, existing enrichments, and zero regressions>`

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)
#### [NEW] `<exact relative path>`
- `<Concrete exports, Zod schemas, parsing rules, rate limits, offline replay logic>`
#### [MODIFY] `<exact relative path>`
- `<Exact registrations: manifest.ts, pipeline/src/index.ts, rate-limiter.ts, staging.ts>`

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)
#### [MODIFY] `packages/cli/src/validator.ts`
- `<Exact mechanical Pass invariants added + negative test cases>`
#### [MODIFY] `packages/cli/src/db-builder.ts`
- `<Exact SQL view(s) or FTS5 indexing updates, if applicable>`

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)
#### [MODIFY] `<data/...>`
- `<Exact tables populated/updated, expected row counts, PrimarySource records>`
#### [NEW / MODIFY] `<content/...>`
- `<Exact SQLite-anchored dossier path(s), tables, counter-evidence section>`
#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- `<Candidate Paper VIII empirical finding ID, attribution entries, quirks, ROADMAP [x] gate>`

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "<exact SQL checking row counts, nulls, min/max, duplicates>"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - `<Specific independent prior/source to cross-check and strongest disconfirming hypothesis to test>`

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**: `bun test <exact new & regression test files>` + `bun run sync <adapter> --offline --dry-run` (`0` diffs).
2. **Clean Staging & Full CI**: `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**: `bun run runner:commit --message "auto(<STEP_ID>): <concise title>" --branch auto/phases-4-8 --step <STEP_ID> --json`.
```
