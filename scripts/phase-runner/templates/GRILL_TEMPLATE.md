# `/grill-me` Simulation Template — `runs/<unit_slug>/grill.md`

> **Purpose**: Simulate Antigravity's interactive `/grill-me` interview deterministically during **Tick 1 (`plan_and_grill`)** BEFORE writing `plan.md` or modifying a single code/data file.
> **Rules**:
> - **Explore first (read-only)**: Answer any factual question by reading `AGENTS.md`, `ROADMAP.md`, relevant `SPEC.md` sections, Zod schemas in `packages/schema/src/`, existing adapters/validators, and live `dist/ai-research.sqlite` (`bun run query`). Never ask questions whose answer is already fixed in the codebase.
> - **Walk every genuine design fork (`2–5` real questions)**: Cover Schema & Taxonomy, Upstream Source / Quirk Handling, Accounting / Deduplication / Temporal Boundary, Epistemic & Counter-Evidence Rigor, and Mechanical CI / Validator Invariants.
> - **Auto-select `(Recommended)`** unless `userOverride` is present in `bun run runner:next --json` (in which case honor `userOverride`, explain how it was applied, and set `user_override_applied: true`).
> - **Mirror 1:1 into `runner:record-decisions`** for atomic steps (`DecisionRecordSchema`).

---

## Required Output Structure for `runs/<unit_slug>/grill.md`

```markdown
# `/grill-me` Design Interrogation — `<STEP_ID or UNIT_LABEL>` (`<unit_slug>`)

- **Date**: `<YYYY-MM-DD>`
- **Phase / Unit**: Phase `<N>` · `<STEP_ID>` (`<TAG>`) — `<Title>`
- **Prerequisites Verified**: `<Depends On IDs confirmed [x] in ROADMAP.md>`
- **Active User Override**: `<None | exact Gmail OVERRIDE text>`
- **Codebase & Live DB State Inspected**: `<Exact schemas, files, and SQLite row counts inspected read-only>`

---

## Q1: `<Short Topic — e.g., Schema Extension vs. Existing Table Mapping>`
- **Question**: `<Sharp, specific architectural or methodological fork>`
- **Options Considered**:
  - `(Recommended)` `<Concrete option A>` **[CHOSEN]**
  - `<Concrete option B>`
  - `<Concrete option C (if distinct)>`
- **Chosen Option**: `(Recommended) <Concrete option A>`
- **Reversibility**: `easy | moderate | schema_breaking`
- **Affected Files**: `<exact repo paths>`
- **Rationale**: `<2–4 sentences grounded in AGENTS.md guardrails, SPEC.md methodology, and live repo conventions>`

## Q2: `<Short Topic — e.g., Upstream Data Quirks, Missingness & Deduplication Key>`
- **Question**: `...`
- **Options Considered**:
  - `(Recommended)` `...` **[CHOSEN]**
  - `...`
- **Chosen Option**: `...`
- **Reversibility**: `easy | moderate | schema_breaking`
- **Affected Files**: `...`
- **Rationale**: `...`

## Q3: `<Short Topic — e.g., Counter-Evidence, Epistemic Tiering & Falsification Bounds>`
...

## Q4: `<Short Topic — e.g., Mechanical CI Invariant & Offline Replay Gate>`
...

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | ... | ... | ... | No |
```
