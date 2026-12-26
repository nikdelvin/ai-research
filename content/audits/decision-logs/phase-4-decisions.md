# Phase 4 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `13` across `3` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase 4 execution is recorded here with all options considered, the auto-selected `(Recommended)` choice, and its scientific rationale. Reply on the Phase 4 Gmail thread with `OVERRIDE <STEP_ID>: <instruction>` or `REDO <STEP_ID>` to revise any choice.

## `P4.01` (4 decisions)

### P4.01-Q1: Dossier path naming convention
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `easy`
- **Question**: Should Wave A Tier-1 model dossier filenames match canonical models.yaml IDs 1:1 (content/models/<org_id>/<model_slug>.md) or use shortened human names (e.g. gpt-4.md, llama-1.md)?
- **Options Considered**:
  - (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md) **[CHOSEN]**
  - Shortened display slugs (e.g., gpt-4.md, llama-1.md, mixtral.md)
- **Chosen Option**: (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md)
- **Rationale**: Preserves exact 1:1 joinability with SQLite models.id, avoids future slug collisions across Wave B variants (gpt-4o, gpt-4-turbo, llama-3.1-405b, claude-4), and simplifies automated link/inventory validation in Phase 4 Convergence Wave 4.
- **Affected Files**: `content/models/google-deepmind/transformer-2017.md`, `content/models/google-deepmind/bert-large.md`, `content/models/openai/gpt-2-xl.md`, `content/models/openai/gpt-3-175b.md`, `content/models/google-deepmind/chinchilla-70b.md`, `content/models/openai/gpt-3.5-turbo.md`, `content/models/meta-ai/llama-1-65b.md`, `content/models/openai/gpt-4-0314.md`, `content/models/eleutherai/pythia-12b.md`, `content/models/mistral-ai/mixtral-8x7b.md`

### P4.01-Q2: Model dossiers comparative index
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.01 add a comparative index README under content/models/README.md linking all 10 Wave A dossiers and listing queued Wave 1 audit flags, or write strictly the 10 individual model files?
- **Options Considered**:
  - (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest **[CHOSEN]**
  - Write strictly the 10 individual <org>/<model>.md files with no index
- **Chosen Option**: (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest
- **Rationale**: Provides instant cross-era comparability (FLOP, MFU, tok/param, ECI, E1-E4, citation velocity) and a durable checklist of the 5 data-reconciliation flags discovered during Stage 3 inspection without creating empty Wave B stub files.
- **Affected Files**: `content/models/README.md`

### P4.01-Q3: Handling upstream Phase 2/3 discrepancies discovered during audit
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `moderate`
- **Question**: P4.01 uncovered 5 upstream discrepancies (GPT-3 0.238T vs 0.300T tokens, duplicate bench/math [level-5] vs bench/math-level-5 IDs, GPT-3 MMLU source_id attribution, Google Brain merger HQ label, and coarse Epoch 0 corpus taxonomy). Should P4.01 mutate Phase 2/3 canonical rows now or document them explicitly and defer adapter-safe fixes to Phase 4 Wave 1 Convergence?
- **Options Considered**:
  - (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1 **[CHOSEN]**
  - Patch compute.jsonl, evals.jsonl, and orgs.yaml directly inside P4.01
- **Chosen Option**: (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1
- **Rationale**: Ad-hoc edits to adapter-owned Phase 2/3 tables inside a [DOSSIER] step would break 33/33 zero-diff offline adapter replays and certified 0-gap Phase 2/3 inventories. Explicit in-dossier flagging ensures zero silent error propagation while preserving clean wave-scoped remediation.
- **Affected Files**: `content/models/README.md`, `content/models/openai/gpt-3-175b.md`, `content/models/openai/gpt-2-xl.md`, `content/models/eleutherai/pythia-12b.md`, `content/models/mistral-ai/mixtral-8x7b.md`, `content/models/google-deepmind/transformer-2017.md`, `content/models/google-deepmind/bert-large.md`

### P4.01-Q4: Synthesis ledger update and uniform dossier structure
- **Recorded**: `2026-12-26T04:20:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.01 enforce a standardized 7-8 section epistemic dossier schema and append a verified cross-model empirical law to data/synthesis/findings.jsonl?
- **Options Considered**:
  - (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl **[CHOSEN]**
  - Free-form per-model essays with no synthesis ledger entry
- **Chosen Option**: (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl
- **Rationale**: Standardized sections guarantee consistent coverage of architecture, compute/MFU, E1-E4 provenance, release-vs-independent evals, harness/snapshot caveats, and counter-evidence across Wave A and upcoming Wave B (P4.02); appending the synthesis finding directly feeds Paper VIII and Lens 10.
- **Affected Files**: `data/synthesis/findings.jsonl`, `content/models/README.md`

## `P4.02` (4 decisions)

### P4.02-Q1: Wave B canonical scope vs. '+ latest frontier' phrase in ROADMAP.md
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.02 author strictly the 12 canonical Wave B Tier-1 models from data/registries/models.yaml (completing 22/22 Tier-1 coverage) while embedding 2025-2026 Tier-2 frontier successor lineage notes and a Frontier Bridge table in content/models/README.md, or mint ad-hoc Tier-2 dossiers outside models.yaml?
- **Options Considered**:
  - (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md **[CHOSEN]**
  - Mint ad-hoc dossiers for selected Tier-2 frontier models outside data/registries/models.yaml
- **Chosen Option**: (Recommended) Author strictly the 12/12 canonical Tier-1 Wave B models from data/registries/models.yaml (1:1 path naming) + 2025-2026 Tier-2 Frontier Successor Bridge in README.md
- **Rationale**: Preserves P4.01-Q1's exact 1:1 models.yaml path contract (22/22 Tier-1 complete), avoids arbitrary selection across 1,177 Tier-2 rows, and still anchors late-2026 frontier ceilings (GPT-Ada ECI 177.25, Claude Opus 5.6 174.70, GPT-6.3 Astra 174.66, Gemini 4 Neon 170.89, Kimi K3.1 Pro 161.08, DeepSeek V4.1 Flash 1017 158.75, Claude Opus 4.6 METR v1.1 718.8 min).
- **Affected Files**: `content/models/README.md`, `content/models/allenai/olmo-7b.md`, `content/models/google-deepmind/gemini-1.5-pro.md`, `content/models/openai/gpt-4o-2024-05.md`, `content/models/anthropic/claude-3.5-sonnet-2024-06.md`, `content/models/meta-ai/llama-3.1-405b.md`, `content/models/openai/o1-preview.md`, `content/models/alibaba-qwen/qwen-2.5-72b.md`, `content/models/deepseek/deepseek-v3.md`, `content/models/deepseek/deepseek-r1.md`, `content/models/openai/o3.md`, `content/models/anthropic/claude-4-sonnet.md`, `content/models/openai/gpt-6.1-skydive.md`

### P4.02-Q2: GPT-6.1 Skydive zero-eval posture and strict separation from GPT-6.1 Terra
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P4.02 handle openai/gpt-6.1-skydive having 0 evals, 0 composites, 0 pricing rows, and 0 compute rows 25 days post-launch?
- **Options Considered**:
  - (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13 **[CHOSEN]**
  - Backfill openai/gpt-6.1-terra evals and ECI onto openai/gpt-6.1-skydive
- **Chosen Option**: (Recommended) Preserve 0/0/0/0 honestly as a Wave 3 launch-window gap, enforce strict separation from Tier-2 openai/gpt-6.1-terra (ECI 167.52), and anchor desktop reliability limits to P3.13
- **Rationale**: Enforces AGENTS.md Section 6 non-conflation rule (gpt-6.1-terra != gpt-6.1-skydive) and zero-fabrication standard while still synthesizing Wave 3 computer-use telemetry and the p^n reliability wall.
- **Affected Files**: `content/models/openai/gpt-6.1-skydive.md`, `content/models/README.md`

### P4.02-Q3: Handling 10 Wave B upstream data, provenance, and aliasing anomalies
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `moderate`
- **Question**: P4.02 surfaced 10 upstream anomalies (null local_path on arXiv 2402.00838 & 2407.21783, Gemini 1.5 Pro Tier-1/Tier-2 split, GPT-4o OpenRouter 2024-08-06 skew, sparse Llama 3.1 405B LMArena/pricing, o1-preview citation link, Qwen 2.5 72B duplicate MATH L5 + VLM OSWorld mis-attribution, DeepSeek-V3 license tag parity, DeepSeek-R1 consumer-HW flag & rev-05-28 mixing, o3 preview date & pre-cut pricing, Claude 4 Sonnet display scope & missing METR v1.1). Should P4.02 mutate Phase 2/3 tables now or queue them for Phase 4 Wave 1 Convergence?
- **Options Considered**:
  - (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence **[CHOSEN]**
  - Patch Phase 2/3 JSONL and YAML tables directly inside P4.02
- **Chosen Option**: (Recommended) Keep P4.02 strictly dossier-scoped; document all 10 anomalies honestly and queue adapter-safe remediation for Phase 4 Wave 1/2 Convergence
- **Rationale**: Mirrors P4.01-Q3; avoids breaking 33/33 zero-diff offline adapter replays and certified 0-gap Phase 2/3 inventories while recording every discrepancy transparently as audit flags #6-#15.
- **Affected Files**: `content/models/README.md`, `content/models/allenai/olmo-7b.md`, `content/models/google-deepmind/gemini-1.5-pro.md`, `content/models/openai/gpt-4o-2024-05.md`, `content/models/meta-ai/llama-3.1-405b.md`, `content/models/openai/o1-preview.md`, `content/models/alibaba-qwen/qwen-2.5-72b.md`, `content/models/deepseek/deepseek-v3.md`, `content/models/deepseek/deepseek-r1.md`, `content/models/openai/o3.md`, `content/models/anthropic/claude-4-sonnet.md`

### P4.02-Q4: Paper VIII synthesis ledger update for Wave B empirical laws
- **Recorded**: `2026-12-26T05:09:00.000Z` · **Reversibility**: `easy`
- **Question**: Should P4.02 append a single verified multi-ring finding covering MoE/FP8 compute inversion, controlled V3->R1 RLVR ablation, controlled TTC effort curves, and harness variance to data/synthesis/findings.jsonl?
- **Options Considered**:
  - (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl **[CHOSEN]**
  - Author dossiers only with no synthesis ledger entry
- **Chosen Option**: (Recommended) Append find-wave-b-moe-rlvr-ttc-efficiency-inversion-and-harness-variance-2026 to data/synthesis/findings.jsonl
- **Rationale**: Quantitatively anchors Paper VIII and Lens 10 to Wave B's decisive structural laws (11.5x FLOP / 9.81x cost inversion, +6.90 ECI from <1% GRPO vs -4.8pp IFEval & ~46pp safety gap, OOD TTC ceilings, and 2.43x-4.28x scaffold variance).
- **Affected Files**: `data/synthesis/findings.jsonl`, `content/models/README.md`

## `P4.03` (5 decisions)

### P4.03-Q1: Power-basis reconciliation (IT vs. total facility power / PUE) and additive DataCenterFacilitySchema extension
- **Recorded**: `2026-12-26T05:40:00.000Z` · **Reversibility**: `moderate`
- **Question**: Epoch AI's data_centers.csv 'Current power (MW)' equals IT power (MW) on 81/81 active campuses (16.489 GW), whereas timelines 'Power (MW)' reports total facility grid power including cooling (21.385 GW current at implied PUE 1.297; 54.465 GW peak planned). How should DataCenterFacilitySchema represent current vs. planned IT and total facility capacity without breaking the 55-table manifest?
- **Options Considered**:
  - (Recommended) Keep 55-table DATASET_MANIFEST intact; treat power_capacity_mw, h100_equivalents_est, and capex_usd_b uniformly as peak planned facility totals across all 101 campuses, and add strictly additive nullable/defaulted fields (current_power_capacity_mw, current_it_power_mw, planned_it_power_mw, pue_est, current_h100_equivalents_est, current_capex_usd_b, project_name, owner_confidence, tenant_org_ids, chip_types, cooling_technologies, cooling_notes, first_observed_construction_date, timeline_milestones_count, snapshot_date) plus FTS5 searchFields on data_centers **[CHOSEN]**
  - Keep DataCenterFacilitySchema frozen and store only data_centers.csv current IT MW (setting 20 pre-operational 0-MW sites to null)
  - Add 3 new canonical tables (data_center_timelines, data_center_chillers, data_center_cooling_towers) expanding DATASET_MANIFEST from 55 to 58 tables
- **Chosen Option**: (Recommended) Keep 55-table DATASET_MANIFEST intact; treat power_capacity_mw, h100_equivalents_est, and capex_usd_b uniformly as peak planned facility totals across all 101 campuses, and add strictly additive nullable/defaulted fields (current_power_capacity_mw, current_it_power_mw, planned_it_power_mw, pue_est, current_h100_equivalents_est, current_capex_usd_b, project_name, owner_confidence, tenant_org_ids, chip_types, cooling_technologies, cooling_notes, first_observed_construction_date, timeline_milestones_count, snapshot_date) plus FTS5 searchFields on data_centers
- **Rationale**: Comparing 16.489 GW current IT MW directly against 54.465 GW peak facility MW would distort the buildout ratio from the true apples-to-apples 2.52x IT (16.489->41.556 GW) / 2.55x total facility (21.385->54.465 GW) multiple into a fabricated 3.30x gap. Additive fields preserve DATASET_MANIFEST.length === 55, keep power_capacity_mw positive on all 101 rows, and expose full timeline, cooling, and provenance detail in SQLite and FTS5.
- **Affected Files**: `packages/schema/src/macro.ts`, `packages/schema/src/manifest.ts`, `packages/schema/test/schema.test.ts`

### P4.03-Q2: Upstream archive source (data_centers.zip) and cooling hardware catalog scope
- **Recorded**: `2026-12-26T05:40:00.000Z` · **Reversibility**: `easy`
- **Question**: Standalone data_centers_timelines.csv and data_centers_cooling.csv return HTTP 404, while data_centers.zip (129,218B, CC-BY-4.0) returns HTTP 200 bundling byte-identical data_centers.csv plus timelines (625 rows), chip quantities (276), chillers (143), cooling towers (527), and chip types (32). How should the adapter ingest this archive and handle the 670 cooling SKU rows?
- **Options Considered**:
  - (Recommended) Fetch and cache single authoritative data_centers.zip via HttpCacheClient into .cache/raw/epoch-datacenters/<YYYY-MM-DD>/ with SHA-256 provenance, unpack via extractZipEntries(), join data_centers + timelines + chip_quantities into 101 campus rows (converting Water use MGD * 365 to water_usage_m_gal_yr on the 10 reporting sites and extracting cooling_technologies from timeline observations on 43/101 sites), and document the 670-SKU chiller/cooling-tower reference library summary in content/macro/epoch-frontier-datacenters-2026.md **[CHOSEN]**
  - Fetch only standalone data_centers.csv, omitting timelines, facility PUE, water MGD, and cooling signals
  - Ingest all 670 chiller and cooling-tower manufacturer SKU rows directly into data/macro/data-centers.jsonl
- **Chosen Option**: (Recommended) Fetch and cache single authoritative data_centers.zip via HttpCacheClient into .cache/raw/epoch-datacenters/<YYYY-MM-DD>/ with SHA-256 provenance, unpack via extractZipEntries(), join data_centers + timelines + chip_quantities into 101 campus rows (converting Water use MGD * 365 to water_usage_m_gal_yr on the 10 reporting sites and extracting cooling_technologies from timeline observations on 43/101 sites), and document the 670-SKU chiller/cooling-tower reference library summary in content/macro/epoch-frontier-datacenters-2026.md
- **Rationale**: Single CC-BY-4.0 ZIP ingestion mirrors epoch-benchmarks (benchmark_data.zip) with exact SHA-256 caching and zero-dependency extractZipEntries(). Mixing 670 HVAC manufacturer SKU catalog rows into data-centers.jsonl would corrupt campus-level GW/CapEx aggregations, whereas summarizing them in the dossier preserves Epoch's calibration basis cleanly.
- **Affected Files**: `packages/pipeline/src/adapters/epoch-datacenters.ts`, `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `content/macro/epoch-frontier-datacenters-2026.md`

### P4.03-Q3: Organization resolution, confidence tags, SpaceXAI aliasing, and 10 blank-owner colocation sites
- **Recorded**: `2026-12-26T05:40:00.000Z` · **Reversibility**: `easy`
- **Question**: Epoch embeds #confident/#likely/#speculative tags, labels Colossus under SpaceXAI, references 10 AI-infra/tenant orgs missing from orgs.yaml, and leaves Owner blank on 10 colocation sites. How should organizations and ownership uncertainty be resolved?
- **Options Considered**:
  - (Recommended) Add the 10 real named AI-infra/tenant orgs (nebius, nscale, g42, core42, ai-xpv-platform, cipher-mining, firmus, china-mobile, china-unicom, reflection-ai) to orgs.yaml plus exact epoch-datacenters aliases (SpaceXAI->xai, Google->alphabet, Meta->meta-ai, Alibaba->alibaba-qwen, Softbank->softbank) in aliases.yaml; strip confidence tags into owner_confidence; map the 10 blank-Owner colocation campuses honestly to owner_org_id='other-industry' with owner_confidence='unreported' (preserving landlord names in facility name); populate tenant_org_ids from Users and set operator_org_id only when a distinct primary tenant/operator exists **[CHOSEN]**
  - Collapse all 10 new neocloud/sovereign operators into other-industry without extending orgs.yaml
  - Assign real-estate colocation developers (QTS, DayOne, STACK, Vantage) into owner_org_id for the 10 blank-Owner rows
- **Chosen Option**: (Recommended) Add the 10 real named AI-infra/tenant orgs (nebius, nscale, g42, core42, ai-xpv-platform, cipher-mining, firmus, china-mobile, china-unicom, reflection-ai) to orgs.yaml plus exact epoch-datacenters aliases (SpaceXAI->xai, Google->alphabet, Meta->meta-ai, Alibaba->alibaba-qwen, Softbank->softbank) in aliases.yaml; strip confidence tags into owner_confidence; map the 10 blank-Owner colocation campuses honestly to owner_org_id='other-industry' with owner_confidence='unreported' (preserving landlord names in facility name); populate tenant_org_ids from Users and set operator_org_id only when a distinct primary tenant/operator exists
- **Rationale**: Nebius, Nscale, G42, China Mobile, and Cipher Mining are material Ring 2-3 sovereign/neocloud actors needed by downstream steps (P4.12-P4.19, P7.*), while conflating colocation landlords with GPU/compute owners on the 10 blank-Owner rows would break Epoch ownership semantics (compare QTS Cedar Rapids owned by Meta #speculative).
- **Affected Files**: `data/registries/orgs.yaml`, `data/registries/aliases.yaml`, `packages/pipeline/src/adapters/epoch-datacenters.ts`

### P4.03-Q4: Status taxonomy, Epoch satellite survivorship bias, and counter-evidence discipline
- **Recorded**: `2026-12-26T05:40:00.000Z` · **Reversibility**: `easy`
- **Question**: All 101 Epoch campuses fall into 81 operational and 20 under_construction with 0 permitted, announced, or delayed_or_cancelled sites, and earliest timeline dates reflect land clearing rather than press announcements. How should P4.03 handle empty status buckets and date semantics?
- **Options Considered**:
  - (Recommended) Keep epoch-datacenters.ts 100% pure Epoch-sourced (81 operational + 20 under_construction = 101 rows, announced_date=null, first_observed_construction_date=earliest timeline date); explicitly audit Epoch's satellite survivorship bias and zero permitted/announced/cancelled count in content/macro/epoch-frontier-datacenters-2026.md alongside independent macro pipeline triangulation (deferring queue/moratorium cancellations to P4.18/P4.19); extract power_source_mix and zoning_friction_flag strictly from explicit Epoch source/timeline evidence; append find-epoch-frontier-datacenters-operational-vs-planned-gap-2026 to data/synthesis/findings.jsonl **[CHOSEN]**
  - Hand-append non-Epoch announced and cancelled campuses into data/macro/data-centers.jsonl inside P4.03
  - Reclassify Epoch's 20 under-construction campuses or schedule-slipped active sites into announced/delayed_or_cancelled
- **Chosen Option**: (Recommended) Keep epoch-datacenters.ts 100% pure Epoch-sourced (81 operational + 20 under_construction = 101 rows, announced_date=null, first_observed_construction_date=earliest timeline date); explicitly audit Epoch's satellite survivorship bias and zero permitted/announced/cancelled count in content/macro/epoch-frontier-datacenters-2026.md alongside independent macro pipeline triangulation (deferring queue/moratorium cancellations to P4.18/P4.19); extract power_source_mix and zoning_friction_flag strictly from explicit Epoch source/timeline evidence; append find-epoch-frontier-datacenters-operational-vs-planned-gap-2026 to data/synthesis/findings.jsonl
- **Rationale**: Preserves 0-diff single-provider offline replayability and prevents mislabeling satellite-verified construction as unbuilt announcements or conflating land clearing with press dates, while transparently auditing survivorship bias and 91/101 missing water disclosures until P4.18-P4.19 add queue/moratorium records.
- **Affected Files**: `packages/pipeline/src/adapters/epoch-datacenters.ts`, `data/macro/data-centers.jsonl`, `content/macro/epoch-frontier-datacenters-2026.md`, `data/synthesis/findings.jsonl`

### P4.03-Q5: Mechanical validator gate (Pass 4s), SQLite view (v_datacenter_pipeline), and offline replay contract
- **Recorded**: `2026-12-26T05:40:00.000Z` · **Reversibility**: `easy`
- **Question**: Which mechanical CI invariants and SQL abstractions should lock data_centers integrity against silent regressions during future refreshes or manual Ring 2 edits?
- **Options Considered**:
  - (Recommended) Add validator.ts Pass 4s enforcing current<=planned MW/H100/CapEx, IT<=total facility power (PUE>=1.0), operational<->(current_power>0) bijection, date ordering, and tenant_org_ids FK parity (+ negative tests in pipeline.test.ts); add SQLite view v_datacenter_pipeline in db-builder.ts (23 views / 24 JSON exports); add deterministic ZIP fixture unit tests in packages/pipeline/test/epoch-datacenters.test.ts and verify 0-diff offline replay **[CHOSEN]**
  - Rely solely on field-level Zod parsing without cross-field validator pass or SQLite summary view
- **Chosen Option**: (Recommended) Add validator.ts Pass 4s enforcing current<=planned MW/H100/CapEx, IT<=total facility power (PUE>=1.0), operational<->(current_power>0) bijection, date ordering, and tenant_org_ids FK parity (+ negative tests in pipeline.test.ts); add SQLite view v_datacenter_pipeline in db-builder.ts (23 views / 24 JSON exports); add deterministic ZIP fixture unit tests in packages/pipeline/test/epoch-datacenters.test.ts and verify 0-diff offline replay
- **Rationale**: Single-row Zod schemas cannot detect cross-field PUE inversions (IT > total power), current > planned regressions, operational campuses with 0 MW, or dangling tenant_org_ids. Pass 4s plus negative unit tests matches Passes 4i-4r rigor, and v_datacenter_pipeline gives P4.04/P4.18/P4.19 and Phase 8 observatory lenses a stable SQL/JSON contract.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `packages/pipeline/test/epoch-datacenters.test.ts`

