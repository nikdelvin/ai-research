# Phase 5 Autonomous `/grill-me` Decision Log

> **Total Logged Decisions**: `5` across `1` step(s) · **User Overrides Applied**: `0` · **Schema-Impacting Choices**: `0`  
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

