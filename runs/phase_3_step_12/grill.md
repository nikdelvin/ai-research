# `/grill-me` Design Interrogation — `P3.12` (`phase_3_step_12`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_12.md`
- **Phase / Unit**: Phase `3` · `P3.12` (`[THEORY]`) — Validate Theory of AI-Slopification, Model Collapse vs. Accumulation & Bot-Majority Internet
- **Prerequisites Verified**: `P3.04`, `P3.05`, `P3.06` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.12`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: SociologyIndicatorSchema already defines syntheticwebcontentpct (currently 0 rows). Should P3.12
- **Question**: `SociologyIndicatorSchema` already defines `synthetic_web_content_pct` (currently 0 rows). Should P3.12 populate structured cross-modality slop & zero-click rows alongside caching the foundational collapse/slop papers?
- **Options Considered**:
  - `(Recommended) Populate the currently empty 'synthetic_web_content_pct' metric in 'sociology-indicators.jsonl' (~18 segmented rows: Deezer 10%->50%+ 2025-2026 AI music upload series, Kobak et al. >=13.5% PubMed lexical excess, Ahrefs 74.2% hybrid vs. 2.5-4.6% pure-AI web split) + add 'search_referral_ctr_pct' for Pew Research AI Overview zero-click CTR (15%->8% organic, 1% AI-link, 16%->26% abandonment), cache & SHA-256-hash the 4 foundational arXiv collapse/excess-vocab papers (Shumailov, Gerstgrasser, Kobak, Liang) in 'sources.jsonl', and synthesize everything in 'content/corpora/ai-slopification-and-bot-internet.md'` **[CHOSEN]**
  - `Keep 'sociology-indicators.jsonl' and 'SociologyIndicatorSchema' strictly unchanged, adding only primary arXiv/report citations to 'sources.jsonl' and authoring the dossier in 'content/corpora/ai-slopification-and-bot-internet.md'`
  - `Author only 'content/corpora/ai-slopification-and-bot-internet.md' synthesizing existing P3.04-P3.06 database telemetry without adding new rows to 'sources.jsonl' or 'sociology-indicators.jsonl'`
- **Chosen Option**: (Recommended) Populate the currently empty `synthetic_web_content_pct` metric in `sociology-indicators.jsonl` (~18 segmented rows: Deezer 10%->50%+ 2025-2026 AI music upload series, Kobak et al. >=13.5% PubMed lexical excess, Ahrefs 74.2% hybrid vs. 2.5-4.6% pure-AI web split) + add `search_referral_ctr_pct` for Pew Research AI Overview zero-click CTR (15%->8% organic, 1% AI-link, 16%->26% abandonment), cache & SHA-256-hash the 4 foundational arXiv collapse/excess-vocab papers (Shumailov, Ger...
- **Reversibility**: `moderate`
- **Affected Files**: `content/corpora/ai-slopification-and-bot-internet.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.12` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: P3.12 verify the mathematical distinction between Shumailov Replacement Collapse,
- **Question**: How should P3.12 verify the mathematical distinction between Shumailov Replacement Collapse, Gerstgrasser Accumulation, and Non-Stationary "Model Graying"?
- **Options Considered**:
  - `(Recommended) Add a lean, deterministic zero-dep TS verification module 'packages/cli/src/slop-dynamics.ts' (+ unit tests) evaluating exact closed-form Gaussian/tail MSE across 20 generations under (1) Shumailov replacement (linear divergence), (2) Gerstgrasser stationary accumulation (bounded finite asymptote), and (3) Non-stationary post-2022 drift ("Model Graying") parameterized with our empirical SO/CC decay rates — anchoring the dossier's LaTeX proofs in reproducible CI-tested numbers` **[CHOSEN]**
  - `Present Shumailov vs. Gerstgrasser vs. Non-Stationary Model Graying strictly via analytical LaTeX equations and cited literature tables inside 'content/corpora/ai-slopification-and-bot-internet.md' (no new TS module)`
  - `Build a full Monte Carlo stochastic simulator running thousands of trials inside 'packages/cli' (deferring analytical proofs to Python in Phase 7)`
- **Chosen Option**: (Recommended) Add a lean, deterministic zero-dep TS verification module `packages/cli/src/slop-dynamics.ts` (+ unit tests) evaluating exact closed-form Gaussian/tail MSE across 20 generations under (1) Shumailov replacement (linear divergence), (2) Gerstgrasser stationary accumulation (bounded finite asymptote), and (3) Non-stationary post-2022 drift ("Model Graying") parameterized with our empirical SO/CC decay rates — anchoring the dossier's LaTeX proofs in reproducible CI-tested numbers
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/slop-dynamics.ts`, `content/corpora/ai-slopification-and-bot-internet.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.12` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P3.12 calibrate the counter-evidence against alarmist "Dead Internet /
- **Question**: How should P3.12 calibrate the counter-evidence against alarmist "Dead Internet / Total Collapse" narratives, and should we add a unified SQL view (`v_slopification_indicators`)?
- **Options Considered**:
  - `(Recommended) Frame the dossier & SPEC.md Sec 7.6 calibration around the steelmanned "Marginal Human Commons Squeeze" verdict — explicitly refuting both alarmist "Dead Internet / Inevitable Collapse" claims (Gerstgrasser accumulation, 2.5-4.6% pure-AI web vs. 71% hybrids, +27.2% all-HTTP human traffic, Nemotron-CC synthetic gains, 1-3% human listening to Deezer AI tracks) AND complacent "synthetic data solves everything" claims (SO -99.3%, Pew CTR 15%->8%, CC -14.3pp yield, Kobak >=13.5% PubMed excess, 50%+ Deezer uploads, 3.05% C2PA hardware gap) — AND add SQL view #22 'v_slopification_indicators'` **[CHOSEN]**
  - `Frame around the steelmanned "Marginal Human Commons Squeeze" verdict inside the dossier & SPEC.md Sec 7.6, without adding a new SQL view (keeping 21 SQL views)`
  - `Focus primarily on confirming the catastrophic Model Collapse & Dead Internet thesis across all 5 modalities without adding a separate SQL view`
- **Chosen Option**: (Recommended) Frame the dossier & SPEC.md Sec 7.6 calibration around the steelmanned "Marginal Human Commons Squeeze" verdict — explicitly refuting both alarmist "Dead Internet / Inevitable Collapse" claims (Gerstgrasser accumulation, 2.5-4.6% pure-AI web vs. 71% hybrids, +27.2% all-HTTP human traffic, Nemotron-CC synthetic gains, 1-3% human listening to Deezer AI tracks) AND complacent "synthetic data solves everything" claims (SO -99.3%, Pew CTR 15%->8%, CC -14.3pp yield, Kobak >=13.5% PubM...
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.12` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | SociologyIndicatorSchema already defines syntheticwebcontentpct (currently 0 rows). Should P3.12 | (Recommended) Populate the currently empty `synthetic_web_content_pct` metric in `sociology-i... | `moderate` | No |
| Q2 | P3.12 verify the mathematical distinction between Shumailov Replacement Collapse, | (Recommended) Add a lean, deterministic zero-dep TS verification module `packages/cli/src/slo... | `easy` | No |
| Q3 | P3.12 calibrate the counter-evidence against alarmist "Dead Internet / | (Recommended) Frame the dossier & SPEC.md Sec 7.6 calibration around the steelmanned "Margina... | `easy` | No |
