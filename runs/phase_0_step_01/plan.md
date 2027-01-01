# Implementation Plan — `P0.01` (Master `SPEC.md`, Governance Ledger & Private GitHub Repo)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `0` · `phase_0_step_01`
- **Source**: Interactive session `sess-843ffbdf2ee9` & `implementation_plan.md`

## Goal Description
Establish master `SPEC.md`, governance ledger, licensing rules, and private `nikdelvin/ai-research` foundation.

## Locked Decisions From `grill.md`
- **Q1 (core architecture should unify the data source, documentation, and)**: (Recommended) Hybrid Data-First Repo: Zod-typed JSON/YAML datasets + structured Markdown docs, powering both an Astro/Starlight + React playground and CLI/agent queries
- **Q2 (historical timeframe and AI modalities should be first-class entities)**: (Recommended) 2017–Present Foundation Era: Pre-2020 Transformer milestones (2017–2019) as foundational lineage + comprehensive frontier/open-weight LLMs (text, reasoning, code, native multimodal/omni) from 2020 onward
- **Q3 (How granular should the model catalog be to balance)**: (Recommended) Two-Tier Catalog: Automated broad registry (all notable closed & open-weight releases from Epoch/AA/OpenRouter/HF, ~500+ models) for macro trend math, plus deep curated Model Dossiers & Release Cards for Tier-1 milestone models (~100–150)
- **Q4 (external primary sources (lab blog posts, model cards, arXiv)**: (Recommended) Canonical Markdown Snapshots + Provenance in Git: Store cleaned Markdown extracts of model cards, lab blogs, and paper digests with published_at/captured_at dates, content hashes, and archive URLs (keep raw PDFs/HTML out of Git in a local/optional cache)
- **Q5 (data ingestion and historical/ongoing updates work)**: (Recommended) Hybrid Pipeline (Deterministic Adapters + AI-Assisted Extraction): Automated Bun/TS sync adapters for structured APIs/CSVs (Epoch AI, OpenRouter, HF, LMArena, arXiv, RSS) + AI-assisted structured extraction for unstructured blogs/model cards/PDFs, writing staged diffs for review before merging into canonical data
- **Q6 (benchmark scores handle harness differences, self-reported vs. independent evals,)**: (Recommended) Multi-Observation Fact Table + Longitudinal Composites: Store every benchmark score as an immutable observation (model_id, benchmark_id, version, harness, elicitation/effort, source_type: self_reported vs independent, date), paired with cross-era longitudinal indices (Epoch ECI, METR time horizon, AA Intelligence Index, $/token Pareto)
- **Q7 (storage format and query engine should back the canonical)**: (Recommended) Git-Tracked YAML/JSONL Source of Truth + Derived SQLite/DuckDB Index: Store human-diffable, Zod-validated YAML/JSONL in data/ and compile on demand into a local SQLite/DuckDB analytics DB + static JSON bundles for the playground & CLI/agents
- **Q8 (playground views and tooling capabilities should be part of)**: (Recommended) Progress & Scaling Explorer: Interactive charts for capability-over-time, training compute / scaling laws, METR task-horizon curves, and benchmark saturation waves, (Recommended) Model Lineage & Side-by-Side Diff: Interactive family tree (Transformer → GPT/Claude/Gemini/Llama/DeepSeek/Qwen) + diff view of specs, architecture, release cards, and evals, (Recommended) Economics & Pareto Frontier: Cost-per-intelligence over time ($/M tokens at fixed capability), throughput vs intell...
- **Q9 (Will this repository be public open-source, private personal research,)**: (Recommended) Public-Ready Open Research Repo: Design from day 1 for open-source publication (strict license/attribution hygiene, CC-BY/MIT attribution for Epoch/AA/HF, structured digests + archive links for proprietary blogs, full snapshots only for open-licensed model cards/papers) + static web deploy
- **Q10 (access policy should govern data providers and web-search/extraction adapters)**: (Recommended) Open/Free-First + Optional API-Key Adapters: Core pipeline runs 100% on free/open sources (Epoch AI CC-BY data, Hugging Face Hub, OpenRouter public API, arXiv, Semantic Scholar, LMArena/SWE-bench/LiveBench/METR/ARC-AGI public repos, lab RSS/Atom feeds), with optional pluggable adapters for API-keyed providers (Artificial Analysis API, web-search APIs, LLM extraction via Gemini/OpenRouter)
- **Q11 (approve the plan, what should we create in this)**: (Recommended) SPEC.md + Clean Repo Init: Write the comprehensive SPEC.md plus README.md, ATTRIBUTION.md, .gitignore, and git init—locking the specification cleanly before scaffolding code in Phase 1
- **Q12 (we structure and validate evidence for training data sources—especially)**: (Recommended) Dual-Layer + Strict 5-Tier Evidence Ledger (E1–E5): Separate (A) Global Data Supply Universe (document/token stock of every repository including shadow libraries & platform silos via public metadata/stats only—never hosting copyrighted content) from (B) Lab/Model Usage Evidence strictly graded E1 (exact disclosure) → E2 (qualitative admission/deal) → E3 (court/regulatory record) → E4 (peer-reviewed forensics) → E5 (modeled estimate), with mandatory primary citations
- **Q13 (massive academic directories like CORE's 13,000+ data providers and)**: (Recommended) Two-Tier Source Registry: Curated Tier-1 Macro Sources (~100–150 major repositories, aggregators, code forges, web crawls, open corpora, shadow-library collections, platform silos) in YAML, plus automated Tier-2 Sub-Provider Directory Snapshots in JSONL (e.g., CORE API v3 data-providers list, Scolary scholarly tools, OpenAlex field/source aggregates) compiled into SQLite for search & rollup stats
- **Q14 (scientific field taxonomy and analytical framework should connect training)**: (Recommended) Standardized Academic + Applied Technical Taxonomy (OpenAlex/OECD + Code/Cybersecurity) × 4 Capability Drivers: Map sources, open corpora, and evals to ~25–30 fields and analyze each by (1) Token Stock (low/mid/high, open vs. paywalled/shadow, deduped), (2) Structural Formalization, (3) RLVR / Verifiability Ceiling (why Code/Math/Cybersecurity surge fastest), and (4) Linked Benchmark Scores
- **Q15 (the Training Data & Scientific Field Intelligence pillar be)**: (Recommended) First-Class Pillar + 5th Core Playground Lens: Add dedicated data/corpora/ (sources, open corpus mixes, sub-provider directories, E1–E5 usage evidence, per-field token stock) + content/corpora/ (deep-dive source & field dossiers) + a 5th Playground Lens ("Training Data & Scientific Domain Atlas") alongside the 4 existing lenses
- **Q16 (scientific publication format should our research methodology and repository)**: (Recommended) Living Observatory + Modular 3-Paper Monograph Program: Design the unified dataset and statistical layer to power (1) the interactive web observatory + Zenodo FAIR dataset, AND (2) three tightly scoped peer-reviewed papers (Paper I: Epochs, 4-Factor Growth & Compute-Normalized Progress; Paper II: Global Training Data Universe, Scientific Field Token Budgets & Wave 3 Telemetry; Paper III: Structural Blockers, Goodharting & Falsifiable 2030 RSI Feasibility)
- **Q17 (computational stack should power the reproducible statistical analysis and)**: Your recommeneded option + note about RSI 2030 - let's think more broaded about this research field, we should not only cover exact RSI 2030 claim, we should try revalidate and predict more broader AI future and think about it in more broaded picture way (maybe it will be not RSI, something else, maybe we should think about more wide period of time, it should be more unversal research about AI future and predictions overall
- **Q18 (we integrate these 5 civilizational, geopolitical, sociological, and multi-century)**: (Recommended) Concentric 5-Paper Architecture (Core First, Civilizational Horizon Layered): Add all 5 dimensions (Long-Durée Debt/Demographic Cycles, Geopolitics/Warfare/Defense Floor, Sociology/Apprenticeship Cliff/Epistemic Decay, Metascience TFP, Planetary Limits) into SPEC.md as a dedicated Module/Paper V + data/history/ & data/geopolitics/ backed strictly by quantitative open databases (JST Macrohistory, Maddison, SIPRI, UN Demographics, OECD Fiscal, Penn World Table), scheduled cleanly ...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan: `ai-research` Unified Interdisciplinary AI Meta-Analysis & Observatory (Phase 0)

## Goal Description

Create the authoritative specification (`SPEC.md`) and clean, public-ready, FAIR-compliant Git repository for **`ai-research`** — an interdisciplinary, Git-native open dataset, reproducible statistical meta-analysis engine, epistemic audit ledger, and 7-lens interactive observatory designed with a **Concentric Layered Architecture** (so core technical execution stays fast while civilizational breadth remains quantitatively rigorous):

- **Ring 1 — Technical & Data Core**: Model/capability epochs (2017–Present), 4-factor growth accounting, global training-data universe, per-field scientific token budgets, and Wave 3 computer-use behavioral telemetry.
- **Ring 2 — Physical Infrastructure, Capital Markets & Macro-Economics**: Global data-center GW/compute buildout, grid/energy/land/zoning friction, corporate/neocloud debt & 3–6 yr GPU depreciation math, historical tech-bubble cliometrics (1840–2025), and the labor-displacement aggregate-demand paradox.
- **Ring 3 — Long-Durée History, Geopolitics, Warfare, Sociology & Metascience**: Multi-century economic/debt/demographic supercycles (Kondratiev/Perez waves, sovereign debt/GDP, demographic inversion & labor-tax fiscal base), Great-Power defense budgets & the "Sovereign Defense Floor" vs. supply-chain chokepoint shocks, sociological pipelines (elite overproduction, the Junior-to-Senior Apprenticeship Cliff, epistemic pollution, Global North/South asymmetry), planetary resource ceilings, and metascience Total Factor Productivity (TFP).
- **Ring 4 — Synthesis, Measurement Validity & Universal AI Future Trajectories (2025–2040+)**: Selective reporting ("file-drawer") bias, lab-claim reality-checking (`Δ_hype`, RCT ecological validity), structural bottlenecks, **5 competing multi-decade macro-regimes**, bidirectional falsification triggers, and **pre-registered, Brier-scored forecasts**.

Together, this unified FAIR/Zenodo-versioned dataset powers both a **Living 7-Lens Interactive Observatory** and a **Concentric 5-Paper Peer-Reviewed Monograph Program** (targeting *Nature*, *Science*, *Nature Machine Intelligence*, *PNAS*, *JMLR*, and top interdisciplinary/economics journals).

### Eight Fundamental, Falsifiable Research Questions

1. **Epoch Validation & 4-Factor Growth Accounting (2017–Present)**: What drove each discontinuity from 2017 Transformers and 2020 GPT-3 scaling through RLHF, omni models, RLVR/test-time compute, and real-time computer-use agents — decomposed across **Physical Compute × Algorithmic Efficiency × Effective Data/Telemetry × Test-Time Compute**?
2. **Training Data Structure, Segregation & Global Supply Universe**: What digital repositories exist globally and have been used to train frontier models — open scholarly aggregators (`OpenAlex`, `CORE` + its 16,260 data providers, `arXiv`, `PubMed/PMC`, `Scolary` tools, `BASE`, `Zenodo`), code forges (`GitHub`, `GitLab`, `Software Heritage`), web crawls (`Common Crawl`), open reference mixtures (`Dolma`, `FineWeb`, `The Stack v2`, `peS2o`, `Common Pile`), catalogs & shadow libraries (`OCLC WorldCat`, `Internet Archive`, `Anna's Archive`, `Z-Library/ZArchive`, `Sci-Hub`), legal/patent/financial archives, publisher deals, and platform silos (`Google Search/YouTube/Books`, `Meta FB/IG`, `X`) — segregated under a strict **E1–E5 Evidence Ledger**?
3. **Scientific Field Token Budgets & Capability Stratification**: How many digital tokens exist and are effectively trained on across ~25–30 standardized scientific fields (OpenAlex/OECD + Code/Cybersecurity) — and how does **Token Stock × Structural Formalization × RLVR Verifiability** explain why **Code, Math, Cybersecurity, Physics, and Biology** lead while tacit/wet-lab/physical domains lag?
4. **Data Exhaustion Walls & Wave 3 Computer-Use Telemetry**: Having largely exhausted open static web/media data (**Wave 1–2**), why are OpenAI (**Skydive** live desktop video/audio/cursor agent), Anthropic (**Claude Computer Use**), Google, and Meta shipping desktop apps? To capture **Wave 3: Human Procedural & Behavioral Telemetry** — and what limits it (enterprise GDPR/HIPAA/MDM privacy friction, compounding step failure $p^n$, Moravec's Paradox 2.0 wet-lab/physical latency)?
5. **Physical Infrastructure, Energy, Capital Debt, Tech-Bubble Cliometrics & Labor-Demand Paradox**: Can the real economy sustain AI scaling? Tracking global data-center GW & compute pipelines (`Epoch Data Centers`, `AI Chip Sales`), grid interconnection queues (`LBNL Queued Up` 3–7 yr lead times), land/zoning laws & community backlash, hyperscaler/neocloud CapEx/debt/SPVs (`SEC EDGAR XBRL`), 3–6 yr GPU depreciation breakeven math, circular vendor financing, 1840–2025 tech-bubble red flags & investor patience clocks (Railroads, Electrification, Radio, Dot-Com/Dark Fiber, Biotech, Cleantech, AVs), and the **Automation-Demand Paradox** (firm-level payroll cutting vs. macro consumer purchasing power).
6. **Long-Durée Historical Cycles, Geopolitical Defense Floors, Demographics, Sociology & Metascience**: How do 50–150+ year secular forces shape AI's path? Analyzing Kondratiev/Perez long waves, sovereign debt/GDP supercycles (`JST Macrohistory`, `IMF`, `Maddison`), demographic shrinkage vs. labor-tax fiscal dependency (`UN WPP`, `OECD Revenue`), Great-Power military/defense spending (`SIPRI`) acting as a **Sovereign Defense Floor** (like WWII aviation/radar & Cold War DARPA/semiconductors) vs. Taiwan/EUV/critical-mineral kinetic supply shocks, sociological shifts (Printing Press epistemic parallels, elite overproduction, the **Junior-to-Senior Apprenticeship Cliff**, Global North/South divergence), planetary water/mineral/climate limits, and **Metascience TFP** (*Can AI reverse the secular decline in scientific R&D productivity?*).
7. **Measurement Validity, Ecological Reality & Lab-Claim Calibration**: Separating verified capability gains from shareholder/fundraising narrative inflation across Anthropic, OpenAI, Google DeepMind, Meta, and xAI via **Selective Reporting ("File-Drawer") Bias**, `Δ_hype`, **Compute-Normalized Capability Curves**, contamination/private-holdout drops, and real-world developer/clinical/scientific **RCTs**.
8. **Universal Multi-Decade AI Trajectories & Competing Regimes (2025–2040+)**: Synthesizing Rings 1–3 to test **five competing macro-regimes** — **(A) Fast Takeoff / RSI**, **(B) Jagged Bounded Domain Superintelligence (Tool-AI)**, **(C) Multi-Wave S-Curve & Post-Transformer Paradigm Shifts**, **(D) Physical, Institutional & Demographic Saturation (Solow Paradox 2.0)**, and **(E) Financial/CapEx Bubble Reset & Multi-Year Digestion Phase** (modulated by Sovereign Defense Floors & Geopolitical Shocks) — with **bidirectional falsification triggers** and **pre-registered, Brier-scored forecasts**.

---

### Locked Concentric 5-Paper Monograph Program & Stack

| Dimension | Decision |
| :--- | :--- |
| **Dual-Runtime Scientific Stack** | **Bun + TypeScript** (ingestion adapters, Zod v4 schemas, validation, compiled `bun:sqlite` FTS5 + Parquet exports, CLI queries, **Astro Starlight + React 19** 7-lens observatory) · **Python (`uv` + DuckDB/Polars + PyMC/ArviZ + scipy/statsmodels + Quarto/LaTeX)** in isolated `analysis/` & `manuscript/` for Bayesian IRT, changepoint tests, econometrics/cliometrics, and journal-grade vector PDF/SVG figures |
| **Concentric 5-Paper Program** | **Paper I** (Ring 1: Capability Epochs, 4-Factor Growth & Compute-Normalized Progress) · **Paper II** (Ring 1: Global Training Data Universe, Scientific Field Token Budgets & Wave 3 Telemetry) · **Paper III** (Ring 2: Physical Infrastructure, Capital Debt, Tech-Bubble Cliometrics & Macroeconomic Demand Feedback Loops) · **Paper IV** (Ring 3: Long-Durée Cycles, Sovereign Defense Floors, Demographics/Fiscal Shocks, Sociology & Metascience TFP) · **Paper V** (Ring 4: Measurement Validity, Structural Bottlenecks & Universal Multi-Decade AI Trajectories 2025–2040+) |
| **Execution Discipline (Anti-Bloat)** | Ring 1 executes first (Phases 1–3) so the core repository ships fast and reliably; Ring 2 executes in Phase 4; Ring 3 quantitative adapters (`data/history/`, `data/geopolitics/`) and statistical papers execute in Phase 5; 7-lens static observatory deploys in Phase 6 |
| **Systematic & Forecasting Rigor** | **PRISMA-AI** screening logs + **Git/Zenodo-timestamped pre-registered forecasts** evaluated with proper scoring rules (**Brier score & log-loss**) + **Bidirectional Falsification Criteria** (neutral across AI takeover, bounded tool-AI, and bubble reset) |
| **Catalog & Source Granularity** | **Two-Tier Pattern Everywhere**: Curated Tier-1 YAML registries + rich Markdown dossiers paired with automated Tier-2 JSONL broad registries/directories (500+ models, verified **16,260 CORE data providers** via `__NEXT_DATA__` + API v3 stats, **Scolary tools** via Astro `<astro-island props>` tuple JSON, OpenAlex 26-field stats, Epoch data centers & chip sales, SEC EDGAR XBRL, JST/Maddison/SIPRI/UN/OECD/PWT quantitative exports) |
| **7 Core Observatory Lenses** | 1. Progress, Epochs & 4-Factor Growth · 2. Model Lineage & Side-by-Side Diff · 3. Economics & Compute-Normalized Pareto · 4. Primary Source & Timeline Reader · 5. **Training Data & Scientific Domain Atlas** · 6. **Infrastructure, Capital Markets, Macro-History & Geopolitics** (sub-tabs: Data Centers/Grid, Debt/Bubbles, Long-Durée Cycles/Defense/Demographics) · 7. **Bottlenecks, Future Trajectories (2025–2040+) & Claim Reality-Check** |
| **Explicit Non-Goals (Core)** | Live Prompt Evaluation Arena, dedicated MCP server, investment/trading advice, unquantified geopolitical/historical speculation without primary data, and hosting/redistributing raw copyrighted corpora or benchmark test items |

---

## System Architecture Blueprint (To Be Specified in `SPEC.md`)

```mermaid
flowchart LR
    subgraph Sources["Upstream Verified Data & Empirical Feeds"]
        S1["Ring 1A: Models, Evals & R&D\n(Epoch AI, EEE, METR, LMArena,\nSWE-bench, OSWorld, RE-Bench,\nPaperBench, RSI-Bench, OpenRouter,\nModels.dev, LiteLLM, HF, arXiv)"]
        S2["Ring 1B: Corpus & Scholarly Supply\n(OpenAlex CC0, CORE 16,260 Providers\n+ API v3, Scolary Astro JSON,\nSoftware Heritage, Common Crawl,\nData Provenance Initiative)"]
        S3["Ring 2: Infra, Debt & Macro\n(Epoch Data Centers & Chip Sales,\nSEC EDGAR XBRL, LBNL Queued Up,\nIEA/EIA Energy, FRED/BLS Macro,\nHistorical Bubble Cliometrics)"]
        S4["Ring 3: Long-Duree & Geopolitics\n(JST Macrohistory, Maddison, IMF,\nUN Demographics, OECD Fiscal,\nSIPRI Defense, Penn World Table,\nUSGS Minerals, Dev/Clinical RCTs)"]
    end

    subgraph Pipeline["Bun / TypeScript Deterministic Pipeline"]
        A["Sync & Extraction Adapters\n(Idempotent, PRISMA-Logged)"]
        B["Entity, Field & Country Resolver\n(aliases.yaml + fields.yaml)"]
        C["Staging Diff\n(staging/ + PR Review Gate)"]
    end

    subgraph Truth["Git Single Source of Truth (FAIR / Zenodo Versioned)"]
        D1["data/registries/*.yaml\n(Orgs, Models, Eras, Benchmarks,\nFields, Blockers, Regimes, Bubbles)"]
        D2["data/observations/*.jsonl\n(Evals, Pricing, Compute, RCTs)"]
        D3["data/corpora/\n(sources, mixes, CORE/Scolary dirs,\nE1-E5 evidence, field-token-stock)"]
        D4["data/macro/\n(data-centers, chip-supply, financials,\npolicy-social, labor-series)"]
        D5["data/history/ & data/geopolitics/\n(long-waves, sovereign-debt, demos,\ndefense-budgets, chokepoints, tfp)"]
        D6["data/audits/ & content/\n(claim-audits, forecasts, PRISMA,\ncurated dossiers & digests)"]
        Z["packages/schema\n(Zod v4 + JSON Schema / Croissant)"]
    end

    subgraph Derived["Derived Read & Analytics Layer"]
        DB["dist/ai-research.sqlite (FTS5)\n+ dist/parquet/*.parquet"]
        JSON["dist/views/*.json\n(Pareto, IRT, Hype Delta, Domain\nMatrix, CapEx/GDP, Regime Scorecard)"]
    end

    subgraph Surfaces["Research & Publication Surfaces"]
        UI["Astro Starlight + React 19\n7-Lens Interactive Observatory"]
        CLI["Bun CLI Query & Audit Tool"]
        SCI["analysis/ & manuscript/\n(Python uv, PyMC IRT, Econometrics,\nQuarto/LaTeX -> Papers I–V)"]
    end

    S1 & S2 & S3 & S4 --> A --> B --> C
    C -- "Human Review & Merge" --> D1 & D2 & D3 & D4 & D5 & D6
    Z -. "Validates" .-> D1 & D2 & D3 & D4 & D5 & D6
    D1 & D2 & D3 & D4 & D5 & D6 --> DB & JSON
    DB --> CLI & SCI
    JSON & D6 --> UI
```

---

## User Review Required

> [!IMPORTANT]
> **Scientific Rigor, Neutrality & Anti-Bloat Guardrails**:
> 1. **Quantitative-Only Long-Durée Rule**: All historical cycle, geopolitical, defense, demographic, and sociological claims in Ring 3 must anchor to primary quantitative databases (`JST Macrohistory`, `Maddison`, `SIPRI`, `UN WPP`, `OECD`, `Penn World Table`, `USGS`, audited filings) — never unsupported armchair geopolitics.
> 2. **Metadata & Statistics Only for Training Corpora**: Never store, mirror, or link to pirated payloads or copyrighted training corpora. Strict `E1`–`E5` evidence grading for all lab training-data claims.
> 3. **Bidirectional Falsification & Financial Neutrality**: Neutral on AI takeover vs. bubble collapse; explicit two-way falsification thresholds; non-investment-advice disclaimer; audited SEC EDGAR/regulatory citations.
> 4. **Concentric Phased Execution**: Phase 1–3 build Ring 1 fast and clean; Ring 2 & Ring 3 layer cleanly in Phases 4–5 without blocking early delivery.
> 5. **FAIR / PRISMA-AI / Licensing / Anti-Contamination**: Open-licensed full snapshots only, structured digests + SHA-256 + archive URLs for proprietary blogs, aggregate eval scores only (EEE compliant), Zenodo DOI & Croissant packaging.

> [!NOTE]
> **Phase 0 Scope Boundary**: This pass runs `git init` and creates `SPEC.md`, `README.md`, `ATTRIBUTION.md`, and `.gitignore` — locking the complete Concentric 5-Paper specification before Phase 1 scaffolding begins.

---

## Open Questions

None — ready to execute Phase 0 upon your approval.

---

## Proposed Changes

### Repository Initialization & Specification Artifacts

Initialize `.` with `git init` and write four clean root files inside `./`.

---

#### [NEW] [SPEC.md](SPEC.md)

The authoritative interdisciplinary specification organized into **16 structured sections** with a full clickable Table of Contents:

1. **Vision, Purpose & Core Falsifiable Theses** — The 8 Fundamental Research Questions, Epistemic Stance, and Concentric 5-Paper Monograph Program (Rings 1–4, Papers I–V).
2. **Scope, Historical Horizons & Inclusion Policy** — 2017–Present AI Epochs (5 epochs), 1450/1840–2025 Historical Reference Horizons, 2025–2040+ Forecasting Horizon, Two-Tier Catalog Policy, Openness Spectrum (L0–L4), and PRISMA-AI Systematic Screening Protocol.
3. **System Architecture & Target Repository File Structure** — Full annotated directory tree (`data/{registries,observations,corpora,macro,history,geopolitics,audits}/`, `content/`, `packages/{schema,pipeline,cli}/`, `apps/playground/`, `analysis/`, `manuscript/paper-{1..5}/`, `staging/`, `.cache/`, `dist/`), Mermaid diagram, and FAIR/Zenodo invariants.
4. **Canonical Data Model & Entity Schema Dictionary** — Field-level Zod-first specification for all **33 canonical entities** across Ring 1 (Models/Evals/Corpora/Fields — including verified CORE 16,260 `__NEXT_DATA__` + API v3 & Scolary Astro JSON schemas), Ring 2 (Data Centers, Global Compute Supply, SEC Corporate Financials, Policy/Social Events, Historical Tech Bubbles, Macro/Labor Series), Ring 3 (`LongWaveCycle`, `SovereignMacroFiscal`, `DemographicTaxProfile`, `DefenseGeopoliticsRecord`, `SupplyChainChokepoint`, `MetascienceTfpSeries`), and Ring 4 (`ProgressBlocker`, `RegimeHypothesis`, `ClaimAuditRecord`, `ForecastEntry`, `PrismaScreeningLog`).
5. **Master Catalog of Evaluations (Benchmarks) & Ecological Ground Truth** — 55+ benchmarks across 9 domains (including Computer-Use & AI R&D/RSI suites) + Real-World Ecological Validity Track (RCTs, verified novel discoveries, metascience TFP & CD-index disruptiveness).
6. **Master Catalog of Quantitative Metrics, Growth Accounting & Econometric Models** — Exact formulas across 8 families (4-Factor Growth Accounting + Biological Sample/Energy Efficiency Baseline vs. ~20W human brain, Bayesian IRT & Changepoints, Compute-Normalized Economics + 3-Stage Consumer-Hardware Proliferation Lag, Corpus/Field Variance Decomposition, Infrastructure/CapEx/Depreciation/Bubble Red-Flags, Long-Durée Sovereign/Defense/Demographic/TFP/Academic-vs-Industry Share Ratios, Anti-Hype/Selective-Reporting Bias, and Brier/Log-Loss Forecasting Scores).
7. **Training Data Universe, Three Data Waves & Scientific Field Analysis** — Wave 1 Static Exhaustion → Wave 2 Curated/Licensed/RLVR (with model-collapse boundary) → Wave 3 Computer-Use & Behavioral Telemetry (OpenAI Skydive, Claude Computer Use, Google/Meta + enterprise privacy/MDM friction + Moravec 2.0 wet-lab latency); 9 Source Classes × 6 Legal/Access Tiers; E1–E5 Ledger; Token Waterfall; Top-5 Scientific Field Hypothesis Matrix.
8. **Physical Infrastructure, Capital Markets, Tech-Bubble Cliometrics & Macroeconomic Feedback Loops** — Global data-center GW/compute buildout, grid queues, land/zoning/community backlash, corporate/neocloud debt & 3–6 yr GPU depreciation breakeven math, circular vendor financing, 1840–2025 tech-bubble comparative matrix & investor patience clocks, Automation-Demand Paradox (3 competing macroeconomic equilibria), and neutral two-way bubble vs. sustainable-ROI criteria.
9. **Long-Durée Historical Cycles, Geopolitics, Warfare, Sociology & Metascience** *(Dedicated Ring 3 Deep-Dive Section)* — Kondratiev/Perez long waves (1450 Printing Press → 1771 Industrial → 1840s Rail → 1890s Electricity → 1971 ICT → 2020s AI), Sovereign Debt & Demographic Inversion / Labor-Tax Fiscal Base Collision, Great-Power Defense Budgets & the **Sovereign Defense Floor** vs. Taiwan/EUV/Mineral Kinetic Supply-Shock Analysis, Sociological Dynamics (Elite Overproduction, Junior-to-Senior Apprenticeship Cliff, Epistemic Ecosystem Decay, Global North/South De-Servicification), Planetary Limits (Water, Copper, Sub-2nm Lithography, Climate), and Metascience R&D Productivity / TFP Ground Truth.
10. **Structural Bottlenecks, Universal AI Future Trajectories (2025–2040+) & Claim Reality-Check** — 12 Structural Bottlenecks (technical, data, physical, financial, macroeconomic, geopolitical/social), **5 Competing Macro-Regimes (A–E)** modulated by Sovereign Defense Floor & Geopolitical Shock boundary conditions, Bidirectional Falsification Matrix (2027/2030/2035/2040), and Lab-Claim / Anti-Hype Audit Protocol.
11. **Master Data-Source & Provider Dictionary** — 7 verified tiers: A1 Open Model/Eval/R&D, A2 Open Corpus/Scholarly Supply (OpenAlex, CORE 16,260, Scolary, SWH, Common Crawl, DPI), A3 Open Infra/Financial/Macro (Epoch Data Centers & Chip Sales, SEC EDGAR XBRL, LBNL Queued Up, IEA/EIA, FRED/BLS), **A4 Open Long-Durée Historical, Geopolitical, Demographic & Metascience Providers** (Jordà–Schularick–Taylor Macrohistory, Maddison Project, IMF Global Debt, UN WPP, OECD Revenue Statistics, SIPRI Military Expenditure, Penn World Table, USGS Critical Minerals, FDA/USPTO), B Optional `.env`-Gated, C Official Primary Lab/Hyperscaler Channels, D Independent Research, Forecasting (Metaculus), RCT & Legal/Policy Trackers.
12. **Research Methodology, PRISMA-AI Pipeline & Web-Search Playbook** — End-to-end deterministic sync → entity/field/country resolution → staging diff → PR review → canonical merge → SQLite + Parquet build; PRISMA-AI logs; E1–E5 triangulation; structured web-search & RSS templates across all 4 rings; Wayback archival & release-day checklist.
13. **Statistical Reproducibility, FAIR Compliance & Concentric 5-Paper Publication Program** — Dual-runtime contract (`Bun/TS` → SQLite/Parquet → `analysis/` Python `uv`/PyMC/Quarto → `manuscript/paper-{1..5}/`), FAIR/Croissant metadata, Zenodo DOI release discipline, and Threats to Validity protocol.
14. **Licensing, Provenance, Epistemic Neutrality & Anti-Contamination Policy** — Complete legal, metadata-only, non-investment-advice, bidirectional-falsification, and EEE anti-contamination governance matrix.
15. **Interactive Observatory (7 Core Lenses) & CLI Specification** — Functional specs for all 7 Astro Starlight + React 19 lenses + Bun CLI commands + explicit Non-Goals.
16. **Phased Roadmap & First Concrete Steps (Phase 0 → Phase 6)** — Concentric execution sequence ensuring Ring 1 ships fast in Phases 1–3, Ring 2 layers cleanly in Phase 4, Ring 3 & Papers I–V compile in Phase 5, and the 7-lens Observatory deploys in Phase 6.

---

#### [NEW] [README.md](README.md)

Concise, journal-grade landing page presenting the **Concentric 5-Paper Monograph Program & 7-Lens Living AI Observatory**, linking directly to `SPEC.md` and `ATTRIBUTION.md`.

---

#### [NEW] [ATTRIBUTION.md](ATTRIBUTION.md)

Complete attribution, SPDX licensing, FAIR citation, metadata-only, and anti-contamination ledger covering all Ring 1, Ring 2, Ring 3, and Ring 4 upstream providers (including JST Macrohistory, Maddison Project, SIPRI, UN WPP, OECD, Penn World Table, SEC EDGAR, LBNL, IEA, Epoch AI, EvalEval, METR, OpenAlex, CORE, Scolary, Software Heritage, Common Crawl).

---

#### [NEW] [.gitignore](.gitignore)

Clean Git ignore rules for Bun/TypeScript/Astro, Python `uv`/`.venv`/`__pycache__`, Quarto build artifacts (`_site/`, `_freeze/`), derived SQLite/DuckDB/Parquet files, local raw scrape/PDF caches (`.cache/`), transient staging temp files (`staging/.tmp/`), and `.env` secrets.

---

#### [RUN] `git init`

Initialize the Git repository inside `.`.

---

## Verification Plan

### Automated Verification
- Verify `git init` and created files via `ls -la` and `git status`.
- Run an automated structural verification script validating:
  1. Every Table of Contents anchor link in `SPEC.md` resolves cleanly to an actual Markdown heading.
  2. Every relative file link across `README.md`, `SPEC.md`, and `ATTRIBUTION.md` resolves cleanly.
  3. The Mermaid diagram syntax is valid and well-formed.

### Manual Verification
- User reviews `SPEC.md`, `README.md`, `ATTRIBUTION.md`, and `.gitignore` before launching Phase 1 implementation.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
