# `ROADMAP.md` — Atomic Step-by-Step Research Execution Ledger

> **Master Specification**: [SPEC.md](./SPEC.md) · **Clean-Session Rules**: [AGENTS.md](./AGENTS.md) · **Copy-Paste Prompts**: [STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md)  
> **Execution Discipline**: Every individual data source, evidence ledger, theory validation, statistical model, manuscript, and observatory lens is isolated into its own numbered atomic step (`P0.01`–`P6.11`) so each can be planned, interrogated (`/plan /grill-me`), inspected against live data, cross-verified, and reflected upon cleanly in its own session.

---

## Progress Dashboard

| Phase | Ring / Focus | Steps | Completed | Status |
| :--- | :--- | :---: | :---: | :--- |
| **Phase 0** | Master Specification & Private Repo Foundation | `P0.01` (1) | 1 / 1 | Complete |
| **Phase 1** | Bun/TS Workspace, 38 Zod v4 Schemas, 308 Seeds, Validator, SQLite, Parquet & CI | `P1.01` (1) | 1 / 1 | Complete |
| **Phase 2** | Ring 1A — Models, Evaluations, Compute, Pricing & Epoch Validation | `P2.01`–`P2.15` (15) | 0 / 15 | Next (`P2.01`) |
| **Phase 3** | Ring 1B — Training Data Universe, Copyright Moats, Scientific Fields, AI-Slopification & Wave 3 | `P3.01`–`P3.14` (14) | 0 / 14 | Pending |
| **Phase 4** | Curated Dossiers, Ring 2 Infra/SPOF/Forensic SPVs/Private Credit/Governance & Ring 4 AI Security Pillar/Audits | `P4.01`–`P4.32` (32) | 0 / 32 | Pending |
| **Phase 5** | Ring 3 Long-Durée History/Geopolitics/China Stack & Python/Quarto 5-Paper Monograph Suite | `P5.01`–`P5.16` (16) | 0 / 16 | Pending |
| **Phase 6** | 7-Lens Interactive Observatory, Red-Team Revalidation & Public Release Gate | `P6.01`–`P6.11` (11) | 0 / 11 | Pending |
| **Total** | **Full Concentric 5-Paper & 7-Lens Program** | **90 Atomic Steps** | **2 / 90** | **Phase 2 Ready** |

---

## Standard 6-Stage Scientific Loop (Required Per Step)

To start any step in a fresh session, copy the matching prompt from [STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md) with the target Step ID (e.g., `P2.01`). Every step follows six disciplined stages:

1. **Plan & Interrogate (`/plan` + `/grill-me`)**: Resolve exact edge cases, schema mapping, inclusion criteria, and falsification questions; get plan approval before modifying repo files.
2. **Ingest / Build into `staging/`**: Fetch raw upstream payloads into gitignored `.cache/raw/<provider>/<date>/` (computing SHA-256 hashes), stage normalized diffs in `staging/`, and log a `PrismaScreeningLog` entry for data sweeps.
3. **Inspect Live Data & Anomalies**: Query and eyeball real rows, distributions, missingness, date gaps, and outliers before merging.
4. **Cross-Verify & Hunt Counter-Evidence**: Triangulate against independent datasets/sources; actively seek disconfirming evidence rather than smoothing anomalies away.
5. **Reflect, Refine & Record Findings**: Update `SPEC.md` hypotheses if empirical data warrants it; author curated Markdown dossiers under `content/` for every `[THEORY]`, `[EVIDENCE]`, `[DOSSIER]`, and `[AUDIT]` step.
6. **Merge, Verify CI & Update Ledger**: Merge reviewed outputs into `data/` / `content/`, update [ATTRIBUTION.md](./ATTRIBUTION.md) if needed, run `bun run ci` (`0` errors), and check off `[x]` with date and concise notes below.

**Tag Legend**: `[INFRA]` Pipeline/tooling · `[DATA]` Single upstream source adapter & backfill · `[EVIDENCE]` Documentary/legal/policy evidence sweep · `[THEORY]` Empirical thesis validation & dossier · `[DOSSIER]` Curated entity dossiers · `[AUDIT]` Skeptical claim/methodology audit · `[FORECAST]` Pre-registered Brier-scored predictions · `[STATS]` Python/PyMC statistical model · `[PAPER]` Peer-reviewable manuscript · `[UI]` Observatory lens · `[CLI]` Analytical CLI command · `[RELEASE]` Public squash & Zenodo launch.

---

## Phase 0 — Master Specification and Private Repo Foundation (1 Step)

- [x] **`P0.01`** `[INFRA]` **Master `SPEC.md`, Governance Ledger & Private GitHub Repo**
  - **Depends On**: None
  - **Artifacts**: `SPEC.md` (`v1.0.1`), `README.md`, `ATTRIBUTION.md`, `.gitignore`, private `nikdelvin/ai-research` (`642c431`)
  - **Completed**: `2026-12-24` — All 16 sections, ToC anchors, AI-Slopification addendum, and Pre-Public Release Gate locked.

---

## Phase 1 — Schema, Core Registries, Validator, SQLite and Parquet Foundation (1 Step)

- [x] **`P1.01`** `[INFRA]` **Bun/TS Workspace, 38 Zod v4 Schemas, 308 Seed Records, Validator, SQLite FTS5, Parquet & CI**
  - **Depends On**: `P0.01`
  - **Artifacts**: `packages/schema`, `packages/cli`, 15 populated YAML registries (`308` rows incl. 16-node hardware SPOF DAG, 13 structural blockers & 43 providers), 30 JSONL stubs (incl. `security-audits.jsonl`), `biome.json`, `LICENSE`, `CITATION.cff`, `.env.example`, `.github/workflows/ci.yml`
  - **Completed**: `2026-12-24` — `bun run ci` green (`14/14` tests, `59` assertions, `308` validated records across `45` registered tables, `15` round-trip verified `.parquet` files).

---

## Phase 2 — Ring 1A: Models, Evaluations, Compute, Pricing, and Epoch Validation (15 Steps)

- [ ] **`P2.01`** `[INFRA]` **Build `packages/pipeline/` Core Ingestion Harness & `bun run sync` CLI**
  - **Depends On**: `P1.01`
  - **Target Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache,rate-limiter,alias-resolver,staging,prisma,index}.ts`, `packages/cli/src/index.ts`
  - **Objective & Gate**: Deterministic raw caching in `.cache/raw/`, SHA-256 hashing, polite retry/backoff, `aliases.yaml` canonical resolver, human-readable `staging/` diff writer, automatic `PrismaScreeningLog` generator, and unit tests.

- [ ] **`P2.02`** `[DATA]` **Ingest Epoch AI Notable & All AI Models (`notable_ai_models.csv`, `all_ai_models.csv`)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/epoch-models.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/compute.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Populate Tier-2 model registry (~500–1,000+ models), training FLOPs/hardware/tokens bounds (`compute.jsonl`), and extract **Academic vs. Industry Frontier Share** (`Organization categorization`) for 2017–2026+. Inspect missing FLOPs and alias collisions.

- [ ] **`P2.03`** `[DATA]` **Ingest Epoch AI Benchmarks & Epoch Capabilities Index (ECI)**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/epoch-benchmarks.ts`, `data/observations/evals.jsonl`, `data/observations/composites.jsonl`
  - **Objective & Gate**: Pull `benchmark_data.zip` / `eci-public` evaluation matrices, preserve `source_type` and harness tags, and cross-verify ECI trajectories across Epochs 0–4.

- [ ] **`P2.04`** `[DATA]` **Ingest OpenRouter Public Models & Live Pricing API**
  - **Depends On**: `P2.01`, `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
  - **Objective & Gate**: Parse `/api/v1/models`, handle `"-1"` dynamic router sentinels (`is_dynamic_sentinel`), compute 3:1 blended `$/M tokens`, and reconcile slugs with Epoch AI models.

- [ ] **`P2.05`** `[DATA]` **Ingest Models.dev Open Catalog & Cross-Verify Specs vs. OpenRouter**
  - **Depends On**: `P2.04`
  - **Target Files**: `packages/pipeline/src/adapters/models-dev.ts`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
  - **Objective & Gate**: Fetch `https://models.dev/catalog.json`, cross-check context lengths, reasoning/tool flags, and list prices against OpenRouter, and inspect any provider pricing discrepancies.

- [ ] **`P2.06`** `[DATA]` **Backfill Historical API Pricing via LiteLLM Git Commit History (2023–2026)**
  - **Depends On**: `P2.04`
  - **Target Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`
  - **Objective & Gate**: Sample quarterly/monthly historical snapshots of `BerriAI/litellm`'s `model_prices_and_context_window.json` to build an audited longitudinal Cost-for-Constant-Capability deflation series (GPT-4 parity cost drop over time).

- [ ] **`P2.07`** `[DATA]` **Ingest LMArena (Chatbot Arena) Historical Leaderboard Dataset**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`
  - **Objective & Gate**: Pull `lmarena-ai/leaderboard-dataset` historical snapshots (text, coding, vision), capture `rating_lower`/`rating_upper` and vote counts, and examine rank drift vs. objective benchmarks.

- [ ] **`P2.08`** `[DATA]` **Ingest SWE-bench & Terminal-Bench Leaderboards (Harness-Tagged Coding Autonomy)**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Parse `swe-bench/swe-bench.github.io/data/leaderboards.json` and `tbench.ai` preserving exact agent `harness_name` so same-model scaffold inflation is measurable.

- [ ] **`P2.09`** `[DATA]` **Ingest ARC Prize (ARC-AGI-1 & ARC-AGI-2) Score + Cost-Per-Task Data**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Parse `arcprize.org/media/data/leaderboard/evaluations.json` including `inference_cost_usd_per_task`, enabling our first **Compute-Normalized Capability Curve**.

- [ ] **`P2.10`** `[DATA]` **Ingest OSWorld-Verified & GUI Computer-Use Benchmarks**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/osworld.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Ingest OSWorld-Verified, WindowsAgentArena, WebArena, ScreenSpot-Pro, and WorkArena scores; inspect consumer-app vs. enterprise WorkArena reliability gaps.

- [ ] **`P2.11`** `[DATA]` **Ingest METR Time Horizon (50%/80%), RE-Bench & OSS Developer RCTs**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/metr.ts`, `data/observations/composites.jsonl`, `data/observations/evals.jsonl`, `data/observations/real-world-rcts.jsonl`
  - **Objective & Gate**: Ingest `METR/eval-analysis-public` (version-pinned 1.0/1.1+ horizons), `cross-domain-horizon`, RE-Bench human-baseline comparisons, and METR Early/Late 2025 OSS Developer RCTs (perceived vs. actual speedup!).

- [ ] **`P2.12`** `[DATA]` **Ingest EvalEval Every Eval Ever (`EEE_datastore` — Aggregate Scores Only)**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Pull multi-harness aggregate evaluation scores (`lm-eval-harness`, HELM, Inspect AI) from `evaleval/EEE_datastore` while mechanically stripping/rejecting any per-instance raw prompts (anti-contamination compliance).

- [ ] **`P2.13`** `[DATA]` **Ingest Frontier Holdouts & AI R&D / RSI Suites**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Consolidate verified observations for LiveBench, LiveCodeBench, FrontierMath, HLE, PaperBench, MLE-bench, KernelBench, Cybench, SimpleBench, and RSI-Bench with contamination-risk and elicitation-effort metadata.

- [ ] **`P2.14`** `[DATA]` **Ingest Hugging Face Open Model Cards & arXiv / Semantic Scholar Primary Papers**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/hf-cards.ts`, `packages/pipeline/src/adapters/arxiv.ts`, `data/observations/sources.jsonl`, `content/sources/open-cards/`
  - **Objective & Gate**: Mirror full Markdown model cards **strictly for OSI/CC permissive open-weight models** (verifying `PERMISSIVE_SNAPSHOT_LICENSES` guard) and harvest canonical arXiv/S2 paper metadata & citation velocity for Tier-1 models.

- [ ] **`P2.15`** `[THEORY]` **Validate Epochs 0–4 Discontinuities, 4-Factor Growth, 3-Stage Proliferation Lag & Biological Efficiency Baseline**
  - **Depends On**: `P2.03`, `P2.06`, `P2.07`, `P2.08`, `P2.09`, `P2.11`, `P2.13`, `P2.14`
  - **Target Files**: `content/eras/epoch-0-to-4-validation.md`, `data/observations/milestones.jsonl`
  - **Objective & Gate**: Query all Ring 1A data in SQLite; inspect real scaling slopes, RLVR/test-time-compute inflection vs. cost-per-task, Closed → Open-Weight → Consumer-Hardware lag curves, Academic vs. Industry share drop, and Biological ~20W/token efficiency gap. Record anomalies and refine `SPEC.md` if evidence surprises us.

---

## Phase 3 — Ring 1B: Training Data Universe, Copyright Moats, Scientific Fields, AI-Slopification, and Wave 3 Telemetry (14 Steps)

- [ ] **`P3.01`** `[DATA]` **Ingest OpenAlex 26-Field Global Scholarly Supply (`CC0` API)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/openalex.ts`, `data/corpora/directories/openalex-field-stats.jsonl`, `data/corpora/field-token-stock.jsonl`
  - **Objective & Gate**: Query `api.openalex.org/works?group_by=primary_topic.field.id` split by `is_oa:true/false`, license type, and publication year (2010–2026) to build the exact empirical global scholarly supply curve across all 26 academic fields.

- [ ] **`P3.02`** `[DATA]` **Ingest CORE 16,260 Data Providers (`__NEXT_DATA__` + Optional API v3 `/stats`)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/core-providers.ts`, `data/corpora/directories/core-data-providers.jsonl`, `data/corpora/field-token-stock.jsonl`
  - **Objective & Gate**: Deterministically extract all ~16,260 institutional/subject repositories (`id`, `rorId`, `openDoarId`, country/geo), enrich top hubs (`arXiv #144`, `PMC #150`, `Europe PMC #4656`, `Zenodo #324`, `PhilPapers #160`, etc.) via CORE API v3 `/stats`, and inspect geographic & institutional concentration.

- [ ] **`P3.03`** `[DATA]` **Ingest Scolary Scholarly Tools (Astro JSON Decoder) & Preprint/Bio-Bank Metadata Stats**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/scolary.ts`, `data/corpora/directories/scolary-tools.jsonl`, `data/corpora/sources.yaml`
  - **Objective & Gate**: Build deterministic Astro `<astro-island props>` tuple decoder (`[0, val]`/`[1, arr]`) for `scolary.com/tools`, plus refresh live metadata counts for arXiv, PubMed/PMC, bioRxiv/medRxiv/ChemRxiv, BASE, Zenodo, and PDB/GenBank/UniProt.

- [ ] **`P3.04`** `[DATA]` **Ingest Software Heritage Counters, GitHub/GitLab Scale & Stack Exchange Human Q&A Influx Collapse**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/software-heritage.ts`, `packages/pipeline/src/adapters/stack-exchange.ts`, `data/corpora/field-token-stock.jsonl`, `data/geopolitics/sociology-indicators.jsonl`
  - **Objective & Gate**: Pull live SWH Merkle-DAG blob/repo counters and Stack Exchange Data Explorer monthly question/answer volume (2015–2026) to quantify both global code token supply and the empirical post-2022 human Q&A posting collapse.

- [ ] **`P3.05`** `[DATA]` **Ingest Common Crawl Statistics & Data Provenance Initiative (`robots.txt` Attrition)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/common-crawl.ts`, `packages/pipeline/src/adapters/data-provenance.ts`, `data/corpora/field-token-stock.jsonl`
  - **Objective & Gate**: Pull monthly Common Crawl page/byte/language statistics and Data Provenance Initiative consent/`robots.txt` restriction curves showing how fast the scrapable open web is shrinking.

- [ ] **`P3.06`** `[DATA]` **Ingest Cloudflare Radar & Imperva Bot-vs-Human Traffic Telemetry & C2PA Signals**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/cloudflare-radar.ts`, `data/geopolitics/sociology-indicators.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Ingest longitudinal automated vs. human web traffic shares (Imperva 51%→53%, Cloudflare Radar ~57.5% HTML bots & ~18% AI crawlers) plus C2PA adoption indicators.

- [ ] **`P3.07`** `[DATA]` **Compile Open Reference Pretraining Corpus Mixes (`open-corpus-mixes.jsonl`)**
  - **Depends On**: `P3.01`, `P3.04`, `P3.05`
  - **Target Files**: `data/corpora/open-corpus-mixes.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Extract exact disclosed domain/token compositions from primary papers & HF cards for `The Pile`, `RedPajama v1/v2`, `peS2o`, `Dolma`, `The Stack v2`, `FineWeb`/`FineWeb-Edu`, `DCLM`, and `The Common Pile v0.1` to calibrate our deduplication & upsampling waterfall.

- [ ] **`P3.08`** `[DATA]` **Compile Bibliographic, Catalog & Shadow-Library Supply Ceilings (Metadata Stats Only)**
  - **Depends On**: `P3.01`
  - **Target Files**: `data/corpora/field-token-stock.jsonl`, `data/corpora/sources.yaml`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Quantify book and paywalled-journal supply ceilings from published aggregate metadata statistics of OCLC WorldCat, Internet Archive, Project Gutenberg, HathiTrust, and Anna's Archive (`/datasets` aggregate counts ONLY — zero copyrighted files or payload links).

- [ ] **`P3.09`** `[EVIDENCE]` **Build Strict `E1`–`E4` Training Usage Evidence Ledger (`usage-evidence.jsonl`)**
  - **Depends On**: `P3.07`, `P3.08`
  - **Target Files**: `data/corpora/usage-evidence.jsonl`, `data/observations/sources.jsonl`, `content/corpora/training-usage-evidence-ledger.md`
  - **Objective & Gate**: Systematically log cited evidence linking frontier labs & models to training sources: `E1` open models, `E2` official disclosures & publisher licensing deals (Reddit, Stack Overflow, Springer, Wiley, FT, News Corp; Meta FB/IG; xAI X; Google Search/YouTube), `E3` public court discovery & EU AI Act summaries (*Kadrey v. Meta*, *Bartz v. Anthropic*, *NYT v. OpenAI*), and `E4` peer-reviewed forensics (DPI, WIMBD).

- [ ] **`P3.10`** `[EVIDENCE]` **Copyright Litigation, Fair-Use Precedent & Licensing-Moat Endgame**
  - **Depends On**: `P3.09`
  - **Target Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/corpora/copyright-litigation-and-licensing-moats.md`
  - **Objective & Gate**: Audit landmark litigation (*NYT v. OpenAI*, *Kadrey v. Meta*, *Bartz v. Anthropic*, *Thomson Reuters v. Ross*, music & visual-stock dockets), statutory damages exposure vs. transformative fair-use rulings, and test whether multi-billion-dollar publisher settlements/licensing deals establish an oligopolistic legal data moat locking out open-weight labs.

- [ ] **`P3.11`** `[THEORY]` **Triangulate Per-Field Token Budgets & Validate Top-5 Scientific Capability Hypothesis**
  - **Depends On**: `P2.15`, `P3.01`, `P3.02`, `P3.03`, `P3.04`, `P3.07`, `P3.08`, `P3.09`
  - **Target Files**: `data/corpora/field-token-stock.jsonl`, `content/fields/top-5-scientific-domains-analysis.md`, `content/fields/*.md`
  - **Objective & Gate**: Compute deduplicated `low`/`mid`/`high` token budgets (open vs. paywalled/shadow) across all 28 scientific fields, cross-check against `Epoch AI` ~300T envelope and `Dolma`/`FineWeb` proxies, and test whether **Token Stock × Formalization × RLVR Verifiability** quantitatively explains why **Code, Math, Cybersecurity, Physics, and Biology** lead while Chemistry, Clinical Medicine, Engineering, Law, and Humanities lag.

- [ ] **`P3.12`** `[THEORY]` **Validate Theory of AI-Slopification, Model Collapse vs. Accumulation & Bot-Majority Internet**
  - **Depends On**: `P3.04`, `P3.05`, `P3.06`
  - **Target Files**: `content/corpora/ai-slopification-and-bot-internet.md`
  - **Objective & Gate**: Synthesize empirical evidence on Pre-2022 "Low-Background Data", modality-specific slop (SEO web, GitHub boilerplate, KDP books, synthetic images/music, scientific paper mills), Shumailov (*Nature* 2024) vs. Gerstgrasser (ICLR 2024) accumulation/"Model Graying", publisher zero-click revenue squeeze, Cloudflare AI Labyrinth poison traps, and 6 lab countermeasures.

- [ ] **`P3.13`** `[THEORY]` **Analyze Wave 3 Computer-Use Telemetry Flywheel (`OpenAI Skydive`, `Claude Computer Use`, Google & Meta)**
  - **Depends On**: `P2.10`, `P3.12`
  - **Target Files**: `content/corpora/wave3-computer-use-telemetry.md`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Audit privacy/telemetry terms, live video/audio/cursor action capture architectures, why Wave 3 directly answers Wave 1 exhaustion & web slopification, enterprise GDPR/HIPAA/MDM privacy ceilings, `p^n` compounding reliability decay, and empirical timelines for crossing reliable desktop automation.

- [ ] **`P3.14`** `[DATA]` *(Optional `.env` Tier)* **Build Artificial Analysis API v2 & LLM-Assisted Staging Extractor**
  - **Depends On**: `P2.01`, `P2.04`
  - **Target Files**: `packages/pipeline/src/adapters/artificial-analysis.ts`, `packages/pipeline/src/extractors/llm-staging.ts`
  - **Objective & Gate**: Add strictly optional `.env`-gated adapters for Artificial Analysis v2 (pinning `intelligence_index_version`) and Zod-constrained Gemini/OpenRouter extraction of unstructured system cards into `staging/` (gracefully skipped with zero error when keys are unset).

---

## Phase 4 — Curated Dossiers, Ring 2 Infrastructure / SPOF / Forensic SPVs / Private Credit & Governance, and Ring 4 AI Security Pillar / Audits / Forecasts (32 Steps)

- [ ] **`P4.01`** `[DOSSIER]` **Author Tier-1 Anchor Model Dossiers — Wave A (2017–2023)**
  - **Depends On**: `P2.15`, `P3.09`
  - **Target Files**: `content/models/<org>/<model>.md` (Transformer 2017, BERT, GPT-2, GPT-3, Chinchilla, ChatGPT, LLaMA-1, GPT-4, Pythia, Mixtral)
  - **Objective & Gate**: Write concise, structured dossiers with verified architecture, compute, release-day vs. independent evals, and primary source digests/snapshots.

- [ ] **`P4.02`** `[DOSSIER]` **Author Tier-1 Anchor Model Dossiers — Wave B (2024–2026+)**
  - **Depends On**: `P2.15`, `P3.09`, `P3.13`
  - **Target Files**: `content/models/<org>/<model>.md` (OLMo, Gemini 1.5 Pro, GPT-4o, Claude 3.5 Sonnet, Llama 3.1 405B, o1, Qwen 2.5, DeepSeek-V3, DeepSeek-R1, o3, Claude 4, GPT-6.1/Skydive + latest frontier)
  - **Objective & Gate**: Complete Wave B dossiers capturing MoE/MLA efficiency, RLVR/test-time compute, and real-time computer-use architectures.

- [ ] **`P4.03`** `[DATA]` **Ingest Epoch AI Frontier Data Centers (`data_centers.csv`, Timelines & Cooling)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/epoch-datacenters.ts`, `data/macro/data-centers.jsonl`
  - **Objective & Gate**: Populate active, under-construction, permitted, announced, and delayed/cancelled AI campuses (MW/GW, H100-eq, cooling, CapEx); inspect gap between announced vs. operational GW.

- [ ] **`P4.04`** `[DATA]` **Ingest Epoch AI Chip Sales & Global Compute Supply**
  - **Depends On**: `P2.01`, `P4.03`
  - **Target Files**: `packages/pipeline/src/adapters/epoch-chipsales.ts`, `data/macro/chip-supply.jsonl`
  - **Objective & Gate**: Quantify quarterly global installed H100-equivalents, Blackwell/Rubin/TPU/AMD/Huawei shipments, estimated total electrical GW draw, and implied hardware CapEx.

- [ ] **`P4.05`** `[EVIDENCE]` **Company SPOF Audit — European Lithography & Optical Monopolies (`ASML`, `Carl Zeiss SMT`, `TRUMPF`)**
  - **Depends On**: `P4.04`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/observations/sources.jsonl`, `content/macro/spof-europe-euv-monopolies.md`
  - **Objective & Gate**: Forensic company-level audit of `ASML` (Veldhoven, NL — 100% EUV/High-NA EUV monopoly), `Carl Zeiss SMT` (Oberkochen, DE — 100% ultra-smooth EUV Bragg mirrors), `TRUMPF` (Ditzingen, DE — CO₂ tin-plasma drive lasers), and `Cymer`: capacity ceilings, single-site fire/sabotage concentration, sub-tier dependencies, and replacement lead times.

- [ ] **`P4.06`** `[EVIDENCE]` **Company SPOF Audit — East-Asian Foundry, Substrate, Chemical & HBM Monopolies (`TSMC`, `Ajinomoto`, `Shin-Etsu`/`SUMCO`/`JSR`/`TOK`/`Lasertec`, `SK Hynix`/`Samsung`/`Micron`)**
  - **Depends On**: `P4.04`, `P4.05`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/observations/sources.jsonl`, `content/macro/spof-east-asia-silicon-hbm.md`
  - **Objective & Gate**: Company-by-company audit of `TSMC` (~90%+ sub-5nm logic + CoWoS packaging & overseas AZ/JP/DE fab node lag), `Ajinomoto` (~95% ABF insulation film) + `Ibiden`/`Unimicron`, Japanese 300mm wafers (`Shin-Etsu`/`SUMCO`), EUV photoresists (`JSR`/`TOK`/`Fujifilm`), `Lasertec` (100% actinic EUV mask inspection), and `SK Hynix`/`Samsung`/`Micron` HBM3E/HBM4 yields.

- [ ] **`P4.07`** `[EVIDENCE]` **Company SPOF Audit — US Design/Interconnect, Quartz & Industrial Power Monopolies (`NVIDIA`, `Broadcom`, `EDA Triopoly`, `Optical`, `Spruce Pine`, `Gas Turbines`/`LPTs`/`Vertiv`)**
  - **Depends On**: `P4.03`, `P4.04`, `P4.06`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/observations/sources.jsonl`, `content/macro/spof-us-design-power-quartz.md`
  - **Objective & Gate**: Audit `NVIDIA` (CUDA/NVLink/InfiniBand), `Broadcom` (custom ASICs/switches), `Synopsys`/`Cadence`/`Siemens EDA`, `Coherent`/`Lumentum`/`InnoLight` (800G–1.6T optical transceivers), `Sibelco`/`The Quartz Corp` (Spruce Pine UHPQ crucibles), heavy-duty gas turbine triopoly (`GE Vernova`, `Siemens Energy`, `MHI`), `Hitachi Energy` LPT/GOES transformers, and `Vertiv`/`Schneider`/`Eaton`/`Delta` liquid cooling CDUs.

- [ ] **`P4.08`** `[EVIDENCE]` **Country-by-Country Geographic Placement, Industrial Parks & Maritime Corridor Audit**
  - **Depends On**: `P4.05`, `P4.06`, `P4.07`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `content/macro/supply-chain-country-geography.md`
  - **Objective & Gate**: Map every SPOF node across **Taiwan, Netherlands, Germany, Japan, South Korea, USA, China, and Chile/Peru** down to exact science parks, ports, and maritime chokepoints (Taiwan Strait, South China Sea, Malacca Strait, Suez/Red Sea), quantifying real reshoring timelines under US CHIPS Act, EU Chips Act, and Japan METI/Rapidus.

- [ ] **`P4.09`** `[EVIDENCE]` **Governments, Bilateral Tensions, Export Controls & Geopolitical Conflict Scenarios Audit**
  - **Depends On**: `P4.08`
  - **Target Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/macro/supply-chain-geopolitical-tensions.md`
  - **Objective & Gate**: Audit exact bilateral tensions and state levers — **US–China** (BIS chip/EDA export controls vs. Chinese gallium/germanium/graphite/rare-earth retaliation), **China–Taiwan** ("Silicon Shield" deterrence vs. naval quarantine/blockade/kinetic scenarios & remote EUV disablement), **US–Netherlands–Japan–Germany** allied licensing friction, and **Korean Peninsula** escalation exposure over HBM fabs.

- [ ] **`P4.10`** `[EVIDENCE]` **Seismic, Extreme-Weather & Climate-Change Disaster Audit Across All Chokepoint Nodes**
  - **Depends On**: `P4.08`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/macro/policy-social-events.jsonl`, `content/macro/supply-chain-disasters-and-climate.md`
  - **Objective & Gate**: Forensic hazard & engineering-defense audit: **Taiwan seismicity** (Philippine Sea–Eurasian plate, 1999 Jiji M7.6, 2024 Hualien M7.4, TSMC base-isolation dampers & rapid 24h recovery vs. direct shallow M7.5+ Hsinchu/Tainan tail risk), **Japan seismicity** (Nankai Trough megathrust, 2011 Tohoku / 2024 Noto), **US extreme weather** (Hurricane Helene halting Spruce Pine quartz in Sept 2024; Texas grid freezes/heatwaves), **climate drought & water stress** (Taiwan 2021 fab drought; US Southwest/Ireland/Spain/Gulf water & wet-bulb PUE), and Dutch coastal flood infrastructure.

- [ ] **`P4.11`** `[THEORY]` **End-to-End SPOF Dependency Graph & Cascading Global Compute Failure Modeling**
  - **Depends On**: `P4.05`, `P4.06`, `P4.07`, `P4.08`, `P4.09`, `P4.10`
  - **Target Files**: `content/macro/ai-supply-chain-spof-fragility.md`, `data/registries/blockers.yaml`
  - **Objective & Gate**: Analyze the validated `supply_chokepoints` DAG (`upstream_dependency_ids`), quantify single-node blast radii (`estimated_global_halt_months_if_failed`), model compound geopolitical/seismic/climate shock probabilities, and link supply-chain fragility directly into Regimes A–E.

- [ ] **`P4.12`** `[DATA]` **Ingest SEC EDGAR XBRL Audited Corporate Financials & `ASC 280` Customer Concentration (`data.sec.gov/api/xbrl`)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/sec-edgar.ts`, `data/macro/corporate-financials.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Pull quarterly/annual 10-K/10-Q XBRL facts (CapEx, total debt, lease/SPV footnotes, D&A, GPU useful life, FCF, revenue, and `ASC 280` >=10% major-customer concentration disclosures such as NVIDIA's ~4–5 mega-customers) for MSFT, GOOGL, META, AMZN, NVDA, ORCL, TSMC, and ASML.

- [ ] **`P4.13`** `[DATA]` **Ingest Equity Valuation Cycles, Shiller CAPE (1881–Present), FRED Credit Spreads & Quarterly Shareholder Earnings Reactions (`equity-valuations.jsonl`)**
  - **Depends On**: `P2.01`, `P4.12`
  - **Target Files**: `packages/pipeline/src/adapters/equity-cycles.ts`, `data/macro/equity-valuations.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Pull Robert Shiller's 1881–Present S&P 500 CAPE/real-earnings cycles, FRED real 10Y yields (`DFII10`) & HY credit spreads (`BAMLH0A0HYM2`), S&P 500 top-10 concentration, AI bellwether multiples (`NVDA`, `MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`, `ASML`, `AVGO`), and quarterly 10-Q/8-K shareholder CapEx-guidance direction vs. post-earnings stock reaction ("Investor Patience Thermometer").

- [ ] **`P4.14`** `[EVIDENCE]` **Forensic Accounting Audit: Off-Balance-Sheet SPVs (`Beignet Investor LLC`), Circular Money-Cycling & Customer-Concentration Risk (`ASC 810`/`842`/`606`/`280`)**
  - **Depends On**: `P4.12`, `P4.13`
  - **Target Files**: `data/macro/structured-financing-deals.jsonl`, `data/observations/sources.jsonl`, `content/macro/forensic-spvs-circular-financing-concentration.md`
  - **Objective & Gate**: Audit GAAP-compliant balance-sheet & revenue-cycling structures from primary SEC footnotes, S&P/Moody's rating memos, and BIS reports: (1) off-balance-sheet SPVs/VIEs & Residual Value Guarantees (e.g., Meta–Blue Owl Richland Parish LA *Project Beignet* / `Beignet Investor LLC` 20/80 JV, USD 27.3B debt, 4-yr renewable operating leases), (2) circular equity-for-compute & vendor-backstop loops (`NVIDIA` ↔ `CoreWeave`/`OpenAI`, `MSFT` ↔ `OpenAI`, `AMZN`/`GOOGL` ↔ `Anthropic`), (3) server/GPU depreciation life extensions, and (4) **extreme buyer concentration & reverse-reflexivity risk** (`NVIDIA` deriving ~45–60%+ revenue from ~4–5 hyperscalers who are simultaneously building in-house ASICs and constitute ~35% of the S&P 500).

- [ ] **`P4.15`** `[DATA]` **Live GPU Spot-Rental & Secondary Salvage-Value Decay (Empirical Depreciation Proof)**
  - **Depends On**: `P2.01`, `P4.04`, `P4.12`
  - **Target Files**: `packages/pipeline/src/adapters/gpu-spot-prices.ts`, `data/observations/pricing-perf.jsonl`, `content/macro/gpu-spot-depreciation-empirical.md`
  - **Objective & Gate**: Ingest open cloud/neocloud spot-rental pricing (`Vast.ai`, `RunPod`, `Lambda`, `CoreWeave`, `SF Compute` & secondary hardware auctions) across `A100`, `H100`, `H200`, and `B200`/`GB200` generations to empirically measure actual GPU cash-yield & salvage-value decay vs. hyperscalers' 5–6 year accounting depreciation schedules.

- [ ] **`P4.16`** `[EVIDENCE]` **Private Credit, Shadow Banking & Pension/Insurer Contagion Audit (`2001 Equity Crash vs. 2008 Credit Crisis` Test)**
  - **Depends On**: `P4.13`, `P4.14`, `P4.15`
  - **Target Files**: `data/macro/structured-financing-deals.jsonl`, `data/observations/sources.jsonl`, `content/macro/private-credit-shadow-banking-contagion.md`
  - **Objective & Gate**: Trace ultimate credit-risk holders behind AI data-center SPVs and GPU-collateralized neocloud debt across private-credit managers (`Blue Owl`, `Apollo`, `Blackstone`, `BlackRock`, `PIMCO`, `Magnetar`), life insurers, and pension funds — auditing covenants, ratings, and leverage chains to test whether an AI CapEx reset stays a contained equity crash (`2001` dot-com) or transmits into shadow-banking credit contagion (`2008` ABS/CDO).

- [ ] **`P4.17`** `[EVIDENCE]` **Reverse-Acquihires, Antitrust Loopholes, SBC Dilution & Insider Secondary Cash-Outs (Governance Forensics)**
  - **Depends On**: `P4.12`, `P4.13`, `P4.14`
  - **Target Files**: `data/macro/policy-social-events.jsonl`, `data/macro/structured-financing-deals.jsonl`, `content/macro/governance-acquihires-sbc-insiders.md`
  - **Objective & Gate**: Audit non-M&A antitrust workarounds (IP-license + founder-hire deals: `Microsoft/Inflection`, `Amazon/Adept`, `Google/Character.AI`, `Meta/Scale`), stock-based compensation (SBC) dilution vs. buyback cash burn in SEC 10-K filings, and private-lab secondary tender offers / executive Form 4 sales to measure insider liquidity extraction vs. long-term conviction.

- [ ] **`P4.18`** `[DATA]` **Ingest LBNL *Queued Up* Grid Queues & U.S. EIA / IEA Electricity Data**
  - **Depends On**: `P2.01`, `P4.03`
  - **Target Files**: `packages/pipeline/src/adapters/energy-grid.ts`, `data/macro/macro-labor-series.jsonl`
  - **Objective & Gate**: Measure empirical 3–7 year utility transmission interconnection wait times, regional industrial electricity prices in data-center hubs, and national data-center electricity share.

- [ ] **`P4.19`** `[EVIDENCE]` **Compile Land-Use Laws, Zoning Moratoriums, Local Backlash, PPAs & Sovereign Campus Deals**
  - **Depends On**: `P4.03`, `P4.18`
  - **Target Files**: `data/macro/policy-social-events.jsonl`, `data/observations/sources.jsonl`, `content/macro/grid-land-zoning-reality.md`
  - **Objective & Gate**: Document verified municipal moratoriums, water/land disputes, residential electricity-bill politics, nuclear/gas PPAs, and sovereign AI buildout agreements (US, EU, UAE, Saudi, China, UK).

- [ ] **`P4.20`** `[DATA]` **Ingest FRED & U.S. BLS Macro-Labor & Investment Series**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/fred-bls.ts`, `data/macro/macro-labor-series.jsonl`, `data/geopolitics/sociology-indicators.jsonl`
  - **Objective & Gate**: Pull ICT/AI CapEx % of nominal GDP, labor share of GDP, white-collar sector employment/wages, and entry-level hiring shares (Apprenticeship Cliff proxy).

- [ ] **`P4.21`** `[THEORY]` **Validate GPU Depreciation Trap, Re-Consolidated Off-Balance-Sheet Leverage, Private-Credit Contagion & Customer-Concentration Stress**
  - **Depends On**: `P4.04`, `P4.12`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.17`, `P4.20`
  - **Target Files**: `content/macro/gpu-depreciation-and-ai-debt.md`
  - **Objective & Gate**: Compute **Re-Consolidated Adjusted Leverage** (adding off-balance-sheet SPVs/RVGs back onto sponsors), **Organic vs. Vendor-Cycled AI Revenue**, empirical spot-price vs. accounting 3–6 yr GPU depreciation breakeven, private-credit contagion exposure, NVIDIA top-5 customer pullback / custom-ASIC stress scenarios, and whether quarterly shareholder CapEx reactions show rising or exhausting investor patience.

- [ ] **`P4.22`** `[THEORY]` **Validate Historical Tech-Bubble & Equity-Cycle Cliometrics (1840–2025 vs. 2026–2027+ AI Cycle)**
  - **Depends On**: `P4.13`, `P4.14`, `P4.16`, `P4.20`, `P4.21`
  - **Target Files**: `data/registries/historical-bubbles.yaml`, `content/macro/historical-tech-bubbles-cliometrics.md`
  - **Objective & Gate**: Benchmark current AI CapEx % GDP, Shiller CAPE, S&P 500 concentration, SPV/private-credit/vendor-financing share (vs. Lucent/Nortel 1999–2000 & 2008 shadow credit), real yields/HY spreads, asset useful life, and investor patience quarters empirically against 1840s UK Railways, 1890s Electrification, 1920s Radio, 1995–2002 Telecom Dark Fiber, 2000 Genomics, 2008 Cleantech, and 2015–2025 AVs—analyzing implications for 2027–2030 market cycles.

- [ ] **`P4.23`** `[THEORY]` **Analyze Macroeconomic Labor-Displacement & Aggregate-Demand Paradox**
  - **Depends On**: `P4.20`, `P4.21`
  - **Target Files**: `content/macro/automation-demand-paradox.md`
  - **Objective & Gate**: Formally contrast the three macroeconomic equilibria — (1) Acemoglu–Restrepo Task Reinstatement, (2) Jevons Elastic Demand Expansion, and (3) Aggregate-Demand Collapse & Fiscal Crisis — and identify early leading indicators separating them.

- [ ] **`P4.24`** `[EVIDENCE]` **Compile Ecological Ground-Truth Registry (`real-world-rcts.jsonl`)**
  - **Depends On**: `P2.11`
  - **Target Files**: `data/observations/real-world-rcts.jsonl`, `data/observations/sources.jsonl`, `content/audits/ecological-validity-rcts.md`
  - **Objective & Gate**: Consolidate peer-reviewed developer, clinical, legal, and enterprise productivity RCTs plus verified novel frontier scientific discoveries (explicitly separating literature reproduction from genuine frontier invention).

- [ ] **`P4.25`** `[AUDIT]` **Build Lab-Claim & Anti-Hype Audit Ledger (`claim-audits.jsonl`)**
  - **Depends On**: `P2.03`, `P2.08`, `P2.09`, `P2.11`, `P2.12`, `P2.13`, `P4.24`
  - **Target Files**: `data/audits/claim-audits.jsonl`, `content/audits/frontier-lab-claim-audits.md`
  - **Objective & Gate**: Objectively audit dated quantitative claims from Anthropic, OpenAI, Google DeepMind, Meta, and xAI across `Δ_hype`, Selective Reporting ("File-Drawer") Bias, scaffold/hidden test-time compute inflation, contamination drops, and retrospective timeline accuracy (zero ad hominem; primary citations mandatory).

- [ ] **`P4.26`** `[THEORY]` **AI Security Pillar (1/6): Autonomous Cybersecurity Offense vs. Defense Asymmetry & Critical-Infrastructure Shock**
  - **Depends On**: `P2.13`, `P3.11`, `P4.24`
  - **Target Files**: `data/audits/security-audits.jsonl`, `data/observations/real-world-rcts.jsonl`, `data/macro/policy-social-events.jsonl`, `content/audits/cybersecurity-offense-defense-asymmetry.md`
  - **Objective & Gate**: Audit empirical zero-day discovery, automated exploit chaining (`Cybench`, `CyberSecEval`, DARPA AIxCC), vs. automated patch verification and enterprise patching latency across legacy infrastructure — testing whether autonomous cyber offense breaks cyber-insurability (`blk/liability-insurability-trust`, `blk/adversarial-agentic-security`) or triggers emergency regulatory freezes ahead of general autonomy.

- [ ] **`P4.27`** `[EVIDENCE]` **AI Security Pillar (2/6): Agentic & Model Attack Surface — Indirect Prompt Injection, Data Poisoning & Wave 3 Hijacking**
  - **Depends On**: `P2.10`, `P3.12`, `P3.13`, `P4.26`
  - **Target Files**: `data/audits/security-audits.jsonl`, `data/observations/sources.jsonl`, `content/audits/agentic-prompt-injection-and-poisoning.md`
  - **Objective & Gate**: Strictly defensive audit of indirect prompt injection ("Confused Deputy / Lethal Trifecta" when Wave 3 desktop agents like `OpenAI Skydive`, `Claude Computer Use`, or MCP tools access private data + untrusted external inputs + privileged OS actions), OWASP Agentic Top 10 & MITRE ATLAS failure rates, pre-training/RAG data poisoning & sleeper backdoors (Anthropic / UK AISI constant-poison-count results), and open-weight supply-chain tampering (`blk/adversarial-agentic-security`).

- [ ] **`P4.28`** `[EVIDENCE]` **AI Security Pillar (3/6): Model Weight Security, Distillation Theft & Open-Weight Proliferation Audit (`RAND SL1–SL5`)**
  - **Depends On**: `P2.15`, `P4.26`
  - **Target Files**: `data/audits/security-audits.jsonl`, `data/observations/sources.jsonl`, `content/audits/weight-security-distillation-proliferation.md`
  - **Objective & Gate**: Audit frontier lab operational security vs. nation-state APT weight exfiltration (`RAND Security Levels SL1–SL5`, insider/cluster threats), black-box API model extraction / reasoning-trace distillation eroding private R&D moats, and irreversible open-weight proliferation once frontier capabilities cross Lag 1 (open weights) & Lag 2 (consumer GPUs) where fine-tuning or representation engineering ("abliteration") strips API refusal guards in minutes.

- [ ] **`P4.29`** `[EVIDENCE]` **AI Security Pillar (4/6): CBRN / Bio-Chem Dual-Use Uplift vs. Wet-Lab Reality & Regulatory-Capture Audit**
  - **Depends On**: `P2.13`, `P3.11`, `P4.25`
  - **Target Files**: `data/audits/security-audits.jsonl`, `data/macro/policy-social-events.jsonl`, `content/audits/cbrn-uplift-vs-wetlab-reality.md`
  - **Objective & Gate**: Strictly defensive aggregate-metrics audit of UK AISI, US CAISI, RAND, and frontier lab ASL-3 / Frontier Safety Framework bio/chem uplift evals (`WMDP`, `LAB-Bench`, `ChemBench`) vs. baseline internet search, global DNA synthesis screening compliance (`IBBIS`), and the tacit wet-lab physical bottleneck (`blk/physical-wetlab-latency`) — separating verifiable biological/chemical risk from regulatory-capture narratives aimed at restricting open-weight competition (zero actionable protocols).

- [ ] **`P4.30`** `[EVIDENCE]` **AI Security Pillar (5/6): Empirical Alignment, RLVR Reward Hacking, Sandbagging & AI Control Integrity Audit**
  - **Depends On**: `P2.11`, `P2.13`, `P4.25`
  - **Target Files**: `data/audits/security-audits.jsonl`, `data/observations/sources.jsonl`, `content/audits/alignment-reward-hacking-ai-control.md`
  - **Objective & Gate**: Audit reproducible empirical evaluations — RLVR specification gaming & unit-test tampering in coding agents, evaluation sandbagging, alignment faking & scheming evals (`METR`, `Apollo Research`, `Anthropic`), and `Redwood Research` AI Control protocols (trusted monitoring, untrusted execution sandboxes) — separating empirically observed failure modes in deployed models from unfalsifiable sci-fi extrapolation.

- [ ] **`P4.31`** `[EVIDENCE]` **AI Security Pillar (6/6): Identity Collapse, Deepfake Fraud & Autonomous Military / Escalation Security Audit**
  - **Depends On**: `P3.06`, `P3.12`, `P4.26`
  - **Target Files**: `data/audits/security-audits.jsonl`, `data/geopolitics/sociology-indicators.jsonl`, `data/macro/policy-social-events.jsonl`, `content/audits/identity-fraud-and-autonomous-military-security.md`
  - **Objective & Gate**: Quantify real-time voice/video deepfake fraud, synthetic KYC/biometric bypass, automated spear-phishing scale, C2PA / Proof-of-Humanity verification taxes, and empirical diffusion of autonomous military drones, ISR, and compressed C2 human decision windows — connecting societal trust collapse and military escalation stability directly into Ring 3's Sovereign Defense Floor (`P5.03`).

- [ ] **`P4.32`** `[FORECAST]` **Register Pre-Registered Multi-Decade Forecast Set v1 (2027–2040+, Incl. 2027–2030 Equity, Credit, Security & Earnings Cycles)**
  - **Depends On**: `P2.15`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P4.11`, `P4.13`, `P4.14`, `P4.16`, `P4.21`, `P4.22`, `P4.23`, `P4.25`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`
  - **Target Files**: `data/audits/forecasts.jsonl`, `content/audits/preregistered-forecasts-v1.md`
  - **Objective & Gate**: Lock Git-SHA-anchored Brier-scored probabilistic forecasts across all 5 Macro-Regimes (A–E), computer-use reliability & indirect prompt-injection resilience, AI R&D/RSI proxies, supply-chain disruption & cyber/agentic insurability risk, **2027–2030 hyperscaler CapEx-revision/SPV-private-credit stress/equity-cycle drawdown vs. GPU-depreciation-breakeven outcomes**, and macroeconomic TFP alongside Metaculus and frontier-lab baselines (strictly academic research, non-investment-advice).

---

## Phase 5 — Ring 3 Long-Durée History / Geopolitics / China Stack and Reproducible Python / Quarto 5-Paper Monograph Suite (16 Steps)

- [ ] **`P5.01`** `[DATA]` **Ingest Jordà–Schularick–Taylor Macrohistory, Maddison Project & IMF Global Debt**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/jst-maddison-imf.ts`, `data/history/sovereign-macro.jsonl`
  - **Objective & Gate**: Populate 1870–Present sovereign debt/GDP, interest-service ratios, real long rates, and financial crisis indicators across major economies to contrast 1999 vs. 2026+ fiscal headroom.

- [ ] **`P5.02`** `[DATA]` **Ingest UN World Population Prospects & OECD Revenue Statistics**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/un-oecd.ts`, `data/history/demographics-fiscal.jsonl`
  - **Objective & Gate**: Ingest working-age population shrinkage (China, EU, Japan, Korea, US vs. Global South) alongside OECD 60–75% labor/payroll tax revenue shares.

- [ ] **`P5.03`** `[DATA]` **Ingest SIPRI Military Expenditure & Sovereign AI Defense Budgets**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/sipri-defense.ts`, `data/geopolitics/defense-budgets.jsonl`
  - **Objective & Gate**: Pull 1949–Present defense budgets and sovereign compute/DARPA allocations to compute the **Sovereign Defense Floor Ratio** vs. private frontier CapEx.

- [ ] **`P5.04`** `[EVIDENCE]` **China's Parallel Sovereign AI, Domestic Silicon (`Huawei Ascend`/`SMIC`/`CXMT`) & Open-Weight Margin Weapon**
  - **Depends On**: `P2.15`, `P4.09`, `P5.03`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/geopolitics/defense-budgets.jsonl`, `content/macro/china-sovereign-silicon-open-weight-weapon.md`
  - **Objective & Gate**: Audit China's domestic semiconductor self-sufficiency (`SMIC` DUV multi-patterning & domestic EUV R&D, `Huawei Ascend 910C/920` + `CloudMatrix`, `CXMT` HBM, `SMEE`) alongside frontier open-weight ecosystems (`DeepSeek`, `Qwen`, `Kimi`, `GLM`) to test: (1) whether US export controls retard or accelerate an independent non-Western stack, and (2) whether permissive high-efficiency open weights systematically compress Western closed-API margins needed to service trillion-dollar US hyperscaler CapEx.

- [ ] **`P5.05`** `[DATA]` **Ingest Penn World Table TFP, FDA Novel Approvals, USPTO Patents & USGS Critical Minerals**
  - **Depends On**: `P2.01`, `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/metascience-minerals.ts`, `data/history/metascience-tfp.jsonl`, `data/geopolitics/supply-chokepoints.yaml`
  - **Objective & Gate**: Build longitudinal metascience R&D productivity ground truth (TFP, FDA NMEs, CD-index disruptiveness, academic frontier share) and refresh critical-mineral concentration metrics.

- [ ] **`P5.06`** `[THEORY]` **Validate Long-Durée Cycles, Sovereign Defense Floor, China Parallel Stack, Military/Escalation Security, Apprenticeship Cliff & Metascience TFP**
  - **Depends On**: `P4.11`, `P4.31`, `P5.01`, `P5.02`, `P5.03`, `P5.04`, `P5.05`
  - **Target Files**: `content/macro/long-duree-geopolitics-and-metascience.md`
  - **Objective & Gate**: Synthesize Ring 3 empirical evidence: Kondratiev/Perez installation vs. deployment, sovereign debt × demographic × labor-tax collision, Sovereign Defense Floor & autonomous military C2 escalation vs. Taiwan/EUV/Zeiss/Ajinomoto SPOF kinetic shock, China's parallel stack & open-weight margin compression, Apprenticeship Cliff, and declining human R&D yield.

- [ ] **`P5.07`** `[INFRA]` **Bootstrap Isolated Python (`uv` + DuckDB/Polars + PyMC/ArviZ + Quarto) Analysis Layer**
  - **Depends On**: `P1.01`, `P2.15`, `P3.11`, `P4.32`, `P5.06`
  - **Target Files**: `analysis/pyproject.toml`, `analysis/common.py`, `analysis/README.md`
  - **Objective & Gate**: Install `uv` + reproducible Python lockfile reading strictly from `dist/parquet/*.parquet` and `dist/ai-research.sqlite`, with smoke tests verifying zero mutation of `data/`.

- [ ] **`P5.08`** `[STATS]` **Implement Bayesian IRT Latent Capability & Structural-Break Changepoint Models**
  - **Depends On**: `P5.07`
  - **Target Files**: `analysis/irt_capability.py`, `analysis/figures/fig1_*`
  - **Objective & Gate**: Run seeded PyMC/ArviZ 2PL IRT (extending Epoch ECI with 95% CrI, R-hat < 1.01) and piecewise structural-break/Chow tests testing whether RLVR/Epoch 4 bent the latent progress slope.

- [ ] **`P5.09`** `[STATS]` **Implement 4-Factor Growth Accounting, Biological Baseline & Compute-Normalized Pareto Models**
  - **Depends On**: `P5.07`, `P5.08`
  - **Target Files**: `analysis/growth_accounting.py`, `analysis/figures/fig2_*`
  - **Objective & Gate**: Decompose latent capability growth across Compute × Algorithms × Data × Test-Time Compute, compute ARC-AGI/SWE compute-normalized frontiers, 3-stage proliferation lags, and biological ~20W/sample-efficiency ratios.

- [ ] **`P5.10`** `[STATS]` **Implement Per-Field Token × Formalization × RLVR Mixed-Effects Variance Decomposition**
  - **Depends On**: `P5.07`, `P3.11`
  - **Target Files**: `analysis/domain_variance.py`, `analysis/figures/fig3_*`
  - **Objective & Gate**: Fit hierarchical mixed-effects regressions with `tokens_low`/`mid`/`high` sensitivity sweeps testing partial variance explained by token stock vs. formalization vs. RLVR verifiability vs. contamination.

- [ ] **`P5.11`** `[STATS]` **Implement CapEx/GDP Cliometrics, Shiller CAPE/Equity Cycles, SPV & Private-Credit Reconsolidation, Empirical GPU Depreciation & Automation-Demand Simulations**
  - **Depends On**: `P5.07`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.21`, `P4.22`, `P4.23`, `P5.06`
  - **Target Files**: `analysis/bubble_cliometrics.py`, `analysis/figures/fig4_*`
  - **Objective & Gate**: Generate quantitative comparative figures overlaying AI CapEx % GDP, re-consolidated SPV & private-credit contagion leverage, empirical GPU spot-price salvage decay, customer-concentration stress (NVIDIA top-5), Shiller CAPE & S&P 500 concentration cycles, quarterly CapEx-reaction sentiment, depreciation breakeven curves, JST sovereign debt headroom, and 3-equilibrium labor-demand sensitivity bounds.

- [ ] **`P5.12`** `[STATS]` **Implement Selective Reporting Bias, `Δ_hype`, RCT Gap, Security-Audit Metrics & Brier/Log-Loss Calibration Suite**
  - **Depends On**: `P5.07`, `P4.24`, `P4.25`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`, `P4.32`
  - **Target Files**: `analysis/bias_and_brier.py`, `analysis/figures/fig5_*`
  - **Objective & Gate**: Compute File-Drawer Reporting Bias indices, funnel-plot asymmetry tests for `self_reported` vs. `independent` evals, RCT reality gaps, quantitative AI security-domain vulnerability/mitigation scorecards, and proper Brier/log-loss scoring pipelines.

- [ ] **`P5.13`** `[PAPER]` **Draft & Compile Paper I (*Capability Epochs, 4-Factor Growth & Compute-Normalized Progress*)**
  - **Depends On**: `P5.08`, `P5.09`
  - **Target Files**: `manuscript/paper-1-epochs-scaling/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript with PRISMA-AI flow, reproducible vector PDF/SVG figures, LaTeX tables, and explicit Limitations & Threats to Validity.

- [ ] **`P5.14`** `[PAPER]` **Draft & Compile Paper II (*Global Training Data Universe, Scientific Field Token Budgets, Copyright Moats & Wave 3 Telemetry*)**
  - **Depends On**: `P5.10`, `P3.10`, `P3.12`, `P3.13`
  - **Target Files**: `manuscript/paper-2-training-data-fields/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript covering OpenAlex/CORE 16,260/Scolary/SWH/Common Crawl/Open Corpora/E1–E5 ledger, copyright litigation & licensing moats, Top-5 fields, AI-Slopification, and Wave 3 computer-use telemetry.

- [ ] **`P5.15`** `[PAPER]` **Draft & Compile Paper III (*Physical Infrastructure, Forensic SPVs/Private Credit, Empirical GPU Depreciation, Tech-Bubble Cliometrics & Automation-Demand Paradox*)**
  - **Depends On**: `P5.11`, `P4.17`
  - **Target Files**: `manuscript/paper-3-infra-debt-bubbles/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript synthesizing data-center GW/grid queues, 16-node hardware SPOF DAG, SEC XBRL debt/SPVs/private-credit contagion, reverse-acquihire/SBC governance forensics, empirical GPU spot-price depreciation, 1840–2025 bubble cliometrics, and macroeconomic demand equilibria.

- [ ] **`P5.16`** `[PAPER]` **Draft & Compile Paper IV (*Long-Durée Cycles, Geopolitics, China Parallel Stack & Metascience*) & Paper V (*Validity, AI Security Pillar, Bottlenecks & 2025–2040+ Trajectories*)**
  - **Depends On**: `P5.04`, `P5.06`, `P5.11`, `P5.12`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`
  - **Target Files**: `manuscript/paper-4-history-geopolitics-tfp/`, `manuscript/paper-5-validity-trajectories/`
  - **Objective & Gate**: Complete final two manuscripts unifying Ring 3 secular cycles, autonomous military/escalation dynamics & China parallel silicon/open-weight margin dynamics with Ring 4 claim audits, the 6-part AI Security Pillar (cyber, agentic injection/poisoning, weight security/proliferation, CBRN uplift vs. wet-lab reality, empirical alignment/AI control, identity fraud), 13 bottlenecks, 5 competing regimes (A–E), bidirectional falsification tables, and pre-registered forecasts.

---

## Phase 6 — 7-Lens Interactive Observatory, Revalidation, and Public Release Gate (11 Steps)

- [ ] **`P6.01`** `[UI]` **Scaffold Astro Starlight + React 19 Interactive Observatory (`apps/playground/`)**
  - **Depends On**: `P1.01`, `P2.15`
  - **Target Files**: `apps/playground/`
  - **Objective & Gate**: Static-deployable Astro Starlight + React 19 + Tailwind shell reading pre-compiled `dist/views/*.json` and `content/` collections with zero backend runtime dependency.

- [ ] **`P6.02`** `[UI]` **Build Lens 1 — Progress, Epochs & 4-Factor Growth Explorer**
  - **Depends On**: `P6.01`, `P5.08`, `P5.09`
  - **Target Files**: `apps/playground/src/features/progress/`
  - **Objective & Gate**: Interactive Bayesian IRT capability curves (95% CrI), epoch structural-break markers, METR 50%/80% time horizons, saturation waves, and biological baseline comparison.

- [ ] **`P6.03`** `[UI]` **Build Lens 2 — Model Lineage Tree & Side-by-Side Diff**
  - **Depends On**: `P6.01`, `P4.01`, `P4.02`
  - **Target Files**: `apps/playground/src/features/lineage/`
  - **Objective & Gate**: Interactive 2017–2026+ genealogy tree + URL-synced side-by-side comparison of architecture, active/total params, effective context, openness, and harness-matched evals.

- [ ] **`P6.04`** `[UI]` **Build Lens 3 — Economics, Compute-Normalized Pareto & 3-Stage Proliferation Lag**
  - **Depends On**: `P6.01`, `P2.06`, `P2.09`
  - **Target Files**: `apps/playground/src/features/economics/`
  - **Objective & Gate**: Score vs. `$/task` & FLOPs/task frontiers, Cost-for-Constant-Capability deflation, blended `$/M` vs. throughput/TTFT, and Closed → Open → Consumer-Hardware proliferation lag.

- [ ] **`P6.05`** `[UI]` **Build Lens 4 — Primary Source & Unified Timeline Reader**
  - **Depends On**: `P6.01`, `P2.14`
  - **Target Files**: `apps/playground/src/features/timeline/`
  - **Objective & Gate**: Searchable, filterable timeline uniting papers, open model cards, proprietary blog digests, court dockets, SEC filings, and milestones linked to models, fields, and blockers.

- [ ] **`P6.06`** `[UI]` **Build Lens 5 — Training Data Universe, Copyright Moats, CORE/Scolary Explorer & Scientific Field Atlas**
  - **Depends On**: `P6.01`, `P3.10`, `P3.11`, `P3.12`, `P3.13`
  - **Target Files**: `apps/playground/src/features/corpora/`
  - **Objective & Gate**: Wave 1–3 visualizer, searchable CORE 16,260 & Scolary sub-provider tables, open-corpus treemaps, E1–E5 usage evidence & copyright litigation moat tracker, AI-Slopification/bot-traffic trends, and Field Token × Formalization × RLVR quadrant plots.

- [ ] **`P6.07`** `[UI]` **Build Lens 6 — Infrastructure, SPOF Supply Chain, Forensic SPVs/Private Credit/Equity Cycles, China Parallel Stack & Long-Durée Geopolitics**
  - **Depends On**: `P6.01`, `P4.11`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.17`, `P4.22`, `P4.23`, `P5.04`, `P5.06`
  - **Target Files**: `apps/playground/src/features/macro/`
  - **Objective & Gate**: Interactive sub-tabs: (a) Data Centers, Grid Queues & 16-Node Hardware SPOF DAG, (b) Re-Consolidated SPV/Private-Credit Ledger, Circular Financing Graph, Empirical GPU Spot-Price Salvage Decay, Reverse-Acquihire/SBC Forensics, NVIDIA Customer Concentration, Quarterly Shareholder CapEx-Reaction, Shiller CAPE & 1840–2025 Bubble Overlay, (c) Long-Durée Debt/Demographics/Defense Floor, China Parallel Silicon/Open-Weight Margin Stack & Metascience TFP.

- [ ] **`P6.08`** `[UI]` **Build Lens 7 — 13 Structural Bottlenecks, 6-Domain AI Security Matrix, 5-Regime Trajectories (2025–2040+) & Lab Claim Reality-Check**
  - **Depends On**: `P6.01`, `P4.25`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`, `P4.32`, `P5.12`
  - **Target Files**: `apps/playground/src/features/trajectories/`
  - **Objective & Gate**: Interactive 13-blocker tracker, 6-domain AI Security & Threat Audit matrix (`security-audits.jsonl`), 5-Regime (A–E) bidirectional falsification scorecard, `Δ_hype` & Selective Reporting Bias dashboard, and Brier-scored Forecast Calibration leaderboard (including 2027–2030 equity/credit/security/CapEx-cycle forecasts).

- [ ] **`P6.09`** `[CLI]` **Expand Analytical CLI Commands (`diff`, `corpus-stats`, `macro-audit`, `audit-claims`, `score-forecasts`)**
  - **Depends On**: `P2.15`, `P3.11`, `P4.21`, `P4.25`, `P4.32`
  - **Target Files**: `packages/cli/src/commands/*.ts`, `packages/cli/src/index.ts`
  - **Objective & Gate**: Deliver all terminal research inspection commands specified in `SPEC.md` §15.2 with deterministic unit tests.

- [ ] **`P6.10`** `[AUDIT]` **End-to-End Red-Team Peer Review, Full Revalidation & Clean-Room Reproducibility Audit**
  - **Depends On**: `P5.13`, `P5.14`, `P5.15`, `P5.16`, `P6.08`, `P6.09`
  - **Target Files**: All `data/`, `content/`, `analysis/`, `manuscript/`, `apps/playground/`
  - **Objective & Gate**: Fresh clean-room clone passes `bun run ci`, Python `analysis/` reproduces every figure identically, strict copyright/metadata-only/anti-contamination audit passes with 0 violations, and all `ATTRIBUTION.md` entries are verified.

- [ ] **`P6.11`** `[RELEASE]` **Pre-Public Release Gate: History Squash, Private → Public Flip, Static Deploy & Zenodo `v1.0.0` DOI**
  - **Depends On**: `P6.10`
  - **Target Files**: Git repository & release tag `v1.0.0`
  - **Objective & Gate**: Squash private development history into a single clean release commit, scan full tree for zero secrets or raw third-party blobs, switch `nikdelvin/ai-research` from `PRIVATE` to `PUBLIC`, deploy static observatory (Cloudflare Pages / GitHub Pages), and mint persistent Zenodo `v1.0.0` DOI.
