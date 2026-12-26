# Training Data Usage Evidence Ledger (`E1`–`E4`): Epistemic Opacity, Licensing Moats, Court Discovery & Forensic Limits

> **Canonical Data**: [data/corpora/usage-evidence.jsonl](../../data/corpora/usage-evidence.jsonl) (`96` cited records across `27` organizations and `21` training sources, achieving `22/22` Tier-1 anchor model and `23/23` open reference corpus coverage) · **SQL View**: `v_training_usage_ledger` (`dist/views/v_training_usage_ledger.json`) · **Validator**: Pass `4o` (`packages/cli/src/validator.ts`)  
> **Scope & Boundary**: This `[EVIDENCE]` dossier documents the empirical lab-to-source provenance matrix (`E1`–`E4`), legal/regulatory discovery, and membership-inference forensics (`P3.09`). Full copyright litigation timelines (`policy-social-events.jsonl`), *Thomson Reuters v. Ross*, music/visual dockets, and licensing-moat oligopoly economics are audited in `P3.10`.

---

## Executive Summary

Compiling **`96` strictly cited provenance records** across **`27` organizations** and **`21` canonical data sources** (including `22 / 22` Tier-1 anchor models, `23 / 23` open reference corpora, and major global labs `Alibaba Qwen`, `Zhipu`, `Moonshot`, `ByteDance`, `Cohere`, `Apple`, `BigScience`, `TII`, `Cerebras`, `LLM360`, and `Pleias`) exposes a sharp structural inversion in frontier AI transparency between 2020 and 2026:

| Evidence Tier | Records | Distinct Orgs | Model-Linked | Disclosed USD (`$M`) | Epistemic Role |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`E1_DISCLOSED_EXACT`** | `41` | `15` | `24` | `$0` | Verifiable token shares / exact corpus tables (`Transformer`/`BERT`/`GPT-2`/`GPT-3` → `LLaMA-1`, `T5-11B`, `BLOOM-176B`, `StarCoder`, `Falcon-40B`, plus open-science corpora `C4`, `The Pile`, `ROOTS`, `StarCoderData`, `RefinedWeb`, `SlimPajama`, `OpenWebMath`, `Proof-Pile-2`, `Dolma`, `Stack v2`, `FineWeb`, `DCLM`, `TxT360`, `Nemotron-CC`, `OLMo 2`, `FineMath`, `Common Corpus`, `Common Pile`, `FinePDFs`) |
| **`E2_DISCLOSED_QUALITATIVE`** | `34` | `16` | `18` | `$599M` *(mixed horizons)* | Official privacy policies (`Meta` FB/IG, `xAI` X, `Google`, `Apple`), global lab technical reports (`Qwen 2.5/3`, `GLM-5`, `Kimi K2.5`, `Doubao Seed 2.0`, `Command R+`, `Mixtral`, `Gemini 1.5 Pro`, `GPT-4o`, `Claude 3.5/4`, `o1/o3`, `DeepSeek-V3/R1`), commercial publisher licensing deals, and Wave 2/3 telemetry disclosures |
| **`E3_LEGAL_REGULATORY_RECORD`** | `13` | `6` | `3` | `$1,500M` | Sworn U.S. federal court discovery & judicial rulings (*Bartz v. Anthropic*, *Kadrey v. Meta*, *NYT v. OpenAI*) + EU AI Act Art. 53(1)(d) GPAI summaries & Code refusals |
| **`E4_EMPIRICAL_FORENSIC`** | `8` | `5` | `6` | `$0` | Peer-reviewed corpus & memorization forensics (`WIMBD`, *Speak, Memory*, `DE-COP`, `DPI`) — explicitly bounded by `Duan et al. (COLM 2024)` MIA fragility |
| **Total Ledger** | **`96`** | **`27`** | **`51`** | **`$2,099M`** *(non-additive horizons)* | Strictly separated tiers (`Pass 4o` enforces union `model_id` & `corpus_id` FKs, `E1` quantitative floor, `E4` status ceiling, zero duplicates; `22/22` Tier-1 anchor coverage) |

Four empirical conclusions stand out:

1. **The February 2023 Epistemic Transparency Cliff**: Through `LLaMA-1` (`2023-02-27`), major commercial labs (`OpenAI`, `Google DeepMind`, `Meta AI`) routinely published exact `E1` pretraining component tables (`Transformer`, `BERT`, `GPT-2`, `GPT-3` Table 2.2, `Chinchilla` Table A1, `LLaMA-1` Table 1). After March 2023 (`GPT-4`), **`100%` of commercial frontier releases (`GPT-4/4o/o1/o3/GPT-6`, `Claude 2/3/4`, `Gemini 1–3`, `Llama 2/3/4`, `Grok`, `Mistral`, `DeepSeek`, `Qwen 2.5+`, `GLM-5`, `Kimi K2.5`, `Doubao Seed 2.0`, `Command R+`, `Apple AFM`) ceased publishing `E1` pretraining percentages**. Every post-February-2023 `E1` row (`25 / 25`) originates exclusively from open-science or open-corpus initiatives (`EleutherAI`, `Ai2`, `BigCode`, `BigScience`, `Hugging Face`, `TII`, `Cerebras`, `LLM360`, `Pleias`, `NVIDIA Nemotron-CC`).
2. **Split Judicial Doctrine — Acquisition Liability vs. Transformative Training (`2025–2026`)**: Two landmark Northern District of California orders in June 2025 (*Bartz v. Anthropic*, Judge William Alsup; *Kadrey v. Meta*, Judge Vince Chhabria) drew a stark legal boundary: **training an LLM on lawfully obtained text (including purchased and destructively scanned print books) is transformative fair use, whereas acquiring or retaining pirated shadow-library copies (`LibGen`/`PiLiMi`/`Anna's Archive`) or seeding BitTorrent swarms is NOT fair use**. That boundary crystallized on July 20, 2026 with final approval of Anthropic's **`$1.5B` class settlement** (~450k works) — more than `2.5×` the entire sum of disclosed publisher licensing deals across the industry.
3. **EU AI Act Art. 53(1)(d) Failed to Restore `E1` Transparency**: While `OpenAI`, `Google`, `Anthropic`, and `Mistral` signed the EU GPAI Code of Practice and issued Commission-template training summaries after August 2, 2025, those summaries operate strictly at categorical prose granularity (zero `E1` token shares), while `Meta` refused the Code outright and `xAI` refused both the Transparency and Copyright chapters.
4. **`E4` Forensics Require Strict Methodological Quarantine (`Duan et al. 2024`)**: Peer-reviewed forensic probes (`DE-COP`, *Speak, Memory*) provide valuable early anomaly signals — notably `DE-COP`'s February 2024 flag of copyrighted book memorization in `Claude 2.1`, later corroborated at the corpus level by `E3` court discovery in *Bartz*. Yet `Duan et al. (COLM 2024, arXiv:2402.07841)` proved that black-box membership inference attacks (MIAs) perform barely above random guessing on large low-epoch LLMs once **temporal distribution shift** is controlled, proving why `E4` signals must never be conflated with `E1` disclosure or `E3` discovery.

---

## 1. The February 2023 Epistemic Transparency Cliff (`E1` Baseline)

Querying `v_training_usage_ledger` by organization and `claim_date` reveals an abrupt break in commercial data disclosure coinciding directly with the commercialization of ChatGPT (`2022-11`) and the first wave of copyright litigation (`2023`):

| Era / Org | Last `E1` Model / Corpus | Date | Disclosed Exact Mix Highlights | Subsequent Commercial Trajectory |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI** | `GPT-3 175B` (`arXiv:2005.14165` Table 2.2) | `2020-05-28` | `60%` Filtered CC (`410B`, `0.44×`), `22%` WebText2 (`19B`, `2.9×`), `16%` Books1+Books2 (`67B`), `3%` Wikipedia (`3B`, `3.4×`) *(table rounds to `101%`)* | `0` `E1` rows from `GPT-3.5` through `GPT-6.1`; provenance shifted to `E2` publisher deals, `E3` *NYT* docket & EU summaries |
| **Google DeepMind** | `Chinchilla 70B` (`arXiv:2203.15556` Table A1) | `2022-03-29` | `45%` MassiveWeb + `10%` C4 + `10%` News (`65%`), `30%` Books (`4M` docs / `2.1 TB`, `0.75×`), `4%` GitHub (`3.1 TB`), `1%` Wikipedia (`3.4×`) | `0` `E1` rows for `PaLM 2`, `Gemini 1/1.5/2/3`; shifted to `E2` privacy policy & grounding deals |
| **Meta AI** | `LLaMA-1 65B` (`arXiv:2302.13971` Table 1) | `2023-02-27` | `67.0%` CommonCrawl + `15.0%` C4 (`82.0%`), `4.5%` GitHub, `4.5%` Books (`85 GB` Gutenberg + `Books3`, `2.23×`), `4.5%` Wiki, `2.5%` arXiv, `2.0%` SE | `0` `E1` rows for `Llama 2`, `Llama 3/3.1`, `Llama 4`; shifted to `E2` FB/IG policy & `E3` *Kadrey* discovery |
| **Anthropic / xAI / DeepSeek / Mistral** | *None* (`0` `E1` pretraining tables) | — | Qualitative scale only (e.g., `DeepSeek-V3` `14.8T` total tokens; `DeepSeek-R1` GRPO rule-based RLVR) | `100%` of provenance resides in `E2`, `E3`, or `E4` |
| **Open-Science Benchmarks (`2023–2025`)** | `Pythia` (`The Pile`), `OLMo` (`Dolma`), `StarCoder2` (`Stack v2`), `Nemotron-CC`, `OLMo 2` (`Dolmino`), `Comma v0.1` (`Common Pile`) | `2023-04` – `2025-06` | Exact token/byte/epoch tables reconciled with `P3.07` `v_open_corpus_waterfall`: e.g., `OLMo 2` (`95.5%` DCLM web, `0%` books → `Dolmino` `4×` synthetic math), `Nemotron-CC` (`30.0%`–`45.5%` synthetic rewrites), `Comma v0.1` (`34.0%` USPTO downsampled `0.25×`, `peS2o` upsampled `6×`–`12×`) | Only remaining empirical window into modern pretraining deduplication, annealing, and open-license scarcity |

The epistemic consequence is severe: **all three top commercial labs (`OpenAI`, `Google DeepMind`, `Meta AI`) relied heavily on `Books` (`4.5%`–`30%` of training weight) during their transparent `E1` era (`2020–2023`)**, yet once `Books3` and shadow-library provenance became a multi-billion-dollar litigation trigger, commercial pretraining recipes went dark — forcing downstream analysts to triangulate `2023–2026` frontier composition from `E2` contracts and `E3` sworn discovery.

---

## 2. `E2` First-Party Platform Silos, Commercial Licensing & Wave 2–3 Pipelines

Across `34` `E2_DISCLOSED_QUALITATIVE` rows spanning `16` organizations (`openai`, `google-deepmind`, `meta-ai`, `microsoft`, `amazon`, `anthropic`, `xai`, `deepseek`, `cursor`, `mistral-ai`, `alibaba-qwen`, `zhipu-ai`, `moonshot-ai`, `bytedance`, `cohere`, `apple`), three structural supply strategies replace raw open-web scraping:

### 2.1 Captive First-Party Platform Silos (Zero Marginal Licensing Cost)
- **Meta (`src/meta-fb-ig-public`)**: June 2024 GenAI privacy policy formalized training on public adult Facebook and Instagram posts, comments, and photos (subject to EU/UK GDPR opt-out friction), reinforcing the asymmetric `robots.txt` moat identified in `P3.05` (`Meta-ExternalAgent` blocked on only `4.1%` of `HEAD-C4` tokens vs. `25.9%` for `OpenAI`).
- **xAI (`src/x-twitter-stream`)**: July 2024 default opt-in X data-sharing policy granted `Grok` exclusive first-party access to real-time public X posts and conversational threads.
- **Google (`src/google-search-youtube-books`)**: July 2023 privacy policy explicitly authorized AI training on publicly available web information alongside Google's search index and multimodal platform corpus (and `40M+` scanned Google Books corpus audited in `P3.08`, though exact Gemini book inclusion remains undisclosed).

### 2.2 The `2023–2026` Publisher & Community Licensing Wave (Mixed-Horizon Audit)

> **Accounting Hygiene Warning (Non-Additive Contract Horizons)**: Publicly reported AI licensing figures mix **multi-year cumulative commitments** (`News Corp $250M/5yr`, `Informa/T&F $75M+`, `Wiley $44M+`) with **annualized run-rates** (`Meta >$100M/yr`, `OpenAI–Reddit ~$70M/yr`, `Google–Reddit ~$60M/yr`). Raw SQL summation (`$599M` across `6` priced `E2` rows) MUST NOT be reported as a single annual cash flow.

| Buyer Org | Counterparty | Date | Reported Value & Horizon | Primary Rights Scope |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI** | News Corp (`WSJ`, `Times`, `Barron's`) | `2024-05-22` | `~$250M` *(5-yr cumulative, cash + compute credits)* | Current & archived journalism training + ChatGPT display |
| **Meta AI** | Reuters + Broad Publisher Portfolio | `2024-10-25` | `>$100M/yr` *(annualized portfolio disclosed in 2025 filings)* | News chatbot grounding & content licensing program |
| **Microsoft** | Informa / Taylor & Francis | `2024-05-07` | `$10M+` initial / `$75M+` *(cumulative multi-deal program)* | Non-exclusive academic book & journal archives |
| **OpenAI** | Reddit Data API | `2024-05-16` | `~$70M/yr` *(reported annualized run-rate)* | Structured real-time human discourse API + grounding |
| **Google** | Reddit Cloud & Data API | `2024-02-22` | `~$60M/yr` *(pre-IPO disclosed annualized run-rate)* | Structured Data API for Gemini training & Search |
| **Microsoft** *(+ tech buyers)* | John Wiley & Sons | `2024-06-13` | `$44M+` *(cumulative fiscal disclosures)* | Non-exclusive scholarly book/journal AI rights |
| **OpenAI** | AP, Axel Springer, Financial Times, Stack Overflow | `2023-07` – `2024-05` | Undisclosed | Historical archives + attributed live answers / `OverflowAPI` |
| **Google** | Associated Press (`2025-01`), Financial Times (`2025-06`) | `2025-01` – `2025-06` | Undisclosed | Real-time Gemini news grounding & financial search |
| **Amazon** | The New York Times (`2025-05-29`) | `2025-05-29` | Undisclosed | Editorial/Cooking/Athletic training & Alexa/AI display *(even as NYT sued OpenAI)* |

**Strategic Evolution (`2023–2024` → `2025–2026`)**: Early deals (`AP`, `Wiley`, `Taylor & Francis`, `News Corp`) purchased static bulk historical archives to de-risk Wave 1 pretraining. By `2025–2026`, fresh agreements (`Google–AP`, `Meta–Reuters`, `Amazon–NYT`) shifted decisively toward **real-time RAG/search grounding feeds** — matching our `P3.06` Cloudflare Radar finding that verified **Search crawlers tripled (`6.11% → 18.54%`) to overtake AI Training crawlers (`17.52%`)** in 2026. Yet even combining `$369M` of multi-year cumulative contracts and `$230M/yr` of annualized deals remains **~`100×` smaller than hyperscaler compute CapEx (`$200B+/yr`)** and smaller than a **single `$1.5B` acquisition settlement** (*Bartz*).

### 2.3 Wave 2 Verifiable RLVR & Wave 3 Behavioral Telemetry Disclosures
With static human text approaching quality/legal ceilings (`P3.05`, `P3.07`, `P3.08`), `E2` disclosures confirm a capital pivot toward non-static data generation:
- **Wave 2 RLVR & Synthetic Distillation**: `DeepSeek-V3` (`14.8T` tokens + internal `R1` distillation, `arXiv:2412.19437`), `DeepSeek-R1` (`GRPO` rule-based compiler/math verifiers, `arXiv:2501.12948`), and `OpenAI o1/o3` large-scale hidden chain-of-thought reinforcement learning.
- **Wave 3 Behavioral & GUI Telemetry**: `Anthropic Computer Use` (`2024-10`, GUI screenshots & pixel-coordinate actions), `OpenAI Operator / GPT-6.1 Skydive` (`2025–2026`, sandboxed desktop action trajectories), and `Cursor` (opt-in non-Privacy-Mode IDE diff & accept/reject coding traces) — analyzed deeply in `P3.13`.

---

## 3. `E3` Federal Court Discovery & EU AI Act Art. 53(1)(d) Audit

When voluntary `E1`/`E2` disclosure stops, involuntary legal discovery and statutory mandates supply the highest-reliability provenance on closed commercial labs (`13` `E3_LEGAL_REGULATORY_RECORD` rows across `6` orgs):

### 3.1 U.S. Federal Copyright Discovery & The Split Fair-Use Precedent (`2025–2026`)
1. ***Bartz v. Anthropic PBC* (`N.D. Cal. 3:24-cv-05417`, Judge William Alsup)**:
   - **Sworn Discovery**: Confirmed Anthropic ingested `Books3` and downloaded millions of pirated books from `LibGen` and `PiLiMi` to assemble a permanent central library, AND separately spent millions buying physical print books, cutting their spines, and destructively OCR-scanning them into internal training files.
   - **June 23, 2025 Split Summary Judgment**: Held that **LLM training itself is "exceedingly transformative" fair use** and that **format-shifting lawfully purchased print books for internal training is also fair use** — **but acquiring and retaining pirated shadow-library copies is NOT fair use**.
   - **July 20, 2026 Final Approval (`$1.5B` Class Settlement)**: Anthropic settled the pirated-acquisition class (~450,000 registered works, `~$3,000/work` gross) for **`$1.5B`** — establishing the first nine-to-ten-figure financial price tag on shadow-library ingestion.
2. ***Kadrey v. Meta Platforms, Inc.* (`N.D. Cal. 3:23-cv-03417`, Judge Vince Chhabria)**:
   - **Sworn Discovery**: Unsealed records confirmed Meta ingested `Books3` (`LLaMA-1`) and downloaded `LibGen` / `Anna's Archive` corpora for `Llama 3` training; plaintiffs' forensic filings alleged Meta torrented **`~333 TiB`** and seeded **`~81.7 TiB`** back to peer-to-peer swarms over AWS instances.
   - **June 25, 2025 Summary Judgment & Ongoing Distribution Claims**: Judge Chhabria granted Meta summary judgment on training fair use strictly because the specific plaintiffs failed to build an evidentiary record of **market dilution** (explicitly warning that future rightsholders presenting stronger market-dilution evidence could prevail), while peer-to-peer BitTorrent distribution and CMI claims kept litigation active into late 2026.
3. ***The New York Times Co. v. Microsoft Corp. & OpenAI* (`S.D.N.Y. 1:23-cv-11195`)**:
   - Docket and discovery records documented millions of `NYT` articles ingested via Common Crawl / `WebText2` and exhibited prompt-elicited near-verbatim passages (which OpenAI contested as adversarial prompt engineering) — demonstrating active legal risk around high-frequency journalism memorization even as `NYT` simultaneously signed a commercial AI license with `Amazon` (`2025-05`).

### 3.2 EU AI Act Art. 53(1)(d) GPAI Training Summaries (`2025–2026`)
On July 24, 2025, the European Commission's AI Office released the mandatory Art. 53(1)(d) template for GPAI public training summaries (effective August 2, 2025). Our ledger reveals a **two-fold transparency failure**:
- **Categorical Boilerplate from Signatories (`OpenAI`, `Google`, `Anthropic`, `Mistral`)**: All four signed the GPAI Code of Practice and published structured narrative summaries naming broad source categories (public web crawls, licensed third-party corpora, synthetic/contractor data, TDM opt-out compliance) — yet **none disclosed `E1` token shares, domain weights, or verifiable dataset manifests**, leaving scientific replicability unchanged.
- **Major Lab Refusals (`Meta`, `xAI`)**: `Meta` publicly refused to sign the voluntary GPAI Code (`2025-07-18`), citing legal uncertainty beyond statutory text, while `xAI` (`2025-08-01`) signed only the Safety & Security chapter and explicitly rejected both the Transparency and Copyright chapters.

---

## 4. `E4` Peer-Reviewed Forensics & Steelmanned Counter-Evidence (`Duan et al. 2024`)

When neither voluntary disclosures nor court subpoenas exist, researchers turn to `E4_EMPIRICAL_FORENSIC` audits (`8` rows across `4` peer-reviewed studies cached with SHA-256 hashes under `.cache/raw/usage-evidence/2026-12-26/`):

| Forensic Study | Target Scope | Primary Empirical Finding | Methodological Limit / Counter-Evidence |
| :--- | :--- | :--- | :--- |
| **`WIMBD`** (`Elazar et al., ICLR 2024`, `arXiv:2310.20707`) | `10` open corpora (`35+ TB`: `C4`, `The Pile`, `RedPajama`, `LAION-2B-en`) | Inverted-index count/search exposed **`~50%` document duplication** in `RedPajama-v1` and `LAION-2B-en`, widespread PII, and evaluation contamination (`Winograd`, `GLUE`, `SuperGLUE`) | Applies directly to *open* corpora (exact `E4` corpus forensics), NOT closed black-box commercial weights |
| **`DPI Licensing Audit`** (`Longpre et al., NMI 2024`, `arXiv:2310.16787`) | `1,800+` → `3,917` open SFT / fine-tuning datasets | **`70%+` license omission** and **`50%+` miscategorization error rates** on major hosting sites; closed datasets dominate low-resource languages, creative tasks, and synthetic/OpenAI-distilled data | Audits *upstream hosting metadata* rather than proving proprietary pretraining inclusion |
| ***"Speak, Memory"*** (`Chang et al., EMNLP 2023`, `arXiv:2305.00118`) | `GPT-3.5` & `GPT-4` (`name-cloze` probe) | Detected substantial memorization of copyrighted books strongly correlated with web excerpt frequency; models scored markedly higher on memorized vs. unmemorized titles (contaminating cultural analytics) | High web-frequency correlation means models may memorize *secondary web quotes/summaries* rather than full pirated book files |
| **`DE-COP`** (`Duarte et al., 2024`, `arXiv:2402.09910`) | `GPT-4`, `Claude 2.1`, `Llama 2 70B` (`BookTection`: `165` pre/post-cutoff books) | Multiple-choice verbatim-vs-paraphrase probe beat white-box baselines by `+9.6%` AUC and achieved **`72%` black-box accuracy** (vs. `~4%` prior), flagging `GPT-4`, `Claude 2.1`, and `Llama 2` — **`Claude 2.1` subsequently corroborated at corpus level by `E3` *Bartz* discovery** | Uses pre- vs. post-cutoff book splits — the *exact* experimental setup vulnerable to temporal distribution shift (`Duan et al. 2024`) |

### Steelmanned Counter-Evidence: Why `Duan et al. (COLM 2024)` Quarantines `E4`
In *Do Membership Inference Attacks Work on Large Language Models?* (`arXiv:2402.07841`, COLM 2024), `Duan et al.` ran a rigorous ground-truth evaluation of all major MIA methods across the fully transparent `Pythia` suite (`160M`–`12B` trained on `The Pile`). Their findings dismantle naive forensic certainty:
1. **Near-Random Accuracy on Ground-Truth Members**: Across almost all LLM scales and domains, standard pretraining MIAs **barely outperform random guessing (`ROC-AUC ≈ 0.50–0.55`)**, driven by (a) massive training corpora seen for only `1–2` epochs and (b) an inherently fuzzy lexical boundary between members and non-members (near-duplicates, shared styles, boilerplate).
2. **Temporal Distribution Shift Confounder**: When pretraining MIAs appear highly accurate in published benchmarks, `Duan et al.` showed the classifier is frequently exploiting **temporal distribution shift** (vocabulary, formatting, entities, and topics differing between pre-cutoff "members" and post-cutoff "non-members") rather than true document-level memorization.

**Epistemic Rule Enforced in `ai-research` (`Pass 4o`)**: Because `E4` black-box probes can achieve high false-positive rates on individual works *even when their corpus-level hypothesis turns out true* (as in `DE-COP` → *Bartz*), `Pass 4o` mechanically bars any `E4_EMPIRICAL_FORENSIC` row from declaring `disclosed_open` or `settled_paid` status. `E4` remains strictly `forensic_contested` until corroborated by `E1` disclosure or `E3` discovery.

---

## 5. Verification & Cross-Ring Linkages

- **Schema & CI Enforcement**: Extended `TrainingUsageEvidenceSchema` (`counterparty_or_docket`, `deal_or_settlement_usd_m`, `legal_or_epistemic_status`, `low <= high` bound check), added Pass `4o` (union `models ∪ models_tier2` FK, `E1` quantitative/corpus floor, `E4` status guard, duplicate-tuple guard), and compiled SQL view #19 `v_training_usage_ledger`.
- **Cross-Ring Coupling**: Feeds directly into `P3.10` (Copyright Litigation & Licensing-Moat Oligopoly Economics), `P3.11` (Per-Field Token Budgets × Legal Access), `P3.13` (Wave 3 Telemetry Flywheel), and Paper VIII Finding #31 (`find-epistemic-opacity-inversion-and-split-fair-use-precedent-2026`).
