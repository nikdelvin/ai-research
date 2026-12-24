# `STEP_PROMPT_TEMPLATE.md` — Self-Contained Clean-Session Prompts

Use these copy-paste prompt templates to execute any atomic step from [ROADMAP.md](./ROADMAP.md) inside a **brand-new, clean context window** while preserving 100% of our engineering standards, scientific rigor, and governance guardrails.

> **How to use**: Pick your target Step ID (e.g., `P2.01`, `P3.02`, `P3.10`, `P4.05`, `P4.12`, `P4.14`, `P4.16`, `P4.26`–`P4.31`, `P5.04`) from [ROADMAP.md](./ROADMAP.md), select the matching template below, replace `<STEP_ID>` (and any optional `<EXTRA_NOTES>`), and paste into a fresh session in `/Users/nikdelvin/Projects/ai-research`.

---

## Template 1 — Universal Step Prompt (Works for Any Step ID)

````text
We are executing atomic step <STEP_ID> from ROADMAP.md in the `ai-research` repository (`/Users/nikdelvin/Projects/ai-research`).

Mandatory clean-session boot sequence:
1. Read `AGENTS.md` in full first and obey every convention, guardrail, and verified upstream quirk documented there.
2. Locate `<STEP_ID>` in `ROADMAP.md` (check its tag, target files, dependencies, and verification gate). Verify its prerequisite steps are already `[x]` done.
3. Read ONLY the relevant sections of `SPEC.md`, the relevant Zod schema files in `packages/schema/src/`, and run `git status -s && bun run stats` to inspect current repository state.
4. Execute the full 6-Stage Scientific Loop from `AGENTS.md`:
   - Start with `/plan` and `/grill-me` (ask focused design/methodology questions one at a time via `ask_question` with recommended answers, then present an implementation plan artifact and wait for my approval before modifying repo files).
   - Once approved: build/ingest into `staging/` (raw caches strictly in `.cache/raw/`), inspect real live rows/anomalies/outliers and show me what the actual data looks like, cross-verify against independent sources, refine hypotheses if the evidence warrants it, merge into canonical `data/` / `content/`, run `bun run ci` (must exit 0), and mark `<STEP_ID>` `[x]` with date and concise notes in `ROADMAP.md`.
   - Do NOT run `git commit` or `git push` unless I explicitly ask.

Additional focus / notes for this step (optional): <NONE>

/plan /grill-me
````

---

## Template 2 — `[DATA]` Ingestion Step Prompt (Single Upstream Data Source)

Use for steps tagged `[DATA]` (e.g., `P2.02` Epoch Models, `P2.04` OpenRouter, `P3.01` OpenAlex, `P3.02` CORE 16,260, `P3.03` Scolary, `P4.12` SEC EDGAR XBRL, `P4.13` Equity Cycles & Shiller CAPE, `P4.15` Live GPU Spot-Rental Decay, `P5.01` JST/Maddison):

````text
We are executing `[DATA]` ingestion step <STEP_ID> from ROADMAP.md in `/Users/nikdelvin/Projects/ai-research`.

Boot sequence:
1. Read `AGENTS.md` in full, then read `<STEP_ID>` in `ROADMAP.md`, the corresponding provider entry in `data/registries/providers.yaml`, the matching section of `SPEC.md`, and the target Zod schema in `packages/schema/src/`.
2. Check existing pipeline utilities in `packages/pipeline/` and `packages/cli/`, and run `bun run stats`.

Specific goals for this `[DATA]` step:
- Build a deterministic, idempotent, rate-limited Bun/TS adapter writing raw downloads to `.cache/raw/<provider>/<date>/` (with SHA-256 hash) and normalized diffs to `staging/` plus a `PrismaScreeningLog` entry in `data/audits/prisma-logs.jsonl`.
- Before merging into canonical `data/`, **inspect the real fetched data deeply** and show me:
  1. Total raw records vs. deduplicated vs. screened/included counts (exact PRISMA breakdown).
  2. Summary distributions, top/bottom values, date coverage, and missingness rates per key field.
  3. Unresolved entity aliases, schema edge cases, or suspicious outliers/anomalies found in the upstream source.
  4. Cross-checks against at least one existing table or reference prior in `SPEC.md`.
- Write unit/fixture tests covering parser edge cases (zero brittle live-network flakiness in CI tests), update `ATTRIBUTION.md` if needed, run `bun run ci` (0 errors), and mark `<STEP_ID>` `[x]` in `ROADMAP.md`.
- Do NOT run `git commit` or `git push` unless asked.

/plan /grill-me
````

---

## Template 3 — `[THEORY]`, `[EVIDENCE]`, or `[AUDIT]` Deep-Analysis Step Prompt

Use for steps tagged `[THEORY]`, `[EVIDENCE]`, `[AUDIT]`, `[DOSSIER]`, or `[FORECAST]` (e.g., `P2.15` Epoch Validation, `P3.09` E1–E4 Evidence Ledger, `P3.10` Copyright Litigation & Licensing Moats, `P3.11` Top-5 Scientific Fields, `P3.12` AI-Slopification, `P3.13` Wave-3 Skydive, `P4.05`–`P4.11` Supply-Chain SPOF Audits, `P4.14` Forensic SPVs/Circular Financing/Customer Concentration, `P4.16` Private Credit/Shadow-Banking Contagion, `P4.17` Reverse-Acquihires/SBC/Insider Forensics, `P4.21` GPU Depreciation & Re-Consolidated Leverage, `P4.22` Tech-Bubble & Equity-Cycle Cliometrics, `P4.23` Automation-Demand Paradox, `P4.25` Lab-Claim Audits, `P4.26`–`P4.31` 6-Part AI Security Pillar, `P4.32` Pre-Registered Forecasts, `P5.04` China Parallel Silicon & Open-Weight Margin Weapon):

````text
We are executing scientific analysis step <STEP_ID> from ROADMAP.md in `/Users/nikdelvin/Projects/ai-research`.

Boot sequence:
1. Read `AGENTS.md` in full, read `<STEP_ID>` in `ROADMAP.md`, read the matching analytical section in `SPEC.md`, and inspect current canonical data in `dist/ai-research.sqlite` via `bun run query` / `bun run stats`.

Specific scientific standards for this step:
- Ground every quantitative claim in SQL queries against our ingested canonical data and/or verified primary sources (papers, court dockets, SEC filings, official datasets, RCTs) logged in `data/observations/sources.jsonl`.
- Enforce strict epistemic rigor:
  - Grade all training-data claims strictly `E1`–`E5` with mandatory primary citations.
  - Actively search for **counter-evidence and steelmanned opposing hypotheses** (bidirectional falsification — zero confirmation bias, zero ad hominem).
  - Separate verified empirical numbers from modeled/Fermi estimates (always report `low` / `mid` / `high` uncertainty ranges where exact data is unavailable).
- Deliverables:
  1. Populated/updated canonical structured records in `data/` (passing `bun run validate`).
  2. A publication-grade analytical dossier Markdown file in the target `content/` path summarizing live evidence, tables, anomalies, counter-arguments, and open gaps.
  3. Flag any hypothesis or formula in `SPEC.md` that the live evidence suggests revising.
- Run `bun run ci` (0 errors) and mark `<STEP_ID>` `[x]` in `ROADMAP.md`. Do NOT commit/push unless asked.

/plan /grill-me
````

---

## Template 4 — `[STATS]` or `[PAPER]` Reproducible Science Step Prompt (Phase 5)

Use for Phase 5 statistical modeling and manuscript steps (`P5.07`–`P5.16`):

````text
We are executing reproducible statistical/manuscript step <STEP_ID> from ROADMAP.md in `/Users/nikdelvin/Projects/ai-research`.

Boot sequence:
1. Read `AGENTS.md` in full, read `<STEP_ID>` in `ROADMAP.md`, read `SPEC.md` §6 and §13, and verify `dist/parquet/*.parquet` and `dist/ai-research.sqlite` are fresh (`bun run build:db && bun run export:parquet`).

Specific scientific reproducibility requirements:
- Keep `analysis/` strictly read-only over `dist/parquet/*.parquet` and `dist/ai-research.sqlite` (never mutate `data/` from statistical scripts).
- Use deterministic random seeds, report 95% credible/confidence intervals, run sensitivity sweeps across `low`/`mid`/`high` uncertainty bounds, and check model diagnostics (e.g., MCMC R-hat/ESS for Bayesian IRT, residual checks, PRISMA-AI inclusion numbers).
- Export reproducible vector figures (`PDF`/`SVG`) and `LaTeX` tables into `analysis/figures/` / `manuscript/`, include an explicit Limitations & Threats to Validity subsection, verify clean-room re-run parity, and mark `<STEP_ID>` `[x]` in `ROADMAP.md`.
- Do NOT run `git commit` or `git push` unless asked.

/plan /grill-me
````

---

## Template 5 — Revalidation & Stress-Test Prompt (Re-Auditing a Completed Step)

Use anytime you want to revisit an already `[x]` completed step with fresh eyes, new 2026–2027 data, or adversarial red-teaming:

````text
We are revalidating and stress-testing previously completed step <STEP_ID> from ROADMAP.md in `/Users/nikdelvin/Projects/ai-research`.

Boot sequence:
1. Read `AGENTS.md`, locate `<STEP_ID>` in `ROADMAP.md`, and inspect all canonical `data/` rows, adapters, tests, and `content/` dossiers produced by `<STEP_ID>`.
2. Act as an adversarial Peer Reviewer #2 (*Nature* / *Science* / *PNAS* standard):
   - Re-verify upstream URLs, schema coverage, edge cases, and potential selection/reporting bias.
   - Search for newer primary data, contradictory studies, or methodological flaws missed in the first pass.
   - Propose concrete corrections or additional evidence to collect, wait for my approval via `/plan` + `/grill-me`, apply fixes, re-run `bun run ci`, and log a `revalidated YYYY-MM-DD` note in `ROADMAP.md`.
- Do NOT run `git commit` or `git push` unless asked.

/plan /grill-me
````
