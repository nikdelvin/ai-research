# Implementation Plan — `P5.06` (`Compile Empirical Causal Econometrics of Robot Deployment vs. Employment & Wages (Acemoglu–Restrepo, Dauth, Amazon)`)

## Goal Description
Synthesize peer-reviewed causal natural experiments and enterprise fulfillment ground truth contrasting **US wage-arbitrage displacement** (Acemoglu & Restrepo *JPE* 2020), **German union/retraining absorption** (Dauth et al. *JEEA* 2021), **European firm-vs-market business stealing** (Acemoglu–Lelarge–Restrepo, Koch, Bonfiglioli, Aghion, Bessen, Acemoglu–Koster–Özgen), **Japan/Korea aging labor-shortage pull** (Adachi–Kawaguchi–Saito *JoLE*, Dekle, Park–Shin–Kikkawa, Kim vacancy counter-evidence, Park–Shin–ADB), **China wage/demographic dual-channel adjustment** (Cheng et al. *JEP* 2019, Giuntella–Lu–Wang *EJ* 2024), **cross-country controls** (Graetz–Michaels *REStat* 2018, Klenert et al. *EID* 2023), and **Amazon fulfillment productivity** (labor-per-package compression vs. total warehouse headcount, Shreveport next-gen FC, UC Berkeley Labor Center & Berkers et al. 2022).

**Completion Gate (`ROADMAP.md` `P5.06`)**:
- `data/observations/real-world-rcts.jsonl` (`47 → 71`, all `47` Phase 4 rows byte-for-byte untouched; `24` verbatim-verified `physical_robotics` rows)
- `data/observations/sources.jsonl` (`1,957 → 1,982`, `+25` fresh `src-p506-*` `HTTP 200` SHA-256 `metadata_only` sources + `10` reused Amazon canonical sources; `dup_urls = 4` unchanged)
- `content/robotics/empirical-robot-employment-studies.md` (8-section SQLite-anchored monograph with steelmanned bidirectional counter-evidence and `2027–2030` falsification triggers)
- `bun run format && bun run ci` exits `0` with `0`-diff offline replays (`robotics-econometrics`, `metr`, `phase4-cards`, `ring1b-cards`) and `phase4-inventory` locked at `0 / 7,856` `unfilled_gap`.

## Locked Decisions From `grill.md`
- **`P5.06-Q1` (`Phase 4 ↔ Phase 5 cross-table isolation`)**: Export `RING2B_RCT_PILLAR = 'physical_robotics'` in `packages/pipeline/src/adapters/phase4-cards.ts` and exclude it inside **both** `computePhase4SourceIds()` and `indexAllTableRefs()`; scope `packages/cli/src/phase4-inventory.ts` Domain G to `WHERE domain_pillar IS NULL OR domain_pillar != 'physical_robotics'` (`47` RCTs, `652` sources, `1,316` entities, `0 / 7,856` `unfilled_gap`); keep SQLite view `v_ecological_ground_truth` unfiltered (`71` rows, `7` pillars); scope `packages/cli/src/ecological-validity.ts` (`stepId: 'P4.24'`) and `packages/cli/test/ecological-validity.test.ts` R9 D4 (`content/audits/README.md` Section 3 parity) to `WHERE domain_pillar != 'physical_robotics'`.
- **`P5.06-Q2` (`Additive RealWorldImpactStudySchema & anti-pooling`)**: Keep `55`-table manifest and all `47` existing `real-world-rcts.jsonl` rows byte-for-byte immutable; extend `RealWorldImpactStudySchema` additively with `'causal_econometric_study'`, `'quasi_experimental_iv_shift_share'`, `'quasi_experimental_event_study'`, `'quasi_experimental_counterfactual'`, and `8` nullable/defaulted causal fields (`country_or_region`, `institutional_regime`, `analysis_unit_level`, `identification_strategy`, `sample_period`, `employment_effect_direction`, `wage_effect_summary`, `secondary_source_ids` FK → `sources`); verbatim `%`/`pp` units only when stated with exact treatment shock in `outcome_metric`, zero synthesized CIs, `measured_effect_pct: null` on all `observational_no_control` audits, zero pooled grand mean across regimes/units.
- **`P5.06-Q3` (`24-study balanced cohort & counter-evidence`)**: Populate `24` verbatim-verified `physical_robotics` rows (`47 → 71`): US (`4`), Germany/EU + firm-vs-market (`8`), cross-country (`2`), Japan/Korea + Kim counter-evidence (`5`), China (`2`), Amazon/warehouse observational ground truth (`3`).
- **`P5.06-Q4` (`Adapter #48, View #54 & analyze:robot-labor`)**: Build zero-auth `packages/pipeline/src/adapters/robotics-econometrics.ts` (`25` fresh `src-p506-*` + `10` reused Amazon sources, `dup_urls = 4`, `0`-diff offline replay, `1` `PrismaScreeningLog` `paper_id: 'paper_6'`), append SQLite View `#54 v_robotics_causal_econometrics` (`54` SQL views / `55` JSON exports), and build zero-dep `packages/cli/src/robotics-labor-econometrics.ts` wired as `bun run analyze:robot-labor [--json]` (6-stratum matrix, firm-vs-market wedge, live `P5.04`/`P5.05`/`FY2020–FY2025` Amazon couplings, `H1–H3`).
- **`P5.06-Q5` (`Validator Pass 4al, dossier & Finding #73`)**: Add Pass `4al` (`5` invariants + negative tests), author 8-section `content/robotics/empirical-robot-employment-studies.md`, append Paper VIII Finding **#73** (`find-causal-robot-employment-regime-divergence-firm-market-wedge-and-amazon-compression-2026`, citing strictly `src-p506-*` + `src-rob-amzn-*`), enrich `mech-dual-front-displacement-fiscal-contraction` prose only (no Phase 4 `source_ids` added), update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P5.06` `[x]` in `ROADMAP.md`.

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - `metadata_only` storage mode for all `25` new `src-p506-*` sources (OpenAlex CC0 JSON metadata + official AboutAmazon/UC Berkeley links; zero pirated PDFs or copied copyrighted publisher prose).
  - Strict `E1`–`E5` tiering: peer-reviewed causal IV/econometrics & SEC Form 10-K filings = `E1_DISCLOSED_EXACT`; UC Berkeley / Berkers secondary synthesis = `E4_EMPIRICAL_FORENSIC` (or `E1_DISCLOSED_EXACT` where verbatim survey/primary findings apply); Amazon Shreveport `25%` peak cost-to-serve target = **`E2_DISCLOSED_QUALITATIVE`** vendor claim (never treated as audited realized cost reduction).
  - Append-only immutability on `data/observations/real-world-rcts.jsonl` (`TABLE_WRITE_POLICY.real_world_rcts === 'append_only'`). All `47` Phase 4 rows stay byte-for-byte intact.
  - Bidirectional falsification & steelmanned counter-evidence required for both displacement and reinstatement/absorption theses; non-investment-advice notice for Amazon SEC 10-K figures.
  - Zero fabricated synthetic CIs, zero pooled cross-regime grand mean, zero cross-unit averaging.
- **Verified Upstream Quirks (`AGENTS.md` §6 + Live Read-Only Probes `2026-12-27`)**:
  - **OpenAlex CC0 Work API (`https://api.openalex.org/works/W...`)** returns `HTTP 200` zero-auth with verbatim titles, DOIs, `publication_date`, `cited_by_count`, and `abstract_inverted_index` — cleanly avoiding paywalled publisher WAF `403` blocks (UChicago Press, OUP, Elsevier, Taylor & Francis, Springer). Use polite `User-Agent: ai-research/0.5 (mailto:research@example.org)` and honor `openalex` rate limit (`120 ms` interval).
  - **Exact OpenAlex ID corrections verified live (do NOT guess DOIs)**:
    - Adachi, Kawaguchi & Saito (*Journal of Labor Economics* 2024 / online `2022-10-28`) = **`W3122446389`** (`10.1086/723205`), NOT *Labour Economics* `10.1016/j.labeco.2023.102489` (which is an unrelated job-posting paper `W4389990200`).
    - Dekle (*JJIE* 2020) = **`W3090774324`** (`10.1016/j.jjie.2020.101108`), NOT *JWE* `10.1016/j.japwor.2020.101020` (`HTTP 404`).
    - Giuntella, Lu & Wang (*The Economic Journal* `2024-09-28`) = **`W4402947377`** (`10.1093/ej/ueae086`) — verbatim abstract reports `-1%` labor force participation, `-7%` employment, `-8%` hourly earnings per 1-SD increase in robot exposure (do NOT substitute older NBER WP 30707 `-7.5%`/`-9%`).
  - **Amazon Shreveport live URL**: Use **`https://www.aboutamazon.com/news/operations/amazon-fulfillment-center-robotics-ai`** (`HTTP 200`, `261,946` bytes); guessed `/amazon-shreveport-*` slugs returned `HTTP 404`.
  - **Amazon FY2025 10-K reuse (`dup_urls = 4`)**: `src-amazon-10k-fy2025` (`https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm`, verified `1,576,000` full-time and part-time employees) ALREADY exists in `sources.jsonl` — reuse it alongside `src-rob-amzn-10k-fy2020`..`fy2024`, `src-rob-amzn-520k-2022`, `src-rob-amzn-750k-2023`, `src-rob-amzn-1m-2025`, and `src-rob-amzn-vulcan-2025` (`10` reused sources, `0` new duplicate URLs).
  - **Pass `4ac` date floor**: Every `real_world_rcts` row requires `published_at >= '2017-01-01'`. All `24` selected studies have `published_at` in `2018-07-16`..`2026-02-06`.
  - **Dual `phase4-cards.ts` isolation**: Exclude `RING2B_RCT_PILLAR` inside **both** `computePhase4SourceIds()` AND `indexAllTableRefs()`; omit Phase 4 `source_ids` from `findings.jsonl` #73 and `mechanisms.yaml`.
- **YAML / Canonical Preservation**: Preserve all comments in `data/registries/providers.yaml` and `data/synthesis/mechanisms.yaml`. Do NOT touch any of the `47` existing rows in `data/observations/real-world-rcts.jsonl` or `phase4-cards` owned digests.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/core.ts`
- Extend `RealWorldImpactStudySchema` **additively** (preserving all existing fields and defaults so all `47` Phase 4 rows validate untouched):
  - `study_type`: add `'causal_econometric_study'`.
  - `study_design`: add `'quasi_experimental_iv_shift_share'`, `'quasi_experimental_event_study'`.
  - `control_baseline`: add `'quasi_experimental_counterfactual'`.
  - Export `InstitutionalRegimeSchema`, `AnalysisUnitLevelSchema`, and `EmploymentEffectDirectionSchema`:
    - `country_or_region: z.string().min(2).nullable().default(null)`
    - `institutional_regime: z.enum(['us_wage_arbitrage', 'eu_union_retraining_and_firm', 'jp_kr_aging_shortage_pull', 'cn_wage_demographic_transition', 'enterprise_warehouse_fulfillment', 'cross_country_multi_regime']).nullable().default(null)`
    - `analysis_unit_level: z.enum(['local_labor_market', 'firm_or_plant', 'industry_or_country', 'worker_panel', 'enterprise_facility']).nullable().default(null)`
    - `identification_strategy: z.string().min(5).nullable().default(null)`
    - `sample_period: z.string().min(4).nullable().default(null)`
    - `employment_effect_direction: z.enum(['negative_displacement', 'null_or_offset_reallocation', 'positive_complementary_or_scale', 'mixed_firm_gain_market_loss']).nullable().default(null)`
    - `wage_effect_summary: z.string().min(5).nullable().default(null)`
    - `secondary_source_ids: z.array(SlugIdSchema).default([])`

#### [MODIFY] `packages/schema/src/manifest.ts`
- On the `real_world_rcts` manifest spec (`line 339`):
  - Add array FK `{ field: 'secondary_source_ids', targetTable: 'sources' }` (verify existing `validator.ts` Pass 3 handles array FKs just like `embodied_models` / `occupation_exposure`).
  - Expand `searchFields.body` additively with `'country_or_region'`, `'institutional_regime'`, `'analysis_unit_level'`, `'identification_strategy'`, `'employment_effect_direction'`, `'wage_effect_summary'`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add unit tests confirming backward compatibility of legacy `real_world_rcts` inputs (all new fields default to `null` / `[]`) and acceptance of the new `causal_econometric_study` enum values + rejection of invalid regime/direction/unit strings.

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts`
- Export `export const RING2B_RCT_PILLAR = 'physical_robotics'`.
- In `computePhase4SourceIds()`: add `if (table === 'real_world_rcts' && row.domain_pillar === RING2B_RCT_PILLAR) continue`.
- In `indexAllTableRefs()`: add the exact same guard `if (table === 'real_world_rcts' && row.domain_pillar === RING2B_RCT_PILLAR) continue`.

#### [NEW] `packages/pipeline/src/adapters/robotics-econometrics.ts`
- Zero-auth **Adapter #48** (`id: 'robotics-econometrics'`, `providerId: 'robotics-econometrics-sources'`, `ring: '2B'`, `paperId: 'paper_6'`).
- Fetch `25` live `HTTP 200` artifacts into `.cache/raw/robotics-econometrics/<YYYY-MM-DD>/` with exact 64-hex SHA-256 hashes (honest `null` only if a host transiently blocks, zero WAF bypass) and extract verbatim metadata from each OpenAlex JSON (`title`, `publication_date`, `cited_by_count`, `doi`, `abstract_inverted_index`) for cross-check grounding:
  - **23 fresh OpenAlex CC0 work JSON sources (`https://api.openalex.org/works/W...`)**:
    1. `src-p506-acemoglu-restrepo-2020-jpe` → `W3021644002` (`10.1086/705716`)
    2. `src-p506-acemoglu-restrepo-2022-ecta` → `W3174318537` (`10.3982/ECTA19815`)
    3. `src-p506-acemoglu-restrepo-2022-restud` → `W3169161674` (`10.1093/restud/rdab031`)
    4. `src-p506-faber-2020-jie` → `W2904046333` (`10.1016/j.jinteco.2020.103384`)
    5. `src-p506-dauth-2021-jeea` → `W3136584698` (`10.1093/jeea/jvab012`)
    6. `src-p506-deng-plumpe-stegmaier-2023-jnst` → `W3094292631` (`10.1515/jbnst-2022-0073`)
    7. `src-p506-acemoglu-lelarge-restrepo-2020-aea` → `W3005100205` (`10.1257/pandp.20201003`)
    8. `src-p506-koch-manuylov-smolka-2021-ej` → `W3126711410` (`10.1093/ej/ueab009`)
    9. `src-p506-bonfiglioli-2024-ej` → `W3029332566` (`10.1093/ej/ueae055`)
    10. `src-p506-aghion-antonin-bunel-2020-hal` → `W3214072153` (HAL working paper)
    11. `src-p506-bessen-2020-aea` → `W3025024422` (`10.1257/pandp.20201004`)
    12. `src-p506-acemoglu-koster-ozgen-2023-nber` → `W4323308911` (`10.3386/w31009`)
    13. `src-p506-graetz-michaels-2018-restat` → `W3122245868` (`10.1162/rest_a_00754`)
    14. `src-p506-klenert-2023-eid` → `W3011449657` (`10.1177/0143831X211068891`)
    15. `src-p506-adachi-kawaguchi-saito-2024-jole` → `W3122446389` (`10.1086/723205`)
    16. `src-p506-dekle-2020-jjie` → `W3090774324` (`10.1016/j.jjie.2020.101108`)
    17. `src-p506-park-shin-kikkawa-2021-jjie` → `W3093515958` (`10.1016/j.jjie.2020.101109`)
    18. `src-p506-kim-2024-empec` → `W4394855879` (`10.1007/s00181-024-02585-0`)
    19. `src-p506-park-shin-adb-2025-wps` → `W4407261779` (`10.22617/wps250038-2`)
    20. `src-p506-jung-lim-2020-tfsc` → `W3042413463` (`10.1016/j.techfore.2020.120202`, secondary cited on `park-shin-adb-2025`)
    21. `src-p506-cheng-jia-li-li-2019-jep` → `W2943442930` (`10.1257/jep.33.2.71`)
    22. `src-p506-giuntella-lu-wang-2024-ej` → `W4402947377` (`10.1093/ej/ueae086`)
    23. `src-p506-berkers-2022-ijhrm` → `W4214867113` (`10.1080/09585192.2022.2043925`, secondary on Berkeley warehouse ground-truth study)
  - **2 fresh HTML primary sources**:
    24. `src-p506-amzn-shreveport-fc` → `https://www.aboutamazon.com/news/operations/amazon-fulfillment-center-robotics-ai` (`source_kind: 'lab_blog'` or `'media_interview'` — check `PrimarySourceSchema` enum: use `'lab_blog'` for official corporate announcement, `license_spdx: 'Proprietary-Metadata-Only'`, `storage_mode: 'metadata_only'`)
    25. `src-p506-berkeley-warehouse-2019` → `https://laborcenter.berkeley.edu/future-of-warehouse-work/` (`source_kind: 'policy_doc'` or `'rct_study'` — use `'policy_doc'`, `metadata_only`)
  - **10 reused canonical Amazon sources (zero new rows / zero duplicate URLs)**: `src-amazon-10k-fy2025`, `src-rob-amzn-10k-fy2020`..`fy2024`, `src-rob-amzn-520k-2022`, `src-rob-amzn-750k-2023`, `src-rob-amzn-1m-2025`, `src-rob-amzn-vulcan-2025`.
- Emit **`24` `real_world_rcts` rows** (`domain_pillar: 'physical_robotics'`, `novelty_tier: 'not_applicable'`, `physical_or_clinical_verified: 'not_applicable'`, `secondary_source_ids` deduped & excluding primary `source_id`, `published_at` strictly `>= '2017-01-01'` matching OpenAlex/primary dates):
  - **US Wage-Arbitrage (`us_wage_arbitrage`, 4)**: `study-acemoglu-restrepo-2020-us-robots-jpe`, `study-acemoglu-restrepo-2022-us-wage-inequality-ecta`, `study-acemoglu-restrepo-2022-demographics-automation-restud`, `study-faber-2020-mexico-reshoring-jie` (`field/economics-finance`, `causal_econometric_study`, `quasi_experimental_iv_shift_share`, `quasi_experimental_counterfactual`).
  - **DE / EU Absorption & Firm-vs-Market (`eu_union_retraining_and_firm`, 8)**: `study-dauth-2021-germany-robots-jeea`, `study-deng-plumpe-stegmaier-2023-german-plants-jnst`, `study-acemoglu-lelarge-restrepo-2020-france-firms-aea`, `study-koch-manuylov-smolka-2021-spain-firms-ej`, `study-bonfiglioli-2024-france-robot-imports-ej`, `study-aghion-antonin-bunel-2020-france-automation-hal`, `study-bessen-2020-netherlands-firms-aea`, `study-acemoglu-koster-ozgen-2023-netherlands-workers-nber` (`field/economics-finance`, `causal_econometric_study`, appropriate `iv_shift_share` / `di_d` / `event_study`).
  - **Cross-Country Multi-Regime (`cross_country_multi_regime`, 2)**: `study-graetz-michaels-2018-17-countries-restat`, `study-klenert-2023-eu28-robots-eid`.
  - **Japan & South Korea (`jp_kr_aging_shortage_pull`, 5)**: `study-adachi-kawaguchi-saito-2024-japan-jole` (`measured_effect_pct: 2.2` verbatim per `+1 robot / 1,000 workers`), `study-dekle-2020-japan-ge-jjie`, `study-park-shin-kikkawa-2021-korea-aging-jjie`, `study-kim-2024-korea-vacancies-empec`, `study-park-shin-adb-2025-korea-ai-robots` (w/ `secondary_source_ids: ['src-p506-jung-lim-2020-tfsc']`).
  - **China (`cn_wage_demographic_transition`, 2)**: `study-cheng-jia-li-li-2019-china-cees-jep`, `study-giuntella-lu-wang-2024-china-cfps-ej` (`measured_effect_pct: -7` verbatim per 1-SD robot exposure on employment; abstract also gives `-1%` LFP & `-8%` hourly earnings noted verbatim in `wage_effect_summary` and `outcome_metric`).
  - **Amazon / Warehouse Ground Truth (`enterprise_warehouse_fulfillment`, 3 — all `observational_enterprise_audit`, `observational_no_control`, `measured_effect_pct: null`, `ci_low: null`, `ci_high: null`)**: `study-amazon-fy2020-2025-amr-headcount-audit` (`field/decision-sciences`, `enterprise_deployment`, `E1_DISCLOSED_EXACT`, primary `src-amazon-10k-fy2025` + `9` `src-rob-amzn-*` in `secondary_source_ids`), `study-amazon-shreveport-2024-nextgen-fc` (`field/decision-sciences`, `enterprise_deployment`, `E2_DISCLOSED_QUALITATIVE`, primary `src-p506-amzn-shreveport-fc`), `study-berkeley-warehouse-work-2019-2022` (`field/business-management`, `enterprise_deployment`, `E4_EMPIRICAL_FORENSIC`, primary `src-p506-berkeley-warehouse-2019`, secondary `['src-p506-berkers-2022-ijhrm']`).
  - **Verbatim Abstract Extraction Check**: During Tick 2 execution, verify EVERY `measured_effect_pct`, `wage_effect_summary`, and `sample_period` directly against the cached `.cache/raw/robotics-econometrics/<date>/` OpenAlex JSON `abstract_inverted_index` — leave `measured_effect_pct: null` (never guess!) for any paper whose OpenAlex abstract omits a verbatim scalar `%`/`pp` point estimate (e.g., paywalled abstracts like `W3090774324` Dekle or `W4394855879` Kim)!
- Emit `1` `PrismaScreeningLog` (`sweep_id: 'sweep-p5-06-robotics-econometrics'`, `paper_id: 'paper_6'`).

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `data/registries/providers.yaml`
- Export & register `createRoboticsEconometricsAdapter()` in `packages/pipeline/src/index.ts`.
- Add `robotics-econometrics` and `robotics-econometrics-sources` (`minIntervalMs: 300, maxConcurrent: 2`) in `packages/pipeline/src/rate-limiter.ts`.
- Append `robotics-econometrics-sources` (`tier: A4`, `ring: '2B'`, `auth_mode: 'none'`, `canonical_targets: ['real_world_rcts', 'sources']`) to `data/registries/providers.yaml` preserving all YAML comments.

#### [NEW] `packages/pipeline/test/robotics-econometrics.test.ts`
- Deterministic offline-replay test verifying `0` data diffs and `0` conflicts on `robotics-econometrics --offline --dry-run`, exact `24` `physical_robotics` rows, `25` `src-p506-*` SHA-verified sources, `0` `measured_effect_pct` on `observational_no_control` rows, and OpenAlex abstract-inversion helper unit tests.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/phase4-inventory.ts`
- Update Domain G SQL query (`line 670`) to `SELECT * FROM real_world_rcts WHERE domain_pillar IS NULL OR domain_pillar != 'physical_robotics' ORDER BY domain_pillar, study_id` so `phase4-inventory` remains locked at `47` RCTs / `652` sources / `1,316` entities / `0 / 7,856` `unfilled_gap`.

#### [MODIFY] `packages/cli/src/ecological-validity.ts` & `packages/cli/test/ecological-validity.test.ts`
- Scope `analyzeEcologicalValidity()` query (`line 414`) and `ecological-validity.test.ts` R9 D4 README parity check (`line 192`) to `WHERE domain_pillar != 'physical_robotics'` (mirroring `claim-auditor.ts`'s `P4.25` scoping in `P5.03`), leaving `v_ecological_ground_truth` unfiltered across all `7` pillars (`71` rows).

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4al`** (right after Pass `4ak`) validating all `physical_robotics` rows in `real_world_rcts`:
  1. Required non-null causal metadata: `country_or_region`, `institutional_regime`, `analysis_unit_level`, `identification_strategy`, `sample_period`, `employment_effect_direction`, `wage_effect_summary`.
  2. 5-regime balance lock (when `physical_robotics` rows exist): `>= 2` studies in each of `us_wage_arbitrage`, `eu_union_retraining_and_firm`, `jp_kr_aging_shortage_pull`, `cn_wage_demographic_transition`, `enterprise_warehouse_fulfillment`.
  3. `secondary_source_ids` uniqueness + non-self-reference against primary `source_id`.
  4. Quasi-experimental / observational integrity: `quasi_experimental_iv_shift_share`, `quasi_experimental_event_study`, and `quasi_experimental_di_d` MUST NOT pair with `control_baseline: 'observational_no_control'`; `observational_enterprise_audit` MUST keep `measured_effect_pct`, `ci_low`, and `ci_high` strictly `null`.
  5. `novelty_tier === 'not_applicable'` and `physical_or_clinical_verified === 'not_applicable'` on all `physical_robotics` rows.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#54 v_robotics_causal_econometrics`** (`54` SQL views / `55` JSON exports) selecting all `physical_robotics` rows from `real_world_rcts` joined with `fields` and `sources` (including all `8` new causal columns, `content_sha256`, `citation_count`, `canonical_url`, ordered by `institutional_regime`, `analysis_unit_level`, `published_at DESC`, `study_id ASC` — zero pooled grand mean).

#### [NEW] `packages/cli/src/robotics-labor-econometrics.ts` & `packages/cli/test/robotics-labor-econometrics.test.ts`
- Deterministic zero-dep analytical engine wired as **`bun run analyze:robot-labor [--json]`** (`packages/cli/src/index.ts`, `package.json`):
  1. **6-Stratum Regime Matrix**: counts by `institutional_regime`, `employment_effect_direction`, `analysis_unit_level`, `evidence_tier`, and `sha_verified` (strictly zero cross-regime pooled grand mean).
  2. **Firm-vs-Market Reallocation Wedge**: compares `firm_or_plant` rows (`positive_complementary_or_scale` / `mixed_firm_gain_market_loss`) vs. `local_labor_market` / `worker_panel` rows.
  3. **Live `P5.04` & `P5.05` Coupling**: pulls `2015→2025` IFR robot density, `U-3`, `25–54 EPOP`, and `US` warehousing employment from `v_comparative_labor_and_robot_density`, plus `warehousing_logistics` (`7` SOCs, `10,980.5k`, Moravec `3.53`) from `v_occupation_exposure_panel`.
  4. **Live `FY2020–FY2025` Amazon Panel**: joins `robotics_deployments` (`linked_org_id = 'amazon'`) and `corporate_financials` (`org_id = 'amazon'`) computing annual AMRs, global headcount, AMRs/10k, revenue (`$B`), and consolidated revenue/employee (with explicit AWS + inflation confounding caveat).
  5. **3 Symmetric Falsifiable Hypothesis Tests (`H1–H3`)**: `H1` Institutional-Regime Mediation, `H2` Firm-vs-Market Reallocation Fallacy, `H3` Amazon Labor-per-Package Compression vs. `NAICS 493` Expansion.
- Tests assert zero `NaN`/`Infinity`, zero `pooled_grand_mean`, all 5 core regimes `>= 2`, exact `24` rows, live `P5.04`/`P5.05`/Amazon joins.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(54)` → `55`, add assertions for `v_robotics_causal_econometrics.json` (`24` rows, `6` regimes, `0` observational rows with non-null `measured_effect_pct`), and add Pass `4al` negative tests covering all `5` invariants (missing causal field, missing core regime, duplicate/self `secondary_source_ids`, IV + `observational_no_control` conflict, non-`not_applicable` `novelty_tier`).

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/real-world-rcts.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Merged exclusively via `bun run sync robotics-econometrics` → `bun run merge <run-id> --apply`.
- Expected deltas: `real_world_rcts` `47 → 71` (`+24` `physical_robotics`, `47` Phase 4 rows untouched); `sources` `1,957 → 1,982` (`+25` `src-p506-*` SHA-verified `metadata_only`, `dup_urls = 4` unchanged); `prisma_logs` `117 → 118`.

#### [NEW] `content/robotics/empirical-robot-employment-studies.md`
- 8-section SQLite-anchored monograph: (1) Executive Verdict (Regime-Conditioned Displacement vs. Absorption), (2) Methodological Guardrails & Anti-Pooling Policy, (3) 24-Study Master Evidence Table (grouped by `institutional_regime`), (4) Cross-Regime Synthesis (US vs. DE/EU vs. JP/KR vs. China), (5) The Firm-vs-Market Reallocation Wedge (`business stealing`), (6) Amazon Fulfillment & Warehouse Automation Ground Truth (`FY2020–FY2025` SEC + AMR + Shreveport `E2` + `NAICS 493` + UC Berkeley / Berkers), (7) **Steelmanned Counter-Evidence** (against both displacement-doom AND reinstatement-complacency), and (8) `P5.07`/`P5.08` Calibration Priors & Bidirectional `2027–2030` Falsification Triggers.

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#73** (`find-causal-robot-employment-regime-divergence-firm-market-wedge-and-amazon-compression-2026`, `finding_kind: 'empirical_law'`, `step_id: 'P5.06'`, `rings: ['2B', '2']`, `paper_ids: ['paper_3', 'paper_6', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, citing strictly `src-p506-*` + `P5.01` `src-rob-amzn-*` — zero Phase 4 `source_ids`).
- Enrich `mech-dual-front-displacement-fiscal-contraction` prose in `data/synthesis/mechanisms.yaml` (zero new Phase 4 `source_ids`).
- Update `ATTRIBUTION.md` (OpenAlex CC0 econometrics + Amazon Shreveport + UC Berkeley Labor Center), `AGENTS.md` §5 (`analyze:robot-labor`, View `#54`, Pass `4al`) & §6 (verified exact OpenAlex IDs & `src-amazon-10k-fy2025` reuse), and mark **`P5.06`** `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT institutional_regime, analysis_unit_level, employment_effect_direction, COUNT(*) AS n FROM v_robotics_causal_econometrics GROUP BY 1,2,3 ORDER BY 1,2"`
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_ok, SUM(CASE WHEN control_baseline='observational_no_control' AND measured_effect_pct IS NOT NULL THEN 1 ELSE 0 END) AS bad_obs FROM v_robotics_causal_econometrics"`
   - `bun run query "SELECT domain_pillar, COUNT(*) AS n FROM v_ecological_ground_truth GROUP BY 1 ORDER BY 1"` *(verify 6 Phase 4 pillars total `47` exact + `physical_robotics` = `24` = `71` total)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS n FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1"` *(verify exact `4` pre-existing rows, `0` new duplicates)*
   - `bun run query "SELECT COUNT(*) AS null_sha FROM sources WHERE source_id LIKE 'src-p506-%' AND content_sha256 IS NULL"` *(expect `0`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check every scalar effect size and wage direction against cached OpenAlex `abstract_inverted_index` JSONs (leaving `measured_effect_pct: null` whenever an abstract omits a scalar `%`/`pp` estimate).
   - Explicitly pit: US displacement (`Acemoglu–Restrepo`) vs. German absorption (`Dauth`) & EU-28 growth (`Klenert`); French/Spanish/Dutch firm gains (`Koch`, `Aghion`, `Bessen`) vs. business-stealing/worker losses (`Acemoglu–Lelarge–Restrepo`, `Bonfiglioli`, `Acemoglu–Koster–Özgen`); Japan shortage-pull (`Adachi` `+2.2%`) & Korea aging mitigation (`Park–Shin–Kikkawa`) vs. Korea job-vacancy dampening (`Kim 2024`); China industrial expansion (`Cheng et al. 2019`) vs. CFPS household displacement (`Giuntella–Lu–Wang EJ 2024`: `-1%` LFP, `-7%` emp, `-8%` hourly earnings); Amazon AMR scaling & Shreveport `25%` vendor target vs. consolidated AWS/inflation confounding, `NAICS 493` growth, and independent warehouse ergonomics/turnover findings (`UC Berkeley 2019`, `Berkers 2022`).

## Verification Plan (Tick 2 Stage 6)
1. **Targeted Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/robotics-econometrics.test.ts packages/pipeline/test/metr.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/robotics-labor-econometrics.test.ts packages/cli/test/ecological-validity.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/pipeline.test.ts`
2. **Offline `0`-Diff Adapter Replays**:
   - `bun run sync robotics-econometrics --offline --dry-run`
   - `bun run sync metr --offline --dry-run`
   - `bun run sync phase4-cards --offline --dry-run` *(verify BOTH `0` data diffs AND `0` staged file drift)*
   - `bun run sync ring1b-cards --offline --dry-run`
3. **Analytical & Inventory Checks**:
   - `bun run analyze:robot-labor --json`
   - `bun run analyze:rcts --json` *(still `47` / `6` pillars / `0` `tier4`)*
   - `bun run inventory:phase4` *(still `0 / 7,856` `unfilled_gap`)*
4. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*
5. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.06): empirical causal econometrics of robot deployment vs employment and wages" --branch auto/phases-4-8 --mode implement --unit phase_5_step_06 --step P5.06 --json`
