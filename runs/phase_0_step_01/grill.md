# `/grill-me` Design Interrogation — `P0.01` (`phase_0_step_01`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-843ffbdf2ee9` & `implementation_plan.md`
- **Phase / Unit**: Phase `0` · `P0.01` (`[INFRA]`) — Master `SPEC.md`, Governance Ledger & Private GitHub Repo
- **Prerequisites Verified**: None
- **Active User Override**: Yes — see flagged Q&A entries below
- **Codebase & Artifact Scope**: Day-0 workspace bootstrap, `SPEC.md`, `README.md`, `ATTRIBUTION.md`, `.gitignore`, private repo config

---

## Q1: core architecture should unify the data source, documentation, and
- **Question**: What core architecture should unify the data source, documentation, and research playground?
- **Options Considered**:
  - `(Recommended) Hybrid Data-First Repo: Zod-typed JSON/YAML datasets + structured Markdown docs, powering both an Astro/Starlight + React playground and CLI/agent queries` **[CHOSEN]**
  - `Knowledge Vault Only: Pure Markdown + JSON/YAML files (Obsidian/Git-native) with validation/ingestion scripts, no web app for now`
  - `Analytics-First App: DuckDB/SQLite warehouse + interactive web dashboard/notebooks, with minimal Markdown docs`
  - `Docs-First Site: Astro Starlight documentation site with curated Markdown pages and embedded static charts, adding live datasets later`
- **Chosen Option**: (Recommended) Hybrid Data-First Repo: Zod-typed JSON/YAML datasets + structured Markdown docs, powering both an Astro/Starlight + React playground and CLI/agent queries
- **Reversibility**: `moderate`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: historical timeframe and AI modalities should be first-class entities
- **Question**: What historical timeframe and AI modalities should be first-class entities in the catalog?
- **Options Considered**:
  - `(Recommended) 2017–Present Foundation Era: Pre-2020 Transformer milestones (2017–2019) as foundational lineage + comprehensive frontier/open-weight LLMs (text, reasoning, code, native multimodal/omni) from 2020 onward` **[CHOSEN]**
  - `Strict LLM-Only (2020–Present): Focus exclusively on post-GPT-3 text/reasoning/coding LLMs, treating 2017–2019 only as brief background essays`
  - `Full AI Spectrum (2017–Present): LLMs + dedicated diffusion/image/video/audio generators + robotics/embodied AI/world models as equal first-class catalogs`
  - `Deep Historical AI (2012–Present): Include AlexNet/ResNet/AlphaGo/RL milestones alongside Transformers, LLMs, and multimodal foundation models`
- **Chosen Option**: (Recommended) 2017–Present Foundation Era: Pre-2020 Transformer milestones (2017–2019) as foundational lineage + comprehensive frontier/open-weight LLMs (text, reasoning, code, native multimodal/omni) from 2020 onward
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: How granular should the model catalog be to balance
- **Question**: How granular should the model catalog be to balance macro trend completeness against signal-to-noise?
- **Options Considered**:
  - `(Recommended) Two-Tier Catalog: Automated broad registry (all notable closed & open-weight releases from Epoch/AA/OpenRouter/HF, ~500+ models) for macro trend math, plus deep curated Model Dossiers & Release Cards for Tier-1 milestone models (~100–150)` **[CHOSEN]**
  - `Curated Frontier Only: Hand-curated catalog of ~100–200 flagship closed & open-weight milestone models, excluding minor checkpoints and derivative fine-tunes`
  - `Exhaustive Automated Mirror: Pull all models from Epoch AI, Artificial Analysis, Hugging Face leaderboards, and OpenRouter into one unified registry without separate editorial tiers`
  - `Family-Level Only: Track model families/generations (e.g., GPT-4, Claude 3.5, DeepSeek-R1, Qwen-3) as single combined records rather than individual dated snapshots/checkpoints`
- **Chosen Option**: (Recommended) Two-Tier Catalog: Automated broad registry (all notable closed & open-weight releases from Epoch/AA/OpenRouter/HF, ~500+ models) for macro trend math, plus deep curated Model Dossiers & Release Cards for Tier-1 milestone models (~100–150)
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: external primary sources (lab blog posts, model cards, arXiv
- **Question**: How should external primary sources (lab blog posts, model cards, arXiv papers, system cards) be archived and preserved against link rot and silent edits?
- **Options Considered**:
  - `(Recommended) Canonical Markdown Snapshots + Provenance in Git: Store cleaned Markdown extracts of model cards, lab blogs, and paper digests with published_at/captured_at dates, content hashes, and archive URLs (keep raw PDFs/HTML out of Git in a local/optional cache)` **[CHOSEN]**
  - `Full Offline Archive (Git LFS): Store full raw PDFs, HTML pages, and model card blobs in Git LFS alongside Markdown extracts for 100% offline durability`
  - `Metadata & Summaries Only: Store structured citations, archive URLs, and concise synthesis notes without keeping local full-text copies of external articles or model cards`
  - `Local-Only SQLite/Blob Store: Keep raw HTML/PDF/Markdown snapshots in a local gitignored DuckDB/SQLite cache and commit only normalized structured JSON/YAML and research essays`
- **Chosen Option**: (Recommended) Canonical Markdown Snapshots + Provenance in Git: Store cleaned Markdown extracts of model cards, lab blogs, and paper digests with published_at/captured_at dates, content hashes, and archive URLs (keep raw PDFs/HTML out of Git in a local/optional cache)
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q5: data ingestion and historical/ongoing updates work
- **Question**: How should data ingestion and historical/ongoing updates work?
- **Options Considered**:
  - `(Recommended) Hybrid Pipeline (Deterministic Adapters + AI-Assisted Extraction): Automated Bun/TS sync adapters for structured APIs/CSVs (Epoch AI, OpenRouter, HF, LMArena, arXiv, RSS) + AI-assisted structured extraction for unstructured blogs/model cards/PDFs, writing staged diffs for review before merging into canonical data` **[CHOSEN]**
  - `Fully Automated Scheduled Sync: GitHub Actions / cron jobs auto-fetch APIs, web-search new releases, extract specs with an LLM, and auto-commit directly into canonical datasets without manual gating`
  - `Manual & Agent-On-Demand Research: No background scrapers; run targeted CLI/agent research workflows whenever you want to ingest a new release or update a benchmark table`
  - `External APIs Only (No LLM Extraction): Only ingest deterministic, machine-readable feeds (CSVs, JSON APIs, arXiv API) and author all blog/model-card summaries manually`
- **Chosen Option**: (Recommended) Hybrid Pipeline (Deterministic Adapters + AI-Assisted Extraction): Automated Bun/TS sync adapters for structured APIs/CSVs (Epoch AI, OpenRouter, HF, LMArena, arXiv, RSS) + AI-assisted structured extraction for unstructured blogs/model cards/PDFs, writing staged diffs for review before merging into canonical data
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q6: benchmark scores handle harness differences, self-reported vs. independent evals,
- **Question**: How should benchmark scores handle harness differences, self-reported vs. independent evals, and benchmark saturation across 2017–2026+?
- **Options Considered**:
  - `(Recommended) Multi-Observation Fact Table + Longitudinal Composites: Store every benchmark score as an immutable observation (model_id, benchmark_id, version, harness, elicitation/effort, source_type: self_reported vs independent, date), paired with cross-era longitudinal indices (Epoch ECI, METR time horizon, AA Intelligence Index, $/token Pareto)` **[CHOSEN]**
  - `Canonical Single-Score Matrix: Maintain one curated "best independent" score per (model, benchmark) pair in a flat table, discarding self-reported or alternate-scaffold scores to keep comparisons simple`
  - `Raw Leaderboard Snapshots Only: Store periodic snapshots from external aggregators (Artificial Analysis, LMArena, Open LLM Leaderboard, Epoch) as-is without normalizing into a unified cross-benchmark schema`
  - `Self-Reported Release Card Numbers Only: Capture exactly what each lab published on launch day (point-in-time historical record) without mixing in later independent re-evaluations`
- **Chosen Option**: (Recommended) Multi-Observation Fact Table + Longitudinal Composites: Store every benchmark score as an immutable observation (model_id, benchmark_id, version, harness, elicitation/effort, source_type: self_reported vs independent, date), paired with cross-era longitudinal indices (Epoch ECI, METR time horizon, AA Intelligence Index, $/token Pareto)
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q7: storage format and query engine should back the canonical
- **Question**: What storage format and query engine should back the canonical datasets?
- **Options Considered**:
  - `(Recommended) Git-Tracked YAML/JSONL Source of Truth + Derived SQLite/DuckDB Index: Store human-diffable, Zod-validated YAML/JSONL in data/ and compile on demand into a local SQLite/DuckDB analytics DB + static JSON bundles for the playground & CLI/agents` **[CHOSEN]**
  - `Pure JSON/JSONL Only (No SQL Engine): Keep everything in JSON/JSONL files queried in-memory via TypeScript/Bun scripts and bundled directly into Astro`
  - `DuckDB + Parquet Native: Store tabular observations (evals, pricing, training runs) as Parquet files for DuckDB CLI + DuckDB-WASM browser queries, with YAML only for small registries`
  - `SQLite Source of Truth: Use a single SQLite database with SQL migrations as the primary data store and export Markdown/JSON views from it`
- **Chosen Option**: (Recommended) Git-Tracked YAML/JSONL Source of Truth + Derived SQLite/DuckDB Index: Store human-diffable, Zod-validated YAML/JSONL in data/ and compile on demand into a local SQLite/DuckDB analytics DB + static JSON bundles for the playground & CLI/agents
- **Reversibility**: `moderate`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q8: playground views and tooling capabilities should be part of
- **Question**: Which playground views and tooling capabilities should be part of the core specification?
- **Options Considered**:
  - `(Recommended) Progress & Scaling Explorer: Interactive charts for capability-over-time, training compute / scaling laws, METR task-horizon curves, and benchmark saturation waves` **[CHOSEN]**
  - `(Recommended) Model Lineage & Side-by-Side Diff: Interactive family tree (Transformer → GPT/Claude/Gemini/Llama/DeepSeek/Qwen) + diff view of specs, architecture, release cards, and evals`
  - `(Recommended) Economics & Pareto Frontier: Cost-per-intelligence over time ($/M tokens at fixed capability), throughput vs intelligence, active params vs quality, open-weight vs frontier lag in months`
  - `(Recommended) Primary Source & Timeline Reader: Unified searchable timeline of papers, lab blogs, system cards, and release announcements linked directly to model & eval entities`
  - `Live Model Testing / Prompt Arena: Run live API calls against OpenRouter/local models to reproduce custom evals directly from the playground`
  - `Agent / MCP Query Server: Built-in CLI + MCP server exposing structured SQL/search queries over the consolidated dataset so AI coding/research agents can query it directly`
- **Chosen Option**: (Recommended) Progress & Scaling Explorer: Interactive charts for capability-over-time, training compute / scaling laws, METR task-horizon curves, and benchmark saturation waves, (Recommended) Model Lineage & Side-by-Side Diff: Interactive family tree (Transformer → GPT/Claude/Gemini/Llama/DeepSeek/Qwen) + diff view of specs, architecture, release cards, and evals, (Recommended) Economics & Pareto Frontier: Cost-per-intelligence over time ($/M tokens at fixed capability), throughput vs intell...
- **Reversibility**: `moderate`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q9: Will this repository be public open-source, private personal research,
- **Question**: Will this repository be public open-source, private personal research, or a dual-mode setup?
- **Options Considered**:
  - `(Recommended) Public-Ready Open Research Repo: Design from day 1 for open-source publication (strict license/attribution hygiene, CC-BY/MIT attribution for Epoch/AA/HF, structured digests + archive links for proprietary blogs, full snapshots only for open-licensed model cards/papers) + static web deploy` **[CHOSEN]**
  - `Private Personal Research Workspace: Local-first private repo with no public publishing constraints (can archive full cleaned Markdown snapshots of all lab blogs, system cards, and articles directly)`
  - `Dual Mode (Public Canonical Data + Private Research Vault): Public repo for structured datasets, schemas, and docs, plus a gitignored local vault for private annotations, raw PDFs, and full third-party blog mirrors`
- **Chosen Option**: (Recommended) Public-Ready Open Research Repo: Design from day 1 for open-source publication (strict license/attribution hygiene, CC-BY/MIT attribution for Epoch/AA/HF, structured digests + archive links for proprietary blogs, full snapshots only for open-licensed model cards/papers) + static web deploy
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q10: access policy should govern data providers and web-search/extraction adapters
- **Question**: What access policy should govern data providers and web-search/extraction adapters?
- **Options Considered**:
  - `(Recommended) Open/Free-First + Optional API-Key Adapters: Core pipeline runs 100% on free/open sources (Epoch AI CC-BY data, Hugging Face Hub, OpenRouter public API, arXiv, Semantic Scholar, LMArena/SWE-bench/LiveBench/METR/ARC-AGI public repos, lab RSS/Atom feeds), with optional pluggable adapters for API-keyed providers (Artificial Analysis API, web-search APIs, LLM extraction via Gemini/OpenRouter)` **[CHOSEN]**
  - `Free & Zero-Auth Only: Strictly rely on public unauthenticated endpoints, Git repos, CSV/Parquet exports, and RSS feeds—no API keys or LLM extraction APIs in the pipeline`
  - `API-Enriched First: Assume API keys from day 1 (Artificial Analysis API, OpenRouter, Exa/Tavily/Firecrawl search & scraping, and an LLM extraction model) as required parts of the core pipeline`
- **Chosen Option**: (Recommended) Open/Free-First + Optional API-Key Adapters: Core pipeline runs 100% on free/open sources (Epoch AI CC-BY data, Hugging Face Hub, OpenRouter public API, arXiv, Semantic Scholar, LMArena/SWE-bench/LiveBench/METR/ARC-AGI public repos, lab RSS/Atom feeds), with optional pluggable adapters for API-keyed providers (Artificial Analysis API, web-search APIs, LLM extraction via Gemini/OpenRouter)
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q11: approve the plan, what should we create in this
- **Question**: Once you approve the plan, what should we create in this first execution pass?
- **Options Considered**:
  - `(Recommended) SPEC.md + Clean Repo Init: Write the comprehensive SPEC.md plus README.md, ATTRIBUTION.md, .gitignore, and git init—locking the specification cleanly before scaffolding code in Phase 1` **[CHOSEN]**
  - `SPEC.md Only: Write only SPEC.md now and review it thoroughly before creating any other files or initializing Git`
  - `SPEC.md + Phase-1 Data & Schema Scaffold: Write SPEC.md and immediately scaffold the Bun/TypeScript project, Zod schemas, folder structure, seed benchmark/provider registries, and validation CLI`
- **Chosen Option**: (Recommended) SPEC.md + Clean Repo Init: Write the comprehensive SPEC.md plus README.md, ATTRIBUTION.md, .gitignore, and git init—locking the specification cleanly before scaffolding code in Phase 1
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md`, `ATTRIBUTION.md`, `README.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q12: we structure and validate evidence for training data sources—especially
- **Question**: How should we structure and validate evidence for training data sources—especially disputed, shadow-library (Anna's Archive, Sci-Hub, Z-Library), and proprietary platform sources—in our public-ready repo?
- **Options Considered**:
  - `(Recommended) Dual-Layer + Strict 5-Tier Evidence Ledger (E1–E5): Separate (A) Global Data Supply Universe (document/token stock of every repository including shadow libraries & platform silos via public metadata/stats only—never hosting copyrighted content) from (B) Lab/Model Usage Evidence strictly graded E1 (exact disclosure) → E2 (qualitative admission/deal) → E3 (court/regulatory record) → E4 (peer-reviewed forensics) → E5 (modeled estimate), with mandatory primary citations` **[CHOSEN]**
  - `Disclosed & Court-Verified Only (E1–E3): Only record lab-to-source links backed by official disclosures, licensing deals, or public court/regulatory filings—no forensic inference or modeled estimates`
  - `Supply-Side Universe Focus Only: Quantify global token availability per repository and scientific field across open, licensed, and shadow-library catalogs without attributing specific unconfirmed sources to closed labs`
  - `Full Investigative Tracker (Loose Attribution): Track all rumored, leaked, and reported lab data sources in a single unified table without separating supply-side stock from verified usage evidence`
- **Chosen Option**: (Recommended) Dual-Layer + Strict 5-Tier Evidence Ledger (E1–E5): Separate (A) Global Data Supply Universe (document/token stock of every repository including shadow libraries & platform silos via public metadata/stats only—never hosting copyrighted content) from (B) Lab/Model Usage Evidence strictly graded E1 (exact disclosure) → E2 (qualitative admission/deal) → E3 (court/regulatory record) → E4 (peer-reviewed forensics) → E5 (modeled estimate), with mandatory primary citations
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q13: massive academic directories like CORE's 13,000+ data providers and
- **Question**: How should massive academic directories like CORE's 13,000+ data providers and Scolary's tool catalog be ingested and stored in the repo?
- **Options Considered**:
  - `(Recommended) Two-Tier Source Registry: Curated Tier-1 Macro Sources (~100–150 major repositories, aggregators, code forges, web crawls, open corpora, shadow-library collections, platform silos) in YAML, plus automated Tier-2 Sub-Provider Directory Snapshots in JSONL (e.g., CORE API v3 data-providers list, Scolary scholarly tools, OpenAlex field/source aggregates) compiled into SQLite for search & rollup stats` **[CHOSEN]**
  - `Curated Macro Aggregators Only: Track CORE, OpenAlex, Scolary, GitHub, Anna's Archive, etc. as single top-level records without ingesting their underlying sub-provider directories (e.g., CORE's 13k+ institutional repositories)`
  - `Full Normalized Relational Registry in YAML: Give every individual CORE data provider, Scolary tool, and major university repository its own dedicated YAML/Markdown entry in Git`
  - `External Cache Only for Sub-Providers: Keep CORE data-providers and Scolary directory snapshots solely in gitignored .cache/ or derived SQLite, committing only rollup summary stats in Git`
- **Chosen Option**: (Recommended) Two-Tier Source Registry: Curated Tier-1 Macro Sources (~100–150 major repositories, aggregators, code forges, web crawls, open corpora, shadow-library collections, platform silos) in YAML, plus automated Tier-2 Sub-Provider Directory Snapshots in JSONL (e.g., CORE API v3 data-providers list, Scolary scholarly tools, OpenAlex field/source aggregates) compiled into SQLite for search & rollup stats
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q14: scientific field taxonomy and analytical framework should connect training
- **Question**: What scientific field taxonomy and analytical framework should connect training data volumes to model capabilities?
- **Options Considered**:
  - `(Recommended) Standardized Academic + Applied Technical Taxonomy (OpenAlex/OECD + Code/Cybersecurity) × 4 Capability Drivers: Map sources, open corpora, and evals to ~25–30 fields and analyze each by (1) Token Stock (low/mid/high, open vs. paywalled/shadow, deduped), (2) Structural Formalization, (3) RLVR / Verifiability Ceiling (why Code/Math/Cybersecurity surge fastest), and (4) Linked Benchmark Scores` **[CHOSEN]**
  - `Top-10 STEM Domains Only: Focus strictly on Code, Math, Cybersecurity, Physics, Biology, Chemistry, Medicine, CS, Engineering, and Economics—skipping humanities, law, and social sciences`
  - `Pure Token Volume vs. Benchmarks Only: Estimate per-field pretraining token counts (low/mid/high) and compare directly to benchmark scores without modeling RLVR verifiability or synthetic amplification`
  - `Standard OpenAlex/OECD Academic Fields Only: Strictly mirror OpenAlex's 26 academic fields without splitting Software Engineering/Code and Cybersecurity out as separate top-level fields`
- **Chosen Option**: (Recommended) Standardized Academic + Applied Technical Taxonomy (OpenAlex/OECD + Code/Cybersecurity) × 4 Capability Drivers: Map sources, open corpora, and evals to ~25–30 fields and analyze each by (1) Token Stock (low/mid/high, open vs. paywalled/shadow, deduped), (2) Structural Formalization, (3) RLVR / Verifiability Ceiling (why Code/Math/Cybersecurity surge fastest), and (4) Linked Benchmark Scores
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q15: the Training Data & Scientific Field Intelligence pillar be
- **Question**: How should the Training Data & Scientific Field Intelligence pillar be integrated into the repository layout and interactive playground?
- **Options Considered**:
  - `(Recommended) First-Class Pillar + 5th Core Playground Lens: Add dedicated data/corpora/ (sources, open corpus mixes, sub-provider directories, E1–E5 usage evidence, per-field token stock) + content/corpora/ (deep-dive source & field dossiers) + a 5th Playground Lens ("Training Data & Scientific Domain Atlas") alongside the 4 existing lenses` **[CHOSEN]**
  - `Sub-Module Under Progress & Scaling: Store training data stats inside existing data/observations/ and embed domain token charts inside the Progress & Scaling Explorer without creating a separate corpora module or 5th playground lens`
  - `Separate Parallel Docs Track Only: Keep training data source research as Markdown reports + CSV tables inside content/corpora/ without integrating it into the Zod schema, SQLite DB, or interactive playground`
- **Chosen Option**: (Recommended) First-Class Pillar + 5th Core Playground Lens: Add dedicated data/corpora/ (sources, open corpus mixes, sub-provider directories, E1–E5 usage evidence, per-field token stock) + content/corpora/ (deep-dive source & field dossiers) + a 5th Playground Lens ("Training Data & Scientific Domain Atlas") alongside the 4 existing lenses
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md (v1.0.1)`, `README.md`, `ATTRIBUTION.md`, `.gitignore`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q16: scientific publication format should our research methodology and repository
- **Question**: What scientific publication format should our research methodology and repository architecture target?
- **Options Considered**:
  - `(Recommended) Living Observatory + Modular 3-Paper Monograph Program: Design the unified dataset and statistical layer to power (1) the interactive web observatory + Zenodo FAIR dataset, AND (2) three tightly scoped peer-reviewed papers (Paper I: Epochs, 4-Factor Growth & Compute-Normalized Progress; Paper II: Global Training Data Universe, Scientific Field Token Budgets & Wave 3 Telemetry; Paper III: Structural Blockers, Goodharting & Falsifiable 2030 RSI Feasibility)` **[CHOSEN]**
  - `Single Flagship Synthesis Paper (Nature/Science Review Style): Aim for one comprehensive, high-impact consolidated meta-analysis paper covering all pillars together, backed by the repo as its Supplementary Data & Code artifact`
  - `Journal-Grade Open Technical Report / Living Monograph Only: Publish as a citable arXiv/Zenodo living technical report (updated annually with versioned DOIs) rather than targeting traditional peer-reviewed journal formatting`
  - `Keep Focus on Personal Research Hub First: Add the statistical rigor (IRT, changepoints, bias indices, bidirectional falsification) to SPEC.md, but defer formal manuscript/PRISMA/Zenodo packaging to a later phase`
- **Chosen Option**: (Recommended) Living Observatory + Modular 3-Paper Monograph Program: Design the unified dataset and statistical layer to power (1) the interactive web observatory + Zenodo FAIR dataset, AND (2) three tightly scoped peer-reviewed papers (Paper I: Epochs, 4-Factor Growth & Compute-Normalized Progress; Paper II: Global Training Data Universe, Scientific Field Token Budgets & Wave 3 Telemetry; Paper III: Structural Blockers, Goodharting & Falsifiable 2030 RSI Feasibility)
- **Reversibility**: `moderate`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q17: computational stack should power the reproducible statistical analysis and
- **Question**: What computational stack should power the reproducible statistical analysis and journal-figure generation layer?
- **Options Considered**:
  - `(Recommended) Dual-Runtime Scientific Stack (Bun/TS Data & Observatory + Python/Quarto Statistical Analysis): Keep ingestion, Zod schemas, SQLite build, CLI, and Astro Starlight playground in Bun/TypeScript, and add an isolated analysis/ + manuscript/ layer in Python (uv, DuckDB/Polars, PyMC/ArviZ for Bayesian IRT, scipy/statsmodels, Quarto/LaTeX) reading exported SQLite/Parquet views for journal figures & compatibility with Epoch ECI / METR scripts`
  - `Pure TypeScript/Bun Everywhere: Keep all statistical modeling, IRT estimation, plotting, and exports inside Bun/TypeScript with no Python dependency (simpler toolchain, but requires porting Bayesian IRT / PyMC / Quarto pipelines)`
  - `R + Quarto Statistical Layer: Use Bun/TypeScript for data/observatory and R (tidyverse, brms/Stan, ggplot2, Quarto) for Bayesian meta-analysis and journal figures`
  - `Spec the Statistical Methodology Only (Defer Analysis Runtime Choice): Document all mathematical models, PRISMA protocol, FAIR/Zenodo packaging, and 3-paper architecture in SPEC.md without locking the analysis/ runtime until Phase 4`
  - Custom user selection: `Your recommeneded option + note about RSI 2030 - let's think more broaded about this research field, we should not only cover exact RSI 2030 claim, we should try revalidate and predict more broader AI future and think about it in more broaded picture way (maybe it will be not RSI, something else, maybe we should think about more wide period of time, it should be more unversal research about AI future and predictions overall` **[CHOSEN]**
- **Chosen Option**: Your recommeneded option + note about RSI 2030 - let's think more broaded about this research field, we should not only cover exact RSI 2030 claim, we should try revalidate and predict more broader AI future and think about it in more broaded picture way (maybe it will be not RSI, something else, maybe we should think about more wide period of time, it should be more unversal research about AI future and predictions overall
- **Reversibility**: `easy`
- **Affected Files**: `SPEC.md`
- **Rationale**: User directed a custom/non-recommended choice during the original interactive `/grill-me` interview for `P0.01`, logged faithfully here from primary session transcript.

## Q18: we integrate these 5 civilizational, geopolitical, sociological, and multi-century
- **Question**: How should we integrate these 5 civilizational, geopolitical, sociological, and multi-century historical dimensions into SPEC.md without falling into the "Theory-of-Everything" execution trap?
- **Options Considered**:
  - `(Recommended) Concentric 5-Paper Architecture (Core First, Civilizational Horizon Layered): Add all 5 dimensions (Long-Durée Debt/Demographic Cycles, Geopolitics/Warfare/Defense Floor, Sociology/Apprenticeship Cliff/Epistemic Decay, Metascience TFP, Planetary Limits) into SPEC.md as a dedicated Module/Paper V + data/history/ & data/geopolitics/ backed strictly by quantitative open databases (JST Macrohistory, Maddison, SIPRI, UN Demographics, OECD Fiscal, Penn World Table), scheduled cleanly in later phases so Phase 1–3 stay fast and executable` **[CHOSEN]**
  - `Integrate Directly Into Papers III & IV (Keep 4-Paper Scope): Fold Geopolitics/Defense, Sovereign Debt/Demographics, Metascience TFP, and Sociology directly into Paper III (Macro/Infra/History) and Paper IV (Trajectories) without creating a 5th paper or separate data modules`
  - `Keep Civilizational & Warfare Scope as Conceptual Framing Only: Include these 5 dimensions in SPEC.md's Vision, Regime Hypotheses, and Threats-to-Validity discussion, but limit structured datasets to Models, Evals, Training Corpora, Data Centers, and Hyperscaler Financials`
- **Chosen Option**: (Recommended) Concentric 5-Paper Architecture (Core First, Civilizational Horizon Layered): Add all 5 dimensions (Long-Durée Debt/Demographic Cycles, Geopolitics/Warfare/Defense Floor, Sociology/Apprenticeship Cliff/Epistemic Decay, Metascience TFP, Planetary Limits) into SPEC.md as a dedicated Module/Paper V + data/history/ & data/geopolitics/ backed strictly by quantitative open databases (JST Macrohistory, Maddison, SIPRI, UN Demographics, OECD Fiscal, Penn World Table), scheduled cleanly ...
- **Reversibility**: `moderate`
- **Affected Files**: `SPEC.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P0.01` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | core architecture should unify the data source, documentation, and | (Recommended) Hybrid Data-First Repo: Zod-typed JSON/YAML datasets + structured Markdown docs... | `moderate` | No |
| Q2 | historical timeframe and AI modalities should be first-class entities | (Recommended) 2017–Present Foundation Era: Pre-2020 Transformer milestones (2017–2019) as fou... | `easy` | No |
| Q3 | How granular should the model catalog be to balance | (Recommended) Two-Tier Catalog: Automated broad registry (all notable closed & open-weight re... | `easy` | No |
| Q4 | external primary sources (lab blog posts, model cards, arXiv | (Recommended) Canonical Markdown Snapshots + Provenance in Git: Store cleaned Markdown extrac... | `easy` | No |
| Q5 | data ingestion and historical/ongoing updates work | (Recommended) Hybrid Pipeline (Deterministic Adapters + AI-Assisted Extraction): Automated Bu... | `easy` | No |
| Q6 | benchmark scores handle harness differences, self-reported vs. independent evals, | (Recommended) Multi-Observation Fact Table + Longitudinal Composites: Store every benchmark s... | `easy` | No |
| Q7 | storage format and query engine should back the canonical | (Recommended) Git-Tracked YAML/JSONL Source of Truth + Derived SQLite/DuckDB Index: Store hum... | `moderate` | No |
| Q8 | playground views and tooling capabilities should be part of | (Recommended) Progress & Scaling Explorer: Interactive charts for capability-over-time, train... | `moderate` | No |
| Q9 | Will this repository be public open-source, private personal research, | (Recommended) Public-Ready Open Research Repo: Design from day 1 for open-source publication ... | `easy` | No |
| Q10 | access policy should govern data providers and web-search/extraction adapters | (Recommended) Open/Free-First + Optional API-Key Adapters: Core pipeline runs 100% on free/op... | `easy` | No |
| Q11 | approve the plan, what should we create in this | (Recommended) SPEC.md + Clean Repo Init: Write the comprehensive SPEC.md plus README.md, ATTR... | `easy` | No |
| Q12 | we structure and validate evidence for training data sources—especially | (Recommended) Dual-Layer + Strict 5-Tier Evidence Ledger (E1–E5): Separate (A) Global Data Su... | `easy` | No |
| Q13 | massive academic directories like CORE's 13,000+ data providers and | (Recommended) Two-Tier Source Registry: Curated Tier-1 Macro Sources (~100–150 major reposito... | `easy` | No |
| Q14 | scientific field taxonomy and analytical framework should connect training | (Recommended) Standardized Academic + Applied Technical Taxonomy (OpenAlex/OECD + Code/Cybers... | `easy` | No |
| Q15 | the Training Data & Scientific Field Intelligence pillar be | (Recommended) First-Class Pillar + 5th Core Playground Lens: Add dedicated data/corpora/ (sou... | `easy` | No |
| Q16 | scientific publication format should our research methodology and repository | (Recommended) Living Observatory + Modular 3-Paper Monograph Program: Design the unified data... | `moderate` | No |
| Q17 | computational stack should power the reproducible statistical analysis and | Your recommeneded option + note about RSI 2030 - let's think more broaded about this research... | `easy` | Yes |
| Q18 | we integrate these 5 civilizational, geopolitical, sociological, and multi-century | (Recommended) Concentric 5-Paper Architecture (Core First, Civilizational Horizon Layered): A... | `moderate` | No |
