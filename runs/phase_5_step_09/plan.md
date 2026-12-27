# Implementation Plan — `P5.09` (Register Pre-Registered Robotics Scaling, Unemployment & Workspace-Replacement Forecast Set (`2027–2040+`))

## Goal Description
Register the **first Git-SHA-anchored, append-only, Brier-scored Ring 2B Robotics Scaling, Workspace-Replacement & Regional Unemployment Forecast Set (`2027–2040+`)** inside `/Users/nikdelvin/Projects/ai-research`, completing the final Phase 5 implementation step (**`9 / 9` atomic steps** ahead of Phase 5 Checkpoint 1 and Convergence `W1–W4`). Strictly academic economic & technology-forecasting research — **non-investment-advice**.

- **Pre-Registered Forecasts (`ai_research_preregistered`, `19` unresolved rows, `2027–2040+`)**: Anchored to the exact parent Git SHA on `auto/phases-4-8` (`git rev-parse HEAD` immediately before Tick 2 commit; zero circular self-hashing; `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, explicit `[low, mid, high]` probability bands, unambiguous public-data resolution criteria, unique non-null `question_cluster_id`, linked regimes & blockers) across **`3` dedicated Ring 2B domains**:
  1. `robotics_scaling_and_spof` (`7` rows — Tesla Optimus `>=20k/wk` [`>=1.04M/yr`] by `2028` paired via `cluster-embodied-optimus-2028` against `P4.32`'s untouched `fcst-lab-tesla-optimus-20k-week-2028` [`0.80`]; Tesla mass production by end-`2027` paired to Metaculus `#19879`; Tesla Optimus `>=100k/yr` by `2030`; global full-size humanoid shipments `>100k/yr` by `2028` [Omdia/Counterpoint scope]; global humanoid shipments `>1M/yr` by `2033` [contrasting `1.5×` IFR `2025` SPOF cap vs. institutional projections]; general-purpose video-learning robot `<$20,000` before `2030` paired to Metaculus `#39129`; non-China NdFeB robotics magnet processing `>=30%` by `2031`);
  2. `embodied_autonomy_and_workspace` (`6` rows — `>=1,000` humanoids achieving multi-shift `>=16 hr/d`, `>=90 d`, `<1%` teleop intervention factory uptime by `2029`; autonomous competent kitchen cook before `2030` paired to Metaculus `#11179`; U.S. `automotive_assembly` `>=25%` gross replacement by `2035`; U.S. `warehousing_logistics` `>=20%` by `2035`; semi-structured `food_prep_qsr`/`retail_stocking`/`commercial_cleaning` weighted `>=15%` by `2035`; high-Moravec `construction_trades` OR `eldercare_support` `>=10%` by `2035`);
  3. `regional_unemployment_and_fiscal` (`6` rows — U.S. `UNRATE >=10.0%` before `2031` paired to Metaculus `#18664`; U.S. `UNRATE >=6.0%` OR `U6RATE >=11.0%` by `2035`; `EU-27` U-3 `>=7.5%` OR `DE >=5.5%` by `2035`; China ILO `15–24` youth `>=16.5%` persistence OR headline `>=6.0%` by `2035`; Japan U-3 breaking `>=4.0%` through `2035`; `>=2` G7 countries enacting structural non-labor fiscal shifts citing demographic/automation labor-tax erosion by `2035`).
- **Verbatim-Verified Comparative Baselines (`9–15` rows)**:
  - `metaculus_community` (`4–5` live-cached SSR HTML baselines: `#19879`, `#39129`, `#11179`, `#18664`, optionally `#37869`/`#43263`; zero fabricated crowd percentages);
  - `frontier_lab` (`3` balanced `horizon_bucket: 'retrospective_scored'` OEM forecasts pairing `Tesla 2025 5k Optimus` [`outcome_resolved: 0`, falsified] with verified positive controls `AgiBot 2025 5k` [`outcome_resolved: 1`, `5,168`] and `Unitree 2025 4k` [`outcome_resolved: 1`, `4,200`] for non-degenerate `2/3` base rate + `1–2` pending OEM targets: `Figure BotQ 100k`, `Boston Dynamics Atlas 30k`);
  - `economist_consensus` (`2–3` live-verified institutional baselines: IFR `806k` `2029` official forecast reusing `src-rob-ifr-wr2026-global` + live-cached Goldman Sachs / Morgan Stanley humanoid projections, honest `content_sha256: null` on WAF-403).

**`ROADMAP.md` Completion Gate**:
- Keep `DATASET_MANIFEST.length === 55`, keep lines `1–56` of `data/audits/forecasts.jsonl` byte-for-byte immutable, keep `phase4-inventory` locked at **`0 / 7,856`** (`652` sources, `56` Domain J forecasts, byte-exact `phase4-coverage-inventory.md`), and keep `ring1b-inventory` locked at **`0 / 1,312`**.
- Extend `ForecastDomainSchema` (`6 -> 9`), add `RING2B_FORECAST_DOMAINS` isolation in `phase4-cards.ts` & `phase4-inventory.ts`, append SQLite View **`#57 v_robotics_forecast_scorecard`** (`56 -> 57` SQL views / `57 -> 58` JSON exports), add Validator **Pass `4ao`** (`4` Ring 2B invariants + negative tests), extend `score-forecasts` with `roboticsSlice` & deduplicate `5×` duplicate handlers in `packages/cli/src/index.ts`, live-cache `~5–8` `src-p509-*` `metadata_only` sources (`dup_urls = 4`, `prisma_logs: 120 -> 121`), append `28–34` rows to `data/audits/forecasts.jsonl` (`56 -> 84–90`), author 8-section `content/robotics/preregistered-robotics-forecasts.md`, append Paper VIII **Finding `#76`** (`75 -> 76`, Ring 2B `source_ids` only), update `ATTRIBUTION.md`/`AGENTS.md`, mark **`P5.09` `[x]`** in `ROADMAP.md`, and pass `bun run ci` (`0` errors).

---

## Locked Decisions From `grill.md`
- **`P5.09-Q1` (Additive `ForecastDomainSchema` Extension (`6 -> 9` Domains) & Strict Phase 4 Lock Isolation)**: Keep `DATASET_MANIFEST.length === 55` and all `56` existing `P4.32` rows byte-for-byte immutable. Add `robotics_scaling_and_spof`, `embodied_autonomy_and_workspace`, and `regional_unemployment_and_fiscal` to `ForecastDomainSchema` (`packages/schema/src/audits.ts`) and `FORECAST_DOMAINS` (`packages/cli/src/forecast-scorer.ts`). Export `RING2B_FORECAST_DOMAINS` from `packages/pipeline/src/adapters/phase4-cards.ts`, excluding them in BOTH `computePhase4SourceIds()` and `indexAllTableRefs()`, and apply the matching `WHERE forecast_domain IS NULL OR forecast_domain NOT IN (...)` filter to Domain J in `packages/cli/src/phase4-inventory.ts` (preserving `652` sources, `56` Domain J forecasts, Domain K `regimeVerifiedSourceIds`, `0 / 7,856` byte-exact MD parity, and `0`-diff `phase4-cards --offline --dry-run`).
- **`P5.09-Q2` (Ring 2B Forecast Portfolio (`28–34` Rows), `cluster-embodied-optimus-2028` Pairing & Balanced Retrospective OEM Calibration)**: Append `28–34` Git-SHA-anchored rows (`56 -> 84–90`, strictly academic non-investment-advice): `19` `ai_research_preregistered` rows across `3` Ring 2B domains (`7/6/6`, pairing `cluster-embodied-optimus-2028` 1:1 with `P4.32`'s `fcst-lab-tesla-optimus-20k-week-2028`) + `9–15` verbatim-verified external baselines (`4–5` live Metaculus SSR HTML pages `#19879`, `#39129`, `#11179`, `#18664`, optionally `#37869`/`#43263`; `3` balanced retrospective OEM rows `0`/`1`/`1` for `Tesla 2025 5k`, `AgiBot 2025 5k`, `Unitree 2025 4k` + `1–2` pending OEM rows; `2–3` institutional baselines incl. IFR `806k` `2029` + Goldman Sachs / Morgan Stanley).
- **`P5.09-Q3` (Extending `bun run score-forecasts [--json]` with `roboticsSlice`, View `#57 v_robotics_forecast_scorecard` & Deduplicating `index.ts`)**: Keep View `#48 v_forecast_scorecard` covering all rows (`84–90`) and append read-only SQLite View `#57 v_robotics_forecast_scorecard` (`56 -> 57` SQL / `57 -> 58` JSON; `pipeline.test.ts:140` `57 -> 58`), selecting the `3` Ring 2B domains OR `question_cluster_id = 'cluster-embodied-optimus-2028'`. Extend `forecast-scorer.ts` additively (`FORECAST_DOMAINS` `6 -> 9`, `roboticsSlice` w/ isolated OEM calibration, `[0.70, 0.80, 0.90]` qualitative sensitivity sweep, paired cluster divergence, live Ring 2B SQLite anchors, zero pooled grand mean, `assertFiniteJson`). Deduplicate the `5×` `score-forecasts` blocks in `packages/cli/src/index.ts` into `1` canonical handler printing `/${FORECAST_DOMAINS.length}` + `roboticsSlice`. Update `forecast-scorer.test.ts` cleanly (`>= 80` total, `9` domains, `roboticsSlice`, `regimeSimplices.length === 2` exact `1.000`).
- **`P5.09-Q4` (Validator Pass `4ao` While Keeping Pass `4af` Intact)**: Preserve Pass `4af` (`7` universal invariants) 100% intact. Append Pass `4ao` (`packages/cli/src/validator.ts`, gated on `ring2bForecasts.length > 0`) enforcing `4` Ring 2B invariants (+ negative tests in `pipeline.test.ts`): (1) `>= 5` `ai_research_preregistered` rows in each of the `3` Ring 2B domains; (2) unique non-null `question_cluster_id` on every Ring 2B `ai_research_preregistered` row + `cluster-embodied-optimus-2028` anchor present; (3) balanced retrospective calibration (`>= 1` resolved `0` AND `>= 1` resolved `1` within Ring 2B forecasts) + zero duplicate `canonical_url` collisions on `src-p509-*`; (4) `linked_blocker_ids.length >= 1` and `linked_regime_ids.length >= 1` on every Ring 2B `ai_research_preregistered` row.
- **`P5.09-Q5` (`src-p509-*` Provenance Isolation, Minimal `orgs.yaml` Additions, 8-Section Monograph & Paper VIII Finding `#76`)**: Reuse canonical Ring 2B `source_id`s + live-cache `~5–8` `metadata_only` `src-p509-*` sources under `.cache/raw/robotics-forecasts/2026-12-27/` (honest `null` SHA on WAF-403, zero bypass, zero bare-root URLs, `dup_urls = 4` unchanged) + `1` PRISMA log (`120 -> 121`, `paper_id: 'paper_6'`). Append only missing cited orgs to `data/registries/orgs.yaml` (`289+`, preserving YAML comments). Author 8-section `content/robotics/preregistered-robotics-forecasts.md`, append Paper VIII Finding `#76` (`finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, Ring 2B `source_ids` only — zero Phase 3/4 IDs), update `ATTRIBUTION.md`/`AGENTS.md`, and mark `P5.09` `[x]` in `ROADMAP.md` (`9/9`).

---

## Guardrails & Upstream Quirks Verified
- **Academic Non-Investment-Advice Notice (`AGENTS.md` §4 & Pass `4af` Rule 7)**: All Tesla Optimus, humanoid OEM, supply-chain, and labor-market forecasts are strictly academic research — zero buy/sell/short/price-target imperatives (mechanically enforced across `question_text`, `resolution_criteria_summary`, `rationale_and_anchor_summary`, and `counter_evidence_summary`).
- **Append-Only Temporal Immutability & Parent SHA Anchor**: Leave lines `1–56` of `data/audits/forecasts.jsonl` byte-for-byte untouched. Anchor all newly appended `P5.09` rows to the exact parent commit SHA (`git rev-parse HEAD` immediately before Tick 2 commit; zero circular self-hashing).
- **Zero Fabricated Baselines, Zero Synthetic SHAs & Non-Bypass Rule**: Fetch Metaculus questions via SSR HTML (`https://www.metaculus.com/questions/<id>/<slug>/`) because unauthenticated `/api/posts/<id>/` omits `aggregations.recency_weighted.latest` and `/api2/` throttles with `429` (`P4.32` quirk). Record honest `content_sha256: null` on WAF-403 institutional pages (zero anti-bot bypass, zero `404`s, zero Grade-D bare-root URLs). Mark qualitative OEM/institutional verbal-to-probability conversions explicitly as `evidence_tier: 'E2_DISCLOSED_QUALITATIVE'`.
- **Exact Phase 3 & Phase 4 Lock Isolation**:
  - `packages/pipeline/src/adapters/phase4-cards.ts`: filter `RING2B_FORECAST_DOMAINS` in BOTH `computePhase4SourceIds()` AND `indexAllTableRefs()`.
  - `packages/cli/src/phase4-inventory.ts`: filter Domain J with `WHERE forecast_domain IS NULL OR forecast_domain NOT IN ('robotics_scaling_and_spof', 'embodied_autonomy_and_workspace', 'regional_unemployment_and_fiscal')` — preserves `56` forecasts, `1,316` entities, `7,856` cells, Domain K `regimeVerifiedSourceIds`, and byte-exact `content/audits/phase4-coverage-inventory.md` match.
  - `Finding #76` `source_ids`: strictly Ring 2B (`src-p509-*`, `src-p508-*`, `src-p507-*`, `src-p503-*`, `src-rob-*`) — ZERO Phase 3 (`ring1b-cards`) or Phase 4 (`phase4-cards`) `source_ids`.
- **Verified Codebase & Schema Quirks**:
  - `bun:sqlite` provides both `LN()` (natural log) and `LOG()` (base-10) — View `#48`/`#57` use `LN()`.
  - `packages/cli/src/index.ts` has `5×` duplicate `if (command === 'score-forecasts')` blocks at lines `968, 1068, 1180, 1286, 1397` (`4` dead copies after line `1006` `return`) — remove the `4` dead copies cleanly.
  - `FindingKindSchema` uses `'policy_or_macro_verdict'` (no `model_or_scaling_law` enum).
  - `data/audits/claim-audits.jsonl` line `1` (`claim-tesla-optimus-20k-week`) stays byte-for-byte untouched.
  - `data/registries/orgs.yaml` enforces `founded_year >= 1800` (use `null` for pre-1800 orgs) and preserves all YAML comments.
  - Code style: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix.

---

## Proposed Changes

### Component 1 — Additive Schema, Phase 4 Isolation & Minimal Org Registry (`packages/schema`, `packages/pipeline`, `packages/cli`, `data/registries`)

#### [MODIFY] `packages/schema/src/audits.ts`
- Extend `ForecastDomainSchema` additively from `6` to `9` values:
  - existing: `'macro_regime'`, `'computer_use_agentic_security'`, `'ai_rd_rsi_proxies'`, `'spof_supply_and_insurability'`, `'capex_credit_equity_gpu_cycle'`, `'macro_tfp_and_labor'`
  - added (Ring 2B): `'robotics_scaling_and_spof'`, `'embodied_autonomy_and_workspace'`, `'regional_unemployment_and_fiscal'`

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts` & `packages/pipeline/test/phase4-cards.test.ts`
- Export `RING2B_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['robotics_scaling_and_spof', 'embodied_autonomy_and_workspace', 'regional_unemployment_and_fiscal'])`.
- Guard `forecasts` in BOTH `computePhase4SourceIds()` (`lines 261-283`) and `indexAllTableRefs()` (`lines 383-406`): skip rows where `typeof row.forecast_domain === 'string' && RING2B_FORECAST_DOMAINS.has(row.forecast_domain)`.
- Assert `RING2B_FORECAST_DOMAINS.size === 3` and zero `src-p509-*` leakage into `computePhase4SourceIds()` inside `phase4-cards.test.ts`.

#### [MODIFY] `packages/cli/src/phase4-inventory.ts`
- In Domain J (`lines 861-888`), scope SQL to exclude `RING2B_FORECAST_DOMAINS`:
  `SELECT * FROM forecasts WHERE forecast_domain IS NULL OR forecast_domain NOT IN ('robotics_scaling_and_spof', 'embodied_autonomy_and_workspace', 'regional_unemployment_and_fiscal') ORDER BY forecaster_type, forecast_id`.
- Guarantees `phase4-inventory.test.ts` stays locked at `56` forecasts, `652` sources, `1,316` entities, `0 / 7,856` `unfilled_gap`, and byte-exact `content/audits/phase4-coverage-inventory.md` match.

#### [MODIFY] `data/registries/orgs.yaml`
- Preserve all `289` existing orgs and YAML comments; append ONLY non-duplicate orgs actually cited as `issuer_org_id` in Tick 2 `forecasts.jsonl` rows (e.g., `ifr`, `morgan-stanley` if Goldman/Morgan Stanley report is verified; reuse existing `tesla`, `agibot`, `unitree-robotics`, `figure-ai`, `boston-dynamics`, `goldman-sachs`, `metaculus`, `imf`).

---

### Component 2 — SQLite View `#57`, Validator Pass `4ao`, Extended `score-forecasts` CLI, `index.ts` Cleanup & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `56` existing SQL views byte-for-byte untouched (including `#48 v_forecast_scorecard`, which automatically exposes all `84–90` rows).
- Append SQLite View **`#57 v_robotics_forecast_scorecard`** (`56 -> 57` SQL views / `57 -> 58` JSON exports):
  ```sql
  CREATE VIEW v_robotics_forecast_scorecard AS
  SELECT *
  FROM v_forecast_scorecard
  WHERE forecast_domain IN (
    'robotics_scaling_and_spof',
    'embodied_autonomy_and_workspace',
    'regional_unemployment_and_fiscal'
  )
  OR question_cluster_id = 'cluster-embodied-optimus-2028'
  ORDER BY forecast_domain ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
  ```

#### [MODIFY] `packages/cli/src/validator.ts`
- Keep **Pass `4af`** (`7` invariants) 100% intact across all rows.
- Append **Pass `4ao`** right after Pass `4an` (gated on `ring2bForecasts.length > 0` so minimal unit-test fixtures stay green), enforcing **`4` Ring 2B mechanical invariants**:
  1. **3-Domain Ring 2B Coverage Lock**: each of `robotics_scaling_and_spof`, `embodied_autonomy_and_workspace`, and `regional_unemployment_and_fiscal` has `>= 5` `ai_research_preregistered` rows.
  2. **Unique Non-Null `question_cluster_id`**: every Ring 2B `ai_research_preregistered` row carries a non-null, unique `question_cluster_id`, and `cluster-embodied-optimus-2028` has an `ai_research_preregistered` anchor row (pairing 1:1 with `P4.32`'s `fcst-lab-tesla-optimus-20k-week-2028`).
  3. **Balanced Retrospective Robotics Calibration & `src-p509-*` Hygiene**: within Ring 2B forecasts, require `>= 1` resolved row with `outcome_resolved === 0` AND `>= 1` resolved row with `outcome_resolved === 1`; verify zero `src-p509-*` `canonical_url` collisions with any other source row.
  4. **Mandatory Blocker & Regime Linkage**: every Ring 2B `ai_research_preregistered` row has `linked_blocker_ids.length >= 1` and `linked_regime_ids.length >= 1`.

#### [MODIFY] `packages/cli/src/forecast-scorer.ts`
- Sync `FORECAST_DOMAINS` (`6 -> 9` entries matching `ForecastDomainSchema`), and keep `stepId: 'P4.32'` backwards-compatible (or add `schemaVersion: 'v2-ring2b'`).
- Add additive `roboticsSlice` to `ForecastScorerReport`:
  - `totals`: `totalRows` (incl. paired `cluster-embodied-optimus-2028` baseline), `preregisteredCount`, `externalBaselineCount`, `resolvedCount`, `shaVerifiedSources`, `nullShaSources`, `domainsPopulatedCount` (`3/3`);
  - `byDomain` (`3` Ring 2B domains);
  - `retrospectiveOemCalibration`: isolated `meanBrier`, `meanLogLoss`, `baseRate` (`2/3`), `brierSkillScore`, `murphyExact`, `qualitativeSensitivity` (`[0.70, 0.80, 0.90]` sweep across resolved `frontier_lab` OEM rows);
  - `pairedRoboticsDivergence`: `BaselineDivergenceEntry[]` filtered to Ring 2B clusters (explicitly incl. `cluster-embodied-optimus-2028`);
  - `liveRing2bAnchors`: read-only metrics from `v_robotics_oem_scaling_audit` (`10` platforms), `v_embodied_vla_landscape` (`24` models, `0` intervention `%`), `v_robotics_tco_replacement_curves` (`2035` mid rates), `v_dual_front_exposure_summary` (`3` dual-exposed SOCs), and `v_comparative_labor_and_robot_density` (`2026` baselines for `US`/`EU`/`DE`/`CN`/`JP`/`KR`).
- Keep zero cross-domain/cross-horizon pooled probability grand mean and enforce recursive `assertFiniteJson(report)`.

#### [MODIFY] `packages/cli/src/index.ts`
- Deduplicate the `5×` `if (command === 'score-forecasts')` blocks (`lines 968, 1068, 1180, 1286, 1397`) into **`1` single canonical handler** printing `Domains=${report.totals.domainsPopulatedCount}/${FORECAST_DOMAINS.length}` and a concise `--- Ring 2B Robotics & Labor Forecast Slice (P5.09) ---` table (`roboticsSlice`).

#### [MODIFY] `packages/cli/test/forecast-scorer.test.ts` & `packages/cli/test/pipeline.test.ts`
- `forecast-scorer.test.ts`: transition `totalForecasts` (`>= 80`), `preregisteredCount` (`>= 50`), `domainsPopulatedCount === FORECAST_DOMAINS.length` (`9`), `resolvedCount >= 9`, verify `regimeSimplices.length === 2` exact `1.000`, verify `roboticsSlice` counts, balanced `0`/`1` OEM base rate, `cluster-embodied-optimus-2028` pairing, zero `NaN`/`Infinity`, and absence of `pooled_probability_grand_mean`.
- `pipeline.test.ts`: update `viewsWritten.length` (`57 -> 58`), assert `v_robotics_forecast_scorecard.json` exists with `>= 28` rows and includes `fcst-lab-tesla-optimus-20k-week-2028` + its preregistered twin, and add **Pass `4ao` negative unit tests** (`< 5` preregistered in one Ring 2B domain, duplicate `question_cluster_id`, missing `outcome_resolved = 1` positive control, empty `linked_blocker_ids`, duplicate `src-p509-*` URL).

---

### Component 3 — Primary Sources, `28–34` Appended Forecasts, 8-Section Monograph, Finding `#76` & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Reuse already-canonical SHA-verified Ring 2B `source_id`s (`0` duplicates):
  - `src-p503-tesla-10k-fy2025`, `src-p503-tesla-def14a-2026`, `src-p503-figure-botq-2025`, `src-p503-bd-atlas-evolution`, `src-p503-mp-materials-10k-fy2025`, `src-p503-iea-critical-minerals-2026`;
  - `src-rob-ifr-wr2026-global`, `src-rob-agibot-omdia-2025`, `src-rob-scmp-omdia-2025`, `src-rob-cp-humanoid-q3-2026`;
  - `src-p507-bls-ecec-2026-q3`, `src-p508-wb-pop-1564-proj-2025-2040`, `src-p508-oecd-rev-comp-s13-2022`;
  - `src-onet-31-1-db`, `src-oews-may-2025`.
- Live-fetch and cache `~5–8` new `metadata_only` **`src-p509-*`** sources under `.cache/raw/robotics-forecasts/2026-12-27/` (real 64-hex SHA-256 on HTTP-200; honest `content_sha256: null` on WAF-403; ZERO bypass, ZERO bare-root URLs, `dup_urls = 4` unchanged):
  - Metaculus SSR HTML pages: `#19879` (Tesla mass produce humanoid robots end-`2027`), `#39129` (`<$20k` video-learning robot before `2030`), `#11179` (AI competent kitchen cook before `2030`), `#18664` (U.S. unemployment `>=10%` before `2031`), and optionally `#37869` (recent grad `>=20%` before `2030`) / `#43263` (Epoch Robotics Series — robots building a PC);
  - `1–2` institutional humanoid market outlook pages (e.g., Goldman Sachs Research humanoid robot report `2035`, Morgan Stanley humanoid report `2035`/`2050` — verifying HTTP status & verbatim figures live in Tick 2).
- Emit `1` `PrismaScreeningLog` (`120 -> 121`, `paper_id: 'paper_6'`).

#### [MODIFY] `data/audits/forecasts.jsonl`
- Leave lines `1–56` byte-for-byte immutable.
- Append **`28–34` Git-SHA-anchored rows** (`git rev-parse HEAD` parent SHA right before Tick 2 commit):
  - `19` `ai_research_preregistered` (`7` `robotics_scaling_and_spof`, `6` `embodied_autonomy_and_workspace`, `6` `regional_unemployment_and_fiscal`);
  - `4–5` `metaculus_community` verbatim-extracted from cached SSR HTML (`recency_weighted` median + IQR where published, `null` low/high if continuous CDF);
  - `3` retrospective `frontier_lab` OEM rows (`Tesla 2025 5k` → `0`, `AgiBot 2025 5k` → `1`, `Unitree 2025 4k` → `1`, `E2_DISCLOSED_QUALITATIVE` w/ `[0.70, 0.80, 0.90]` sensitivity sweep) + `1–2` pending OEM rows (`Figure BotQ 100k`, `Boston Dynamics Atlas 30k`);
  - `2–3` `economist_consensus` rows (`IFR 2029 806k` industrial forecast + verified Goldman Sachs / Morgan Stanley humanoid projections).

#### [NEW] `content/robotics/preregistered-robotics-forecasts.md`
- Complete 8-section SQLite- & `score-forecasts`-anchored monograph (prominent Academic Non-Investment-Advice Notice):
  1. **Executive Summary, Pre-Registration Protocol & Phase 5 `9/9` Gate** (parent Git SHA anchor, append-only rule, zero cross-domain pooling);
  2. **Proper-Scoring Methodology & `P4.32` Integration** (`Brier`, `LogLoss eps=1e-6`, `BSS`, Murphy `REL-RES+UNC`, `v_robotics_forecast_scorecard`);
  3. **Tesla Optimus vs. `20k/week`, Global Humanoid Milestones (`>100k`/`>1M`) & NdFeB SPOF Forecasts (`2027–2033`)**;
  4. **Autonomous Multi-Shift Factory Uptime (`<1%` Teleop) & 8-Sector Repetitive-Workspace Replacement Forecasts (`2029–2035`)**;
  5. **Comparative `US` / `EU-DE` / `CN` / `JP` Unemployment, Youth-Cohort Stress & OECD Fiscal-Shift Forecasts (`2030–2035`)**;
  6. **Paired External Baseline Divergence (`Metaculus` SSR, `IFR`, Institutional Humanoid Outlooks & `P4.32` `cluster-embodied-optimus-2028`)**;
  7. **Balanced Retrospective OEM Brier Calibration (`Tesla 2025 5k` vs. `AgiBot 5,168` & `Unitree 4,200`) + `[0.70, 0.80, 0.90]` Sensitivity Sweep**;
  8. **Symmetric Steelmanned Counter-Evidence, Append-Only `v2` Revision Policy & Handoff to Phase 5 Convergence `W1–W4`, `P7.02`/`P7.13` & `P8` Lens 8**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII **Finding `#76`** (`find-preregistered-robotics-scaling-workspace-replacement-and-regional-unemployment-forecasts-2026`, `recorded_at: '2026-12-27'`, `step_id: 'P5.09'`, `finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['2', '2B', '3', '4']`, `paper_ids: ['paper_5', 'paper_6', 'paper_8']`, citing strictly Ring 2B `src-p509-*`/`src-p508-*`/`src-p507-*`/`src-p503-*`/`src-rob-*` — ZERO Phase 3 or Phase 4 `source_ids`).
- Update `ATTRIBUTION.md` for any newly introduced source providers (e.g., Morgan Stanley if cited), `AGENTS.md` §5 (`57` SQL views / `58` JSON exports, `v_robotics_forecast_scorecard`, Pass `4ao`, `score-forecasts` `9` domains + `roboticsSlice`) & §6 (verified `P5.09` Metaculus SSR / institutional quirks), and mark **`P5.09` `[x]`** with date & empirical summary in `ROADMAP.md` (`9/9` complete ahead of Phase 5 Checkpoint 1).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT forecast_domain, forecaster_type, COUNT(*) AS n, SUM(is_resolved) AS resolved FROM v_robotics_forecast_scorecard GROUP BY forecast_domain, forecaster_type ORDER BY forecast_domain, forecaster_type;"` *(expect `29–35` rows incl. paired `P4.32` `fcst-lab-tesla-optimus-20k-week-2028`)*
   - `bun run query "SELECT resolution_date, COUNT(*) AS n_regimes, ROUND(SUM(probability_0_to_1), 6) AS simplex_sum FROM v_forecast_scorecard WHERE forecaster_type='ai_research_preregistered' AND forecast_domain='macro_regime' GROUP BY resolution_date ORDER BY resolution_date;"` *(expect `2030-12-31 | 5 | 1.0` and `2040-12-31 | 5 | 1.0` untouched)*
   - `bun run query "SELECT forecast_id, outcome_resolved, probability_0_to_1, brier_score, computed_brier_score, log_loss, computed_log_loss FROM v_robotics_forecast_scorecard WHERE is_resolved = 1 ORDER BY forecast_id;"` *(expect exact `0`/`1`/`1` parity)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1);"` *(expect `4`)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM forecasts) AS fcst, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings, (SELECT COUNT(*) FROM claim_audits) AS claims;"` *(expect `84–90 / 121 / 76 / 48`)*
   - `bun run score-forecasts && bun run score-forecasts --json` *(verify `9/9` domains, `roboticsSlice`, `0` `NaN`/`Infinity`, zero pooled grand mean)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - **Bull / Rapid Robotics Scaling & Smooth Absorption Steelman**: Chinese actuator/reducer BOM deflation (`Unitree G1` `$16k`, `AgiBot` `5,168` verified), `Helix 02` `1,000 Hz` closed-loop progress, `MP Materials` Independence TX `3,000 t/yr` NdFeB buildout, `Autor & Dorn` service-task reinstatement, and `JP`/`KR`/`DE` aging shortage pull could drive faster humanoid deployment (`>1M/yr` earlier) *or* lower U-3 impacts than our SPOF-constrained central priors.
   - **Bear / Physical-SPOF & Dual-Front Pincer Steelman**: `0/24` VLAs disclosing continuous production intervention `%`, China `~90%` NdFeB processing concentration, `1.5×` IFR `2025` supply ceiling (`904.96k/yr`), Moravec 2.0 unstructured-kitchen/eldercare walls, `CN 15–24` `15.73%` youth mismatch, and OECD `6.16%–6.51%` CIT shares recapturing `<10%` of lost labor taxes in `DEU`/`USA` could keep factory autonomy slower *or* push U.S./EU broad slack higher than consensus expects.
   - **Qualitative Elicitation Sensitivity Caveat**: Report `[0.70, 0.80, 0.90]` sensitivity sweeps explicitly for `E2_DISCLOSED_QUALITATIVE` OEM statements (`Tesla 5k`, `AgiBot 5k`, `Unitree 4k`) so retrospective Brier calibration never overclaims point-probability precision.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/cli/test/forecast-scorer.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/ring1b-inventory.test.ts packages/cli/test/dual-front-equilibrium.test.ts packages/cli/test/automation-demand.test.ts packages/cli/test/robotics-audit.test.ts packages/cli/test/robotics-tco-scurves.test.ts`
2. **Inventory & Zero-Diff Offline Replay Parity**:
   - `bun run inventory:phase4` (`0 / 7,856`) & `bun run inventory:ring1b` (`0 / 1,312`)
   - `bun run sync phase4-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run`, `bun run sync robotics-deployments --offline --dry-run`, `bun run sync embodied-vla --offline --dry-run`, `bun run sync robotics-spof-claims --offline --dry-run`, `bun run sync labor-unemployment --offline --dry-run`, `bun run sync onet-oews --offline --dry-run`, `bun run sync robotics-econometrics --offline --dry-run`, `bun run sync robotics-tco --offline --dry-run` → `0` diffs & `0` stagedFile drift.
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*.
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.09): preregistered robotics scaling, workspace & regional unemployment forecasts" --branch auto/phases-4-8 --mode implement --unit phase_5_step_09 --step P5.09 --json`
5. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.09 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
