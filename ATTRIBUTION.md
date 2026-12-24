# Upstream Data Attribution, Licensing, and Compliance Ledger

`ai-research` is designed as a **public-ready, FAIR-compliant open research repository**. All original source code in this repository is intended for release under the **MIT License**, and original curated schemas, registries, and synthesis documentation under **CC BY 4.0** — while strictly honoring the licenses, attribution clauses, and usage restrictions of every upstream provider below.

> **Anti-Contamination Canary & Usage Notice**: In strict compliance with the EvalEval Coalition (`evaleval/EEE_datastore`) and frontier benchmark maintainers, this repository stores **aggregate evaluation scores and execution metadata ONLY** — never raw benchmark prompts, test inputs, or answer keys. Downstream model developers must **not** include evaluation records or synthetic audit tables from this repository in model pre-training or fine-tuning corpora.

> **Metadata-Only & Copyright Compliance Notice**: This repository never downloads, hosts, mirrors, redistributes, or links to copyrighted training corpora, paywalled full-text papers, or shadow-library payloads. Full Markdown snapshots are committed *exclusively* for permissively licensed artifacts (CC-BY, MIT, Apache-2.0, Public Domain). Proprietary lab blog posts, closed system cards, and commercial reports are represented solely as structured analytical digests with provenance metadata, SHA-256 capture hashes, and canonical/Wayback URLs.

> **Defensive-Only Security Audit Notice**: Security, prompt-injection, cyber-asymmetry, alignment, and CBRN uplift records (`data/audits/security-audits.jsonl`) store strictly aggregate metrics, published evaluation citations, and defensive posture (`SecurityThreatAuditSchema.strict()`). Raw exploit code, weaponized jailbreak prompts, malware artifacts, or actionable biological/chemical protocols are strictly prohibited.

> **Non-Investment-Advice Notice**: Corporate financial, CapEx, debt, energy, and historical bubble analyses derived from SEC EDGAR, FRED, JST Macrohistory, and other public sources constitute strictly academic economic research and are not financial, legal, or investment advice.

---

## Ring 1A — Models, Evaluations, Compute, Pricing, and AI R&D

| Provider / Dataset | Canonical Source | License / Terms | Required Attribution / Citation |
| :--- | :--- | :--- | :--- |
| **Epoch AI — Notable & All AI Models** | `https://epoch.ai/data/ai-models` | **CC BY 4.0** | Epoch AI, "Data on AI models." Published online at epoch.ai. |
| **Epoch AI — Benchmarks & ECI** | `https://epoch.ai/benchmarks/use-this-data` · `github.com/epoch-research/eci-public` | **CC BY 4.0** / MIT | Epoch AI, "Benchmarking data & Epoch Capabilities Index (ECI)." |
| **EvalEval — Every Eval Ever (`EEE_datastore`)** | `huggingface.co/datasets/evaleval/EEE_datastore` | **MIT** + Anti-Contamination Clause | EvalEval Coalition (Hugging Face, EleutherAI, University of Edinburgh). Aggregate metadata only. |
| **METR — Time Horizon, RE-Bench & Dev RCTs** | `github.com/METR/eval-analysis-public` · `METR/cross-domain-horizon` | Open Research / MIT | Model Evaluation & Threat Research (METR), "Measuring AI Ability to Complete Long Tasks" & OSS Developer RCT studies. |
| **LMArena (Chatbot Arena)** | `huggingface.co/datasets/lmarena-ai/leaderboard-dataset` | Open Dataset Terms | LMArena / LMSYS Org, Chatbot Arena Leaderboard Dataset. |
| **SWE-bench** | `github.com/swe-bench/swe-bench.github.io` | **MIT** | Jimenez et al. / Princeton NLP, SWE-bench Leaderboard. |
| **Terminal-Bench** | `github.com/harbor-framework/terminal-bench-website` (`tbench.ai`) | Open Source | Harbor Framework / Terminal-Bench maintainers. |
| **OSWorld / OSWorld-Verified** | `os-world.github.io` | **Apache-2.0** | Xie et al. / XLANG Lab, OSWorld & OSWorld-Verified. |
| **ARC Prize (ARC-AGI-1 / ARC-AGI-2)** | `https://arcprize.org/media/data/leaderboard/evaluations.json` | Public Leaderboard Attribution | ARC Prize Foundation / François Chollet et al. |
| **OpenRouter Public Models API** | `https://openrouter.ai/api/v1/models` | Public API Terms | OpenRouter model metadata and native provider list pricing. |
| **Models.dev** | `https://models.dev/catalog.json` (`anomalyco/models.dev`) | Open Source | Anomaly / Models.dev community model registry. |
| **LiteLLM Model Pricing** | `github.com/BerriAI/litellm` (`model_prices_and_context_window.json`) | **MIT** | BerriAI / LiteLLM contributors. |
| **Hugging Face Hub & Open Model Cards** | `https://huggingface.co` | Per-model SPDX license | Individual model authors and organizations (checked per card before mirroring). |
| **arXiv & Semantic Scholar** | `arxiv.org` · `semanticscholar.org` | Per-paper CC / arXiv License · ODC-BY | Respective paper authors; arXiv.org; Allen Institute for AI (Semantic Scholar). |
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
