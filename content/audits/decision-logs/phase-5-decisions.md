# Phase 5 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `15` across `3` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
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

