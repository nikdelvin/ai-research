# `ai-research`

**A unified, FAIR-compliant open dataset, reproducible scientific meta-analysis engine, epistemic audit ledger, and interactive observatory tracking artificial intelligence from 2017 Transformers through 2040+ trajectories.**

> **Current Status**: Phases 0–3 (`Ring 1A` + `Ring 1B`) Complete & Zero-Gap / Zero-Flaw Convergence Certified (`43,389` validated canonical records across `39` populated / `55` registered Zod v4 tables; `9,223` deduplicated eval observations across `100` populated / `114` registered benchmarks & `490` evaluated models; **Ring 1A** `1,199`-model 5-state audit: **`0 / 17,985` (`0.0%`) `unfilled_gap`**, `1,199/1,199` local `.md`; **Ring 1B** 5-domain audit: **`0 / 1,306` (`0.0%`) `unfilled_gap`**, **`115/115` (`100.0%`)** Phase 3 local `.md` [`13` verbatim OSI/CC open-cards + `102` grounded digests], **`23/23`** open reference corpora [`333` `E1` mixes], **`28/28`** dedicated scientific field dossiers, **`22/22`** Tier-1 usage models [`96` `E1–E4` records across `27` orgs], **`46`** global copyright milestones across `7` jurisdictions, `13` CORE API v3 hubs, `33/33` zero-auth adapters verified at exact `0`-diff offline replay + `1` optional `.env` adapter, Pass `3e` + `4a–4r` scientific-integrity CI, SQLite FTS5 [`22` SQL views / `23` JSON views] + `39` Parquet + Croissant `0.3.0-phase3` green) — Ready for Atomic Phase 4 (`P4.01`)  
> **Architecture**: Concentric 8-Paper Monograph Program + 10-Lens Living Observatory

## Project Navigation & Clean-Session Self-Containment

| Document | Purpose |
| :--- | :--- |
| **[SPEC.md](./SPEC.md)** | Authoritative 16-section technical & scientific specification (`v1.4.0-spec`: schemas, benchmarks, metrics, 3 data waves, cliometrics, robotics, *Figures Behind*, Paper VIII synthesis, provider dictionary) |
| **[ROADMAP.md](./ROADMAP.md)** | Atomic 114-step execution ledger (`P0.01`–`P8.14`) isolating each data source, company/country/geopolitical/disaster supply-chain audit, forensic SPV/private-credit/governance/equity audit, robotics/labor replacement audit, documentary psychobiography audit, 6-domain AI Security audit pillar, copyright/China parallel-stack audit, theory validation, statistical model, manuscript, and lens |
| **[AGENTS.md](./AGENTS.md)** | Clean-session engineering & scientific constitution (boot sequence, 6-stage loop, guardrails, commands, verified upstream technical quirks) |
| **[STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md)** | Copy-paste self-contained prompts to run any roadmap step in a fresh context window (`/plan /grill-me`) |
| **[ATTRIBUTION.md](./ATTRIBUTION.md)** | Upstream datasets, SPDX licenses, metadata-only rule, and EvalEval anti-contamination compliance ledger |
| **[model-coverage-inventory.md](./content/audits/model-coverage-inventory.md)** | Reproducible 5-state epistemic & coverage audit ledger across all `1,199` deduplicated canonical models (`0 / 17,985` `unfilled_gap`, `100%` local `.md`, `Grades A–F`, specs, evals, 21 ingestion sources) |
| **[ring1b-coverage-inventory.md](./content/audits/ring1b-coverage-inventory.md)** | Reproducible 5-domain Ring 1B epistemic audit ledger across `115` Phase 3 sources, `37` training sources, `23` open corpora, `28` scientific fields, and `22` Tier-1 usage models (`0 / 1,306` `unfilled_gap`, `100%` local `.md`) |

## Quickstart (`Bun 1.4+`, Zero API Keys Required)

```bash
bun install
bun run ci                 # typecheck + biome lint + bun test + validate + build:db + export:parquet
bun run stats              # inspect populated canonical tables
bun run analyze:ring1a     # reproduce Ring 1A (P2.15) structural-break, OLS, lag & bio-baseline metrics
bun run analyze:fields     # reproduce Ring 1B (P3.11) 28-field token-budget & RLVR variance decomposition
bun run inventory:models   # inspect 1,199-model 5-state epistemic provenance & spec/eval matrix (--write for CSV/MD/HTML)
bun run inventory:ring1b   # inspect 5-domain Ring 1B 5-state epistemic coverage & provenance matrix (--write for CSV/MD/HTML)
bun run extract --list-presets # optional .env-gated Zod-constrained LLM staging extractor (gracefully skips when unset)
bun run search "Skydive"   # full-text FTS5 search across all indexed entities
bun run query "SELECT id, name, rlvr_verifiability_score_1_5 FROM v_field_capability_matrix LIMIT 8"
```

---

## What This Project Investigates

`ai-research` consolidates fragmented model cards, benchmark suites, scholarly data repositories, corporate filings, energy/grid pipelines, and multi-century macroeconomic histories into one schema-validated single source of truth to empirically answer:

1. **Capability Epochs & 4-Factor Growth (2017–Present)**: Decomposing progress across Physical Compute, Algorithmic Efficiency, Effective Data/Telemetry, and Test-Time Compute — anchored against human biological sample and energy (~20W) efficiency.
2. **Global Training Data Universe & Scientific Field Ceilings**: Quantifying token supply across open scholarly aggregators (`OpenAlex`, `CORE` + its 16,260 data providers, `arXiv`, `PubMed/PMC`, `Scolary`), code forges (`GitHub`/`GitLab`/`Software Heritage`), web crawls, open reference corpora (`Dolma`, `FineWeb`, `The Stack v2`, `peS2o`, `Common Pile`), catalogs/shadow-library metadata ceilings, and **Wave 3 Computer-Use behavioral telemetry** (`Skydive`, `Claude Computer Use`) under a strict **E1–E5 Evidence Ledger**.
3. **Physical Infrastructure, Capital Debt, Tech-Bubble Cliometrics & Macro-Demand**: Auditing global AI data-center GW pipelines, utility grid queues, zoning/community friction, SEC EDGAR corporate CapEx/debt/SPVs, 3–6 year GPU depreciation breakeven math, 1840–2025 tech-bubble parallels, and the labor-displacement aggregate-demand paradox.
4. **Long-Durée Historical Cycles, Geopolitics, Sociology & Metascience**: Grounding AI inside Kondratiev/Perez waves, sovereign debt/GDP supercycles (`JST Macrohistory`, `Maddison`), demographic shrinkage vs. labor-tax fiscal dependency (`UN WPP`, `OECD`), the **Sovereign Defense Floor** (`SIPRI`) vs. semiconductor/mineral chokepoints, the Junior-to-Senior Apprenticeship Cliff, and Total Factor Productivity (`Penn World Table`).
5. **Measurement Validity, Structural Bottlenecks & Universal AI Trajectories (2025–2040+)**: Computing Selective Reporting ("File-Drawer") Bias, `Δ_hype` (self-reported vs. independent eval divergence), and ecological RCT reality gaps to test **five competing multi-decade AI regimes (A–E)** with bidirectional falsification triggers and pre-registered **Brier-scored** forecasts.

---

## Concentric 8-Paper Monograph Program

| Ring | Manuscript Track | Core Focus |
| :--- | :--- | :--- |
| **Ring 1A** | **Paper I** | Capability Epochs, 4-Factor Growth Accounting, and Compute-Normalized Progress (2017–2026+) |
| **Ring 1B** | **Paper II** | Global AI Training Data Universe, Scientific Field Token Budgets, and Wave 3 Behavioral Telemetry |
| **Ring 2** | **Paper III** | Physical Infrastructure, Capital Debt, Tech-Bubble Cliometrics, and the Automation-Demand Paradox |
| **Ring 2B** | **Paper VI** | Embodied AI, Robotics Scaling, Unemployment Dynamics, and Repetitive-Workspace Labor Replacement (2015–2040+) |
| **Ring 3** | **Paper IV** | Long-Durée Cycles, Sovereign Defense Floors, Demographic-Fiscal Shocks, Sociology, and Metascience TFP |
| **Ring 3B** | **Paper VII** | *Figures Behind*: Documentary Psychobiography, Worldview Evolution, Governance Forensics, and Power Networks |
| **Ring 4** | **Paper V** | Measurement Validity, Defensive AI Security Pillar, Structural Bottlenecks, and Universal Trajectories (2025–2040+) |
| **Ring X** | **Paper VIII** | Cross-Domain Epilogue: Coupled Feedback Loops, Scientific Breakthroughs, and Unified Meta-Analytic Verdict |

---

## Technical Stack

- **Data & Observatory Runtime (`Bun` + `TypeScript`)**: Zod v4 canonical schemas (`data/` YAML & append-only JSONL) → compiled `bun:sqlite` (FTS5) + Parquet exports → CLI query/audit tools + static **Astro Starlight & React 19** 10-lens interactive observatory.
- **Statistical Reproduction Layer (`Python` `uv` + `Quarto`)**: Read-only consumer of exported SQLite/Parquet views running Bayesian IRT (`PyMC`/`ArviZ`), structural-break changepoint tests, mixed-effects variance decomposition, cliometric regressions, and Brier/log-loss calibration scripts for publication-ready PDF/SVG figures and LaTeX tables.
- **Zero-Secret Core**: Every core sync, validation, database build, and statistical script runs strictly on free, open upstream datasets; optional `.env` adapters are gated cleanly for extended enrichment.

---

## Core Governance & Scientific Standards

- **Metadata & Statistics Only for Training Corpora**: Never stores, mirrors, or links to copyrighted training corpora or shadow-library files.
- **Open-License Snapshot Discipline**: Full Markdown snapshots committed only for permissively licensed sources; structured analytical digests + SHA-256 hashes + archive URLs for proprietary blogs.
- **Eval Anti-Contamination & Defensive-Only Security**: Aggregate benchmark scores and defensive security audit metrics only — never raw evaluation items, answer keys, exploit code, weaponized jailbreaks, or actionable CBRN protocols.
- **Goldwater Rule & Documentary Psychobiography**: Ring 3B records rely strictly on verifiable public records — never armchair clinical diagnoses, private contact/residential PII, or uncited gossip.
- **Empirical Neutrality**: Bidirectional falsification criteria testing both sustainable AI takeover and bubble reset/stagnation equally; strictly academic economic research (not investment advice).

See [SPEC.md](./SPEC.md) for the complete specification, [ROADMAP.md](./ROADMAP.md) for the 114-step atomic execution ledger, [AGENTS.md](./AGENTS.md) and [STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md) for clean-session step execution, and [ATTRIBUTION.md](./ATTRIBUTION.md) for upstream licenses and citations.
