# Upstream Data Attribution, Licensing, and Compliance Ledger

`ai-research` is designed as a **public-ready, FAIR-compliant open research repository**. All original source code in this repository is intended for release under the **MIT License**, and original curated schemas, registries, and synthesis documentation under **CC BY 4.0** — while strictly honoring the licenses, attribution clauses, and usage restrictions of every upstream provider below.

> **Anti-Contamination Canary & Usage Notice**: In strict compliance with the EvalEval Coalition (`evaleval/EEE_datastore`) and frontier benchmark maintainers, this repository stores **aggregate evaluation scores and execution metadata ONLY** — never raw benchmark prompts, test inputs, or answer keys. Downstream model developers must **not** include evaluation records or synthetic audit tables from this repository in model pre-training or fine-tuning corpora.

> **Metadata-Only & Copyright Compliance Notice**: This repository never downloads, hosts, mirrors, redistributes, or links to copyrighted training corpora, paywalled full-text papers, or shadow-library payloads. Full Markdown snapshots are committed *exclusively* for permissively licensed artifacts (CC-BY, MIT, Apache-2.0, Public Domain). Proprietary lab blog posts, closed system cards, and commercial reports are represented solely as structured analytical digests with provenance metadata, SHA-256 capture hashes, and canonical/Wayback URLs.

> **Defensive-Only Security Audit Notice**: Security, prompt-injection, cyber-asymmetry, alignment, and CBRN uplift records (`data/audits/security-audits.jsonl`) store strictly aggregate metrics, published evaluation citations, and defensive posture (`SecurityThreatAuditSchema.strict()`). Raw exploit code, weaponized jailbreak prompts, malware artifacts, or actionable biological/chemical protocols are strictly prohibited.

> **Non-Investment-Advice Notice**: Corporate financial, CapEx, debt, energy, robotics OEM, and historical bubble analyses derived from SEC EDGAR, FRED, JST Macrohistory, IFR, and other public sources constitute strictly academic economic research and are not financial, legal, or investment advice.

> **Goldwater Rule & Public-Record Biographical Compliance Notice**: All Ring 3B records (`data/people/*.yaml|jsonl`, `content/people/`) adhere strictly to documentary psychobiography and revealed-preference forensics anchored exclusively in verifiable public records (published interviews, essays, books, academic CVs, SEC DEF 14A/Form 4 filings, and public court dockets). Clinical/medical diagnoses of living individuals, private residential/contact PII, and uncited personal gossip are strictly prohibited and mechanically rejected by `.strict()` schemas.

---

## Ring 1A — Models, Evaluations, Compute, Pricing, and AI R&D

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Citation |
| :--- | :--- | :--- | :--- |
| **Epoch AI — Notable & All AI Models** | `https://epoch.ai/data/ai-models` | **CC BY 4.0** | Epoch AI, "Data on AI models." Published online at epoch.ai. |
| **Epoch AI — Benchmarks & ECI** | `https://epoch.ai/benchmarks/use-this-data` · `github.com/epoch-research/eci-public` | **CC BY 4.0** / MIT | Epoch AI, "Benchmarking data & Epoch Capabilities Index (ECI)." |
| **EvalEval — Every Eval Ever (`EEE_datastore` & `card_backend`)** | `huggingface.co/datasets/evaleval/EEE_datastore` · `huggingface.co/datasets/evaleval/card_backend` | **MIT** / **CC BY 4.0** + Anti-Contamination Clause | EvalEval Coalition (Avijit Ghosh et al., *Evaluation Cards*, `arXiv:2606.09809`). Aggregate scores and harness metadata only. |
| **Hugging Face Open LLM Leaderboard (v1 & v2)** | `huggingface.co/datasets/open-llm-leaderboard/contents` · `huggingface.co/datasets/open-llm-leaderboard-old/contents` | **ODC-By 1.0** / **Apache-2.0** | Fourrier et al. / Hugging Face Open LLM Leaderboard team (`lm-evaluation-harness`; raw unnormalized v2 scores & v1 scores, excluding flagged/merged entries). |
| **Stanford CRFM HELM (Capabilities & Lite)** | `https://crfm.stanford.edu/helm/` · `storage.googleapis.com/crfm-helm-public/` | **Apache-2.0** / **CC BY 4.0** | Liang et al. / Stanford Center for Research on Foundation Models (CRFM), Holistic Evaluation of Language Models (Capabilities `v1.12.0` & Lite `v1.13.0`). |
| **METR — Time Horizon (`v1.0`/`v1.1`), RE-Bench & Dev RCTs** | `metr.org/assets/benchmark_results_{1_0,1_1}.yaml` · `github.com/METR/eval-analysis-public` · `METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs` · `metr.org/blog/2026-02-24-uplift-update/` · `metr.org/notes/2026-11-30-measuring-ai-uplift-on-a-fixed-research-task/` | **MIT** / Open Research | Model Evaluation & Threat Research (METR), "Measuring AI Ability to Complete Long Tasks" (`v1.0`/`v1.1`), RE-Bench (`arXiv:2411.15114`), Early-2025 OSS Dev RCT (`arXiv:2507.09089`), Feb 2026 Uplift Update, and Nov 2026 Fixed Research Task pilot. |
| **LMArena (Chatbot Arena)** | `huggingface.co/datasets/lmarena-ai/leaderboard-dataset` | **CC BY 4.0** | LMArena / LMSYS Org, Chatbot Arena Leaderboard Dataset. |
| **SWE-bench** | `github.com/SWE-bench/swe-bench.github.io` (`master/data/leaderboards.json`) | **CC BY-NC 4.0** (leaderboard; code MIT) | Jimenez et al. / Princeton NLP, SWE-bench Leaderboard (aggregate scores only; `per_instance_details` excluded). |
| **Terminal-Bench** | `github.com/harbor-framework/terminal-bench-website` (`tbench.ai`) · Harbor Hub public API | **Apache-2.0** / Open Research | Harbor Framework / Laude Institute / Terminal-Bench maintainers (`1.0` GitHub `data.ts` + `2.0–4.1` Harbor Hub `leaderboard-read`). |
| **OSWorld / OSWorld-Verified** | `https://os-world.github.io/static/data/{osworld_verified_results,self_reported_results}.xlsx` | **Apache-2.0** | Xie et al. / XLANG Lab, OSWorld & OSWorld-Verified. |
| **ServiceNow BrowserGym Leaderboard** | `huggingface.co/spaces/ServiceNow/browsergym-leaderboard` | **Apache-2.0** | Chezelles et al. / ServiceNow Research, BrowserGym (WebArena, VisualWebArena, WorkArena L1–L3). |
| **ScreenSpot-Pro Grounding Leaderboard** | `https://gui-agent.github.io/grounding-leaderboard/results/screenspot_pro.json` | **Apache-2.0** | Li et al. / GUI-Agent, ScreenSpot-Pro GUI Grounding Benchmark. |
| **WindowsAgentArena** | `https://arxiv.org/abs/2409.08264` · `github.com/microsoft/WindowsAgentArena` | **MIT** | Bonatti et al. / Microsoft Research, Windows Agent Arena (2024 baseline table). |
| **ARC Prize (ARC-AGI-1 / ARC-AGI-2 / ARC-AGI-3)** | `https://arcprize.org/media/data/leaderboard/{v1,v2,v3}.json` | Public Leaderboard Attribution | ARC Prize Foundation / François Chollet et al. |
| **LiveBench** | `github.com/LiveBench/livebench.github.io` (`public/table_*.csv`, `categories_*.json`) | **Apache-2.0** | White et al. / LiveBench Team (Abacus.AI, NYU, UMD, USC), contamination-free monthly refreshed benchmark snapshots. |
| **LiveCodeBench** | `github.com/LiveCodeBench/livecodebench.github.io` (`build/{v5,performances_generation}.json`) | **MIT** | Jain et al. / UC Berkeley, MIT, Cornell, LiveCodeBench holistic contamination-free coding benchmark (aggregate pass@1 only; zero raw problem texts). |
| **PaperBench** | `github.com/openai/frontier-evals` (`project/paperbench/README.md`) · `arXiv:2504.01848` | **MIT** | Starace et al. / OpenAI Preparedness, PaperBench: Evaluating AI's Ability to Replicate AI Research (20 ICML 2024 papers). |
| **MLE-bench** | `github.com/openai/mle-bench` (`README.md`) · `arXiv:2410.07095` | **MIT** | Chan et al. / OpenAI, MLE-bench: Evaluating Machine Learning Agents on Machine Learning Engineering (75 Kaggle competitions; main leaderboard only, excluding test-set feedback entries). |
| **KernelBench** | `github.com/ScalingIntelligence/KernelBench` · `https://arxiv.org/html/2502.10517v1` | **MIT** / arXiv Attribution | Ouyang et al. / Stanford Scaling Intelligence Lab, KernelBench (`fast_1` over PyTorch Eager & `torch.compile`, plus iterative `G+E+P` refinement). |
| **FrontierRSI (`bench/rsi-bench`)** | `https://frontier-rsi.org` (`https://frontier-rsi.org/data.js`) | Public Leaderboard Attribution | Abundant AI, FrontierRSI: 27-task Recursive Self-Improvement benchmark (`avg@4`, 4 domains, exact suite USD costs). |
| **OpenRouter Public Models API** | `https://openrouter.ai/api/v1/models` | Public API Terms | OpenRouter model metadata and native provider list pricing. |
| **Models.dev** | `https://models.dev/catalog.json` (`anomalyco/models.dev`) | Open Source | Anomaly / Models.dev community model registry. |
| **LiteLLM Model Pricing** | `github.com/BerriAI/litellm` (`model_prices_and_context_window.json`) | **MIT** | BerriAI / LiteLLM contributors. |
| **Hugging Face Hub & Open Model Cards** | `https://huggingface.co` (`N = 410` official repos) | Per-model SPDX license | Individual model authors and organizations (`full_markdown_snapshot` verbatim README mirroring strictly restricted to `PERMISSIVE_SNAPSHOT_LICENSES` & verified via Pass 4a disk SHA-256 check). |
| **Official Model Cards, System Cards & Classic GitHub OSI Mirrors (`model-cards`)** | Official lab system cards/blogs (`openai.com`, `anthropic.com`, `deepmind.google`, `storage.googleapis.com`, `qwen.ai`, `x.ai`, `mistral.ai`, `seed.bytedance.com`) · verified pre-HF OSI GitHub repos (`github.com/*`) | Per-Source SPDX / Proprietary (`structured_digest_only`) | Verbatim README mirroring strictly restricted to `PERMISSIVE_SNAPSHOT_LICENSES` (`12` classic MIT/Apache-2.0 GitHub repos); proprietary system cards & restricted model cards stored strictly as metadata + original factual digests under `content/sources/digests/` (Pass 4a.2 isolated; zero copied copyrighted prose). |
| **arXiv, OpenAlex & Semantic Scholar** | `export.arxiv.org/api/query` · `api.openalex.org/works` · `semanticscholar.org` | Per-paper CC / arXiv License · **CC0 1.0** (OpenAlex) · ODC-BY | Respective paper authors; arXiv.org; OurResearch OpenAlex (`CC0` primary citation counts & velocities); Allen Institute for AI (optional Semantic Scholar enrichment). |
| **Artificial Analysis (Optional `.env` Tier)** | `https://artificialanalysis.ai/api/v2` | API Attribution Terms | Artificial Analysis (required attribution + pinned `intelligence_index_version`). |

---

## Ring 1B — Scholarly Supply, Code Forges, Web Crawls, and Open Pretraining Corpora

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Notes |
| :--- | :--- | :--- | :--- |
| **OpenAlex** | `https://api.openalex.org` | **CC0 1.0 Public Domain** | Priem, Piwowar & Orr / OurResearch, OpenAlex scholarly graph. |
| **CORE (COnnecting REpositories)** | `https://core.ac.uk` · `https://api.core.ac.uk/v3` | Open Access Metadata / API Terms | CORE (The Open University & Jisc) — 16,260 data providers directory & v3 stats. |
| **Scolary** | `https://scolary.com/tools` | Public Directory Metadata | Scolary scholarly workflow tool directory metadata. |
| **Software Heritage** | `https://archive.softwareheritage.org/api/1/stat/counters/` | Open Archive Stats | Software Heritage (Inria / UNESCO) aggregate archive statistics. |
| **Common Crawl** | `https://commoncrawl.github.io/cc-crawl-statistics/` | Public Crawl Statistics | Common Crawl Foundation aggregate crawl metrics. |
| **Data Provenance Initiative** | `https://dataprovenance.org` | Open Research Attribution | Longpre et al., The Data Provenance Initiative. |
| **Open Reference Corpora Cards** | Ai2 Dolma / peS2o · Hugging Face FineWeb / FineMath · BigCode The Stack v2 · Common Pile v0.1 · EleutherAI The Pile | CC-BY / ODC-BY / Apache-2.0 / MIT | Respective corpus papers & cards (aggregate composition statistics only). |
| **Bibliographic & Catalog Statistics** | OCLC WorldCat · Internet Archive · Anna's Archive public `/datasets` stats | Public Aggregate Facts Only | Bibliographic volume counts only; zero copyrighted payloads stored or linked. |
| **Cloudflare Radar Telemetry** | `https://radar.cloudflare.com` · `api.cloudflare.com/client/v4/radar/` | Cloudflare Radar Terms | Cloudflare Radar automated vs. human traffic and AI crawler telemetry. |
| **Imperva (Thales) Bad Bot Report** | `imperva.com` | Report Attribution | Annual automated vs. human internet traffic benchmark citations. |
| **Stack Exchange Data Explorer** | `https://data.stackexchange.com` | **CC BY-SA 4.0** | Stack Exchange Network community Q&A aggregate activity statistics. |
| **C2PA Content Credentials** | `https://c2pa.org` | Open Technical Specification | Coalition for Content Provenance and Authenticity standards. |

---

## Ring 2 — Physical Infrastructure, Energy, Capital Markets, and Macro-Labor

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Notes |
| :--- | :--- | :--- | :--- |
| **Epoch AI — Frontier Data Centers & AI Chip Sales** | `https://epoch.ai/data/ai-data-centers` · `https://epoch.ai/data` | **CC BY 4.0** | Epoch AI, "Data on Frontier Data Centers" & "AI Chip Sales." |
| **SEC EDGAR XBRL API** | `https://data.sec.gov/api/xbrl/` | **U.S. Public Domain** | U.S. Securities and Exchange Commission (10-K / 10-Q filings; compliant `User-Agent`). |
| **LBNL *Queued Up* Interconnection Data** | Lawrence Berkeley National Laboratory (`emp.lbl.gov`) | U.S. Gov Open Data | Rand et al., Lawrence Berkeley National Laboratory. |
| **U.S. EIA & IEA Energy Data** | `eia.gov` · `iea.org` | U.S. Public Domain · IEA Terms | U.S. Energy Information Administration; International Energy Agency. |
| **FRED & U.S. BLS** | `fred.stlouisfed.org` · `bls.gov` | Public / FRED Attribution | Federal Reserve Bank of St. Louis (incl. DFII10 real yields & BAMLH0A0HYM2 HY spreads); U.S. Bureau of Labor Statistics. |
| **Robert Shiller Stock Market & CAPE Dataset** | `https://shillerdata.com` (Yale University) | Academic Open Attribution | Robert J. Shiller, *Irrational Exuberance* U.S. Stock Markets 1871–Present dataset (strictly academic research, not investment advice). |

---

## Ring 2B — Embodied AI, Robotics Scaling, Unemployment, and Repetitive-Workspace Labor Replacement

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Notes |
| :--- | :--- | :--- | :--- |
| **IFR World Robotics** | `https://ifr.org/worldrobotics/` | Report Attribution | International Federation of Robotics (IFR) industrial installations, operational stock, and country robot density per 10k workers. |
| **O\*NET Resource Center Database** | `https://www.onetcenter.org/database.html` | **CC BY 4.0** | U.S. Department of Labor / Employment and Training Administration, O\*NET occupational task, manual/finger dexterity, and physical environment scores. |
| **U.S. BLS OEWS & CES** | `https://www.bls.gov/oes/` · `https://www.bls.gov/ces/` | **U.S. Public Domain** | U.S. Bureau of Labor Statistics occupational employment, median wages, and sector payroll series. |
| **ILOSTAT** | `https://ilostat.ilo.org/data/` | **CC BY 4.0** | International Labour Organization harmonized unemployment and ISCO-08 occupational employment statistics. |
| **Eurostat Labour Force Survey** | `https://ec.europa.eu/eurostat/data/database` | **CC BY 4.0** | European Commission / Eurostat harmonized EU-27 & Germany unemployment and manufacturing employment statistics. |
| **Independent Humanoid Shipment Trackers** | `ifr.org` · Counterpoint Research · Smart Analytics Global · OEM SEC filings | Report Attribution | Cross-verified full-size humanoid shipment estimates used to audit OEM production targets (e.g., Tesla Optimus 20k/week). |

---

## Ring 3 — Long-Durée Macro-History, Geopolitics, Demographics, and Metascience

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Citation |
| :--- | :--- | :--- | :--- |
| **Jordà–Schularick–Taylor Macrohistory Database** | `https://www.macrohistory.net/database/` | Academic Open Attribution | Jordà, Schularick & Taylor (2017), *NBER Macroeconomics Annual* (Release 6+). |
| **Maddison Project Database** | University of Groningen (`ggdc.net`) | **CC BY 4.0** | Bolt & van Zanden, Maddison Project Database. |
| **IMF Global Debt & WEO** | `imf.org` | IMF Open Data Terms | International Monetary Fund, Global Debt Database & World Economic Outlook. |
| **UN World Population Prospects** | `population.un.org` | **CC BY 3.0 IGO** | United Nations, Department of Economic and Social Affairs, Population Division. |
| **OECD Revenue Statistics** | `data.oecd.org` | OECD Open Data Terms | Organisation for Economic Co-operation and Development (OECD). |
| **SIPRI Military Expenditure Database** | `https://www.sipri.org/databases/milex` | Open Attribution | Stockholm International Peace Research Institute (SIPRI). |
| **Penn World Table (PWT)** | University of Groningen (`ggdc.net`) | **CC BY 4.0** | Feenstra, Inklaar & Timmer, Penn World Table. |
| **USGS Mineral Commodity Summaries** | `usgs.gov` | **U.S. Public Domain** | U.S. Geological Survey. |
| **FDA Novel Drugs & USPTO PatentsView** | `fda.gov` · `patentsview.org` | **U.S. Public Domain** | U.S. Food & Drug Administration; U.S. Patent and Trademark Office. |
| **Metaculus (Forecasting Baseline)** | `metaculus.com` | Public Forecast Attribution | Metaculus community aggregate probabilities (used as comparative forecasting baseline). |

---

## Ring 3B — *Figures Behind* (Documentary Psychobiography, Governance Forensics & Power Networks)

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Citation |
| :--- | :--- | :--- | :--- |
| **SEC DEF 14A Proxy & Form 4 Filings** | `https://www.sec.gov/edgar/` | **U.S. Public Domain** | U.S. Securities and Exchange Commission filings documenting dual-class voting control, executive governance, and insider transactions. |
| **Public Federal Litigation Dockets (RECAP / CourtListener)** | `https://www.courtlistener.com` | **U.S. Public Domain** | Public court complaints, exhibits, and board-governance records (e.g., Musk v. OpenAI, antitrust/copyright filings). |
| **Published Interviews, Lectures, Essays & Academic Records** | Respective publishers, universities, and archived URLs | Structured Digest + Fair-Use Citation | Strictly primary-source attributed via `data/observations/sources.jsonl` (`storage_mode: structured_digest_only`); zero clinical diagnoses or private PII. |
