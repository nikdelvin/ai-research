# Hostile Red-Team Audit-First Template — `runs/phase_<N>_redteam_r<r>/`

> **Purpose**: Drive **Tick 1 (`audit_and_plan`)** of each Hostile Red-Team Round (`R1`–`R10`). Tick 1 executes ALL read-only repo-wide regression vectors (`V01–V12`) + at least **2 rotating deep forensic lenses (`L1–L5`)** orthogonal to `priorRoundsSummary`, then writes **`grill.md`**, **`plan.md`**, and **`defects.json`** — **WITHOUT modifying any repo code/data**.
> - **Zero-Defect Fast Path** (`defects_found_count === 0` AND `checks_run.length >= 12`): Immediately run `bun run runner:record-round`, commit via `bun run runner:commit --mode plan --unit phase_<N>_redteam_r<r>`, and **skip Tick 2**!
> - **Defects-Found Handoff** (`defects_found_count > 0`): Do NOT fix code in Tick 1! Commit `runs/phase_<N>_redteam_r<r>/{grill.md,plan.md,defects.json}` via `bun run runner:commit --mode plan --unit phase_<N>_redteam_r<r>`, release lock, and let the **fresh isolated Tick 2 Fixer conversation** execute every root-cause fix cleanly!

---

## 1. Required `runs/phase_<N>_redteam_r<r>/grill.md` Structure

```markdown
# Hostile Red-Team `/grill-me` Triage — Phase `<N>` Round `<r>`

- **Date**: `<YYYY-MM-DD>`
- **Prior Rounds Summary**: `<Copy/summarize priorRoundsSummary>`
- **Mandatory Vectors Executed (`V01–V12`)**: `<Count / 12>`
- **Rotating Deep Lenses Selected This Round**: `<e.g., L1-raw-cache-and-primary-truth, L2-cross-ring-reconciliation-and-math — explicitly orthogonal to previous round>`
- **Defects Uncovered**: `<N>` (`HIGH: x`, `MEDIUM: y`, `LOW: z`)

---

## Q1: `<If defects > 0: Root-Cause Strategy for Defect D1..Dk | If defects == 0: Adversarial Challenge — Could Any Hidden Defect Escape Today's Lenses?>`
- **Question**: `<Sharp root-cause vs. band-aid fork, or skeptical challenge verifying zero false-negatives>`
- **Options Considered**:
  - `(Recommended)` `<True root-cause architectural/data/validator fix — never weakening checks>` **[CHOSEN]**
  - `<Surface-level patch or skipping check (REJECTED)>`
- **Chosen Option**: `(Recommended) ...`
- **Rationale**: `<Concrete evidence from live files, SQLite rows, or cached responses>`

## Q2: `<Regression Lock & Cross-Phase Side-Effect Check>`
...
```

---

## 2. Required `runs/phase_<N>_redteam_r<r>/plan.md` Structure

```markdown
# Hostile Red-Team Audit & Remediation Plan — Phase `<N>` Round `<r>`

## Goal Description
<Independent full-repo + Phase <N> adversarial audit summary and exact outcome: `CLEAN SWEEP (Tick 2 Skipped)` OR `REMEDIATION REQUIRED (Handoff to Tick 2 Fixer)`.>

## Audit Vector & Deep Lens Execution Ledger
| Check ID | Scope | Command / Inspection Performed | Result (`PASS` / `DEFECT`) | Evidence Summary |
| :--- | :--- | :--- | :---: | :--- |
| `V01-ci-full` | Repo-wide | `bun run ci` | PASS | ... |
| `V02-offline-adapter-replay` | Repo-wide | `--offline --dry-run` across all zero-auth adapters | PASS | ... |
| `V03-all-epistemic-inventories-zero-gap` | Phases 2..N | `inventory:models`, `inventory:ring1b`, `inventory:phase<4..N>` | PASS | ... |
| `V04-sqlite-integrity` | Repo-wide | `PRAGMA integrity_check` & `foreign_key_check` | PASS | ... |
| `V05-sql-views-and-fts5` | Repo-wide | All `v_*` views + FTS5 probes | PASS | ... |
| `V06-zero-orphan-source-md` | Repo-wide | `content/sources/{open-cards,digests}` vs `sources.jsonl` | PASS | ... |
| `V07-zero-broken-relative-links` | Repo-wide | All `.md` links across root + `content/` | PASS | ... |
| `V08-zero-encoding-and-control-chars` | Repo-wide | `U+FFFD` & control-char scan | PASS | ... |
| `V09-sha-and-provenance-hygiene` | Repo-wide | SHA integrity, Grade-D URLs, open-card disk SHA | PASS | ... |
| `V10-zero-unlinked-digests` | Repo-wide | Digest byte-floor & `Total Linked Rows > 0` | PASS | ... |
| `V11-workspace-and-secret-hygiene` | Repo-wide | `staging/`, `.env`, secret scan | PASS | ... |
| `V12-fair-and-doc-version-sync` | Repo-wide | `CITATION.cff`, Croissant, `README`/`SPEC`/`AGENTS`/`ROADMAP` | PASS | ... |
| `L<x>-...` | Deep Lens 1 | `<Exact files/rows/caches inspected manually>` | PASS/DEFECT | ... |
| `L<y>-...` | Deep Lens 2 | `<Exact files/rows/caches inspected manually>` | PASS/DEFECT | ... |

## Proposed Remediation Plan (For Isolated Tick 2 Fixer)
*(If `defects_found_count === 0`, write `None — Clean Sweep Certified; Tick 2 Skipped.`)*
1. **`[HIGH/MEDIUM/LOW] D1 (<category>)`** — `<file>`:
   - **Defect**: `<Exact empirical discrepancy>`
   - **Root-Cause Fix**: `<Exact edit + regression test + inventory/DB rebuild>`

## Verification Plan (Tick 2 Fixer)
1. Apply every root-cause fix above (never weakening any test or validator).
2. Add targeted regression test(s) locking each fixed defect class permanently.
3. Run `bun run runner:clean-staging --json && bun run format && bun run ci` (`0` errors) + re-verify failed vectors.
4. Record round via `bun run runner:record-round --phase <N> --input .cache/phase-runner/tmp-round.json --json` and commit via `bun run runner:commit --unit phase_<N>_redteam_r<r>`.
```

---

## 3. Required `runs/phase_<N>_redteam_r<r>/defects.json` Contract

```json
{
  "round": 1,
  "recorded_at": "2026-12-26T00:00:00Z",
  "checks_run": ["V01-ci-full", "... (>= 12 entries)"],
  "lenses_run": ["L1-raw-cache-and-primary-truth", "L2-cross-ring-reconciliation-and-math"],
  "defects_found_count": 0,
  "defects": [
    {
      "id": "D1",
      "severity": "HIGH",
      "category": "provenance",
      "file": "path/to/file",
      "detail": "Exact factual defect description",
      "proposed_fix": "Exact root-cause fix + regression test",
      "fixed": false,
      "root_cause_fix": null
    }
  ],
  "notes": "Concise round summary"
}
```
