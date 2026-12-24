# `ai-research`

**A unified, FAIR-compliant open dataset, reproducible scientific meta-analysis engine, epistemic audit ledger, and interactive observatory tracking artificial intelligence from 2017 Transformers through 2040+ trajectories.**

> **Current Status**: Phase 0 — Master Specification Locked ([SPEC.md](./SPEC.md))  
> **Architecture**: Concentric 5-Paper Monograph Program + 7-Lens Living Observatory

---

## What This Project Investigates

`ai-research` consolidates fragmented model cards, benchmark suites, scholarly data repositories, corporate filings, energy/grid pipelines, and multi-century macroeconomic histories into one schema-validated single source of truth to empirically answer:

1. **Capability Epochs & 4-Factor Growth (2017–Present)**: Decomposing progress across Physical Compute, Algorithmic Efficiency, Effective Data/Telemetry, and Test-Time Compute — anchored against human biological sample and energy (~20W) efficiency.
2. **Global Training Data Universe & Scientific Field Ceilings**: Quantifying token supply across open scholarly aggregators (`OpenAlex`, `CORE` + its 16,260 data providers, `arXiv`, `PubMed/PMC`, `Scolary`), code forges (`GitHub`/`GitLab`/`Software Heritage`), web crawls, open reference corpora (`Dolma`, `FineWeb`, `The Stack v2`, `peS2o`, `Common Pile`), catalogs/shadow-library metadata ceilings, and **Wave 3 Computer-Use behavioral telemetry** (`Skydive`, `Claude Computer Use`) under a strict **E1–E5 Evidence Ledger**.
3. **Physical Infrastructure, Capital Debt, Tech-Bubble Cliometrics & Macro-Demand**: Auditing global AI data-center GW pipelines, utility grid queues, zoning/community friction, SEC EDGAR corporate CapEx/debt/SPVs, 3–6 year GPU depreciation breakeven math, 1840–2025 tech-bubble parallels, and the labor-displacement aggregate-demand paradox.
4. **Long-Durée Historical Cycles, Geopolitics, Sociology & Metascience**: Grounding AI inside Kondratiev/Perez waves, sovereign debt/GDP supercycles (`JST Macrohistory`, `Maddison`), demographic shrinkage vs. labor-tax fiscal dependency (`UN WPP`, `OECD`), the **Sovereign Defense Floor** (`SIPRI`) vs. semiconductor/mineral chokepoints, the Junior-to-Senior Apprenticeship Cliff, and Total Factor Productivity (`Penn World Table`).
5. **Measurement Validity, Structural Bottlenecks & Universal AI Trajectories (2025–2040+)**: Computing Selective Reporting ("File-Drawer") Bias, `Δ_hype` (self-reported vs. independent eval divergence), and ecological RCT reality gaps to test **five competing multi-decade AI regimes (A–E)** with bidirectional falsification triggers and pre-registered **Brier-scored** forecasts.

---

## Concentric 5-Paper Monograph Program

| Ring | Manuscript Track | Core Focus |
| :--- | :--- | :--- |
| **Ring 1** | **Paper I** | Capability Epochs, 4-Factor Growth Accounting, and Compute-Normalized Progress (2017–2026+) |
| **Ring 1** | **Paper II** | Global AI Training Data Universe, Scientific Field Token Budgets, and Wave 3 Behavioral Telemetry |
| **Ring 2** | **Paper III** | Physical Infrastructure, Capital Debt, Tech-Bubble Cliometrics, and the Automation-Demand Paradox |
| **Ring 3** | **Paper IV** | Long-Durée Cycles, Sovereign Defense Floors, Demographic-Fiscal Shocks, Sociology, and Metascience TFP |
| **Ring 4** | **Paper V** | Measurement Validity, Structural Bottlenecks, and Universal Multi-Decade AI Trajectories (2025–2040+) |

---

## Technical Stack

- **Data & Observatory Runtime (`Bun` + `TypeScript`)**: Zod v4 canonical schemas (`data/` YAML & append-only JSONL) → compiled `bun:sqlite` (FTS5) + Parquet exports → CLI query/audit tools + static **Astro Starlight & React 19** 7-lens interactive observatory.
- **Statistical Reproduction Layer (`Python` `uv` + `Quarto`)**: Read-only consumer of exported SQLite/Parquet views running Bayesian IRT (`PyMC`/`ArviZ`), structural-break changepoint tests, mixed-effects variance decomposition, cliometric regressions, and Brier/log-loss calibration scripts for publication-ready PDF/SVG figures and LaTeX tables.
- **Zero-Secret Core**: Every core sync, validation, database build, and statistical script runs strictly on free, open upstream datasets; optional `.env` adapters are gated cleanly for extended enrichment.

---

## Core Governance & Scientific Standards

- **Metadata & Statistics Only for Training Corpora**: Never stores, mirrors, or links to copyrighted training corpora or shadow-library files.
- **Open-License Snapshot Discipline**: Full Markdown snapshots committed only for permissively licensed sources; structured analytical digests + SHA-256 hashes + archive URLs for proprietary blogs.
- **Eval Anti-Contamination**: Aggregate benchmark scores and execution metadata only — never raw evaluation items or answer keys.
- **Empirical Neutrality**: Bidirectional falsification criteria testing both sustainable AI takeover and bubble reset/stagnation equally; strictly academic economic research (not investment advice).

See [SPEC.md](./SPEC.md) for the complete architecture, schema dictionary, benchmark/metric catalogs, provider registry, and Phase 0→6 roadmap, and [ATTRIBUTION.md](./ATTRIBUTION.md) for upstream licenses and citations.
