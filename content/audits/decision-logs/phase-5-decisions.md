# Phase 5 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `45` across `9` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase 5 execution is recorded here with all options considered, the auto-selected `(Recommended)` choice, and its scientific rationale. Reply on the Phase 5 Gmail thread with `OVERRIDE <STEP_ID>: <instruction>` or `REDO <STEP_ID>` to revise any choice.

## `P5.01` (5 decisions)

### P5.01-Q1: Multi-tracker taxonomy isolation and additive schema extensions
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.01 store incompatible IFR industrial, IFR commercial-only >140 cm humanoid, Omdia humanoid, Counterpoint humanoid, and Amazon AMR + 10-K headcount series without pooling or breaking the 55-table manifest?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST at 55 tables; extend RoboticsDeploymentSeriesSchema additively (+6 fields: tracker_methodology, observation_kind, market_share_pct, linked_headcount_units, methodology_break_flag, notes), extend RobotPlatformSchema (+source_ids, verified_shipments_period), and add FTS5 searchFields on robotics_deployments. **[CHOSEN]**
  - Collapse IFR, Omdia, and Counterpoint humanoid counts into unattributed single rows per year inside robotics_deployments.
  - Add a 56th manifest table exclusively for humanoid trackers, breaking the locked 55-table manifest contract.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST at 55 tables; extend RoboticsDeploymentSeriesSchema additively (+6 fields: tracker_methodology, observation_kind, market_share_pct, linked_headcount_units, methodology_break_flag, notes), extend RobotPlatformSchema (+source_ids, verified_shipments_period), and add FTS5 searchFields on robotics_deployments.
- **Rationale**: Explicit tracker_methodology and observation_kind enums prevent apples-to-oranges pooling and double-counting across IFR, Omdia, Counterpoint, and OEM disclosures while keeping the 55-table manifest and existing robot_platforms rows backwards compatible.
- **Affected Files**: `packages/schema/src/robotics.ts`, `packages/schema/src/manifest.ts`, `packages/schema/test/schema.test.ts`

### P5.01-Q2: Live-cached 3-stream adapter and phase4-cards.ts boundary guard
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.01 ingest verified HTTP-200 IFR, About Amazon, Amazon SEC 10-K HTML, and Counterpoint sources while keeping phase4-cards offline replay strictly 0-diff?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #43 (robotics-deployments.ts) caching live HTTP-200 HTML/PDFs across 3 streams (IFR WR 2023-2026, About Amazon + SEC 10-K HTML Item 1 employee parser, Counterpoint/IFR/Omdia humanoids) and guard phase4-cards.ts local_path === null on computePhase4SourceIds(). **[CHOSEN]**
  - Hardcode static documentary tables inside data/robotics/deployments.jsonl without live HTTP caching or adapter replay.
  - Allow phase4-cards.ts to sweep Phase 5 src-rob-* sources into Phase 4 convergence cards and expand phase4-inventory.test.ts counts.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #43 (robotics-deployments.ts) caching live HTTP-200 HTML/PDFs across 3 streams (IFR WR 2023-2026, About Amazon + SEC 10-K HTML Item 1 employee parser, Counterpoint/IFR/Omdia humanoids) and guard phase4-cards.ts local_path === null on computePhase4SourceIds().
- **Rationale**: Live caching produces real SHA-256 provenance and 0-diff offline replay, parses Amazon Item 1 headcount directly because XBRL dei.EntityNumberOfEmployees is absent, and gating phase4-cards.ts preserves Phase 4's certified 652-source zero-gap boundary.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-deployments.ts`, `packages/pipeline/src/adapters/phase4-cards.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/robotics-deployments.test.ts`, `packages/pipeline/test/phase4-cards.test.ts`

### P5.01-Q3: China NBS census robot-density break and humanoid taxonomy counter-evidence
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.01 represent IFR's China manufacturing robot-density revision (470 pre-revision to 166/193 post-NBS 5th Economic Census) and the 2.57x 2025 humanoid tracker spread plus >60% non-industrial share?
- **Options Considered**:
  - (Recommended) Store both CN 2023 = 470 (pre-revision) and CN 2024 = 166 / CN 2025 = 193 (census-revised) with methodology_break_flag: true and document the NBS break, 2.57x taxonomy spread, and >60% non-industrial share in the dossier and Finding #68. **[CHOSEN]**
  - Drop pre-revision China 2023 = 470 silently or splice 470 to 193 without methodology_break_flag.
  - Report only Counterpoint >38k cumulative humanoids without contrasting IFR's ~7k commercial-only baseline and 603,307 industrial scale.
- **Chosen Option**: (Recommended) Store both CN 2023 = 470 (pre-revision) and CN 2024 = 166 / CN 2025 = 193 (census-revised) with methodology_break_flag: true and document the NBS break, 2.57x taxonomy spread, and >60% non-industrial share in the dossier and Finding #68.
- **Rationale**: Preserving both pre- and post-revision observations with methodology_break_flag prevents spurious -65% de-automation slopes in P5.04/P5.07 while operationalizing AGENTS.md section 4 counter-evidence rigor ahead of P5.03's Optimus audit.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-deployments.ts`, `content/robotics/ifr-industrial-and-humanoid-deployments-2026.md`, `data/synthesis/findings.jsonl`

### P5.01-Q4: Robotics OEM registry, platforms.yaml citations, and P5.03 scope boundary
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.01 handle the 4 missing top-tracked Chinese humanoid OEMs (UBTECH, Galbot, Leju, Booster), uncited seed platforms, and step boundaries with P5.03?
- **Options Considered**:
  - (Recommended) Append ubtech-robotics, galbot, leju-robotics, and booster-robotics to orgs.yaml; add ubtech-walker-s (10th platform); cite all 10 platforms with P5.01 source_ids and verified_shipments_period; update providers.yaml; leave claim_audits, supply_chokepoints, and blockers untouched until P5.03. **[CHOSEN]**
  - Map UBTECH, Galbot, Leju, and Booster rows to linked_org_id: null instead of registering them in orgs.yaml.
  - Pre-emptively add Tesla Optimus claim_audits or NdFeB/actuator supply_chokepoints updates during P5.01.
- **Chosen Option**: (Recommended) Append ubtech-robotics, galbot, leju-robotics, and booster-robotics to orgs.yaml; add ubtech-walker-s (10th platform); cite all 10 platforms with P5.01 source_ids and verified_shipments_period; update providers.yaml; leave claim_audits, supply_chokepoints, and blockers untouched until P5.03.
- **Rationale**: Registering all top-5 tracked humanoid OEMs avoids orphaned vendor keys and closes the UBTECH platform gap (#3 vendor in Q3 2026), while leaving claim_audits/supply_chokepoints/blockers untouched preserves Phase 4 inventory count locks until P5.03.
- **Affected Files**: `data/registries/orgs.yaml`, `data/registries/providers.yaml`, `data/robotics/platforms.yaml`

### P5.01-Q5: Mechanical validator Pass 4ah, View #49, and offline-replay tests
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which cross-row CI invariants, SQLite analytical views, and offline-replay tests should guard robotics_deployments and robot_platforms?
- **Options Considered**:
  - (Recommended) Add Pass 4ah (6 invariants: period grammar, unique composite key, >=1 non-null metric, stock>=installs, density within 2% of headcount ratio, platform source_ids FK + >=1 citation) + negative tests; add stratified View #49 v_robotics_deployments_panel (pipeline.test.ts 49->50); add fixture + 0-diff append_only offline replay tests. **[CHOSEN]**
  - Rely solely on single-row RoboticsDeploymentSeriesSchema Zod checks without Pass 4ah or a SQLite analytical view.
  - Emit a single unstratified v_humanoid_shipments_total view summing IFR, Omdia, and Counterpoint rows.
- **Chosen Option**: (Recommended) Add Pass 4ah (6 invariants: period grammar, unique composite key, >=1 non-null metric, stock>=installs, density within 2% of headcount ratio, platform source_ids FK + >=1 citation) + negative tests; add stratified View #49 v_robotics_deployments_panel (pipeline.test.ts 49->50); add fixture + 0-diff append_only offline replay tests.
- **Rationale**: Cross-row invariants catch duplicate keys, empty metric rows, stock-below-flow contradictions, drifted robot-to-headcount ratios, and uncited platforms, while the stratified SQLite view makes illegal cross-tracker humanoid sums structurally impossible.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `packages/pipeline/test/robotics-deployments.test.ts`

## `P5.02` (5 decisions)

### P5.02-Q1: Additive EmbodiedAiModelSchema extensions and cross-table linkage
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.02 extend EmbodiedAiModelSchema to capture dual-system control frequencies, parameter counts, action heads, intervention rates, evidence tiers, sim/dataset notes, and robot_platforms/sources FKs while keeping the 55-table manifest intact?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST at 55 tables; extend EmbodiedAiModelSchema additively with 10 nullable/defaulted fields (param_count_billions, action_head_type, target_embodiment_scope, semantic_loop_frequency_hz, human_intervention_rate_pct, human_intervention_notes, data_scale_evidence_tier, sim_engine_or_dataset_notes, linked_platform_ids, secondary_source_ids), wire array FKs and expanded FTS5 searchFields in manifest.ts. **[CHOSEN]**
  - Pack parameter counts, dual-system Hz, intervention rates, and platform linkages into free-text zero_shot_eval_notes without schema changes.
  - Add a 56th manifest table exclusively for VLA benchmarks and teleop metadata, breaking the locked 55-table manifest contract.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST at 55 tables; extend EmbodiedAiModelSchema additively with 10 nullable/defaulted fields (param_count_billions, action_head_type, target_embodiment_scope, semantic_loop_frequency_hz, human_intervention_rate_pct, human_intervention_notes, data_scale_evidence_tier, sim_engine_or_dataset_notes, linked_platform_ids, secondary_source_ids), wire array FKs and expanded FTS5 searchFields in manifest.ts.
- **Rationale**: Typed nullable/defaulted columns make dual-system motor-to-semantic Hz ratios, sim-to-real ratios, and robot_platforms joins directly queryable in SQLite while keeping the 55-table manifest backwards compatible.
- **Affected Files**: `packages/schema/src/robotics.ts`, `packages/schema/src/manifest.ts`, `packages/schema/test/schema.test.ts`

### P5.02-Q2: Zero-auth Adapter #44 (embodied-vla.ts), source reuse, and upstream quirk routing
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.02 ingest live SHA-256-provenanced VLA sources across HTTP 429/401/404 upstream quirks without duplicating 10 already-canonical sources.jsonl entries?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #44 (embodied-vla.ts) across 3 deterministic streams (arXiv Export Atom API honoring 3.1s pacing, public HF Model API JSON, primary lab HTML/GitHub/Tesla SEC 10-Q Q3 2026), routing around pi.website 429, gated HF 401, and 404 slugs while reusing 10 existing canonical sources.jsonl rows with zero duplicate canonical URLs. **[CHOSEN]**
  - Emit duplicate src-vla-* rows for already-registered RT-1/RT-2/pi0.5 URLs and query pi.website directly despite HTTP 429.
  - Author static data/robotics/embodied-models.jsonl manually without an offline-replayable sync adapter.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #44 (embodied-vla.ts) across 3 deterministic streams (arXiv Export Atom API honoring 3.1s pacing, public HF Model API JSON, primary lab HTML/GitHub/Tesla SEC 10-Q Q3 2026), routing around pi.website 429, gated HF 401, and 404 slugs while reusing 10 existing canonical sources.jsonl rows with zero duplicate canonical URLs.
- **Rationale**: Routing to verified HTTP 200 primary equivalents yields genuine SHA-256 provenance and 0-diff offline replay without bypassing access controls, while reusing 10 canonical source IDs avoids duplicate bibliographic entries.
- **Affected Files**: `packages/pipeline/src/adapters/embodied-vla.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/embodied-vla.test.ts`

### P5.02-Q3: 24-model VLA catalog scope, undisclosed teleop honesty, and missing org registration
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which embodied models belong in embodied_models, how should undisclosed proprietary teleop/intervention metrics be stored, and how should missing TRI org and provider entries be registered?
- **Options Considered**:
  - (Recommended) Catalog 24 canonical embodied models (2022-12 RT-1 through 2026-01 Figure Helix 02); keep datasets/benchmarks (DROID, SIMPLER, BEHAVIOR-1K, RoboArena) strictly as PrimarySource rows; store null for undisclosed teleop/sim/Hz/intervention fields; add toyota-research-institute to orgs.yaml and embodied-vla-sources to providers.yaml. **[CHOSEN]**
  - Restrict catalog to only 7 flagship rows and impute estimated teleop hours for proprietary systems like Tesla Optimus and Gemini Robotics.
  - Insert dataset/benchmark papers (DROID, SIMPLER, BEHAVIOR-1K, RoboArena) as synthetic rows inside embodied_models.
- **Chosen Option**: (Recommended) Catalog 24 canonical embodied models (2022-12 RT-1 through 2026-01 Figure Helix 02); keep datasets/benchmarks (DROID, SIMPLER, BEHAVIOR-1K, RoboArena) strictly as PrimarySource rows; store null for undisclosed teleop/sim/Hz/intervention fields; add toyota-research-institute to orgs.yaml and embodied-vla-sources to providers.yaml.
- **Rationale**: The 24-model lineage captures discrete-to-flow/diffusion, dual-system, 1 kHz whole-body, and RL-with-corrections shifts cleanly while keeping datasets separate and preserving honest nulls for undisclosed proprietary metrics.
- **Affected Files**: `data/registries/orgs.yaml`, `data/registries/providers.yaml`, `packages/pipeline/src/adapters/embodied-vla.ts`, `data/robotics/embodied-models.jsonl`

### P5.02-Q4: Moravec's Paradox 2.0 Wave 3A vs Wave 3B bridge and Phase 3/4 inventory lock isolation
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.02 contrast Wave 3B physical ceilings against P3.13 Wave 3A desktop telemetry without breaking locked Phase 3/4 zero-gap inventories?
- **Options Considered**:
  - (Recommended) Leave data/corpora/sources.yaml (src/wave3-embodied-robotics), blockers.yaml, claim_audits, supply_chokepoints, and real_world_rcts untouched until P5.03/P5.08; anchor the Wave 3A vs Wave 3B Moravec 2.0 synthesis and steelmanned bypasses in content/robotics/embodied-ai-vla-and-moravec.md plus Paper VIII Finding #69. **[CHOSEN]**
  - Mutate data/corpora/sources.yaml and data/registries/blockers.yaml during P5.02, requiring re-generation and re-locking of Phase 3/4 zero-gap inventories.
  - Write a purely descriptive VLA catalog dossier without coupling P3.13 Wave 3A GUI metrics or steelmanning sim-to-real/RL breakthroughs.
- **Chosen Option**: (Recommended) Leave data/corpora/sources.yaml (src/wave3-embodied-robotics), blockers.yaml, claim_audits, supply_chokepoints, and real_world_rcts untouched until P5.03/P5.08; anchor the Wave 3A vs Wave 3B Moravec 2.0 synthesis and steelmanned bypasses in content/robotics/embodied-ai-vla-and-moravec.md plus Paper VIII Finding #69.
- **Rationale**: Preserving Phase 3 and Phase 4 locked tables keeps ring1b-inventory.test.ts and phase4-inventory.test.ts 100% green and respects P5.03/P5.08 ownership while quantitatively coupling Wave 3A and Wave 3B with steelmanned counter-evidence.
- **Affected Files**: `content/robotics/embodied-ai-vla-and-moravec.md`, `data/synthesis/findings.jsonl`

### P5.02-Q5: Validator Pass 4ai, View #50 v_embodied_vla_landscape, and offline-replay CI tests
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which cross-row CI invariants, SQLite analytical views, and offline-replay tests should guard embodied_models?
- **Options Considered**:
  - (Recommended) Add Pass 4ai (6 invariants: unique org+name, control>=semantic Hz, >=1 anchor, sim_hours requires sim notes, deduplicated FK arrays with no self-duplicate source_id, date bounds + intervention notes guard) + negative tests; add per-model View #50 v_embodied_vla_landscape (pipeline.test.ts 50->51, zero pooled teleop+sim totals); add fixture + 0-diff upsert offline replay tests. **[CHOSEN]**
  - Rely solely on single-row EmbodiedAiModelSchema Zod checks without Pass 4ai or a SQLite analytical view.
  - Emit a pooled v_embodied_vla_totals view averaging disclosed real teleop hours together with synthetic simulation hours.
- **Chosen Option**: (Recommended) Add Pass 4ai (6 invariants: unique org+name, control>=semantic Hz, >=1 anchor, sim_hours requires sim notes, deduplicated FK arrays with no self-duplicate source_id, date bounds + intervention notes guard) + negative tests; add per-model View #50 v_embodied_vla_landscape (pipeline.test.ts 50->51, zero pooled teleop+sim totals); add fixture + 0-diff upsert offline replay tests.
- **Rationale**: Pass 4ai prevents inverted dual-system frequencies, unlabeled simulation hours, duplicate FKs, empty placeholder rows, and uncited intervention percentages, while per-model SQL ratios prevent illegal pooling of real teleop and synthetic simulation hours.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `packages/pipeline/test/embodied-vla.test.ts`

## `P5.03` (5 decisions)

### P5.03-Q1: Phase 4 vs Phase 5 cross-table boundary isolation
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.03 update shared tables supply_chokepoints and claim_audits without breaking Phase 4's certified 652-source / 7,856-cell zero-gap inventory, 0-diff phase4-cards replay, or P4.25's 5-lab claim summary?
- **Options Considered**:
  - (Recommended) Mirror ring1b-cards.ts isolation: exclude the 3 Ring 2B SPOFs and non-Phase-4 claim_audits from phase4-cards.ts computePhase4SourceIds(); scope phase4-inventory Domain H and claim-auditor.ts to the 39 Phase 4 rows (refreshing phase4-coverage-inventory.md, keeping 0/7,856 unfilled_gap and unfiltered v_claim_audits); update spof-dag-analysis.ts auditedNodesCount 16->19 and deferredRoboticsNodes []. **[CHOSEN]**
  - Allow new src-p503-* sources and Ring 2B robotics claim_audits to expand Phase 4's certified 652-source / 7,856-cell inventory and contaminate P4.25's 5-lab claim summary.
  - Keep the 3 Layer-6 robotics SPOFs deferred and store P5.03 OEM claims only in Markdown prose instead of canonical tables.
- **Chosen Option**: (Recommended) Mirror ring1b-cards.ts isolation: exclude the 3 Ring 2B SPOFs and non-Phase-4 claim_audits from phase4-cards.ts computePhase4SourceIds(); scope phase4-inventory Domain H and claim-auditor.ts to the 39 Phase 4 rows (refreshing phase4-coverage-inventory.md, keeping 0/7,856 unfilled_gap and unfiltered v_claim_audits); update spof-dag-analysis.ts auditedNodesCount 16->19 and deferredRoboticsNodes [].
- **Rationale**: Preserves Phase 4's 652-source universe, 0-diff phase4-cards replay, 7,856-cell zero-gap inventory, and P4.25 5-lab report cleanly while exposing the full cross-ring dataset in SQLite views and certifying 19/19 SPOF nodes audited.
- **Affected Files**: `packages/pipeline/src/adapters/phase4-cards.ts`, `packages/cli/src/phase4-inventory.ts`, `content/audits/phase4-coverage-inventory.md`, `packages/cli/src/claim-auditor.ts`, `packages/cli/src/spof-dag-analysis.ts`, `packages/cli/test/spof-dag-analysis.test.ts`

### P5.03-Q2: Append-only claim_audits compliance and symmetric multi-OEM ledger
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.03 audit Tesla Optimus 20k/week and peer humanoid OEM claims without mutating append-only line 1 (claim-tesla-optimus-20k-week) or losing Western/Chinese OEM symmetry?
- **Options Considered**:
  - (Recommended) Keep line 1 (claim-tesla-optimus-20k-week, pending, 2028-12-31) byte-for-byte immutable; append 9 structured Ring 2B ClaimAuditRecord rows (39->48, zero pooled hype_delta grand mean) spanning tesla (2: falsified 2025 5k target + inflated 20k/wk feasibility), figure-ai, agibot (verified control), unitree-robotics (verified control), boston-dynamics (pending), agility-robotics, 1x-technologies, and ubtech-robotics; enrich platforms.yaml (10 platforms, preserve YAML comments). **[CHOSEN]**
  - Overwrite line 1 (claim-tesla-optimus-20k-week) in place, violating append_only temporal immutability and breaking staging replay.
  - Audit only Tesla Optimus without symmetric verified positive controls (AgiBot, Unitree) and peer OEM claims.
- **Chosen Option**: (Recommended) Keep line 1 (claim-tesla-optimus-20k-week, pending, 2028-12-31) byte-for-byte immutable; append 9 structured Ring 2B ClaimAuditRecord rows (39->48, zero pooled hype_delta grand mean) spanning tesla (2: falsified 2025 5k target + inflated 20k/wk feasibility), figure-ai, agibot (verified control), unitree-robotics (verified control), boston-dynamics (pending), agility-robotics, 1x-technologies, and ubtech-robotics; enrich platforms.yaml (10 platforms, preserve YAML comments).
- **Rationale**: Honors append_only temporal immutability and existing pipeline/claim-auditor tests while ensuring zero-ad-hominem balance with verified positive controls (AgiBot, Unitree) alongside Tesla and Western peers.
- **Affected Files**: `data/audits/claim-audits.jsonl`, `data/robotics/platforms.yaml`

### P5.03-Q3: 3 Layer-6 robotics hardware SPOFs (16/19 to 19/19) and supplier orgs
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Should P5.03 alter DAG topology or keep the locked 19-node / 24-edge acyclic DAG intact while completing Pass 4u forensic audits on the 3 Layer-6 robotics SPOFs and adding missing suppliers to orgs.yaml?
- **Options Considered**:
  - (Recommended) Preserve the locked 19-node / 24-edge acyclic DAG topology and complete full Pass 4u-compliant forensic audits (last_audited_at 2026-12-27, capacity ceiling, low/high lead-time & halt bounds, key_sites, sub_tier_dependencies, primary_source_ids) on ndfeb-rare-earth-magnets, precision-robot-actuators, and dexterous-tactile-hands; append mp-materials, novanta-inc, and shadow-robot to orgs.yaml. **[CHOSEN]**
  - Split the 3 Layer-6 nodes into 6+ sub-nodes, breaking the locked 19-node / 24-edge DAG, v_spof_blast_radius parity, and P4.11 tests.
  - Populate qualitative notes without low/high bounds or SEC-audited supplier capacity ceilings.
- **Chosen Option**: (Recommended) Preserve the locked 19-node / 24-edge acyclic DAG topology and complete full Pass 4u-compliant forensic audits (last_audited_at 2026-12-27, capacity ceiling, low/high lead-time & halt bounds, key_sites, sub_tier_dependencies, primary_source_ids) on ndfeb-rare-earth-magnets, precision-robot-actuators, and dexterous-tactile-hands; append mp-materials, novanta-inc, and shadow-robot to orgs.yaml.
- **Rationale**: Preserving the 19-node / 24-edge DAG maintains strict topology parity with P4.11 and v_spof_blast_radius while anchoring all 3 robotics chokepoints to audited SEC filings (MP, NOVT, TSLA), USGS/IEA, and Japanese actuator IR disclosures.
- **Affected Files**: `data/geopolitics/supply-chokepoints.yaml`, `data/registries/orgs.yaml`

### P5.03-Q4: Zero-auth Adapter #45, CLI scaling analyzer, and SQL View #51
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.03 ingest live primary sources, compute parametric 20k/week BOM material-demand envelopes, and expose integrated OEM scaling metrics in SQLite?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #45 (robotics-spof-claims.ts, 15+ live HTTP-200 docs, reuse 15+ canonical sources, 0-diff offline replay) + deterministic CLI engine analyze:robotics-scaling (robotics-audit.ts: 10-platform matrix, parametric low/mid/high BOM envelopes for 1.04M/yr, 19/19 SPOF check, H1-H3 tests) + SQL View #51 v_robotics_oem_scaling_audit (pipeline.test.ts 51->52). **[CHOSEN]**
  - Author static claim-audits.jsonl rows manually without an offline-replayable adapter or CLI material-demand calculator.
  - Compute a single pooled hype_delta average across percentage-point, USD, and robot-unit claims inside v_robotics_oem_scaling_audit.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #45 (robotics-spof-claims.ts, 15+ live HTTP-200 docs, reuse 15+ canonical sources, 0-diff offline replay) + deterministic CLI engine analyze:robotics-scaling (robotics-audit.ts: 10-platform matrix, parametric low/mid/high BOM envelopes for 1.04M/yr, 19/19 SPOF check, H1-H3 tests) + SQL View #51 v_robotics_oem_scaling_audit (pipeline.test.ts 51->52).
- **Rationale**: An offline-replayable adapter paired with a SQLite-backed CLI suite guarantees reproducible SHA-256 provenance and BOM scaling multipliers in CI while preventing illegal cross-unit grand-mean pooling.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-spof-claims.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/robotics-spof-claims.test.ts`, `packages/cli/src/robotics-audit.ts`, `packages/cli/test/robotics-audit.test.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/index.ts`, `package.json`, `data/registries/providers.yaml`

### P5.03-Q5: Validator Pass 4aj, steelmanned dossier, and Paper VIII Finding #70
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which mechanical CI validator locks should prevent regression after completing 19/19 SPOFs and Ring 2B OEM claims, and how should the dossier frame counter-evidence?
- **Options Considered**:
  - (Recommended) Add validator Pass 4aj (4 guards: 19/19 SPOF last_audited_at lock, robot_platforms dof_total>=hand_dof_per_hand & verified_shipments_period, no duplicate robot_platforms org+name, Ring 2B robotics_oem claim completeness) + negative tests; author humanoid-scaling-and-optimus-audit.md with steelmanned counter-evidence and 2027-2030 falsification triggers; append Finding #70 and enrich mech-spof-geopolitics-vs-defense-floor. **[CHOSEN]**
  - Skip Pass 4aj and rely solely on Pass 4u (which allows last_audited_at: null nodes to remain unaudited silently).
  - Write a one-sided skepticism dossier omitting Model 3/Y ramp precedents, Chinese actuator deflation, MP Materials TX ramp, and Agility's 2-DoF paddle bypass.
- **Chosen Option**: (Recommended) Add validator Pass 4aj (4 guards: 19/19 SPOF last_audited_at lock, robot_platforms dof_total>=hand_dof_per_hand & verified_shipments_period, no duplicate robot_platforms org+name, Ring 2B robotics_oem claim completeness) + negative tests; author humanoid-scaling-and-optimus-audit.md with steelmanned counter-evidence and 2027-2030 falsification triggers; append Finding #70 and enrich mech-spof-geopolitics-vs-defense-floor.
- **Rationale**: Pass 4aj locks 19/19 SPOF completeness and physical/shipment invariants in CI, while steelmanning real counter-forces honors bidirectional falsification discipline.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/robotics/humanoid-scaling-and-optimus-audit.md`, `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P5.04` (5 decisions)

### P5.04-Q1: Additive wage metric extensions and IFR density single source of truth
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.04 store comparative manufacturing, warehousing, and economy-wide average wages, youth unemployment, and IFR robot density without mislabeling metrics, duplicating density rows, or breaking the 55-table manifest?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 55 intact; extend MacroEconomicSeriesSchema.metric_name additively with manufacturing_wage, warehousing_wage, and economy_average_wage; store youth (15-24) unemployment inside unemployment_rate_u3_pct via explicit region_or_segment; keep data/robotics/deployments.jsonl as the single canonical source of truth for IFR robot density (no duplication in macro_labor_series) and join inside SQLite View #52 v_comparative_labor_and_robot_density. **[CHOSEN]**
  - Store manufacturing, warehousing, and economy-wide average wages inside white_collar_wage_index and distinguish them only via region_or_segment strings.
  - Duplicate IFR robot density rows into both macro_labor_series and robotics_deployments, creating two conflicting sources of truth for China's NBS census break.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 55 intact; extend MacroEconomicSeriesSchema.metric_name additively with manufacturing_wage, warehousing_wage, and economy_average_wage; store youth (15-24) unemployment inside unemployment_rate_u3_pct via explicit region_or_segment; keep data/robotics/deployments.jsonl as the single canonical source of truth for IFR robot density (no duplication in macro_labor_series) and join inside SQLite View #52 v_comparative_labor_and_robot_density.
- **Rationale**: Dedicated wage enum values prevent semantic pollution of P4.20 white_collar_wage_index queries, while keeping robotics_deployments as the single source of truth eliminates dual-table drift and preserves one canonical methodology_break_flag for China's NBS 5th Economic Census revision.
- **Affected Files**: `packages/schema/src/macro.ts`, `packages/schema/test/schema.test.ts`, `data/robotics/deployments.jsonl`, `packages/cli/src/db-builder.ts`

### P5.04-Q2: Phase 4 to Phase 5 cross-table boundary isolation on macro_labor_series
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.04 add Ring 2B labor series and historical IFR density rows without expanding Phase 4's certified 652-source / 7,856-cell inventory or breaking fred-bls and robotics-deployments offline replays?
- **Options Considered**:
  - (Recommended) Export PHASE4_MACRO_LABOR_PROVIDERS ('fred-bls', 'iea-eia-energy', 'lbnl-queued-up') in phase4-cards.ts and filter macro_labor_series inside both computePhase4SourceIds() and indexAllTableRefs(); emit P5.04 rows strictly under ilostat, eurostat-labor, and labor-unemployment-comparative with fresh src-labor-* source_ids and strictly disjoint robotics_deployments keys (preserving p4.size === 652, 0/7,856 unfilled_gap, and 0-diff Phase 4 replays). **[CHOSEN]**
  - Modify fred-bls.ts to emit US warehousing and comparative OECD/FRED series under provider_id 'fred-bls', expanding Phase 4's certified 652-source and 7,856-cell inventory.
  - Allow new src-labor-* sources to enter computePhase4SourceIds() and rewrite phase4-cards.test.ts and phase4-inventory.test.ts baselines during Phase 5.
- **Chosen Option**: (Recommended) Export PHASE4_MACRO_LABOR_PROVIDERS ('fred-bls', 'iea-eia-energy', 'lbnl-queued-up') in phase4-cards.ts and filter macro_labor_series inside both computePhase4SourceIds() and indexAllTableRefs(); emit P5.04 rows strictly under ilostat, eurostat-labor, and labor-unemployment-comparative with fresh src-labor-* source_ids and strictly disjoint robotics_deployments keys (preserving p4.size === 652, 0/7,856 unfilled_gap, and 0-diff Phase 4 replays).
- **Rationale**: Scoping phase4-cards.ts by PHASE4_MACRO_LABOR_PROVIDERS mirrors P5.03's RING2B_SPOF_NODE_IDS and PHASE4_FRONTIER_CLAIM_ORGS boundary design, keeping Phase 3/4 views, fred-bls replay, robotics-deployments replay, and zero-gap inventories byte-exact while keeping P5.04 cleanly discoverable for Phase 5 Wave 2.
- **Affected Files**: `packages/pipeline/src/adapters/phase4-cards.ts`, `data/registries/providers.yaml`, `packages/pipeline/src/adapters/labor-unemployment.ts`, `data/macro/macro-labor-series.jsonl`, `data/robotics/deployments.jsonl`

### P5.04-Q3: Live-verified 5-stream zero-auth Adapter #46 and upstream quirk routing
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.04 fetch reproducible SHA-verified multi-region labor and historical IFR robot-density series while routing around FRED 404s, deprecated ILOSTAT IDs, China NBS 403/TLS failures, and ifr.org soft-200 traps?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #46 (labor-unemployment.ts) caching live HTTP-200 artifacts across 5 streams: (1) FRED CSVs + Fed H.10 FX + 1 batched BLS API v1 POST; (2) Eurostat REST JSON-stat 2.0 (EU27_2020->EU, DE); (3) OECD SDMX CSV (DF_IALFS_UNE_M, DF_IALFS_EMP_WAP_Q, AV_AN_WAGE 7-dim); (4) ILOSTAT RPlumber (EAR_EMTA_*, LUU_2LU2/XLU3/XLU4, EMP_DWAP/2WAP/TEMP/2EMP, <=2026) + World Bank API v2; (5) 5 verified IFR historical density press releases (h1 check) + reused EU 2023/2025 source IDs; zero WAF/TLS bypass on China NBS. **[CHOSEN]**
  - Query China NBS directly by disabling TLS verification or attempting to scrape around data.stats.gov.cn HTTP 403.
  - Rely solely on World Bank annual series, omitting monthly/quarterly Eurostat slack, US NAICS 493 warehousing wages, OECD annual wages, and IFR 2015-2022 historical robot density.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #46 (labor-unemployment.ts) caching live HTTP-200 artifacts across 5 streams: (1) FRED CSVs + Fed H.10 FX + 1 batched BLS API v1 POST; (2) Eurostat REST JSON-stat 2.0 (EU27_2020->EU, DE); (3) OECD SDMX CSV (DF_IALFS_UNE_M, DF_IALFS_EMP_WAP_Q, AV_AN_WAGE 7-dim); (4) ILOSTAT RPlumber (EAR_EMTA_*, LUU_2LU2/XLU3/XLU4, EMP_DWAP/2WAP/TEMP/2EMP, <=2026) + World Bank API v2; (5) 5 verified IFR historical density press releases (h1 check) + reused EU 2023/2025 source IDs; zero WAF/TLS bypass on China NBS.
- **Rationale**: Every endpoint in Streams 1-5 was live-probed HTTP 200 without authentication on 2026-12-27, delivering real SHA-256 provenance and 0-diff offline replay while respecting WAF/TLS boundaries and reusing P5.01's canonical IFR URLs with zero duplicates.
- **Affected Files**: `packages/pipeline/src/adapters/labor-unemployment.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/labor-unemployment.test.ts`, `data/registries/providers.yaml`

### P5.04-Q4: Cross-country non-pooling, China measurement gap, dossier, and Finding #71
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.04 report incompatible cross-country labor definitions, China's denominator breaks, and counter-evidence?
- **Options Considered**:
  - (Recommended) Segregate incompatible definitions by region_or_segment, observation_kind (actual_* vs ILO estimate), and evidence_tier with zero cross-country pooled grand means and methodology_break_flag=true on China 2024-2025 density; author comparative-labor-and-robot-density.md covering China's triple measurement gap and steelmanned aging-pull / US warehousing-growth counter-evidence; append Paper VIII Finding #71 citing ONLY src-labor-* / src-rob-* sources. **[CHOSEN]**
  - Splice ILO modelled China 25+ EPOP and pre-/post-census NBS density into single uninterrupted national series and compute a pooled 6-economy unemployment average.
  - Skip writing a dossier for P5.04 because it carries a [DATA] tag, deferring all cross-country measurement caveats to P5.08.
- **Chosen Option**: (Recommended) Segregate incompatible definitions by region_or_segment, observation_kind (actual_* vs ILO estimate), and evidence_tier with zero cross-country pooled grand means and methodology_break_flag=true on China 2024-2025 density; author comparative-labor-and-robot-density.md covering China's triple measurement gap and steelmanned aging-pull / US warehousing-growth counter-evidence; append Paper VIII Finding #71 citing ONLY src-labor-* / src-rob-* sources.
- **Rationale**: Explicit definition segregation, China's triple denominator audit, and steelmanned demographic/warehousing counter-evidence prevent spurious correlations from distorting P5.06-P5.08 causal and breakeven modeling while keeping Finding #71 isolated from Phase 3/4 digest sets.
- **Affected Files**: `content/robotics/comparative-labor-and-robot-density.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

### P5.04-Q5: Pass 4aa hardening, SQLite View #52, and offline-replay CI gate
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which mechanical CI validator checks and unified SQLite view should P5.04 lock in place for downstream Ring 2B and Python modeling?
- **Options Considered**:
  - (Recommended) Extend validator.ts Pass 4aa (+ negative tests) to enforce wage/density canonical units & bounds, Ring 2B provider required metadata, ILO_MODEL_/WB_ILO_ epistemic isolation (estimate/projection_base + E5_STRUCTURAL_ESTIMATE only), and post-2026 cap on estimate rows; add SQLite View #52 v_comparative_labor_and_robot_density (pipeline.test.ts 52->53, zero pooled grand mean); add deterministic parser & 0-diff append_only offline replay tests in labor-unemployment.test.ts. **[CHOSEN]**
  - Skip extending Pass 4aa and rely solely on Zod MacroEconomicSeriesSchema validation.
  - Emit a pooled cross-country summary row inside v_comparative_labor_and_robot_density combining US U-6, EU SLACK, and ILO LU2.
- **Chosen Option**: (Recommended) Extend validator.ts Pass 4aa (+ negative tests) to enforce wage/density canonical units & bounds, Ring 2B provider required metadata, ILO_MODEL_/WB_ILO_ epistemic isolation (estimate/projection_base + E5_STRUCTURAL_ESTIMATE only), and post-2026 cap on estimate rows; add SQLite View #52 v_comparative_labor_and_robot_density (pipeline.test.ts 52->53, zero pooled grand mean); add deterministic parser & 0-diff append_only offline replay tests in labor-unemployment.test.ts.
- **Rationale**: Extended Pass 4aa checks mechanically block unit drift, missing metadata, post-2026 projection leakage, and mislabeled ILO modelled estimates, while View #52 delivers a reproducible 6-economy labor-and-robot-density panel for P5.05-P5.08 and P7.13.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `packages/pipeline/test/labor-unemployment.test.ts`

## `P5.05` (5 decisions)

### P5.05-Q1: Additive OccupationAutomationExposureSchema extensions, pre-P5.07 nullable S-curves, and replay preservation
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.05 store O*NET 31.1 raw sub-scores, OEWS wage dispersion, hybrid O*NET-SOC provenance, and secondary source FKs before P5.07 models 2030-2040 replacement S-curves, without fabricating placeholder 0% forecasts or breaking the 55-table manifest?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 55 intact (occupation_exposure stays upsert); relax replacement_rate_2030_{low,mid,high}_pct to nullable with all-null-or-monotonic superRefine(); add 15 empirical/provenance fields + OccupationAutomationExposureInput; wire secondary_source_ids array FK and expanded searchFields.body; preserve existing non-null P5.07 modeled fields during onet-oews.ts replay. **[CHOSEN]**
  - Keep replacement_rate_2030_* non-nullable and write placeholder 0.0 values during P5.05, conflating unmodeled baselines with 0% forecasts.
  - Prematurely fabricate uncalibrated 2030-2040 S-curves inside P5.05 before P5.06 causal econometrics and P5.07 TCO breakeven modeling.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 55 intact (occupation_exposure stays upsert); relax replacement_rate_2030_{low,mid,high}_pct to nullable with all-null-or-monotonic superRefine(); add 15 empirical/provenance fields + OccupationAutomationExposureInput; wire secondary_source_ids array FK and expanded searchFields.body; preserve existing non-null P5.07 modeled fields during onet-oews.ts replay.
- **Rationale**: All-null-or-monotonic relaxation cleanly separates empirical P5.05 measurement from modeled P5.07 S-curves without placeholder zeros, while replay preservation keeps upsert table onet-oews --offline --dry-run strictly 0-diff both now and post-P5.07.
- **Affected Files**: `packages/schema/src/robotics.ts`, `packages/schema/src/manifest.ts`, `packages/schema/test/schema.test.ts`, `packages/pipeline/src/adapters/onet-oews.ts`

### P5.05-Q2: 64-SOC employment-weighted roster across 9 sector groups and hybrid OEWS-to-O*NET crosswalk
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.05 select and map BLS OEWS May 2025 occupations across the 9 RepetitiveSectorGroupSchema groups while handling hybrid codes (51-2090, 51-2028, 31-1120) and retired SOC-2010 43-5081?
- **Options Considered**:
  - (Recommended) Curate a deterministic roster of 64 detailed U.S. SOC-2018 occupations (62.76M workers = 40.36% of 155.50M US OEWS employment, 0 sentinels) spanning all 9 groups (automotive_assembly 8, warehousing_logistics 7, food_prep_qsr 7, agriculture_harvesting 6, commercial_cleaning 6, construction_trades 8, retail_stocking 5, eldercare_support 5, white_collar_reference 12); apply explicit hybrid crosswalks (51-2090->51-2092.00, 51-2028->51-2022.00/51-2023.00, 31-1120->31-1121.00/31-1122.00); assign 53-7065 once to warehousing_logistics; require 100% OEWS+O*NET+Eloundou triple match; log unrated All Other residuals in PRISMA. **[CHOSEN]**
  - Dump all 830 detailed OEWS occupations into white_collar_reference, destroying reference-group comparator validity.
  - Use naive 6-digit prefix matching between OEWS and O*NET, silently dropping 5.96M core Assemblers and Home Health/Personal Care Aides.
- **Chosen Option**: (Recommended) Curate a deterministic roster of 64 detailed U.S. SOC-2018 occupations (62.76M workers = 40.36% of 155.50M US OEWS employment, 0 sentinels) spanning all 9 groups (automotive_assembly 8, warehousing_logistics 7, food_prep_qsr 7, agriculture_harvesting 6, commercial_cleaning 6, construction_trades 8, retail_stocking 5, eldercare_support 5, white_collar_reference 12); apply explicit hybrid crosswalks (51-2090->51-2092.00, 51-2028->51-2022.00/51-2023.00, 31-1120->31-1121.00/31-1122.00); assign 53-7065 once to warehousing_logistics; require 100% OEWS+O*NET+Eloundou triple match; log unrated All Other residuals in PRISMA.
- **Rationale**: Explicit curation with verified hybrid crosswalks captures 40.36% of the US OEWS workforce without losing 5.96M flagship assembly and eldercare workers or double-counting stockers (53-7065), giving P5.07 and P5.08 balanced, non-overlapping sector panels.
- **Affected Files**: `packages/pipeline/src/adapters/onet-oews.ts`, `data/robotics/occupation-exposure.jsonl`

### P5.05-Q3: Transparent O*NET 31.1 physical/Moravec formulas with keyboard-typing artifact guard and cognitive triangulation
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: What exact formulas should compute cognitive_automation_exposure_0_1, physical_repetitive_exposure_0_1, and moravec_dexterity_barrier_1_5 while preventing white-collar keyboard-typing false positives?
- **Options Considered**:
  - (Recommended) Set cognitive exposure = Eloundou (Science 2024, MIT) human_rating_beta plus store dv_rating_beta and Felten (SMJ 2021) AIOE on matched SOCs; gate physical_repetitive_exposure_0_1 by manual handling intensity 4.A.3.a.1/4.A.3.a.2 (excluding 4.A.3.a.3) as round4(n(handling)*(0.65*n(routine)+0.35*n(hand))); compute moravec_dexterity_barrier_1_5 from 0.45*n(dex)+0.35*n(unstr)+0.20*max(n(prox),1-n(indoors)) using fixed cutoffs 0.22/0.36/0.50/0.64. **[CHOSEN]**
  - Compute physical_repetitive_exposure_0_1 from raw 4.C.2.d.1.i without a physical-handling gate, creating keyboard-typing false positives.
  - Assign subjective hand-coded Moravec and cognitive exposure scores without transparent O*NET 31.1 and Eloundou formulas.
- **Chosen Option**: (Recommended) Set cognitive exposure = Eloundou (Science 2024, MIT) human_rating_beta plus store dv_rating_beta and Felten (SMJ 2021) AIOE on matched SOCs; gate physical_repetitive_exposure_0_1 by manual handling intensity 4.A.3.a.1/4.A.3.a.2 (excluding 4.A.3.a.3) as round4(n(handling)*(0.65*n(routine)+0.35*n(hand))); compute moravec_dexterity_barrier_1_5 from 0.45*n(dex)+0.35*n(unstr)+0.20*max(n(prox),1-n(indoors)) using fixed cutoffs 0.22/0.36/0.50/0.64.
- **Rationale**: Gating repetitive motions with 4.A.3.a.1/4.A.3.a.2 eliminates the verified O*NET keyboard-typing artifact while persisting every raw 1-5 sub-score lets downstream analyses test alternative weights; peer-reviewed Eloundou + Felten benchmarks prevent ad hoc bias.
- **Affected Files**: `packages/pipeline/src/adapters/onet-oews.ts`, `packages/pipeline/test/onet-oews.test.ts`, `content/robotics/onet-oews-eight-sector-exposure.md`

### P5.05-Q4: Zero-auth Adapter #47 (onet-oews.ts), upstream quirk routing, and Phase 3/4 boundary isolation
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should Adapter #47 fetch, cache, and parse O*NET 31.1, BLS OEWS May 2025, Eloundou, and Felten bundles while handling 30s timeout limits, ZIP suffix collisions, BLS HEAD 403, and Phase 3/4 isolation?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #47 (onet-oews.ts, ring 2B, paper_6) caching 4 SHA-256-verified metadata_only bundles under .cache/raw/onet-oews/<YYYY-MM-DD>/: db_31_1_csv.zip (timeoutMs: 120000, exact basename ZIP lookup, line pre-filter), oesm25nat.zip (GET with DEFAULT_BLS_WEB_USER_AGENT), Eloundou occ_level.csv (MIT), and Felten AIOE_DataAppendix.xlsx (Report-Attribution), using fresh src-onet-*/src-oews-*/src-eloundou-*/src-felten-* IDs with zero Phase 3/4 drift. **[CHOSEN]**
  - Fetch uncompressed individual O*NET CSVs (77+ MB) and burn anonymous BLS API v1 25-req/day quota.
  - Hardcode static O*NET and OEWS tables directly inside TypeScript without cached SHA-256 raw artifacts.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #47 (onet-oews.ts, ring 2B, paper_6) caching 4 SHA-256-verified metadata_only bundles under .cache/raw/onet-oews/<YYYY-MM-DD>/: db_31_1_csv.zip (timeoutMs: 120000, exact basename ZIP lookup, line pre-filter), oesm25nat.zip (GET with DEFAULT_BLS_WEB_USER_AGENT), Eloundou occ_level.csv (MIT), and Felten AIOE_DataAppendix.xlsx (Report-Attribution), using fresh src-onet-*/src-oews-*/src-eloundou-*/src-felten-* IDs with zero Phase 3/4 drift.
- **Rationale**: Four live-verified zero-auth bundles deliver complete SHA-256 provenance and fast offline replay with zero API-quota risk, zero WAF bypass, exact basename ZIP matching against abilities_to_work_activities.csv, and full Phase 3/4 boundary isolation.
- **Affected Files**: `packages/pipeline/src/adapters/onet-oews.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/onet-oews.test.ts`, `data/registries/providers.yaml`

### P5.05-Q5: Validator Pass 4ak, SQLite View #53 v_occupation_exposure_panel, dossier, and Paper VIII Finding #72
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which mechanical CI checks, SQLite views, dossier caveats, and Paper VIII finding should P5.05 lock for occupation_exposure?
- **Options Considered**:
  - (Recommended) Add Validator Pass 4ak (+ negative tests) covering unique (country_iso2, soc_or_isco_code), all 9 sector groups populated, SOC-2018 grammar/wage monotonicity/2080h parity, US O*NET 31.1 provenance completeness, paired P5.07 S-curve monotonicity, and white_collar_reference physical exposure <= 0.25; append View #53 v_occupation_exposure_panel (53 SQL / 54 JSON, non-pooled); author onet-oews-eight-sector-exposure.md with steelmanned counter-evidence; append Paper VIII Finding #72 citing only src-onet-*/src-oews-*/src-eloundou-*/src-felten-*. **[CHOSEN]**
  - Rely solely on Zod OccupationAutomationExposureSchema validation without Pass 4ak or SQLite View #53.
  - Compute a single pooled grand mean combining manual physical sectors and white-collar reference occupations.
- **Chosen Option**: (Recommended) Add Validator Pass 4ak (+ negative tests) covering unique (country_iso2, soc_or_isco_code), all 9 sector groups populated, SOC-2018 grammar/wage monotonicity/2080h parity, US O*NET 31.1 provenance completeness, paired P5.07 S-curve monotonicity, and white_collar_reference physical exposure <= 0.25; append View #53 v_occupation_exposure_panel (53 SQL / 54 JSON, non-pooled); author onet-oews-eight-sector-exposure.md with steelmanned counter-evidence; append Paper VIII Finding #72 citing only src-onet-*/src-oews-*/src-eloundou-*/src-felten-*.
- **Rationale**: Pass 4ak mechanically prevents duplicate SOCs, missing sectors, inverted wages, missing raw sub-scores, bad S-curve ordering, and keyboard-typing artifacts, while View #53 gives P5.07-P5.09 and Observatory Lens 8 a reproducible non-pooled SQLite contract.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/test/pipeline.test.ts`, `content/robotics/onet-oews-eight-sector-exposure.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P5.06` (5 decisions)

### P5.06-Q1: Phase 4 <-> Phase 5 cross-table boundary isolation for real_world_rcts
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.06 append physical_robotics studies to real-world-rcts.jsonl without breaking Phase 4's certified 652-source / 7,856-cell inventory, phase4-cards 0-diff replay, or P4.24's 6-pillar ecological-validity report and README lock?
- **Options Considered**:
  - (Recommended) Export RING2B_RCT_PILLAR = 'physical_robotics' in phase4-cards.ts and exclude it inside both computePhase4SourceIds() and indexAllTableRefs(); scope phase4-inventory.ts Domain G to non-robotics (47 rows, 0/7,856 unfilled_gap); keep v_ecological_ground_truth unfiltered across all 7 pillars (71 rows); scope ecological-validity.ts (P4.24) and ecological-validity.test.ts R9 D4 README check to non-robotics. **[CHOSEN]**
  - Allow physical_robotics rows and src-p506-* sources to expand Phase 4's certified 652-source / 7,856-cell inventory and mutate content/audits/README.md.
  - Create a redundant 56th canonical table outside data/observations/real-world-rcts.jsonl, violating ROADMAP.md Target Files.
- **Chosen Option**: (Recommended) Export RING2B_RCT_PILLAR = 'physical_robotics' in phase4-cards.ts and exclude it inside both computePhase4SourceIds() and indexAllTableRefs(); scope phase4-inventory.ts Domain G to non-robotics (47 rows, 0/7,856 unfilled_gap); keep v_ecological_ground_truth unfiltered across all 7 pillars (71 rows); scope ecological-validity.ts (P4.24) and ecological-validity.test.ts R9 D4 README check to non-robotics.
- **Rationale**: Excluding physical_robotics in both computePhase4SourceIds() and indexAllTableRefs() keeps Phase 4's 652 certified digest artifacts byte-for-byte replayable, while keeping v_ecological_ground_truth unfiltered preserves a single unified cross-ring ground-truth SQLite view matching P5.03's claim-auditor.ts pattern.
- **Affected Files**: `packages/pipeline/src/adapters/phase4-cards.ts`, `packages/cli/src/phase4-inventory.ts`, `packages/cli/src/ecological-validity.ts`, `packages/cli/test/ecological-validity.test.ts`

### P5.06-Q2: Additive RealWorldImpactStudySchema extensions and anti-pooling sign/unit discipline
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.06 represent quasi-experimental causal robot-employment econometrics inside RealWorldImpactStudySchema without mutating any of the 47 existing append_only rows or pooling incompatible units?
- **Options Considered**:
  - (Recommended) Keep 55 tables and all 47 Phase 4 rows immutable; add causal_econometric_study, quasi_experimental_iv_shift_share, quasi_experimental_event_study, quasi_experimental_counterfactual, and 8 nullable/defaulted causal fields (incl. secondary_source_ids FK -> sources); record verbatim %/pp units only when paired with exact treatment shock, zero synthesized CIs, null measured_effect_pct on observational_no_control rows, and zero pooled grand mean. **[CHOSEN]**
  - Force shift-share IV and event studies into rct_field_experiment / human_standard_tools without institutional_regime or identification_strategy metadata.
  - Convert heterogeneous elasticities (workers/robot, pp emp/pop, 1-SD %, firm %) into a single synthetic cross-regime pooled average.
- **Chosen Option**: (Recommended) Keep 55 tables and all 47 Phase 4 rows immutable; add causal_econometric_study, quasi_experimental_iv_shift_share, quasi_experimental_event_study, quasi_experimental_counterfactual, and 8 nullable/defaulted causal fields (incl. secondary_source_ids FK -> sources); record verbatim %/pp units only when paired with exact treatment shock, zero synthesized CIs, null measured_effect_pct on observational_no_control rows, and zero pooled grand mean.
- **Rationale**: Nullable/defaulted additive extensions guarantee append-only immutability and 0-diff metr replay while preventing conflation of shift-share IVs with RCTs or incompatible treatment units.
- **Affected Files**: `packages/schema/src/core.ts`, `packages/schema/src/manifest.ts`, `packages/schema/test/schema.test.ts`

### P5.06-Q3: 24-study balanced causal cohort and counter-evidence composition
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which peer-reviewed causal econometrics studies and enterprise warehouse audits should populate physical_robotics across US, DE/EU, JP/KR, China, cross-country, and Amazon regimes?
- **Options Considered**:
  - (Recommended) Populate 24 verbatim-verified physical_robotics rows (47 -> 71): US wage-arbitrage/spillovers (4), DE/EU union absorption & firm-vs-market reallocation (8), cross-country controls (2), JP/KR aging shortage-pull + Kim 2024 counter-evidence (5), China CEES + Giuntella EJ 2024 (2), and Amazon SEC/Shreveport/Berkeley+Berkers observational warehouse audits (3, measured_effect_pct: null). **[CHOSEN]**
  - Include only Acemoglu-Restrepo (US), Dauth (Germany), and Amazon PR press releases without firm-vs-market, China, Korea counter-evidence, or independent warehouse audits.
  - Include pre-2017 robotics studies, violating Pass 4ac's 2017-01-01 published_at floor.
- **Chosen Option**: (Recommended) Populate 24 verbatim-verified physical_robotics rows (47 -> 71): US wage-arbitrage/spillovers (4), DE/EU union absorption & firm-vs-market reallocation (8), cross-country controls (2), JP/KR aging shortage-pull + Kim 2024 counter-evidence (5), China CEES + Giuntella EJ 2024 (2), and Amazon SEC/Shreveport/Berkeley+Berkers observational warehouse audits (3, measured_effect_pct: null).
- **Rationale**: All 24 selected studies passed live HTTP 200 OpenAlex or primary verification, respect Pass 4ac's 2017-01-01 floor, and embed explicit counter-evidence inside every regime.
- **Affected Files**: `data/observations/real-world-rcts.jsonl`, `data/observations/sources.jsonl`

### P5.06-Q4: Zero-auth Adapter #48 robotics-econometrics, View #54, and analyze:robot-labor CLI
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.06 ingest primary artifacts with reproducible SHA-256 provenance and expose integrated causal + P5.04/P5.05/Amazon analytics?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #48 robotics-econometrics.ts fetching 25 fresh src-p506-* metadata_only artifacts (23 OpenAlex CC0 JSONs + Amazon Shreveport + UC Berkeley) while reusing 10 canonical Amazon sources (dup_urls=4, 0-diff offline replay, 1 PRISMA log); append View #54 v_robotics_causal_econometrics (54 SQL / 55 JSON); build zero-dep analyze:robot-labor CLI coupling live P5.04/P5.05/FY2020-FY2025 Amazon panels with H1-H3 tests. **[CHOSEN]**
  - Hand-edit real-world-rcts.jsonl and sources.jsonl directly without an offline-replayable adapter or CLI analyzer.
  - Scrape paywalled publisher HTML pages (UChicago Press, OUP, Elsevier) that trigger HTTP 403/WAF blocks instead of OpenAlex CC0 metadata JSON.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #48 robotics-econometrics.ts fetching 25 fresh src-p506-* metadata_only artifacts (23 OpenAlex CC0 JSONs + Amazon Shreveport + UC Berkeley) while reusing 10 canonical Amazon sources (dup_urls=4, 0-diff offline replay, 1 PRISMA log); append View #54 v_robotics_causal_econometrics (54 SQL / 55 JSON); build zero-dep analyze:robot-labor CLI coupling live P5.04/P5.05/FY2020-FY2025 Amazon panels with H1-H3 tests.
- **Rationale**: OpenAlex CC0 work JSON avoids publisher WAF blocks with 100% real cached SHA-256 hashes and zero copyrighted prose, while reusing src-amazon-10k-fy2025 preserves dup_urls=4 and analyze:robot-labor delivers a reproducible SQLite contract for P5.07-P5.08.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-econometrics.ts`, `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/test/robotics-econometrics.test.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/robotics-labor-econometrics.ts`, `packages/cli/src/index.ts`, `packages/cli/test/robotics-labor-econometrics.test.ts`, `packages/cli/test/pipeline.test.ts`, `package.json`, `data/registries/providers.yaml`

### P5.06-Q5: Validator Pass 4al, dossier, cross-ring mechanism prose, and Paper VIII Finding #73
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which mechanical CI checks should lock physical_robotics quality permanently and how should P5.06 synthesize findings without triggering phase4-cards digest drift?
- **Options Considered**:
  - (Recommended) Add Validator Pass 4al (5 invariants + negative tests: required causal fields, >=2 studies per 5 core regimes, unique/non-self secondary_source_ids, quasi-experimental vs observational pairing, not_applicable novelty/verification); author 8-section empirical-robot-employment-studies.md w/ steelmanned counter-evidence & 2027-2030 falsification triggers; append Finding #73 citing only src-p506-* + src-rob-amzn-*; enrich mech-dual-front-displacement-fiscal-contraction prose only; update docs & mark P5.06 [x]. **[CHOSEN]**
  - Rely solely on Pass 4ac without regime-coverage, causal-metadata, or quasi-experimental pairing guards.
  - Add Phase 4 source_ids to mechanisms.yaml or Finding #73, triggering spurious phase4-cards digest diffs.
- **Chosen Option**: (Recommended) Add Validator Pass 4al (5 invariants + negative tests: required causal fields, >=2 studies per 5 core regimes, unique/non-self secondary_source_ids, quasi-experimental vs observational pairing, not_applicable novelty/verification); author 8-section empirical-robot-employment-studies.md w/ steelmanned counter-evidence & 2027-2030 falsification triggers; append Finding #73 citing only src-p506-* + src-rob-amzn-*; enrich mech-dual-front-displacement-fiscal-contraction prose only; update docs & mark P5.06 [x].
- **Rationale**: Pass 4al enforces balanced institutional coverage and identification integrity in CI, while excluding Phase 4 source_ids from Finding #73 and mechanisms.yaml prevents spurious phase4-cards digest churn.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/robotics/empirical-robot-employment-studies.md`, `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P5.07` (5 decisions)

### P5.07-Q1: Additive OccupationAutomationExposureSchema Extensions & Dual-Adapter 0-Diff Replay
- **Recorded**: `2026-12-27T18:20:00.000Z` · **Reversibility**: `moderate`
- **Question**: How should P5.07 persist modeled breakeven and 2030-2040 uncertainty bands while keeping DATASET_MANIFEST.length === 55 and guaranteeing 0-diff offline replays for both onet-oews and robotics-tco?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 55 and the 64 US SOC-2018 rows in occupation-exposure.jsonl (4-region breakevens live in analyze:robotics-tco + dossier); add 11 nullable/defaulted fields (2035/2040 low/high bounds, employer_benefit_multiplier, fully_loaded_annual_wage_usd, robot_fte_annual_tco_mid_usd, tco_wage_ratio_2030_mid, tco_model_evidence_tier='E5_STRUCTURAL_ESTIMATE', tco_model_source_ids FK, tco_model_notes) leaving P5.05 notes/secondary_source_ids untouched; harden .superRefine() backward-compatibly; preserve all 17 P5.07 columns verbatim in onet-oews.ts for dual-adapter 0-diff replay. **[CHOSEN]**
  - Add synthetic EU/JP/KR/CN duplicate rows directly inside occupation-exposure.jsonl without native O*NET/OEWS task ratings, weakening Pass 4ak provenance uniformity.
  - Overwrite P5.05's existing notes and secondary_source_ids fields with TCO provenance and drop 2035/2040 low/high uncertainty bounds.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 55 and the 64 US SOC-2018 rows in occupation-exposure.jsonl (4-region breakevens live in analyze:robotics-tco + dossier); add 11 nullable/defaulted fields (2035/2040 low/high bounds, employer_benefit_multiplier, fully_loaded_annual_wage_usd, robot_fte_annual_tco_mid_usd, tco_wage_ratio_2030_mid, tco_model_evidence_tier='E5_STRUCTURAL_ESTIMATE', tco_model_source_ids FK, tco_model_notes) leaving P5.05 notes/secondary_source_ids untouched; harden .superRefine() backward-compatibly; preserve all 17 P5.07 columns verbatim in onet-oews.ts for dual-adapter 0-diff replay.
- **Rationale**: Preserving P5.05 notes and secondary_source_ids prevents epistemic conflation between E1 O*NET/OEWS data and E5 structural TCO modeling, keeps occupation_exposure strictly anchored to 64 rated US SOC-2018 rows, and ensures dual-adapter 0-diff offline replay under upsert policy.
- **Affected Files**: `packages/schema/src/robotics.ts`, `packages/schema/src/manifest.ts`, `packages/schema/test/schema.test.ts`, `packages/pipeline/src/adapters/onet-oews.ts`, `packages/pipeline/test/onet-oews.test.ts`

### P5.07-Q2: Closed-Form CRF Robot-FTE TCO Equation, Multi-Shift Utilization & 1:N Teleop Accounting
- **Recorded**: `2026-12-27T18:20:00.000Z` · **Reversibility**: `easy`
- **Question**: What transparent closed-form unit-economics equation should compute robot_fte_annual_tco_mid_usd and robot_fte_breakeven_capex_usd across sectors and hardware regimes?
- **Options Considered**:
  - (Recommended) Use a closed-form Capital Recovery Factor (CRF) model across 3 humanoid regimes (optimistic $25k+$5k/5yr/8%/12% maint/85% uptime/0.95 speed/1:20 teleop; central_2030 $40k+$10k/4yr/10%/18% maint/$4.8k sw/75% uptime/0.80 speed/1:8 teleop/5 MWh @ $50/MWh; conservative $65k+$15k/3yr/12%/25% maint/60% uptime/0.65 speed/1:3 teleop) plus amazon-proteus-amr and fanuc-industrial-6axis-ref baselines, sector shift factors (1.0-2.0), and exact CapEx* inversion (theta_asp=0.80). **[CHOSEN]**
  - Use straight-line OEM ASP / 5 years with zero maintenance, zero integration, zero teleop supervision, and flat 3-shift 100% uptime everywhere.
  - Treat robot-FTE TCO as an opaque vendor RaaS quote without closed-form CapEx* derivation or sensitivity to teleop ratio N.
- **Chosen Option**: (Recommended) Use a closed-form Capital Recovery Factor (CRF) model across 3 humanoid regimes (optimistic $25k+$5k/5yr/8%/12% maint/85% uptime/0.95 speed/1:20 teleop; central_2030 $40k+$10k/4yr/10%/18% maint/$4.8k sw/75% uptime/0.80 speed/1:8 teleop/5 MWh @ $50/MWh; conservative $65k+$15k/3yr/12%/25% maint/60% uptime/0.65 speed/1:3 teleop) plus amazon-proteus-amr and fanuc-industrial-6axis-ref baselines, sector shift factors (1.0-2.0), and exact CapEx* inversion (theta_asp=0.80).
- **Rationale**: The CRF model mirrors P4.21 GPU depreciation rigor, exposes every parameter for sensitivity sweeps, captures multi-shift amortization and 1:N teleop supervision drag where 0/24 VLAs disclose continuous intervention %, and benchmarks against mature AMR and 6-axis baselines.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-tco.ts`, `packages/cli/src/robotics-tco-scurves.ts`, `packages/pipeline/test/robotics-tco.test.ts`

### P5.07-Q3: Empirical BLS ECEC Q3 2026 Employer Burden & 4-Region Wage Calibration
- **Recorded**: `2026-12-27T18:20:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P5.07 ground employer benefit/payroll-tax burden empirically across the US and calibrate EU/DE, JP/KR, and CN/EM wage bands without double-counting Eurostat labour costs?
- **Options Considered**:
  - (Recommended) Build zero-auth Adapter #49 robotics-tco caching Public-Domain BLS ECEC Sep 2026 Table 4 (USDL-26-1860, released 2026-12-16, src-p507-bls-ecec-2026-q3, dup_urls=4) for exact US Total Comp/Wages multipliers (1.2395x-1.5290x, with Footnote 2 agriculture proxy caveat), paired with live P5.04 SQLite series: EU-27/DE un-multiplied Eurostat lc_lci_lev x 1,750 hr/yr, JP/KR ILOSTAT USD x 12 x 1.18x/1.20x + weak-yen sensitivity, and CN ILOSTAT 2022 ISIC C/H under both Western and $18k-$28k domestic BOM ASPs. **[CHOSEN]**
  - Apply a flat guessed 1.30x benefits multiplier to all US occupations and also erroneously multiply Eurostat lc_lci_lev by 1.30x (double-counting EU payroll taxes).
  - Hard-code regional wage bands from memory without citing BLS ECEC USDL-26-1860 or reading live P5.04 SQLite wage series.
- **Chosen Option**: (Recommended) Build zero-auth Adapter #49 robotics-tco caching Public-Domain BLS ECEC Sep 2026 Table 4 (USDL-26-1860, released 2026-12-16, src-p507-bls-ecec-2026-q3, dup_urls=4) for exact US Total Comp/Wages multipliers (1.2395x-1.5290x, with Footnote 2 agriculture proxy caveat), paired with live P5.04 SQLite series: EU-27/DE un-multiplied Eurostat lc_lci_lev x 1,750 hr/yr, JP/KR ILOSTAT USD x 12 x 1.18x/1.20x + weak-yen sensitivity, and CN ILOSTAT 2022 ISIC C/H under both Western and $18k-$28k domestic BOM ASPs.
- **Rationale**: BLS ECEC USDL-26-1860 provides exact Public-Domain occupational burden ratios spanning 29 pp (1.2395x food service to 1.5290x mfg production), leaving Eurostat lc_lci_lev un-multiplied eliminates double-counting, and dual-ASP China testing reflects Unitree/AgiBot BOM deflation.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-tco.ts`, `packages/cli/src/robotics-tco-scurves.ts`, `data/observations/sources.jsonl`, `data/registries/providers.yaml`

### P5.07-Q4: 4-Factor Multiplicative Logistic S-Curves, Layer-6 SPOF Supply Check & P5.06 Haircuts
- **Recorded**: `2026-12-27T18:20:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P5.07 translate TCO parity, Moravec barriers, teleop limits, Layer-6 SPOF ceilings, and P5.06 institutional regimes into bounded 2030/2035/2040 replacement S-curves without leaking cognitive AI displacement into physical robotics?
- **Options Considered**:
  - (Recommended) Compute gross task-FTE physical replacement (E5_STRUCTURAL_ESTIMATE, distinct from net unemployment in P5.08) via C_task * Phi_econ * Psi_Moravec * S_diff * alpha_inst with white_collar_reference quarantined <=2.0% 2030 mid / <=5.0% 2040 high, BOM floors + -8/-12/-16%/yr TCO learning curves, US fleet supply-feasibility check vs. P5.01 IFR 603k/yr and P5.03 SPOFs, and P5.06 institutional haircuts (US 1.00x, EU/DE 0.65x, JP/KR 1.10x, CN 0.85x), zero cross-sector grand mean. **[CHOSEN]**
  - Model replacement solely as a binary step function (100% replaced the day W_loaded > TCO_FTE), ignoring Moravec barriers, task bundling, capital turnover, and SPOF output ceilings.
  - Apply a single global institutional elasticity across US/EU/JP-KR/CN, contradicting P5.06's verified regime divergence.
- **Chosen Option**: (Recommended) Compute gross task-FTE physical replacement (E5_STRUCTURAL_ESTIMATE, distinct from net unemployment in P5.08) via C_task * Phi_econ * Psi_Moravec * S_diff * alpha_inst with white_collar_reference quarantined <=2.0% 2030 mid / <=5.0% 2040 high, BOM floors + -8/-12/-16%/yr TCO learning curves, US fleet supply-feasibility check vs. P5.01 IFR 603k/yr and P5.03 SPOFs, and P5.06 institutional haircuts (US 1.00x, EU/DE 0.65x, JP/KR 1.10x, CN 0.85x), zero cross-sector grand mean.
- **Rationale**: Multiplicative gating ensures economic payback alone cannot override unsolved tactile dexterity, licensure walls, or NdFeB/actuator bottlenecks, quarantines cognitive AI from physical robotics before P5.08, and honors P5.06 regional institutional differences.
- **Affected Files**: `packages/pipeline/src/adapters/robotics-tco.ts`, `packages/cli/src/robotics-tco-scurves.ts`, `content/robotics/repetitive-workspace-replacement-curves.md`

### P5.07-Q5: Validator Pass 4am, SQLite View #55, analyze:robotics-tco, 8-Section Dossier & Finding #74
- **Recorded**: `2026-12-27T18:20:00.000Z` · **Reversibility**: `easy`
- **Question**: What mechanical CI invariants, SQLite views, CLI surfaces, and synthesis records should lock P5.07 without perturbing Phase 3 or Phase 4 certified locks?
- **Options Considered**:
  - (Recommended) Add Validator Pass 4am (5 invariants + negative tests: 64/64 completeness & E5 tier, wage/ratio arithmetic parity, 9-cell monotonicity, white-collar <=2.0%/<=5.0% ceiling, unique non-empty tco_model_source_ids); extend #53 and append #55 v_robotics_tco_replacement_curves (55 SQL / 56 JSON, zero grand mean); build analyze:robotics-tco; author 8-section repetitive-workspace-replacement-curves.md; append Finding #74 (E5, Ring 2B sources only, zero Phase 3/4 source_ids); enrich mech-dual-front-displacement-fiscal-contraction prose only; update docs & mark P5.07 [x]. **[CHOSEN]**
  - Rely solely on Pass 4ak without arithmetic-parity, 9-cell monotonicity, or white-collar physical-ceiling invariants.
  - Cite Phase 3/4 source_ids inside tco_model_source_ids or Finding #74, risking unintended phase4-cards / ring1b-cards digest drift.
- **Chosen Option**: (Recommended) Add Validator Pass 4am (5 invariants + negative tests: 64/64 completeness & E5 tier, wage/ratio arithmetic parity, 9-cell monotonicity, white-collar <=2.0%/<=5.0% ceiling, unique non-empty tco_model_source_ids); extend #53 and append #55 v_robotics_tco_replacement_curves (55 SQL / 56 JSON, zero grand mean); build analyze:robotics-tco; author 8-section repetitive-workspace-replacement-curves.md; append Finding #74 (E5, Ring 2B sources only, zero Phase 3/4 source_ids); enrich mech-dual-front-displacement-fiscal-contraction prose only; update docs & mark P5.07 [x].
- **Rationale**: Pass 4am mechanically catches arithmetic drift, inverted trajectories, and cognitive-to-physical leakage in CI, while View #55 and analyze:robotics-tco expose a non-pooled contract for P5.08, P5.09, P7.13, and Lens 8 without touching Phase 3/4 certified locks.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/robotics-tco-scurves.ts`, `packages/cli/src/index.ts`, `packages/cli/test/robotics-tco-scurves.test.ts`, `packages/cli/test/pipeline.test.ts`, `package.json`, `content/robotics/repetitive-workspace-replacement-curves.md`, `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P5.08` (5 decisions)

### P5.08-Q1: Reproducible Dual-Front Equilibrium Engine & SQLite View #56 vs. Prose-Only Synthesis
- **Recorded**: `2026-12-27T19:01:00.000Z` · **Reversibility**: `moderate`
- **Question**: Should P5.08 synthesize the dual-front cognitive + physical automation shock purely as static prose/tables in content/robotics/dual-front-unemployment-synthesis.md, jump ahead into Python analysis/robotics_labor.py, or ship a zero-dependency deterministic TypeScript engine paired with read-only SQLite View #56 v_dual_front_exposure_summary?
- **Options Considered**:
  - (Recommended) Ship a zero-dependency deterministic TypeScript engine packages/cli/src/dual-front-equilibrium.ts (bun run analyze:dual-front [--json] in packages/cli/src/index.ts & package.json, + packages/cli/test/dual-front-equilibrium.test.ts) paired with read-only SQLite View #56 v_dual_front_exposure_summary (packages/cli/src/db-builder.ts, updating packages/cli/test/pipeline.test.ts 56 -> 57), keeping DATASET_MANIFEST.length === 55, zero Zod schema churn, occupation_exposure (64), macro_labor_series, demographics-fiscal.jsonl (0, P7.02), forecasts.jsonl (56, P5.09), ADAPTER_REGISTRY (49), and analysis/robotics_labor.py (P7.13) untouched. View #56 emits 9 strictly non-pooled per-sector rows (zero cross-sector pooled grand mean). **[CHOSEN]**
  - Write static prose/tables strictly inside content/robotics/dual-front-unemployment-synthesis.md with no SQLite view or CLI analyzer.
  - Build Python analysis/robotics_labor.py early ahead of P7.07 uv bootstrapping and add a 56th manifest table for dual-front scenarios.
- **Chosen Option**: (Recommended) Ship a zero-dependency deterministic TypeScript engine packages/cli/src/dual-front-equilibrium.ts (bun run analyze:dual-front [--json] in packages/cli/src/index.ts & package.json, + packages/cli/test/dual-front-equilibrium.test.ts) paired with read-only SQLite View #56 v_dual_front_exposure_summary (packages/cli/src/db-builder.ts, updating packages/cli/test/pipeline.test.ts 56 -> 57), keeping DATASET_MANIFEST.length === 55, zero Zod schema churn, occupation_exposure (64), macro_labor_series, demographics-fiscal.jsonl (0, P7.02), forecasts.jsonl (56, P5.09), ADAPTER_REGISTRY (49), and analysis/robotics_labor.py (P7.13) untouched. View #56 emits 9 strictly non-pooled per-sector rows (zero cross-sector pooled grand mean).
- **Rationale**: Mirrors the repository's established [THEORY] architecture (analyze:demand, analyze:robotics-tco, analyze:bubbles) on Bun 1.4.2 without violating P7.07's Python boundary, mechanically anchors every dual-front wage-bill and overlap number in live SQLite, and exposes dist/views/v_dual_front_exposure_summary.json directly for P5.09 and Observatory Lens 8.
- **Affected Files**: `packages/cli/src/dual-front-equilibrium.ts`, `packages/cli/test/dual-front-equilibrium.test.ts`, `packages/cli/src/db-builder.ts`, `packages/cli/src/index.ts`, `packages/cli/test/pipeline.test.ts`, `package.json`

### P5.08-Q2: Live Zero-Auth Demographic (2025-2040) & OECD DF_RSOECD Provenance While Keeping demographics-fiscal.jsonl Untouched for P7.02
- **Recorded**: `2026-12-27T19:01:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P5.08 source verified working-age population shrinkage (China, EU, Germany, Japan, Korea vs. US) and OECD labor-vs-CIT tax-share wedges cleanly without encroaching on P7.02?
- **Options Considered**:
  - (Recommended) Keep data/history/demographics-fiscal.jsonl strictly at 0 rows (reserved for P7.02 multi-decade UN WPP + OECD Revenue bulk ingestion) and ADAPTER_REGISTRY at 49 adapters. Live-fetch and SHA-256-cache under .cache/raw/dual-front/<YYYY-MM-DD>/ a lean set of 4-5 HTTP 200 metadata_only primary PrimarySource entries (src-p508-*, dup_urls = 4 unchanged, zero WAF bypass) and emit 1 PrismaScreeningLog (119 -> 120, paper_id: 'paper_6'): World Bank source=40 SP.POP.1564.TO (2025-2040), World Bank WDI SP.POP.DPND.OL (2015-2025), OECD SDMX DSD_REV_COMP_OECD@DF_RSOECD 2022 S13 (USA;DEU;JPN;KOR), and 1-2 OpenAlex CC0 reallocation/aging papers (Autor & Dorn 2013 AER; Acemoglu & Restrepo 2022 REStud). **[CHOSEN]**
  - Populate data/history/demographics-fiscal.jsonl early during P5.08, encroaching on P7.02's dedicated adapter and schema boundary.
  - Hard-code textbook demographic contraction percentages and generic 60%-75% OECD tax ranges without live-verifying World Bank source=40 or OECD DF_RSOECD country numbers.
- **Chosen Option**: (Recommended) Keep data/history/demographics-fiscal.jsonl strictly at 0 rows (reserved for P7.02 multi-decade UN WPP + OECD Revenue bulk ingestion) and ADAPTER_REGISTRY at 49 adapters. Live-fetch and SHA-256-cache under .cache/raw/dual-front/<YYYY-MM-DD>/ a lean set of 4-5 HTTP 200 metadata_only primary PrimarySource entries (src-p508-*, dup_urls = 4 unchanged, zero WAF bypass) and emit 1 PrismaScreeningLog (119 -> 120, paper_id: 'paper_6'): World Bank source=40 SP.POP.1564.TO (2025-2040), World Bank WDI SP.POP.DPND.OL (2015-2025), OECD SDMX DSD_REV_COMP_OECD@DF_RSOECD 2022 S13 (USA;DEU;JPN;KOR), and 1-2 OpenAlex CC0 reallocation/aging papers (Autor & Dorn 2013 AER; Acemoglu & Restrepo 2022 REStud).
- **Rationale**: Grounding demographic contraction and OECD tax composition in live-probed, SHA-256-cached World Bank source=40 and OECD DF_RSOECD responses gives P5.08 exact verifiable country numbers while strictly respecting P7.02's ownership of demographics-fiscal.jsonl.
- **Affected Files**: `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`, `packages/cli/src/dual-front-equilibrium.ts`, `ATTRIBUTION.md`

### P5.08-Q3: Coupled Dual-Front Stock-Flow Unemployment, Reallocation Pincer & Non-Pooled 6-Economy Demographic Offset Math
- **Recorded**: `2026-12-27T19:01:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P5.08 mathematically couple P4.23 white-collar cognitive displacement with P5.07 physical replacement across US, CN, EU, DE, JP, and KR without double-counting dual-exposed occupations, violating non-pooling rules, or ignoring Layer-6 SPOF ceilings and demographic shrinkage?
- **Options Considered**:
  - (Recommended) Formulate a closed-form E5_STRUCTURAL_ESTIMATE Dual-Front Stock-Flow Equilibrium model (zero subjective Brier odds deferred to P5.09; pooledCrossCountryMean: null) enforcing 5 invariants: (1) inclusion-exclusion g_dual = g_cog + g_phys - g_cog * g_phys across cognitive (2/5/8%, 5/14/22%, 10/25/38% over 2030/2035/2040) and P5.07 physical S-curves (unconstrained and Layer-6 SPOF supply-capped at 1.5x global IFR capacity); (2) reallocation pincer dropping rho_base 0.70-0.85 to rho_dual 0.35-0.55 when entry-level cognitive and routine manual sinks compress together; (3) non-pooled US/CN/EU/DE/JP/KR trajectories keeping native slack metrics isolated (U-6, SLACK, LU2, CN 15-24); (4) World Bank source=40 demographic offset (USA +1.98% vs. EUU -10.38%, DEU -11.09%, CHN -13.23%, JPN -16.49%, KOR -20.95% by 2040) + P5.06 institutional pass-through; and (5) U-3 vs. hidden slack/LFPR split (phi_u3 in [0.50, 0.65]) across 3 scenarios (S1_Reinstatement_Demographic_Absorption, S2_Central_Jagged_Pincer, S3_Severe_Dual_Front_Shock). **[CHOSEN]**
  - Add gross cognitive and physical displaced headcounts linearly without inclusion-exclusion, assume 100% pass-through to open U-3 with zero task reinstatement or demographic offsets, and report a single pooled 6-country unemployment average.
  - Model U.S.-only unemployment trajectories and handle China, EU/Germany, and Japan/Korea strictly qualitatively without World Bank 2025-2040 demographic series.
- **Chosen Option**: (Recommended) Formulate a closed-form E5_STRUCTURAL_ESTIMATE Dual-Front Stock-Flow Equilibrium model (zero subjective Brier odds deferred to P5.09; pooledCrossCountryMean: null) enforcing 5 invariants: (1) inclusion-exclusion g_dual = g_cog + g_phys - g_cog * g_phys across cognitive (2/5/8%, 5/14/22%, 10/25/38% over 2030/2035/2040) and P5.07 physical S-curves (unconstrained and Layer-6 SPOF supply-capped at 1.5x global IFR capacity); (2) reallocation pincer dropping rho_base 0.70-0.85 to rho_dual 0.35-0.55 when entry-level cognitive and routine manual sinks compress together; (3) non-pooled US/CN/EU/DE/JP/KR trajectories keeping native slack metrics isolated (U-6, SLACK, LU2, CN 15-24); (4) World Bank source=40 demographic offset (USA +1.98% vs. EUU -10.38%, DEU -11.09%, CHN -13.23%, JPN -16.49%, KOR -20.95% by 2040) + P5.06 institutional pass-through; and (5) U-3 vs. hidden slack/LFPR split (phi_u3 in [0.50, 0.65]) across 3 scenarios (S1_Reinstatement_Demographic_Absorption, S2_Central_Jagged_Pincer, S3_Severe_Dual_Front_Shock).
- **Rationale**: Inclusion-exclusion prevents overstating displacement in dual-exposed roles like 43-4051 CSR, the pincer equation formalizes simultaneous compression of entry-level cognitive and routine manual sinks, and non-pooled native slack columns preserve P5.04's methodological rigor.
- **Affected Files**: `packages/cli/src/dual-front-equilibrium.ts`, `packages/cli/test/dual-front-equilibrium.test.ts`, `content/robotics/dual-front-unemployment-synthesis.md`

### P5.08-Q4: Coupled Dual-Front Wage-Bill Compression, Country-Specific OECD Labor-vs-CIT Wedge & Kaleckian CapEx-Demand Paradox
- **Recorded**: `2026-12-27T19:01:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P5.08 evaluate OECD labor-tax fiscal cliffs when aging economies can stay near full employment even as their contributor headcounts shrink and labor income shifts toward corporate capital?
- **Options Considered**:
  - (Recommended) Extend P4.23's Kaleckian MPC & dual-tier fiscal framework to quantify the Double Demographic-Automation Fiscal Squeeze (E5_STRUCTURAL_ESTIMATE) across USA, DEU, JPN, and KOR using live OECD DF_RSOECD 2022 S13 shares + U.S. Treasury MTS Table 4 (84.14%-86.19% federal): dual-front d_sL in {-2.0, -4.5, -8.5 pp} anchored to occupation_exposure's $3,175.69B physical loaded wage bill (19.30% of U.S. COE; $103.84B/$451.52B/$750.42B gross mid displaced physical wages), net revenue shock with partial CIT recapture dR/R = tau_labor*(d_sL/sL0) + tau_CIT*(-d_sL/(1-sL0)), aging contributor-base contraction (-11.09% DE, -16.49% JP, -20.95% KR), Kaleckian dC_dual vs. P4.21's $1,014.01B-$1,861.98B/yr AI hurdle, and 4 neutral fiscal-redesign channels. **[CHOSEN]**
  - Reuse P4.23's U.S.-only -5 pp static fiscal row without modeling physical wage-bill compression, country-specific CIT recapture, or aging contributor-base contraction.
  - Assume corporate income tax automatically offsets 100% of lost payroll/income taxes whenever labor share shifts to capital.
- **Chosen Option**: (Recommended) Extend P4.23's Kaleckian MPC & dual-tier fiscal framework to quantify the Double Demographic-Automation Fiscal Squeeze (E5_STRUCTURAL_ESTIMATE) across USA, DEU, JPN, and KOR using live OECD DF_RSOECD 2022 S13 shares + U.S. Treasury MTS Table 4 (84.14%-86.19% federal): dual-front d_sL in {-2.0, -4.5, -8.5 pp} anchored to occupation_exposure's $3,175.69B physical loaded wage bill (19.30% of U.S. COE; $103.84B/$451.52B/$750.42B gross mid displaced physical wages), net revenue shock with partial CIT recapture dR/R = tau_labor*(d_sL/sL0) + tau_CIT*(-d_sL/(1-sL0)), aging contributor-base contraction (-11.09% DE, -16.49% JP, -20.95% KR), Kaleckian dC_dual vs. P4.21's $1,014.01B-$1,861.98B/yr AI hurdle, and 4 neutral fiscal-redesign channels.
- **Rationale**: Modeling partial CIT recapture directly answers the standard economist counter-argument that profits replacing wages automatically replenish the treasury, while pairing tax shares with World Bank source=40 contributor shrinkage exposes the distinct fiscal cliff facing aging low-unemployment nations.
- **Affected Files**: `packages/cli/src/dual-front-equilibrium.ts`, `packages/cli/test/dual-front-equilibrium.test.ts`, `content/robotics/dual-front-unemployment-synthesis.md`

### P5.08-Q5: blk/macro-demand-fiscal-shock Calibration & Phase 4 Domain-K Lock Preservation, Validator Pass 4an, 9-Section Dossier & Paper VIII Finding #75
- **Recorded**: `2026-12-27T19:01:00.000Z` · **Reversibility**: `easy`
- **Question**: How should P5.08 enrich data/registries/blockers.yaml (blk/macro-demand-fiscal-shock) and record synthesis findings while keeping Phase 4's certified phase4-inventory (0 / 7,856) and ring1b-inventory (0 / 1,312) locks 100% intact?
- **Options Considered**:
  - (Recommended) Keep blk/macro-demand-fiscal-shock at current_severity_1_5: 3 and preserve its 22 local-.md-backed Phase 4 source_ids byte-for-byte untouched while enriching mechanism, tracking_indicators, bull_falsification_trigger, and bear_confirmation_trigger (so phase4-inventory Domain K stays locked at 0 / 7,856 and phase4-cards/ring1b-cards replay 0-diff); enrich mech-dual-front-displacement-fiscal-contraction prose only; add Validator Pass 4an (+ negative tests); author 9-section dual-front-unemployment-synthesis.md; append Paper VIII Finding #75 (E5_STRUCTURAL_ESTIMATE, Ring 2B sources only, ZERO Phase 3/4 source_ids); update ATTRIBUTION.md, AGENTS.md, and mark P5.08 [x] in ROADMAP.md. **[CHOSEN]**
  - Escalate blk/macro-demand-fiscal-shock from 3/5 to 5/5 and append local_path: null src-p508-* IDs directly to blockers.yaml, breaking phase4-inventory.test.ts Domain K (0 / 7,856) unless Phase 4 inventory checks are weakened.
  - Skip updating data/registries/blockers.yaml and omit Validator Pass 4an and Paper VIII Finding #75.
- **Chosen Option**: (Recommended) Keep blk/macro-demand-fiscal-shock at current_severity_1_5: 3 and preserve its 22 local-.md-backed Phase 4 source_ids byte-for-byte untouched while enriching mechanism, tracking_indicators, bull_falsification_trigger, and bear_confirmation_trigger (so phase4-inventory Domain K stays locked at 0 / 7,856 and phase4-cards/ring1b-cards replay 0-diff); enrich mech-dual-front-displacement-fiscal-contraction prose only; add Validator Pass 4an (+ negative tests); author 9-section dual-front-unemployment-synthesis.md; append Paper VIII Finding #75 (E5_STRUCTURAL_ESTIMATE, Ring 2B sources only, ZERO Phase 3/4 source_ids); update ATTRIBUTION.md, AGENTS.md, and mark P5.08 [x] in ROADMAP.md.
- **Rationale**: Preserving blk/macro-demand-fiscal-shock's 22 Phase 4 source_ids prevents breaking phase4-inventory Domain K or triggering phase4-cards digest drift before Phase 5 Convergence Wave 2 materializes local .md cards, while keeping severity empirically calibrated at 3/5 matches the live 2026 data.
- **Affected Files**: `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`, `content/robotics/dual-front-unemployment-synthesis.md`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

## `P5.09` (5 decisions)

### P5.09-Q1: Additive ForecastDomainSchema extension (6 to 9 domains) and strict Phase 4 lock isolation
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.09 store Ring 2B robotics, workspace-replacement, and regional unemployment forecasts inside data/audits/forecasts.jsonl while preserving the 55-table manifest, all 56 P4.32 rows byte-for-byte, phase4-inventory (0 / 7,856), and phase4-cards (0-diff offline replay)?
- **Options Considered**:
  - (Recommended) Keep DATASET_MANIFEST.length === 55 and leave all 56 existing P4.32 rows in data/audits/forecasts.jsonl byte-for-byte immutable. Extend ForecastDomainSchema additively in packages/schema/src/audits.ts with 3 dedicated Ring 2B domains (robotics_scaling_and_spof, embodied_autonomy_and_workspace, regional_unemployment_and_fiscal; 6 -> 9 total) and sync FORECAST_DOMAINS in packages/cli/src/forecast-scorer.ts. Export RING2B_FORECAST_DOMAINS in packages/pipeline/src/adapters/phase4-cards.ts, filtering Ring 2B forecast rows out of BOTH computePhase4SourceIds() and indexAllTableRefs(), AND apply the exact matching WHERE forecast_domain IS NULL OR forecast_domain NOT IN (...) filter to Domain J in packages/cli/src/phase4-inventory.ts (preserving 652 Phase 4 sources, 56 Domain J forecasts, Domain K regimeVerifiedSourceIds, 0 / 7,856 phase4-inventory.test.ts byte-exact disk MD parity, and 0-diff phase4-cards --offline --dry-run). **[CHOSEN]**
  - Reuse existing Phase 4 domains (spof_supply_and_insurability, macro_tfp_and_labor) for P5.09 rows and filter Phase 4 isolation via hardcoded forecast_id prefix lists.
  - Create a 56th manifest table robotics_forecasts.jsonl separate from data/audits/forecasts.jsonl, violating ROADMAP.md Target Files and the locked 55-table manifest.
- **Chosen Option**: (Recommended) Keep DATASET_MANIFEST.length === 55 and leave all 56 existing P4.32 rows in data/audits/forecasts.jsonl byte-for-byte immutable. Extend ForecastDomainSchema additively in packages/schema/src/audits.ts with 3 dedicated Ring 2B domains (robotics_scaling_and_spof, embodied_autonomy_and_workspace, regional_unemployment_and_fiscal; 6 -> 9 total) and sync FORECAST_DOMAINS in packages/cli/src/forecast-scorer.ts. Export RING2B_FORECAST_DOMAINS in packages/pipeline/src/adapters/phase4-cards.ts, filtering Ring 2B forecast rows out of BOTH computePhase4SourceIds() and indexAllTableRefs(), AND apply the exact matching WHERE forecast_domain IS NULL OR forecast_domain NOT IN (...) filter to Domain J in packages/cli/src/phase4-inventory.ts (preserving 652 Phase 4 sources, 56 Domain J forecasts, Domain K regimeVerifiedSourceIds, 0 / 7,856 phase4-inventory.test.ts byte-exact disk MD parity, and 0-diff phase4-cards --offline --dry-run).
- **Rationale**: Mirrors the proven P5.03 (RING2B_SPOF_NODE_IDS), P5.04 (PHASE4_MACRO_LABOR_PROVIDERS), and P5.06 (RING2B_RCT_PILLAR) isolation pattern without brittle ID-prefix hacks or breaking the locked 55-table manifest or phase4-coverage-inventory.md byte-exact regression test.
- **Affected Files**: `packages/schema/src/audits.ts`, `packages/pipeline/src/adapters/phase4-cards.ts`, `packages/pipeline/test/phase4-cards.test.ts`, `packages/cli/src/phase4-inventory.ts`, `packages/cli/src/forecast-scorer.ts`

### P5.09-Q2: Ring 2B forecast portfolio (28-34 append-only rows), cluster-embodied-optimus-2028 pairing, and balanced retrospective OEM calibration
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: Which concrete 2027-2040+ forecasts, P4.32 pairings, external Metaculus/institutional baselines, and retrospective OEM calibration records should P5.09 append to data/audits/forecasts.jsonl so every ROADMAP.md requirement is covered with zero fabricated baselines or degenerate base rates?
- **Options Considered**:
  - (Recommended) Append 28-34 Git-SHA-anchored rows (parent HEAD SHA prior to Tick 2 commit; zero circular self-hashing; strictly academic non-investment-advice) to data/audits/forecasts.jsonl (56 -> 84-90 rows, lines 1-56 byte-immutable): (A) 19 ai_research_preregistered unresolved forward forecasts (7 robotics_scaling_and_spof incl. cluster-embodied-optimus-2028 pairing 1:1 with fcst-lab-tesla-optimus-20k-week-2028, 6 embodied_autonomy_and_workspace, 6 regional_unemployment_and_fiscal); (B) 9-15 verbatim-verified external comparative baselines: 4-5 live-cached Metaculus SSR HTML baselines (#19879, #39129, #11179, #18664, optionally #37869/#43263), 3 balanced retrospective frontier_lab OEM forecasts (Tesla 2025 5k -> 0, AgiBot 2025 5k -> 1, Unitree 2025 4k -> 1 for 2/3 base rate) + 1-2 pending OEM baselines, and 2-3 economist_consensus baselines (IFR 806k 2029 + Goldman Sachs / Morgan Stanley humanoid projections). **[CHOSEN]**
  - Register only 10-12 ai_research_preregistered robotics forecasts with zero Metaculus baselines, zero retrospective OEM calibration, and no pairing with P4.32's fcst-lab-tesla-optimus-20k-week-2028.
  - Include only falsified Tesla Optimus claims in retrospective robotics calibration (base rate 0.0, undefined BSS) and estimate Metaculus crowd percentages from memory without live SSR caching.
- **Chosen Option**: (Recommended) Append 28-34 Git-SHA-anchored rows (parent HEAD SHA prior to Tick 2 commit; zero circular self-hashing; strictly academic non-investment-advice) to data/audits/forecasts.jsonl (56 -> 84-90 rows, lines 1-56 byte-immutable): (A) 19 ai_research_preregistered unresolved forward forecasts (7 robotics_scaling_and_spof incl. cluster-embodied-optimus-2028 pairing 1:1 with fcst-lab-tesla-optimus-20k-week-2028, 6 embodied_autonomy_and_workspace, 6 regional_unemployment_and_fiscal); (B) 9-15 verbatim-verified external comparative baselines: 4-5 live-cached Metaculus SSR HTML baselines (#19879, #39129, #11179, #18664, optionally #37869/#43263), 3 balanced retrospective frontier_lab OEM forecasts (Tesla 2025 5k -> 0, AgiBot 2025 5k -> 1, Unitree 2025 4k -> 1 for 2/3 base rate) + 1-2 pending OEM baselines, and 2-3 economist_consensus baselines (IFR 806k 2029 + Goldman Sachs / Morgan Stanley humanoid projections).
- **Rationale**: Covers every ROADMAP.md P5.09 pillar, pairs directly with P4.32's orphaned cluster-embodied-optimus-2028 baseline, avoids zero-base-rate BSS degeneracy by including AgiBot/Unitree positive controls, and keeps external baselines strictly verbatim-verified.
- **Affected Files**: `data/audits/forecasts.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`

### P5.09-Q3: Extending score-forecasts with roboticsSlice, SQLite View #57 v_robotics_forecast_scorecard, and deduplicating index.ts
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: How should P5.09 expose Ring 2B robotics forecast scoring and Lens 8 SQLite backing without splitting scoring logic into a second disconnected CLI or leaving the 5x duplicated score-forecasts handler inside packages/cli/src/index.ts?
- **Options Considered**:
  - (Recommended) Keep View #48 v_forecast_scorecard returning all rows (84-90) and append read-only SQLite View #57 v_robotics_forecast_scorecard (56 -> 57 SQL / 57 -> 58 JSON; pipeline.test.ts:140 57 -> 58) selecting the 3 Ring 2B domains OR question_cluster_id = 'cluster-embodied-optimus-2028'. Extend forecast-scorer.ts additively (FORECAST_DOMAINS 6 -> 9, adding roboticsSlice w/ isolated OEM calibration, [0.70, 0.80, 0.90] sensitivity sweep, paired cluster divergence, live Ring 2B SQLite anchors, zero pooled grand mean, assertFiniteJson). Deduplicate the 5x duplicate score-forecasts blocks in packages/cli/src/index.ts into 1 canonical handler printing /9 + roboticsSlice summary, and update forecast-scorer.test.ts cleanly. **[CHOSEN]**
  - Build a separate CLI script score-robotics-forecasts disconnected from score-forecasts and leave the 5x duplicate handlers in packages/cli/src/index.ts untouched.
  - Leave forecast-scorer.ts hardcoded to 6 domains and weaken forecast-scorer.test.ts by deleting upper/domain assertions.
- **Chosen Option**: (Recommended) Keep View #48 v_forecast_scorecard returning all rows (84-90) and append read-only SQLite View #57 v_robotics_forecast_scorecard (56 -> 57 SQL / 57 -> 58 JSON; pipeline.test.ts:140 57 -> 58) selecting the 3 Ring 2B domains OR question_cluster_id = 'cluster-embodied-optimus-2028'. Extend forecast-scorer.ts additively (FORECAST_DOMAINS 6 -> 9, adding roboticsSlice w/ isolated OEM calibration, [0.70, 0.80, 0.90] sensitivity sweep, paired cluster divergence, live Ring 2B SQLite anchors, zero pooled grand mean, assertFiniteJson). Deduplicate the 5x duplicate score-forecasts blocks in packages/cli/src/index.ts into 1 canonical handler printing /9 + roboticsSlice summary, and update forecast-scorer.test.ts cleanly.
- **Rationale**: Keeps one canonical proper-scoring engine for both Phase 4 and Phase 5, exposes a clean Lens 8 SQLite view joining fcst-lab-tesla-optimus-20k-week-2028 without mutating P4.32 rows, and removes 4 dead duplicated score-forecasts branches caught during read-only inspection.
- **Affected Files**: `packages/cli/src/db-builder.ts`, `packages/cli/src/forecast-scorer.ts`, `packages/cli/test/forecast-scorer.test.ts`, `packages/cli/src/index.ts`, `packages/cli/test/pipeline.test.ts`

### P5.09-Q4: Validator Pass 4ao (Ring 2B forecast invariants) while keeping Pass 4af intact
- **Recorded**: `2026-12-27` · **Reversibility**: `moderate`
- **Question**: Which additional mechanical CI invariants should guard Ring 2B forecasts beyond Pass 4af's 7 universal proper-scoring/simplex/non-advice rules?
- **Options Considered**:
  - (Recommended) Keep Validator Pass 4af (7 universal invariants) 100% intact across all rows, and append Validator Pass 4ao (gated on ring2bForecasts.length > 0) enforcing 4 Ring 2B mechanical invariants plus negative tests in pipeline.test.ts: (1) >= 5 ai_research_preregistered rows in each of the 3 Ring 2B domains; (2) unique non-null question_cluster_id on every Ring 2B ai_research_preregistered row and cluster-embodied-optimus-2028 anchor present; (3) >= 1 resolved outcome_resolved=0 AND >= 1 resolved outcome_resolved=1 within Ring 2B forecasts plus zero duplicate canonical_url collisions on src-p509-* sources; (4) linked_blocker_ids.length >= 1 and linked_regime_ids.length >= 1 on every Ring 2B ai_research_preregistered row. **[CHOSEN]**
  - Rely solely on Pass 4af without any Ring 2B coverage, cluster-uniqueness, balanced retrospective calibration, or src-p509-* URL-collision checks.
  - Modify Pass 4af to disable macro-regime simplex checks or weaken anti-hindsight rules for robotics forecasts.
- **Chosen Option**: (Recommended) Keep Validator Pass 4af (7 universal invariants) 100% intact across all rows, and append Validator Pass 4ao (gated on ring2bForecasts.length > 0) enforcing 4 Ring 2B mechanical invariants plus negative tests in pipeline.test.ts: (1) >= 5 ai_research_preregistered rows in each of the 3 Ring 2B domains; (2) unique non-null question_cluster_id on every Ring 2B ai_research_preregistered row and cluster-embodied-optimus-2028 anchor present; (3) >= 1 resolved outcome_resolved=0 AND >= 1 resolved outcome_resolved=1 within Ring 2B forecasts plus zero duplicate canonical_url collisions on src-p509-* sources; (4) linked_blocker_ids.length >= 1 and linked_regime_ids.length >= 1 on every Ring 2B ai_research_preregistered row.
- **Rationale**: Prevents silent baseline-pairing drops (question_cluster_id uniqueness), guarantees cluster-embodied-optimus-2028 connects to a preregistered anchor, enforces non-degenerate retrospective calibration (0 and 1 outcomes), and blocks src-p509-* URL collisions without disturbing Pass 4af or minimal test fixtures.
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`

### P5.09-Q5: src-p509-* provenance isolation, minimal orgs.yaml additions, 8-section monograph, and Paper VIII Finding #76
- **Recorded**: `2026-12-27` · **Reversibility**: `easy`
- **Question**: How should P5.09 isolate new baseline sources from Phase 3/4 offline replays, update orgs.yaml, author the monograph, and close Phase 5 implementation (9/9) with Paper VIII Finding #76?
- **Options Considered**:
  - (Recommended) Reuse already-canonical SHA-verified Ring 2B source_ids (src-p503-*, src-rob-*, src-p507-*, src-p508-*, src-onet-*, src-oews-*) and live-cache only 5-8 new metadata_only src-p509-* sources under .cache/raw/robotics-forecasts/2026-12-27/ (honest null SHA on WAF-403, zero bypass, zero bare-root URLs, dup_urls = 4 unchanged) + 1 PrismaScreeningLog (120 -> 121, paper_id: 'paper_6'). Append only newly cited missing orgs to data/registries/orgs.yaml (289+, preserving YAML comments). Author 8-section SQLite- and score-forecasts-anchored content/robotics/preregistered-robotics-forecasts.md, append Paper VIII Finding #76 (policy_or_macro_verdict, E5_STRUCTURAL_ESTIMATE, Ring 2B source_ids only — zero Phase 3/4 IDs), update ATTRIBUTION.md/AGENTS.md, and mark P5.09 [x] in ROADMAP.md (9/9 complete ahead of Checkpoint 1). **[CHOSEN]**
  - Duplicate existing P5.03/P5.08 primary source URLs under fresh src-p509-* IDs or cite Phase 3/4 source_ids inside Finding #76.
  - Skip Finding #76 and leave content/robotics/preregistered-robotics-forecasts.md as a short bullet list without paired Metaculus/OEM divergence or qualitative Brier sensitivity sweeps.
- **Chosen Option**: (Recommended) Reuse already-canonical SHA-verified Ring 2B source_ids (src-p503-*, src-rob-*, src-p507-*, src-p508-*, src-onet-*, src-oews-*) and live-cache only 5-8 new metadata_only src-p509-* sources under .cache/raw/robotics-forecasts/2026-12-27/ (honest null SHA on WAF-403, zero bypass, zero bare-root URLs, dup_urls = 4 unchanged) + 1 PrismaScreeningLog (120 -> 121, paper_id: 'paper_6'). Append only newly cited missing orgs to data/registries/orgs.yaml (289+, preserving YAML comments). Author 8-section SQLite- and score-forecasts-anchored content/robotics/preregistered-robotics-forecasts.md, append Paper VIII Finding #76 (policy_or_macro_verdict, E5_STRUCTURAL_ESTIMATE, Ring 2B source_ids only — zero Phase 3/4 IDs), update ATTRIBUTION.md/AGENTS.md, and mark P5.09 [x] in ROADMAP.md (9/9 complete ahead of Checkpoint 1).
- **Rationale**: Keeps dup_urls = 4 unchanged, protects both Phase 3 (0 / 1,312) and Phase 4 (0 / 7,856) certified boundaries with zero digest drift, and delivers a reproducible, Git-SHA-anchored Ring 2B forecast capstone ready for Phase 5 Checkpoint 1 and Convergence W1-W4.
- **Affected Files**: `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`, `data/registries/orgs.yaml`, `content/robotics/preregistered-robotics-forecasts.md`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`

