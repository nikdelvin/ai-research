# `AGENTS.md` — Clean-Session Operating Constitution for `ai-research`

> **Purpose**: Make `/Users/nikdelvin/Projects/ai-research` 100% self-contained for any fresh agent context window. Read this file FIRST before planning or executing any roadmap step.

---

## 1. Project Identity and Architecture

`ai-research` is an open, FAIR-compliant, reproducible scientific meta-analysis repository, epistemic audit ledger, and 7-lens interactive observatory studying AI from **2017 Transformers through 2026+ empirical reality and 2025–2040+ trajectories**.

- **Concentric 5-Paper Monograph Program**:
  - **Ring 1A (`Paper I`)**: Capability Epochs (2017–Present), 4-Factor Growth Accounting (Compute × Algorithms × Data × Test-Time Compute), Bayesian IRT, Biological Efficiency Baseline (~20W / 100M–1B tokens), Compute-Normalized Pareto, 3-Stage Proliferation Lag.
  - **Ring 1B (`Paper II`)**: Global Training Data Universe (OpenAlex, CORE 16,260, Scolary, SWH, Common Crawl, Open Corpora, WorldCat/Shadow-Library metadata ceilings), E1–E5 Usage Ledger, Copyright Litigation & Licensing-Moat Endgame, 28 Scientific Field Token Budgets × Formalization × RLVR Verifiability, AI-Slopification & Bot-Majority Internet, Wave 3 Computer-Use Telemetry (`OpenAI Skydive`, `Claude Computer Use`).
  - **Ring 2 (`Paper III`)**: Physical Data Centers & Grid Queues (`Epoch`, `LBNL`), 16-Node Hardware SPOF DAG (`ASML`/`Zeiss`/`TSMC`/`Ajinomoto`/`Spruce Pine`), Corporate/Neocloud CapEx & Debt (`SEC EDGAR XBRL`), Off-Balance-Sheet SPVs (`Project Beignet` / `ASC 810`/`842`), Private-Credit & Shadow-Banking Contagion (`2001` vs. `2008` Test), Circular Financing (`ASC 606`), `ASC 280` Customer Concentration (`NVIDIA` top-5), Reverse-Acquihire/SBC/Insider Governance Forensics, Quarterly Shareholder Earnings Reactions & Equity Valuation Cycles (`Shiller CAPE`, `FRED`), Empirical GPU Spot-Rental Salvage-Value Decay & 3–6 yr Depreciation Trap, 1840–2025 Tech-Bubble Cliometrics, Macroeconomic Labor-Displacement & Aggregate-Demand Paradox.
  - **Ring 3 (`Paper IV`)**: Long-Durée Cycles (`Kondratiev`/`Perez`, `JST Macrohistory`, `Maddison`), Sovereign Debt & Demographics/OECD Labor-Tax Shock, Sovereign Defense Floor (`SIPRI`) vs. Supply-Chain Chokepoints, China's Parallel Domestic Silicon (`Huawei Ascend`/`SMIC`/`CXMT`) & Open-Weight Margin Weapon (`DeepSeek`/`Qwen`), Apprenticeship Cliff, Metascience TFP (`Penn World Table`).
  - **Ring 4 (`Paper V`)**: Measurement Validity (Selective Reporting / File-Drawer Bias, `Δ_hype`, Real-World RCTs), **6-Domain Defensive AI Security Pillar** (Cyber Offense-Defense Asymmetry, Agentic Prompt Injection & Data Poisoning, Weight Security/Distillation/Proliferation `RAND SL1–SL5`, CBRN Uplift vs. Wet-Lab Reality, Empirical Alignment/RLVR Reward Hacking/AI Control, Identity Fraud & Autonomous Military Escalation), 13 Structural Bottlenecks, 5 Competing Multi-Decade Regimes (`A`–`E`) with Bidirectional Falsification Criteria, and Pre-Registered Brier-Scored Forecasts (`2027`–`2040+`).
- **Repository Visibility & Release Gate**: `nikdelvin/ai-research` is **PRIVATE** during Phases 0–6; at `P6.11`, all history is squashed into 1 clean release commit before flipping public and minting a Zenodo `v1.0.0` DOI. Enforce public-ready copyright/anti-contamination standards from Day 1 regardless.

---

## 2. Mandatory Clean-Session Boot Sequence

When starting ANY atomic step (e.g., `P2.02`, `P3.02`, `P3.10`, `P4.05`, `P4.12`, `P4.14`, `P4.16`, `P4.26`–`P4.31`, `P5.04`) in a clean session:

1. Read **[AGENTS.md](./AGENTS.md)** (this file).
2. Read the exact step specification and its `Depends On` prerequisites in **[ROADMAP.md](./ROADMAP.md)**.
3. Read ONLY the relevant section(s) of **[SPEC.md](./SPEC.md)** (do not waste context reading unrelated sections) and the relevant Zod schema file(s) in `packages/schema/src/`.
4. Run a read-only orientation check: `git status -s && bun run stats`.
5. Follow the **6-Stage Scientific Loop** below — starting with `/plan` and `/grill-me` (one question at a time via `ask_question` when requirements or edge cases are ambiguous).

---

## 3. Mandatory 6-Stage Scientific Execution Loop

Every step in `ROADMAP.md` MUST pass all 6 stages before being marked `[x]`:

1. **Plan & Interrogate (`/plan` + `/grill-me`)**: Clarify edge cases, schema mapping, inclusion rules, and falsification tests; write a step plan artifact and get user approval before modifying repo files.
2. **Ingest / Implement into `staging/`**: Save raw downloads/scrapes strictly to gitignored `.cache/raw/<provider>/<date>/`, compute SHA-256 hashes, build deterministic code/extractors, stage normalized diffs in `staging/`, and emit a `PrismaScreeningLog` record for ingestion sweeps.
3. **Inspect Live Data & Anomalies**: Never merge blindly. Run real SQL/CLI queries on the staged/ingested data and report row counts, distributions, missingness, outliers, and surprising anomalies directly to the user.
4. **Cross-Verify & Hunt Counter-Evidence**: Triangulate numbers against at least one independent source or reference prior. For `[THEORY]`, `[EVIDENCE]`, and `[AUDIT]` steps, actively search for **disconfirming / steelmanned counter-evidence**.
5. **Reflect, Refine & Record Findings**: If empirical data contradicts a hypothesis in `SPEC.md`, flag it explicitly and propose refining `SPEC.md`. Every `[THEORY]`, `[EVIDENCE]`, `[DOSSIER]`, and `[AUDIT]` step MUST write a concise curated Markdown dossier under `content/`.
6. **Merge Canonical, Verify CI & Update `ROADMAP.md`**: Merge reviewed output into `data/` / `content/`, update [ATTRIBUTION.md](./ATTRIBUTION.md) if any new provider was introduced, run `bun run ci` (`0` errors), and update the step checkbox `[x]` + completion date/note in `ROADMAP.md`.

---

## 4. Non-Negotiable Scientific, Epistemic, and Legal Guardrails

Many of these are mechanically enforced by `bun run validate` (`packages/schema` + `packages/cli/src/validator.ts`):

- **Metadata & Statistics Only for Training Corpora / Shadow Libraries**: NEVER download, store, mirror, redistribute, or link to pirated payloads, torrents, magnet links, or copyrighted training corpora. Store aggregate statistics, bibliographic counts, and documentary citations only.
- **Permissive-License Snapshot Allowlist**: `storage_mode: full_markdown_snapshot` in `PrimarySource` is strictly restricted to OSI/CC permissive SPDX licenses (`PERMISSIVE_SNAPSHOT_LICENSES` in `packages/schema/src/common.ts`). Proprietary lab blogs and closed system cards MUST use `structured_digest_only` + SHA-256 hash + canonical & Wayback URLs.
- **Eval Anti-Contamination (EEE Compliance)**: Store **aggregate benchmark scores and execution metadata ONLY** — NEVER commit raw evaluation prompts, test inputs, or answer keys (`EvalObservationSchema` uses `.strict()` to reject contamination keys).
- **Defensive-Only AI Security Guardrail**: Security & threat audits (`data/audits/security-audits.jsonl`) MUST store aggregate metrics, published eval citations, and defensive posture ONLY (`SecurityThreatAuditSchema` uses `.strict()`). NEVER store raw exploit code, weaponized jailbreak prompts, malware artifacts, or actionable CBRN synthesis protocols.
- **Strict `E1`–`E5` Evidence Ledger**: Every training-usage claim (`data/corpora/usage-evidence.jsonl`) MUST carry an explicit tier (`E1_DISCLOSED_EXACT`..`E5_STRUCTURAL_ESTIMATE`) and valid `source_id_citation`. Uncited rumors are forbidden.
- **Bidirectional Falsification & Zero Ad Hominem**: Every `ProgressBlocker` and `RegimeHypothesis` requires both bull-falsification and bear-confirmation thresholds. `ClaimAuditRecord` audits *dated quantitative claims* against verifiable methodology criteria (`Δ_hype`, harness parity, compute cost, contamination, RCTs) — never partisan editorializing.
- **Append-Only Temporal Immutability**: Never overwrite historical `EvalObservation`, `PricingPerformancePoint`, `CorporateFinancialSnapshot`, or `ForecastEntry` rows. Append dated snapshots so point-in-time historical queries remain exact.
- **Non-Investment-Advice Rule**: Ring 2–3 corporate financial, debt, and tech-bubble analyses are strictly academic economic research anchored in audited public filings (`SEC EDGAR`, `FRED`, `JST`).
- **Git Commit Discipline**: Do **NOT** run `git commit` or `git push` unless the user explicitly asks you to commit/push.

---

## 5. Tech Stack, Code Conventions, and Commands

- **Installed Local Runtimes**: `Bun 1.4.2`, `Node v24.22.1`. (`duckdb` CLI and Python `uv` are NOT installed yet — Parquet exports run pure-TS via `hyparquet-writer`; Python `uv` is bootstrapped in `P5.07`.)
- **Lean Runtime Dependencies**: Prefer native `Bun.YAML.parse`, native `bun:sqlite`, native `bun test`, `fetch`, `AbortController`, and `node:crypto`. Do not add heavy npm packages when Bun/Web native APIs suffice.
- **TypeScript & Biome Rules** (`tsconfig.json` + `biome.json`):
  - `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`.
  - No semicolons, single quotes, no trailing commas, 2-space indent, 120 col width, `import type` for types, `node:` prefix for Node built-ins.
  - Prefer flat modules, `const` arrows, early returns, Zod v4 single-source-of-truth schemas (`packages/schema/src/`).
- **Canonical Workspace Commands**:
  - `bun run ci` — Runs `typecheck && lint && test && validate && build:db && export:parquet` (MUST exit `0` at end of every step).
  - `bun run validate` — 4-pass hard-fail validation across all 45 registered tables (`data/`).
  - `bun run build:db` — Atomic rebuild of `dist/ai-research.sqlite` (FTS5 + 5 SQL views), `dist/views/*.json`, `dist/schemas/*.schema.json`, and `dist/croissant.json`.
  - `bun run export:parquet` — Pure-TS Parquet export (`dist/parquet/*.parquet`).
  - `bun run stats` / `bun run search "<fts>"` / `bun run query "<sql>" [--json]` — Inspect live canonical data.
  - `bun run format` / `bun run lint` / `bun run typecheck` / `bun test` — Quality gates.

---

## 6. Verified Upstream Technical Quirks (Do Not Rediscover)

- **CORE 16,260 Data Providers (`P3.02`)**: All 16,260 institutional providers are embedded cleanly in `https://core.ac.uk/data-providers` under Next.js SSR JSON `__NEXT_DATA__.props.pageProps.initialState.dataProviders.data` (`id`, `openDoarId`, `rorId`, `name`, `normalizedName`, `urlHomepage`, `institutionName`, `dataProviderLocation.{countryCode,countryName,latitude,longitude}`). Per-provider document/full-text counts require secondary enrichment via `GET https://api.core.ac.uk/v3/data-providers/{id}/stats`.
- **Scolary Tools (`P3.03`)**: `https://scolary.com/tools` is an Astro site; all tool records live inside `<astro-island props="...">` serialized as Astro typed tuples (`[0, value]` for primitives/objects, `[1, array]` for arrays) yielding `{ slug, name, description, category, isFree, icon }`.
- **OpenRouter Public API (`P2.04`)**: `GET https://openrouter.ai/api/v1/models` requires zero auth; dynamic router models (e.g., `openrouter/auto`) return `"-1"` as a pricing sentinel (`is_dynamic_sentinel: true`). Raw values are native provider list prices (excluding ~5.5% top-up fee).
- **Artificial Analysis API v2 (`P3.14`, Optional `.env`)**: `GET https://artificialanalysis.ai/api/v2/language/models/free` (`x-api-key`). Intelligence Index scores are comparable **strictly within the same major `intelligence_index_version`** (e.g., `v5.1`).
- **SEC EDGAR XBRL API (`P4.12`)**: `https://data.sec.gov/api/xbrl/companyfacts/CIK{10-digit}.json` requires **no API key**, but MUST send a descriptive `User-Agent` header (`SEC_EDGAR_USER_AGENT` in `.env.example`) and stay `<= 10 req/s`.
- **Supply-Chain SPOF DAG (`P4.05`–`P4.11`)**: `data/geopolitics/supply-chokepoints.yaml` models an acyclic 16-node monopoly DAG (`upstream_dependency_ids` validated for zero cycles by `validator.ts`) spanning ASML, Carl Zeiss SMT, TRUMPF, Lasertec, TSMC + CoWoS, Ajinomoto ABF, Shin-Etsu/SUMCO/JSR/TOK, SK Hynix/Micron/Samsung HBM, NVIDIA/Broadcom/EDA, Spruce Pine UHPQ quartz, gas turbines, LPTs/GOES, liquid cooling, critical minerals, copper, and freshwater — with explicit seismic/climate hazards and engineering defenses.
- **OpenAlex Field Supply (`P3.01`)**: `https://api.openalex.org/works?group_by=primary_topic.field.id` (CC0, zero auth) supports live `filter=is_oa:true` and `filter=primary_location.license:public-domain` breakdowns across all 26 academic fields.
- **Epoch AI (`P2.02`, `P2.03`, `P4.03`, `P4.04`)**: CC BY 4.0 direct CSVs (`notable_ai_models.csv`, `all_ai_models.csv`, `data_centers/data_centers.csv`) plus `epoch-research/eci-public` (PyMC Bayesian IRT).
- **Software Heritage (`P3.04`)**: Live counters at `https://archive.softwareheritage.org/api/1/stat/counters/`.
- **ARC Prize (`P2.09`)**: Raw JSON endpoints at `https://arcprize.org/media/data/leaderboard/evaluations.json` and `models.json` include cost-per-task alongside score.

---

## 7. Key Repository Entrypoints

- Specification: [SPEC.md](./SPEC.md)
- Atomic 90-Step Ledger: [ROADMAP.md](./ROADMAP.md)
- Copy-Paste Step Prompts: [STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md)
- Licenses & Anti-Contamination Ledger: [ATTRIBUTION.md](./ATTRIBUTION.md)
- Schema Registry Manifest: [packages/schema/src/manifest.ts](./packages/schema/src/manifest.ts)
- Validator & DB Builder: [packages/cli/src/validator.ts](./packages/cli/src/validator.ts) · [packages/cli/src/db-builder.ts](./packages/cli/src/db-builder.ts)
