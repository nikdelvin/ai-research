# `ROADMAP.md` — Atomic Step-by-Step Research Execution Ledger

> **Master Specification**: [SPEC.md](./SPEC.md) · **Clean-Session Rules**: [AGENTS.md](./AGENTS.md) · **Copy-Paste Prompts**: [STEP_PROMPT_TEMPLATE.md](./STEP_PROMPT_TEMPLATE.md)  
> **Execution Discipline**: Every individual data source, evidence ledger, theory validation, statistical model, manuscript, and observatory lens is isolated into its own numbered atomic step (`P0.01`–`P8.14`) so each can be planned, interrogated (`/plan /grill-me`), inspected against live data, cross-verified, and reflected upon cleanly in its own session.

---

## Progress Dashboard

| Phase | Ring / Focus | Steps | Completed | Status |
| :--- | :--- | :---: | :---: | :--- |
| **Phase 0** | Master Specification & Private Repo Foundation | `P0.01` (1) | 1 / 1 | Complete |
| **Phase 1** | Bun/TS Workspace, 38 Zod v4 Schemas, 308 Seeds, Validator, SQLite, Parquet & CI | `P1.01` (1) | 1 / 1 | Complete |
| **Phase 2** | Ring 1A — Models, Evaluations, Compute, Pricing & Epoch Validation | `P2.01`–`P2.15` (15) | 15 / 15 | **Complete** |
| **Phase 3** | Ring 1B — Training Data Universe, Copyright Moats, Scientific Fields, AI-Slopification & Wave 3 | `P3.01`–`P3.14` (14) | 0 / 14 | Pending (Next: `P3.01`) |
| **Phase 4** | Curated Dossiers, Ring 2 Infra/SPOF/Forensic SPVs/Private Credit/Governance & Ring 4 AI Security Pillar/Audits | `P4.01`–`P4.32` (32) | 0 / 32 | Pending |
| **Phase 5** | Ring 2B — Embodied AI, Robotics Scaling, Hardware SPOFs, Unemployment & Repetitive-Workspace Replacement | `P5.01`–`P5.09` (9) | 0 / 9 | Pending |
| **Phase 6** | Ring 3B — *Figures Behind*: Biographies, Documentary Psychobiography, Worldviews & Power/Schism Networks | `P6.01`–`P6.06` (6) | 0 / 6 | Pending |
| **Phase 7** | Ring 3 Long-Durée History/Geopolitics/China Stack & Python/Quarto 8-Paper Monograph Suite (incl. Paper VIII Epilogue) | `P7.01`–`P7.22` (22) | 0 / 22 | Pending |
| **Phase 8** | 10-Lens Interactive Observatory, Red-Team Revalidation & Public Release Gate | `P8.01`–`P8.14` (14) | 0 / 14 | Pending |
| **Total** | **Full Concentric 8-Paper & 10-Lens Program** | **114 Atomic Steps** | **17 / 114** | **Phase 2 Complete · Phase 3 Next** |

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

- [x] **`P2.01`** `[INFRA]` **Build `packages/pipeline/` Core Ingestion Harness & `bun run sync` CLI**
  - **Depends On**: `P1.01`
  - **Target Files**: `packages/pipeline/package.json`, `packages/pipeline/src/{http-cache,rate-limiter,alias-resolver,staging,prisma,index}.ts`, `packages/cli/src/index.ts`
  - **Objective & Gate**: Deterministic raw caching in `.cache/raw/`, SHA-256 hashing, polite retry/backoff, `aliases.yaml` canonical resolver, human-readable `staging/` diff writer, automatic `PrismaScreeningLog` generator, and unit tests.
  - **Completed**: `2026-12-24` — Built `@ai-research/pipeline` with zero external runtime deps (`rate-limiter`, date-partitioned SHA-256 `http-cache` w/ `cache-first-today`/`refresh`/`offline` + `Retry-After` + SEC UA guard, 3-step `alias-resolver`, `prisma` tracker, table-aware `append_only`/`upsert` `staging` + atomic rollback `merge`), wired `bun run sync` & `bun run merge` into `packages/cli`, verified `bun run ci` (`21/21` tests, `164` assertions).

- [x] **`P2.02`** `[DATA]` **Ingest Epoch AI Notable & All AI Models (`notable_ai_models.csv`, `all_ai_models.csv`)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/epoch-models.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/compute.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Populate Tier-2 model registry (~500–1,000+ models), training FLOPs/hardware/tokens bounds (`compute.jsonl`), and extract **Academic vs. Industry Frontier Share** (`Organization categorization`) for 2017–2026+. Inspect missing FLOPs and alias collisions.
  - **Completed**: `2026-12-24` — Built RFC-4180 CSV parser + `epoch-models` adapter joining both CC BY 4.0 Epoch CSVs (`3,746` identified → `855` included post-2017 Notable ∪ Frontier ∪ Foundation: `20` Tier-1 linked + `835` Tier-2 added, `0` slug collisions, `544` compute records with unit-safe tokens & `ConvS2S` inverted-bound guard, `10` global `2017–2026` Academic vs. Industry share rows showing Pure Academia collapsing `34.55% → 0.00%` and FLOP disclosure dropping `80%` in 2021 → `25%` in 2026); `bun run ci` (`26/26` tests, `211` assertions, `2,699` canonical rows across `20` populated tables, `0` errors).

- [x] **`P2.03`** `[DATA]` **Ingest Epoch AI Benchmarks & Epoch Capabilities Index (ECI)**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/epoch-benchmarks.ts`, `data/observations/evals.jsonl`, `data/observations/composites.jsonl`
  - **Objective & Gate**: Pull `benchmark_data.zip` / `eci-public` evaluation matrices, preserve `source_type` and harness tags, and cross-verify ECI trajectories across Epochs 0–4.
  - **Completed**: `2026-12-24` — Built zero-dep pure-TS ZIP extractor (`zip.ts`) + `epoch-benchmarks` adapter ingesting CC BY 4.0 `benchmark_data.zip` (`4,990` identified → `4,117` included, `0` PRISMA warnings): all `292` ECI composites (`2023–2026`, frontier `122.77 → 177.25`, `Claude 3.5 Sonnet = 130` anchor verified), `3,825` eval observations across `54` canonical benchmark families (`3,368` independent / `457` self-reported, `2,275` with 95% CIs, multi-effort `ttc_low → ttc_high` jumps up to `+40.71pp` on `FrontierMath`), `+35` ECI benchmarks in `benchmarks.yaml`, and `+198` auto-registered ECI models (`1,033` Tier-2 total); `bun run ci` (`29/29` tests, `244` assertions, `7,256` canonical rows across `22` populated tables, `0` errors).

- [x] **`P2.04`** `[DATA]` **Ingest OpenRouter Public Models & Live Pricing API**
  - **Depends On**: `P2.01`, `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/openrouter.ts`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
  - **Objective & Gate**: Parse `/api/v1/models`, handle `"-1"` dynamic router sentinels (`is_dynamic_sentinel`), compute 3:1 blended `$/M tokens`, and reconcile slugs with Epoch AI models.
  - **Completed**: `2026-12-24` — Built `openrouter` zero-auth adapter (`489` identified → `152` `:batch`/`:tee`/`:free`/`~` excluded, `9` `-1` dynamic routers excluded w/ mechanical sentinel guard, `3` duplicate checkpoints → `325` live pricing points in `pricing-perf.jsonl`, `232` w/ cached-input pricing at median `89.3%` discount); same-org reconciliation enriched `140` Epoch Tier-2 models w/ verified `context_window_tokens`, added `181` live API models (`1,214` Tier-2 total) & `+468` aliases (`323` `openrouter` + `145` `huggingface-hub`), unlocking a `129`-model live Cost-vs-ECI Pareto join; `bun run ci` (`31/31` tests, `275` assertions, `8,240` canonical rows across `23` populated tables, `0` errors).

- [x] **`P2.05`** `[DATA]` **Ingest Models.dev Open Catalog & Cross-Verify Specs vs. OpenRouter**
  - **Depends On**: `P2.04`
  - **Target Files**: `packages/pipeline/src/adapters/models-dev.ts`, `data/registries/aliases.yaml`, `data/observations/pricing-perf.jsonl`
  - **Objective & Gate**: Fetch `https://models.dev/catalog.json`, cross-check context lengths, reasoning/tool flags, and list prices against OpenRouter, and inspect any provider pricing discrepancies.
  - **Completed**: `2026-12-24` — Built `models-dev` zero-auth adapter covering `19` curated providers (`14` first-party creator APIs + `5` open-weight inference clouds) w/ deterministic SKU tier ranking (`rankProviderSku`) & in-run `canonical_model_id` consistency (`481` identified → `73` `duplicate_checkpoint`, `19` `missing_pricing`, `102` `unmapped_provider_sku` → `287` pricing points across `19` `models-dev:*` hosts, `+200` `models-dev` aliases, `10` null `context_window_tokens` backfills, zero SKU bloat in `models_tier2`; `612` total `pricing_perf` rows across `20` hosts); cross-verification vs. OpenRouter found `87/143` (`60.8%`) native creator prices matching `<1%` vs. `55` diverging `>5%`, `2×–13.1×` same-day multi-host open-weight price dispersion (`deepseek-v4.1-flash-1214`, `gpt-oss-120b`, `glm-5.3`), `30` genuine context mismatches (incl. `gpt-5.2` `400K` vs `128K` & `12.5%–50%` inference-cloud context caps), and exact `287/287` offline replay idempotency; `bun run ci` (`32/32` tests, `295` assertions, `8,729` canonical rows across `23` populated tables, `0` errors).

- [x] **`P2.06`** `[DATA]` **Backfill Historical API Pricing via LiteLLM Git Commit History (2023–2026)**
  - **Depends On**: `P2.04`
  - **Target Files**: `packages/pipeline/src/adapters/litellm-history.ts`, `data/observations/pricing-perf.jsonl`
  - **Objective & Gate**: Sample quarterly/monthly historical snapshots of `BerriAI/litellm`'s `model_prices_and_context_window.json` to build an audited longitudinal Cost-for-Constant-Capability deflation series (GPT-4 parity cost drop over time).
  - **Completed**: `2026-12-24` — Built zero-auth `litellm-history` adapter sampling `14` pinned immutable quarterly Git commits (`2023-Q3` `42cc4e2464` → `2026-Q4` `4e46f1934d`) across `18` curated hosts matching `P2.05` (`7,254` identified → `1,264` `non_llm_mode`, `237` `missing_pricing`, `315` `variant_or_rolling_alias`, `1` `corrupt_upstream_price`, `300` `duplicate_checkpoint`, `3,242` `unmapped_provider_sku` → `1,895` rectangular panel points, `+14` commit-level `PrimarySource`s, `+467` static `litellm-prices` aliases; `2,507` total `pricing_perf` rows); also fixed O(N) fuzzy suggestion bottleneck in `AliasResolver.lookup()` (`~13m → 1.5s`, ~100× speedup); Stage 3–4 audit caught & excluded a 10× LiteLLM community-PR typo in `2024-Q2` (`gemini/gemini-1.5-pro` `$0.35/$1.05` vs `$3.50/$10.50`), confirmed `174/186` (`93.5%`) exact `<1%` `2026-12-24` parity vs. `models-dev` (triangulating `gemini-3.6/3.7/3.8-flash` at `$1.50/M` across LiteLLM + OpenRouter vs. `models.dev` `$3.00/M`), and produced our first audited **Cost-for-Constant-Capability Deflation Series**: `ECI>=120` `$37.50 → $0.0575/M` (`652×`, `7.4×/yr`), `ECI>=130` `$6.00 → $0.0575/M` (`104×`, `6.5×/yr`), `ECI>=140` `$26.25 → $0.090/M` (`292×`, `17.4×/yr`), `ECI>=150` `$3.44 → $0.090/M` (`38×`, `19.2×/yr`), `ECI>=160` `$67.50 → $0.200/M` (`338×` in 9 mos); exact `1,895/1,895` offline replay idempotency; `bun run ci` (`36/36` tests, `335` assertions, `11,106` canonical rows across `23` populated tables, `0` errors).

- [x] **`P2.07`** `[DATA]` **Ingest LMArena (Chatbot Arena) Historical Leaderboard Dataset**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/lmarena.ts`, `data/observations/composites.jsonl`, `data/registries/aliases.yaml`
  - **Objective & Gate**: Pull `lmarena-ai/leaderboard-dataset` historical snapshots (text, coding, vision), capture `rating_lower`/`rating_upper` and vote counts, and examine rank drift vs. objective benchmarks.
  - **Completed**: `2026-12-24` — Extended `CompositeIndexPointSchema` cleanly with `vote_count`, `elicitation_mode`, `lmarena_text_style_control`, and `lmarena_webdev`; built pure-TS `hyparquet` adapter (`lmarena.ts`) ingesting all 4 CC BY 4.0 `full` Parquet suites (`text`, `text_style_control`, `vision`, `webdev`) with quarterly snapshot sampling (`2023-06-19`–`2026-12-23`, 15 quarters), parenthetical effort/harness/date parser, cross-snapshot org normalization, and strict matching against existing `models ∪ models_tier2` (`9,971` identified → `59` `duplicate_checkpoint` + `5,123` `unmapped_provider_sku` → `4,789` composites: `1,392` `lmarena_text`, `1,339` `lmarena_code`, `1,305` `lmarena_text_style_control`, `444` `lmarena_vision`, `309` `lmarena_webdev`; `+4` `PrimarySource`s, `+439` `lmarena` aliases, `0` inverted CIs, `5,081` total `composites`); Stage 3–4 audit proved style-control raises Spearman rank correlation with Epoch ECI from $\rho = 0.8756 \to 0.9275$ (`+0.0519`, `n=178`), quantified verbosity inflation up to `+34.39` Elo vs. legacy conciseness penalties to `-141.89` Elo (`n=286`), and detected a synchronized `+17.5` Elo `2025-Q2` Bradley-Terry re-scaling across anchors (`gpt-4-0314`, `gpt-4o-2024-05`, `claude-3.5-sonnet-2024-06`, `deepseek-v3`); verified exact `4,789/4,789` offline replay idempotency; `bun run ci` (`41/41` tests, `372` assertions, `16,402` canonical rows across `26` populated tables, `0` errors).

- [x] **`P2.08`** `[DATA]` **Ingest SWE-bench & Terminal-Bench Leaderboards (Harness-Tagged Coding Autonomy)**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Parse `swe-bench/swe-bench.github.io/data/leaderboards.json` and `tbench.ai` preserving exact agent `harness_name` so same-model scaffold inflation is measurable.
  - **Completed**: `2026-12-24` — Extended `EvalObservationSchema` with orthogonal `reasoning_effort` (`none|low|medium|high|xhigh|max|null`) + `'ttc_max'`, added body-keyed `POST` caching to `HttpCacheClient` (preserving `GET` hashes), registered 4 new SWE-bench split benchmarks (`swe-bench-lite`, `-full`, `-multimodal`, `-multilingual`), corrected SWE-bench leaderboard license (`CC-BY-NC-4.0`, `master` branch) in `providers.yaml` & `ATTRIBUTION.md`, and built `swebench` + `terminal-bench` adapters (`544` new harness-tagged evals: `196` SWE-bench across 5 splits incl. `57` Bash-Only `mini-SWE-agent` runs w/ `instance_cost` after excluding `50` undisclosed, `43` multi-model, `6` disguised RL `derivative_finetune` rows (`Skywork-SWE-32B`, `EntroPO`), and `28` unmapped fine-tunes; `348` Terminal-Bench across all 6 versions `1.0–4.1` via zero-`eval` TS parser + zero-auth Harbor Hub `leaderboard-read` API w/ `336` 95% CIs, `0` inverted CIs, `165` per-trial USD cost & token counts, excluding `Copilot Fusion` router + `11` multi-model ensembles; `+7` `PrimarySource`s, `+216` aliases; `26/26` exact `0.00–0.02pp` match vs. `P2.03` Epoch TB v2); Stage 4–5 audit logged 2 verified discoveries in `data/synthesis/findings.jsonl` (`+10.0pp–+10.9pp` median / up to `+41.95pp` max same-model scaffold spread across `n=76` pairs, `+6.6pp–+6.8pp` unverified self-report bias on `39/44` pairs, `high/xhigh -> max` TTC effort saturation + `238x` per-trial cost dispersion `$0.21–$49.98/trial` on `TB 4.1`); verified exact `0`-diff offline replay idempotency on both adapters and `bun run ci` exit `0`.

- [x] **`P2.09`** `[DATA]` **Ingest ARC Prize (ARC-AGI-1 & ARC-AGI-2) Score + Cost-Per-Task Data**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Parse `arcprize.org/media/data/leaderboard/evaluations.json` including `inference_cost_usd_per_task`, enabling our first **Compute-Normalized Capability Curve**.
  - **Completed**: `2026-12-25` — Discovered legacy `evaluations.json`/`models.json` are retired (404) and migrated to pre-joined zero-auth `/media/data/leaderboard/{v1,v2,v3}.json` (updated `providers.yaml`, `ATTRIBUTION.md`, `AGENTS.md`); added unit-clean `inference_cost_usd_total` to `EvalObservationSchema` (zero mixing of `v1`/`v2` USD/task vs. `v3` total suite USD), registered canonical `bench/arc-agi-3` & updated `bench/arc-agi-1` `human_baseline` (`85 -> 98`) in `benchmarks.yaml`, and built `arc-prize` adapter + unit tests (`890` identified → `13` `hidden_leaderboard_row`, `3` `human_baseline_row`, `26` `unmapped_provider_sku` [Kaggle bespoke/non-canonical] → **`848` included**: `331` `ARC-AGI-1` + `330` `ARC-AGI-2` w/ `inference_cost_usd_per_task` `$0.0015–$77.16/task`, `187` `ARC-AGI-3` [`104` Standard + `83` Provider Adapter] w/ `inference_cost_usd_total` `$205–$49,791`; `+3` `PrimarySource`s, `+104` aliases); cross-verified `96/96` (`100%`) `ARC-AGI-2` & `94/95` (`98.9%`) `ARC-AGI-1` overlaps within `<=5pp` vs. `P2.03` Epoch; logged 2 verified discoveries in `data/synthesis/findings.jsonl` (`181×–714×` solved-task cost collapse to `$0.0593/task` at `98.5%` ARC-1 — `287×` cheaper than `$17/task` Human Panel; `77/77` `100%` `ARC-AGI-3` Provider Adapter dominance `+22.49pp` median / `+80.58pp` max at `0.82×` median cost vs. `8.3×–37.7×` costlier brute-force Refinement scaffolds); verified exact `848/848` offline replay idempotency and `bun run ci` exit `0`.

- [x] **`P2.10`** `[DATA]` **Ingest OSWorld-Verified & GUI Computer-Use Benchmarks**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld,browsergym,screenspot-pro}.ts`, `data/observations/evals.jsonl`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Ingest OSWorld-Verified, WindowsAgentArena, WebArena, ScreenSpot-Pro, and WorkArena scores; inspect consumer-app vs. enterprise WorkArena reliability gaps.
  - **Completed**: `2026-12-25` — Built zero-dep pure-TS OOXML parser (`xlsx.ts` on top of `zip.ts` w/ Excel 1900 serial date decoder), registered `browsergym-leaderboard` & `screenspot-pro` (`50` providers) in `providers.yaml` & `ATTRIBUTION.md`, built 3 live zero-auth adapters (`osworld`, `browsergym-leaderboard`, `screenspot-pro`) + unit tests (`gui-benchmarks.test.ts`), and added primary-verified `WindowsAgentArena` Table 4 baselines (`arXiv:2409.08264v2`, `MIT`), totaling **`+206` GUI evals** (`142` OSWorld [`75` `verified` / `67` `v1-raw`, `72` audited / `70` self-reported], `50` BrowserGym [`10` WebArena, `4` VisualWebArena, `16` WorkArena-L1, `13` L2, `7` L3 w/ 95% CIs & `study_id` date recovery guarding bogus `2021-01-01` timestamps], `8` ScreenSpot-Pro canonical general/VLMs, `6` WindowsAgentArena `Navi` baselines; `+5` `PrimarySource`s, `+71` aliases, `0` inverted/zero-width CIs, `0` UI-TARS size conflation); cross-verified `8/8` (`100%`) `OSWorld-Verified` (`v1`) overlaps within `0.00–0.18pp` vs. `P2.03` Epoch (`5` exact `0.00pp`), updated `bench/osworld-verified` to `approaching_ceiling`, and logged 2 verified discoveries in `data/synthesis/findings.jsonl` (`10` total): (1) Consumer-app `OSWorld-Verified` (`85.96%` native / `93.5%` self-reported) vs. enterprise `WorkArena L1->L3` `p^n` collapse (`GPT-5` `79.1%->69.4%->11.5%`, `Claude 3.5 Sonnet` `56.4%->39.1%->0.4%`) & `-52pp..-71pp` drop onto Epoch `OSWorld-v2`; (2) `ScreenSpot-Pro` general VLM grounding bottleneck (`0.82%–18.53%`, inverse `GPT-5` TTC scaling `18.53%` minimal vs. `6.01%` high) trailing GUI-trained/specialized models (`53.32%–85.71%`) by `35pp–67pp`; verified exact `0`-diff offline replay idempotency on all 3 adapters and `bun run ci` exit `0` (`50/50` tests, `18,435` rows).

- [x] **`P2.11`** `[DATA]` **Ingest METR Time Horizon (50%/80%), RE-Bench & OSS Developer RCTs**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/metr.ts`, `data/observations/composites.jsonl`, `data/observations/evals.jsonl`, `data/observations/real-world-rcts.jsonl`
  - **Objective & Gate**: Ingest `METR/eval-analysis-public` (version-pinned 1.0/1.1+ horizons), `cross-domain-horizon`, RE-Bench human-baseline comparisons, and METR Early/Late 2025 OSS Developer RCTs (perceived vs. actual speedup!).
  - **Completed**: `2026-12-25` — Built zero-auth `metr-horizon` adapter ([metr.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/src/adapters/metr.ts)) + unit tests ([metr.test.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/test/metr.test.ts)) ingesting official `metr.org/assets/benchmark_results_{1_0,1_1}.yaml` (**`+116` composites**: `32` `v1.0` + `26` `v1.1` models across `metr_horizon_50` & `metr_horizon_80` in minutes w/ 95% CIs through `Claude Mythos Preview` `17.41h p50 / 3.10h p80`; sole unmapped `gpt_4_0125`), aggregating audited `RE-Bench` runs from `METR/eval-analysis-public` `runs.jsonl` (**`+52` evals**: `32` `th1.0-7tasks` Vivaria + `20` `th1.1-5tasks` Inspect AI w/ `score_cont * 100`, 95% SE CIs, mean USD cost/run, resolving codename `flamingo_2 -> openai/gpt-5.3-codex`, zero raw prompts), and programmatically verifying `METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/data_complete.csv` (`246` tasks / `16` devs, `136` AI-allowed / `110` control, raw `+22.3%` time delta vs. `22.8%` pre-forecast) + capturing Feb-2026 Uplift Update & Nov-2026 Fixed Research Task pilot to populate **`+4` `real_world_rcts`** (first canonical population, standardized `+` speedup / `-` slowdown sign convention; `+7` `PrimarySource`s, `+54` aliases, `0` inverted CIs); updated `bench/re-bench` (`human_baseline: 70.3`, `approaching_ceiling`), `providers.yaml`, `ATTRIBUTION.md`, and `AGENTS.md`; Stage 4 cross-verification established Spearman $\rho = 0.9744$ (`p50`) / $0.9774$ (`p80`) vs. Epoch ECI (`v1.1`, `n=20`), quantified `4.26×–5.30×` median (up to `10.29×` `Opus 4.6`) `p50/p80` reliability cliff + `v1.0 -> v1.1` scissor shift (`0.43×–0.69×` older vs. `1.19×–1.55×` reasoning models), and contrasted `97.44` RE-Bench saturation vs. Early-2025 `-18.8%` slowdown (`+20%` perceived = `38.8pp` illusion) & Late-2025 30–50% task-withholding RCT breakdown (`2` findings appended to `data/synthesis/findings.jsonl`, `12` total); verified exact `0`-diff offline replay idempotency and `bun run ci` exit `0`.

- [x] **`P2.12`** `[DATA]` **Ingest EvalEval Every Eval Ever (`EEE_datastore` — Aggregate Scores Only)**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Pull multi-harness aggregate evaluation scores (`lm-eval-harness`, HELM, Inspect AI) from `evaleval/EEE_datastore` while mechanically stripping/rejecting any per-instance raw prompts (anti-contamination compliance).
  - **Completed**: `2026-12-25` — Registered canonical `bench/ifeval` (`98` benchmarks), updated `providers.yaml` & `ATTRIBUTION.md` to EvalEval's CC BY 4.0 ZSTD Parquet aggregate warehouse (`evaleval/card_backend/warehouse/latest/eval_results_view.parquet` pinned to `EEE_datastore@6b0e274266b3`, bypassing HF Viewer's 100-row cap with zero new deps via built-in `node:zlib` `zstdDecompressSync` and strictly reading aggregate columns only), and built `evaleval-eee` adapter ([evaleval-eee.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/src/adapters/evaleval-eee.ts)) + unit tests ([evaleval-eee.test.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/test/evaleval-eee.test.ts)) across `56` curated independent multi-harness rules (`lm-evaluation-harness`, Stanford `HELM`, `Inspect AI` [Arcadia Impact / Kensho `wild` / INESIA], Princeton `HAL`, `TIGER-Lab`, `Vals.ai`, `OpenEval`, `Swiss AI`, `Writer WASP`, Sierra `tau2-bench` `pass^1..pass^4` + version-matched `cost-per-task`, `Scale SEAL HLE`, `LiveBench`, `NVIDIA RULER`), excluding mirrors of directly ingested providers, `hf-open-llm-v2` GPQA Main (448Q), inverted HarmBench ASR, and UK AISI `aisi-inference-scaling` oracle `answer_feedback` subsets (`21,102` identified → `2,233` included across `280` canonical models, `23` benchmarks, `15` harnesses, `75` orthogonal effort-tagged runs, `48` CIs, `0` inverted CIs / `0` bad dates; `+320` aliases, `+1` source); Stage 3–4 audit caught JS `Date` Parquet timestamps, eliminated anachronistic release-date fallbacks, aligned `bench/gpqa-diamond` to `diamond` (`Epoch AI` parity), caught & version-pinned `claude-sonnet-4.5` `tau2-bench v0.1.3` vs. `v1.0.1` upstream warehouse mixing, and logged `2` verified Paper VIII findings (`14` total): (1) `3.90pp` median / `16.28pp` p90 cross-harness spread across `n=457` weight-frozen pairs (`127` tri-harness+) w/ `20–59pp` protocol cliffs (`QwQ-32B` `MMLU-Pro` `58.45pp`, `R1-Distill-70B` `MATH-L5` `59.16pp`, `Phi-4` `IFEval` `55.44pp`) contrasted against `0.75pp` median convergence on `HarmBench` refusal (`n=59`); (2) `tau2-bench v1.0.1` (`n=24`) `-15.98pp` median `pass^1→pass^4` decay (`40.34%→24.68%`, zero models `>50%`, yet `7.63×` above naive i.i.d. `p^4`); verified exact `0`-diff offline replay (`2,233/2,233` unchanged) and `bun run ci` exit `0`.

- [x] **`P2.13`** `[DATA]` **Ingest Frontier Holdouts & AI R&D / RSI Suites**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`
  - **Objective & Gate**: Consolidate verified observations for LiveBench, LiveCodeBench, FrontierMath, HLE, PaperBench, MLE-bench, KernelBench, Cybench, SimpleBench, and RSI-Bench with contamination-risk and elicitation-effort metadata.
  - **Completed**: `2026-12-25` — Built zero-auth `frontier-suites` adapter ([frontier-suites.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/src/adapters/frontier-suites.ts)) + unit tests ([frontier-suites.test.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/test/frontier-suites.test.ts)) populating all `5` previously empty `P2.13` suites + `4` official dated `LiveBench` CSV snapshots (`2024-11-25..2026-06-25`, Apache-2.0) without duplicating freshly covered `FrontierMath`/`SimpleBench`/`HLE`/`Cybench`: merged **`+500` evals** (`194` `bench/livebench`, `96` `bench/mle-bench` [`24` valid single-LLM graded rows × `low/medium/high/all`, excluding `Test-set feedback` & ensembles], `90` `bench/rsi-bench` [all `18/18` canonical models from Abundant AI `frontier-rsi.org/data.js` × `overall` w/ 4-trial CIs & `$114–$5,952` suite costs + `4` domains], `58` `bench/livecodebench` [`v5`/`v6` w/ `(model, question_id)` deduplication + canonical-release-date `v6-post-cutoff` contamination splits], `51` `bench/kernelbench` [`arXiv:2502.10517v1` Tables 1 & 2 single-attempt eager/compile + iterative `G+E+P`], `11` `bench/paperbench` [`full` + `code-dev` w/ SE CIs]; `+10` sources, `+141` aliases, `0` inverted CIs, `0` bad dates; all `10/10` `P2.13` benchmarks now populated); updated `providers.yaml` (`51` providers), `ATTRIBUTION.md`, and `AGENTS.md`; Stage 4 audit cross-verified `LiveBench` within `0.02–0.40pp` on matched `2025-11-25` models vs. `P2.12` EEE and logged `2` verified Paper VIII findings (`16` total): (1) LiveCodeBench `v6` Hard-problem share doubled `22.4% → 45.0%` confounding naive cutoff drops, yet Medium-stratified DiD vs. frozen controls still isolates a `-57.3pp` contamination cliff in `DeepSeek-V3` (`73.2% → 15.9%`); (2) AI R&D / RSI verifiable-vs-post-training asymmetry (`MLE-bench` `64.4%`, `KernelBench` `G+E+P` `72%`, `FrontierRSI` Kernels `54.0%` vs. `PaperBench` `26.0%` & `FrontierRSI` `posttrain` `0.0%–16.8%` across all 18 late-2026 models, overall ceiling `32.5%` `Gemini 4 Neon` `$2,374`, `Gemini 4 Carbon` `27.3%` `$810` Pareto); verified exact `0`-diff offline replay (`500/500` unchanged) and `bun run ci` exit `0`.

- [x] **`P2.14`** `[DATA]` **Ingest Hugging Face Open Model Cards & arXiv / Semantic Scholar Primary Papers**
  - **Depends On**: `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/hf-cards.ts`, `packages/pipeline/src/adapters/arxiv.ts`, `data/observations/sources.jsonl`, `content/sources/open-cards/`
  - **Objective & Gate**: Mirror full Markdown model cards **strictly for OSI/CC permissive open-weight models** (verifying `PERMISSIVE_SNAPSHOT_LICENSES` guard) and harvest canonical arXiv/S2 paper metadata & citation velocity for Tier-1 models.
  - **Completed**: `2026-12-25` — Extended `PrimarySourceSchema` with nullable `citation_count` & `citation_velocity_per_yr`, added atomic `stagedFiles` rollback support to `staging.ts`, and enforced mechanical **Pass 4a disk SHA-256 verification** (`open-cards/`), **Pass 4a.2 digest path isolation** (`digests/`), **Pass 4b sparse-MoE `active < total`, license-openness parity, family chronology (`first_release_date <= member.release_date`) & same-source compute deduplication guards**, and **Pass 4h shared-HF-repo twin deduplication guard** in `validator.ts` (+ unit tests in `pipeline.test.ts`, `hf-cards-arxiv.test.ts`, `model-cards.test.ts`, `model-enrichment.test.ts`, `hf-open-llm.test.ts`, `stanford-helm.test.ts`, `paper-evals.test.ts`); expanded `hf-cards` (`hf-discovery.ts` + `hf-cards.ts`) to a **full-population official-org-scoped live Hugging Face Hub audit (`410` unique official HF repos, zero community GGUF mirrors)** yielding **`237` verbatim HF open-cards** (fixing NVFP4 packed `U8` `MiniMax-M3.1-Flash` `427.05B` and `Granite 4.0` `num_local_experts: 0` dense guards), `312` Tier-2 SPDX upgrades, `48` openness reconciliations, `73` exact `safetensors.total` parameter backfills, and `+264` official HF aliases; merged `3` split-identity duplicate twins (`tencent/tencent-hy4 → tencent/hy4`, `cohere/cohere-command-a → cohere/command-a`, `alibaba-qwen/qwen2.5-instruct-72b → alibaba-qwen/qwen-2.5-72b`) leaving **`1,199` truly unique canonical models**; built Adapter #18 **`model-cards`** ([model-cards.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/src/adapters/model-cards.ts)) mirroring `12` classic pre-HF GitHub OSI repos into `open-cards/` (**`249` total verbatim OSI open-cards** covering `252` models) and rendering **`830` grounded analytical Markdown digests** under `content/sources/digests/` covering all remaining `947` models (**`1,199/1,199` = `100.0%` local `.md` coverage, `0` orphans, `0` broken links**); built Adapter #19 **`model-enrichment`** ([model-enrichment.ts](file:///Users/nikdelvin/Projects/ai-research/packages/pipeline/src/adapters/model-enrichment.ts)) upgrading Grade `D`/`E` URLs (`1,196/1,199` = `99.7%` official Grades `A–C`, `3` audited Grade `D` hubs, `0` Grade `E`/`F`), closing `126` families (`804` grouped + `395` verified `is_standalone_release`), eliminating all thin/corrupt/non-English stubs (`0/1,199`), reconciling `12` unverified `L2` `Open-Weights` licenses, and fixing `~68` architecture/modality misclassifications (Whisper/ASR/GAN vs SDXL/SD3/DiT/DDPM, `meta-ai/nllb` 54.5B MoE, RL/robotics policies, `nvidia/eagle-2` VLM, `rdt-1b` diffusion, Vision CNNs, Encoders/SSMs); built Wave 4 Adapters #20 **`hf-open-llm`** (`+453` zero-overlap evals), #21 **`stanford-helm`** (`+438` EEE-deduplicated evals, `+108` aliases, pure `bench/wmt14-5pair-en` & `helm-lite-v1.13.0-5subj` MMLU tagging), and #22 **`paper-evals`** (`+53` primary-paper evals, `+23` compute records incl. Tier-1 `OLMo-7B` & `22` open-card `training_tokens_trillions`); upgraded `bun run inventory:models` ([model-coverage-inventory.md](file:///Users/nikdelvin/Projects/ai-research/content/audits/model-coverage-inventory.md)) to the **Universal 5-State Epistemic Audit Matrix** achieving **`0 / 17,985` (`0.0%`) `unfilled_gap`** (`10,247` `populated`, `2,131` `not_applicable`, `2,151` `undisclosed_proprietary` incl. post-`2023-03-01` commercial tech reports, `3,456` `unreported` with machine-readable `unreported_reason` codes); pruned `31` obsolete pre-upgrade fallback orphan sources & `1` duplicate Epoch compute row, aligned all `27` benchmark `saturation_status` flags & `15` family chronology dates; plus `arxiv` (`30` canonical papers enriched via **OpenAlex CC0** with `26/30` exact citation velocities); verified exact `0`-diff offline replay across all **`22 / 22` adapters** and `bun run ci` exit `0`.

- [x] **`P2.15`** `[THEORY]` **Validate Epochs 0–4 Discontinuities, 4-Factor Growth, 3-Stage Proliferation Lag & Biological Efficiency Baseline**
  - **Depends On**: `P2.03`, `P2.06`, `P2.07`, `P2.08`, `P2.09`, `P2.11`, `P2.13`, `P2.14`
  - **Target Files**: `content/eras/epoch-0-to-4-validation.md`, `data/observations/milestones.jsonl`
  - **Objective & Gate**: Query all Ring 1A data in SQLite; inspect real scaling slopes, RLVR/test-time-compute inflection vs. cost-per-task, Closed → Open-Weight → Consumer-Hardware lag curves, Academic vs. Industry share drop, and Biological ~20W/token efficiency gap. Record anomalies and refine `SPEC.md` if evidence surprises us.
  - **Completed**: `2026-12-25` — Built zero-dep deterministic SQLite statistical engine ([ring1a-analysis.ts](file:///Users/nikdelvin/Projects/ai-research/packages/cli/src/ring1a-analysis.ts), wired to `bun run analyze:ring1a [--json]`) + math unit tests ([ring1a-analysis.test.ts](file:///Users/nikdelvin/Projects/ai-research/packages/cli/test/ring1a-analysis.test.ts)), populated `28` primary-source-cited turning points in [milestones.jsonl](file:///Users/nikdelvin/Projects/ai-research/data/observations/milestones.jsonl) (`2017–2026`), and authored the 6-pillar empirical dossier [epoch-0-to-4-validation.md](file:///Users/nikdelvin/Projects/ai-research/content/eras/epoch-0-to-4-validation.md); passed **11-round adversarial zero-flaw convergence (`32 / 32` zero-defect probes + `22 / 22` exact `0`-diff offline adapter replay)** & Waves 1–5 Full-Inventory Zero-Gap recalibration (`Pass 3e + 4a–4h` mechanical invariants, `24,644` canonical rows, `1,199` deduplicated models, `9,223` deduplicated evals across `100` populated / `114` registered benchmarks & `490` evaluated models, **`0 / 17,985` `unfilled_gap`** & **`1,199/1,199` local `.md`** in [model-coverage-inventory.md](file:///Users/nikdelvin/Projects/ai-research/content/audits/model-coverage-inventory.md)); verified a two-stage Q2–Q3 2024 closed-frontier ECI acceleration (`Quandt-Andrews` peak `supF=32.50` at May 2024 `GPT-4o` $p_{\text{bonf}}\le 7.44\times 10^{-6}$; Chow `3.45×` at `o1` `+4.96 → +17.10 ECI/yr`, $p=1.05\times 10^{-6}$, within-regime `DW=1.25`; non-running-max quarterly H1-2024 $p_{\text{bonf}}\le 0.025$; corroborated by full `2019–2026` anchor-dated `METR v1.0`/`v1.1` $p\le 0.013$ vs. post-2022 `>=0.5m` smooth `168.8d` `v1.0 p50` $p=0.392$), quantified 4-factor OLS (`Model A n=54`, $R^2=0.921$: `+7.86 ECI/OOM FLOPs` + `+14.31 ECI/yr`; per-model `compute_agg` `Model B n=35`, $R^2=0.942$, bounded by `7.5%` closed / `29.7%` open FLOP disclosure across `291/291` ECI models), quantified post-launch saturation compression (`34.2 → 16.3 → 4.3` mo across `n=39` post-launch / `43` total saturated benchmarks out of `100` populated, revealing both the 2018–2019 `BERT`/`SQuAD 2.0`/`GLUE`/`SuperGLUE` 4–6 mo NLP burst and Epoch `4A` vs. `4B` divergence), uncovered a **Lag 1 U-curve** (`13.2 mo → 4.3–5.7 mo trough → 6.7–8.0 mo` in `2026`, gap `-5.56 → -16.17 ECI` / `-18.50` OSI, `+4.2–8.9 mo` Lag 2 / `9.3–14.7 mo` total through `ECI 155` under strict total-param `<=36B`/`<=125B` 4-bit envelopes), established `50k×–500k×` linguistic sample / `11.6M×` training-power / `33×–666×` `Terminal-Bench` multi-turn inference biological efficiency ratios, refined [SPEC.md](file:///Users/nikdelvin/Projects/ai-research/SPEC.md) (`v1.3.6-spec`) & [mechanisms.yaml](file:///Users/nikdelvin/Projects/ai-research/data/synthesis/mechanisms.yaml), appended `3` Ring 1A capstone findings to [findings.jsonl](file:///Users/nikdelvin/Projects/ai-research/data/synthesis/findings.jsonl) (`21` total), and verified `bun run ci` exit `0` — **Phase 2 (Ring 1A) 15 / 15 Complete, Zero-Gap Inventory Certified (`0 / 17,985`) & 11-Round Zero-Flaw Convergence Certified**.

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
  - **Objective & Gate**: Quantify real-time voice/video deepfake fraud, synthetic KYC/biometric bypass, automated spear-phishing scale, C2PA / Proof-of-Humanity verification taxes, and empirical diffusion of autonomous military drones, ISR, and compressed C2 human decision windows — connecting societal trust collapse and military escalation stability directly into Ring 3's Sovereign Defense Floor (`P7.03`).

- [ ] **`P4.32`** `[FORECAST]` **Register Pre-Registered Multi-Decade Forecast Set v1 (2027–2040+, Incl. 2027–2030 Equity, Credit, Security & Earnings Cycles)**
  - **Depends On**: `P2.15`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P4.11`, `P4.13`, `P4.14`, `P4.16`, `P4.21`, `P4.22`, `P4.23`, `P4.25`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`
  - **Target Files**: `data/audits/forecasts.jsonl`, `content/audits/preregistered-forecasts-v1.md`
  - **Objective & Gate**: Lock Git-SHA-anchored Brier-scored probabilistic forecasts across all 5 Macro-Regimes (A–E), computer-use reliability & indirect prompt-injection resilience, AI R&D/RSI proxies, supply-chain disruption & cyber/agentic insurability risk, **2027–2030 hyperscaler CapEx-revision/SPV-private-credit stress/equity-cycle drawdown vs. GPU-depreciation-breakeven outcomes**, and macroeconomic TFP alongside Metaculus and frontier-lab baselines (strictly academic research, non-investment-advice).

---

## Phase 5 — Ring 2B: Embodied AI, Robotics Scaling, Hardware SPOFs, Unemployment, and Repetitive-Workspace Replacement (9 Steps)

- [ ] **`P5.01`** `[DATA]` **Ingest IFR World Robotics Industrial Stock/Installations & Independent Humanoid Shipment Trackers (`2015–2026+`)**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/robotics-deployments.ts`, `data/robotics/deployments.jsonl`, `data/robotics/platforms.yaml`, `data/observations/sources.jsonl`
  - **Objective & Gate**: Populate global & country-level industrial robot installations (`603,307` in 2025; `5.079M` operational stock; China `59%`), robot density per 10,000 manufacturing workers, Amazon Robotics warehouse AMR fleet (`750k–1M+` vs. fulfillment headcount), and independent full-size humanoid shipment series (`~7k` in 2025 → `~38k` cumulative through Q3 2026 across `AgiBot`, `Unitree`, `Tesla`, `Figure`, `Agility`).

- [ ] **`P5.02`** `[DATA]` **Ingest Embodied AI & VLA Foundation Models, Teleop Data Scaling & Wave 3B Physical Telemetry**
  - **Depends On**: `P2.01`, `P3.13`
  - **Target Files**: `packages/pipeline/src/adapters/embodied-vla.ts`, `data/robotics/embodied-models.jsonl`, `content/robotics/embodied-ai-vla-and-moravec.md`
  - **Objective & Gate**: Catalog frontier Vision-Language-Action (VLA) and embodied models (`Physical Intelligence π0/π0.5`, `Google Gemini Robotics / RT-2`, `NVIDIA GR00T N1`, `Figure Helix`, `Tesla FSD/Optimus End-to-End VLA`, `AgiBot GO-1`, `OpenVLA`), contrasting real-world teleoperation data hours vs. sim-to-real transfer (`Isaac Sim`/`MuJoCo`), closed-loop control frequencies, human intervention rates, and **Moravec's Paradox 2.0** physical/tactile reliability ceilings parallel to Wave 3A desktop telemetry.

- [ ] **`P5.03`** `[EVIDENCE]` **Audit Humanoid OEM Manufacturing Claims (`Tesla Optimus 20k/week`) & Robotics Hardware Supply-Chain SPOFs**
  - **Depends On**: `P4.11`, `P5.01`, `P5.02`
  - **Target Files**: `data/robotics/platforms.yaml`, `data/audits/claim-audits.jsonl`, `data/geopolitics/supply-chokepoints.yaml`, `content/robotics/humanoid-scaling-and-optimus-audit.md`
  - **Objective & Gate**: Rigorous `Δ_hype` & physical-feasibility audit of Tesla's **20,000 Optimus robots/week (`~1.04M/yr`)** claim (`youtube.com/watch?v=-WLDlulHV-4` + SEC filings/earnings calls) vs. Fremont pilot reality and global industrial robotics output (`1.7×` all industrial robots on Earth combined), alongside `AgiBot`, `Unitree`, `Figure AI`, `Boston Dynamics Atlas`, `Agility Digit`, and `1X NEO` — auditing the 3 robotics hardware SPOFs (`ndfeb-rare-earth-magnets` China ~90% processing monopoly, `precision-robot-actuators` harmonic/planetary reducers, and `dexterous-tactile-hands` assembly/durability walls).

- [ ] **`P5.04`** `[DATA]` **Ingest Comparative Unemployment, Labor Participation & Repetitive-Sector Employment Series (`US / China / EU / Japan-Korea`)**
  - **Depends On**: `P2.01`, `P4.20`
  - **Target Files**: `packages/pipeline/src/adapters/labor-unemployment.ts`, `data/macro/macro-labor-series.jsonl`, `data/robotics/deployments.jsonl`
  - **Objective & Gate**: Pull longitudinal U-3/U-6 unemployment, prime-age employment-to-population ratios, and manufacturing/warehousing headcount & wages across **US** (FRED/BLS), **EU/Germany** (Eurostat/OECD), **China** (ILOSTAT/NBS), and **Japan/South Korea** (ILOSTAT/OECD) aligned with country-level IFR robot density per 10,000 workers.

- [ ] **`P5.05`** `[DATA]` **Ingest O*NET Physical Dexterity & Task-Routine Scores × BLS OEWS Occupational Employment (`8` Repetitive Sectors)**
  - **Depends On**: `P2.01`, `P5.04`
  - **Target Files**: `packages/pipeline/src/adapters/onet-oews.ts`, `data/robotics/occupation-exposure.jsonl`
  - **Objective & Gate**: Map O*NET manual/finger dexterity, unstructured-environment navigation, and routine-motion descriptors onto BLS OEWS employment and median wages across **8 repetitive-workspace sectors** (Automotive/Discrete Assembly, Warehousing/Fulfillment & Logistics, Food Prep & QSR, Agriculture/Harvesting, Commercial Cleaning/Janitorial, Construction/Trades, Retail Stocking/Checkout, Eldercare/Hospital Support) plus white-collar reference occupations.

- [ ] **`P5.06`** `[EVIDENCE]` **Compile Empirical Causal Econometrics of Robot Deployment vs. Employment & Wages (`Acemoglu–Restrepo`, `Dauth`, `Amazon`)**
  - **Depends On**: `P4.24`, `P5.01`, `P5.04`
  - **Target Files**: `data/observations/real-world-rcts.jsonl`, `data/observations/sources.jsonl`, `content/robotics/empirical-robot-employment-studies.md`
  - **Objective & Gate**: Synthesize peer-reviewed causal natural experiments and enterprise ground truth contrasting **US wage-arbitrage displacement** (Acemoglu & Restrepo *JPE* 2020), **German union/retraining absorption** (Dauth et al. *JEEA* 2021), **Japan/Korea aging labor-shortage pull**, and **Amazon fulfillment productivity** (labor-per-package compression vs. total warehouse headcount).

- [ ] **`P5.07`** `[THEORY]` **Model Robot-FTE Unit-Economics Breakeven & Human-in-Repetitive-Workspace Replacement S-Curves (`2026–2040+`)**
  - **Depends On**: `P5.02`, `P5.03`, `P5.05`, `P5.06`
  - **Target Files**: `data/robotics/occupation-exposure.jsonl`, `content/robotics/repetitive-workspace-replacement-curves.md`
  - **Objective & Gate**: Model full robot-FTE TCO (`BOM/ASP $20k–$50k`, actuator/hand maintenance, 3–5 yr depreciation, battery uptime, human teleop supervision `1:N`) against fully loaded human wages across **US/EU (`$35k–$75k/yr`)**, **Japan/Korea (`$25k–$45k/yr`)**, and **China/EM (`$8k–$18k/yr`)**, deriving explicit `low`/`mid`/`high` human replacement rate curves for 2030, 2035, and 2040 across all 8 repetitive sectors.

- [ ] **`P5.08`** `[THEORY]` **Synthesize Dual-Front Automation Shock: White-Collar Cognitive Agents + Blue-Collar Physical Robotics → Unemployment & Fiscal Equilibrium**
  - **Depends On**: `P4.23`, `P5.04`, `P5.07`
  - **Target Files**: `content/robotics/dual-front-unemployment-synthesis.md`, `data/registries/blockers.yaml`
  - **Objective & Gate**: Couple cognitive white-collar displacement (`P4.23`) with physical repetitive-workspace replacement (`P5.07`) to evaluate economy-wide U-3/U-6 unemployment trajectories, reallocation dead-ends when both entry-level white-collar and routine manual jobs compress simultaneously, demographic shortage offsets in China/Japan/EU, and OECD labor-tax fiscal cliffs.

- [ ] **`P5.09`** `[FORECAST]` **Register Pre-Registered Robotics Scaling, Unemployment & Workspace-Replacement Forecast Set (`2027–2040+`)**
  - **Depends On**: `P4.32`, `P5.03`, `P5.07`, `P5.08`
  - **Target Files**: `data/audits/forecasts.jsonl`, `content/robotics/preregistered-robotics-forecasts.md`
  - **Objective & Gate**: Lock Git-SHA-anchored Brier-scored forecasts on Tesla Optimus annual production vs. `20k/week`, global humanoid shipment milestones (`>100k`, `>1M`), autonomous multi-shift factory uptime without teleop, sector-level repetitive-workspace replacement rates, and comparative US/EU/China/Japan unemployment trajectories.

---

## Phase 6 — Ring 3B: *Figures Behind* — Documentary Psychobiography, Worldview Evolution, Governance Forensics, and Power Networks (6 Steps)

- [ ] **`P6.01`** `[DOSSIER]` **Author Foundational Scientists & Frontier AI Lab Founders Dossiers (Cohorts 1–2)**
  - **Depends On**: `P2.15`, `P4.01`
  - **Target Files**: `data/people/figures.yaml`, `data/observations/sources.jsonl`, `content/people/cohort-1-2-scientists-and-ai-founders.md`
  - **Objective & Gate**: Primary-source documentary psychobiographies (Goldwater-Rule compliant) tracing formative background, intellectual lineage, personal growth, and decision styles of Cohorts 1–2 (`Hinton`, `Bengio`, `LeCun`, `Schmidhuber`, `Vaswani`, `Shazeer`, `Sutskever`, `Schulman`, `Karpathy`, `Fei-Fei Li`, `Sutton`; `Altman`, `Brockman`, `Murati`, `Dario & Daniela Amodei`, `Hassabis`, `Legg`, `Zuckerberg`, `Liang Wenfeng`, `Mensch`, `Musk`, `Suleyman`).

- [ ] **`P6.02`** `[DOSSIER]` **Author Robotics Leaders & Hardware SPOF Stewards Dossiers (Cohorts 3–4)**
  - **Depends On**: `P4.11`, `P5.03`, `P6.01`
  - **Target Files**: `data/people/figures.yaml`, `data/observations/sources.jsonl`, `content/people/cohort-3-4-robotics-and-hardware-stewards.md`
  - **Objective & Gate**: Primary-source biographical & institutional-stewardship dossiers for Cohorts 3–4: Robotics Leaders (`Musk`, `Adcock`, `Wang Xingxing`, `Peng Zhihui`, `Raibert`, `Levine`, `Hausman`, `Børnich`) and Hardware/Silicon SPOF Stewards (`Jensen Huang`, `Morris Chang`, `C.C. Wei`, `Fouquet`/`Wennink`, `Hock Tan`, `Lisa Su`, `Ren Zhengfei`, `Chey Tae-won`).

- [ ] **`P6.03`** `[DOSSIER]` **Author Hyperscaler Allocators, Private-Credit/VC Brokers & Institutional Policy Architects Dossiers (Cohorts 5–7)**
  - **Depends On**: `P4.16`, `P4.17`, `P6.01`
  - **Target Files**: `data/people/figures.yaml`, `data/observations/sources.jsonl`, `content/people/cohort-5-7-capital-and-policy-brokers.md`
  - **Objective & Gate**: Document capital-allocation philosophy, voting-control incentives, and institutional governance roles of Cohorts 5–7: Hyperscalers (`Nadella`, `Pichai`, `Jassy`, `Ellison`, `Masayoshi Son`), Private-Credit/VC Brokers (`Ostrover`, `Rowan`, `Hoffman`, `Thiel`, `Andreessen`, `Khosla`, `Friedman`/`Gross`), and key Safety/Export-Control/Antitrust institutional architects.

- [ ] **`P6.04`** `[EVIDENCE]` **Build Interpersonal Lineage, Co-Founder, Boardroom-Schism & Capital Network Graph (`relationships.jsonl`)**
  - **Depends On**: `P6.01`, `P6.02`, `P6.03`
  - **Target Files**: `data/people/relationships.jsonl`, `data/observations/sources.jsonl`, `content/people/mentor-lineages-and-lab-schisms.md`
  - **Objective & Gate**: Populate primary-cited directed/typed network edges mapping academic mentor→protégé trees (`Hinton → Sutskever/LeCun`), the OpenAI→Anthropic/SSI/Thinking Machines/xAI diaspora, Tesla→Figure/OpenAI talent flows, and verified boardroom/litigation fault lines (Nov-2023 OpenAI crisis, Musk v. OpenAI, hyperscaler board observer structures).

- [ ] **`P6.05`** `[AUDIT]` **Audit Longitudinal Worldview Evolution, Personal-Growth Turning Points & Stated-vs-Revealed-Preference Ledger (`stance-shifts.jsonl`)**
  - **Depends On**: `P4.17`, `P4.25`, `P6.04`
  - **Target Files**: `data/people/stance-shifts.jsonl`, `data/observations/sources.jsonl`, `content/people/worldview-evolution-and-revealed-preferences.md`
  - **Objective & Gate**: Audit dated primary-source shifts across `open_vs_closed_weights`, `nonprofit_vs_forprofit`, `safety_vs_speed`, `china_export_controls`, `robotics_timelines`, `labor_displacement`, and `regulatory_posture` — distinguishing transparent personal/scientific updates (e.g., `Hinton`/`Bengio` post-2023 risk reassessments) from strategic revealed-preference reversals (governance conversions, voting control, insider liquidity).

- [ ] **`P6.06`** `[THEORY]` **Synthesize Individual Agency vs. Structural Determinism Across Frontier AI, Robotics & Capital Markets**
  - **Depends On**: `P6.04`, `P6.05`
  - **Target Files**: `content/people/agency-vs-structure-synthesis.md`
  - **Objective & Gate**: Rigorously test where individual founder conviction, governance control, and interpersonal schisms causally altered AI/robotics/supply-chain trajectories (e.g., CUDA bet, TSMC pure-play trust, DeepSeek self-funded research culture, Anthropic RSP split) vs. where scaling laws, physics, and credit cycles constrained all actors symmetrically.

---

## Phase 7 — Ring 3 Long-Durée History / Geopolitics / China Stack and Reproducible Python / Quarto 7-Paper Monograph Suite (20 Steps)

- [ ] **`P7.01`** `[DATA]` **Ingest Jordà–Schularick–Taylor Macrohistory, Maddison Project & IMF Global Debt**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/jst-maddison-imf.ts`, `data/history/sovereign-macro.jsonl`
  - **Objective & Gate**: Populate 1870–Present sovereign debt/GDP, interest-service ratios, real long rates, and financial crisis indicators across major economies to contrast 1999 vs. 2026+ fiscal headroom.

- [ ] **`P7.02`** `[DATA]` **Ingest UN World Population Prospects & OECD Revenue Statistics**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/un-oecd.ts`, `data/history/demographics-fiscal.jsonl`
  - **Objective & Gate**: Ingest working-age population shrinkage (China, EU, Japan, Korea, US vs. Global South) alongside OECD 60–75% labor/payroll tax revenue shares.

- [ ] **`P7.03`** `[DATA]` **Ingest SIPRI Military Expenditure & Sovereign AI Defense Budgets**
  - **Depends On**: `P2.01`
  - **Target Files**: `packages/pipeline/src/adapters/sipri-defense.ts`, `data/geopolitics/defense-budgets.jsonl`
  - **Objective & Gate**: Pull 1949–Present defense budgets and sovereign compute/DARPA allocations to compute the **Sovereign Defense Floor Ratio** vs. private frontier CapEx.

- [ ] **`P7.04`** `[EVIDENCE]` **China's Parallel Sovereign AI, Domestic Silicon (`Huawei Ascend`/`SMIC`/`CXMT`) & Open-Weight Margin Weapon**
  - **Depends On**: `P2.15`, `P4.09`, `P7.03`
  - **Target Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/geopolitics/defense-budgets.jsonl`, `content/macro/china-sovereign-silicon-open-weight-weapon.md`
  - **Objective & Gate**: Audit China's domestic semiconductor self-sufficiency (`SMIC` DUV multi-patterning & domestic EUV R&D, `Huawei Ascend 910C/920` + `CloudMatrix`, `CXMT` HBM, `SMEE`) alongside frontier open-weight ecosystems (`DeepSeek`, `Qwen`, `Kimi`, `GLM`) to test: (1) whether US export controls retard or accelerate an independent non-Western stack, and (2) whether permissive high-efficiency open weights systematically compress Western closed-API margins needed to service trillion-dollar US hyperscaler CapEx.

- [ ] **`P7.05`** `[DATA]` **Ingest Penn World Table TFP, FDA Novel Approvals, USPTO Patents & USGS Critical Minerals**
  - **Depends On**: `P2.01`, `P2.02`
  - **Target Files**: `packages/pipeline/src/adapters/metascience-minerals.ts`, `data/history/metascience-tfp.jsonl`, `data/geopolitics/supply-chokepoints.yaml`
  - **Objective & Gate**: Build longitudinal metascience R&D productivity ground truth (TFP, FDA NMEs, CD-index disruptiveness, academic frontier share) and refresh critical-mineral concentration metrics (incl. NdFeB rare earths).

- [ ] **`P7.06`** `[THEORY]` **Validate Long-Durée Cycles, Sovereign Defense Floor, China Parallel Stack, Military/Escalation Security, Apprenticeship Cliff & Metascience TFP**
  - **Depends On**: `P4.11`, `P4.31`, `P7.01`, `P7.02`, `P7.03`, `P7.04`, `P7.05`
  - **Target Files**: `content/macro/long-duree-geopolitics-and-metascience.md`
  - **Objective & Gate**: Synthesize Ring 3 empirical evidence: Kondratiev/Perez installation vs. deployment, sovereign debt × demographic × labor-tax collision, Sovereign Defense Floor & autonomous military C2 escalation vs. Taiwan/EUV/Zeiss/Ajinomoto SPOF kinetic shock, China's parallel stack & open-weight margin compression, Apprenticeship Cliff, and declining human R&D yield.

- [ ] **`P7.07`** `[INFRA]` **Bootstrap Isolated Python (`uv` + DuckDB/Polars + PyMC/ArviZ + Quarto) Analysis Layer**
  - **Depends On**: `P1.01`, `P2.15`, `P3.11`, `P4.32`, `P5.09`, `P6.06`, `P7.06`
  - **Target Files**: `analysis/pyproject.toml`, `analysis/common.py`, `analysis/README.md`
  - **Objective & Gate**: Install `uv` + reproducible Python lockfile reading strictly from `dist/parquet/*.parquet` and `dist/ai-research.sqlite`, with smoke tests verifying zero mutation of `data/`.

- [ ] **`P7.08`** `[STATS]` **Implement Bayesian IRT Latent Capability & Structural-Break Changepoint Models**
  - **Depends On**: `P7.07`
  - **Target Files**: `analysis/irt_capability.py`, `analysis/figures/fig1_*`
  - **Objective & Gate**: Run seeded PyMC/ArviZ 2PL IRT (extending Epoch ECI with 95% CrI, R-hat < 1.01) and piecewise structural-break/Chow tests testing whether RLVR/Epoch 4 bent the latent progress slope.

- [ ] **`P7.09`** `[STATS]` **Implement 4-Factor Growth Accounting, Biological Baseline & Compute-Normalized Pareto Models**
  - **Depends On**: `P7.07`, `P7.08`
  - **Target Files**: `analysis/growth_accounting.py`, `analysis/figures/fig2_*`
  - **Objective & Gate**: Decompose latent capability growth across Compute × Algorithms × Data × Test-Time Compute, compute ARC-AGI/SWE compute-normalized frontiers, 3-stage proliferation lags, and biological ~20W/sample-efficiency ratios.

- [ ] **`P7.10`** `[STATS]` **Implement Per-Field Token × Formalization × RLVR Mixed-Effects Variance Decomposition**
  - **Depends On**: `P7.07`, `P3.11`
  - **Target Files**: `analysis/domain_variance.py`, `analysis/figures/fig3_*`
  - **Objective & Gate**: Fit hierarchical mixed-effects regressions with `tokens_low`/`mid`/`high` sensitivity sweeps testing partial variance explained by token stock vs. formalization vs. RLVR verifiability vs. contamination.

- [ ] **`P7.11`** `[STATS]` **Implement CapEx/GDP Cliometrics, Shiller CAPE/Equity Cycles, SPV & Private-Credit Reconsolidation, Empirical GPU Depreciation & Automation-Demand Simulations**
  - **Depends On**: `P7.07`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.21`, `P4.22`, `P4.23`, `P7.06`
  - **Target Files**: `analysis/bubble_cliometrics.py`, `analysis/figures/fig4_*`
  - **Objective & Gate**: Generate quantitative comparative figures overlaying AI CapEx % GDP, re-consolidated SPV & private-credit contagion leverage, empirical GPU spot-price salvage decay, customer-concentration stress (NVIDIA top-5), Shiller CAPE & S&P 500 concentration cycles, quarterly CapEx-reaction sentiment, depreciation breakeven curves, JST sovereign debt headroom, and 3-equilibrium labor-demand sensitivity bounds.

- [ ] **`P7.12`** `[STATS]` **Implement Selective Reporting Bias, `Δ_hype`, RCT Gap, Security-Audit Metrics & Brier/Log-Loss Calibration Suite**
  - **Depends On**: `P7.07`, `P4.24`, `P4.25`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`, `P4.32`, `P5.09`
  - **Target Files**: `analysis/bias_and_brier.py`, `analysis/figures/fig5_*`
  - **Objective & Gate**: Compute File-Drawer Reporting Bias indices, funnel-plot asymmetry tests for `self_reported` vs. `independent` evals, RCT reality gaps, quantitative AI security-domain vulnerability/mitigation scorecards, and proper Brier/log-loss scoring pipelines.

- [ ] **`P7.13`** `[STATS]` **Implement Robotics Unit-Economics Breakeven, 8-Sector Replacement S-Curves & Dual-Front Unemployment Simulations**
  - **Depends On**: `P7.07`, `P5.01`, `P5.04`, `P5.05`, `P5.07`, `P5.08`, `P7.02`
  - **Target Files**: `analysis/robotics_labor.py`, `analysis/figures/fig6_*`
  - **Objective & Gate**: Fit IFR industrial + humanoid adoption curves, compute Monte Carlo robot-FTE TCO vs. regional wage breakeven bands across US/China/EU/Japan-Korea, generate 8-sector O*NET replacement S-curves (`2026–2040+`), and simulate dual-front (cognitive + physical) U-3/U-6 unemployment and labor-tax sensitivity trajectories.

- [ ] **`P7.14`** `[STATS]` **Implement Power-Network Centrality, Mentor-Diaspora Cascades & Stated-vs-Revealed-Preference Quantitative Analysis**
  - **Depends On**: `P7.07`, `P6.04`, `P6.05`, `P6.06`
  - **Target Files**: `analysis/figures_network.py`, `analysis/figures/fig7_*`
  - **Objective & Gate**: Compute graph centrality, bridging-brokerage scores, lab-schism cascades, cohort voting-control concentration, and longitudinal stated-vs-revealed stance alignment metrics from `key_figures`, `figure_relationships`, and `figure_stance_shifts`.

- [ ] **`P7.15`** `[PAPER]` **Draft & Compile Paper I (*Capability Epochs, 4-Factor Growth & Compute-Normalized Progress*)**
  - **Depends On**: `P7.08`, `P7.09`
  - **Target Files**: `manuscript/paper-1-epochs-scaling/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript with PRISMA-AI flow, reproducible vector PDF/SVG figures, LaTeX tables, and explicit Limitations & Threats to Validity.

- [ ] **`P7.16`** `[PAPER]` **Draft & Compile Paper II (*Global Training Data Universe, Scientific Field Token Budgets, Copyright Moats & Wave 3 Telemetry*)**
  - **Depends On**: `P7.10`, `P3.10`, `P3.12`, `P3.13`
  - **Target Files**: `manuscript/paper-2-training-data-fields/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript covering OpenAlex/CORE 16,260/Scolary/SWH/Common Crawl/Open Corpora/E1–E5 ledger, copyright litigation & licensing moats, Top-5 fields, AI-Slopification, and Wave 3 computer-use telemetry.

- [ ] **`P7.17`** `[PAPER]` **Draft & Compile Paper III (*Physical Infrastructure, Forensic SPVs/Private Credit, Empirical GPU Depreciation, Tech-Bubble Cliometrics & Automation-Demand Paradox*)**
  - **Depends On**: `P7.11`, `P4.17`
  - **Target Files**: `manuscript/paper-3-infra-debt-bubbles/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript synthesizing data-center GW/grid queues, 19-node hardware SPOF DAG, SEC XBRL debt/SPVs/private-credit contagion, reverse-acquihire/SBC governance forensics, empirical GPU spot-price depreciation, 1840–2025 bubble cliometrics, and macroeconomic demand equilibria.

- [ ] **`P7.18`** `[PAPER]` **Draft & Compile Paper IV (*Long-Durée Cycles, Geopolitics, China Parallel Stack & Metascience*) & Paper V (*Validity, AI Security Pillar, Bottlenecks & 2025–2040+ Trajectories*)**
  - **Depends On**: `P7.04`, `P7.06`, `P7.11`, `P7.12`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`
  - **Target Files**: `manuscript/paper-4-history-geopolitics-tfp/`, `manuscript/paper-5-validity-trajectories/`
  - **Objective & Gate**: Complete Papers IV & V unifying Ring 3 secular cycles, autonomous military/escalation dynamics & China parallel silicon/open-weight margin dynamics with Ring 4 claim audits, the 6-part AI Security Pillar, 13 bottlenecks, 5 competing regimes (A–E), bidirectional falsification tables, and pre-registered forecasts.

- [ ] **`P7.19`** `[PAPER]` **Draft & Compile Paper VI (*Embodied AI, Robotics Scaling, Unemployment Dynamics & Repetitive-Workspace Labor Replacement*)**
  - **Depends On**: `P5.03`, `P5.07`, `P5.08`, `P5.09`, `P7.13`
  - **Target Files**: `manuscript/paper-6-robotics-labor-replacement/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript uniting IFR industrial ground truth vs. humanoid hype (`Tesla Optimus 20k/week` audit), VLA & Wave 3B teleop bottlenecks, robotics hardware SPOFs (NdFeB magnets, actuators, tactile hands), 4-region comparative unemployment & O*NET 8-sector replacement curves (`2026–2040+`), and Dual-Front cognitive + physical automation equilibria.

- [ ] **`P7.20`** `[PAPER]` **Draft & Compile Paper VII (*Figures Behind: Biographies, Documentary Psychobiography, Worldview Evolution, Governance Forensics & Power Networks*)**
  - **Depends On**: `P6.01`, `P6.02`, `P6.03`, `P6.04`, `P6.05`, `P6.06`, `P7.14`
  - **Target Files**: `manuscript/paper-7-figures-behind/`
  - **Objective & Gate**: Full Quarto/LaTeX manuscript adhering strictly to Goldwater-Rule documentary psychobiography and revealed-preference forensics across all 7 decision-maker cohorts, synthesizing mentor/diaspora lineages, boardroom schisms, longitudinal worldview shifts, founder voting-control governance, and agency-vs-structure empirical evidence.

- [ ] **`P7.21`** `[STATS]` **Implement Cross-Ring Coupled Feedback-Loop Model, Meta-Analytic Effect Synthesis & Joint Regime A–E Posterior Engine**
  - **Depends On**: `P7.08`, `P7.09`, `P7.10`, `P7.11`, `P7.12`, `P7.13`, `P7.14`, `P7.15`, `P7.16`, `P7.17`, `P7.18`, `P7.19`, `P7.20`
  - **Target Files**: `analysis/cross_domain_synthesis.py`, `analysis/figures/fig8_*`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`
  - **Objective & Gate**: Quantitatively couple empirical outputs across all 7 papers (capabilities, data exhaustion, CapEx/SPVs, robotics/unemployment, geopolitics/China stack, key-figure governance, and security/validity), compute cross-ring feedback-loop sensitivities, finalize the complete `E1–E5` living findings & falsified-myths ledger (`findings.jsonl`), and estimate joint Bayesian Regime A–E posterior odds with explicit sensitivity sweeps.

- [ ] **`P7.22`** `[PAPER]` **Draft & Compile Paper VIII (*Cross-Domain Epilogue: Coupled Feedback Loops, Scientific Breakthroughs & the Unified Verdict on 2017–2040+ AI*)**
  - **Depends On**: `P7.15`, `P7.16`, `P7.17`, `P7.18`, `P7.19`, `P7.20`, `P7.21`
  - **Target Files**: `manuscript/paper-8-cross-domain-synthesis/`, `content/synthesis/cross-domain-epilogue.md`
  - **Objective & Gate**: Full flagship capstone Quarto/LaTeX epilogue manuscript uniting all 7 monographs into one coherent scientific verdict: confirmed empirical laws, major cross-domain breakthroughs and paradoxes, conventional myths refuted by audited data, coupled feedback-loop architecture, joint Regime A–E probabilities, and pre-registered 2027–2040+ falsification checkpoints.

---

## Phase 8 — 10-Lens Interactive Observatory, Revalidation, and Public Release Gate (14 Steps)

- [ ] **`P8.01`** `[UI]` **Scaffold Astro Starlight + React 19 Interactive Observatory (`apps/playground/`)**
  - **Depends On**: `P1.01`, `P2.15`
  - **Target Files**: `apps/playground/`
  - **Objective & Gate**: Static-deployable Astro Starlight + React 19 + Tailwind shell reading pre-compiled `dist/views/*.json` and `content/` collections with zero backend runtime dependency.

- [ ] **`P8.02`** `[UI]` **Build Lens 1 — Progress, Epochs & 4-Factor Growth Explorer**
  - **Depends On**: `P8.01`, `P7.08`, `P7.09`
  - **Target Files**: `apps/playground/src/features/progress/`
  - **Objective & Gate**: Interactive Bayesian IRT capability curves (95% CrI), epoch structural-break markers, METR 50%/80% time horizons, saturation waves, and biological baseline comparison.

- [ ] **`P8.03`** `[UI]` **Build Lens 2 — Model Lineage Tree & Side-by-Side Diff**
  - **Depends On**: `P8.01`, `P4.01`, `P4.02`
  - **Target Files**: `apps/playground/src/features/lineage/`
  - **Objective & Gate**: Interactive 2017–2026+ genealogy tree + URL-synced side-by-side comparison of architecture, active/total params, effective context, openness, and harness-matched evals.

- [ ] **`P8.04`** `[UI]` **Build Lens 3 — Economics, Compute-Normalized Pareto & 3-Stage Proliferation Lag**
  - **Depends On**: `P8.01`, `P2.06`, `P2.09`
  - **Target Files**: `apps/playground/src/features/economics/`
  - **Objective & Gate**: Score vs. `$/task` & FLOPs/task frontiers, Cost-for-Constant-Capability deflation, blended `$/M` vs. throughput/TTFT, and Closed → Open → Consumer-Hardware proliferation lag.

- [ ] **`P8.05`** `[UI]` **Build Lens 4 — Primary Source & Unified Timeline Reader**
  - **Depends On**: `P8.01`, `P2.14`
  - **Target Files**: `apps/playground/src/features/timeline/`
  - **Objective & Gate**: Searchable, filterable timeline uniting papers, open model cards, proprietary blog digests, court dockets, SEC filings, and milestones linked to models, fields, figures, and blockers.

- [ ] **`P8.06`** `[UI]` **Build Lens 5 — Training Data Universe, Copyright Moats, CORE/Scolary Explorer & Scientific Field Atlas**
  - **Depends On**: `P8.01`, `P3.10`, `P3.11`, `P3.12`, `P3.13`
  - **Target Files**: `apps/playground/src/features/corpora/`
  - **Objective & Gate**: Wave 1–3 visualizer, searchable CORE 16,260 & Scolary sub-provider tables, open-corpus treemaps, E1–E5 usage evidence & copyright litigation moat tracker, AI-Slopification/bot-traffic trends, and Field Token × Formalization × RLVR quadrant plots.

- [ ] **`P8.07`** `[UI]` **Build Lens 6 — Infrastructure, SPOF Supply Chain, Forensic SPVs/Private Credit/Equity Cycles, China Parallel Stack & Long-Durée Geopolitics**
  - **Depends On**: `P8.01`, `P4.11`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.17`, `P4.22`, `P4.23`, `P7.04`, `P7.06`
  - **Target Files**: `apps/playground/src/features/macro/`
  - **Objective & Gate**: Interactive sub-tabs: (a) Data Centers, Grid Queues & 19-Node Hardware SPOF DAG, (b) Re-Consolidated SPV/Private-Credit Ledger, Circular Financing Graph, Empirical GPU Spot-Price Salvage Decay, Reverse-Acquihire/SBC Forensics, NVIDIA Customer Concentration, Quarterly Shareholder CapEx-Reaction, Shiller CAPE & 1840–2025 Bubble Overlay, (c) Long-Durée Debt/Demographics/Defense Floor, China Parallel Silicon/Open-Weight Margin Stack & Metascience TFP.

- [ ] **`P8.08`** `[UI]` **Build Lens 7 — 13 Structural Bottlenecks, 6-Domain AI Security Matrix, 5-Regime Trajectories (2025–2040+) & Lab Claim Reality-Check**
  - **Depends On**: `P8.01`, `P4.25`, `P4.26`, `P4.27`, `P4.28`, `P4.29`, `P4.30`, `P4.31`, `P4.32`, `P7.12`
  - **Target Files**: `apps/playground/src/features/trajectories/`
  - **Objective & Gate**: Interactive 13-blocker tracker, 6-domain AI Security & Threat Audit matrix (`security-audits.jsonl`), 5-Regime (A–E) bidirectional falsification scorecard, `Δ_hype` & Selective Reporting Bias dashboard, and Brier-scored Forecast Calibration leaderboard (including 2027–2030 equity/credit/security/CapEx-cycle & robotics forecasts).

- [ ] **`P8.09`** `[UI]` **Build Lens 8 — Robotics, Embodied AI & Repetitive-Workspace Replacement Atlas**
  - **Depends On**: `P8.01`, `P5.03`, `P5.07`, `P5.08`, `P5.09`, `P7.13`
  - **Target Files**: `apps/playground/src/features/robotics/`
  - **Objective & Gate**: Interactive IFR industrial vs. humanoid scaling comparator (highlighting Tesla Optimus `20k/week` vs. audited shipments & robotics hardware SPOFs), VLA teleop-data tracker, interactive robot-FTE TCO vs. regional wage breakeven calculator (`US/China/EU/Japan-Korea`), 8-sector O*NET replacement S-curve explorer, and Dual-Front unemployment scenario simulator.

- [ ] **`P8.10`** `[UI]` **Build Lens 9 — *Figures Behind*: Biographies, Worldview Shifts & Power/Schism Network**
  - **Depends On**: `P8.01`, `P6.04`, `P6.05`, `P6.06`, `P7.14`
  - **Target Files**: `apps/playground/src/features/people/`
  - **Objective & Gate**: Interactive force-directed mentor/co-founder/boardroom-schism & capital-brokerage network graph across all 7 decision-maker cohorts, searchable documentary psychobiography dossiers, and longitudinal stated-vs-revealed-preference stance-shift timeline.

- [ ] **`P8.11`** `[UI]` **Build Lens 10 — Executive Cross-Domain Synthesis, Causal Feedback-Loop Graph & Master Findings Ledger (*Paper VIII*)**
  - **Depends On**: `P8.01`, `P7.21`, `P7.22`
  - **Target Files**: `apps/playground/src/features/synthesis/`
  - **Objective & Gate**: Interactive cross-ring feedback-loop DAG (`cross_ring_mechanisms`), filterable `E1–E5` Breakthroughs, Empirical Laws, Paradoxes & Falsified Myths scorecard (`v_synthesis_findings`), and joint Regime A–E Bayesian posterior breakdown linking back to Lenses 1–9 and Papers I–VIII.

- [ ] **`P8.12`** `[CLI]` **Expand Analytical CLI Commands (`diff`, `corpus-stats`, `macro-audit`, `audit-claims`, `score-forecasts`, `synthesis`)**
  - **Depends On**: `P2.15`, `P3.11`, `P4.21`, `P4.25`, `P4.32`, `P5.09`, `P6.05`, `P7.21`
  - **Target Files**: `packages/cli/src/commands/*.ts`, `packages/cli/src/index.ts`
  - **Objective & Gate**: Deliver all terminal research inspection commands specified in `SPEC.md` §15.2 (including robotics, key-figure, and `bun run synthesis` Paper VIII summaries) with deterministic unit tests.

- [ ] **`P8.13`** `[AUDIT]` **End-to-End Red-Team Peer Review, Full Revalidation & Clean-Room Reproducibility Audit**
  - **Depends On**: `P7.15`, `P7.16`, `P7.17`, `P7.18`, `P7.19`, `P7.20`, `P7.22`, `P8.10`, `P8.11`, `P8.12`
  - **Target Files**: All `data/`, `content/`, `analysis/`, `manuscript/`, `apps/playground/`
  - **Objective & Gate**: Fresh clean-room clone passes `bun run ci`, Python `analysis/` reproduces every figure identically across all 8 papers, strict copyright/metadata-only/anti-contamination/Goldwater-Rule audit passes with 0 violations, and all `ATTRIBUTION.md` entries are verified.

- [ ] **`P8.14`** `[RELEASE]` **Pre-Public Release Gate: History Squash, Private → Public Flip, Static Deploy & Zenodo `v1.0.0` DOI**
  - **Depends On**: `P8.13`
  - **Target Files**: Git repository & release tag `v1.0.0`
  - **Objective & Gate**: Squash private development history into a single clean release commit, scan full tree for zero secrets or raw third-party blobs, switch `nikdelvin/ai-research` from `PRIVATE` to `PUBLIC`, deploy static observatory (Cloudflare Pages / GitHub Pages), and mint persistent Zenodo `v1.0.0` DOI.
