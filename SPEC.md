# `ai-research` — Master Technical and Scientific Specification

> **Version**: `1.10.0-spec` (13-Paper / 15-Lens / 67-Table / 161-Step Program incl. Ring 3C Paper VIII, Ring 3D Paper IX, Ring 2C Paper X Software History & Ownership, Ring 2D Paper XI AI SaaS Apocalypse & Post-AI Architecture, Paper XII Cross-Domain Epilogue & Ring M Paper XIII Methodological Appendix & Meta-Science of Autonomous Human–AI Research; Phases 2–12 Complete: `87,324` Canonical Rows Across `67` Populated / `67` Registered Tables, `33,545` FTS5 Rows, `4,177/4,177` Local Source `.md` [`282` Open-Cards + `3,895` Digests, `1,468` OpenAlex-Cited], **Ring 1A** `1,199` Deduplicated Models `0 / 17,985` `unfilled_gap` & `9,162` Evals, **Ring 1B** 5-Domain `0 / 1,312` `unfilled_gap`, **Phase 4** 11-Domain `0 / 7,856` `unfilled_gap`, **Phase 5 (Ring 2B)** 10-Domain `0 / 2,846` `unfilled_gap`, **Phase 6 (Ring 3B)** 7-Domain `0 / 3,940` `unfilled_gap`, **Phase 7 (Ring 3A)** 10-Domain `0 / 1,886` `unfilled_gap`, **Phase 8 (Ring 3C)** 7-Domain `0 / 2,118` `unfilled_gap`, **Phase 9 (Ring 3D)** 7-Domain `0 / 2,499` `unfilled_gap`, **Phase 10 (Ring 2C)** 7-Domain `0 / 6,488` `unfilled_gap`, **Phase 11 (Ring 2D)** 8-Domain `0 / 8,648` `unfilled_gap` [`1,446` Entities, `594` Sources (`0` Open-Cards + `594` Digests, `214/214` OpenAlex w/ Count+Velocity = `859,595` Cites, `590` Disk-Verified SHAs + `4` Honest WAF-403/JS `null` SHAs), `679` `saas_market_panel` (`159` `undisclosed_proprietary` NDR), `9` `post_ai_archetypes`, `200` `sup-p1103-*` `software_supply_series` (`75` Series), `31` `software_and_saas_evolution` Forecasts, `17` Phase 11 Vendor/Steward Orgs, `16` Milestones, `9` `P11.*` Findings + `2` `empirically_observed` Mechanisms + `3` Non-Ring-2 Blockers, `11` Ring 2D `content/software/` Files], `90/90` Zero-Auth Zero-Diff Adapters + `1` Optional `.env` Adapter = `91` Adapters, `15/15` Live Observatory Lenses, `87` SQL / `88` JSON Views, `67` Parquet, Croissant `0.12.0-phase12` & Pass `3e` / `4a–4cn` Scientific-Integrity Suite)  
> **Status**: Executing Atomic Roadmap ([ROADMAP.md](./ROADMAP.md)) · Clean-Session Guide ([AGENTS.md](./AGENTS.md))  
> **Scope**: Empirical AI Progression (2017–Present), Global Training-Data Universe, Physical & Macroeconomic Sustainability (1840–Present), Embodied AI & Repetitive-Workspace Labor Replacement (2015–2040+), Long-Durée Historical/Geopolitical Cycles, Documentary Psychobiography & Power Networks (*Figures Behind*), Modular Biological Neural Subsystems & Inverse-Moravec Cognitive Prosthetics (*Paper VIII*), Neuromodulatory Drives & Performative Niche-Construction Power Equilibria (*Paper IX*), History of Software & Digital Ownership Erosion (*Paper X*, `1948–2026+`), AI-Era "SaaS Apocalypse" & `2026–2031` Post-AI Product Architecture (*Paper XI*), Multi-Decade Trajectory Forecasting (2025–2040+), Cross-Domain Coupled-System Synthesis (*Paper XII*), and Meta-Science of Autonomous Human–AI Research (*Paper XIII*)  
> **Architecture**: Hybrid Data-First Repository (`Bun/TypeScript` + `Zod v4` + `bun:sqlite`/Parquet + Custom `Astro 5 / React 19 / Tailwind v4 / daisyUI v5 / Apache ECharts` Obsidian Telemetry HUD 15-Lens Observatory + `Python/uv/PyMC/Quarto` 13-Paper Statistical Suite)

---

## Table of Contents

1. [Vision, Purpose, and Core Falsifiable Theses](#1-vision-purpose-and-core-falsifiable-theses)
2. [Scope, Historical Horizons, and Inclusion Policy](#2-scope-historical-horizons-and-inclusion-policy)
3. [System Architecture and Target Repository File Structure](#3-system-architecture-and-target-repository-file-structure)
4. [Canonical Data Model and Entity Schema Dictionary](#4-canonical-data-model-and-entity-schema-dictionary)
5. [Master Catalog of Evaluations and Ecological Ground Truth](#5-master-catalog-of-evaluations-and-ecological-ground-truth)
6. [Master Catalog of Quantitative Metrics, Growth Accounting, and Statistical Models](#6-master-catalog-of-quantitative-metrics-growth-accounting-and-statistical-models)
7. [Training Data Universe, Three Data Waves, and Scientific Field Analysis](#7-training-data-universe-three-data-waves-and-scientific-field-analysis)
8. [Physical Infrastructure, Capital Markets, Tech-Bubble Cliometrics, and Macroeconomic Feedback Loops](#8-physical-infrastructure-capital-markets-tech-bubble-cliometrics-and-macroeconomic-feedback-loops)
9. [Long-Durée Historical Cycles, Geopolitics, Warfare, Sociology, and Metascience](#9-long-durée-historical-cycles-geopolitics-warfare-sociology-and-metascience)
10. [Structural Bottlenecks, Universal AI Future Trajectories (2025–2040+), and Claim Reality-Check](#10-structural-bottlenecks-universal-ai-future-trajectories-20252040-and-claim-reality-check)
11. [Master Data-Source and Provider Dictionary](#11-master-data-source-and-provider-dictionary)
12. [Research Methodology, PRISMA-AI Pipeline, and Web-Search Playbook](#12-research-methodology-prisma-ai-pipeline-and-web-search-playbook)
13. [Statistical Reproducibility, FAIR Compliance, and Concentric 13-Paper Publication Program](#13-statistical-reproducibility-fair-compliance-and-concentric-13-paper-publication-program)
14. [Licensing, Provenance, Epistemic Neutrality, Goldwater Rule, and Anti-Contamination Policy](#14-licensing-provenance-epistemic-neutrality-goldwater-rule-and-anti-contamination-policy)
15. [Interactive Observatory (15 Core Lenses) and CLI Specification](#15-interactive-observatory-15-core-lenses-and-cli-specification)
16. [Phased Roadmap and First Concrete Steps (Phase 0 to Phase 13)](#16-phased-roadmap-and-first-concrete-steps-phase-0-to-phase-13)

---

## 1. Vision, Purpose, and Core Falsifiable Theses

### 1.1 Mission

`ai-research` is an open, deterministic, verifiable scientific research platform that consolidates fragmented evidence about artificial intelligence into **one unified single source of truth**, powering:

1. A **machine-validated, FAIR-compliant open dataset** tracking models, architectures, evaluations, training corpora, compute infrastructure, corporate CapEx/debt, macro-historical cycles, and pre-registered forecasts.
2. A **Living 15-Lens Interactive Observatory** for exploring capability trajectories, model lineages, cost-normalized Pareto frontiers, training-data universes, physical/financial sustainability, robotics & repetitive-workspace replacement, power/schism networks, lab-claim audits, modular-brain evolutionary bandwidth, neurochemical power-ESS dynamics, 75-year software history & digital ownership erosion, AI-era SaaS Apocalypse & `2026–2031` product archetypes, cross-domain feedback loops & master scientific takeaways, and the meta-science of autonomous human–AI research execution.
3. A **Concentric 13-Paper Peer-Reviewed Monograph Program** (targeting *Nature*, *Science*, *Nature Machine Intelligence*, *Nature Human Behaviour*, *PNAS*, *JMLR*, and top interdisciplinary/economic venues), backed by reproducible statistical code (`analysis/`) and versioned Zenodo DOIs.

### 1.2 Fifteen Fundamental Research Questions

Every schema, adapter, benchmark, and statistical model in this repository exists to answer fifteen falsifiable empirical questions:

1. **Epoch Validation and 4-Factor Growth Accounting (2017–Present)**: What *actually* drove each discontinuity from the 2017 Transformer and 2020 GPT-3 scaling era through RLHF, multimodal/long-context systems, RLVR/test-time compute, and real-time computer-use agents — rigorously decomposed into **Physical Compute × Algorithmic Efficiency × Effective Data/Telemetry × Test-Time Compute** (benchmarked against the human biological baseline)?
2. **Training Data Structure, Complexity, and Segregation**: What global digital repositories exist (open scholarly aggregators like OpenAlex, CORE + its 16,260 data providers, arXiv, PubMed/PMC, Scolary tools; code forges like GitHub/GitLab/Software Heritage; web crawls; open reference corpora; bibliographic catalogs and shadow libraries; legal/patent/financial archives; commercial licensing deals; and first-party platform silos) and what verified evidence (**E1–E5**) links frontier models to them?
3. **Scientific Field Token Budgets and Capability Stratification**: How many digital tokens exist and are effectively trained on per scientific field (~25–30 standardized domains), and how does **Digital Token Stock × Structural Formalization × RLVR Verifiability** explain why **Code, Mathematics, Cybersecurity, Physics, and Biology** lead today while wet-lab, clinical, tacit, and physical domains lag?
4. **Data-Source Exhaustion and Wave 3 Computer-Use Telemetry**: Having largely consumed open static internet text, code, images, audio, and video (**Wave 1–2 Exhaustion**), why are OpenAI (**Skydive** live desktop video/audio/cursor agent), Anthropic (**Claude Computer Use**), Google, and Meta shipping OS-level desktop apps? To capture **Wave 3: Human Procedural and Behavioral Telemetry** — and what friction gates this flywheel (enterprise GDPR/HIPAA/MDM privacy blocks, compounding multi-step reliability decay `p^n`, and Moravec's Paradox 2.0 physical/wet-lab latency)?
5. **Physical Infrastructure, Capital Debt, Tech-Bubble Cliometrics, and the Labor-Demand Paradox**: Can the electrical grid, land/zoning regimes, semiconductor supply chains, corporate balance sheets (CapEx, debt, off-balance-sheet SPVs, 3–6 year GPU depreciation overhang, circular vendor financing), and macroeconomic consumer demand actually sustain trillion-dollar AI scaling — or do historical GPT bubble patterns (1840s Railroads, 1890s Electrification, 1995–2002 Telecom Dark Fiber) point toward a capital/digestion reset vs. self-sustaining value return?
6. **Long-Durée Historical Cycles, Geopolitics, Warfare, Demographics, and Metascience**: How do 50–150+ year secular forces — Kondratiev/Perez long waves, post-WWII record sovereign debt/GDP, demographic inversion colliding with labor-tax fiscal bases, Great-Power defense budgets acting as a **Sovereign Defense Floor** vs. Taiwan/EUV/critical-mineral kinetic shocks, the **Junior-to-Senior Apprenticeship Cliff**, epistemic ecosystem decay, and declining human R&D productivity — reshape AI's trajectory?
7. **Measurement Validity, Ecological Reality, and Lab-Claim Calibration**: How wide is the empirical gap between frontier lab investor/marketing reports (Anthropic, OpenAI, Google DeepMind, Meta, xAI) and independent reality — measured via **Selective Reporting ("File-Drawer") Bias**, **`Δ_hype`** (self-reported vs. independent eval divergence), **Compute-Normalized Capability Curves**, contamination drops, and real-world human **Randomized Controlled Trials (RCTs)**?
8. **Universal Multi-Decade AI Trajectories (2025–2040+)**: Moving beyond any single narrow forecast (such as "RSI by 2030"), which of **five competing macro-regimes** — Fast RSI, Jagged Bounded Domain Superintelligence, Multi-Wave Post-Transformer S-Curves, Physical/Institutional Saturation, or CapEx Bubble Reset & Digestion — best fits incoming empirical data under **bidirectional falsification triggers** and **pre-registered Brier-scored forecasts**?
9. **Embodied AI, Robotics Scaling, and Repetitive-Workspace Labor Replacement (2015–2040+)**: How do ambitious humanoid production claims (e.g., Tesla Optimus targeting **20,000 robots/week ≈ 1.04M/yr**) measure against IFR industrial robotics ground truth (`603k` global annual installations in 2025), VLA/Wave 3B physical teleoperation bottlenecks, NdFeB magnet/actuator/tactile-hand SPOFs, regional robot-FTE wage breakevens (`US`, `China`, `EU/Germany`, `Japan/Korea`), and **dual-front (white-collar + repetitive physical workspace) unemployment dynamics** across 8 core manual sectors?
10. **The Figures Behind — Individual Agency, Documentary Psychobiography, and Power Networks**: How do the formative life trajectories, personal growth, ideological worldviews, founder voting-control structures, stated-vs-revealed-preference shifts, and interpersonal mentor/boardroom-schism networks of the ~45–60 key decision-makers across AI labs, robotics OEMs, hardware SPOFs, hyperscalers, private credit, and policy shape outcomes — and where does structural determinism (scaling laws, physics, credit cycles) override individual agency?
11. **Modular Biological Neural Subsystems, Evolutionary Recency, and Inverse-Moravec Cognitive Prosthetics**: How does the human brain's modular architecture — pairing ancient sensorimotor circuits (vision/FFA/intuitive physics, auditory localization, 3D proprioception, inner-ear vestibular gyroscope) hardened by hundreds of millions of years of selection against evolutionarily recent cultural/symbolic faculties (`~100k–300k yr` speech, `~5,300 yr` writing via recycled VWFA, `~39 bits/s` linguistic rate, `~10 bits/s` conscious throughput) — explain why silicon rapidly outperforms humans on large-text synthesis while struggling with Moravec 2.0 physical control, and when do LLMs act as Extended-Mind prosthetics vs. triggers of cognitive offloading and skill atrophy?
12. **Neuromodulatory Drive Loops, Performative Niche Construction, and Evolutionary Power Equilibria**: How do conserved neuromodulatory systems (dopamine RPE/SEEKING, serotonin status calibration, HPA/cortisol uncertainty reduction via possession of tools/IP, oxytocin/opioid prosocial counter-mechanisms) couple with recursive environment-shaping (*Performative Niche Construction* / Active Inference / minimum-energy intergenerational imitation) to lock economic and AI ecosystems into power-accumulating equilibria — and under what measurable conditions do Nowak/Ostrom commons, open-weight ecosystems, or antitrust institutions sustain cooperative counter-equilibria?
13. **75-Year History of Software, Distribution Regimes, and Digital Ownership Erosion (`1948–2026+`)**: How have annual software release volumes, development/deployment cycles, product survival curves, failure mechanisms, and monetization models shifted from perpetual offline physical copies (mainframe/floppy/CD) through digital downloads and cloud SaaS to revocable account-locked licenses across B2B SaaS, desktop creative/DevTools, video games/DRM storefronts, and OSS/local-first ecosystems?
14. **The AI-Era "SaaS Apocalypse" and `2026–2031` Post-AI Product Architecture**: How does near-zero marginal coding/deployment cost compress seat-based SaaS pricing, NDR, valuation multiples, and customer-acquisition channels — and which scored `2026–2031` product, distribution, and ownership archetypes withstand commoditization, incumbent compliance moats, and ownership backlash under pre-registered Brier-scored falsification?
15. **Meta-Science of Autonomous Human–AI Research (Active-Time Accounting, Source Provenance & Self-Auditing Limits)**: How many net active agentic vs. human co-design hours (excluding idle, cron, and quota wait), tokens, and API-equivalent compute dollars does a 13-monograph, zero-gap verified research program require — how do strict two-tick planning, 4-wave convergence, and 4-round hostile red-teaming affect defect-escape rates — and where do agentic blind spots (sycophancy, search/paywall bias, self-red-team correlation) invalidate automated claims?

### 1.3 Epistemic Stance

- **Empirical Neutrality (Anti-Hype and Anti-Doomer)**: Never assume a priori that AI is either an inevitable superintelligence takeover *or* an imminent bubble collapse. Define explicit quantitative falsification thresholds for **both** hypotheses and let audited measurements decide.
- **Independent Replication Over Launch Marketing**: Preserve launch-day lab numbers as historical primary records (`source_type: self_reported`), but treat independent, harness-controlled, contamination-resistant evaluations and real-world RCTs as the gold standard for trend estimation.
- **Concentric Modularity (Anti-Bloat Discipline)**: Core technical and corpus datasets (Ring 1) execute first so the repository produces real empirical artifacts quickly; macroeconomic, historical, geopolitical, and sociological layers (Rings 2–3) attach cleanly through shared canonical schemas and verified quantitative databases without stalling early phases.

### 1.4 Concentric 13-Paper Monograph Program

| Ring | Paper | Core Scope | Target Venues |
| :--- | :--- | :--- | :--- |
| **Ring 1** | **Paper I**: *Capability Epochs, 4-Factor Growth Accounting, and Compute-Normalized AI Progress (2017–2026+)* | Bayesian IRT latent trajectories, structural-break changepoints, 4-factor growth decomposition, biological efficiency baseline, compute-normalized Pareto frontiers, 3-stage consumer-hardware proliferation lag, academic vs. industry share. | *Nature Machine Intelligence* / *JMLR* / *PNAS* |
| **Ring 1** | **Paper II**: *The Global AI Training Data Universe, Scientific Field Token Budgets, and Wave 3 Behavioral Telemetry* | Open scholarly supply (OpenAlex, CORE 16,260, Scolary, arXiv, PubMed), code forges, web/open mixtures, bibliographic/shadow-library ceilings, E1–E5 usage ledger, 25–30 field token × formalization × RLVR matrix, Wave 3 computer-use telemetry and privacy/physical friction. | *Nature* / *Science* / *NeurIPS Datasets & Benchmarks* |
| **Ring 2** | **Paper III**: *Physical Infrastructure, Capital Debt, Historical Tech-Bubble Cliometrics, and the Automation-Demand Paradox* | Global AI data-center GW/compute buildout, grid queues, zoning/community friction, SEC XBRL CapEx/debt/SPVs, 3–6 yr GPU depreciation math, 1840–2025 GPT bubble comparisons, investor patience clocks, and labor-displacement vs. aggregate-demand equilibria. | *Science* / *Nature* / *Journal of Economic Perspectives* / *QJE* |
| **Ring 2B** | **Paper VI**: *Embodied AI, Robotics Scaling, Unemployment Dynamics, and Repetitive-Workspace Labor Replacement (2015–2040+)* | IFR industrial vs. humanoid shipment audits (incl. Tesla Optimus 20k/week `Δ_hype`), VLA & Wave 3B teleop scaling, robotics hardware SPOFs (NdFeB magnets, precision actuators, tactile hands), 4-region comparative unemployment (`US/China/EU/Japan-Korea`), O*NET 8-sector replacement S-curves, robot-FTE TCO breakevens, and Dual-Front cognitive + physical displacement equilibria. | *Science Robotics* / *Nature* / *QJE* / *JEP* |
| **Ring 3** | **Paper IV**: *Long-Durée Cycles, Sovereign Defense Floors, Demographic-Fiscal Shocks, Sociological Pipelines, and Metascience Productivity* | Kondratiev/Perez waves, JST/Maddison sovereign debt cycles, UN demographic inversion vs. OECD labor-tax dependency, SIPRI defense floors vs. chip/mineral chokepoints, Apprenticeship Cliff, epistemic pollution, planetary limits, and Penn World Table TFP. | *PNAS* / *Nature Human Behaviour* / *Research Policy* |
| **Ring 3B** | **Paper VII**: *Figures Behind: Biographies, Documentary Psychobiography, Worldview Evolution, Governance Forensics, and Power Networks* | Strictly public-record, Goldwater-Rule-compliant documentary psychobiography & revealed-preference forensics across 7 cross-ring cohorts (~45–60 scientists, AI/robotics founders, SPOF stewards, hyperscalers, private-credit/VC brokers, policy architects), mentor/diaspora & boardroom-schism graphs, longitudinal stance-shift audits, and agency-vs-structure synthesis. | *Nature Human Behaviour* / *Research Policy* / *Social Studies of Science* |
| **Ring 4** | **Paper V**: *Measurement Validity, AI Security Pillar, Structural Bottlenecks, and Universal Multi-Decade AI Trajectories (2025–2040+)* | Selective reporting ("file-drawer") bias, `Δ_hype` claim audits, benchmark construct validity vs. real-world RCTs, 6-domain defensive AI Security audit, 13 structural bottlenecks, 5 competing macro-regimes (A–E), bidirectional falsification matrix, and Brier-scored forecasts. | *Nature* / *Science* / *Annual Review* |
| **Ring 3C** | **Paper VIII**: *Modular Brains, Evolutionary Recency, and Inverse-Moravec Cognitive Prosthetics* | Specialized biological neural subsystems, Zador's Genomic Bottleneck priors vs. cultural neuronal recycling (`~5,300 yr` writing vs. `~500M yr` sensorimotor vision), human WPM / `~39 bits/s` linguistic / `~10 bits/s` conscious ceilings vs. live LLM throughput, Extended-Mind synergy vs. cognitive offloading/atrophy RCTs, and formal Evolutionary-Recency Inverse-Moravec tests. | *Nature Human Behaviour* / *Trends in Cognitive Sciences* / *PNAS* |
| **Ring 3D** | **Paper IX**: *Neurochemical Drives, Performative Niche Construction, and Evolutionary Power Equilibria* | Conserved neuromodulatory drive loops (dopamine RPE/SEEKING, serotonin status, HPA/cortisol control, oxytocin/opioid counter-mechanisms), recursive environment-shaping (Niche Construction × Active Inference × Performative Prediction), intergenerational imitation, Power-ESS vs. Nowak/Ostrom/open-weight cooperative escape simulations, and structural non-moralism of frontier AI capital concentration. | *PNAS* / *Nature Human Behaviour* / *Journal of Economic Perspectives* |
| **Ring 2C** | **Paper X**: *History of Software, Distribution Regimes, and the Erosion of Digital Ownership (1948–2026+)* | Dual-layer multi-frame historical release census (`Wikidata`, `Internet Archive`, `Steam`, `SWH`/`GitHub`, `npm`/`PyPI`/`Cargo`, App Stores) + `240–310` balanced surviving/failed product cohort across 4 segments, perpetual-to-subscription monetization forensics, Steam/Xbox/PlayStation/Adobe revocations, *Stop Killing Games* / CA `AB 2426` / EU DCD, 55-year release-cycle compression, and Kaplan-Meier survival curves. | *Research Policy* / *IEEE Annals of the History of Computing* / *Journal of Economic Perspectives* |
| **Ring 2D** | **Paper XI**: *The AI-Era "SaaS Apocalypse", Marginal-Code Collapse, and 2026–2031 Post-AI Product Architecture* | Audited `SEC EDGAR` public SaaS panel (`30+` bellwethers: NDR, Rule-of-40, CAC payback, EV/NTM, seat-to-outcome pricing), AI micro-SaaS oversupply/churn, build-vs-buy vs. compliance/ERP moats, local-first/open-core resurgence, scored `9`-archetype `2026–2031` builder matrix (`4–5 yr` timing framework), and pre-registered `2027–2035+` forecasts. | *Journal of Economic Perspectives* / *Research Policy* / *Management Science* |
| **Ring X** | **Paper XII**: *Cross-Domain Epilogue: Coupled Feedback Loops, Scientific Breakthroughs, and the Unified Meta-Analytic Verdict on 2017–2040+ AI* | Capstone cross-ring synthesis mathematically coupling Papers I–XI: typed cross-ring feedback-loop DAG (`data/synthesis/mechanisms.yaml`), living `E1–E5` master findings & falsified-myths ledger (`data/synthesis/findings.jsonl`), emergent cross-domain paradoxes, joint Regime A–E Bayesian posterior synthesis, and overarching scientific & policy takeaways. | *Nature* / *Science* / *PNAS* (Flagship Synthesis) |
| **Ring M** | **Paper XIII**: *Methodological Appendix & Meta-Science of Autonomous Human–AI Research* | Dual-track zero-PII research telemetry auditing Phases `0–13` (`data/methodology/`): vision & roadmap evolution (`5 → 13` papers), mega-Phase 4 vs. 1-paper phase decomposition, open-first source/PRISMA/SHA provenance hygiene, 6-Stage Scientific Loop + 2-tick autonomous `/grill-me`/`/plan` → implement + 4-wave convergence + 4-round red-team forensics, strict turn-bounded active agentic hours (`60s`/`180s`/`300s` sensitivity) & API-cost proxy bands, `gate.sh` automation reliability, and *Threats to Validity of Agentic Science*. | *Research Integrity and Peer Review* / *Quantitative Science Studies* / *PLOS ONE* (Methodological Appendix) |

---

## 2. Scope, Historical Horizons, and Inclusion Policy

### 2.1 Multi-Horizon Temporal Boundaries

1. **AI Empirical Core (2017–Present)**:
   - **Epoch 0 — Transformer Foundations (2017–2019)**: Architectural lineage milestones (*Attention Is All You Need*, GPT-1, BERT, Transformer-XL, GPT-2, RoBERTa, T5, Megatron-LM).
   - **Epoch 1 — Scaling Laws and Pre-Training Surge (2020–2022)**: Kaplan/Chinchilla scaling laws, GPT-3, PaLM, Gopher, Minerva, Codex, BLOOM, OPT, early open-weight base models.
   - **Epoch 2 — RLHF, Chat, and Closed-Frontier Dominance (2022–2023)**: InstructGPT, ChatGPT/GPT-3.5, GPT-4, Claude 1–2, Gemini 1.0, Llama 1–2, Mistral 7B, Mixtral MoE.
   - **Epoch 3 — Native Multimodality, Long Context, and Open-Weight Convergence (2024)**: GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro (1M–2M context), Llama 3/3.1, Qwen 2.5, DeepSeek-V2/V3 (MLA + ultra-sparse MoE cost collapse).
   - **Epoch 4 — Reasoning/RLVR, Test-Time Compute, Agentic SWE, and Real-Time Computer Use (2024–2026+)**: o1/o3, DeepSeek-R1 (open RLVR/GRPO), Claude 3.7/4+ & Computer Use, Gemini 2.5/3+, Qwen 3+, OpenAI GPT-5/6 & **Skydive** real-time desktop video/audio/cursor agents, multi-hour autonomous coding and research agents.
     - *`P2.15` & Round-3 Red-Team Empirical Calibration (`2026-12-25`)*: Live SQLite structural-break tests confirm a two-stage Q2–Q3 2024 acceleration (unconstrained Quandt-Andrews sup-F sweep across `m=20` interior dates peaks at `2024-05-13` `GPT-4o` $\sup F=32.50, p_{\text{bonf}}\le 7.44\times 10^{-6}$, `5.35×` from `+3.23` plateau, with `2024-09-12` `o1` sustaining `+17.10 ECI/yr`, Chow $F(2,21)=28.45, p=1.05\times 10^{-6}$, within-regime Durbin-Watson `d=1.25`, and non-running-max quarterly closed max confirming H1-2024 acceleration at $p_{\text{bonf}}\le 0.025$; corroborated by full `2019–2026` anchor-dated `METR v1.0`/`v1.1` $p \le 0.013$, whereas post-2022 `>=0.5 min` `METR v1.0 p50` fits a smooth `168.8`-day exponential, $p=0.392$). While keeping all 5 canonical `era_id`s intact, empirical data splits Epoch 4 internally into **Epoch `4A` (Verifiable RLVR Reasoning)** — compressing release-anchored era-stratified post-launch saturation half-life from `45.8 mo` (`2018–2022`) → `16.6 mo` (`2023–2024`) → `4.3 mo` (`2025–2026`, `n=31`, excluding `3` launch-saturated suites and oracle-feedback AISI subsets) — and **Epoch `4B` (Long-Horizon Agents, Continual Learning & Wave 3 Computer Use)** — where `SciCode` (`7.3%`), `WorkArena L3` (`11.5%`), `PaperBench full` (`26.0%`), `CL-bench` (`27.9%`), `FrontierRSI` (`32.5%`, `posttrain 0–16.8%`), and `tau2-bench 1.0.1 pass^4` (`<=48.6%`) remain below `50%` through Dec 2026.
2. **Historical Macro-Economic and GPT Reference Baseline (1450 / 1840–2025)**:
   - Structural communication parallels from the Printing Press (1450) and Industrial Revolution (1771).
   - Quantitative cliometrics from 1840s British Railways through 1870–present JST Macrohistory, Electrification (1890s–1920s), Radio (1920s), Cold War DARPA/Semiconductors (1950s–1970s), Dot-Com/Telecom Dark Fiber (1995–2002), Genomics (2000), Cleantech (2008–2012), and Autonomous Vehicles (2015–2025).
3. **Forecasting Horizon (2025–2040+)**:
   - Short-term (1–2 yr: 2027–2028), medium-term (3–5 yr: 2030), and long-term (10–15 yr: 2035–2040+) pre-registered quantitative milestones across capabilities, computer use, infrastructure, capital markets, and macro-economic adoption.

### 2.2 Modality Coverage

- **First-Class Primary Track**: Foundation LLMs and Omni models — text, reasoning, code, tool/agentic execution, real-time GUI/computer-use agents, and native multimodal (vision/audio/video-in/out) models.
- **Extensible Secondary Track**: Dedicated diffusion/image/video/audio generators, scientific domain foundation models (protein/molecular/weather like AlphaFold, Evo, GraphCast), and robotics/embodied VLA world models — supported cleanly via `modality_class` enum without bloating the core LLM registry.

### 2.3 Two-Tier Model Catalog Inclusion Policy

To balance macro-statistical completeness against editorial signal-to-noise:

- **Tier 1 — Curated Milestone Models (~100–150 models)**: Receives a full YAML spec + dedicated Markdown Model Dossier (`content/models/<org>/<model>.md`), release-card digest, architecture notes, lineage links, and verified launch + independent evals. Inclusion requires meeting **at least one** criterion:
  1. Set a new frontier SOTA on a tracked benchmark or composite index (ECI, LMArena, SWE-bench, ARC-AGI, OSWorld, GPQA, FrontierMath).
  2. Introduced a landmark architectural, training, or efficiency paradigm (Transformer, Chinchilla, FlashAttention, GQA/MLA, fine-grained MoE, RLVR/GRPO, native omni, real-time desktop video/cursor control).
  3. Defined an open-weight frontier or consumer-hardware proliferation milestone.
  4. Exceeded top-decile training compute (`FLOPs`) or mass adoption/API market share.
- **Tier 2 — Broad Automated Registry (~500–1,500+ models)**: Synced automatically from Epoch AI, OpenRouter, Models.dev, LiteLLM, LMArena, and Hugging Face into normalized JSONL/YAML registries to power statistically complete trend regressions, pricing Pareto frontiers, open-vs-closed lag curves, and selective-reporting bias calculations. Derivative hobbyist fine-tunes/quantized merges lacking independent benchmark coverage or primary-org provenance are excluded.

### 2.4 Five-Level Openness Spectrum (`openness_level`)

| Level | Code | Definition | Examples |
| :--- | :--- | :--- | :--- |
| **L0** | `closed_api` | Weights, training data, and code closed; API/product access only. | GPT-4/5/6, Claude 3.5/4, Gemini Pro |
| **L1** | `open_weights_restricted` | Weights downloadable under non-commercial, MAU-capped, or custom restrictive licenses. | Llama 2/3, Gemma, Mistral Research |
| **L2** | `open_weights_permissive` | Weights downloadable under OSI-permissive licenses (Apache-2.0, MIT); data/code partial or closed. | DeepSeek-R1/V4 (MIT), Qwen3/4 (Apache-2.0), Mistral 7B |
| **L3** | `open_weights_and_recipe` | Permissive weights + full training code, hyperparameters, and documented reproducible data mix. | StarCoder2, Nemotron open recipes |
| **L4** | `fully_open_science` | Permissive weights + code + open-licensed/reproducible training data + intermediate checkpoints. | OLMo / OLMo 2 (Ai2), Pythia (EleutherAI), Apertus / Marin |

### 2.5 PRISMA-AI Systematic Screening Protocol

To prevent cherry-picking and survivorship bias across all 5 papers, every major dataset ingestion wave and literature/RCT inclusion sweep records a structured `PrismaScreeningLog` (`data/audits/prisma-logs.jsonl`) capturing:
1. **Identification**: Upstream databases queried, exact API query/search string, timestamp cutoff, and raw candidate count (`n_identified`).
2. **Deduplication**: Cross-provider alias collapses (`n_deduplicated`).
3. **Screening**: Rule-based inclusion/exclusion counts (`n_screened`, `n_excluded`) with explicit reason codes (`out_of_timeframe`, `derivative_finetune`, `unverifiable_source`, `duplicate_checkpoint`, `insufficient_harness_metadata`).
4. **Included**: Final canonical record count (`n_included`) tied to a reproducible Git commit SHA and Zenodo release version.

---

## 3. System Architecture and Target Repository File Structure

### 3.1 End-to-End Architecture

```mermaid
flowchart LR
    subgraph Sources["Upstream Verified Data and Empirical Feeds"]
        S1["Ring 1A: Models, Evals, and R&D\n(Epoch AI, EEE, METR, LMArena,\nSWE-bench, OSWorld, RE-Bench,\nPaperBench, RSI-Bench, OpenRouter,\nModels.dev, LiteLLM, HF, arXiv)"]
        S2["Ring 1B: Corpus and Scholarly Supply\n(OpenAlex CC0, CORE 16,260 Providers\n+ API v3, Scolary Astro JSON,\nSoftware Heritage, Common Crawl,\nData Provenance Initiative)"]
        S3["Ring 2: Infra, Debt, and Macro\n(Epoch Data Centers + Chip Sales,\nSEC EDGAR XBRL, LBNL Queued Up,\nIEA/EIA Energy, FRED/BLS Macro,\nHistorical Bubble Cliometrics)"]
        S4["Ring 3: Long-Duree and Geopolitics\n(JST Macrohistory, Maddison, IMF,\nUN Demographics, OECD Fiscal,\nSIPRI Defense, Penn World Table,\nUSGS Minerals, Dev/Clinical RCTs)"]
    end

    subgraph Pipeline["Bun / TypeScript Deterministic Pipeline"]
        A["Sync and Extraction Adapters\n(Idempotent, PRISMA-Logged)"]
        B["Entity, Field, and Country Resolver\n(aliases.yaml + fields.yaml)"]
        C["Staging Diff\n(staging/ + PR Review Gate)"]
    end

    subgraph Truth["Git Single Source of Truth (FAIR / Zenodo Versioned)"]
        D1["data/registries/*.yaml\n(Orgs, Models, Eras, Benchmarks,\nFields, Blockers, Regimes, Bubbles)"]
        D2["data/observations/*.jsonl\n(Evals, Pricing, Compute, RCTs)"]
        D3["data/corpora/\n(sources, mixes, CORE/Scolary dirs,\nE1-E5 evidence, field-token-stock)"]
        D4["data/macro/\n(data-centers, chip-supply, financials,\npolicy-social, labor-series)"]
        D5["data/history/ and data/geopolitics/\n(long-waves, sovereign-debt, demos,\ndefense-budgets, chokepoints, tfp)"]
        D6["data/audits/ and content/\n(claim-audits, forecasts, PRISMA,\ncurated dossiers and digests)"]
        Z["packages/schema\n(Zod v4 + JSON Schema / Croissant)"]
    end

    subgraph Derived["Derived Read and Analytics Layer"]
        DB["dist/ai-research.sqlite (FTS5)\n+ dist/parquet/*.parquet"]
        JSON["dist/views/*.json\n(Pareto, IRT, Hype Delta, Domain\nMatrix, CapEx/GDP, Regime Scorecard)"]
    end

    subgraph Surfaces["Research and Publication Surfaces"]
        UI["Custom Astro 5 + React 19\nObsidian Telemetry HUD (15 Lenses)"]
        CLI["Bun CLI Query and Audit Tool"]
        SCI["analysis/ and manuscript/\n(Python uv, PyMC IRT, Econometrics,\nQuarto/LaTeX -> Papers I-V)"]
    end

    S1 & S2 & S3 & S4 --> A --> B --> C
    C -- "Human Review and Merge" --> D1 & D2 & D3 & D4 & D5 & D6
    Z -. "Validates" .-> D1 & D2 & D3 & D4 & D5 & D6
    D1 & D2 & D3 & D4 & D5 & D6 --> DB & JSON
    DB --> CLI & SCI
    JSON & D6 --> UI
```

### 3.2 Target Repository File Structure

```text
ai-research/
├── SPEC.md                                # Authoritative specification (this file)
├── README.md                              # Project landing page and quickstart
├── ATTRIBUTION.md                         # Upstream datasets, SPDX licenses, anti-contamination ledger
├── LICENSE                                # Dual license: MIT (code) / CC-BY-4.0 (curated data & docs)
├── CITATION.cff                           # Machine-readable academic citation metadata (Zenodo DOI ready)
├── .gitignore                             # Excludes .cache/, dist/, node_modules/, .venv/, .env, *.sqlite
├── package.json                           # Bun workspace root (Phase 1+)
├── tsconfig.json                          # Strict TS (strict: true, noUncheckedIndexedAccess: true)
│
├── data/                                  # GIT SINGLE SOURCE OF TRUTH (Zod-validated)
│   ├── registries/                        # Human-diffable curated canonical YAML registries
│   │   ├── orgs.yaml                      # Labs, hyperscalers, research institutes, chipmakers
│   │   ├── families.yaml                  # Model families (GPT, Claude, Gemini, Llama, DeepSeek, Qwen...)
│   │   ├── models.yaml                    # Tier-1 milestone models (full lineage & specs)
│   │   ├── models-tier2.jsonl             # Tier-2 broad automated model registry (~500-1500+)
│   │   ├── aliases.yaml                   # Cross-provider slug resolver (Epoch <-> OR <-> HF <-> LMArena)
│   │   ├── eras.yaml                      # 5 AI epochs + historical wave reference definitions
│   │   ├── benchmarks.yaml                # 55+ eval benchmarks, domains, saturation & construct validity
│   │   ├── providers.yaml                 # All Tier A1-A4, B, C, D upstream data-source definitions
│   │   ├── fields.yaml                    # ~25-30 standardized scientific & technical fields
│   │   ├── blockers.yaml                  # 12 structural progress bottlenecks + falsification criteria
│   │   ├── regimes.yaml                   # 5 competing 2025-2040+ macro-regime hypotheses (A-E)
│   │   └── historical-bubbles.yaml        # 1840-2025 GPT/bubble cliometrics comparative registry
│   │
│   ├── observations/                      # Append-only immutable Ring 1 fact tables (JSONL)
│   │   ├── evals.jsonl                    # Multi-observation benchmark scores (harness, effort, source_type)
│   │   ├── composites.jsonl               # Epoch ECI, METR horizon, AA Index (versioned), LMArena Elo
│   │   ├── pricing-perf.jsonl             # Point-in-time $/M tokens, TTFT, tok/s, context window
│   │   ├── compute.jsonl                  # Training FLOPs, hardware, cluster power, CapEx, algo tags
│   │   ├── sources.jsonl                  # Canonical primary source registry (papers, blogs, system cards)
│   │   ├── milestones.jsonl               # Dated paradigm shifts, launches, legal/policy turning points
│   │   └── real-world-rcts.jsonl          # Developer/clinical/legal RCTs & verified frontier discoveries
│   │
│   ├── corpora/                           # Ring 1B: Training Data Universe & Scientific Field Stock
│   │   ├── sources.yaml                   # Tier-1 macro training sources (~100-150 repos/silos/waves)
│   │   ├── open-corpora.yaml              # Reference open datasets (Dolma, FineWeb, Stack v2, Common Pile...)
│   │   ├── open-corpus-mixes.jsonl        # Disclosed domain & token composition of open reference corpora
│   │   ├── usage-evidence.jsonl           # Strict E1-E5 lab/model-to-source evidence ledger
│   │   ├── field-token-stock.jsonl        # Per-field token supply (low/mid/high, dedup, access_bucket)
│   │   └── directories/                   # Automated Tier-2 sub-provider directory snapshots
│   │       ├── core-data-providers.jsonl  # 16,260 CORE institutional/subject repositories + API v3 stats
│   │       ├── scolary-tools.jsonl        # Scholarly search & open-data tools (decoded from Astro JSON)
│   │       └── openalex-field-stats.jsonl # Live OpenAlex 26-field OA vs. paywalled work counts
│   │
│   ├── macro/                             # Ring 2: Physical Infra, Capital Markets & Macro-Labor
│   │   ├── data-centers.jsonl             # Global AI data centers (MW/GW, H100-eq, status, zoning, CapEx)
│   │   ├── chip-supply.jsonl              # Quarterly global AI compute stock & chip shipments
│   │   ├── corporate-financials.jsonl     # SEC EDGAR XBRL CapEx, debt, leases/SPVs, D&A, FCF, AI rev
│   │   ├── policy-social-events.jsonl     # Zoning laws, moratoriums, grid rulings, protests, subsidies
│   │   └── macro-labor-series.jsonl       # FRED/BLS/ILO/Eurostat CapEx, U-3/U-6 unemployment, wages, density
│   │
│   ├── robotics/                          # Ring 2B: Embodied AI, Robotics Scaling & Repetitive-Workspace Replacement
│   │   ├── platforms.yaml                 # Industrial, AMR & humanoid OEM benchmark specs + claimed vs. verified volume
│   │   ├── deployments.jsonl              # IFR industrial stock/installations, humanoid trackers & Amazon fleet
│   │   ├── occupation-exposure.jsonl      # O*NET × BLS/ILO 8-sector physical dexterity, TCO breakeven & 2030-2040 curves
│   │   └── embodied-models.jsonl          # VLA & robot foundation models (π0, Gemini Robotics, GR00T, Helix, Optimus)
│   │
│   ├── software/                          # Rings 2C-2D: Software History, Ownership & SaaS Apocalypse (Papers X-XI)
│   │   ├── supply-series.jsonl            # 1948-2026+ multi-registry annual release & ecosystem volume series
│   │   ├── product-cohort.jsonl           # 240-310 balanced surviving/failed product survival & monetization cohort
│   │   ├── saas-market-panel.jsonl        # Audited SEC EDGAR public SaaS NDR, EV/NTM, CAC & pricing-pivot panel
│   │   └── post-ai-archetypes.yaml        # Scored 9-archetype 2026-2031 product, distribution & ownership matrix
│   │
│   ├── history/                           # Ring 3A: Long-Durée Secular Cycles & Metascience
│   │   ├── long-waves.yaml                # Kondratiev / Carlota Perez technological waves (1450-2026+)
│   │   ├── sovereign-macro.jsonl          # JST Macrohistory + Maddison + IMF sovereign debt/GDP series
│   │   ├── demographics-fiscal.jsonl      # UN WPP dependency ratios + OECD labor-tax revenue shares
│   │   └── metascience-tfp.jsonl          # Penn World Table TFP, R&D yield, CD-index, novel FDA/patents
│   │
│   ├── geopolitics/                       # Ring 3A: Sovereign Defense, 19-Node SPOFs & Planetary Limits
│   │   ├── defense-budgets.jsonl          # SIPRI military expenditure + sovereign AI/DARPA R&D budgets
│   │   ├── supply-chokepoints.yaml        # 19-node silicon + robotics SPOF DAG (EUV, TSMC, NdFeB magnets, actuators)
│   │   └── sociology-indicators.jsonl     # Elite overproduction, Apprenticeship Cliff, synthetic web share
│   │
│   ├── people/                            # Ring 3B: Figures Behind (Goldwater-Rule Compliant Public-Record Graph)
│   │   ├── figures.yaml                   # 7-cohort cross-ring decision-maker documentary psychobiographies
│   │   ├── relationships.jsonl            # Typed mentor/cofounder/boardroom-schism/capital network edges
│   │   └── stance-shifts.jsonl            # Longitudinal stated-vs-revealed-preference & worldview-evolution ledger
│   │
│   ├── cognition/                         # Ring 3C: Modular Brains, Evolutionary Recency & Bandwidth (Paper VIII)
│   │   ├── brain-subsystems.yaml          # Modular biological neural subsystems & evolutionary onset timelines
│   │   └── human-ai-bandwidth.jsonl       # Human WPM/bits-per-sec/ms ceilings vs. frontier AI throughput & RCTs
│   │
│   ├── evolutionary-dynamics/             # Ring 3D: Neurochemical Drives & Power Equilibria (Paper IX)
│   │   ├── neuromodulatory-loops.yaml     # Conserved neuromodulatory circuits & pop-neuro myth corrections
│   │   └── niche-construction-equilibria.jsonl # Performative niche construction & Power-ESS vs. commons case ledger
│   │
│   └── audits/                            # Ring 4: Epistemic Auditing, Pre-Registration & PRISMA
│       ├── claim-audits.jsonl             # Audited lab capability/economic/timeline claims (Δ_hype)
│       ├── forecasts.jsonl                # Pre-registered timestamped 2027-2040+ probabilistic forecasts
│       └── prisma-logs.jsonl              # Systematic PRISMA-AI screening & inclusion audit logs
│
├── content/                               # Curated Markdown Documentation, Dossiers & Open Snapshots
│   ├── models/<org>/<model>.md            # Tier-1 Model Dossiers & Release Cards
│   ├── eras/<epoch>.md                    # Validated Epoch Synthesis Essays (2017-2026+)
│   ├── sources/
│   │   ├── open-cards/<slug>.md           # Full verbatim Markdown snapshots (PERMISSIVE_SNAPSHOT_LICENSES ONLY; Pass 4a SHA-256)
│   │   ├── digests/<slug>.md              # Original analytical digests for closed/restricted Tier-1 & ECI cards (Pass 4a.2 isolated)
│   │   └── digests/<year>/<slug>.md       # Structured digests + SHA-256 + Wayback links (proprietary blogs)
│   ├── corpora/<source-or-wave>.md        # Deep dives on Wave 1-3, CORE, OpenAlex, Skydive telemetry
│   ├── fields/<field>.md                  # Scientific Field Capability Dossiers (Code, Math, Cyber, Bio...)
│   ├── macro/<topic>.md                   # Ring 2 infra/debt/bubbles/demand & Ring 3A long-durée/geopolitics/China stack/metascience essays
│   ├── robotics/<topic>.md                # Ring 2B embodied AI, humanoid scaling, causal labor & TCO essays
│   ├── people/<topic>.md                  # Ring 3B documentary psychobiography & power-network monographs (Paper VII)
│   │   └── figures/<figure>.md            # Dedicated 1:1 individual decision-maker dossiers (59/59)
│   ├── cognition/<topic>.md               # Ring 3C master index (README.md), 12/12 subsystem & BCI catalog, and 6 monographs (P8.01-P8.06)
│   ├── evolutionary-dynamics/<topic>.md   # Ring 3D master index (README.md), 10/10 loops & 21/21 equilibria catalog, and 6 monographs (P9.01-P9.06)
│   ├── software/<topic>.md                # Unified Rings 2C-2D master index (README.md), Ring 2C 296/296 cohort & 31/31 revocation catalog + 10 monographs (P10.01-P10.10), Ring 2D 40-issuer/3-pivot/3-cohort & 9/9 archetype catalog + 9 monographs (P11.01-P11.09)
│   └── audits/<slug>.md                   # Deep lab-claim & methodology audit reports
│
├── packages/                              # Bun + TypeScript Workspace Packages (Phase 1+)
│   ├── schema/                            # Zod v4 schemas, TS types, JSON Schema & Croissant generator
│   ├── pipeline/                          # Deterministic sync adapters, entity resolver, staging differ
│   └── cli/                               # Bun CLI (`validate`, `sync`, `build:db`, `query`, `audit`)
│
├── apps/
│   └── playground/                        # Custom Astro 5 + React 19 Obsidian Telemetry HUD (15 Lenses)
│
├── analysis/                              # Isolated Python (uv) Reproducible Statistical Science Layer
│   ├── pyproject.toml                     # uv lockfile: duckdb, polars, pymc, arviz, scipy, statsmodels
│   ├── irt_capability.py                  # Bayesian IRT latent capability & structural-break changepoints
│   ├── growth_accounting.py               # 4-factor growth decomposition & compute-normalized frontiers
│   ├── domain_variance.py                 # Per-field token × formalization × RLVR mixed-effects models
│   ├── bubble_cliometrics.py              # Historical CapEx/GDP, depreciation breakeven & demand sims
│   ├── cognitive_bandwidth.py             # Ring 3C evolutionary-onset vs. silicon-bandwidth regressions
│   ├── evolutionary_equilibria.py         # Ring 3D replicator dynamics & performative niche lock-in sims
│   ├── software_history.py                # Ring 2C Kaplan-Meier/Cox survival & ownership-revocability models
│   ├── saas_apocalypse.py                 # Ring 2D SaaS panel regressions & post-AI archetype sensitivity
│   ├── bias_and_brier.py                  # Selective reporting bias, Δ_hype & Brier/log-loss calibration
│   └── figures/                           # Deterministic publication-grade PDF/SVG figures & LaTeX tables
│
├── manuscript/                            # Quarto / LaTeX Sources for Concentric 13-Paper Program
│   ├── paper-1-epochs-scaling/
│   ├── paper-2-training-data-fields/
│   ├── paper-3-infra-debt-bubbles/
│   ├── paper-4-history-geopolitics-tfp/
│   ├── paper-5-validity-trajectories/
│   ├── paper-6-robotics-labor-replacement/
│   ├── paper-7-figures-behind/
│   ├── paper-8-modular-brains-bandwidth/
│   ├── paper-9-neurochemistry-power-equilibria/
│   ├── paper-10-software-history-ownership/
│   ├── paper-11-saas-apocalypse-post-ai-software/
│   └── paper-12-cross-domain-synthesis/
│
├── staging/                               # Reviewed PR diffs written by sync adapters before canonical merge
├── dist/                                  # GITIGNORED derived build outputs (SQLite FTS5, Parquet, JSON, Croissant)
└── .cache/                                # GITIGNORED local raw PDF/HTML scrape & API download cache
```

### 3.3 Single-Source-of-Truth Invariants

1. **Git files in `data/` and `content/` are canonical**; everything in `dist/` (`ai-research.sqlite`, `parquet/*.parquet`, `views/*.json`, `croissant.json`) is strictly derived and reproducible via `bun run build:db`.
2. **One Schema Definition (`packages/schema`)**: Zod v4 schemas serve simultaneously as runtime CI validators, TypeScript static types, exported JSON Schemas for editor autocomplete, Croissant dataset metadata, and structured-output schemas for optional LLM extraction.
3. **Append-Only Temporal Immutability**: Never overwrite historical `EvalObservation`, `PricingPerformancePoint`, `CorporateFinancialSnapshot`, or `ForecastEntry` rows. Record corrections or new snapshots as dated rows with explicit `observed_at` and `source_id` so point-in-time historical reconstruction is always exact.

---

## 4. Canonical Data Model and Entity Schema Dictionary

All canonical IDs use lowercase kebab-case or namespaced slugs (`org/model-version`, `bench/swe-bench-verified`, `field/cybersecurity`, `src/core-ac-uk`, `blk/compounding-step-decay`). Dates follow ISO 8601 (`YYYY-MM-DD` or UTC timestamps); `null` strictly denotes "unknown / not measured" (never `0`).

### 4.1 Core Model, Evaluation, and Growth-Accounting Entities (Ring 1A — 12 Entities)

| Entity | Storage File | Key Fields & Invariants |
| :--- | :--- | :--- |
| **`Organization`** | `data/registries/orgs.yaml` | `id`, `name`, `org_type` (`frontier_lab` \| `hyperscaler` \| `academic` \| `open_collective` \| `chipmaker` \| `sovereign` \| `eval_org`), `country_iso2`, `sec_cik` (nullable), `founded_year`, `official_urls[]` |
| **`ModelFamily`** | `data/registries/families.yaml` | `id`, `org_id`, `name`, `architecture_lineage` (`decoder_dense` \| `decoder_moe` \| `encoder` \| `encoder_decoder` \| `hybrid_ssm` \| `omni_multimodal`), `first_release_date` |
| **`ModelRelease`** | `data/registries/models.yaml` + `models-tier2.jsonl` | `id` (`org/slug`), `family_id`, `org_id`, `tier` (`1` \| `2`), `name`, `release_date`, `parent_model_id`, `modality_class`, `input_modalities[]`, `output_modalities[]`, `openness_level` (`L0`–`L4`), `license_spdx`, `params_total_b`, `params_active_b`, `context_window_tokens`, `effective_context_95pct`, `post_training_tags[]` (`sft`, `rlhf`, `dpo`, `rlvr_grpo`, `ttc`, `computer_use`), `consumer_hw_runnable_date`, `primary_source_ids[]` |
| **`EntityAlias`** | `data/registries/aliases.yaml` | `canonical_id`, `entity_type`, `provider_id`, `external_id` (maps vendor slugs across Epoch, OpenRouter, Models.dev, LiteLLM, HF, LMArena, Artificial Analysis, SEC CIK) |
| **`EvalBenchmark`** | `data/registries/benchmarks.yaml` | `id`, `name`, `domain` (9 domains), `field_ids[]`, `blocker_ids[]`, `introduced_date`, `metric_unit` (`pct` \| `elo` \| `minutes` \| `pass_at_1` \| `fast_p` \| `usd_per_task`), `scale_min`, `scale_max`, `human_baseline`, `saturation_status` (`active` \| `approaching_ceiling` \| `saturated` \| `retired`), `contamination_risk` (`low` \| `medium` \| `high`), `construct_validity_notes`, `upstream_url` |
| **`EvalObservation`** | `data/observations/evals.jsonl` | `obs_id`, `model_id`, `benchmark_id`, `benchmark_version`, `score`, `ci_low`, `ci_high`, `harness_name`, `harness_version`, `elicitation_mode` (`zero_shot` \| `few_shot` \| `cot` \| `agent_scaffold` \| `ttc_low` \| `ttc_med` \| `ttc_high`), `inference_cost_usd_per_task`, `inference_tokens_per_task`, `source_type` (`self_reported` \| `independent` \| `reproduced`), `observed_at`, `source_id` |
| **`PricingPerformancePoint`** | `data/observations/pricing-perf.jsonl` | `model_id`, `provider_host`, `observed_at`, `price_input_per_m_usd`, `price_output_per_m_usd`, `price_cached_input_per_m_usd`, `blended_3to1_usd`, `throughput_tok_s`, `ttft_ms`, `is_dynamic_sentinel`, `source_id` |
| **`TrainingComputeRecord`** | `data/observations/compute.jsonl` | `model_id`, `training_flops_low`, `training_flops_mid`, `training_flops_high`, `training_tokens_trillions`, `hardware_type`, `chip_count_est`, `training_power_mw`, `training_cost_usd_est`, `algo_efficiency_tags[]`, `energy_joules_per_task_est`, `estimation_method`, `confidence`, `source_id` |
| **`CompositeIndexPoint`** | `data/observations/composites.jsonl` | `model_id`, `index_id` (`epoch_eci` \| `metr_horizon_50` \| `metr_horizon_80` \| `aa_intelligence` \| `lmarena_text` \| `lmarena_code`), `index_version`, `value`, `ci_low`, `ci_high`, `observed_at`, `source_id` |
| **`RealWorldImpactStudy`** | `data/observations/real-world-rcts.jsonl` | `study_id`, `study_type` (`rct_productivity` \| `clinical_trial` \| `legal_study` \| `verified_scientific_discovery` \| `enterprise_deployment`), `field_id`, `sample_size_n`, `measured_effect_pct`, `perceived_effect_pct`, `ci_low`, `ci_high`, `published_at`, `source_id`, `caveats` |
| **`PrimarySource`** | `data/observations/sources.jsonl` | `source_id`, `source_kind` (`paper` \| `model_card` \| `system_card` \| `lab_blog` \| `dataset` \| `sec_filing` \| `court_docket` \| `policy_doc` \| `rct_study`), `title`, `authors_or_org`, `published_at`, `captured_at`, `canonical_url`, `wayback_url`, `license_spdx`, `storage_mode` (`full_markdown_snapshot` \| `structured_digest_only` \| `metadata_only`), `content_sha256`, `local_path` |
| **`MilestoneEvent`** | `data/observations/milestones.jsonl` | `event_id`, `date`, `epoch_id`, `category`, `title`, `summary`, `linked_entity_ids[]`, `source_id` |

### 4.2 Training Data Universe and Scientific Field Entities (Ring 1B — 6 Entities)

| Entity | Storage File | Key Fields & Verified Extraction Notes |
| :--- | :--- | :--- |
| **`ScientificField`** | `data/registries/fields.yaml` | `id`, `name`, `openalex_field_id`, `oecd_fos_code`, `parent_group` (`stem_formal` \| `stem_physical_bio` \| `engineering_applied` \| `medicine_health` \| `social_econ_law` \| `humanities`), `formalization_score_1_5`, `rlvr_verifiability_score_1_5`, `wet_lab_physical_dependency_1_5`, `linked_benchmark_ids[]` |
| **`TrainingDataSource`** | `data/corpora/sources.yaml` | `id`, `name`, `data_wave` (`wave_1_static` \| `wave_2_curated_rlvr` \| `wave_3_behavioral_telemetry`), `source_class` (9 classes), `legal_access_tier` (`open_permissive` \| `open_access_restricted` \| `public_web_scraped` \| `commercial_licensed` \| `proprietary_first_party` \| `shadow_gray_market`), `doc_count_est`, `raw_bytes_est`, `tokens_low`, `tokens_mid`, `tokens_high`, `pre_2022_cleanroom_available`, `synthetic_contamination_pct_est`, `primary_field_ids[]`, `metadata_stats_url`, `update_cadence` |
| **`SubProviderRecord`** | `data/corpora/directories/{core-data-providers,scolary-tools}.jsonl` | Unified Tier-2 sub-provider row (`directory_source`: `core_ac_uk` \| `scolary` \| `openalex`, `external_id`, `name`, `normalized_name`, `homepage_url`, `institution_name`, `country_iso2`, `latitude`, `longitude`, `ror_id`, `opendoar_id`, `category`, `is_free`, `metadata_count`, `fulltext_count`, `doi_count`, `captured_at`).<br>**Verified CORE Schema (`16,260` records)**: Extracted deterministically from cached browser `__NEXT_DATA__.props.pageProps.initialState.dataProviders.data` (sanitizing `8,672` Null-Island `(0,0)` sentinels, `10` OOB coords & `19` HTML entities; classifying `45.3%` OJS/journal portals vs. `40.0%` institutional repos); Top-7 mega-hubs (`241.7M` meta / `14.5M` FT) enriched via official REST API v3 `GET https://api.core.ac.uk/v3/data-providers/{id}/stats`.<br>**Verified Scolary Schema (`335` tools)**: Decoded deterministically from Astro `<astro-island props>` tuple serialization (`[0, val]` / `[1, arr]` / `[0]`=`null`) across `scolary.com/category/{planning,exploring,analyzing,documenting,publishing}` yielding `{ slug, name, description, category, isFree, isOpenSource, fieldOfScience }` (`59.4%` Biology, `72.2%` free, `35.5%` open-source).<br>**Dedicated `OpenAlexFieldStat` (`openalex-field-stats.jsonl`)**: Typed flat SQL/Parquet columns covering all 26 OpenAlex fields + `unclassified` across `all_time`, `pre_2022_cleanroom` (`<2023`), and `annual` (`2010–2026`) slices with `works_total`, `works_oa`/`closed`, `works_has_fulltext`, scholarly prose counts, `best_oa_location.license` tiers, and 6-tier `oa_status` breakdowns. |
| **`OpenCorpusMix`** | `data/corpora/open-corpus-mixes.jsonl` | `mix_id`, `corpus_id` (12 reference corpora: `the-pile`, `redpajama-v1`, `redpajama-v2`, `pes2o`, `dolma`, `the-stack-v2`, `fineweb`, `fineweb-edu`, `dclm-baseline`, `common-pile-v01`, `nemotron-cc`, `olmo2-dolmino`), `version`, `release_date`, `component_label`, `component_source_id`, `field_id`, `tokens_billions`, `share_pct`, `dedup_state`, `epoch_multiplier`, `doc_count_millions`, `raw_size_gb`, `retention_pct`, `tokenizer_basis`, `license_spdx`, `source_id`, `notes` (Pass `4m` share-sum `[98.5, 101.5]` per slice + SQL view `v_open_corpus_waterfall`) |
| **`TrainingUsageEvidence`** | `data/corpora/usage-evidence.jsonl` | `evidence_id`, `org_id`, `model_id` (nullable if org-wide; union FK `models ∪ models_tier2`), `source_id`, `corpus_id`, `evidence_tier` (`E1_DISCLOSED_EXACT` \| `E2_DISCLOSED_QUALITATIVE` \| `E3_LEGAL_REGULATORY_RECORD` \| `E4_EMPIRICAL_FORENSIC` \| `E5_STRUCTURAL_ESTIMATE`), `training_stage` (`pretrain` \| `midtrain` \| `sft` \| `rlvr` \| `synthetic_seed`), `token_share_low_pct`, `token_share_high_pct` (`low <= high`), `counterparty_or_docket`, `deal_or_settlement_usd_m`, `legal_or_epistemic_status` (9-state enum), `claim_date`, `source_id_citation`, `verification_notes` (Pass `4o` union FK + `E1` quantitative floor + `E4` status quarantine + SQL view `v_training_usage_ledger`) |
| **`FieldTokenStockObservation`** | `data/corpora/field-token-stock.jsonl` | `field_id`, `source_id`, `observed_at`, `access_bucket` (6 tiers), `dedup_state` (`raw` \| `exact_dedup` \| `fuzzy_dedup` \| `quality_filtered`), `doc_count`, `avg_tokens_per_doc_prior`, `tokens_low`, `tokens_mid`, `tokens_high`, `effective_epoch_multiplier`, `estimation_method` (`measured_exact` \| `doc_count_x_avg_tokens` \| `byte_size_conversion` \| `reported_disclosed` \| `extrapolated`), `confidence`, `source_id_citation` |

### 4.3 Physical Infrastructure, Capital Markets, and Cliometrics Entities (Ring 2 — 6 Entities)

| Entity | Storage File | Key Fields & Invariants |
| :--- | :--- | :--- |
| **`DataCenterFacility`** | `data/macro/data-centers.jsonl` | `facility_id`, `name`, `owner_org_id`, `operator_org_id`, `country_iso2`, `region_state`, `status` (`operational` \| `under_construction` \| `permitted` \| `announced` \| `delayed_or_cancelled`), `power_capacity_mw`, `h100_equivalents_est`, `capex_usd_b`, `power_source_mix[]` (`grid`, `natural_gas`, `nuclear_ppa`, `nuclear_smr`, `renewables`), `water_usage_m_gal_yr`, `announced_date`, `target_online_date`, `actual_online_date`, `grid_queue_wait_years`, `zoning_friction_flag`, `source_id` |
| **`GlobalComputeSupply`** | `data/macro/chip-supply.jsonl` | `period_quarter`, `vendor_org_id`, `chip_generation`, `shipped_units_est`, `cumulative_h100_eq_millions`, `estimated_power_gw`, `implied_hardware_capex_usd_b`, `foundry_bottleneck_notes`, `source_id` |
| **`CorporateFinancialSnapshot`** | `data/macro/corporate-financials.jsonl` | `org_id`, `sec_cik`, `fiscal_period`, `filing_type` (`10-K` \| `10-Q` \| `private_disclosed`), `capex_usd_b`, `total_debt_usd_b`, `off_balance_sheet_leases_spv_usd_b`, `depreciation_amortization_usd_b`, `gpu_useful_life_years_accounting`, `free_cash_flow_usd_b`, `total_revenue_usd_b`, `ai_attributed_revenue_usd_b`, `vendor_financing_exposure_usd_b`, `top_customers_count_disclosed` (`ASC 280`), `top_customers_revenue_share_pct`, `custom_asic_substitution_share_pct`, `source_id` |
| **`EquityMarketSnapshot`** | `data/macro/equity-valuations.jsonl` | `snapshot_id`, `entity_scope` (`public_company` \| `market_index` \| `private_lab`), `org_id`, `ticker_or_index`, `period`, `market_cap_or_valuation_usd_b`, `forward_pe`, `ev_to_ebitda`, `price_to_sales_or_arr`, `shiller_cape` (1881–Present), `index_top10_concentration_pct`, `hy_credit_spread_bps`, `real_10y_yield_pct`, `capex_guidance_direction` (`raised` \| `maintained` \| `cut`), `post_earnings_reaction_pct`, `share_buybacks_usd_b`, `source_id` |
| **`StructuredFinancingDeal`** | `data/macro/structured-financing-deals.jsonl` | `deal_id`, `deal_name`, `deal_type` (`off_balance_sheet_spv` \| `circular_equity_compute_loop` \| `vendor_lease_backstop` \| `gpu_collateralized_debt` \| `depreciation_life_extension`), `sponsor_org_id`, `counterparty_orgs[]`, `spv_or_vehicle_name` (e.g., `Beignet Investor LLC`), `announced_date`, `principal_or_commitment_usd_b`, `sponsor_equity_share_pct`, `gaap_accounting_mechanism[]` (`ASC 810`/`842`/`606`/`RVG`), `on_balance_sheet_recognized_usd_b`, `off_balance_sheet_contingent_usd_b`, `economic_risk_holder_notes`, `source_id` |
| **`PolicySocialEvent`** | `data/macro/policy-social-events.jsonl` | `event_id`, `date`, `country_iso2`, `jurisdiction`, `category` (`zoning_moratorium` \| `grid_tariff_ruling` \| `community_opposition` \| `energy_ppa_deal` \| `sovereign_subsidy` \| `export_control` \| `copyright_ruling` \| `labor_agreement` \| `liability_law`), `impact_direction` (`accelerating` \| `constraining` \| `mixed`), `docket_or_statute_id`, `legal_posture`, `content_modality`, `linked_org_ids[]`, `monetary_impact_usd_m`, `summary`, `linked_facility_ids[]`, `source_id` (Pass `4p` `linked_org_ids` FK + mandatory docket/posture on `copyright_ruling` + SQL view `v_copyright_litigation_timeline`) |
| **`HistoricalTechBubble`** | `data/registries/historical-bubbles.yaml` | `bubble_id` (`uk_railways_1840s`, `electrification_1890s`, `radio_rca_1920s`, `dotcom_telecom_1995`, `genomics_2000`, `cleantech_2008`, `av_hype_2015`, `ai_cycle_2022_present`), `era_start_year`, `peak_year`, `trough_year`, `peak_capex_pct_gdp`, `asset_useful_life_years`, `buildout_to_productivity_lag_years`, `equity_drawdown_pct`, `debt_default_severity`, `investor_patience_quarters`, `red_flags_present[]`, `post_crash_infra_survival_notes`, `source_ids[]` |
| **`MacroEconomicSeries`** | `data/macro/macro-labor-series.jsonl` | `series_id`, `provider_id` (`fred` \| `bls` \| `eia` \| `imf` \| `ilostat` \| `eurostat-labor`), `country_iso2`, `metric_name` (incl. CapEx % GDP, labor share, U-3/U-6 unemployment, prime-age EPOP, manufacturing/warehousing headcount, robot density/10k, repetitive-job replacement rate), `period`, `value`, `unit`, `source_id` |

### 4.3B Embodied AI, Robotics Scaling, and Repetitive-Workspace Replacement Entities (Ring 2B — 4 Entities)

| Entity | Storage File | Key Fields & Invariants |
| :--- | :--- | :--- |
| **`RobotPlatform`** | `data/robotics/platforms.yaml` | `id`, `org_id`, `name`, `form_factor` (6 classes), `status`, `payload_kg`, `dof_total`, `hand_dof_per_hand`, `battery_runtime_hours`, `est_bom_usd`, `target_asp_usd`, `claimed_annual_production_units`, `verified_annual_shipments_units`, `human_teleop_ratio_notes`, `embodied_ai_stack`, `primary_use_cases[]` |
| **`RoboticsDeploymentSeries`** | `data/robotics/deployments.jsonl` | `record_id`, `country_iso2`, `sector`, `robot_category`, `period`, `annual_installations_units`, `operational_stock_units`, `robot_density_per_10k_workers`, `linked_org_id`, `source_id` |
| **`OccupationAutomationExposure`** | `data/robotics/occupation-exposure.jsonl` | `occ_id`, `soc_or_isco_code`, `title`, `sector_group` (8 repetitive sectors + white-collar reference), `country_iso2`, `employment_thousands`, `median_annual_wage_usd`, `cognitive_automation_exposure_0_1`, `physical_repetitive_exposure_0_1`, `moravec_dexterity_barrier_1_5`, `robot_fte_breakeven_capex_usd`, `replacement_rate_2030_{low,mid,high}_pct` (monotonic guarded), `replacement_rate_{2035,2040}_mid_pct`, `source_id` |
| **`EmbodiedAiModel`** | `data/robotics/embodied-models.jsonl` | `id`, `org_id`, `name`, `release_date`, `architecture_type`, `openness_level`, `real_world_teleop_hours_est`, `sim_hours_est`, `control_frequency_hz`, `zero_shot_eval_notes`, `source_id` |

> **Phase 5 Empirical Calibration Note (`2026-12-28`, `P5.01`–`P5.09` + Convergence `W1–W4`)**: All four Ring 2B entities above are populated live at canonical zero-gap fidelity — **`15` `robot_platforms`** (`12` `humanoid_bipedal`, `1` `humanoid_wheeled` [`galbot-g1`], `2` mature controls; `agility-robotics` SEC CIK `0002074973`), **`107` `robotics_deployments`** (`8` strictly non-pooled tracker methodologies incl. China NBS 5th Census break flag), **`64` `occupation_exposure`** (`52` physical SOCs = `51.80M` workers / `$3,175.69B` loaded + `12` white-collar controls; `63/64` Felten `AIOE` `ρ = 0.8478`, only `15-2051` honestly `null`; `64/64` `E5` TCO S-curves populated), and **`27` `embodied_models`** (`4/4` architectures incl. `3` `sim_to_real_rl`; `11 L0 / 7 L1 / 5 L2 / 3 L3 / 1 L4`; `0/27` continuous production intervention disclosure; `47/47` Phase 5 papers carry OpenAlex `CC0` citations incl. `RT-1` `4,025`). Ring 2B also completed Layer-6 SPOFs (`19/19` DAG audited & blocker-linked), `24` `physical_robotics` causal studies (`71` total `real_world_rcts`), `10` Ring 2B `claim_audits` (`48` total), `32` append-only Ring 2B `forecasts` (`88` total, `v_robotics_forecast_scorecard` = `33` rows), and `inventory:phase5` (`0 / 2,846` `unfilled_gap` across `10` domains / `498` entities) locked by Validator Pass `4ap`.

### 4.3C Software History, Digital Ownership & Post-AI SaaS Architecture Entities (Rings 2C–2D — Papers X–XI — 4 Strict Entities)

| Entity | Storage File | Key Fields & Anti-Survivorship Invariants |
| :--- | :--- | :--- |
| **`SoftwareSupplySeries`** | `data/software/supply-series.jsonl` | `.strict()` append-only annual registry census (`1948–2026+`): `record_id`, `registry_source` (15 registries incl. `wikidata`, `internet_archive`, `steam`, `github`, `npm`, `pypi`, `cargo`, `product_hunt`), `segment` (4 unified segments), `era_class`, `period`, `metric_name`, `value`, `unit`, `sampling_frame_notes`, `left_truncation_caveat`, `evidence_tier`, `source_id`. |
| **`SoftwareProductCohort`** | `data/software/product-cohort.jsonl` | `.strict()` balanced surviving/acquired/zombie/failed cohort (`240–310` products): `product_id`, `name`, `vendor_org_id`, `segment`, `business_category`, `release_year`, `era_class`, `initial/current_distribution_model`, `initial/current_monetization_model`, `ownership_revocability_tier` (`offline_perpetual` \| `drm_tethered` \| `cloud_revocable`), `pricing_shift_year/summary`, `lifecycle_status`, `failure_or_exit_year`, `failure_mechanism` (required when `failed_bankrupt`/`sunset`), `evidence_tier`, `source_ids[]`. |
| **`SaasMarketPanel`** | `data/software/saas-market-panel.jsonl` | `.strict()` append-only audited public SaaS panel (`SEC EDGAR` / BVP Cloud): `snapshot_id`, `org_id`, `ticker_or_cohort`, `period`, `era_class`, `segment`, `revenue_usd_m`, `yoy_growth_pct`, `gross_margin_pct`, `net_dollar_retention_pct`, `rule_of_40_pct`, `sm_pct_revenue`, `cac_payback_months`, `ev_ntm_revenue_multiple`, `pricing_model_type` (`per_seat` \| `hybrid_seat_usage` \| `usage_consumption` \| `outcome_based` \| `perpetual_or_oss`), `ai_pricing_shift_notes`, `evidence_tier`, `source_id`. |
| **`PostAiProductArchetype`** | `data/software/post-ai-archetypes.yaml` | `.strict()` scored `2026–2031` archetype matrix (`9` archetypes incl. `thin_ai_wrapper_crud_control` negative control): `id`, `name`, `archetype_class`, `is_negative_control`, `distribution_channel`, `monetization_and_ownership_model`, 4 scored `1–5` axes, `target_horizon_window`, `linked_rings[]`, `linked_blocker_ids[]`, `empirical_analog_product_ids[]`, `steelmanned_failure_mode`, `bull_confirmation_trigger`, `bear_falsification_trigger`, `evidence_tier`, `source_ids[]`. |

> **Phase 10 Empirical Calibration Note (`2026-12-30`, `P10.01`–`P10.10` + Waves `1–4`, `0.10.0-phase10`)**: Ring 2C is populated and zero-gap convergence certified (`content/software/README.md`, `product-cohort-and-ownership-events-catalog.md`, `10` monographs `P10.01–P10.10`, Views `#77–#80`, `bun run inventory:phase10`: **`0 / 6,488` `unfilled_gap`**, Validator Pass `4cc`, FAIR `0.10.0-phase10`): **`1,004` `software_supply_series`** (`13` registries, `54` disjoint metrics, `1948–2026`, separated via `supply_layer`), **`296` `software_product_cohort`** (`120/96/40/40`; `105` terminal deaths, `25` acquired, `32` undated zombies; `era_class = 'pre_ai'` `n = 74` carries `0` active / `0` zombie by construction and MUST NOT be used for naive survival comparisons), **`31` `v_digital_ownership_revocation_events`** (`13` EULA/shutdown + `18` statutory/judicial, **`0/31` `other-*`**), **`16` Wave 1 Ring 2C milestones** (`2017–2026`), **`569` `orgs`** (incl. `+10` Wave 1 stewards), **`651` Phase 10 sources** (`4` verbatim OSI open-cards + `647` grounded digests = `3,583/3,583 = 100.0%` global local `.md`; `253/255` OpenAlex-cited papers = `439,529` cites; Conway 1968 & Royce 1970 honestly `null`; `2` W2 lockstep license fixes on `valkey-lf-press` & `veracrypt-github`), **`10` Paper XII findings (`#101–#110`)**, and both Ring 2C→2D mechanisms promoted strictly to **`partially_observed`** (`18` `src-p10*` IDs each; `3` non-Ring-2 blockers enriched `+8` each). `saas_market_panel`, `post_ai_archetypes`, and `data.sec.gov/api/xbrl/companyfacts/` stay strictly reserved for **Phase 11 (Ring 2D · Paper XI)**.
>
> **Phase 11 Empirical Calibration Note (`2026-12-31`, `P11.01`–`P11.09` + Waves `1–4`, `0.11.0-phase11`; live repo now `0.12.0-phase12` with `67/67` tables, `87,324` rows, `87` SQL / `88` JSON views, `67` Parquet, `33,545` FTS5, `15/15` live lenses)**: Ring 2D is now populated and zero-gap convergence certified across **`65 / 67` manifest tables** (`87,105` canonical rows, `86` SQL views / `87` JSON exports, `ADAPTER_REGISTRY = 91`, `210` `prisma_logs`, unified `content/software/README.md`, `saas-panel-and-archetypes-catalog.md`, `9` monographs `P11.01–P11.09`, Views `#81–#86` + upgraded `#77`, **`bun run inventory:phase11`: `0 / 8,648` `unfilled_gap`**, Validator Pass `4cm`, FAIR `0.11.0-phase11`): **`679` `saas_market_panel`** (`283` annual + `101` `2026 10-Q` + `295` benchmark across `40` public issuers + `3` pivot tickers + `3` aggregate cohorts = `46/46` `ticker_or_cohort`, `5` exited controls, `PLTR` `n = 1` isolated, `159` `undisclosed_proprietary` NDR), **`9` `post_ai_archetypes`** (`54` balanced analogs, `12/13` blockers), **`1,204` `software_supply_series`** (`+200` `sup-p1103-*`, `15/15` registries, `4` View `#77` layers), **`31` `software_and_saas_evolution` forecasts** (`174` total across `12` domains), **`16` Wave 1 Ring 2D milestones** (`163` total), **`586` `orgs`** (`+11` W1 Ring 2D stewards), **`594` Phase 11 sources** (`0` open-cards + `594` digests = **`4,177/4,177 = 100.0%` global local `.md`**; `214/214 = 100.0%` OpenAlex w/ count+velocity = `859,595` cites incl. `5` W2 `p1103` velocity repairs; `590` SHA + `4` honest WAF-403/JS `null` SHAs; W2 `src-p1105-fsl-template` `Apache-2.0 → All-Rights-Reserved`), **Findings `#111–#119`**, **both Ring 2C→2D mechanisms promoted to `empirically_observed`** (`18` `src-p10*` + `18` `src-p11*` = `36` each), and `3` non-Ring-2 blockers enriched `+8` each (`static-data=26`, `verification=38`, `liability=54`; `ring: "2"` untouched).

### 4.4 Long-Durée Historical, Geopolitical, and Metascience Entities (Ring 3 — 6 Entities)

| Entity | Storage File | Key Fields & Invariants |
| :--- | :--- | :--- |
| **`LongWaveCycle`** | `data/history/long-waves.yaml` | `wave_id`, `wave_number`, `core_gpt_technology`, `installation_start_year`, `turning_point_year`, `deployment_end_year`, `dominant_hegemon`, `institutional_reforms_required[]`, `epistemic_social_disruption_notes`, `source_ids[]` |
| **`SovereignMacroFiscal`** | `data/history/sovereign-macro.jsonl` | `country_iso2`, `year`, `gdp_per_capita_ppp` (Maddison), `public_debt_pct_gdp` (JST/IMF), `interest_payments_pct_gdp`, `real_long_rate_pct`, `financial_crisis_flag`, `source_id` |
| **`DemographicTaxProfile`** | `data/history/demographics-fiscal.jsonl` | `country_iso2`, `year`, `working_age_share_15_64_pct` (UN WPP), `old_age_dependency_ratio`, `labor_payroll_tax_share_of_total_rev_pct` (OECD), `source_id` |
| **`DefenseGeopoliticsRecord`** | `data/geopolitics/defense-budgets.jsonl` | `country_iso2`, `year`, `military_spend_usd_b` (SIPRI), `military_spend_pct_gdp`, `ai_autonomy_defense_budget_usd_b`, `sovereign_compute_fund_usd_b`, `source_id` |
| **`SupplyChainChokepoint`** | `data/geopolitics/supply-chokepoints.yaml` | `id`, `name`, `category` (14 hardware/material/power classes), `country_iso2s[]`, `dominant_geography`, `key_monopoly_companies[]`, `upstream_dependency_ids[]` (DAG-validated SPOF graph), `top_country_concentration_pct`, `lead_time_to_diversify_years`, `estimated_global_halt_months_if_failed`, `kinetic_or_embargo_risk_level`, `natural_hazard_and_climate_risk`, `engineering_defense_and_resilience`, `notes` |
| **`MetascienceTfpSeries`** | `data/history/metascience-tfp.jsonl` | `country_iso2`, `year`, `tfp_index` (Penn World Table), `rd_spend_pct_gdp`, `researchers_per_million`, `novel_fda_nme_approvals`, `patent_cd_disruptiveness_index`, `academic_share_of_frontier_ai_pct`, `source_id` |

### 4.4B *Figures Behind* — Documentary Psychobiography & Power Network Entities (Ring 3B — 3 Strict Entities)

| Entity | Storage File | Key Fields & Goldwater-Rule Invariants |
| :--- | :--- | :--- |
| **`KeyFigure`** | `data/people/figures.yaml` | `.strict()` public-record profile: `id`, `full_name`, `birth_year`, `nationality_iso2s[]`, `cohorts[]` (7 cross-ring cohorts), `primary_org_id`, `affiliated_org_ids[]`, `education_and_mentors[]`, `formative_background_summary`, `personal_growth_trajectory`, `stated_worldview_tags[]`, `decision_style_notes`, `governance_control_notes`, `key_tension_points[]`, `dossier_path`, `primary_source_ids[]` |
| **`FigureRelationship`** | `data/people/relationships.jsonl` | `.strict()` typed network edge: `edge_id`, `source_figure_id`, `target_figure_id`, `relation_type` (8 types incl. `mentor_protege`, `cofounder`, `board_governance_conflict`, `litigation_adversary`, `capital_investor`), `start_year`, `end_year`, `tension_or_alliance`, `summary`, `source_id` |
| **`FigureStanceShift`** | `data/people/stance-shifts.jsonl` | `.strict()` revealed-preference ledger: `shift_id`, `figure_id`, `topic` (7 topics), `earlier_date`, `earlier_stated_position`, `later_date`, `later_stated_or_revealed_position`, `catalyst_event`, `revealed_action_alignment` (`consistent` \| `evolved_openly` \| `reversed_or_diverged`), `source_ids[]` |

> **Phase 6 Empirical Calibration Note (`2026-12-29`, `P6.01`–`P6.06` + Convergence `W1–W4`)**: All three Ring 3B entities above are populated live with strict Goldwater-Rule compliance and 1:1 dossier parity — **`59` `key_figures`** (`59/59` dedicated `content/people/figures/<id>.md` dossiers + `content/people/README.md`, `0` `other-industry` placeholders, `6/59` honest `birth_year: null`, `2/59` honest `affiliated_org_ids: []` [`peter-wennink`, `ren-zhengfei`], `9` W1 backfilled affiliations, `3` live-EDGAR CIKs [`paypal`, `texas-instruments`, `archer-aviation`]), **`117` `figure_relationships`** (`57/59 = 96.6%` connected, `55/57 = 96.5%` Western giant component, `2` isolates [`liang-wenfeng`, `wang-xingxing`], `0/4` China control in giant, `0` cross-West edges, `8/8` types, `3/3` polarities, `H2: mixed_conditional` `13/27 = 48.1%`), and **`81` `figure_stance_shifts`** (**`59/59 = 100.0%`** figure coverage, `37` `consistent` / `20` `evolved_openly` / `24` `reversed_or_diverged`, `academic 0/12 = 0.0%` vs. `commercial 24/69 = 34.8%`, `pooledCrossTopicHypocrisyScore: null`, `pooledAgencyVsStructureScore: null`). Backed by `14` Ring 3B `milestones`, `326` Phase 6 canonical sources (`290` `phase6-cards` targets, `2` Apache-2.0 open-cards, `23` OpenAlex `CC0` papers (`21` Phase 6 + `2` shared VLA), `5` honest WAF-403 `null` SHAs), Findings `#77–#82`, `mech-founder-concentration-governance-drift` (`+10` Phase 6 `src-p6*` IDs), SQLite views `#58–#60` (`v_figure_relationships`, `v_figure_stance_shifts`, `v_figure_agency_structure_panel`), permanent CI zero-gap inventory `bun run inventory:phase6` (`0 / 3,940` `unfilled_gap` across `7` domains / `670` entities), and Validator Passes `4aq`–`4aw`.

### 4.4C *Modular Brains, Evolutionary Recency & Cognitive Prosthetics* Entities (Ring 3C — Paper VIII — 2 Strict Entities)

| Entity | Storage File | Key Fields & Scientific-Precision Invariants |
| :--- | :--- | :--- |
| **`BrainSubsystemSpec`** | `data/cognition/brain-subsystems.yaml` | `.strict()` subsystem spec: `id`, `name`, `neuroanatomical_region`, `modality_domain` (11 domains), `evolutionary_origin_bucket` (5 buckets from `~500M yr` to `<10k yr`), `evolutionary_onset_years_ago_{low,mid,high}` (monotonic guarded), `genomic_prior_vs_lifetime_learning`, `processing_latency_ms_{low,high}`, `effective_bandwidth_bits_per_sec_est`, `metabolic_power_share_pct_est`, `closest_ai_architectural_analog`, `moravec_advantage_polarity`, `plasticity_and_counter_evidence_notes`, `source_ids[]` (`>= 1`). |
| **`HumanAiBandwidthBenchmark`** | `data/cognition/human-ai-bandwidth.jsonl` | `.strict()` append-only I/O benchmark: `obs_id`, `subsystem_id` (nullable FK), `task_or_channel_name`, `channel_category` (11 channels), `human_metric_value`, `human_metric_unit`, `human_ci_or_range_{low,high}` (guarded), `ai_comparator_model_id`, `ai_metric_value`, `ai_metric_unit`, `silicon_to_human_ratio`, `evidence_tier`, `population_or_phenomenon_notes`, `counter_evidence_and_limits`, `source_id`, `independent_source_id`. |

> **Phase 8 Empirical Calibration Note (`2026-12-30`, `P8.01`–`P8.06` + Waves `1–4`)**: Both Ring 3C entities above are populated live with strict neurobiological precision, anti-pop-science hygiene, and 1:1 catalog parity — **`12` `brain_subsystems`** (`11/11` modalities, `5/5` evolutionary buckets, `4/4` genomic-prior splits, `6/3/3` Moravec polarities, `12/12 = 100.0%` linked in `human_ai_bandwidth`, `6/12` honest `null` `bits/s` and `6/12` honest `null` non-additive metabolic `%`), and **`59` `human_ai_bandwidth` rows** (`11/11` categories, `6/6` units: `16` silicon-paired + `25` `human_only_baseline` [incl. `6` `bw-w1-sub-*` latency rows + `6` `bw-w1-bci-*` construct-separated BCI/HCI channels] + `18` `signed_rct_effect_pct` `9+/9-`). Backed by **`27` `cognitive_bandwidth_and_bci` forecasts** (`17` prereg + `10` ext, `5` balanced resolved `0.600`), **`16` Ring 3C `milestones`** (`2019–2026`), **`4/4` `ClinicalTrials.gov` BCI sponsors** in `orgs.yaml` (`350`), **`219` Phase 8 sources** (`206/206` OpenAlex `CC0`-cited papers = `564,110` cites, `13` non-paper records, `1` `CC0-1.0` verbatim open-card + `218` grounded digests = `2,613/2,613 = 100.0%` local `.md`, `1` honest WAF `null`-SHA `#4966`, `4` Pass `4bh`-quarantined works), Findings `#89–#94`, **`mech-evolutionary-recency-inverse-moravec-prosthetic`** upgraded to **`empirically_observed`** (`18` `src-p8*` IDs, `3` blockers), `3` enriched Ring `1`/`1-2` blockers (`+8` `src-p8*` IDs each), SQLite views `#67–#70` (`v_brain_subsystems`, `v_human_ai_bandwidth`, `v_cognition_inverse_moravec_panel`, `v_cognition_forecast_scorecard`), `inventory:phase8` (`0 / 2,118` `unfilled_gap`), Validator Passes `4be`–`4bk`, and FAIR `0.8.0-phase8`.

### 4.4D *Neurochemical Drives, Performative Niche Construction & Power Equilibria* Entities (Ring 3D — Paper IX — 2 Strict Entities)

| Entity | Storage File | Key Fields & Anti-Pop-Science Invariants |
| :--- | :--- | :--- |
| **`NeuromodulatoryDrive`** | `data/evolutionary-dynamics/neuromodulatory-loops.yaml` | `.strict()` circuit registry: `id`, `system_name`, `primary_neuromodulator_class` (7 classes), `evolutionary_conservation_level`, `core_computational_role`, `problem_solving_and_possession_loop_role`, `economic_and_tech_incentive_mapping`, `popular_myth_corrected` (mandatory), `prosocial_or_balancing_counter_mechanism` (mandatory), `source_ids[]` (`>= 1`). |
| **`NicheConstructionEquilibrium`** | `data/evolutionary-dynamics/niche-construction-equilibria.jsonl` | `.strict()` append-only case ledger: `case_id`, `title`, `domain_scale` (6 scales), `equilibrium_polarity` (`power_ess_lock_in` \| `cooperative_or_commons_equilibrium` \| `contested_mixed_regime`), `performative_feedback_mechanism`, `intergenerational_imitation_channel`, `dominant_strategy_description`, `empirical_indicator_summary`, `linked_ring_codes[]`, `linked_org_ids[]`, `linked_mechanism_ids[]`, `evidence_tier`, `steelmanned_counter_explanation`, `falsification_condition`, `source_ids[]` (`>= 1`). |

> **Phase 9 Empirical Calibration Note (`2026-12-30`, `P9.01`–`P9.06` + Waves `1–4`)**: Both Ring 3D entities above are populated live with strict anti-pop-science, Goldwater-Rule, and Two-Layer Accountability Separation hygiene — **`10` `neuromodulatory_loops`** (`7/7` classes, `4/4` conservation tiers `2/5/1/2`, `60` circuit-source edges, `0` unreferenced), **`21` `niche_construction_equilibria`** (`7/7/7` polarities, `6/6` scales, `18/18` full-factorial cells, **`15/15` modern institutional cases org-linked** + `6/6` biological/cultural `[]`), **`16` Wave 1 Ring 3D `milestones`** (`2017–2024`), **`357` `orgs`** (incl. `+7` stewards), **`28` `power_equilibria_and_coordination` forecasts** (`18` prereg + `10` ext, `5` balanced resolved `0.400`), **`319` Phase 9 sources** (`308/308` OpenAlex = **`969,517`** cumulative cites + `11` non-paper; `317` `.cache/raw/` SHA-verified + `2` honest WAF-403 `null` SHAs `ca-sb53-2025` & `mc-38597`; `319/319` `structured_digest_only` digests), **`6` Paper XII findings (`#95–#100`)**, **`mech-performative-niche-construction-power-ess`** upgraded to **`empirically_observed`** (`18` `src-p9*` IDs, `4` blockers), **CI-locked zero-gap inventory** `bun run inventory:phase9` (`0 / 2,499` `unfilled_gap` across `7` domains / `419` entities), consolidated **Validator Pass `4br`**, and **FAIR `0.9.0-phase9`**.

### 4.5 Bottlenecks, Trajectories, Security Audits, and Epistemic Entities (Ring 4 — 6 Entities)

| Entity | Storage File | Key Fields & Invariants |
| :--- | :--- | :--- |
| **`ProgressBlocker`** | `data/registries/blockers.yaml` | `blocker_id`, `name`, `ring` (`1`–`3`), `mechanism`, `affected_field_ids[]`, `tracking_metric_ids[]`, `current_severity_1_5`, `bull_falsification_trigger` (what proves blocker solved), `bear_confirmation_trigger` (what confirms persistent wall), `source_ids[]` |
| **`RegimeHypothesis`** | `data/registries/regimes.yaml` | `regime_id` (`regime_a_fast_rsi` \| `regime_b_jagged_tool_ai` \| `regime_c_multi_wave_scurves` \| `regime_d_physical_institutional_saturation` \| `regime_e_bubble_reset_digestion`), `horizon_years`, `core_thesis`, `sovereign_floor_interaction`, `confirming_signals_by_year` (`2027`, `2030`, `2035`, `2040`), `falsifying_signals_by_year` |
| **`ClaimAuditRecord`** | `data/audits/claim-audits.jsonl` | `claim_id`, `issuer_org_id`, `issuer_role`, `published_at`, `claim_type` (`benchmark` \| `timeline_forecast` \| `economic_impact` \| `safety_rsp` \| `data_disclosure`), `claim_verbatim_or_summary`, `target_date`, `self_reported_value`, `independent_value`, `hype_delta`, `verification_status` (`verified` \| `partially_verified` \| `inflated_or_cherrypicked` \| `unverifiable` \| `falsified` \| `pending`), `methodology_caveats[]`, `source_id` |
| **`SecurityThreatAudit`** | `data/audits/security-audits.jsonl` | `audit_id`, `security_domain` (8 defensive threat domains: cyber, agentic injection, poisoning, weight proliferation, CBRN uplift, identity fraud, military/escalation, alignment/AI control), `evaluator_name`, `target_system`, `eval_framework`, `empirical_metric_name`/`value`/`unit`, `defensive_countermeasure_maturity`, `real_world_incident_confirmed`, `evidence_tier`, `regulatory_capture_or_hype_notes`, `source_id` (`.strict()` rejects raw exploit/jailbreak/CBRN payload fields) |
| **`ForecastEntry`** | `data/audits/forecasts.jsonl` | `forecast_id`, `forecaster_type` (`ai_research_preregistered` \| `frontier_lab` \| `metaculus_community` \| `economist_consensus`), `question_text`, `resolution_metric_id`, `resolution_threshold`, `resolution_date`, `registered_at`, `git_commit_or_doi_anchor`, `probability_0_to_1`, `outcome_resolved` (`null` \| `0` \| `1`), `brier_score`, `log_loss` |
| **`PrismaScreeningLog`** | `data/audits/prisma-logs.jsonl` | `sweep_id`, `paper_id`, `executed_at`, `databases_queried[]`, `search_query_exact`, `n_identified`, `n_deduplicated`, `n_screened`, `n_excluded_by_reason{}`, `n_included`, `git_sha` |

### 4.6 Cross-Domain Synthesis and Living Verdict Entities (Ring X — Paper XII — 2 Strict Entities)

| Entity | Storage File | Key Fields & Cross-Ring Invariants |
| :--- | :--- | :--- |
| **`CrossRingMechanism`** | `data/synthesis/mechanisms.yaml` | `.strict()` typed causal loop: `id`, `name`, `loop_polarity` (`reinforcing` \| `balancing` \| `threshold_phase_shift`), `source_rings[]`, `target_rings[]` (mechanically enforces `>= 2` distinct rings), `linked_paper_ids[]` (`>= 2` distinct papers), `mechanism_summary`, `transmission_channel`, `quantified_elasticity_or_threshold`, `linked_blocker_ids[]`, `favors_regime_ids[]`, `opposes_regime_ids[]`, `counter_mechanism_notes`, `empirical_status`, `source_ids[]` |
| **`SynthesisFinding`** | `data/synthesis/findings.jsonl` | `.strict()` append-only living verdict ledger: `finding_id`, `recorded_at`, `step_id`, `finding_kind` (`empirical_law` \| `breakthrough_discovery` \| `falsified_myth` \| `cross_ring_paradox` \| `methodological_artifact` \| `policy_or_macro_verdict`), `title`, `rings[]`, `paper_ids[]`, `evidence_tier`, `confidence_level`, `headline_claim`, `quantitative_effect_summary`, `baseline_or_prior_refuted`, `counter_evidence_and_limits`, `falsification_trigger`, `linked_mechanism_ids[]`, `linked_blocker_ids[]`, `linked_regime_ids[]`, `source_ids[]` (`>= 1` required) |

### 4.7 Research Methodology and Autonomous Meta-Science Entities (Ring M — Paper XIII — 4 Strict Zero-PII Entities)

| Entity | Storage File | Key Fields & Zero-PII / Monotonic Invariants |
| :--- | :--- | :--- |
| **`MethodologySession`** | `data/methodology/sessions.jsonl` | `.strict()` append-only sanitized session record: hashed `session_id` (`/^sess-[0-9a-f]{12,16}$/`), `track_type` (`interactive_co_design` \| `autonomous_plan` \| `autonomous_implement` \| `convergence_wave` \| `redteam_audit_plan` \| `redteam_fix` \| `subagent_delegated` \| `maintenance_debug`), `phase_number`, `step_or_round_id`, `started_at`/`ended_at`, `wall_clock_seconds`, `active_agentic_seconds` + `60s`/`300s` sensitivity bounds, `llm_inference_seconds`, `tool_execution_seconds`, `idle_excluded_seconds`, turn/tool/subagent counts, `models_used[]`, token counts & `cache_hit_ratio_0_to_1`, `api_cost_proxy_usd_{low,mid,high}`, `git_commits_produced`, `outcome_status`, `telemetry_origin`, `notes` (mechanical zero-PII guard rejects local paths, emails, raw prompt markers, secrets). |
| **`MethodologyPhaseMetric`** | `data/methodology/phase-metrics.jsonl` | `.strict()` append-only phase rollup frozen at `phase12_initial` and `phase13_pre_squash_final`: `snapshot_id`, `freeze_tag`, `phase_number`, `ring_codes[]`, `steps_planned`/`steps_completed`, calendar span, active hours split by track (`interactive`, `autonomous_plan`, `autonomous_implement`, `convergence`, `redteam`, `subagent`, `total_active_agentic_hours`), wall/idle hours, session counts, token sums, `api_cost_proxy_usd_mid`, red-team & defect counts, convergence cells/`unfilled_gaps`, cumulative repo growth (`rows`, `tables`, `sources`, `sha_verified`, `tests`, `dossier_words`). |
| **`MethodologyDecision`** | `data/methodology/decisions.yaml` | `.strict()` curated editorial chronology (`SPEC v1.0 → v1.10+`): `decision_id`, `recorded_at`, `spec_version`, `category`, `initiator`, `title`, `trigger_context`, `decision_taken`, `alternatives_rejected`, `measurable_impact`, `linked_paper_ids[]`, `linked_phase_numbers[]`, `git_anchor_short` (zero-PII enforced). |
| **`MethodologyQualityAudit`** | `data/methodology/quality-audits.jsonl` | `.strict()` append-only audit log for convergence waves, red-team rounds, PRISMA sweeps, validator milestones & clean-room checks: `audit_id`, `phase_number`, `audit_kind`, `round_or_wave_number`, `executed_at`, `checks_or_cells_evaluated`, `defects_found_total` (`=== critical_high + medium_low`), `defects_fixed` (`<= found`), `remaining_unfilled_gaps`, `root_cause_categories[]`, `ci_tests_passing`, `ci_assertions_passing`, `notes` (zero-PII enforced). |

---

## 5. Master Catalog of Evaluations and Ecological Ground Truth

Every benchmark score is stored as an immutable multi-observation record (`EvalObservation`) preserving harness, reasoning effort, cost per task, and `self_reported` vs. `independent` provenance. Benchmarks are grouped into **9 capability domains** plus an **Ecological Validity Ground-Truth Track**.

### 5.1 Domain 1 — Historical and Saturated Lineage (2017–2024 Baselines)

| Benchmark | Primary Metric | Era / Status | Purpose in Meta-Analysis |
| :--- | :--- | :--- | :--- |
| **GLUE / SuperGLUE** | Accuracy / Macro-F1 | 2018–2021 (`saturated`) | Epoch 0→1 anchor (BERT, RoBERTa, T5, DeBERTa). |
| **SQuAD 2.0** | Exact Match / F1 | 2018–2021 (`saturated`) | Reading comprehension saturation curve. |
| **HellaSwag / WinoGrande / ARC-Challenge** | 0/few-shot Acc | 2019–2023 (`saturated`) | Early commonsense scaling curves (GPT-2 → GPT-4). |
| **MMLU** | 5-shot / 0-shot Acc | 2020–2024 (`saturated`) | Cross-era general knowledge bridge & saturation half-life. |
| **GSM8K / MATH** | Pass@1 Acc | 2021–2024 (`saturated`) | Pre-RLVR vs. post-RLVR math saturation wave. |
| **HumanEval / MBPP** | Pass@1 | 2021–2024 (`saturated`) | Function-level code synthesis baseline (Codex → Claude 3.5). |
| **BIG-Bench Hard (BBH) / MT-Bench** | Acc / Judge 1–10 | 2022–2024 (`saturated`) | Emergence & RLHF chat-preference inflection anchor. |

### 5.2 Domain 2 — Frontier Reasoning, Mathematics, and Science

| Benchmark | Linked Scientific Field(s) | Status | Construct Validity & Caveats |
| :--- | :--- | :--- | :--- |
| **GPQA Diamond** | Physics, Chemistry, Biology | `approaching_ceiling` | PhD-level multiple-choice science; sensitive to CoT/test-time compute. |
| **MMLU-Pro** | Multi-field Academic | `approaching_ceiling` | 10-option hardened successor to MMLU. |
| **AIME (2024 / 2025 / 2026)** | Mathematics | `approaching_ceiling` | Olympiad competition math; small `N=30` yields high variance—track CIs. |
| **FrontierMath (Tiers 1–4)** | Mathematics | `active` | Private holdout research-level mathematics (Epoch AI); resists contamination. |
| **PutnamBench** | Formal Mathematics | `active` | Formal proof synthesis (Lean 4 / Isabelle / Coq) — pure RLVR verifiable. |
| **Humanity's Last Exam (HLE)** | Cross-Disciplinary Science | `active` | Expert-authored multi-field questions; high ceiling, requires private split check. |
| **SciCode / LAB-Bench / ChemBench** | Physics, Biology, Chemistry | `active` | Scientific coding and wet-lab protocol reasoning (non-physical text proxy). |
| **SimpleQA** | Factual Calibration | `active` | Short-form factuality and hallucination calibration without web search. |

### 5.3 Domain 3 — Coding and Autonomous Software Engineering

| Benchmark | Linked Field | Status | Construct Validity & Caveats |
| :--- | :--- | :--- | :--- |
| **SWE-bench Verified** | Software Engineering / Code | `approaching_ceiling` | 500 verified Python GitHub issues; heavily sensitive to agent scaffold & test-time retries. |
| **SWE-bench Multilingual / Pro** | Software Engineering / Code | `active` | Multi-language, harder, lower-contamination successor suites. |
| **LiveCodeBench** | Algorithms / Code | `active` | Continuously refreshed competitive coding — primary contamination control. |
| **Aider Polyglot / BigCodeBench** | Software Engineering / Code | `active` | Multi-language code editing and library-heavy practical coding. |
| **Terminal-Bench** | Systems / DevOps / CLI | `active` | Real shell/container environment engineering (`tbench.ai`). |
| **BrowseComp / GAIA / τ-bench (τ²)** | Agentic Tool Use | `active` | Multi-step web research, policy-constrained tool workflows, and `pass^k` consistency. |

### 5.4 Domain 4 — Computer-Use and GUI Autonomy (Wave 3 Tracking)

| Benchmark | Target Environment | Status | Why Critical for Wave 3 Analysis |
| :--- | :--- | :--- | :--- |
| **OSWorld / OSWorld-Verified** | Live Ubuntu Desktop VM | `active` | Gold-standard cross-app OS control; `-Verified` removes broken env grading bugs. |
| **WindowsAgentArena** | Windows Desktop | `active` | Tracks enterprise Windows desktop workflow generalizability. |
| **WebArena / VisualWebArena** | Self-Hosted Realistic Web Apps | `active` | End-to-end e-commerce, GitLab, Reddit, and CMS web workflows. |
| **AndroidWorld / ScreenSpot-Pro** | Mobile OS & High-Res GUI Grounding | `active` | Precise pixel/element grounding across professional desktop software (CAD, IDEs, Excel). |
| **Mind2Web / WorkArena** | Enterprise SaaS (ServiceNow, etc.) | `active` | Enterprise knowledge-worker workflow reliability proxy. |

### 5.5 Domain 5 — AI R&D and Recursive Self-Improvement (RSI) Proxies

| Benchmark | Maintainer | Status | Construct Validity Distinction |
| :--- | :--- | :--- | :--- |
| **RE-Bench** | METR | `active` | Open-ended 2-hr vs. 8-hr ML R&D tasks directly benchmarked against human ML experts. |
| **PaperBench** | OpenAI | `active` | Replicating ICML spotlight/oral papers from scratch — tests *reproduction*, not *novel invention*. |
| **MLE-bench** | OpenAI | `active` | Real-world Kaggle ML engineering medals (EDA, feature engineering, training). |
| **KernelBench** | Stanford | `active` | Writing correct, hardware-optimal CUDA/Triton GPU kernels (`fast_p` speedup metric). |
| **RSI-Bench / RSI-Exam** | Independent / Scale / Frontier | `active` | Direct tests of self-improvement sub-loops (data curation, training scripts, arch tuning). |
| **MLAgentBench / ScienceAgentBench** | Academic | `active` | Automated experimentation and scientific data-driven discovery pipelines. |

### 5.6 Domain 6 — Fluid and Contamination-Resistant Intelligence

| Benchmark | Status | Role in Meta-Analysis |
| :--- | :--- | :--- |
| **ARC-AGI-1 / ARC-AGI-2** | `active` | Novel abstract visual-symbolic reasoning outside training distribution; publishes **cost-per-task efficiency curves**. |
| **LiveBench (1.0 / 2.0)** | `active` | Monthly-refreshed contamination-free suite across reasoning, coding, math, data analysis. |
| **SimpleBench** | `active` | Spatio-temporal/social commonsense holdout measuring gap between benchmark memorization and human intuition. |

### 5.7 Domain 7 — Multimodal, Vision, and Long-Context

| Benchmark | Status | Role in Meta-Analysis |
| :--- | :--- | :--- |
| **MMMU / MMMU-Pro / MathVista** | `active` | College-level multimodal diagram, chart, and scientific visual reasoning. |
| **Video-MME** | `active` | Long-form temporal video comprehension (critical for Wave 3 screen-stream agents like Skydive). |
| **RULER / MRCR / Fiction.liveBench** | `active` | Measures **effective context window at 95% accuracy** vs. advertised marketing context length. |

### 5.8 Domain 8 — Human Preference and Cross-Era Longitudinal Composites

| Composite / Arena | Maintainer | Role in Meta-Analysis |
| :--- | :--- | :--- |
| **Epoch Capabilities Index (ECI)** | Epoch AI | Bayesian IRT latent capability scale unifying saturated & active benchmarks (`epoch-research/eci-public`). |
| **METR Autonomous Task Time Horizon (50% & 80%)** | METR | Logistic MLE mapping agent success against human completion minutes (`METR/eval-analysis-public`, `cross-domain-horizon`). |
| **LMArena (Text, Coding, Vision, Hard Prompts)** | LMSYS / LMArena | Crowdsourced blind pairwise Bradley-Terry Elo (`lmarena-ai/leaderboard-dataset`); track style/length bias caveats. |
| **Artificial Analysis Intelligence Index** | Artificial Analysis | Independent multi-domain composite (strictly version-pinned by major version, e.g., `v5.1`). |

### 5.9 Domain 9 — AI Security, Adversarial Robustness, and Frontier Risk (6-Domain Audit Pillar)

| Benchmark / Audit Domain | Linked Field / Schema | Role in Meta-Analysis |
| :--- | :--- | :--- |
| **Cybench / CyberSecEval / DARPA AIxCC** | Cybersecurity (`cyber_offense_defense`) | Autonomous CTF exploitation, zero-day discovery, and offensive vs. defensive patching asymmetry (testing cyber-insurability ceilings). |
| **OWASP Agentic Top 10 / MITRE ATLAS / AgentDojo** | Computer Use & Code (`agentic_prompt_injection`, `data_poisoning_supply_chain`) | Indirect prompt injection ("Confused Deputy / Lethal Trifecta" hijacking Wave 3 desktop/MCP agents), pre-training/RAG poisoning, and sleeper backdoors. |
| **RAND SL1–SL5 & Proliferation Audits** | Security & Open Weights (`weight_security_proliferation`) | Nation-state weight exfiltration defenses, API distillation/extraction moat erosion, and abliteration/fine-tuning stripping refusal guards once open weights cross Lag 1–2. |
| **HarmBench / StrongREJECT / WMDP / ASL-3 Uplift** | Biosecurity / Safety (`cbrn_dual_use_uplift`) | Independent UK AISI / US CAISI / RAND dual-use uplift evals vs. web-search baselines, IBBIS DNA screening, tacit wet-lab bottlenecks, and regulatory-capture audits. |
| **METR Autonomy / Apollo Scheming / AI Control** | Alignment & Control (`alignment_control_integrity`) | Empirical RLVR reward hacking (test-cheating), sandbagging, scheming evals, and Redwood AI Control protocols — grounded strictly in reproducible tests, zero sci-fi. |
| **Identity, Deepfake & Military Escalation Audits** | Sociology & Defense (`identity_fraud_cognitive_warfare`, `autonomous_military_escalation`) | Real-time voice/video KYC bypass, C2PA verification taxes, and autonomous military drone/C2 decision-window compression. |

### 5.10 Ecological Validity Ground-Truth Track (`RealWorldImpactStudy`)

Synthetic benchmarks alone cannot validate real-world impact. We explicitly track three empirical ground-truth series:
1. **Controlled Productivity RCTs**: e.g., METR's 2025 Early/Late OSS Developer RCTs (crucially measuring **perceived vs. actual wall-clock speedup**), clinical diagnostic RCTs, legal contract-review RCTs, and enterprise customer-support studies.
2. **Verified Frontier Scientific Discoveries**: Peer-reviewed novel mathematical proofs, experimentally synthesized novel materials, clinically validated drug candidates, or novel algorithms strictly distinguished from *reproducing known literature*.
3. **Enterprise Autonomous Reliability Audits**: Production failure rates, human-takeover rates, and error-recovery costs in real corporate workflows.

---

## 6. Master Catalog of Quantitative Metrics, Growth Accounting, and Statistical Models

### 6.1 Family 1 — 4-Factor Growth Accounting and Biological Baseline

Decompose observed latent capability growth $\Delta \theta_t$ across four orthogonal factors:

$$\Delta \theta_t \approx \beta_C \Delta \log C_{\text{train}} + \beta_A \Delta \log A_{\text{algo}} + \beta_D \Delta \log D_{\text{eff}} + \beta_T \Delta \log C_{\text{test-time}} + \epsilon_t$$

- **Physical Compute Scaling ($C_{\text{train}}$)**: Pre-training FLOPs, cluster H100-equivalents, training MW, and training CapEx.
- **Algorithmic Efficiency Multiplier ($A_{\text{algo}}$)**: Effective compute reduction per year required to hit constant loss/capability (via MoE sparsity, FlashAttention, MLA/GQA, FP8/FP4 quantization, Chinchilla-optimal data scaling, distillation).
- **Effective Data and Telemetry ($D_{\text{eff}}$)**: Deduplicated, quality-filtered tokens + multi-epoch upsampling + RLVR trajectories + Wave 3 behavioral sequences.
- **Test-Time Compute ($C_{\text{test-time}}$)**: Inference-time reasoning tokens, search rollouts, and agent scaffold compute per task.
- **Biological Efficiency Baseline (Nature/Science Reference Anchor)**:
  - *Sample Efficiency Ratio*: $\text{Tokens}_{\text{model}} / \text{Tokens}_{\text{human childhood}}$ (~100M–1B linguistic words by adolescence, currently a $10^4\times$–$10^5\times$ learning-efficiency gap).
  - *Energy Efficiency Ratio*: $\text{Joules}_{\text{model per task}} / \text{Joules}_{\text{human brain}}$ (anchored to the ~20W human biological power envelope).

### 6.2 Family 2 — Psychometric Latent Capability and Structural-Break Statistics

- **Bayesian 2PL Item Response Theory (IRT)**: Extending `epoch-research/eci-public` via PyMC/ArviZ MCMC:
  $$P(\text{score}_{m,b}) = \sigma\bigl(\alpha_b (\theta_m - \delta_b)\bigr)$$
  estimating model latent capability $\theta_m$ (with 95% credible intervals), benchmark difficulty $\delta_b$, and discrimination $\alpha_b$ across 2017–Present without averaging raw percentages.
- **Piecewise Changepoint / Structural-Break Tests**: Bayesian changepoint models and Chow F-tests to empirically test whether Epoch 3–4 shifts (e.g., RLVR/o1/R1 or Wave 3 computer use) altered the slope of $\theta_t$ vs. smooth trend continuation.
- **METR Task Horizon Doubling Time**: Months required for the 50% and 80% autonomous task-completion horizon (in human-equivalent minutes) to double.
- **Benchmark Saturation Half-Life**: Months from benchmark release until frontier scores cross 90% of ceiling/human baseline.

### 6.3 Family 3 — Compute-Normalized Economics and Proliferation Curves

- **Blended API Price (3:1 Input:Output)**: `0.75 * price_input_per_m + 0.25 * price_output_per_m` (USD per million tokens).
- **Compute-Normalized Capability Curve**: Plotting `score` against **total inference cost (USD) and estimated inference FLOPs per task** — preventing invalid comparisons between a 500-token baseline and a 100k-token test-time-compute run.
- **Cost-for-Constant-Capability Deflation Rate**: Annualized percentage drop in USD/M tokens (and USD/task) required to achieve a fixed capability threshold (e.g., GPT-4 2023 parity or ECI = 130).
- **3-Stage Consumer-Hardware Proliferation Lag**:
  1. *Lag 1 (Closed → Open-Weight)*: Months from a closed frontier capability threshold to L1/L2 open-weight parity (audited `P2.15` U-curve: `13.2 mo` at `ECI 120` → **`4.3–5.7 mo` trough** at `ECI 135–140` [`DeepSeek-R1`] → **`6.7–8.0 mo`** at `ECI 145–160` in `2026` as closed-vs-open gap re-widened from `-5.56` to `-16.17 ECI` [`-18.50` OSI-permissive] alongside a full-population `N=410` HF Hub W-shaped license cycle `91.7% [2020] → 35.3% [2023] → 72.7% [2025] → 66.0% [2026]`; exact `safetensors.total` backfills sharpen Lag 2 to `9.3–14.7 mo` total through `ECI 155` on `24–32 GB` GPUs via `Meta Muse Glimmer 1.5 29.78B`).
  2. *Lag 2 (Open-Weight → Local Consumer Hardware)*: Months until the same capability runs locally on a single consumer GPU (`24–32 GB` VRAM, `params_total_b <= 36B` @ Q4) or prosumer unified-memory workstation (`64–128 GB` RAM, `params_total_b <= 125B` @ Q4) — gated strictly by **total parameter count** (excluding `671B–2,800B` MoEs regardless of small active params), adding **`5.1–12.5` additional months** (`12.2–19.2` mo total closed → local) while simultaneously measuring **closed API margin commoditization** and **dual-use security proliferation**.
- **Active-Parameter Efficiency & Effective Context Ratio**: $\theta_m / \log_{10}(\text{params}_{\text{active}})$ and `effective_context_95pct / advertised_context_window`.

### 6.4 Family 4 — Corpus Supply and Scientific Field Variance Decomposition

- **Hierarchical Partial Variance Decomposition (Mixed-Effects Model)**:
  $$\text{Capability}_{m,d} \sim \text{PretrainCompute}_m + \text{TestTimeCompute}_m + \log(\text{EffectiveTokens}_{m,d}) + \text{Formalization}_d + \text{Verifiability}_d + \text{ContamRisk}_{b,t} + u_m + u_d + \epsilon$$
  with explicit sensitivity sweeps across `tokens_low`, `tokens_mid`, and `tokens_high`.
- **Open-vs-Paywalled/Shadow Share**: Ratio of permissively licensed tokens to total global digital stock per scientific field.
- **Domain Capability Readiness Index**: Composite rank combining deduplicated token supply, structural formalization (1–5), and RLVR automated verifiability (1–5), directly tested against empirical benchmark trajectories.
- **AI-Slopification & Bot-Internet Indices**:
  - `synthetic_contamination_pct`: Estimated share of newly uploaded text, code, books, images, music, or papers generated by AI post-Nov-2022 per modality.
  - `pre_2022_cleanroom_ratio`: Share of a training mixture anchored in pre-Nov-2022 "low-background" human corpora vs. post-2022 web crawls.
  - `bot_vs_human_traffic_pct` & `ai_crawler_share_pct`: Automated vs. human web traffic share and AI scraper/agent share (`Cloudflare Radar`, `Imperva`).
  - `human_qa_influx_index`: Rolling rate of fresh human-authored technical Q&A and open-source tutorials (e.g., Stack Exchange posting volume vs. 2021 baseline).

### 6.5 Family 5 — Infrastructure, Debt, Tech-Bubble Red Flags, and Labor-Demand Metrics

- **AI CapEx Share of GDP**: Annualized global and US AI infrastructure CapEx divided by nominal GDP — directly benchmarked against historical peaks (1840s UK Railways ~4–6% GDP; 1995–2001 US Telecom ~1.5% GDP).
- **GPU Depreciation Breakeven Ratio**:
  $$\text{Breakeven Gap} = \frac{\text{Cumulative Active AI CapEx}}{\text{Economic Useful Life (3–6 yr)}} - \text{Annual Incremental AI Net Gross Profit}$$
  quantifying the sharp contrast between **3–6 year depreciating silicon** and **30–50 year rail/dark-fiber infrastructure**.
- **CapEx-to-AI-Revenue Multiple & Adjusted Leverage**: `(On-Balance-Sheet Debt + Off-Balance-Sheet Leases/SPVs) / EBITDA` and hyperscaler Free Cash Flow (FCF) conversion compression.
- **Circular / Vendor-Financing Concentration Ratio**: Estimated fraction of lab revenue or cloud backlog funded via equity, credit guarantees, or compute credits from the upstream cloud/chip vendor itself.
- **Grid-to-Silicon Lead-Time Gap**: Median years in utility transmission interconnection queues (`LBNL Queued Up`) divided by GPU architectural generation cycle (~1.5–2 yr).
- **Investor Patience Clock**: Consecutive quarters of rising CapEx and flat/falling ROIC relative to historical GPT bubble turning points.
- **Automation-Demand Stress Indicators**: Acemoglu–Restrepo task-displacement vs. task-reinstatement ratio, labor share of GDP, entry-level white-collar hiring share, and Jevons demand-elasticity estimates.

### 6.6 Family 6 — Long-Durée Sovereign, Defense, Demographic, and Metascience Ratios

- **Sovereign Fiscal Headroom Index**: Public Debt/GDP × real interest rate vs. labor/payroll tax dependency (% of OECD government revenue).
- **Sovereign Defense Floor Ratio**: `(Sovereign Defense AI + State Compute Subsidies) / Private Frontier Training CapEx` — measuring how much state national-security demand cushions a private-market capital pullback.
- **Academic vs. Industry Frontier Share**: Percentage of Tier-1 / Epoch Notable AI models produced by universities vs. commercial labs over time.
- **Metascience R&D Yield**: Total Factor Productivity (TFP) growth and novel peer-reviewed discoveries per billion inflation-adjusted R&D dollars.

### 6.7 Family 7 — Measurement Validity and Anti-Hype Audit Metrics

- **Selective Reporting ("File-Drawer") Bias Index**: For each major model release, the fraction of standard active domain benchmarks *omitted* from the launch card/blog relative to the model's peer cohort, tested for asymmetry against independent evaluations.
- **Self-Reported vs. Independent Divergence (`Δ_hype`)**: $\text{Score}_{\text{self-reported}} - \text{Score}_{\text{independent baseline}}$ on identical benchmark versions.
- **Scaffold & Compute Inflation Ratio**: Ratio of score gain (and dollar cost) achieved via proprietary agent scaffolds or `best-of-N` test-time search over standardized single-pass `pass@1`.
- **Compounding Multi-Step Reliability (`pass^k` / Horizon Decay)**: For an $n$-step unverified computer-use or enterprise workflow with per-step reliability $p$, end-to-end success decays as $p^n$ (e.g., $0.95^{50} = 7.7\%$ unless cheap verifiable rollback exists).
- **Contamination / Holdout Drop**: Score difference between public static benchmarks and private/live holdouts (e.g., `LiveCodeBench`, `FrontierMath`, `ARC-AGI-2` private).
- **RCT Reality Gap**: Difference between perceived/benchmark-predicted productivity gains and measured wall-clock outcomes in human RCTs.

### 6.8 Family 8 — Proper Forecasting Scoring Rules

All pre-registered forecasts (`ForecastEntry`) — whether from frontier labs, Metaculus, economists, or `ai-research`'s own models — are scored identically upon resolution:
- **Brier Score**: $\text{BS} = \frac{1}{N}\sum_{i=1}^{N}(p_i - o_i)^2$ (lower is better; 0.25 = random coin flip).
- **Logarithmic Loss**: $\text{LogLoss} = -\frac{1}{N}\sum_{i=1}^{N}\bigl[o_i\ln(p_i) + (1-o_i)\ln(1-p_i)\bigr]$.
- **Calibration Reliability Curve**: Predicted probability deciles plotted against empirical realization rates.

---

## 7. Training Data Universe, Three Data Waves, and Scientific Field Analysis

### 7.1 The Three Waves of AI Training Data

| Wave | Era & Status | Primary Modalities & Sources | Structural Ceiling / Bottleneck |
| :--- | :--- | :--- | :--- |
| **Wave 1: Static Digital Humanity** | 2017–2025 (**Largely Exhausted**) | Open web (Common Crawl ~300B+ pages), public code forges (GitHub/GitLab/Software Heritage), scholarly papers (arXiv, PubMed/PMC, CORE, OpenAlex), digitized books/catalogs & shadow libraries, Wikipedia, Reddit, Stack Exchange, public image/audio/video. Epoch AI estimates total effective high-quality public human text stock at **~300 trillion tokens** (90% CI: 100T–1,000T). | Finite stock of human-written public text; rising `robots.txt` / licensing walls (Data Provenance Initiative); diminishing returns to multi-epoch repetition. |
| **Wave 2: Curated, Licensed, and Verifiable RLVR / Synthetic Data** | 2024–Present (**Active Frontier**) | Classifier-filtered educational web (FineWeb-Edu, Dolma, Nemotron-CC), commercial publisher deals (Reddit, Stack Overflow, Springer, Wiley, News Corp, FT), paid human expert annotation (Scale/Surge/Mercor), and **RLVR synthetic rollouts** verified by compilers, unit tests, Lean proof assistants, and CTF sandboxes. | **Verifiable vs. Non-Verifiable Boundary**: Synthetic self-play escapes model collapse (Shumailov et al., *Nature* 2024) *only* where an objective ground-truth verifier exists; open-ended non-verifiable synthetic data degrades distribution tails. |
| **Wave 3: Human Procedural, Computer-Use, and Embodied Telemetry** | 2025–2030+ (**Emerging Race**) | OS-level live screen video + audio + DOM/accessibility trees + cursor/keyboard trajectories + human-in-the-loop takeover corrections captured via desktop computer-use apps — notably **OpenAI Skydive** (launched Dec 2026 inside ChatGPT desktop), **Anthropic Claude Computer Use**, Google, and Meta desktop/OS agents — plus IDE agent traces and robotics teleoperation. | **Three Hard Frictions**: (1) **Enterprise Privacy Wall** (GDPR/HIPAA/SOC2/corporate MDM blocks screen telemetry on high-value enterprise desktops, biasing data toward consumer workflows); (2) **Compounding `p^n` Step Decay** on irreversible OS actions; (3) **Moravec's Paradox 2.0** (wet-lab, clinical, and physical instrumentation cannot be scraped from screens). |

### 7.2 Segregation Taxonomy (9 Source Classes × 6 Legal/Access Tiers)

Every entry in `data/corpora/sources.yaml` is segregated cleanly across two orthogonal axes:

**Nine Source Classes**:
1. **Open Scholarly Aggregators and Preprints**: OpenAlex (~301.5M total works / ~251.6M scholarly prose works, only ~11.1% permissively licensed, CC0 API), **CORE** (`core.ac.uk` — ~403M unique works, ~226M free full-text papers, **16,260 direct institutional data providers**), arXiv (`3.32M` submissions; `396k` in `2026`), PubMed (`41.6M`) / PMC (`12.9M` total / `8.51M` OA), bioRxiv/medRxiv/ChemRxiv (`476k` unique), S2ORC / peS2o (~47B–100B+ tokens), BASE (~350M docs baseline), Zenodo (`8.19M`), DOAJ (`14.25M`), HAL (`4.80M`), OpenAIRE (`242.8M`), SSRN (`910k`), experimental bio-sequence banks (GenBank Rel. 275.0 `67.74T` bp, UniProtKB `154.2M`, RCSB PDB `265k`), and the **`scolary.com`** (`335` tools) curated directory.
2. **Code Forges and Security Artifacts**: GitHub (`374.31M` exact surviving public repos via shard-complete Search partitions; `95.65M` created in `2026` YTD, `4.87T` mid tokens), GitLab / Bitbucket, Software Heritage (`32.20B` deduplicated Merkle-DAG blobs, `468.59M` origins, `6.57B` revisions, `4.83T` mid tokens calibrated at BigCode yields), package registries (`npm` `4.77M`, `crates.io` `424.5k`, PyPI), Stack Overflow / Stack Exchange (`60.35M` SO posts, `25.3B` mid tokens; monthly new questions collapsed `-99.32%` from `105,740` in `2022-10` to `714` in `2026-11`), CVE/NVD, Exploit-DB, MITRE ATT&CK, and public CTF writeups.
3. **General and Educational Web Crawls**: Common Crawl (`131` crawls through `CC-MAIN-2026-51`: `346.57B` cumulative pages, `324.47B` unique content digests [`31.22%` crawled post-Nov-2022], `106.07B` unique URLs; `15.9T–74.3T` FineWeb-calibrated quality-filtered vs. `64.9T–324.5T` exact-dedup tokens; usable fetch success fell `76.43%` in `2022` → `62.71%` in `2026` under `5.99%` `robots.txt` denials + `17.94%` WAF/host-exception skips), FineWeb (`15T` English tokens), FineWeb-Edu (`1.3T`), Dolma (`3T+`), DCLM, Nemotron-CC, C4, Wikipedia/Wikidata, Hacker News, Reddit.
4. **Books, Bibliographic Catalogs, and Shadow Libraries *(Metadata & Stock Math Only)***: OCLC WorldCat (global published-book denominator), Internet Archive / Open Library, Project Gutenberg, HathiTrust, Books3/BooksCorpus historical lineage, and public metadata statistics published by **Anna's Archive** (indexing LibGen, Sci-Hub, Z-Library/ZArchive, DuXiu, MagzDB — >100M combined cataloged files). *Strict rule: never download, host, or link to copyrighted payloads.*
5. **Patents, Legal, Regulatory, and Financial**: USPTO, EPO, Google Patents, CourtListener / Free Law Project, EUR-Lex, SEC EDGAR, FRED/World Bank.
6. **First-Party Platform Silos**: Google Search / YouTube / Google Books / Google Scholar (DeepMind), Meta Facebook / Instagram public posts (Llama / Meta AI), X / Twitter (xAI), Microsoft / LinkedIn / GitHub, ByteDance / Alibaba / Tencent ecosystems.
7. **Commercial Publisher Licensing, Copyright Litigation Moats & Human Expert Pipelines**: Springer Nature, Wiley, Taylor & Francis, Elsevier, Oxford/Cambridge UP, News Corp, FT, AP, Axel Springer, Reddit, Stack Overflow, Shutterstock, specialist PhD/contractor annotation networks, and active landmark copyright litigation (*NYT v. OpenAI*, *Kadrey v. Meta*, *Bartz v. Anthropic*, *Thomson Reuters v. Ross*) testing whether statutory settlements and licensing deals lock out open-weight labs.
8. **Synthetic Data and RLVR Trajectory Engines**: Verified math/Lean proof trees, SWE container rollouts, multi-agent self-play, distillation corpora.
9. **Wave 3 Behavioral, Computer-Use, and Embodied Telemetry**: Desktop screen/DOM/cursor/audio agent sessions (Skydive, Claude Computer Use, IDE coding agents), human takeover corrections, autonomous-vehicle & humanoid teleoperation datasets.

**Six Legal/Access Tiers**: `open_permissive` · `open_access_restricted` · `public_web_scraped` · `commercial_licensed` · `proprietary_first_party` · `shadow_gray_market`.

### 7.3 Strict 5-Tier Usage Evidence Ledger (`E1`–`E5`)

Because closed labs rarely publish full data cards, `data/corpora/usage-evidence.jsonl` enforces a strict epistemic separation between global data *existence* and verified lab *usage*:

| Tier | Code | Qualification Rule | Typical Primary Sources |
| :--- | :--- | :--- | :--- |
| **E1** | `E1_DISCLOSED_EXACT` | Exact corpus components and token counts/percentages published by model creators. | OLMo/Dolma, Pythia/The Pile, StarCoder/The Stack v2, Common Pile v0.1, Marin, Apertus papers. |
| **E2** | `E2_DISCLOSED_QUALITATIVE` | Official lab confirmation of source/category usage or commercial licensing deal without exact token counts. | Tech reports, privacy policies (Meta FB/IG, xAI X), press releases (OpenAI–Reddit/FT/Springer deals). |
| **E3** | `E3_LEGAL_REGULATORY_RECORD` | Sworn court filings, legal discovery exhibits, judicial orders, or formal regulatory disclosures. | *Kadrey v. Meta*, *Bartz v. Anthropic*, *NYT v. OpenAI* dockets; EU AI Act training-data summaries. |
| **E4** | `E4_EMPIRICAL_FORENSIC` | Peer-reviewed membership inference, verbatim extraction audits, or corroborated investigative journalism citing primary documents. | Data Provenance Initiative (`dataprovenance.org`), WIMBD, Stanford CRFM, peer-reviewed contamination audits. |
| **E5** | `E5_STRUCTURAL_ESTIMATE` | Transparent Fermi / econometric extrapolation from total training FLOPs/tokens, open-corpus proxies, and supply ceilings (explicitly tagged as modeled estimate). | Epoch AI data-stock models, `ai-research` domain-mix bounds. |

### 7.4 Token Estimation, Deduplication Waterfall, and Triangulation Methodology

Every `FieldTokenStockObservation` enforces three validation disciplines:
1. **Explicit Document-to-Token Priors**: Calibrated per document type and script (academic full-text paper: ~5k–12k tokens; book: ~80k–150k tokens; source-code file: ~1k–3k tokens; cleaned web page: ~600–1.5k tokens; tokenizer ratios ~4 chars/token English prose, ~3.2 chars/token code/LaTeX, ~1.5–2 chars/token CJK).
2. **5-Stage Deduplication Waterfall**: `raw_scraped` → `exact_hash_dedup` → `fuzzy_minhash_dedup` → `quality_edu_filtered` → `effective_upsampled` (capturing the 3x–10x multi-epoch upsampling frontier labs apply to high-density math, code, and papers).
3. **Cross-Validation Triangulation**: Supply-side estimates derived from OpenAlex, CORE, Software Heritage, Common Crawl, WorldCat, and Anna's Archive metadata are cross-checked against measured `E1` open-corpus waterfalls (`peS2o` `42.3B` words / `57.2B` OLMo / `70B` Llama tokens, `The Stack v2` `913.2B` unique tokens from `67.5TB` raw SWH, `Dolma` `3.06T` v1.6 / `1.65T` weighted v1.7, `FineWeb` `36T→15T` released vs. `4.0T` global MinHash, `FineWeb-Edu` `1.3T` vs. `0.2T` globally unique, `DCLM` `240T→3.8T` vs. `1.0T` unique, `Common Pile v0.1` `7.56TB→1.84TB` = only `463.5B` unique filtered open-licensed tokens upsampled `4.79×` avg to `1.03T`, `Nemotron-CC` `4.38T` unique real + `1.87T` synthetic, `OLMo 2` `3.90T` → `Dolmino` `300B` `4×` annealing) and Epoch AI's ~300T effective human-text stock envelope.

### 7.5 Scientific Field Taxonomy and the Top-5 Frontier Hypothesis

Standardized 28 scientific fields (OpenAlex 26 Fields / OECD FOS + first-class applied tracks for **Software Engineering/Code**, **Cybersecurity**, **Desktop Computer-Use**, and **General Multidisciplinary**). Each field is scored across **Digital Token Stock**, **Structural Formalization**, **RLVR Verifiability**, and **Physical/Wet-Lab Dependency** (`v_field_token_budgets` & `bun run analyze:fields`).

> **Empirical Refinement (`P3.11`, `2026-12-26`)**: Live non-overlapping 28-field triangulation (`69.29T` public/published Wave 1 [`44.57%` open] + `258T` silos = `327.29T`, converging within `+9.1%` of Epoch AI's `300T` envelope) and multiple OLS across `n = 27` domain fields (`9,223` evals, stable across `low`/`mid`/`high` token sweeps) **refined the initial equal-weight hypothesis**: **raw Wave 1 text stock alone explains only `2.0%–5.5%` of cross-domain variance ($p > 0.15$; Top-5 Mann-Whitney $z = 0.19$ NS)**, whereas **Formalization + RLVR Verifiability (`unique ΔR² = 0.19–0.24`, $p < 0.003$) minus Wet-Lab Physical Friction (`unique ΔR² = 0.16–0.37`, $p < 0.007$) explains `59.0%–62.4%` (`DCRI` Spearman $\rho = 0.831, p < 10^{-6}$)**. Mathematics (`36.5B` Wave 1, rank `22/28`, `7.8×` smaller than Social Sciences) and Cybersecurity (`6.0B`, rank `27/28`) prove that **automated RLVR verifiers substitute for terabytes of static Wave 1 prose** — while an explicit measurement audit reveals **`79.89%` of eval links cluster in `Top-5 + CS + General` with `6/28` physical/medical fields at `0` linked benchmarks** (endogenous benchmark selection bias).

| Field Cluster | Digital Token Stock | Formalization (1–5) | RLVR Verifiability (1–5) | Physical / Tacit Wall (1–5) | Hypothesis & Linked Evals |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **1. Software Engineering / Code** | Very High (GitHub/GitLab/SWH + Stack Overflow + docs) | 5 | 5 (Compilers, unit tests, sandboxes) | 1 | **#1 Frontier**: Massive digital stock + near-perfect automated verifier (`SWE-bench`, `LiveCodeBench`, `Terminal-Bench`). |
| **2. Mathematics** | Medium–High (arXiv, LaTeX papers, textbooks, Lean) | 5 | 5 (Proof checkers, symbolic solvers) | 1 | **#2 Frontier**: Escapes Wave 1 scarcity via formal self-play & RLVR (`AIME`, `FrontierMath`, `PutnamBench`). |
| **3. Cybersecurity** | High (Source code, CVEs, CTFs, binaries, advisories) | 4–5 | 5 (Sandboxed exploit/patch verification) | 1 | **#3 Frontier**: Fully digital adversarial environment ideal for RLVR (`Cybench`, `CyberSecEval`). |
| **4. Physics (Theoretical / Comp.)** | High (arXiv `hep`/`quant-ph`/`cond-mat`, simulations) | 4–5 | 3–4 (Numerical/symbolic sims; expr. lags) | 3 (Experimental labs) | **#4 Frontier**: Deep open preprint culture (`arXiv`) + math formalization; experimental verification lags (`GPQA-Phys`, `SciCode`). |
| **5. Biology (Comp. / Genomic)** | Very High (PubMed/PMC, bioRxiv, PDB, GenBank/FASTA) | 3–4 (Sequences/structures high; wet-lab low) | 2–3 (In-silico folding high; in-vivo assay slow) | 5 (Wet-lab & clinical trials) | **#5 Frontier (Split)**: Explosive in sequence/structure biology; hits hard physical wall in wet-lab validation (`LAB-Bench`, `GPQA-Bio`). |
| **Chemistry & Materials Science** | Medium–High (Patents, paywalled journals, ChemRxiv) | 3–4 (SMILES/DFT) | 2–3 (DFT approximations vs. lab synthesis) | 5 (Physical synthesis) | High paywall friction (Elsevier/ACS) + physical synthesis bottleneck (`ChemBench`). |
| **Clinical Medicine & Healthcare** | High text / Locked EHRs (PubMed + HIPAA-walled records) | 2–3 | 1–2 (Longitudinal patient outcomes) | 5 (Regulatory/liability/trials) | Privacy/HIPAA walls + malpractice/FDA liability brake despite strong textbook exam scores. |
| **Mechanical / Electrical / Civil Eng.** | Medium (Paywalled standards, proprietary CAD/BIM) | 3 | 2–3 (FEA/SPICE sims; field physics) | 5 (Physical manufacturing) | Proprietary enterprise CAD/specs largely absent from open web. |
| **Law, Economics, Management, Humanities** | Very High prose / Private contracts & firm state | 1–2 | 1 (No objective automated verifier) | 2–4 (Social/institutional trust) | Vulnerable to Wave 2 non-verifiable synthetic collapse, private context gaps, and liability friction. |

### 7.6 Theory of AI-Slopification, Model Collapse vs. Accumulation, Lab Countermeasures, and the Bot-Majority Internet

A defining structural crisis of the post-2022 data era is **AI-Slopification** — the progressive contamination of the open internet, code forges, digital book catalogs, visual/audio platforms, and scientific venues by synthetic AI outputs — occurring simultaneously with **automated bot traffic surpassing human traffic globally**.

#### 1. "Low-Background Data" and Modality-by-Modality Contamination

Analogous to pre-1945 *low-background steel* free of atmospheric nuclear fallout, **pre-November 2022 web, code, book, and media snapshots** constitute humanity's last uncontaminated **"Low-Background Data"** baseline. Post-2022 contamination varies sharply by modality:

| Modality | Post-2022 Slopification Dynamics | Training-Data Consequence |
| :--- | :--- | :--- |
| **Open Web, Blogs & SEO** | **Ahrefs (2025)** found `74.2%` of new web pages contain AI (`86.5%` top-ranking, `91.4%` AI-Overview cited) — **crucially, only `2.5%–4.6%` pure unedited AI vs. `~71%` human+AI hybrids** — **paired with** double open-web enclosure (`31.22%` of Common Crawl's `324.47B` unique digests crawled post-Nov-2022; usable `CCBot` yield fell `-14.25pp` `76.43% → 62.71%` under `23.93%` `robots.txt` + WAF skips; English `-4.93pp`), DPI's `28%+` `HEAD-C4` / `45%` News blocking, and **Pew Research (July 2025)** proving Google AI Overviews cut organic CTR nearly in half (`15% → 8%`, `1%` inline link clicks, `16% → 26%` session abandonment). | Pure SEO spam is smaller than alarmist claims, but zero-click disintermediation + asymmetric crawler walls starve fresh independent human web publishing. |
| **Code (GitHub & Q&A Commons)** | Exact public GitHub repo creation exploded `+187%` (`33.31M` in `2022` → `95.65M` in `2026` YTD, `+66.1%` YoY; `25.6%` of all `374.31M` surviving history) **paired with** `-99.32%` collapse in monthly Stack Overflow questions (`105,740` in `2022-10` → `714` in `2026-11`, `6.80`-month half-life; `GitHub_repos / SO_question` up `184×` from `25×` to `4,593×`) across a monotonic 5-community LLM-substitutability gradient (`Code 1.56% < Security 7.60% < Math 12.26% < Physics 14.92% < Cooking 19.59%`). | Two-sided squeeze: AI-assisted/boilerplate repo volume surges while *fresh human debugging explanations* for post-2022 libraries/APIs nearly vanish (offset in code by compiler/unit-test RLVR). |
| **Books & Self-Publishing** | Automated LLM book spam forced **Amazon KDP** to impose a `3`-books/day cap and subsequently tighten to **`2` titles per format per week** plus mandatory AI content disclosure. | Post-2023 self-published book corpora lose historical high-edit signal unless strictly date-gated (`<2023`) or publisher-whitelisted. |
| **Images, Video & Music** | **Deezer (2025–2026)** tracked fully AI-generated daily music uploads surging **`5×` in 18 months**: `10%` (`10k/d`, Jan 2025) → `18%` → `28%` → `34%` → `39%` → `44%` → **`>50%` (`90k/d`, Jul 2026)** — yet genuine human listening stays **`1%–3%`** with up to **`85%`** of AI streams flagged as automated bot fraud ("Bots Listening to Bots"). | Extreme supply explosion decoupled from human demand pollutes streaming catalogs and visual scrapes unless filtered by verified human consumption. |
| **Scientific Papers** | **Kobak et al. (*Science Advances*, July 2025; `15M` PubMed abstracts)** proved via excess LLM vocabulary (`delve`, `crucial`, `tapestry`) that **at least `13.5%`** of 2024 biomedical abstracts were LLM-processed (`>40%` in high-adoption subfields/regions), expanding sharply in 2026 PMC full-texts alongside `arXiv`'s `+39.3%` 2026 submission surge (`P3.03`) and OpenAlex's `8.57×` DataCite specimen indexing flood (`P3.01`). | Mixes benign non-native linguistic polishing with synthetic paper mills, homogenizing prose while requiring stylometric/provenance vetting. |

#### 2. Mathematical Dynamics: Replacement Collapse vs. Accumulation vs. "Model Graying"

- **Replacement → Model Collapse (*Shumailov et al., Nature 2024*)**: Training Generation $n$ recursively on Generation $n-1$'s synthetic outputs triggers **Early Collapse** (erasing rare long-tail facts, minority dialects, and creative outliers first) followed by **Late Collapse** (narrow mode collapse into repetitive noise).
- **Accumulation → Bounded Error Plateau (*Gerstgrasser et al., ICLR 2024*)**: Retaining a clean baseline of real human data ($\mathcal{D}_n = \mathcal{D}_{\text{real}} \cup \bigcup \mathcal{G}_i$) mathematically prevents unbounded divergence to zero variance.
- **The Post-2022 Real-World Catch ("Model Graying" & Post-2022 Blindness — Verified in `slop-dynamics.ts`)**: Accumulation protects *static pre-2022 knowledge* (`1.598 < π²/6 = 1.645` MSE at $t=20$ vs. `21.0` linear replacement collapse), **not the marginal influx of fresh human data required to track non-stationary post-2022 reality**. Under Stack Overflow's empirical decay ($\lambda = 1.224$/yr, `-70.6%/yr`) and concept drift ($\delta = 0.5$), both frozen pre-2022 clean-room anchors (`101.0` MSE) and decaying open-web accumulation (`99.25` MSE, `98.7%` squared staleness bias) diverge quadratically — **`170.2×` worse** than steady verified fresh telemetry / RLVR (`0.583` MSE) — forcing the pivot to Wave 2 RLVR and Wave 3 behavioral telemetry (`P3.13`).

#### 3. Six Frontier Lab Countermeasures and Their Structural Limits

1. **Pre-2022 Clean-Room Anchors**: Freezing pre-Nov-2022 Common Crawl, GitHub, Wikipedia, and book snapshots as immutable gold base mixtures *(limit: cannot teach post-2022 world knowledge)*.
2. **Slop Classifiers, Perplexity Quarantine & Deduplication**: Automated detector ensembles and reputation whitelists *(limit: adversarial arms race; frontier slop evades classifiers while aggressive filters strip high-signal human prose)*.
3. **Verifiable Synthetic / RLVR Bypass**: Discarding noisy web scrapes in favor of compiler-, prover-, or sandbox-verified synthetic trajectories *(limit: widens the Jagged Frontier — solves Code/Math/Cybersecurity while leaving non-verifiable prose, art, strategy, and social domains exposed)*.
4. **Verified-Identity Silos & Paid Human Licensing**: Relying on commercial publisher deals, specialist PhD annotation networks, and first-party verified-identity graphs (Google/YouTube, Meta FB/IG, X) *(limit: high cost, legal friction, and oligopolistic data moats)*.
5. **Wave 3 Live Behavioral / Computer-Use Telemetry**: Apps like **OpenAI Skydive**, **Claude Computer Use**, and IDE agents capture live human desktop video/audio/cursor/correction streams that static web slop cannot easily counterfeit *(limit: enterprise GDPR/HIPAA/MDM privacy blocks)*.
6. **Cryptographic Provenance (C2PA / Hardware Attestation)**: Device-signed captures and signed developer commits *(live `c2pa-org/conformance-public` Dec 2026 shows `442` active conformant products [`15.2×` surge in `2026`] and `38` Trust List root CAs, yet only `12 / 394` = `3.05%` of generators reach Level-2 hardware attestation while social-platform re-encoding still strips manifests)*.

#### 4. Systemic Consequences of the Bot-Majority Internet

Empirical network telemetry confirms automated traffic has overtaken human activity across HTML web pages and WAF-monitored sites: **Imperva (Thales)** tracks automated traffic rising from **37.9% (2018) → 51.0% (2024 majority crossover) → 53.0% (2025)** (`47%` human; malicious bad bots doubling from `20.4%` to **`40.0%`**), while **Cloudflare Radar's 2026 Year in Review (`CC BY 4.0`)** measures global HTML bot requests at **`59.75%` vs. `40.25%` human** (Dec `2026`) — driven by **`+93.7%` all-HTTP bot growth vs. `+27.2%` human** (`3.44×` faster) and **`+43.7%` HTML bot growth vs. flat `+1.6%` human HTML browsing (`27.3×` faster)** on a fixed site cohort — with **Search crawlers tripling (`6.11% → 18.54%`) to overtake AI training crawlers (`21.18%` full-year / `17.52%` Nov)** and **Googlebot (`21.82% → 13.13%`)**, while **Claude surged `45.6×` (`1.31% → 59.74%`)** of AI-agent requests and `Content-Signals` AI consent headers grew `2.4×` (`3.98% → 9.56%`) as proactive agent protocols (`MCP server card` `0.80%`, `API catalog` `1.00%`) remained `< 1%`. Five cascading consequences are tracked across Ring 1B and Ring 3 (`sociology-indicators.jsonl`):

1. **The "Agentic Multiplier" (10×–100× HTTP Surge)**: One human prompt to a browsing/research/shopping AI agent generates dozens to hundreds of automated page requests, straining origin infrastructure and distorting web analytics.
2. **Zero-Click Scraping Tax & Publisher Collapse**: Publishers pay server/CDN costs to serve majority-bot traffic while human ad impressions and search referral clicks fall as users read AI answers in-chat.
3. **Open-Web Enclosure, Pay-Per-Crawl & Poison Traps**: Publishers and CDNs respond with hard login walls, metered **Pay-Per-Crawl** protocols, and defensive tarpits (e.g., Cloudflare *AI Labyrinth* intentionally feeding infinite synthetic maze pages to unauthorized scrapers — *actively weaponizing model collapse*).
4. **Collapse of Free Human Knowledge Commons**: Eroding incentives to publish free tutorials, blogs, and Q&A answers creates a self-undermining feedback loop that starves future models of fresh human problem-solving.
5. **Internet Bifurcation & Proof-of-Humanity Premium**: The web splits into a **bot-saturated free layer** (SEO slop and agent-to-agent commerce) versus **cryptographically/paywall-gated human enclaves** where verified human origin commands a scarcity premium.

---

## 8. Physical Infrastructure, Capital Markets, Tech-Bubble Cliometrics, and Macroeconomic Feedback Loops

### 8.1 Physical Infrastructure, Energy, Land, and Regulatory Reality

Intelligence scaling is bounded by steel, concrete, copper, transformers, water, and local permits — not just loss curves. `data/macro/` tracks:
- **Global AI Data-Center Pipeline (`data-centers.jsonl`)**: Active, under-construction, permitted, announced, and delayed/cancelled campuses (MW/GW capacity, H100-equivalents, cooling/water footprint, power mix, CapEx USD B), seeded from **Epoch AI's satellite-verified Frontier Data Centers** and **AI Chip Sales** datasets.
- **Electrical Grid and Power Lead Times**: Comparing 1.5–2 year GPU refresh cycles against **3–7 year utility transmission interconnection queues** (`LBNL Queued Up`), gas-turbine backlogs, and **5–10+ year nuclear SMR/restart schedules**.
- **Land-Use Laws, Local Backlash, and Settled Mega-Deals (`policy-social-events.jsonl`)**: Tracking municipal zoning moratoriums, agricultural/water-rights restrictions, residential electricity-bill backlash, state/national permitting fast-tracks, hyperscaler nuclear/gas PPAs, and sovereign AI campus agreements (US, EU, UAE, Saudi Arabia, China, India, UK).

### 8.2 Capital Markets, Corporate Debt, and the GPU Depreciation Overhang

Audited quarterly via the free **SEC EDGAR XBRL JSON API** (`data.sec.gov`) plus disclosed neocloud/lab filings (`corporate-financials.jsonl`):
- **CapEx vs. Verified AI Revenue Gap**: Measuring aggregate annual hyperscaler + neocloud + frontier lab CapEx against actual net incremental AI recurring revenue and gross margins.
- **Total Leverage and Off-Balance-Sheet Exposure**: Consolidating corporate bonds, GPU-collateralized neocloud debt, off-balance-sheet Special Purpose Vehicles (SPVs), and multi-year take-or-pay cloud/power lease obligations.
- **The 3–6 Year GPU Depreciation Trap**: Unlike 30–50 year railroads or dark-fiber conduits that survive debt restructurings intact, frontier accelerators face **3–6 year economic obsolescence** (due to rapid architectural/energy-efficiency gains from Hopper → Blackwell → Rubin). Every USD 1T deployed in short-lived silicon demands roughly **USD 170B–330B/yr in net incremental gross profit** just to cover replacement depreciation before earning a positive return on invested capital (ROIC).
- **Forensic Off-Balance-Sheet SPVs, Circular Money-Cycling & Customer-Concentration Risk (`structured-financing-deals.jsonl` & `ASC 280` Footnotes)**: Performing objective **GAAP Footnote Reconsolidation** across legally compliant structures that mask true system leverage and organic demand:
  1. *Off-Balance-Sheet SPVs & Residual Value Guarantees (`ASC 810` + `ASC 842`)* — e.g., Meta & Blue Owl Capital's late-2025 Richland Parish, Louisiana *Project Beignet* (`Beignet Investor LLC`, 80% Blue Owl / 20% Meta, ~USD 27.3B senior secured notes, 4-year renewable operating leases backed by Meta's Residual Value Guarantee).
  2. *Circular Equity-for-Compute / Vendor-Backstop Loops (`ASC 606`)* — equity/credit guarantees from chipmakers & hyperscalers (`NVIDIA` ↔ `CoreWeave`/`OpenAI`, `MSFT` ↔ `OpenAI`, `AMZN`/`GOOGL` ↔ `Anthropic`) cycling back into recognized supplier revenue (benchmarked against 1999–2000 Lucent/Nortel vendor financing).
  3. *Customer-Concentration & Reverse-Reflexivity Risk (`ASC 280`)* — tracking audited >=10% major-customer revenue concentration (e.g., NVIDIA deriving ~45–60%+ of revenue from ~4–5 mega-customers who are simultaneously building in-house ASICs and represent ~35% of S&P 500 market cap).
  4. *Equity Valuation Cycles & Quarterly Shareholder Earnings Reactions (`equity-valuations.jsonl`)* — tracking **Robert Shiller CAPE (1881–Present)**, FRED real 10Y yields (`DFII10`) & HY credit spreads (`BAMLH0A0HYM2`), quarterly 10-Q/8-K **CapEx guidance direction vs. post-earnings equity reactions** ("Investor Patience Thermometer"), buyback shrinkage, and Brier-scored academic forecasts for 2027–2030 financial cycles (strictly economic research, not investment advice).
  5. *Empirical GPU Spot-Rental & Secondary Salvage-Value Decay* — validating hyperscalers' 5–6 year accounting depreciation schedules directly against live neocloud spot-rental pricing (`A100`/`H100`/`H200`/`B200`) and secondary hardware auction curves.
  6. *Private Credit, Shadow Banking & Governance Forensics* — tracing ultimate credit-risk holders behind AI SPVs and GPU-collateralized debt (`Blue Owl`, `Apollo`, `Blackstone`, `PIMCO`, insurers, pensions) to distinguish a contained `2001` equity drawdown from `2008`-style credit contagion, alongside reverse-acquihire antitrust workarounds, SBC dilution, and insider secondary cash-outs.

### 8.3 Historical Tech-Bubble and GPT Comparative Cliometrics (1840–2025)

Stored in `data/registries/historical-bubbles.yaml` to empirically test whether the 2022–2026+ AI buildout mirrors classic **Carlota Perez Installation-Phase Frenzies** or breaks historical precedent:

| Historical Cycle | Peak CapEx (% GDP) | Asset Useful Life | Buildout → Macro Productivity Lag | Investor Patience Window | Key Red Flags & Post-Reset Outcome |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **British Railway Mania (1840s)** | ~4–6% UK GDP | 50+ years | ~15–25 years | ~3–5 years | Speculative mileage overbuild, dividend illusions → 65%+ equity crash; **tracks survived and transformed Britain**. |
| **Electrification (1890s–1920s)** | ~1–2% US GDP | 30–40 years | **~35–40 years** | Multi-cycle | Factories initially bolted motors onto steam layouts; TFP surged only after complete architectural redesign. |
| **Radio / RCA (1920s)** | Low CapEx / High Equity | 10–15 years | ~10 years | ~4–6 years | Valuation euphoria decoupled from cash flow → 90%+ crash in 1929–32; radio became ubiquitous. |
| **Dot-Com & Telecom Dark Fiber (1995–2002)** | ~1.5% US GDP (Telecom) | 25–30 years | ~10–15 years | ~4–5 years | Massive vendor financing (Lucent/Nortel), high-yield telecom debt, 85–95% dark fiber unused → ~80–95% equity/debt wipeout; **cheap surviving fiber powered Web 2.0/Cloud**. |
| **Genomics / Biotech (2000)** | Moderate VC/Public | IP-based | ~15–20 years | ~2–3 years | Sequencing breakthroughs outpaced clinical wet-lab translation → sharp biotech crash; steady long-term revolution. |
| **Cleantech / Solar (2008–2012)** | Moderate | 20–25 years | ~10–15 years | ~3–4 years | Commodity manufacturing price collapse crushed early VCs while making solar globally dominant. |
| **Autonomous Vehicles (2015–2025)** | ~USD 100B+ cumulative | 3–5 yr hardware | ~10+ years (ongoing) | ~6–7 years | "99% works, last 1% tail-risk" delayed deployment past 2018–2020 promises → 2022–23 consolidation before steady Waymo scaling. |
| **AI Infrastructure Supercycle (2022–Present)** | `1.55–2.82%` US GDP (`Y034` `2.844%`) | **3–6 years (GPUs; `4.5 yr` core)** | *Tracked live* | `16` qtrs elapsed *(ongoing)* | `#2` Shiller CAPE **`41.09`** (`2026-08`); `$709.807B` True-TTM 5-hyperscaler CapEx (`P4.21`); tested neutrally below. |

### 8.4 The Macroeconomic Labor-Displacement and Aggregate-Demand Paradox

A core tension in the bull-case ROI thesis for trillion-dollar AI CapEx is micro-vs-macro coherence:
- **Microeconomic Incentive**: An individual firm automating 50–90% of white-collar headcount drastically expands short-run profit margins.
- **Macroeconomic Feedback Loop**: If rapid cross-economy displacement collapses the **labor share of GDP** without offsetting purchasing power, **household consumer demand contracts** — undermining the very end-market revenue needed to service AI CapEx debt.

We model and empirically monitor **three competing macroeconomic equilibria** via `macro-labor-series.jsonl`:
1. **Equilibrium 1 — Task Reinstatement & Broad Productivity Boom** *(Acemoglu & Restrepo)*: Automation lowers costs while spawning new human-complementing tasks, sustaining wages, employment, and aggregate demand.
2. **Equilibrium 2 — Jevons Paradox & Elastic Demand Expansion**: Collapsing cost of intelligence (software, healthcare diagnostics, legal counsel, R&D, tutoring) expands total output volume faster than per-unit labor falls.
3. **Equilibrium 3 — Demand-Collapse & Fiscal Crisis Trap**: Displacement outpaces task reinstatement and fiscal redistribution (UBI/sovereign dividends/capital taxation), triggering consumer demand contraction, tax-base shortfalls, political backlash, and AI CapEx write-downs.

### 8.5 Neutral Two-Way Decision Criteria (Sustainable Takeover vs. Bubble Reset)

| Signal | Supports **Self-Sustaining Value-Return / Streamlined Diffusion** | Supports **CapEx Bubble Reset / Multi-Year Digestion Phase** |
| :--- | :--- | :--- |
| **AI Unit Revenue vs. Depreciation** | Verified net AI gross profit crosses annualized 5-yr GPU depreciation breakeven with expanding gross margins. | AI revenue remains a fraction of depreciation overhang; vendor financing rises while GPU rental spot prices fall. |
| **Enterprise Productivity RCTs** | Replicated multi-sector RCTs show >=20–30% real wall-clock productivity gains and autonomous end-to-end reliability. | RCTs remain flat/modest (<10%) or reveal hidden verification/rework overhead; enterprise pilot churn spikes. |
| **Capital & Credit Markets** | Hyperscaler ROIC stabilizes/rises; neocloud debt trades cleanly at tight spreads without equity dilution spirals. | Hyperscaler FCF turns sharply negative, investors punish CapEx announcements, SPV/neocloud defaults or restructurings appear. |
| **Physical & Macro Balance** | Grid/power scaling clears smoothly; demand elasticity / reinstatement sustains consumer purchasing power. | Multi-year grid/zoning delays strand capital, or acute labor/political backlash triggers restrictive moratoria. |

> **Phase 4 Empirical Calibration Note (`2026-12-27`, `P4.12–P4.23`)**: Live SQLite baselines confirm `$709.807B` True-TTM 5-hyperscaler CapEx (`+$18.290B` FCF, `-$76.289B` SBC-adjusted FCF; 4-tier leverage `0.79× → 1.24× → 2.60× → 3.14×`), `$1,014.01B–$1,861.98B/yr` steady-state AI revenue hurdle (`P4.21`), `16` elapsed AI cycle quarters vs. `18`-qtr completed median (`n=7`, `#2` Shiller CAPE `41.09`, `Y034 2.844%` GDP; `P4.22`), and `0/16` macroeconomic demand-collapse triggers hit despite `3.57×` COE/GDP pace acceleration (`-22.1 → -36.5 → -78.9 bps/yr`, `P4.23`). All Ring 2 analyses are strictly academic economic research, not investment advice.

---

## 9. Long-Durée Historical Cycles, Geopolitics, Warfare, Sociology, and Metascience

*Strict Epistemic Rule (Ring 3)*: Every long-durée historical, geopolitical, sociological, and metascience analysis in this repository must anchor to **verified quantitative open databases** (Section 11, Tier A4) — never armchair speculation.

### 9.1 Multi-Century Macro-Economic, Sovereign Debt, and Demographic Supercycles

- **Kondratiev / Carlota Perez Long Waves (`data/history/long-waves.yaml`)**: Situating the 2020s AI wave alongside the Printing Press (1450 epistemic disruption) and five modern industrial surges (1771 Industrial Rev → 1829 Steam/Rail → 1875 Steel/Electricity → 1908 Oil/Mass Production → 1971 ICT → 2020s AI), testing Perez's *Installation → Turning-Point Reset → Institutional Deployment* sequence.
- **Sovereign Debt and Fiscal-Capacity Collision (`sovereign-macro.jsonl` via JST Macrohistory, Maddison, IMF)**: Unlike 1995–2000 (US federal debt/GDP ~55%, falling interest rates, balanced budgets), the 2020s AI CapEx supercycle collides with post-WWII record sovereign debt (>100–120% GDP in major economies) and elevated debt-servicing burdens.
- **Demographic Inversion vs. Labor-Tax Fiscal Dependency (`demographics-fiscal.jsonl` via UN WPP & OECD Revenue)**:
  - Rapidly aging workforces in China, Europe, Japan, South Korea, and the US create structural labor shortages where automation partially *offsets* demographic shrinkage.
  - Conversely, **60–75% of OECD government revenue relies on personal income and payroll taxes** — meaning significant white-collar labor-share compression threatens pension/healthcare solvency unless governments execute a major fiscal shift toward capital, corporate, compute, or energy taxation. *(Empirical precision from `P7.02` `2026-12-29`: under `S13` General Government narrow direct labor `T_1100+T_2000+T_3000`, `OECD_REP 2024` averages `51.07%` [only `3/23` sampled OECD members `>= 60%`: `DE 66.02%`, `US 63.05%`, `SE 61.49%`]; `60–75%` reflects **`narrow + VAT` [`71.42%`, `22/23` in `60%–85%`]** or federal-only receipts such as U.S. MTS Table 4 [`84.14%–86.19%`], while broad `narrow + G&S` averages `82.01%`.)*

### 9.2 Geopolitics, Warfare, and the "Sovereign Defense Floor"

Pure private-market bubble analysis misses one of history's strongest empirical regularities: **aviation (WWI/WWII), radar, nuclear fission, semiconductors, ARPANET/Internet, and spaceflight all scaled under state military budgets decades before commercial profitability.**

- **The Sovereign Defense Floor (`data/geopolitics/defense-budgets.jsonl` via SIPRI & National Budgets)**: Tracking global military expenditure (1949–present), defense AI/autonomy budgets (US DoD/DARPA, China, EU, UK, UAE/Saudi sovereign compute funds), and autonomous warfare / cyber / ISR diffusion. Explicitly tests whether national-security competition places a **sovereign funding floor** beneath frontier AI even if private Wall Street CapEx retreats.
- **China's Parallel Sovereign Silicon & Open-Weight Margin Weapon**: Auditing China's domestic semiconductor self-sufficiency (`Huawei Ascend 910C/920`, `SMIC` DUV multi-patterning & domestic EUV R&D, `CXMT` HBM) alongside state-backed/open-weight frontier ecosystems (`DeepSeek`, `Qwen`, `Kimi`, `GLM`) to test whether US export controls accelerate a parallel non-Western compute stack and whether high-efficiency permissive open weights structurally compress Western closed-API unit margins.
- **Autonomous Cybersecurity Offense vs. Defense Asymmetry**: Testing whether autonomous zero-day discovery and exploit chaining outpace legacy enterprise patching timelines — breaking cyber-insurability (`blk/liability-insurability-trust`) or forcing emergency regulatory deployment freezes.
- **End-to-End Hardware & Robotics Single-Point-of-Failure (SPOF) Graph, Bilateral Tensions & Natural/Climate Hazards (`supply-chokepoints.yaml`, 19-node DAG)**: Frontier AI and robotics depend on ~19 irreplaceable monopoly companies and single-location sites — **ASML** (Netherlands EUV), **Carl Zeiss SMT** (Germany 100% Bragg EUV mirrors), **TRUMPF** (Germany CO₂ plasma lasers), **Lasertec** (Japan EUV mask inspection), **Ajinomoto** (~95% ABF substrate film), **Shin-Etsu/SUMCO/JSR/TOK** (Japan 300mm wafers & EUV photoresists), **Spruce Pine, NC** (`Sibelco`/`The Quartz Corp` UHPQ crucibles — disrupted by Hurricane Helene in 2024), **US EDA triopoly**, **TSMC** (~90%+ sub-5nm logic & CoWoS in Taiwan — defended by world-class seismic dampers/lockdowns yet exposed to direct Hsinchu/Tainan M7.5+ earthquakes, island droughts, and PRC–Taiwan blockade/kinetic risk), **SK Hynix/Micron/Samsung** HBM, **NVIDIA/Broadcom/optical transceivers**, heavy-duty gas turbines, LPT/GOES transformers, liquid cooling CDUs, China's gallium/germanium/copper refining dominance, **NdFeB rare-earth magnets (~90% China)**, **precision robot actuators** (Harmonic Drive / Nabtesco / planetary roller screws), and **multi-DoF dexterous tactile hands**. Failure at any single node triggers a cascading multi-year global compute or robotics halt.

### 9.3 Sociology, Epistemic Infrastructure, and the Apprenticeship Cliff

- **Elite Overproduction and Social-Contract Stress (`sociology-indicators.jsonl`)**: Tracking cliodynamic tension between expanding tertiary/STEM credential supply and AI compression of entry-level white-collar rungs.
- **The Junior-to-Senior Apprenticeship Cliff**: If organizations automate junior software engineering, legal drafting, financial modeling, and research-assistant work, the traditional training pipeline that produces senior auditors, architects, and scientists erodes — tracked empirically via entry-level hiring shares and tenure-based wage dispersion.
- **Epistemic Ecosystem Decay**: Tracking synthetic content pollution of the open web and scientific peer review (AI-generated paper mills) alongside historical parallels to early print-era information disorder.
- **Global North vs. Global South Asymmetry**: Aging, capital-rich, compute-sovereign economies vs. young, labor-abundant economies reliant on BPO and software outsourcing facing premature de-servicification.

### 9.4 Planetary Resource Ceilings and Metascience Productivity (TFP)

- **Planetary Ceilings Beyond Power**: Freshwater withdrawal stress in arid data-center regions, copper/grid-metal deficits, sub-2nm physical lithography scaling limits, and corporate net-zero emissions collisions.
- **Metascience Ground Truth (`metascience-tfp.jsonl`)**: Drawing on Bloom et al. (*"Are Ideas Getting Harder to Find?"*) and Park et al. (*Nature* 2023 declining paper/patent CD-index disruptiveness), tracking **Penn World Table Total Factor Productivity (TFP)**, novel FDA drug approvals, R&D yield per researcher, and **Academic vs. Industry Frontier AI Share** (from Epoch AI) to measure whether AI reverses humanity's decades-long decline in scientific discovery productivity.

> **Phase 7 Empirical Calibration Note (`2026-12-29`, `P7.01`–`P7.06` + Waves `1–4`)**: Live Ring 3A ingestion refines five baseline heuristics across §9.1–§9.4 without altering pre-registered forecasts: (1) Under **`S13` General Government**, OECD narrow direct labor taxation (`T_1100+T_2000+T_3000`) averages **`51.07%`** (`OECD_REP 2024`; only `3/23` sampled members `>= 60%`), whereas the **`60–75%`** prior holds for **`narrow + VAT` (`71.42%`, `22/23` in `60–85%`)** or central/federal-only receipts (`US MTS 84.14%–86.19%`); (2) The **Sovereign Defense Floor** exhibits acute compositional asymmetry — `GLOBAL 2025` headline military spend (`$2,886.57B`, `7.62×` FY25 CapEx) vs. disclosed dedicated AI/autonomy/compute (`US FY26 $17.72B = 2.61%` TTM-2026 CapEx; allied incl. `CA26 $20.91B = 3.08%`; global incl. `CN26 $24.07B = 3.55%`); (3) **China's Parallel Stack** scaled domestic silicon **`25.99×`** (`1.1747M H100e` = `3.71%` global / `75.00%` CN, `2026-Q2`) and compresses paid APIs **`8.77×–40.32×`** in `ECI 125–164.9`, yet holds `0` models in `ECI 165+` and shows `5/8` `L2 → L1` restricted-license shifts at `ECI >= 155`; (4) Raw `Park 2023 CD5` declines are confounded by citation-truncation, zero-reference, and reference-count artifacts (`Macher 2024/2026`, `Holst 2024/2026`, `Petersen 2024`), while U.S. `BLS XG` TFP ran **`+1.1%/yr` (`2019–2025`)** and **`FDA CDER` peaked at `61` approvals (`2026`)**; and (5) **`243` `tertiary_stem_grad_ratio` rows across `20` countries** empirically anchor §9.3 Elite Overproduction (`US NCES` CS `0.28% → 5.38%`, CS+Eng `5.65% → 11.49%`; `2024` OECD EAG led by `DE 35.77%`, `KR 31.05%`, `FI 30.78%`). Wave 4 + Red-Team R2 lock all Ring 3A evidence via **`bun run inventory:phase7`** (`0 / 1,886` `unfilled_gap`, `319` entities, `10` domains) and Validator **Pass `4bd`** (`0.7.0-phase7`).

### 9.5 Ring 3C (Paper VIII): Modular Biological Neural Subsystems, Evolutionary Recency, and Inverse-Moravec Cognitive Prosthetics

- **Modular Subsystem Architecture**: Models the human brain not as a single undifferentiated sequence model, but as a tightly coupled ensemble of specialized neural subsystems — visual object/face/FFA & intuitive-physics circuits (`50–150 ms` categorization), auditory spatial localization, somatosensory 3D body schema & proprioception, inner-ear vestibular balance, chemosensors, spoken-language circuits, Dehaene's recycled Visual Word Form Area (VWFA), and inner speech (contrasted against non-verbal/anendophasia (informally spelled anendophonia) cognition).
- **Genomic Bottleneck vs. Cultural Self-Evolution**: Contrasts ancient sensorimotor selection priors compressed through Zador's Genomic Bottleneck (`~750 MB` DNA wiring priors sculpting `~10^14` synapses) against evolutionarily recent symbolic systems — spoken language (`~100k–300k yr`) and written text (`~5,300 yr`, Sumerian cuneiform / Egyptian hieroglyphs) — testing the hypothesis that human symbolic I/O ceilings (`~120–180 wpm` speech, `~238 wpm` silent reading, `~250–280 wpm` listening, Coupé et al. `~39 bits/s` universal linguistic rate, Zheng & Meister `~10 bits/s` conscious throughput vs. `~10^9 bits/s` sensory input) directly reflect evolutionary recency rather than hard thermodynamic limits:
  $$\text{Moravec Advantage}_{s} \approx f\bigl(\log_{10}(\text{EvolutionaryOnsetYears}_s),\; \text{GenomicPrior}_s,\; \text{PhysicalActuation}_s\bigr)$$
- **Inverse-Moravec Cognitive Prosthetics & Counter-Evidence**: Evaluates LLMs as humanity's deliberate silicon prosthetic engineered to offload our unoptimized large-text analysis/generation bottleneck. Steelmans both **Extended-Mind Synergy** (Clark & Chalmers) and **disconfirming evidence**: cortical cross-modal plasticity, infant rapid statistical learning, cognitive offloading/atrophy, automation bias, and real-world developer RCT rework illusions (`METR +38.8pp`).

> **Phase 8 Empirical Calibration Note (`2026-12-30`, `P8.01`–`P8.06` + Waves `1–4`, `0.8.0-phase8`)**: Live Ring 3C ingestion refines §9.5 with five audited empirical results (`inventory:phase8` `0 / 2,118` `unfilled_gap`, Validator Pass `4bk`) without scalar pooling (`pooledInverseMoravecScore: null`, `ZERO_CROSS_HORIZON_GRAND_MEAN`): (1) Across `12` neural subsystems spanning **`5.02` OOM** (`~5,000 yr` formal math to `~520M yr` chemosensation), exact `18,480`-partition permutation yields **`rho = +0.7866` (`p_1 = 0.002219`, `p_2 = 0.004275`)**, true `6/2/4` 2-factor intercept OLS reaches **`R^2 = 0.9369`** (`beta_phys = +0.9066`, `p = 0.001429`; non-tautological `4`-row strict motor sensitivity **`R^2 = 0.8623`**, `p = 0.0622`; 3-factor `genomic_prior_ordinal` collinear `p = 0.6712`); (2) Across `59` unit-pure `human_ai_bandwidth` rows (`12/12` subsystems linked), silicon exceeds human symbolic rates **`2.9502×–10,133.75×` (`bits/s`)** and **`3.9706×–6,089.54×` (`wpm`; `25.0×` QWERTY flagged symbolic)** at `5.5 bits/tok`, while humans win **interactive latency (`5.0×–21.4×` faster)**, `RULER 128K` retention (`44.5%` Mixtral vs. `90%`), and GB300 **`70.0×` power-cost penalty (`0.0143×` efficiency)** — though sparse MoE GPU-TGP-only serving (`13.68–36.95 bits/J`) exceeds whole-brain `1.96 bits/J` speech; (3) **Genomic Bottleneck & `FOXP2` Refutation (`falsified_myth`)**: neocortical connectome entropy (`88.1–656.3 TB`) exceeds raw T2T-CHM13 DNA (`763.8 MB`) by **`1.15×10^5×–8.59×10^5×`** and Zoonomia constrained DNA (`25.2–81.7 MB`) by **`1.08×10^6×–2.60×10^7×`**, while `Atkinson et al. (2018)` refutes a recent `FOXP2` selective sweep; (4) **Cognitive-Prosthetic Verification-Rate Split (`9+/9-`)**: scaffolded tutors (`+127.0%` to `+133.3%`) coexist with unguarded atrophy/bias (`-6.0 pp` to `-38.8 pp`, `Vaccaro 2024` Hedges' `g = -0.23`), with `4` EoC/Retraction/Preprint-critique works mechanically quarantined; and (5) **`27` pre-registered `cognitive_bandwidth_and_bci` forecasts** (`17` prereg + `10` ext, `5` balanced resolved `0.600`, `meanBrier = 0.304983`, `BSS = -0.270762`, Murphy residual `5.55e-17`) cleanly separate invasive cortical speech (`32–78 wpm`), evoked SSVEP (`4.45 bits/s`), and peripheral wrist sEMG (`20.9 wpm`).

### 9.6 Ring 3D (Paper IX): Conserved Neuromodulatory Drives, Performative Niche Construction, and Evolutionary Power Equilibria

- **Conserved Neuromodulatory Drive Architecture (Anti-Pop-Science Precision)**: Maps primary-cited biological drive circuits onto problem-solving, innovation, and resource/tool possession — replacing pop-neuroscience clichés with verified computational roles: **dopamine** as reward-prediction-error (RPE) and incentive-salience SEEKING rather than pure hedonic pleasure; **serotonin** as patience, inhibition, and social-rank calibration; **HPA/cortisol** as uncertainty/threat arousal down-regulated via control and predictability; and **oxytocin/vasopressin/endogenous opioids** as prosocial bonding and consummatory counter-mechanisms.
- **Performative Niche Construction & Intergenerational Policy Inheritance**: Formalizes the recursive environment-shaping principle (*an adaptive network with power to modify its environment reshapes that environment to confirm its training distribution*) uniting Laland/Odling-Smee **Evolutionary Niche Construction**, Friston **Active Inference**, Perdomo et al. **Performative Prediction**, and Boyd & Richerson **minimum-energy intergenerational cultural imitation**. When incumbent generations reward concentrated control, compute, and IP possession, subsequent cohorts born into that niche adopt the winning strategy by minimizing learning/risk energy — locking the loop across generations:
  $$\dot{x}_i = x_i\bigl(u_i(\mathbf{x}, \mathcal{E}_t) - \bar{u}(\mathbf{x}, \mathcal{E}_t)\bigr), \qquad \dot{\mathcal{E}}_t = \gamma\bigl(\mathcal{E}^*(\mathbf{x}) - \mathcal{E}_t\bigr)$$
- **Power-ESS vs. Cooperation & Structural Non-Moralism**: Tests where power-accumulating equilibria dominate Gaussian population distributions (Maynard Smith ESS, Moloch/multipolar races, frontier CapEx oligopoly, dual-class founder control) against verified **cooperative counter-equilibria** (Nowak's five rules for cooperation, Elinor Ostrom commons, Linux/Wikipedia, China's open-weight `DeepSeek`/`Qwen` margin compression, and antitrust/treaty institutions). Treats super-rich frontier AI firms analytically as predictable equilibria of neuro-evolutionary incentives plus scaling laws rather than moral anomalies — while strictly distinguishing *structural explanation* from *legal, fiduciary, or institutional accountability*.

> **Phase 9 Empirical Calibration Note (`2026-12-30`, `P9.01`–`P9.06` + Waves `1–4`)**: Live Ring 3D modeling (`bun run analyze:power-equilibria`, View `#73 v_power_equilibria_panel`, `pooledPowerEquilibriumScore: null`), pre-registered forecasts (`bun run score-forecasts v4-ring3d`, View `#76`, `ZERO_CROSS_HORIZON_GRAND_MEAN`), and zero-gap convergence (`bun run inventory:phase9`: `0 / 2,499` `unfilled_gap`, Pass `4br`, FAIR `0.9.0-phase9`) refine §9.6 with four audited results: (1) Across `21` full-factorial cases (`7/7/7`), `5/6` pure `3rd_degree` lock-in cases fall in `power_ess_lock_in` versus `6/7` `counter_lock_in` in `cooperative_or_commons_equilibrium`; (2) Closed-form & RK4 integration (`err <= 1.79e-9`) confirms Power-ESS `(0,0)`, bistable separatrix `x_crit = 0.3333`, under-calibrated fine backfire `F = 0.50 -> s_net = -0.0458` vs. break-even `F* = 1.1958` and escape `F_esc = 6.8553`, Hopf limit cycling (`x* = 0.1765`, `gamma_Hopf = 0.1381`, `amp = 0.9590` at `gamma = 0.08`), Perdomo performative wedges (`0.1111` at `rho=0.24`, `0.4832` at `rho=0.63`), inverse-Mills upper-tail shifts (`+1.7550` to `+3.3669 sigma`), Price–Lande drift (`+0.1846`), and Granovetter cascades (`0.9049..0.5895` at `mu=0.25`); (3) Live cross-ring calibrations confirm symmetric convergence across governance charters (`$709.807B` TTM CapEx `3.77×` D&A, `$1,278.752B` uncommenced leases, `$271.096B` net off-BS, `8/8` reverse acquihires `$43.150B`, `24/69 = 34.8%` commercial stance reversals vs. `0/12` academic & `0/11` hardware SPOF) alongside `3/3` dual-class/founder leverage tails (`Oracle`, `Meta`, `CoreWeave`) and China `8.77×–40.32×` API compression (`0` CN in ECI `165+`, `5/8` `L2→L1`); and (4) `28` `power_equilibria_and_coordination` forecasts (`18` prereg + `10` ext, `5` balanced resolved `0.400`, `meanBrier = 0.144500`, `BSS = +0.397917`) anchor out-of-sample falsification without financial, trading, or portfolio guidance.

### 9.7 Ring 2C (Paper X): History of Software, Distribution Regimes, and Digital Ownership Erosion (`1948–2026+`)

- **Dual-Layer Multi-Frame Architecture**: Combines (A) annual `1948–2026+` registry volume series (`Wikidata`, `Internet Archive`, `Steam`, `Software Heritage`/`GitHub`, `npm`/`PyPI`/`Cargo`, App Stores, `Product Hunt`/`YC`) with explicit left-truncation caveats and (B) a balanced `240–310` product survival, failure, and monetization cohort across `4` unified segments (`b2b_web_saas`, `desktop_creative_os_devtools`, `games_drm_storefronts`, `oss_local_first`) to defeat survivorship bias.
- **Ownership Erosion & Falsification**: Tracks the structural arc from `offline_perpetual` media (IBM 1969 unbundling, floppy/CD keys) → `drm_tethered` storefronts (Steam, Xbox, PlayStation) → `cloud_revocable` subscriptions (Adobe CC 2013, Office 365, always-online game shutdowns) alongside statutory pushback (*Stop Killing Games*, CA `AB 2426`, EU DCD `2019/770`). Steelmans genuine cloud/subscription benefits (security patching, cross-device sync, lower upfront entry, collaborative editing).

> **Phase 10 Empirical Calibration Note (`2026-12-30`, `P10.01`–`P10.10` + Waves `1–4`, `0.10.0-phase10`)**: Six audited historical laws (`L1–L6`, `bun run analyze:software-history`, `bun run inventory:phase10`: `0 / 6,488` `unfilled_gap`, Pass `4cc`, FAIR `0.10.0-phase10`, `pooledSoftwareSurvivalScore: null`, `pooledSoftwareLongevityLawScore: null`) anchor §9.7 without scalar pooling: (`L1`) Segment KM `S(20)`: `desktop 0.6666` (`n=96`) & `oss_local_first 0.6554` (`n=40`) vs. `b2b_web_saas 0.5189` (`n=120`, Cox Efron `HR=1.7569`, `p=0.0175`) & `games_drm 0.5175` (`n=40`, `HR=1.8166`, `p=0.0451`); (`L2`) Ungated surges (`SWH blobs 7.78×`, `Cargo 4.29×`, `GitHub 2.91×`, `Steam 3.05×` / `$642` median, `npm 2.15×` w/ `+31.24%` spam wedge, `CWS 2.41×` w/ `80% <100 users`) vs. gatekept controls (`Apple 24.85%–27.53%` rejections, `Google Play 1.32M` purge); (`L3`) GAAP fish curves (`Adobe -65.0% → $23.769B/$8.706B`, `Autodesk -$509.1M → $7.206B/$1.578B`, `Broadcom/VMware +148%`, `Unity -17.1%` & Sep 2024 cancellation) plus Mantel-Byar switch collapse (`-91.17%` `n=98`, `-99.30%` `n=100`); (`L4`) One-way `cloud_revocable` ratchet `8.33% → 39.36% → 67.86% → 85.71%` (`+77.38 pp / 10.29×`, `0/126` cloud→offline reversals), exogenous `t=0` `S(20)` `0.6733 > 0.5618 > 0.4832` (`HR=1.9418`, `p=0.0025`), `0/10` playable terminal cloud games vs. `10/11` continued OSS lineages, and EC `C(2026) 4110` (`1,294,188` ECI sigs) disclosure-without-ownership ceiling; (`L5`) `681.8×–865.8×` API deflation & `SO -99.32%` vs. `METR -18.8%` / `DORA -7.2%` / `GitClear 4×` clones; and (`L6`) `ai_native_2022_plus` early mortality (`S(3)=0.8138`, `S(4)=0.6781` vs. `2008–2021` `0.9240 / 0.8624`, `τ=4 p=0.0500`), bounded by `ψ` left-truncation (`0.9370 → 0.4052`) and Manski zombie `S(20)` `[0.4795, 0.5872]`. Strictly academic research — never financial or investment advice.

### 9.8 Ring 2D (Paper XI): The AI-Era "SaaS Apocalypse", Marginal-Code Collapse, and `2026–2031` Post-AI Product Architecture

- **Marginal-Code Supply Shock**: Tests whether AI coding/deployment compression drives measurable oversupply, CAC/distribution saturation, NDR decay, EV/NTM multiple compression, and seat-to-outcome pricing transitions across `30+` audited public `SEC EDGAR` SaaS bellwethers (`2019–2026+`) vs. steelmanned incumbent moats (`SOC2`/`HIPAA`/`FedRAMP` compliance liability, ERP switching costs, suite bundling, Jevons-style bespoke demand).
- **2026–2031 Post-AI Archetype Matrix & Timing Framework**: Evaluates `9` competing digital-product archetypes (including a `thin_ai_wrapper_crud_control` negative control) across code-commoditization exposure, non-code moat strength, ownership-backlash resilience, and distribution/CAC defensibility, coupled to `4–6` year historical platform-timing windows and pre-registered `2027–2035+` Brier-scored forecasts. Strictly academic research — never financial or investment advice.

> **Phase 11 Empirical Calibration Note (`2026-12-31`, `P11.01`–`P11.09` + Waves `1–4`, `0.11.0-phase11`; live repo now `0.12.0-phase12` with `67/67` tables, `87,324` rows, `87` SQL / `88` JSON views, `67` Parquet, `33,545` FTS5, `15/15` live lenses)**: `bun run analyze:saas-apocalypse` (View `#85 v_saas_equilibrium_panel`, `283` rows `1:1`, `pooledSaasEquilibriumScore: null`), `bun run score-forecasts` (`v5-ring2d`, View `#86`, `31` `software_and_saas_evolution` forecasts, `ZERO_CROSS_HORIZON_GRAND_MEAN`), and `bun run inventory:phase11` (`8` domains, `1,446` entities, **`0 / 8,648` `unfilled_gap`**, Pass `4cm`, FAIR `0.11.0-phase11`) refine §9.8 across five audited tests without scalar pooling: (`H1`) AI-era exact NDR `per_seat` `101.0%` (`n=17`, `7` `<100%`) vs. `non_seat` `115.0%` (`n=25`, MW-U `z=-3.2181`, `p=0.00129`; `30` `retired_from_10k` leave paired `n=4`); (`H2`) CR1 issuer-clustered OLS `ln(EV/NTM)` `ex_PLTR` jumps from pre-AI `R²=0.0568` (`β_per_seat=+0.0819`, `p=0.6733`) to AI-era `R²=0.5156` (Rule-of-X `2.5403×`, **`β_per_seat=-0.2900` = `-25.17%`**, `p=0.009885`; `PLTR` `n=1` isolated at `40.25×` EV/NTM / `147.59%` 2026 Q R40); (`H3`) universal GAAP CAC payback inflation across both `per_seat` (`24.78→40.47 mo`, `+63.3%`, `p=0.000146`) and `non_seat_ex_pltr` (`26.50→36.935 mo`, `+39.4%`, `p=0.000055`; AI-era gap `p=0.7350`); (`H4`) two-factor CES (`α=0.50`, `p_D/p_C=681.8×`) shifts `96.31%` of value share to scarce distribution at `σ=0.50` (`50.0%` at `σ=1.0`, `3.69%` at `σ=1.5`); and (`H5`) exact `N=969` SMAA positive simplex identifies **`5/9` Pareto-optimal archetypes** (`embedded_transaction_rail` `#1` `47.99%`, `open_core_protocol_runtime` `#1` `40.35%`, tied `regulated_liability_verification`/`physical_hardware_coupled` `#1` `22.50%` / Top-3 `87.10%`, `human_trust_curated_network` `#1` `2.17%`) while locking negative control `thin_ai_wrapper_crud_control` at **`#9/9` across `100.0%`** (`1/6=16.67%` analog survival vs. `30/48=62.50%`). Balanced `v5-ring2d` resolved anchors (`n=7`, `4/3`) score `meanBrier=0.219516`, `BSS=+0.103643`. Strictly academic research — never financial or investment advice.

---

## 10. Structural Bottlenecks, Universal AI Future Trajectories (2025–2040+), and Claim Reality-Check

### 10.1 Thirteen Tracked Structural Bottlenecks (`data/registries/blockers.yaml`)

| # | Blocker ID | Ring | Core Mechanism | Primary Tracking Indicators |
| :---: | :--- | :---: | :--- | :--- |
| **1** | `blk/static-data-exhaustion` | 1 | Exhaustion of clean Wave 1 text/media + post-2022 **AI-Slopification**, human Q&A influx collapse, and bot-majority open-web enclosure/poison traps. | Epoch effective text stock, DPI `robots.txt` block rate, Cloudflare Radar bot/AI-crawler share, Stack Exchange human Q&A influx, synthetic web share. |
| **2** | `blk/wave3-privacy-telemetry` | 1 | Corporate GDPR/HIPAA/MDM walls block Wave 3 desktop telemetry (Skydive/Computer Use) on high-value enterprise workflows. | Enterprise vs. consumer OSWorld/WorkArena score gap, telemetry policy opt-out rates. |
| **3** | `blk/verification-gap` | 1 | RLVR excels in formally verifiable domains (code/math/cyber) but fails to prevent collapse in fuzzy, non-verifiable domains. | Verifiable vs. non-verifiable domain benchmark divergence; Shumailov collapse tests. |
| **4** | `blk/compounding-step-decay` | 1 | Per-step error compounds exponentially ($p^n$) across long-horizon multi-app workflows lacking cheap rollback. | `pass^k` consistency on τ-bench/OSWorld, METR 80% vs. 50% time-horizon spread. |
| **5** | `blk/continual-online-learning` | 1 | Static frozen weights + brittle context windows prevent true on-the-job skill acquisition without catastrophic forgetting. | Continual learning benchmarks, sample-efficiency ratio vs. human biological baseline. |
| **6** | `blk/ood-algorithmic-novelty` | 1 | Interpolating known ML code/papers (PaperBench) ≠ inventing paradigm-shifting novel architectures or scientific theories. | Verified novel peer-reviewed discoveries, ARC-AGI-2 private efficiency, RSI-Bench OOD tasks. |
| **7** | `blk/physical-wetlab-latency` | 1–2 | Moravec's Paradox 2.0: wet-lab biology, materials synthesis, clinical trials, and fabs face irreducible wall-clock physics. | Novel FDA approval timelines, automated lab-loop cycle times, robotics sim-to-real gap. |
| **8** | `blk/energy-grid-zoning-ceilings` | 2 | 3–7 yr utility interconnection queues, transformers, nuclear timelines, water/land moratoriums, and local backlash. | LBNL queue wait times, delayed/cancelled GW in `data-centers.jsonl`, industrial electricity CPI. |
| **9** | `blk/capex-depreciation-patience` | 2 | 3–6 yr GPU depreciation overhang + corporate/SPV debt + circular vendor financing outpacing verified AI net profit. | GPU depreciation breakeven ratio, CapEx/AI-revenue multiple, hyperscaler FCF, neocloud spreads. |
| **10** | `blk/liability-insurability-trust` | 2–3 | Tort liability, malpractice, regulatory approval (FDA/SEC/bar), and cyber-insurability stall 99%-accurate autonomous deployment. | Insurance underwriting policies, regulatory autonomy clearances, enterprise deployment RCTs. |
| **11** | `blk/macro-demand-fiscal-shock` | 2–3 | Rapid displacement compresses labor share & OECD labor-tax revenue faster than reinstatement or fiscal redesign. | Labor share of GDP, entry-level hiring share (Apprenticeship Cliff), sovereign debt-service ratios. |
| **12** | `blk/geopolitical-chokepoint-shock` | 3 | Taiwan/TSMC fab concentration, EUV/HBM embargoes, critical-mineral restrictions, or kinetic conflict disrupt global compute. | Chokepoint concentration indices, export-control events, sovereign fab diversification lead times. |
| **13** | `blk/adversarial-agentic-security` | 1–2 | Unsolved indirect prompt injection in Wave 3/MCP agents, data poisoning/sleeper backdoors, weight/abliteration proliferation, and autonomous cyber offense outpacing enterprise patching. | Indirect prompt-injection ASR, zero-day vs. patch-latency ratio, RLVR reward-hacking rates, cyber-insurance exclusions. |

### 10.2 Five Competing Multi-Decade AI Regime Hypotheses (2025–2040+)

Rather than testing a narrow binary "RSI by 2030" claim, `ai-research` continuously evaluates **five universal macro-regimes**, modulated by **Sovereign Defense Floor** and **Geopolitical Shock** boundary conditions:

| Regime | Core Trajectory Hypothesis | Key Confirming Signals (2027–2040) | Key Falsifying Signals |
| :--- | :--- | :--- | :--- |
| **Regime A: Fast Takeoff / Recursive Self-Improvement (RSI)** | Autonomous AI R&D closes the algorithmic self-improvement loop, compressing decades of AI/software progress into years (2027–2033). | Sustained >80% autonomous `RE-Bench`/`PaperBench` at human-expert parity; verified AI-invented SOTA architectures/kernels (`KernelBench`/`RSI-Bench`); METR 80% horizon reaching multi-day/week before 2030; net positive dev RCT speedup >100%. | Persistent `RE-Bench`/`RSI-Bench` ceilings; OOD novelty stalls; changepoint tests show flat or decelerating ECI slope after controlling for test-time compute. |
| **Regime B: Jagged Bounded Domain Superintelligence (Tool-AI)** | Superhuman performance and profitable ROI in formally verifiable/digital domains (Code, Math, Cyber, molecular design, narrow GUI workflows), paired with persistent ceilings in tacit, non-verifiable, and physical domains. | Huge gains in software/cyber/math/bio-informatics + profitable enterprise software ROI covering GPU depreciation, while `OSWorld` messy enterprise tasks, non-verifiable reasoning, and wet-lab timelines lag significantly. | Either uniform general autonomy across messy open-ended domains (→ Regime A) OR enterprise ROI fails to clear depreciation breakeven (→ Regime E). |
| **Regime C: Multi-Wave S-Curves and Post-Transformer Paradigms** | Transformer scaling hits Wave 1–3 diminishing returns, creating multi-year plateaus punctuated by non-Transformer paradigm breakthroughs (continual learning, active world models, neuro-symbolic) across 2028–2040+. | Clear structural-break deceleration in pure Transformer scaling followed by step-function jumps from genuinely distinct architectures solving sample efficiency (`10^4x` gap) and continual learning. | Unbroken smooth Transformer scaling without architectural discontinuity (→ Regime A/B) or persistent stagnation across all paradigms. |
| **Regime D: Physical, Institutional, and Adoption Saturation (Solow Paradox 2.0)** | Frontier models achieve high cognitive benchmarks, yet grid/GW bottlenecks, legal liability/insurability, corporate privacy walls, wet-lab latency, and organizational inertia decouple benchmark IQ from macroeconomic TFP growth for 10–20+ years (mirroring 1890s Electrification). | High ECI/benchmark scores coexisting with flat Penn World Table TFP, modest (<15%) real-world RCT productivity gains, low autonomous enterprise adoption, and multi-year grid/regulatory delays. | Rapid macroeconomic TFP acceleration (>+1.5%/yr sustained) and fast autonomous deployment across regulated sectors. |
| **Regime E: Financial / CapEx Bubble Reset and Digestion Phase** | Unclosed capability/reliability gaps, 3–6 yr GPU depreciation overhang, corporate/SPV debt strain, or labor-demand contraction outlast investor patience — triggering a 1847-Railway / 2001-Telecom style capital pullback and multi-year consolidation (while cheap surviving infrastructure & open weights diffuse slowly, cushioned partially by Sovereign Defense Floors). | Sharp hyperscaler CapEx cuts (>20% YoY), neocloud/SPV debt restructurings, steep equity/valuation drawdown, contraction in frontier training cluster starts — *unless* offset by direct state/defense compute bailouts. | Verified net AI gross profit overtakes annualized GPU depreciation with rising hyperscaler ROIC and uninterrupted private CapEx expansion. |

### 10.3 Lab-Claim and Shareholder-Hype Audit Protocol (`ClaimAuditRecord`)

To test objectively whether frontier lab reports (Anthropic, OpenAI, Google DeepMind, Meta, xAI) reflect real empirical capabilities vs. investor/shareholder narrative inflation — with **zero ad hominem**:
1. **Extract Dated Quantitative Claims**: Record exact launch-day benchmark scores, autonomous-capability claims, economic forecasts, and safety/RSP milestones with verbatim links.
2. **Audit Against Six Objective Checks**:
   - *Harness & Effort Parity*: Did the headline score use a proprietary scaffold or $10\times$–$100\times$ hidden test-time compute (`Compute-Normalized Capability`)?
   - *Independent Reproduction (`Δ_hype`)*: Compare against independent evaluations (Epoch AI, METR, Artificial Analysis, LMArena, EvalEval EEE).
   - *Selective Reporting Check*: Flag omitted standard benchmarks (`File-Drawer Bias Index`).
   - *Contamination Exposure*: Compare static public benchmark gains against live/private holdouts (`LiveCodeBench`, `FrontierMath`, `ARC-AGI-2`).
   - *Ecological Reality Check*: Compare claims against real-world human productivity RCTs.
   - *Retrospective Forecast Calibration*: Score prior 12–36 month lab predictions via **Brier Score** against realized outcomes.

> **Phase 4 Empirical Calibration Note (`2026-12-27`, `P4.24–P4.32`)**: All `13/13` structural blockers carry verified primary `source_ids` (`data/registries/blockers.yaml`). Ring 4 now tracks **`47` ecological ground-truth studies across `6` pillars** (`20` ctrl, `27` obs/discrete, `42/45` SHA + `3` `null` Nature `503`, `0` `tier4`; `P4.24` + `P4.26`), **`39` frontier-lab claim audits** (`34` resolved, `5` pending/unverifiable; `P4.25`), **`181` defensive-only AI security audits across `8/8` `SecurityDomainSchema` domains** (`19` confirmed incidents, `0` deferred; `P4.26–P4.31`), and **`56` pre-registered / baseline forecasts** (`34` preregistered + `22` external, `6` resolved, `55/56` SHA; valid `2030`/`2040` Regime `A`–`E` simplices with `H = 2.1673` / `2.2590` bits, dominant `regime-b-jagged-tool-ai` `0.32` / `0.28`; `P4.32`). See [`content/audits/structural-blockers-and-regimes.md`](content/audits/structural-blockers-and-regimes.md).

---

## 11. Master Data-Source and Provider Dictionary

### 11.1 Tier A1 — Open Model, Eval, Pricing, and R&D Providers (Zero API Key Required)

| Provider ID | Resource / Verified Endpoint | Format | License / Terms | Canonical Target | Known Caveats |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `epoch-models` | `https://epoch.ai/data/notable_ai_models.csv` & `all_ai_models.csv` | CSV | **CC BY 4.0** | `models`, `compute`, `metascience` (acad share) | FLOP estimates have uncertainty intervals; preserve confidence bounds. |
| `epoch-benchmarks` | `https://epoch.ai/benchmarks/use-this-data` + `github.com/epoch-research/eci-public` | ZIP/CSV/Py | **CC BY 4.0** / MIT | `evals`, `composites` (ECI) | Bayesian MCMC ECI fit uses `PyMC`/`ArviZ` in `analysis/`. |
| `evaleval-eee` | `huggingface.co/datasets/evaleval/EEE_datastore` | JSON/Parquet | **MIT** + Anti-Contam | `evals` (multi-harness) | Ingest aggregate scores/metadata ONLY; never mirror test prompts/items. |
| `metr-horizon` | `github.com/METR/eval-analysis-public` & `METR/cross-domain-horizon` + dev RCT repos | DVC/CSV/Py | Open Research | `composites` (50%/80% horizon), `real-world-rcts`, `evals` (RE-Bench) | Version-pin Time Horizon methodology (1.0 vs. 1.1+). |
| `lmarena` | `huggingface.co/datasets/lmarena-ai/leaderboard-dataset` | Parquet/CSV | Open Dataset | `composites` (Arena Elo) | Track style/verbosity bias; store confidence intervals (`rating_lower/upper`). |
| `swebench` | `github.com/swe-bench/swe-bench.github.io` (`data/leaderboards.json`) | JSON | MIT | `evals` (SWE-bench) | Always capture `scaffold`/`harness_name` alongside score. |
| `terminal-bench` | `github.com/harbor-framework/terminal-bench-website` (`tbench.ai`) | TS/JSON | Open Source | `evals` (Terminal-Bench) | Schema resides in frontend `data.ts`; pin parser tests. |
| `arc-prize` | `https://arcprize.org/media/data/leaderboard/evaluations.json` & `models.json` | JSON | Public Leaderboard | `evals` (ARC-AGI-1/2 + `$/task`) | Crucial for Compute-Normalized Capability curves. |
| `osworld` | `os-world.github.io` & OSWorld-Verified public leaderboard JSON/GitHub | JSON/CSV | Apache-2.0 | `evals` (OSWorld-Verified) | Distinguish raw OSWorld from repaired OSWorld-Verified. |
| `openrouter` | `https://openrouter.ai/api/v1/models` | JSON API | Public API | `models-tier2`, `pricing-perf` | Watch `"-1"` sentinel for dynamic router pricing; note list vs. fee prices. |
| `models-dev` | `https://models.dev/catalog.json`, `models.json`, `api.json` (`anomalyco/models.dev`) | JSON/TOML | Open Source | `models-tier2`, `pricing-perf`, capabilities | Community-curated TOML validated by CI; cross-check against OpenRouter. |
| `litellm-prices` | `raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json` | JSON | MIT | `pricing-perf` (historical backfill via git history) | Git commit history enables exact historical pricing backfill! |
| `huggingface-hub` | `https://huggingface.co/api/models` + open model `README.md` cards | JSON/MD | Per-model SPDX | `models_tier2`, `sources`, `open-cards` | Full-population audit (`N=410` official repos); only snapshot verbatim `README.md` for `PERMISSIVE_SNAPSHOT_LICENSES` + backfill `safetensors.total`. |
| `model-cards` | Official closed system cards, model cards, arXiv reports & classic OSI GitHub READMEs | MD/Digest | Per-Source / Proprietary | `models_tier2`, `sources`, `open-cards`, `digests` | Adapter #18: achieves **`1,199/1,199` (`100.0%`)** local `.md` coverage (`249` verbatim OSI `open-cards/` incl. `12` classic GitHub mirrors + `830` Pass 4a.2 isolated grounded analytical `digests/`). |
| `model-enrichment` | HTTP-200 verified official lab/paper URL upgrades, verified specs, architecture/license reconciliation & family closure | JSONL/YAML | Primary Lab / HF / Paper | `models_tier2`, `sources` | Adapter #19: achieves **`1,196/1,199` (`99.7%`)** official Grades `A–C` (`3` audited Grade `D` hubs, `0` Grade `E`/`F`), `0` thin/corrupt stubs, and `0 / 17,985` `unfilled_gap` inventory cells. |
| `hf-open-llm` | Hugging Face Open LLM Leaderboard v1 & v2 Parquet (`open-llm-leaderboard/contents`) | Parquet | Open Dataset | `evals`, `sources` | Adapter #20: `+453` deduplicated evals; filter archival v1 strictly by official-org HF alias allowlist (`Flagged=true` set on all archival rows); v2 `GPQA Raw` maps to GPQA Main. |
| `stanford-helm` | Stanford CRFM HELM Capabilities `v1.12.0` + Lite `v1.13.0` zero-auth GCS JSON | JSON | **CC BY 4.0** / Apache-2.0 | `evals`, `sources` | Adapter #21: `+438` EEE-deduplicated evals; Lite `WMT 2014` maps to 5-pair X→EN `bench/wmt14-5pair-en` (NOT `en→de`); Lite `MMLU` tagged `helm-lite-v1.13.0-5subj`. |
| `paper-evals` | Primary foundational model papers & open-card YAML pre-training token extraction | JSONL/MD | Primary Paper / Per-Card | `evals`, `compute` | Adapter #22: `+53` primary-paper `self_reported` evals + `+23` compute records (incl. Tier-1 `OLMo-7B` + `22` open-card `training_tokens_trillions`). |
| `arxiv-api` | `http://export.arxiv.org/api/query` | Atom XML | arXiv / CC | `sources` (papers) | Rate-limit strictly (<=1 req/3s); respect per-paper license tag. |
| `semantic-scholar` | Semantic Scholar Academic Graph API (free tier) | JSON API | ODC-BY / API Terms | `sources` (citations, impact) | Optional free key increases rate limit cleanly. |

### 11.2 Tier A2 — Open Corpus and Scholarly Supply Metadata Providers (Zero/Free Auth)

| Provider ID | Resource / Verified Endpoint | Format | License | Canonical Target | Verified Technical Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `openalex` | `https://api.openalex.org/works?group_by=primary_topic.field.id` (filter `is_oa`, `type`, `best_oa_location.license`, `open_access.oa_status`, `publication_year`; optional `OPENALEX_API_KEY` Bearer header) | JSON API | **CC0** | `openalex-field-stats`, `field-token-stock`, `training_sources`, `sources` | Live 26-field + unclassified work/prose counts split by OA, permissive vs. restricted/unlicensed OA, OA status, `pre_2022_cleanroom`, and 2010–2026 annual curves. |
| `core-ac-uk` | `https://core.ac.uk/data-providers` (`__NEXT_DATA__`) + `GET https://api.core.ac.uk/v3/data-providers/{id}/stats` | HTML/JSON + REST API v3 | Open Access Metadata | `core-data-providers` (**16,260 providers**) | Bulk SSR JSON exposes all 16,260 providers (`id`, `rorId`, `openDoarId`, geo); API v3 (free key) enriches doc/full-text counts. |
| `scolary` | `https://scolary.com/tools` (`<astro-island props>` serialized tuple JSON) | HTML/Astro JSON | Directory Metadata | `scolary-tools` | Deterministic Astro tuple decoder (`[0, val]` / `[1, arr]`) yields `{slug, name, description, category, isFree, icon}`. |
| `software-heritage` | `https://archive.softwareheritage.org/api/1/stat/counters/` | JSON API | Open Archive | `sources` (code supply) | Live global counters of deduplicated source-code blobs, repos, and revisions. |
| `common-crawl` | `https://commoncrawl.github.io/cc-crawl-statistics/` & index stats | CSV/JSON | Public Stats | `sources` (web supply) | Monthly page counts, uncompressed TiB, TLD, and language shares. |
| `data-provenance` | `https://dataprovenance.org` / GitHub datasets | JSON/CSV | Open Research | `sources`, `usage-evidence`, `blockers` (`robots.txt` attrition) | Audits licensing, consent, and web-domain scraping restrictions. |
| `open-corpora-cards` | 12 reference corpora: The Pile (`2101.00027`), RedPajama v1/v2 (`2411.12372`), peS2o, Dolma v1.6/v1.7 (`2402.00159`), The Stack v2 (`2402.19173`), FineWeb/Edu (`2406.17557`), DCLM (`2406.11794`), Common Pile v0.1 / Comma (`2506.05209`), Nemotron-CC (`2412.02595`), OLMo 2 / Dolmino (`2501.00656`) | arXiv HTML + HF READMEs | CC-BY / ODC-BY / Apache-2.0 / MIT | `open-corpora`, `open-corpus-mixes`, `sources` | Zero-auth deterministic LaTeXML + Markdown table parsers (`273` rows / `31` waterfall slices; `bigcode/the-stack-v2` 401-gated card replaced by open `arXiv:2402.19173`). |
| `bibliographic-meta` | OCLC Inside WorldCat (`632.5M` records), Internet Archive Solr API (`53.94M` texts / `5.76M` books), Project Gutenberg `pg_catalog.csv` (`78.6k` eBooks), HathiTrust `hathi_file_list.json` (`18.7M+` vols), Epoch AI `arXiv:2211.04325`, Wikipedia Anna's Archive public-record summary (shut down `2026-12-16`) | HTML/JSON/CSV Metadata Only | Public Facts / CC0 / CC-BY | `training_sources`, `field-token-stock`, `sources` | **Metadata counts ONLY** (Pass `4n` enforced) — zero shadow-domain scraping, zero Cloudflare bypass, zero copyrighted payloads or torrent links. |
| `cloudflare-radar` | `https://api.cloudflare.com/client/v4/radar/` (Bot/Human & AI Crawler telemetry) | JSON API | Free Token / Public Telemetry | `sociology-indicators`, `blockers` | Tracks live automated vs. human HTML traffic (~57.5% bots) & AI scraper share (~18%). |
| `stack-exchange-de` | Stack Exchange Data Explorer (`data.stackexchange.com`) & Archive | SQL/XML Dump | **CC BY-SA 4.0** | `sociology-indicators`, `sources` | Measures post-2022 collapse in fresh human technical Q&A posting (`human_qa_influx_index`). |

### 11.3 Tier A3 — Open Physical Infrastructure, Energy, Financial, and Macro Providers

| Provider ID | Resource / Verified Endpoint | Format | License | Canonical Target | Known Caveats |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `epoch-datacenters` | `https://epoch.ai/data/data_centers/data_centers.csv` (+ timelines & cooling CSVs) | CSV/ZIP | **CC BY 4.0** | `data-centers` | Satellite-verified MW, cooling, timelines, owners, and CapEx. |
| `epoch-chipsales` | `https://epoch.ai/data` (AI Chip Sales & Hardware Hub) | CSV/ZIP | **CC BY 4.0** | `chip-supply` | Global H100-equivalents, vendor mix, power draw, and hardware spend. |
| `sec-edgar-xbrl` | `https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json` | JSON API | **US Public Domain** | `corporate-financials` | Zero API key; requires compliant `User-Agent` header and <=10 req/s. |
| `lbnl-queued-up` | Lawrence Berkeley National Lab *Queued Up* interconnection dataset | XLSX/CSV | US Gov Open Data | `macro-labor-series`, `blockers` | Authoritative US utility transmission queue wait times. |
| `iea-eia-energy` | U.S. EIA Open Data API & IEA Electricity / Data Centre reports | JSON/CSV | Public / IEA Terms | `macro-labor-series`, `data-centers` | Track regional industrial electricity prices near data-center hubs. |
| `fred-bls` | St. Louis FRED (`fred.stlouisfed.org`) & U.S. BLS APIs | CSV/JSON | Public / FRED Terms | `macro-labor-series`, `equity-valuations` | CapEx % GDP, labor share, wages, real 10Y yields (`DFII10`), and HY credit spreads (`BAMLH0A0HYM2`). |
| `shiller-cape` | Robert Shiller Yale Stock Market & CAPE Dataset (`shillerdata.com`, 1881–Present) | XLS/CSV | Academic Open | `equity-valuations` | 145+ years of monthly/annual S&P 500 CAPE, real earnings, and interest-rate valuation cycles. |

### 11.4 Tier A4 — Open Long-Durée Historical, Geopolitical, Demographic, and Metascience Providers (Ring 3)

| Provider ID | Resource | Coverage | License | Canonical Target |
| :--- | :--- | :--- | :--- | :--- |
| `jst-macrohistory` | Jordà–Schularick–Taylor Macrohistory Database (`macrohistory.net`) | 1870–Present (18 countries) | Academic Open | `sovereign-macro` (debt, crises, rates, returns) |
| `maddison-project` | Maddison Project Database (University of Groningen) | 1–Present (global GDP/cap) | **CC BY 4.0** | `sovereign-macro`, `long-waves` |
| `imf-global-debt` | IMF Global Debt Database & World Economic Outlook | 1950–Present | IMF Open Data | `sovereign-macro` |
| `un-wpp` | UN World Population Prospects (`population.un.org`) | 1950–2100 | **CC BY 3.0 IGO** | `demographics-fiscal` |
| `oecd-revenue` | OECD Global Revenue Statistics API | 1965–Present | OECD Open | `demographics-fiscal` (labor/payroll tax share) |
| `sipri-milex` | SIPRI Military Expenditure Database (`sipri.org`) | 1949–Present | Open Attribution | `defense-budgets` |
| `penn-world-table` | Penn World Table (PWT) | 1950–Present | **CC BY 4.0** | `metascience-tfp` (TFP, capital stock) |
| `usgs-minerals` | USGS Mineral Commodity Summaries | Annual Global | US Public Domain | `supply-chokepoints` (copper, gallium, germanium) |
| `fda-uspto` | FDA Novel Drug Approvals & USPTO PatentsView API | Historical–Present | US Public Domain | `metascience-tfp` |
| `ifr-world-robotics` | International Federation of Robotics (IFR) World Robotics (Ring 2B) | 2015–Present | Report Attribution | `robotics-deployments`, `macro-labor-series` |
| `onet-database` | O*NET Occupational Task & Physical Dexterity Database (Ring 2B) | Annual US SOC | **CC BY 4.0** | `occupation-exposure` |
| `ilostat` | ILOSTAT International Labour Organization Database (Ring 2B) | Quarterly Global | **CC BY 4.0** | `macro-labor-series`, `occupation-exposure` |
| `eurostat-labor` | Eurostat Labour Force Survey & Manufacturing API (Ring 2B) | Monthly EU-27/DE | **CC BY 4.0** | `macro-labor-series` |
| `humanoid-shipment-trackers` | Independent Humanoid Shipment Audits — IFR / Counterpoint / SAG (Ring 2B) | Quarterly 2024+ | Report Attribution | `robot-platforms`, `robotics-deployments`, `claim-audits` |

### 11.5 Tier B — Optional `.env`-Gated Enriched Providers

Core repo runs with **zero secrets**. Optional `.env` adapters unlock higher-resolution enrichment:
- **Artificial Analysis API v2** (`GET https://artificialanalysis.ai/api/v2/language/models/free`, header `x-api-key`) — independent Intelligence Index (pinned by `intelligence_index_version`), throughput, TTFT, pricing.
- **CORE API v3 Key** (`CORE_API_KEY`) — higher rate limit for per-provider `/v3/data-providers/{id}/stats` enrichment across the 16,260 providers.
- **Web Search & Reader APIs** (`EXA_API_KEY`, `TAVILY_API_KEY`, `BRAVE_API_KEY`, `FIRECRAWL_API_KEY`) — automated release-day discovery and clean Markdown extraction.
- **LLM Structured Extraction** (`GEMINI_API_KEY` or `OPENROUTER_API_KEY`) — Zod-constrained extraction of release cards, system cards, and SEC footnotes into `staging/` for mandatory human review.

### 11.6 Tier C — Official Primary Lab and Hyperscaler Channels (RSS / Release Watchlist)

OpenAI (blog, system cards, API changelog, Skydive notes) · Anthropic (news, research, system cards, RSP updates, alignment science) · Google DeepMind & Gemini (blog, tech reports, model cards) · Meta AI (Llama model cards, papers, FAIR) · DeepSeek (GitHub/HF tech reports) · Alibaba Qwen (blog, HF, GitHub) · xAI (news, model cards) · Mistral AI · Moonshot AI (Kimi) · Zhipu AI (GLM) · Cohere · AllenAI (OLMo/Dolma/Tulu) · EleutherAI · NVIDIA · Microsoft Research · Apple ML Research · Hyperscaler Investor Relations (MSFT, GOOGL, META, AMZN, ORCL, NVDA, TSMC, CoreWeave).

### 11.7 Tier D — Independent Research, Forecasting, Safety, and Policy Trackers

Epoch AI Research · METR · Data Provenance Initiative · Apollo Research · Redwood Research · UK AISI / US CAISI · Stanford CRFM / HAI AI Index · Metaculus (calibrated community forecast baseline) · Imperva (Thales) Annual Bad Bot Reports · C2PA (Coalition for Content Provenance and Authenticity) · SemiAnalysis · Interconnects (Nathan Lambert) · Ahead of AI (Sebastian Raschka) · Simon Willison · Andrej Karpathy · Gwern · Public federal copyright/antitrust litigation dockets (CourtListener/RECAP) · Municipal/state data-center zoning & energy-commission trackers.

---

## 12. Research Methodology, PRISMA-AI Pipeline, and Web-Search Playbook

### 12.1 Deterministic Hybrid Ingestion Workflow

1. **Fetch & Cache**: Bun adapter fetches upstream endpoint with explicit timeout, retry/backoff, and rate limits, saving raw payload to gitignored `.cache/raw/<provider>/<date>/` and computing its `SHA-256` content hash.
2. **Normalize & Resolve**: Maps external vendor identifiers through `data/registries/aliases.yaml` and `fields.yaml` into canonical IDs; flags any unresolved new model/provider IDs explicitly.
3. **Validate & Stage**: Validates output strictly against `packages/schema` Zod v4 contracts and writes human-readable diff patches into `staging/<run-id>/` alongside a `PrismaScreeningLog` entry.
4. **Human / PR Review Gate**: Researcher reviews staging diffs (verifying `E1`–`E5` evidence citations, `self_reported` vs. `independent` eval tags, and zero duplicate entities) before merging into canonical `data/` and `content/`.
5. **Compile & Export**: `bun run validate && bun run build:db && bun run export:parquet` rebuilds `dist/ai-research.sqlite` (with FTS5 full-text search), `dist/parquet/*.parquet`, `dist/views/*.json`, and `dist/croissant.json`.

### 12.2 Structured Web-Search and Discovery Playbook

Standardized search query templates used during scheduled sweeps and release-day ingestion:

- **New Frontier / Open Model Releases & System Cards**:
  - `("<Lab>" OR "DeepSeek" OR "Qwen" OR "Mistral") ("model card" OR "system card" OR "technical report") filetype:pdf after:YYYY-MM-DD`
  - `site:arxiv.org ("technical report" OR "pretraining" OR "reasoning model" OR "computer use") (FLOPs OR "tokens" OR "benchmark")`
- **Training Data, Publisher Licensing Deals, and Regulatory Disclosures**:
  - `("OpenAI" OR "Anthropic" OR "Meta" OR "Google") ("licensing deal" OR "training data" OR "EU AI Act" OR "court filing" OR "discovery") (books OR journals OR Reddit OR publisher)`
  - `("Dolma" OR "FineWeb" OR "Common Pile" OR "Stack v2" OR "peS2o") ("token count" OR "domain distribution" OR "deduplication")`
- **Wave 3 Computer-Use Telemetry and Privacy Friction**:
  - `("Skydive" OR "Computer Use" OR "desktop agent") ("screen recording" OR "telemetry" OR "training data" OR "privacy policy" OR "OSWorld")`
- **Data Centers, Grid Queues, Zoning, and Corporate Debt**:
  - `("AI data center" OR "Stargate" OR "gigawatt") ("moratorium" OR "zoning" OR "interconnection queue" OR "PPA" OR "nuclear" OR "SPV" OR "GPU debt")`
- **Ecological Ground Truth (RCTs and Claim Audits)**:
  - `("randomized controlled trial" OR "RCT") ("LLM" OR "AI coding" OR "AI agent") ("productivity" OR "developers" OR "clinical")`

### 12.3 Release-Day Ingestion Checklist (Tier-1 Model Launch)

1. Archive primary announcement, model card, and system card URLs to Wayback Machine; compute local SHA-256 hash in `.cache/raw/`.
2. Create `PrimarySource` record (`full_markdown_snapshot` if open-licensed, `structured_digest_only` if proprietary).
3. Add `ModelRelease` entry + cross-provider aliases in `aliases.yaml`.
4. Log launch-day benchmarks as `source_type: self_reported` (noting exact harness/reasoning effort and computing initial Selective Reporting Bias score).
5. Capture Day-0 pricing/context from OpenRouter / Models.dev / LiteLLM.
6. Log any disclosed training compute (`TrainingComputeRecord`), corpus evidence (`E1`/`E2`), or major timeline/capability claims (`ClaimAuditRecord`).
7. Follow up at Day +7 and Day +30 to ingest independent evaluations (`Epoch`, `METR`, `LMArena`, `SWE-bench`, `OSWorld`, `ARC-AGI`, `Artificial Analysis`) and compute `Δ_hype`.

### 12.4 Dual-Track Research Telemetry & Two-Stage Pre-Squash Freeze Protocol (Ring M — Paper XIII)

1. **Dual-Track Coverage**: `bun run extract:methodology` ingests both interactive human+agent sessions (Day 0 onward, incl. subagents) and autonomous sidecar runner ticks (Phases `4–13`, incl. subagents), joined with `git log`, `.cache/phase-runner/state.json`, `runs/`, `data/audits/prisma-logs.jsonl`, and compiled SQLite stats.
2. **Strict Turn-Bounded Active-Time Accounting**: Active agentic duration sums strictly bounded LLM inference + tool execution intervals, excluding human reading/thinking gaps, cron sleep, and quota-wall pauses. Every session publishes deterministic `60s` / `180s` (primary) / `300s` inter-event cap sensitivity bounds (`active_sensitivity_60s_seconds <= active_agentic_seconds <= active_sensitivity_300s_seconds <= wall_clock_seconds`).
3. **Mechanical Zero-PII Sanitization**: Before writing to `data/methodology/`, session IDs are one-way SHA-hashed (`sess-<12-16 hex>`); all raw prompts, local workstation paths (`/Users/...`, `/home/...`, and local `file:` URIs), email addresses, secrets, and unhashed UUIDs are stripped and mechanically rejected by `.strict()` Zod v4 validators (`packages/schema/src/methodology.ts`).
4. **Two-Stage Pre-Squash Clean-Room Freeze**: Initial Phases `0–12` telemetry extraction, deterministic `bun run analyze:methodology` metrics, and Lens 15 dashboard views run in `P12.16` (`freeze_tag: "phase12_initial"`), followed by Python/SVG `analysis/methodology_audit.py` and Paper XIII compilation in `P13.25–P13.26`. Immediately before `P13.29` squashes private git history and flips the repo public, `P13.28` executes a final freeze (`--freeze phase13_pre_squash_final`), refreshes `analysis/methodology_audit.py` + Paper XIII + Lens 15 views, and certifies clean-room reproducibility strictly from sanitized `data/methodology/` tables with zero dependency on local brain logs or pre-squash git commits.

---

## 13. Statistical Reproducibility, FAIR Compliance, and Concentric 13-Paper Publication Program

### 13.1 Dual-Runtime Boundary Contract

- **Bun + TypeScript (`packages/`, `apps/playground/`)**: Owns all schema definitions (`67` registered tables), upstream ingestion adapters, entity resolution, CI validation, SQLite FTS5 + Parquet export, CLI queries, and static 15-Lens web observatory rendering.
- **Python (`uv` + `analysis/`, `manuscript/`)**: Strictly read-only consumer of `dist/ai-research.sqlite` and `dist/parquet/*.parquet`. Runs deterministic seeded Bayesian IRT (`PyMC`/`ArviZ`), structural-break changepoint tests, hierarchical mixed-effects variance decomposition, cliometric regressions, robotics unit-economics & dual-front unemployment Monte Carlo simulations (`analysis/robotics_labor.py`), power-network centrality & stance-alignment models (`analysis/figures_network.py`), evolutionary-recency bandwidth regressions (`analysis/cognitive_bandwidth.py`), performative niche-construction replicator-dynamics simulations (`analysis/evolutionary_equilibria.py`), software-history Kaplan-Meier/Cox survival & ownership models (`analysis/software_history.py`), SaaS-apocalypse panel regressions & post-AI archetype sensitivity (`analysis/saas_apocalypse.py`), Brier/log-loss calibration curves, the cross-ring coupled feedback-loop & joint Regime A–E posterior synthesis engine (`analysis/cross_domain_synthesis.py`), and the Ring M meta-science telemetry & quality-assurance audit (`analysis/methodology_audit.py`), exporting publication-ready vector figures (`PDF`/`SVG`) and `LaTeX` tables directly into `manuscript/paper-{1..13}/`.

### 13.2 FAIR Data Compliance and Zenodo Release Discipline

- **Findable**: Versioned semantic releases (`v1.0.0`, `v1.1.0`, ...) archived automatically to **Zenodo** with persistent DOIs and `CITATION.cff`.
- **Accessible**: Open GitHub repository + static Parquet/JSON/SQLite release bundles requiring zero credentials.
- **Interoperable**: Auto-generated JSON Schemas + MLCommons **Croissant (`croissant.json`)** metadata descriptor; standardized ISO 8601 dates, ISO 3166-1 alpha-2 country codes, SPDX licenses, OpenAlex field IDs, ROR IDs, and SEC CIKs.
- **Reusable**: Deterministic SHA-256 release manifests, fixed MCMC random seeds, PRISMA-AI screening logs, and mandatory **Threats to Validity & Limitations** sections in every manuscript.

---

## 14. Licensing, Provenance, Epistemic Neutrality, Goldwater Rule, and Anti-Contamination Policy

| Domain | Binding Policy Rule |
| :--- | :--- |
| **Repository Licensing** | Dual-licensed: **MIT** for all source code (`packages/`, `apps/`, `analysis/`) and **CC BY 4.0** for original curated datasets, registries, and documentation (`data/`, `content/`), honoring stricter upstream attribution in `ATTRIBUTION.md`. |
| **Copyright Hygiene for Research Sources** | Full Markdown snapshots committed to Git **only** for permissively licensed artifacts (CC-BY/MIT/Apache open model cards, open arXiv papers, open datasets). Proprietary lab blogs, news articles, and closed system cards are committed strictly as **structured analytical digests** + minimal fair-use verbatim quotes + YAML provenance (`published_at`, `captured_at`, `sha256`, canonical + Wayback URLs). Raw HTML/PDFs stay strictly in gitignored `.cache/raw/`. |
| **Metadata-Only Rule for Training Corpora & Shadow Libraries** | Never download, store, mirror, redistribute, or link to pirated payloads or copyrighted training corpora (shadow libraries, proprietary platform silos). Store only public bibliographic metadata, aggregate counts, token-stock math, and documentary citations. |
| **Eval Anti-Contamination Compliance** | Store **aggregate benchmark scores and execution metadata ONLY** — never commit raw evaluation prompts, test inputs, or answer keys (strict compliance with `evaleval/EEE_datastore` and frontier benchmark terms). Include explicit no-training canary notice in `ATTRIBUTION.md`. |
| **Defensive-Only AI Security Policy** | All security, red-team, prompt-injection, cyber, and dual-use CBRN records (`data/audits/security-audits.jsonl`) store strictly aggregate metrics, defensive posture, and published evaluation metadata (`SecurityThreatAuditSchema.strict()`). Raw exploit code, weaponized jailbreak prompts, malware artifacts, or actionable biological/chemical synthesis protocols are strictly prohibited. |
| **Goldwater Rule & Documentary Psychobiography Policy (Paper VII)** | All Ring 3B records (`data/people/*.yaml|jsonl`, `content/people/`) strictly follow **documentary psychobiography & revealed-preference forensics** anchored exclusively in verifiable public records (interviews, books, essays, court/board/SEC filings). Armchair clinical/medical diagnoses, private contact/residential PII, and uncited personal gossip are strictly prohibited and mechanically rejected by `.strict()` schemas in `packages/schema/src/people.ts`. |
| **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)** | All Ring 3C (`data/cognition/`) and Ring 3D (`data/evolutionary-dynamics/`) records MUST cite peer-reviewed neuroscience, psycholinguistics, or evolutionary game theory, preserve explicit uncertainty intervals, avoid pop-neuroscience oversimplifications (`popular_myth_corrected` is required on every `NeuromodulatoryDrive`), and keep structural explanations of corporate/institutional incentives strictly distinct from moral exoneration or legal accountability. |
| **Epistemic Neutrality & Zero Ad Hominem** | Every `ClaimAuditRecord`, `FigureStanceShift`, and `TrainingUsageEvidence` record evaluates dated, verifiable quantitative claims or public-record actions backed by primary citations and explicit `E1`–`E5` grading; every `ProgressBlocker` and `RegimeHypothesis` requires bidirectional falsification criteria. |
| **Non-Investment-Advice Disclaimer** | All corporate CapEx, debt, depreciation, robotics OEM, and tech-bubble analyses in Ring 2–3 are strictly academic economic research based on public filings (SEC EDGAR, FRED, JST, IFR) — never financial or investment advice. |
| **Zero-PII Research Telemetry Policy (Paper XIII)** | All Ring M methodology records (`data/methodology/`) MUST contain strictly anonymized aggregate telemetry (SHA-hashed session IDs `sess-<hex>`, durations, token/tool counts, API-cost proxy bands, defect tallies, curated editorial decisions). Local workstation paths, email addresses, raw conversation prompts, secrets, and unhashed UUIDs are mechanically rejected by `.strict()` schemas in `packages/schema/src/methodology.ts`. |

---

## 15. Interactive Observatory (15 Core Lenses) and CLI Specification

### 15.1 Fifteen Core Custom Astro 5 + React 19 Observatory Lenses (*Obsidian Telemetry HUD*)

Built as a static-deployable custom **Astro 5 (`<ClientRouter />` View Transitions + `data-astro-prefetch`) + React 19 + Tailwind v4 + daisyUI v5 (`obsidian-hud` theme) + Apache ECharts (`echarts`)** observatory following **[apps/playground/DESIGN_SYSTEM.md](./apps/playground/DESIGN_SYSTEM.md)**: `1` Executive Overview (`/`) + `15` dedicated routes (`/lens/01-progress` … `/lens/15-methodology`), each backed by a build-time segregated JSON slice (`<= 250 KB/route` derived from `dist/views/*.json`) and `content/` Markdown collections:

1. **Lens 1 — Progress, Epochs, and 4-Factor Growth Explorer**: Interactive Bayesian IRT capability curves with 95% credible intervals, structural-break epoch markers, 4-factor growth decomposition, METR 50%/80% time-horizon curves, benchmark saturation waves, and biological efficiency comparison.
2. **Lens 2 — Model Lineage and Side-by-Side Diff**: Interactive family genealogy tree (2017 Transformer → modern frontier & open-weight families) + side-by-side comparison of architecture, active/total params, effective context, openness level, release cards, and harness-matched evals.
3. **Lens 3 — Economics and Compute-Normalized Pareto Frontier**: Score vs. inference cost/FLOPs per task, Cost-for-Constant-Capability deflation curve, blended `$/M tokens` vs. throughput/TTFT, and 3-stage Open-Weight & Consumer-Hardware Proliferation Lag.
4. **Lens 4 — Primary Source and Timeline Reader**: Unified full-text searchable timeline of papers, system cards, open model cards, lab blog digests, legal filings, and milestones cross-linked to model, field, and blocker entities.
5. **Lens 5 — Training Data and Scientific Domain Atlas**: Three Data Waves visualizer (Wave 1 exhaustion → Wave 2 RLVR → Wave 3 Computer-Use telemetry), searchable CORE 16,260 sub-provider & Scolary tools explorer, Open-Corpus composition treemaps (Dolma/FineWeb/Stack v2/peS2o/Common Pile), filterable E1–E5 usage evidence ledger, and **Field Token Supply × Formalization × RLVR Verifiability vs. Benchmark Capability** quadrant plots.
6. **Lens 6 — Infrastructure, Capital Markets, Macro-History, and Geopolitics** *(3 clean sub-tabs)*:
   - *Data Centers & Grid*: Global active vs. pipeline GW/H100-eq map, LBNL grid-queue wait vs. GPU lifecycle gap, zoning/PPA timeline.
   - *Capital Debt & Bubble Cliometrics*: Hyperscaler CapEx/FCF/Debt/SPV dashboard, 3–6 yr GPU depreciation breakeven calculator, AI CapEx % GDP overlaid on 1840s Railroads & 1995–2002 Telecom Dark Fiber, Automation-Demand equilibria.
   - *Long-Durée Cycles, Defense & Metascience*: Kondratiev/Perez waves, JST sovereign debt + UN demographics/OECD labor-tax stress, SIPRI Sovereign Defense Floor vs. chokepoints, Apprenticeship Cliff, and Penn World Table TFP / Academic Frontier Share.
7. **Lens 7 — Bottlenecks, 6-Domain AI Security Matrix, Future Trajectories (2025–2040+), and Claim Reality-Check**: Interactive 13-blocker tracker, 6-domain defensive AI Security & Threat Audit matrix (`security-audits.jsonl`), 5-Regime (A–E) live evidence scorecard with bidirectional falsification triggers, Lab Claim Audit & `Δ_hype` / File-Drawer Bias dashboard, and live Brier-scored Forecast Calibration leaderboard.
8. **Lens 8 — Robotics, Embodied AI, and Repetitive-Workspace Replacement Atlas**: Interactive IFR industrial vs. humanoid scaling comparator (auditing Tesla Optimus `20k/week` vs. verified shipments & 3 robotics hardware SPOFs), VLA/Wave 3B teleop tracker, robot-FTE TCO vs. regional wage breakeven calculator (`US/China/EU/Japan-Korea`), 8-sector O*NET replacement S-curve heatmap, and Dual-Front cognitive + physical unemployment simulator (`2026–2040+`).
9. **Lens 9 — *Figures Behind*: Biographies, Worldview Shifts, and Power/Schism Network**: Interactive force-directed mentor/co-founder/boardroom-schism & capital-brokerage network graph across all 7 decision-maker cohorts, searchable Goldwater-Rule-compliant documentary psychobiography dossiers, and longitudinal stated-vs-revealed-preference stance-shift timeline.
10. **Lens 10 — Brain Modularity, Evolutionary Recency, and Human–AI Cognitive Bandwidth Atlas (*Paper VIII*)**: Interactive evolutionary-onset vs. silicon-bandwidth explorer across modular biological neural subsystems (`brain_subsystems`), human WPM / `bits/s` / `ms` ceilings vs. live frontier LLM throughput (`human_ai_bandwidth`), Genomic Bottleneck vs. Neuronal Recycling diagram, and cognitive-prosthetic synergy-vs-atrophy RCT comparator.
11. **Lens 11 — Neurochemical Drives, Performative Niche Construction, and Power-vs-Altruism ESS Simulator (*Paper IX*)**: Interactive neuromodulatory drive-loop reference (`neuromodulatory_loops` with pop-neuro myth-correction toggles), filterable `niche_construction_equilibria` case ledger, and client-side replicator-dynamics simulator exploring Power-ESS lock-in vs. Nowak/Ostrom/open-weight cooperative-escape phase diagrams.
12. **Lens 12 — History of Software, Survival Curves, and Digital Ownership Erosion Atlas (*Paper X*)**: Interactive `1948–2026+` multi-registry software supply timeline, filterable `240–310` product survival/monetization cohort (`4` segments), Kaplan-Meier survival curves, perpetual-to-subscription transition flow, and digital-ownership revocation & statutory tracker.
13. **Lens 13 — AI SaaS Apocalypse Forensics and `2026–2031` Post-AI Product Archetype Lab (*Paper XI*)**: Interactive public SaaS NDR / EV-NTM / CAC / Rule-of-40 panel explorer, seat-to-usage/outcome pricing pivot timeline, AI micro-SaaS oversupply tracker, and client-side weight-slider scorer across the `9` `2026–2031` post-AI product archetypes (incl. thin-wrapper control).
14. **Lens 14 — Executive Cross-Domain Synthesis, Causal Feedback Loops, and Master Findings Ledger (*Paper XII*)**: Interactive cross-ring causal feedback-loop graph (`cross_ring_mechanisms`), filterable `E1–E5` Breakthroughs, Empirical Laws, Cross-Ring Paradoxes & Falsified Myths scorecard (`v_synthesis_findings`), and joint Regime A–E Bayesian posterior evidence dashboard linking directly back to Papers I–XI.
15. **Lens 15 — Research Methodology, Operations Telemetry, and Quality-Assurance Audit (*Paper XIII*)**: Complete **7-pillar Research Operations & Corpus Telemetry Observatory** (`apps/playground/DESIGN_SYSTEM.md` §6.3) powered strictly by clean-room-safe, zero-PII aggregate snapshots under `data/methodology/` (`v_methodology_*`) so public clones render identically without `.cache/`: (1) web crawl, `.cache/raw/` file/byte & adapter scale; (2) primary web sources visited, unique domains, SHA-256 verification, Wayback archives, local `.md` coverage & scholarly `citation_count` totals; (3) PRISMA-AI screening funnel & canonical SQLite/FTS5/view/Parquet/dossier yield; (4) `runs/` plan/artifact counts, `/grill-me` concordance/overrides & curated `SPEC v1.0 → v1.10+` decision chronology; (5) zero-gap convergence inventories, red-team rounds/checks/defect-decay curves & CI test/assertion hardening; (6) autonomous runner tick, aggregate Git commit & rendered outbox velocity; and (7) dual-track active vs. idle hours (`60s`/`180s`/`300s` sensitivity toggles), token/cache & API-cost-proxy breakdowns, and hybrid weekly-quota telemetry.

### 15.2 Bun CLI Commands (`packages/cli`)

- `bun run validate` — Zod v4 schema + referential-integrity + citation/license + PRISMA check across all `data/` and `content/`.
- `bun run sync [adapter]` — Run one or all deterministic open-first (or `.env`-gated) adapters into `staging/` with PRISMA logging.
- `bun run build:db` — Compile `data/` + `content/` into `dist/ai-research.sqlite` (FTS5 indexed) + `dist/views/*.json` + `dist/croissant.json`.
- `bun run export:parquet` — Export analytical tables to `dist/parquet/*.parquet` for Python/DuckDB `analysis/`.
- `bun run query "<sql>"` — Execute ad-hoc SQL or FTS5 queries directly against `dist/ai-research.sqlite`.
- `bun run diff <model-a> <model-b>` — Terminal side-by-side spec, pricing, compute, and harness-matched eval diff.
- `bun run corpus-stats [--field <id>]` — Summarize per-field token budgets (`low`/`mid`/`high`), open/paywalled split, and E1–E5 evidence counts.
- `bun run macro-audit` — Print GPU depreciation breakeven, CapEx % GDP comparison, and active vs. pipeline GW summary.
- `bun run audit-claims` / `bun run score-forecasts` — Compute `Δ_hype`, Selective Reporting Bias, and Brier/log-loss calibration scores.
- `bun run analyze:cognition [--json]` — Summarize Ring 3C evolutionary-onset vs. symbolic-bandwidth metrics and Inverse-Moravec tests (`P8.05`).
- `bun run analyze:power-equilibria [--json]` — Run Ring 3D closed-form replicator-dynamics & performative niche-construction phase thresholds (`P9.05`).
- `bun run analyze:software-history [--json]` — Compute Ring 2C Kaplan-Meier software survival curves, hazard ratios, and ownership-revocability transitions (`P10.09`).
- `bun run analyze:saas-apocalypse [--json]` — Compute Ring 2D SaaS NDR/multiple/CAC regime shifts and `9`-archetype sensitivity rankings (`P11.08`).
- `bun run extract:methodology [--freeze <tag>]` — Extract zero-PII dual-track research telemetry, phase rollups, hybrid weekly-quota deltas, and quality-audit records into `data/methodology/` (Ring M — `P12.16` / `P13.28`).
- `bun run analyze:methodology [--json]` — Run deterministic Ring M active-time sensitivity, token/cost-proxy, PRISMA provenance, and red-team defect-decay suite (`P12.16` / `P13.25`).
- `bun run synthesis [--ring <ring>] [--kind <finding_kind>]` — Summarize living `Paper XII` cross-ring feedback loops and verified `E1–E5` findings from `v_synthesis_findings`.

### 15.3 Explicit Non-Goals (Out of Core Scope)

- **Live Model Prompt Evaluation Arena**: No live API inference harness for running custom user prompts from the web UI (keeps hosting 100% static and zero-cost).
- **Dedicated MCP Server**: Deferred as a potential future plugin once the CLI and SQLite query layer stabilize.
- **Hosting Raw Third-Party Corpora or Benchmark Test Items**: Strictly prohibited by licensing and anti-contamination policy.
- **Financial or Investment Advisory Services**: All capital-market and bubble analyses are strictly academic research.

---

## 16. Phased Roadmap and First Concrete Steps (Phase 0 to Phase 13)

Execution follows the **Concentric Layered Architecture** so Ring 1 produces working validated data immediately while Rings 2–4, Ring X, and Ring M layer cleanly without stalling delivery. For the granular **160-step atomic work-unit ledger**, clean-session rules, and copy-paste prompts, see **[ROADMAP.md](./ROADMAP.md)**, **[AGENTS.md](./AGENTS.md)**, and **[STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md)**.

| Phase | Scope & Deliverables | Definition of Done |
| :--- | :--- | :--- |
| **Phase 0 (Complete)** | `git init`, `SPEC.md`, `README.md`, `ATTRIBUTION.md`, `.gitignore`, private `nikdelvin/ai-research`. | Clean repo initialized; all ToC anchors, links, and governance policies verified (`642c431`). |
| **Phase 1 (Complete)** | Bun + TS workspace (`packages/schema`, `packages/cli`); Zod v4 schemas (`54` registered tables incl. Ring 2B robotics, Ring 3B people & Ring X Paper X synthesis); JSON Schemas + Croissant emitter; populated YAML/JSONL seed registries (`19`-node SPOF DAG, `13` blockers, `48` providers, `95` orgs, `9` robot platforms, `25` anchor figures, `6` cross-ring mechanisms); `validate`, `build:db` (`9` SQL views + FTS5), `export:parquet`, `query`, `search`, `stats`, Biome & CI. | `bun run ci` exits `0` with full negative policy, anti-exploit, Goldwater-Rule, cross-ring synthesis, SPOF DAG cycle, SQLite FTS5, and Parquet round-trip verification. |
| **Phase 2: Model, Eval, Pricing & Compute Adapters (Ring 1A, In Progress)** | Deterministic zero-auth sync adapters for Epoch AI, OpenRouter, Models.dev, LiteLLM (14-quarter historical pricing backfill), LMArena, SWE-bench, Terminal-Bench, OSWorld, ARC-AGI, METR, Hugging Face, and arXiv; canonical `aliases.yaml`; PRISMA-logged 2017–2026 baseline backfill. | `models-tier2.jsonl`, `evals.jsonl`, `composites.jsonl`, `pricing-perf.jsonl`, and `compute.jsonl` pass full validation and SQLite query smoke tests. |
| **Phase 3: Training Corpus & Scholarly Supply Ingestion (Ring 1B)** | Adapters for OpenAlex 26-field OA/paywalled API, CORE 16,260 data providers, Scolary Astro JSON tools, Software Heritage counters, Common Crawl, open reference corpora, copyright litigation moats, AI-Slopification, and Wave 3 computer-use telemetry. | `bun run corpus-stats` produces triangulated `low`/`mid`/`high` token supply budgets for all 28 fields including Top-5 comparison. |
| **Phase 4: Curated Dossiers, Ring 2 Macro/Infra & Ring 4 Audits/Security** | Tier-1 Model & Top-10 Field Dossiers; Ring 2 adapters (Epoch Data Centers & Chip Sales, 16+ node SPOFs, SEC EDGAR XBRL, Shiller CAPE, SPVs/Private Credit, GPU spot depreciation, LBNL/EIA, FRED/BLS); ecological RCTs, Lab-Claim Audits, 6-Domain AI Security Pillar, and Pre-Registered Forecast Set v1. | `bun run macro-audit`, `audit-claims`, and `score-forecasts` run end-to-end with primary citations verified. |
| **Phase 5: Ring 2B — Robotics, Embodied AI, Unemployment & Repetitive-Workspace Replacement (`P5.01`–`P5.09`)** | IFR World Robotics & humanoid shipment trackers, VLA/Wave 3B models, Tesla Optimus `20k/week` claim & robotics hardware SPOF audit (NdFeB magnets, actuators, tactile hands), 4-region comparative unemployment (`US/China/EU/Japan-Korea`), O*NET 8-sector dexterity/wage exposure, causal robot-employment econometrics, robot-FTE TCO breakeven & replacement S-curves (`2026–2040+`), Dual-Front unemployment synthesis, and robotics forecasts. | Validated `data/robotics/` tables + `P5.01`–`P5.09` dossiers passing `bun run ci` with full regional breakeven & replacement bounds. |
| **Phase 6: Ring 3B — *Figures Behind* (`P6.01`–`P6.06`)** | 7-cohort cross-ring documentary psychobiographies (~45–60 scientists, AI/robotics founders, SPOF stewards, hyperscalers, private-credit/VC brokers, policy architects), typed interpersonal mentor/co-founder/boardroom-schism network graph (`relationships.jsonl`), longitudinal stated-vs-revealed-preference ledger (`stance-shifts.jsonl`), and agency-vs-structure synthesis. | Validated `data/people/` graph passing strict Goldwater-Rule `.strict()` schemas and full primary-source audit. |
| **Phase 7: Ring 3A — Long-Durée History, Geopolitics, China Stack & Metascience (`P7.01`–`P7.06`)** | JST Macrohistory, Maddison, IMF, UN WPP, OECD Revenue, SIPRI, China parallel silicon/open-weight stack, Penn World Table, USGS, and long-durée synthesis. | Validated `data/history/` & `data/geopolitics/` series passing `bun run ci` ahead of Rings 3C/3D and statistical modeling. |
| **Phase 8: Ring 3C — *Modular Brains, Evolutionary Recency & Inverse-Moravec Cognitive Prosthetics* (`P8.01`–`P8.06`)** | Biological neural subsystems (`brain-subsystems.yaml`), human I/O vs. LLM bandwidth (`human-ai-bandwidth.jsonl`), Genomic Bottleneck vs. Neuronal Recycling, cognitive-prosthetic synergy vs. atrophy RCTs, `bun run analyze:cognition`, and pre-registered BCI/bandwidth forecasts (**Paper VIII**). | Validated `data/cognition/` tables + `P8.01`–`P8.06` dossiers + forecasts passing `bun run ci`. |
| **Phase 9: Ring 3D — *Neurochemical Drives, Performative Niche Construction & Power Equilibria* (`P9.01`–`P9.06`)** | Conserved neuromodulatory drive circuits (`neuromodulatory-loops.yaml`), Performative Niche Construction & Active Inference, balanced Power-ESS vs. Nowak/Ostrom/open-weight commons case ledger (`niche-construction-equilibria.jsonl`), structural non-moralism audit, `bun run analyze:power-equilibria`, and pre-registered coordination forecasts (**Paper IX**). | Validated `data/evolutionary-dynamics/` tables + `P9.01`–`P9.06` dossiers + forecasts passing `bun run ci`. |
| **Phase 10: Ring 2C — *History of Software, Distribution Regimes & Digital Ownership Erosion* (`P10.01`–`P10.10`)** | Dual-layer `1948–2026+` registry supply census + `240–310` balanced surviving/failed cohort across 4 segments, perpetual-to-subscription switch forensics, digital-ownership revocations & laws (*Stop Killing Games*, CA `AB 2426`, EU DCD), 55-yr release-cycle compression, and `bun run analyze:software-history` (**Paper X**). | Validated `data/software/` Ring 2C tables + `P10.01`–`P10.10` dossiers passing `bun run ci`. |
| **Phase 11: Ring 2D — *AI-Era "SaaS Apocalypse" & 2026–2031 Post-AI Product Architecture* (`P11.01`–`P11.09`)** | Audited `SEC EDGAR` `30+` public SaaS panel, NDR/EV-NTM/CAC/pricing pivots, AI micro-SaaS oversupply/churn, build-vs-buy vs. compliance moats, local-first/open-core resurgence, scored `9`-archetype `2026–2031` builder matrix, `4–5` yr timing framework, `bun run analyze:saas-apocalypse`, and `2027–2035+` forecasts (**Paper XI**). | Validated `data/software/` Ring 2D tables + `P11.01`–`P11.09` dossiers + forecasts passing `bun run ci`. |
| **Phase 12: 15-Lens Interactive Scientific Report & Segregated Stats Observatory (`P12.01`–`P12.16`)** | `apps/playground/` custom **Astro 5** (`<ClientRouter />`) + React 19 + Tailwind v4/daisyUI v5 (`obsidian-hud`) + Apache ECharts (`echarts`) static observatory (`DESIGN_SYSTEM.md`) implementing `/` + all **15 Core Lenses** (`/lens/01-progress`…`/lens/15-methodology`, `<= 250 KB/route` build-time slices, deterministic `bun run synthesis` in `P12.15`, and `phase12_initial` telemetry + `bun run analyze:methodology` in `P12.16`). Skips Convergence Waves (`0` CW) with `max 2` Red-Team rounds. | Static Astro scientific report built cleanly over `dist/views/*.json` with interactive charts across all 15 Lenses and zero runtime backend. |
| **Phase 13: Python / Quarto Publication SVG Figures, 13-Paper Monograph Program, CLI Expansion & Public Release Gate (`P13.01`–`P13.29`)** | Isolated Python `uv` `analysis/` suite (`P13.01–P13.12`, `P13.23`, `P13.25` exporting vector SVG/PDF `fig1_*`–`fig13_*`); `manuscript/paper-{1..13}/` Quarto/LaTeX drafts (`P13.13–P13.22`, `P13.24`, `P13.26`); remaining CLI commands (`P13.27`); clean-room red-team audit + final pre-squash Phase `0–13` telemetry freeze (`P13.28`); history squash, private → public flip, static deploy, and Zenodo `v1.0.0` DOI (`P13.29`). | Public static observatory live, all 13 papers & vector SVG figures reproducible from `dist/parquet/*.parquet`, zero PII/license/contamination/Goldwater/pop-neuroscience/survivorship violations. |

### Pre-Public Release Gate (Private Development → Clean Public Launch)

- **During Phases 0–13**: The GitHub repository (`nikdelvin/ai-research`) remains **private** while all datasets, statistical revalidations, tests, dossiers, and fixes are built and iterated — while strictly enforcing all public-ready copyright, metadata-only, Goldwater-Rule, anti-pop-neuroscience, anti-survivorship, and anti-contamination guardrails from Day 1.
- **Public Launch Procedure**: Once all phases, automated tests, statistical revalidations, and audit checks pass, collapse development history into a single clean release commit, verify zero secrets or raw third-party blobs in Git history, switch repository visibility from **private → public**, and publish the initial `v1.0.0` tag for Zenodo DOI minting.

### Immediate Phase 1 First Concrete Steps

Once Phase 0 is reviewed and committed:
1. Initialize Bun workspace (`package.json`, `tsconfig.json` with `strict: true` and `noUncheckedIndexedAccess: true`).
2. Implement `packages/schema/` with Zod v4 entity schemas, strict enum validators (`L0`–`L4`, `E1`–`E5`, `source_type`, `regime_id`), and referential-integrity validation rules.
3. Seed the foundational YAML registries (`orgs.yaml`, `eras.yaml`, `providers.yaml`, `benchmarks.yaml`, `fields.yaml`, `blockers.yaml`, `regimes.yaml`, `historical-bubbles.yaml`, `corpora/sources.yaml`).
4. Ship `packages/cli/` with `bun run validate` and `bun run build:db` (`bun:sqlite` + FTS5) plus deterministic `node:test` / `bun test` verification suites.
