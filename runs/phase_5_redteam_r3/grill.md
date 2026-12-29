# Hostile Red-Team `/grill-me` Triage — Phase `5` Round `3`

- **Date**: `2026-12-29`
- **Prior Rounds Summary**: Round 1: 4 found / 4 fixed (`zero_streak=0`; checks=`V01–V12`, `L1`, `L2`, `L3`); Round 2: 3 found / 3 fixed (`zero_streak=0`; checks=`V01–V12`, `L4`, `L5`)
- **Mandatory Vectors Executed (`V01–V12`)**: `12 / 12`
- **Rotating Deep Lenses Selected This Round**: `L1-raw-cache-and-primary-truth, L2-cross-ring-reconciliation-and-math, L3-temporal-legal-security-goldwater` (100% orthogonal to Round 2's `L4/L5`)
- **Defects Uncovered**: `3` (`HIGH: 0`, `MEDIUM: 2`, `LOW: 1`)

---

## Q1: Root-Cause Strategy for `D1` & `D2` (All `5` Non-Existent Pre-Expansion Step IDs Remaining Across Active Docs)
- **Question**: Our canonical `ROADMAP.md` (`132`-step) step-ID cross-reference sweep across every active root doc, authored `content/**/*.md` (excluding immutable historical `ROADMAP.md` completion notes and `content/audits/{decision,convergence}-logs/`), and `scripts/phase-runner/TICK_PROMPT.md` found **exactly `5` references to non-existent step IDs** — zero anywhere else in the repository: (a) **`AGENTS.md:104`** (`hard-blocks P8.14` + `native 10-min Scheduled Automation`, vs. canonical **`P11.16`** in `packages/cli/src/phase-runner.ts:19` and `2-minute` lock-gated schedule in `scripts/phase-runner/TICK_PROMPT.md:3`); (b) **`AGENTS.md:172`** (`Phases 4 → 8, pre-P8.14`, vs. **`Phases 4 → 11, pre-P11.16`**); (c) **`content/macro/automation-demand-paradox.md:7,214`** (`P7.11` for `analysis/bubble_cliometrics.py`, moved post-`a7b8077` to **`P10.05`** in `ROADMAP.md:658-660`); and (d) **`content/macro/historical-tech-bubbles-cliometrics.md:143`** (`P7.11` for `analysis/bubble_cliometrics.py`). Should Tick 2 update all `5` references (while preserving the intentional `auto/phases-4-8` git branch name and immutable historical `P4.23` row counts on `automation-demand-paradox.md:7`) and extend the forward-safe regression test?
- **Options Considered**:
  - `(Recommended)` Update all `5` non-existent step references (`AGENTS.md:104` → `2-minute` / `P11.16`, `AGENTS.md:172` → `Phases 4 → 11, pre-P11.16`, `content/macro/automation-demand-paradox.md:7,214` → `P10.05`, `content/macro/historical-tech-bubbles-cliometrics.md:143` → `P10.05`), leave the git branch identifier `auto/phases-4-8` and historical `P4.23` snapshot counts (`55`-table/`13,877` `macro_labor_series`) untouched, and add a permanent regression lock in `packages/cli/test/pipeline.test.ts` banning `P8.14`, `Phases 4 → 8`, and `P7.11` in those active files **[CHOSEN]**
  - Rename the `auto/phases-4-8` git branch mid-run or rewrite historical `P4.23` snapshot row counts (REJECTED — violates runner branch invariants and historical snapshot fidelity)
  - Leave `P8.14` and `P7.11` in place as harmless post-expansion relics (REJECTED — misleads fresh sessions and breaks `ROADMAP.md` step resolution)
- **Chosen Option**: `(Recommended)` Fix all `5` non-existent step IDs (`D1` + `D2`), keep `auto/phases-4-8` and historical `P4.23` data counts intact, and lock permanently in `packages/cli/test/pipeline.test.ts`.
- **Rationale**: Directly verified against `ROADMAP.md` (`132` canonical steps: `P7.01–P7.06`, `P8.01–P8.06`, `P10.05` owning `analysis/bubble_cliometrics.py`, `P11.16` release gate), `packages/cli/src/phase-runner.ts:19` (`HARD_BLOCKED_STEPS = new Set(['P11.16'])`), and `scripts/phase-runner/TICK_PROMPT.md:3` (`2-minute lock-gated`).

---

## Q2: Root-Cause Strategy for `D3` (Stale `10-Lens Interactive Observatory` Mermaid Node in `SPEC.md:169`) & Confirming Non-Defects
- **Question**: Our active-doc sweep also spotted **`SPEC.md:169`** (`UI["Astro Starlight + React 19\n10-Lens Interactive Observatory"]`) contradicting the rest of `SPEC.md` (`L3`, `L6`, `L38`, `L293`, `L1122` = `12-Lens`). Meanwhile, two pre-scan flags turned out to be **false alarms** upon primary inspection: (1) `src-hf-card-alibaba-qwen-qwen3-omni-30b-a3b` shows `license: other` on line 2 of YAML frontmatter but **`license_name: apache-2.0`** on line 3; (2) all `3` duplicate-SHA arXiv Atom XML batches (`d397b0de597e548e`, `f1599dd77eb48520`, `3ff6c09347b2d8ca`) contain **100% of their linked arXiv IDs** (`missingInXml: []` across `15 + 15 + 19 = 49` rows); and (3) `content/audits/README.md:20,62` clearly isolates Ring 4 `P4.32` (`56` rows) and states the combined post-Phase-5 total (`88` forecasts) on line `64`. Which items are real defects?
- **Options Considered**:
  - `(Recommended)` Treat **`SPEC.md:169`** (`10-Lens` → `12-Lens`) as **`D3` (`LOW`)** and lock `SPEC.md` against `10-Lens` in `packages/cli/test/pipeline.test.ts`; classify `Qwen3-Omni-30B-A3B`, the `3` arXiv Atom batch SHAs, the `6` body-mention HTML hits (`cloudflare`/`captcha`), and `content/audits/README.md:20,62,64` as **verified non-defects** **[CHOSEN]**
  - Flag `Qwen3-Omni-30B-A3B` or multi-entry arXiv Atom batches as defects (REJECTED — contradicts primary file contents directly read on disk)
- **Chosen Option**: `(Recommended)` Fix `SPEC.md:169` as `D3` (`LOW`) and document all cleared false alarms transparently in `plan.md`.
- **Rationale**: Every cleared lead was verified directly against raw disk files (`.cache/raw/` XML feeds, HTML `<title>` headers, `content/sources/open-cards/alibaba-qwen-qwen3-omni-30b-a3b.md`, and `content/audits/README.md:64`).

---

## Q3: Regression Lock & Cross-Phase Side-Effect Check
- **Question**: Can `D1–D3` be remediated with zero mutations to `data/`, schemas, SQLite, or adapters, and zero risk to `V01–V12`?
- **Options Considered**:
  - `(Recommended)` Strictly minimal prose edits in `AGENTS.md:104,172`, `content/macro/automation-demand-paradox.md:7,214`, `content/macro/historical-tech-bubbles-cliometrics.md:143`, and `SPEC.md:169`, plus widened forward-safe assertions in `packages/cli/test/pipeline.test.ts` (keeping `66,972` rows, `50/59` tables, `57` SQL / `58` JSON views, and `1,996/1,996` local `.md` byte-identical) **[CHOSEN]**
  - Run unnecessary adapter replays or modify canonical `data/` tables (REJECTED — creates needless churn for prose-only drift)
- **Chosen Option**: `(Recommended)` Surgical prose + regression-test edits only; Tick 2 passes `bun run format && bun run ci` and `V03`/`V12` parity.
- **Rationale**: Preserves complete stability across `49/49` zero-diff offline adapters and `4/4` zero-gap epistemic inventories while permanently locking every remaining pre-expansion step/lens drift vector.
