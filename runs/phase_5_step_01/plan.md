# Implementation Plan — `P5.01` (Ingest IFR World Robotics Industrial Stock/Installations & Independent Humanoid Shipment Trackers (`2015–2026+`))

## Goal Description
Build and execute zero-auth Adapter **#43** (`packages/pipeline/src/adapters/robotics-deployments.ts`) to ingest verified, SHA-256-cached global industrial robotics deployments (`2015–2025` actuals + `2026–2029` official IFR outlook), harmonized country-level robot densities (flagging China's NBS 5th National Economic Census denominator break), Amazon Robotics warehouse AMR fleet growth paired with SEC Form 10-K audited global headcount, and independent full-size humanoid shipment trackers (`IFR`, `Omdia`, `Counterpoint Research`) into canonical `data/robotics/deployments.jsonl`. Extend `RoboticsDeploymentSeriesSchema` and `RobotPlatformSchema` strictly additively while keeping the 55-table `DATASET_MANIFEST` intact, register `4` missing Chinese humanoid OEMs in `data/registries/orgs.yaml`, anchor `10` platforms in `data/robotics/platforms.yaml` (adding `ubtech-walker-s`), isolate `phase4-cards.ts` from Phase 5 `local_path: null` sources, expose SQLite View **`#49 v_robotics_deployments_panel`** (`49` SQL views / `50` JSON exports), lock cross-row invariants with validator **Pass `4ah`**, author SQLite-anchored dossier `content/robotics/ifr-industrial-and-humanoid-deployments-2026.md`, and append Paper VIII Finding **#68**.

**`ROADMAP.md` Completion Gate**: Populate global & country-level industrial robot installations (`603,307` in 2025; `5.079M` operational stock; China `59%`), robot density per 10,000 manufacturing workers, Amazon Robotics warehouse AMR fleet (`750k–1M+` vs. fulfillment headcount), and independent full-size humanoid shipment series (`~7k` in 2025 → `~38k` cumulative through Q3 2026 across `AgiBot`, `Unitree`, `Tesla`, `Figure`, `Agility`).

---

## Locked Decisions From `grill.md`
- **`P5.01-Q1` (Multi-Tracker Taxonomy Isolation & Additive Schema Extensions)**: Keep `DATASET_MANIFEST.length === 55` intact; extend `RoboticsDeploymentSeriesSchema` additively with `6` nullable/defaulted fields (`tracker_methodology` enum, `observation_kind` enum, `market_share_pct`, `linked_headcount_units`, `methodology_break_flag`, `notes`); extend `RobotPlatformSchema` additively with `source_ids: z.array(SlugIdSchema).default([])` and `verified_shipments_period: z.string().min(4).nullable().default(null)`; and add FTS5 `searchFields` on `robotics_deployments` in `packages/schema/src/manifest.ts`. Never pool incompatible humanoid trackers.
- **`P5.01-Q2` (Live-Cached 3-Stream Adapter & `phase4-cards.ts` Boundary Guard)**: Build zero-auth Adapter #43 (`packages/pipeline/src/adapters/robotics-deployments.ts`, registered in `packages/pipeline/src/index.ts` and `packages/pipeline/src/rate-limiter.ts`) fetching and SHA-256-caching all verified `HTTP 200` primary HTML/PDF artifacts under `.cache/raw/robotics-deployments/<YYYY-MM-DD>/` across 3 deterministic streams (Stream 1: IFR WR 2023–2026 press releases + official IFR PDFs incl. `Market_Presentation_WR_Press_Conference_2026.pdf`; Stream 2: 4 `aboutamazon.com` robotics milestone posts + Amazon FY2020–FY2025 SEC EDGAR 10-K HTML Item 1 employee parser; Stream 3: Counterpoint 2025 / H1-2026 / Q3-2026 insights + IFR Service Robots humanoid extract + Omdia 2025 cross-check with honest `null` SHA only if a secondary host returns WAF-403). Add a 2-line phase-boundary guard in `packages/pipeline/src/adapters/phase4-cards.ts` (`computePhase4CardsTargetIds`) so `row.local_path === null` only enters Phase 4 targets when `computePhase4SourceIds(rootDir).has(sid)`.
- **`P5.01-Q3` (China NBS 5th National Economic Census Robot-Density Break & Humanoid Taxonomy Counter-Evidence)**: Store both harmonized census-revised China density rows (`CN 2024 = 166`, `CN 2025 = 193`) and the pre-revision historical benchmark (`CN 2023 = 470`) with `methodology_break_flag: true` and explicit denominator notes so `P5.04`/`P5.07` never compute a spurious `-65%` collapse; document both the NBS denominator break and the `2.57×` humanoid taxonomy spread plus `>60%` non-industrial application share as steelmanned counter-evidence in `content/robotics/ifr-industrial-and-humanoid-deployments-2026.md` and Paper VIII Finding #68 (`find-ifr-industrial-scale-vs-humanoid-taxonomy-and-china-density-revision-2026`).
- **`P5.01-Q4` (Robotics OEM Registry, `platforms.yaml` Citation Anchoring & Strict `P5.03` Boundary)**: Append `4` new `robotics_oem` orgs (`ubtech-robotics`, `galbot`, `leju-robotics`, `booster-robotics`) to `data/registries/orgs.yaml` (preserving YAML comments); append `ubtech-walker-s` as the 10th platform in `data/robotics/platforms.yaml` (keeping `>= 9` test green); anchor all `10` platforms with verified `P5.01` `source_ids` and `verified_shipments_period` (`2025` / `2026-9M`); update `providers.yaml` (`ifr-world-robotics` & `humanoid-shipment-trackers`); and leave `claim_audits` (`39`), `supply_chokepoints` (`19`), and `blockers` (`13`) completely untouched until `P5.03`.
- **`P5.01-Q5` (Validator Pass `4ah`, View `#49` & Offline-Replay Tests)**: Add `validator.ts` **Pass `4ah`** enforcing 6 cross-row invariants (+ negative unit tests in `packages/cli/test/pipeline.test.ts`); add SQLite View **`#49 v_robotics_deployments_panel`** (`49` SQL views / `50` JSON exports, updating `packages/cli/test/pipeline.test.ts:140` `49 -> 50`) stratified strictly by `(period, robot_category, tracker_methodology, country_iso2, sector, linked_org_id)` without ever summing incompatible humanoid trackers; and add deterministic HTML/10-K/JSON fixture + `0`-diff `append_only` offline replay tests in `packages/pipeline/test/robotics-deployments.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: IFR press releases/PDFs (`Report-Attribution`), Counterpoint Research (`All-Rights-Reserved`), About Amazon (`All-Rights-Reserved`), and Amazon SEC Form 10-K HTML (`Public-Domain`) MUST emit `PrimarySource` with `storage_mode: 'metadata_only'` (never `full_markdown_snapshot` on non-OSI pages). Store real lowercase 64-hex SHA-256 hashes of cached raw bytes under `.cache/raw/robotics-deployments/<YYYY-MM-DD>/`; honest `null` only on WAF/403 hosts (never bypass anti-bot/CAPTCHA).
  - **Pass `4ag` Hygiene**: Dedicated non-bare-root canonical URLs (`pathname !== '/'`, `!== '/press/'`, `!== '/investors/'`), `published_at <= captured_at`, zero `U+FFFD`/control characters, zero shell-`$` corruption, zero orphan source `.md` files.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `robotics_deployments` is **`append_only`** (`staging.ts:66`) — deterministic `record_id` guarantees `0`-diff / `0`-conflict offline replay. `robot_platforms` is **`upsert`** (`staging.ts:44`). `sources` is **`upsert`** protected by `preserveCanonicalSourceEnrichments()`. `prisma_logs` and `synthesis_findings` are `append_only`.
  - **Non-Investment-Advice & Strict Step Boundary**: Academic robotics/macroeconomics research anchored to public filings and published statistical summaries; leave `claim_audits` (`39`), `supply_chokepoints` (`19`), and `blockers` (`13`) untouched until `P5.03`.
- **Verified Upstream Quirks (All Live-Confirmed `2026-12-27`)**:
  1. **IFR `HTTP 200` Primary Releases & PDFs (No `pdftotext` Installed Locally)**:
     - `https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally` (`2026-09-24`, WR 2026: `5M+` stock, `>600k` 2025 installs, China `354,000` / `59%`, US `~38,500`, Japan `36,219`, Korea `30,000`, Germany `<25,000`, India `~10,500`; `2026` forecast `655,000`, `2029` forecast `806,000`).
     - `https://ifr.org/ifr-press-releases/news/robot-density-highest-in-south-korea-singapore-and-germany` (`2026-11-12`: global avg `152`, KR `1,066`, SG `873`, DE `469`, JP `452`, US `323`, CA `242`, EU-27 `240`, NA `214`, CN `193` `#19`, AS `144`, MX `64`).
     - `https://ifr.org/ifr-press-releases/news/global-sales-of-professional-service-robots-surge-24-percent` (`2026-09-30`: `~250,000` prof service, `117,500` transport/logistics `47%`, **`~7,000` full-size humanoids `>140 cm`**, `8,400` surgical, `34.2M` consumer).
     - `https://ifr.org/ifr-press-releases/news/us-robot-industry-returns-to-double-digit-growth` (`2026-06-18` prelim: US `38,000`, density US `307`, KR `1,220`, DE `449`, JP `446`, CN `166` post-census!).
     - `https://ifr.org/ifr-press-releases/news/global-robot-demand-in-factories-doubles-over-10-years` (`2025-09-25`, WR 2025: 2024 `542,000` installs, `4,664,000` stock, CN `295,000` / `54%`, JP `44,500`).
     - `https://ifr.org/ifr-press-releases/news/record-of-4-million-robots-working-in-factories-worldwide` (`2024-09-24`, WR 2024), `global-robot-density-in-factories-doubled-in-seven-years`, `world-robotics-2023-report-asia-ahead-of-europe-and-the-americas` — ALL `HTTP 200`.
     - Official IFR PDFs ALL return `HTTP 200`: `Market_Presentation_WR_Press_Conference_2026.pdf` (`4.53 MB`), `EN-2026-SEP-24-IFR_Press_Release_WR-USA.pdf` (`118 KB`), `EN-2026-SEP-14-IFR_Press_Release_WR-EU-27.pdf` (`121 KB`), `EN-2026-SEP-24-IFR_Press_Release_WR-CHINA.pdf` (`119 KB`), `PressConference2025_presentation.pdf` (`3.28 MB`), `Press_Conference_2024.pdf` (`3.93 MB`). Because `pdftotext` is not installed locally, cache PDFs verbatim for SHA-256 provenance and parse numeric tables from `HTTP 200` HTML press releases plus inspect PDF text via lightweight `python3` / zlib stream extraction only where needed for exact historical `2015–2025` figures (e.g., `603,307` and `5,079,078`).
  2. **China NBS 5th National Economic Census Robot-Density Break**: Pre-revision `2023` density (`470` per 10k above-scale manufacturing workers) vs. census-revised `2024 = 166` → `2025 = 193` (`#19`, `+147%` 2020–2025). Never splice without `methodology_break_flag: true`.
  3. **Humanoid 2025–2026 Multi-Tracker Spread (`2.57×`)**:
     - IFR commercial/professional `>140 cm` (excl. R&D & entertainment): `~7,000` (2025).
     - Omdia (2025): `13,318` (AgiBot `5,168`, Unitree `4,200`, UBTECH `~1,000`).
     - Counterpoint Research (all `HTTP 200` verified):
       - `https://counterpointresearch.com/en/insights/Global-Humanoid-Robot-Installations-Reach-16,000-Units-in-2025-as-Mass-Production-Picks-Pace` (`~16,000` 2025; China `>80%`; AgiBot `~32%`, Unitree `27%`, top 5 `73%`).
       - `https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026` (`>22,000` H1 2026; AgiBot `9,700` `>43%`, Unitree, Galbot, UBTECH, Leju, top 5 `86%`).
       - `https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-top-16000-units-in-q3-2026-as-service` (`>16,000` Q3 2026, `>38,000` 9M 2026; AgiBot `28.8%`, Unitree `26.1%`, UBTECH `19.8%`, Booster `5.3%`, Galbot `5.0%`, top 5 `85%`).
     - Counterpoint note: old guessed slugs (`global-humanoid-robot-shipments-h1-2026`) returned `404` — always use the sitemap-verified exact URLs above.
  4. **Amazon Robotics + SEC 10-K Headcount Quirk**: `dei.EntityNumberOfEmployees` is **absent** from Amazon's SEC XBRL `companyfacts` JSON (`CIK0001018724`). Adapter MUST parse Item 1 `full-time and part-time employees` directly from cached Form 10-K HTML (`FY2022 = 1,541,000`, `FY2023 = 1,525,000`, `FY2024 = 1,556,000`, `FY2025 = 1,576,000`; also fetch FY2020/FY2021). `aboutamazon.com` milestone posts (`2022-06-21` `520,000`, `2023-10-18` `750,000`, `2025-05-07` Vulcan, `2025-06-30` `1,000,000` + DeepFleet) all return `HTTP 200`.
  5. **`phase4-cards.ts` Cross-Phase Boundary Trap**: Line 275 checks `if (row.local_path === null) targets.add(sid)` without verifying `computePhase4SourceIds(rootDir).has(sid)`. Fix in Tick 2 so `phase4-cards --offline --dry-run` stays strictly `0`-diff after `P5.01` adds `src-rob-*` sources.
  6. **YAML & Canonical Preservation**: Append-only edits preserving all comments in `data/registries/orgs.yaml`, `data/registries/providers.yaml`, and `data/robotics/platforms.yaml`. Protect existing `sources.jsonl` enrichments via `preserveCanonicalSourceEnrichments()`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/robotics.ts`
- Define and export two additive enums:
  - `TrackerMethodologySchema = z.enum(['ifr_industrial_final', 'ifr_industrial_preliminary', 'ifr_industrial_forecast', 'ifr_service_professional', 'ifr_humanoid_commercial_gt140cm', 'counterpoint_humanoid_all', 'omdia_humanoid_all', 'oem_self_disclosed_amr', 'oem_self_disclosed_humanoid'])`
  - `RoboticsObservationKindSchema = z.enum(['actual_final', 'actual_preliminary', 'tracker_estimate', 'oem_disclosed', 'official_forecast'])`
- Extend `RoboticsDeploymentSeriesSchema` additively (`6` fields, all nullable or defaulted):
  - `tracker_methodology: TrackerMethodologySchema.nullable().default(null)`
  - `observation_kind: RoboticsObservationKindSchema.default('actual_final')`
  - `market_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `linked_headcount_units: z.number().int().positive().nullable().default(null)`
  - `methodology_break_flag: z.boolean().default(false)`
  - `notes: z.string().min(1).nullable().default(null)`
- Extend `RobotPlatformSchema` additively (`2` fields, defaulted/nullable):
  - `source_ids: z.array(SlugIdSchema).default([])`
  - `verified_shipments_period: z.string().min(4).nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`. Add FTS5 `searchFields` to `robotics_deployments`:
  ```ts
  searchFields: {
    title: 'record_id',
    body: ['country_iso2', 'sector', 'robot_category', 'period', 'tracker_methodology', 'linked_org_id', 'notes']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative tests for extended `RoboticsDeploymentSeriesSchema` (valid IFR row, valid NBS-break density row, valid Amazon AMR + headcount row, invalid `market_share_pct > 100`, invalid `tracker_methodology`) and `RobotPlatformSchema` (`source_ids` default `[]`, valid `verified_shipments_period`), preserving `DATASET_MANIFEST.length === 55`.

#### [NEW] `packages/pipeline/src/adapters/robotics-deployments.ts`
- Export pure deterministic helpers for unit testing:
  - `stripHtmlToText(html)`
  - `parseAmazon10kEmployeeCount(html)` → extracts Item 1 `approximately X,XXX,XXX full-time and part-time employees` (throws on missing pattern; handles `&#160;` and `&nbsp;`).
  - `parseIfrHeadlineMetrics(html)` → validates live HTTP-200 press-release text tokens against documented IFR `WR 2023–2026` & Service Robots anchors so silent upstream page changes surface immediately rather than passing stale prose.
  - `parseCounterpointHumanoidMetrics(html)` → extracts headline volume, quarter/half-year period, and top-5 market share percentages from live Counterpoint insight HTML.
  - `buildRoboticsRecordId(methodology, countryIso2, sector, period, linkedOrgId)` → `sanitizeSlug('rob-' + methodShort + '-' + countryIso2.toLowerCase() + '-' + sector + '-' + period.toLowerCase() + (linkedOrgId ? '-' + linkedOrgId : ''), 96)`.
- Implement `createRoboticsDeploymentsAdapter` / `roboticsDeploymentsAdapter: SyncAdapter`:
  - `id: 'robotics-deployments'`, `providerId: 'ifr-world-robotics'`, `ring: '2B'`, `paperId: 'paper_6'`, zero `requiredEnvVars`.
  - **Stream 1 — IFR World Robotics Industrial & Density (`ifr.org`)**: Fetch & cache `8` HTML press releases + official PDFs (`Market_Presentation_WR_Press_Conference_2026.pdf`, `EN-2026-SEP-24-IFR_Press_Release_WR-USA.pdf`, `EN-2026-SEP-24-IFR_Press_Release_WR-CHINA.pdf`, `EN-2026-SEP-14-IFR_Press_Release_WR-EU-27.pdf`, `PressConference2025_presentation.pdf`) under `.cache/raw/robotics-deployments/<YYYY-MM-DD>/`. Emit:
    - Global annual industrial installations & operational stock (`2015–2025` actuals + `2026`/`2029` official forecasts), highlighting `2025: 603,307` (exact from IFR WR 2026 presentation PDF if confirmed during Tick 2 parse, else exact press-release integer with PDF note) and `5,079,078` stock.
    - Major country series (`CN`, `JP`, `US`, `KR`, `DE`, `IN`, `IT`, `FR`, `ES`, `MX`, `CA`, `BR`) for `2023–2025` with market share where reported (`CN 2025: 59%`).
    - Robot density per 10,000 manufacturing workers (`GLOBAL 152`, `KR 1,066`, `SG 873`, `DE 469`, `JP 452`, `US 323`, `CA 242`, `MX 64`, `CN 193` census-revised vs `CN 166` 2024 vs `CN 470` 2023 pre-revision with `methodology_break_flag: true`, plus `US 307` / `KR 1,220` / `DE 449` / `JP 446` prelim if tagged `ifr_industrial_preliminary`). *(Note: `EU-27` / `NA` / `ASIA` regional aggregates violate 2-letter ISO-2 `CountryIso2Schema` — do NOT fabricate fake ISO codes like `EU`; record regional densities inside dossier prose and `notes` on `GLOBAL` or country rows.)*
  - **Stream 2 — Amazon Robotics AMR Fleet + SEC 10-K Headcount**: Fetch & cache `4` `aboutamazon.com` HTML announcements (`2022-06-21`, `2023-10-18`, `2025-05-07`, `2025-06-30`) + Amazon FY2020–FY2025 SEC EDGAR 10-K HTML (`User-Agent` with academic contact per SEC policy). Emit `oem_self_disclosed_amr` rows (`linked_org_id: 'amazon'`, `robot_category: 'warehouse_amr'`, `sector: 'warehousing_logistics'`, `country_iso2: 'GLOBAL'`) for `2022` (`520,000` / `1,541,000` emp), `2023` (`750,000` / `1,525,000` emp), `2024` (`750,000` cited / `1,556,000` emp — or omit `2024` fleet duplicate if not newly announced and record `1,556,000` headcount note!), and `2025` (`1,000,000` / `1,576,000` emp) with exact `robot_density_per_10k_workers = ROUND(fleet / headcount * 10000, 1)` so Pass `4ah` verifies exact arithmetic parity.
  - **Stream 3 — Multi-Tracker Full-Size Humanoids & Service Robots**: Parse `ifr.org` Service Robots `2026-09-30` (`~250,000` prof service, `117,500` transport/logistics `47%`, `~7,000` `ifr_humanoid_commercial_gt140cm` in `2025`) + `3` sitemap-verified `counterpointresearch.com` `HTTP 200` insights (`2025`, `2026-H1`, `2026-Q3`, `2026-9M` global + per-OEM vendor rows for `agibot`, `unitree-robotics`, `ubtech-robotics`, `galbot`, `leju-robotics`, `booster-robotics` with exact `market_share_pct` where reported) + secondary Omdia `2025` cross-check (`13,318`, AgiBot `5,168`, Unitree `4,200`, UBTECH `1,000` — fetch verified `informa.com` / `scmp.com` primary URL or record honest `content_sha256: null` if WAF-403).
  - Emit `sources` (`src-rob-*`, all `metadata_only`, real SHA-256 or honest `null` on WAF-403), `robotics_deployments` (sorted deterministically by `record_id`), and `prisma_logs` (1 screening log documenting identified, screened, included, excluded).

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts`
- Tighten `computePhase4CardsTargetIds()` line 275 from `if (row.local_path === null)` to:
  ```ts
  const phase4Ids = computePhase4SourceIds(rootDir)
  // ...
  if (row.local_path === null && phase4Ids.has(sid)) {
    targets.add(sid)
    continue
  }
  ```
  (preserving Phase 4's exact `652` sources / `>=640` target count and guaranteeing `phase4-cards --offline --dry-run` stays `0`-diff after `P5.01` merges `src-rob-*` rows).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register & export `roboticsDeploymentsAdapter` as Adapter **#43** (`42` zero-auth + `1` optional `.env`).
- Add polite rate limits: `'ifr-world-robotics': { minIntervalMs: 500, maxConcurrent: 2 }`, `'humanoid-shipment-trackers': { minIntervalMs: 500, maxConcurrent: 2 }`.

#### [NEW] `packages/pipeline/test/robotics-deployments.test.ts`
- Deterministic fixture unit tests verifying:
  1. `parseAmazon10kEmployeeCount` extracts `1,576,000` from `&#160;` HTML fixture and throws when absent.
  2. `parseIfrHeadlineMetrics` and `parseCounterpointHumanoidMetrics` parse live-shaped HTML fixtures and fail loudly if headline anchor text drifts.
  3. China NBS census revision rows carry `methodology_break_flag: true` (`CN 2023 = 470` vs `CN 2024 = 166` / `CN 2025 = 193`).
  4. Multi-tracker humanoid isolation (IFR `7,000` vs Omdia `13,318` vs Counterpoint `16,000` distinct `tracker_methodology` & `record_id`).
  5. `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against cached mock responses.

#### [MODIFY] `packages/pipeline/test/phase4-cards.test.ts`
- Add regression test confirming a synthetic `src-rob-test-p5` row with `local_path: null` not referenced by any Phase 4 table is NOT swept into `computePhase4CardsTargetIds()`.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4ah`** right after Pass `4ag` validating `parsed.robotics_deployments` and `parsed.robot_platforms`:
  1. Strict `period` grammar: `/^\d{4}(?:-(?:H[12]|Q[1-4]|9M))?$/`.
  2. Unique composite tuple `(country_iso2, sector, robot_category, period, tracker_methodology ?? '', linked_org_id ?? '')`.
  3. At least one non-null quantitative metric (`annual_installations_units`, `operational_stock_units`, `robot_density_per_10k_workers`, `market_share_pct`, or `linked_headcount_units`).
  4. Stock/flow sanity: when both `operational_stock_units` and `annual_installations_units` are non-null, enforce `operational_stock_units >= annual_installations_units`.
  5. Headcount density arithmetic check: when `linked_headcount_units !== null && operational_stock_units !== null && robot_density_per_10k_workers !== null`, require `Math.abs(robot_density_per_10k_workers - (operational_stock_units / linked_headcount_units) * 10_000) <= Math.max(0.5, expected * 0.02)`.
  6. `robot_platforms` citation integrity: every `source_id` in `robot_platforms[].source_ids` must exist in `sources` (and when `parsed.robotics_deployments.length > 0`, require `source_ids.length >= 1` on every platform).

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#49 v_robotics_deployments_panel`** (`49` SQL views / `50` JSON exports including `summary.json`): joins `robotics_deployments` with `orgs` (optional `linked_org_id`) and `sources` (`title`, `published_at`, `canonical_url`, `content_sha256`), ordering strictly by `(period, robot_category, tracker_methodology, country_iso2, sector, linked_org_id)` and computing `robots_per_10k_headcount_check` where `linked_headcount_units IS NOT NULL` — **zero pooled cross-tracker humanoid grand total**.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(49)` → **`50`** (line 140).
- Add negative unit tests for **Pass `4ah`**: (a) bad `period` (`"2025-Q5"`), (b) duplicate composite tuple, (c) all-null metrics row, (d) `operational_stock_units < annual_installations_units`, (e) drifted `robot_density_per_10k_workers` vs. `linked_headcount_units`, (f) unknown/missing `source_ids` on `robot_platforms`.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml`
- Append `4` missing `robotics_oem` orgs (preserving all YAML comments):
  - `ubtech-robotics` (`UBTECH Robotics Corp Ltd`, `CN`, founded `2012`, `https://www.ubtrobot.com`)
  - `galbot` (`Galbot (Beijing Galaxy General Robotics)`, `CN`, founded `2023`, `https://www.galbot.com`)
  - `leju-robotics` (`Leju Robotics`, `CN`, founded `2016`, `https://www.lejurobot.com`)
  - `booster-robotics` (`Booster Robotics`, `CN`, founded `2023`, `https://www.boosterobotics.com`)

#### [MODIFY] `data/registries/providers.yaml`
- Update `ifr-world-robotics` (`canonical_targets: ["robotics_deployments", "macro_labor_series", "sources"]`, document `2026-09-24`/`2026-11-12` China NBS census break caveat).
- Update `humanoid-shipment-trackers` (`canonical_targets: ["robot_platforms", "robotics_deployments", "claim_audits", "sources"]`, document `IFR >140 cm` vs. `Omdia` vs. `Counterpoint` taxonomy differences).

#### [MODIFY] `data/robotics/platforms.yaml`
- Append `ubtech-walker-s` (`UBTECH Walker S / Walker S2`, `humanoid_bipedal`, `commercial_pilot`, `ubtech-robotics`, citing `P5.01` Counterpoint/Omdia sources) as the 10th platform.
- Anchor all `10` platforms with verified `source_ids` (reusing existing `src-tesla-optimus-20k-week-2026` where appropriate alongside new `src-rob-*` IDs) and `verified_shipments_period` (`2025` / `2026-9M`). Keep `claim_audits` (`39`), `supply_chokepoints` (`19`), and `blockers` (`13`) untouched until `P5.03`.

#### [MODIFY] `data/robotics/deployments.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync robotics-deployments && bun run merge <run-id> --apply`.

#### [NEW] `content/robotics/ifr-industrial-and-humanoid-deployments-2026.md`
- SQLite-anchored Ring 2B empirical dossier with:
  1. **Executive Summary & Global Industrial Scale (`2015–2025` + `2026–2029` Outlook)**: `603,307` 2025 installations, `5.079M` operational stock, China `354k` / `59%`, US overtaking Japan (`~38.5k` vs `36,219`), global density `152`.
  2. **Country Robot Density & China NBS 5th Economic Census Break**: Exact comparison table contrasting `CN 2023 = 470` (pre-revision) vs `CN 2024 = 166` → `CN 2025 = 193` (`#19`, `+147%` 2020–2025) alongside `KR 1,066`, `SG 873`, `DE 469`, `JP 452`, `US 323`, `EU-27 240`, `NA 214`, `CA 242`, `MX 64`.
  3. **Amazon Robotics AMR Fleet vs. Audited SEC 10-K Headcount (`2022–2025`)**: `520k -> 750k -> 1,000k` AMRs vs `1.541M -> 1.525M -> 1.556M -> 1.576M` global employees (robots per 10k employees rising ~`3,374 -> 6,345` while total headcount stayed flat-to-slightly-higher — staging `P5.06`).
  4. **Independent Humanoid Shipment Trackers — Taxonomy Isolation**: Side-by-side non-pooled comparison table (`IFR ~7,000` commercial `>140 cm` vs `Omdia 13,318` vs `Counterpoint ~16,000` 2025 → `>22,000` H1 2026 → `>38,000` 9M 2026) and vendor shares (`AgiBot`, `Unitree`, `UBTECH`, `Booster`, `Galbot`, `Leju`, vs Western pilot scale `Tesla`, `Figure`, `Agility`, `1X`, `Boston Dynamics`).
  5. **Steelmanned Counter-Evidence & Limits**: `2.57×` tracker taxonomy spread, `>60%` non-industrial humanoid share (`~13%` mfg, `~5%` logistics), `<0.75%` humanoid share vs. `5.079M` installed industrial stock, China NBS denominator break, and Amazon corporate-wide headcount denominator (includes AWS/corporate staff, not pure fulfillment workers).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#68** (`find-ifr-industrial-scale-vs-humanoid-taxonomy-and-china-density-revision-2026`, `finding_kind: 'empirical_law'`, `step_id: 'P5.01'`, `rings: ['2B', '3']`, `paper_ids: ['paper_6', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, anchored to live `src-rob-*` IDs).
- Update `ATTRIBUTION.md` with IFR World Robotics (`Report-Attribution`), Counterpoint Research, Omdia, About Amazon, and Amazon SEC 10-K citations.
- Update `AGENTS.md` §6 with verified `P5.01` upstream quirks (China NBS census break, Amazon XBRL missing `EntityNumberOfEmployees`, Counterpoint URL slugs, `phase4-cards.ts` boundary guard, PDF extraction note).
- Mark **`P5.01`** as `[x]` in `ROADMAP.md` with `2026-12-27` date and verified SQLite summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT tracker_methodology, robot_category, COUNT(*) AS rows, MIN(period) AS min_p, MAX(period) AS max_p, SUM(CASE WHEN methodology_break_flag = 1 THEN 1 ELSE 0 END) AS breaks FROM robotics_deployments GROUP BY 1, 2 ORDER BY 1, 2;"`
   - `bun run query "SELECT period, country_iso2, tracker_methodology, annual_installations_units, operational_stock_units, robot_density_per_10k_workers, market_share_pct, methodology_break_flag FROM v_robotics_deployments_panel WHERE robot_category = 'industrial_all' AND country_iso2 IN ('GLOBAL','CN','US','JP','KR','DE') ORDER BY period DESC, country_iso2 LIMIT 30;"`
   - `bun run query "SELECT period, tracker_methodology, linked_org_id, annual_installations_units, market_share_pct FROM v_robotics_deployments_panel WHERE robot_category = 'humanoid_fullsize' ORDER BY period, tracker_methodology, market_share_pct DESC;"`
   - `bun run query "SELECT period, operational_stock_units, linked_headcount_units, robot_density_per_10k_workers, robots_per_10k_headcount_check FROM v_robotics_deployments_panel WHERE linked_org_id = 'amazon' ORDER BY period;"`
   - `bun run query "SELECT id, org_id, verified_shipments_period, verified_annual_shipments_units, source_ids FROM robot_platforms ORDER BY verified_annual_shipments_units DESC;"`
   - `bun run query "SELECT COUNT(*) AS bad_empty FROM robotics_deployments WHERE annual_installations_units IS NULL AND operational_stock_units IS NULL AND robot_density_per_10k_workers IS NULL AND market_share_pct IS NULL AND linked_headcount_units IS NULL;"` *(must equal `0`)*
   - `bun run search "humanoid"` / `bun run search "Optimus"` / `bun run search "DeepFleet"` (verify FTS5 indexing on `robotics_deployments`).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Triangulate IFR `WR 2026` global totals (`603,307` / `5,079,078`) against IFR presentation PDF (`Market_Presentation_WR_Press_Conference_2026.pdf`) and national press releases (`USA`, `CHINA`, `EU-27`); triangulate humanoid counts across `IFR`, `Omdia`, and `Counterpoint` (plus `IDC ~18k` context in dossier prose).
   - Verify Amazon `10-K` headcounts directly against SEC EDGAR HTML; explicitly note that global employee count includes AWS and corporate employees (diluting pure fulfillment labor-per-package intensity until `P5.06`).
   - Steelman counter-evidence against humanoid hyper-scaling narratives (`2.57×` taxonomy spread, `>60%` non-industrial share, `<0.75%` of industrial stock, China NBS denominator break).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/robotics-deployments.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync robotics-deployments --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
   - `bun run sync phase4-cards --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.01): ingest IFR industrial robotics, Amazon AMR, and humanoid trackers" --branch auto/phases-4-8 --mode implement --unit phase_5_step_01 --step P5.01 --json`
4. **First Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.01 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail send helper (creates the canonical Phase 5 thread).
