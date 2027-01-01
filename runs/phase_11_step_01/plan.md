# Implementation Plan — `P11.01` (Ingest Audited `SEC EDGAR` Public SaaS Financial Panel, `2019–2026+`, `40` Bellwethers)

## Goal Description
Build a zero-auth, reproducible `SEC EDGAR` XBRL financial panel adapter (`packages/pipeline/src/adapters/saas-edgar-panel.ts`) and populate `data/software/saas-market-panel.jsonl` with audited `2019–2026` annual `10-K`/`20-F` rows (`~283` rows) plus live standalone `2026` `10-Q` quarterly bridge rows across `40` representative public software/SaaS vendors (covering all `15/15` roadmap-named bellwethers plus `4` desktop-to-cloud/EDA controls and `4` exited/acquired anti-survivorship controls). Extract revenue, YoY growth, gross margin, S&M % revenue, R&D % revenue, operating margin, FCF margin, SBC % revenue, and audited GAAP Rule-of-40 (`yoy_growth_pct + fcf_margin_pct`), strictly as academic economic research — never financial or investment advice. Complete the `P11.01` gate with SQLite View `#81` (`v_saas_market_panel`), Validator Pass `4cd` (`6` mechanical guards + negative tests), a SQLite-anchored empirical dossier (`content/software/sec-edgar-public-saas-panel.md`), and Paper XII Finding `#111`.

## Locked Decisions From `grill.md`
- **`P11.01-Q1` (Stratified `40`-issuer universe & anti-survivorship controls)**: Construct a balanced `40`-issuer stratified public software/SaaS panel across `5` non-overlapping strata — Core Enterprise Systems-of-Record & Platform (`9`: `salesforce`, `servicenow`, `workday`, `intuit`, `sap`, `hubspot`, `atlassian`, `veeva`, `palantir`), Cloud Infra/Consumption/Observability/Security (`10`: `snowflake`, `datadog`, `cloudflare`, `mongodb`, `twilio`, `elastic-nv`, `okta`, `crowdstrike`, `zscaler`, `confluent`), Per-Seat Workflow/Collaboration/Commerce/DevOps/EdTech (`13`: `shopify`, `zoom-video`, `docusign`, `asana`, `gitlab`, `duolingo`, `chegg`, `dropbox`, `box-inc`, `freshworks`, `zoominfo`, `c3-ai`, `figma`), Desktop-to-Cloud/CAD/Game/EDA Controls (`4`, `segment: 'desktop_creative_os_devtools'`: `adobe`, `autodesk`, `unity-technologies`, `synopsys`), and Anti-Survivorship Exited/Acquired/Take-Private Controls (`4`: `hashicorp`, `splunk`, `new-relic`, `zendesk`). Reuse `34` existing `orgs.yaml` CIKs, append `6` collision-free `software_vendor` orgs (`569 -> 575`), and exclude hyperscalers to prevent duplicating `P4.12` `companyfacts` URLs.
- **`P11.01-Q2` (Additive `SaasMarketPanelSchema` extension & `P11.02` contract)**: Extend `SaasMarketPanelSchema` strictly additively with `7` `.nullable().default(null)` fields (`period_kind`, `filing_type`, `period_end_date`, `operating_margin_pct`, `fcf_margin_pct`, `rd_pct_revenue`, `sbc_pct_revenue`), keeping `DATASET_MANIFEST.length === 67`, `.strict()`, and `TABLE_WRITE_POLICY.saas_market_panel = 'append_only'`. Compute `rule_of_40_pct = round2(yoy_growth_pct + fcf_margin_pct)` strictly when both inputs are non-null, and keep `net_dollar_retention_pct`, `cac_payback_months`, and `ev_ntm_revenue_multiple` honestly `null` on all `saas-sec-*` rows so `P11.02` appends non-colliding `saas-bench-*` rows cleanly.
- **`P11.01-Q3` (Annual + `2026` `10-Q` bridge, XBRL quirks & fiscal-window `era_class`)**: Emit both all `283` audited annual `10-K`/`20-F` rows (`2019–2026`, `period_kind: 'annual'`, using `2018` prior-year revenue for `2019` YoY growth) and standalone `2026` `10-Q` quarterly bridge rows (`period_kind: 'quarterly'`) across all `35` active US-GAAP `10-Q` filers using `decumulateYtdFlow`. Handle live-verified multi-tag `us-gaap`/`ifrs-full` switches, compute SAP ratios in native `EUR` before translating via `FRED EXUSEU` (`2018–2026`) with SAP's IFRS CapEx tag, match YoY prior periods within `±14` days (`350..380d`), preserve honest `null`s (`gross_margin_pct` on `workday`/`intuit` `16` annual rows; PP&E CapEx/`fcf_margin_pct`/`rule_of_40_pct` on `15` annual rows), and assign fiscal-window `era_class` relative to `2023-01-01`.
- **`P11.01-Q4` (Zero-auth Adapter `#82` & `41` `src-p1101-*` sources)**: Register `saas-edgar-panel` (`ADAPTER_REGISTRY`: `81 -> 82`) and `saas-edgar-panel-sources` (`providers.yaml`: `82 -> 83`), reusing `buildSecHeaders` and `sec-edgar-xbrl` (`120ms/2`) / `fred-bls` (`350ms/2`) buckets with `p1101-` cache slugs. Emit strictly `41` zero-collision `Public-Domain` `metadata_only` SHA-256-verified `src-p1101-*` sources (`40` `companyfacts` + `1` `FRED EXUSEU`; `local_path: null` deferred to Phase 11 Wave 2 `phase11-cards.ts`), keeping `dup_urls === 4` exact (`3,583 -> 3,624`) plus `1` `paper_11` `PrismaScreeningLog` (`193 -> 194`), with `0`-diff offline replay.
- **`P11.01-Q5` (View `#81`, Pass `4cd`, dossier & Paper XII Finding `#111`)**: Add SQLite View `#81 v_saas_market_panel` (`80 -> 81` SQL / `81 -> 82` JSON; update `packages/cli/test/pipeline.test.ts:147` to `82`), append Validator Pass `4cd` (`6` mechanical guards + negative tests), author `content/software/sec-edgar-public-saas-panel.md` (`>= 4,500`B), append Paper XII Finding `#111` (`E1_DISCLOSED_EXACT`, strictly `src-p1101-*` isolated), keep `data/synthesis/mechanisms.yaml` at `partially_observed` (forward-safe with Pass `4cc`), and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P11.01 [x]`).

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Anti-Survivorship (Rings 2C–2D)**: Strictly academic economic research — never investment advice, price targets, buy/sell/hold language, or portfolio guidance. Includes `4` exited/acquired/taken-private controls (`hashicorp`, `splunk`, `new-relic`, `zendesk`).
  - **Append-Only Temporal Immutability**: `TABLE_WRITE_POLICY.saas_market_panel` stays `'append_only'`; `P11.02` appends `saas-bench-*` rows without mutating `P11.01` `saas-sec-*` rows.
  - **Permissive-License / Public-Domain Provenance**: All `41` `src-p1101-*` rows use `license_spdx: 'Public-Domain'` and `storage_mode: 'metadata_only'` with real HTTP-200 64-hex SHA-256 hashes (no synthetic hashes, no WAF/CAPTCHA bypass, no local `file://` URIs).
  - **Zero `E1` Fabrication**: Missing XBRL concepts remain `null` (never imputed from residual expense differences).
- **Verified Upstream Quirks (`2026-12-30` Live Probes & `AGENTS.md` §6)**:
  - **SEC Akamai `User-Agent`**: Rejects parenthesized `(+https://...)` URLs with HTTP `403`. Always reuse `buildSecHeaders(ctx.env)` (`App/Version (email)`) and stay `<= 10 req/s` (`sec-edgar-xbrl`: `120ms/2`).
  - **Shopify (`0001594805`)**: Switched `RevenueFromContractWithCustomerExcludingAssessedTax` (`2018–2023`) to `Revenues` (`2022–2025`, `2026` `10-Q`).
  - **Chegg (`0001364954`)**: Switched `RevenueFromContractWithCustomerIncludingAssessedTax` (`2018–2022`) to `ExcludingAssessedTax` (`2020–2025`, `2026` `10-Q`).
  - **CrowdStrike (`0001535527`)**: Reports revenue strictly under `RevenueFromContractWithCustomerIncludingAssessedTax` (`2018–2026`).
  - **Adobe (`0000796343`)**: Reports revenue strictly under `Revenues` (`2018–2025`, `2026` `10-Q`).
  - **Atlassian (`0001650372`)**: Switched `ifrs-full` (`2018–2022`: `RevenueFromContractsWithCustomers`, `CostOfSales`, `SalesAndMarketingExpense`, `ProfitLossFromOperatingActivities`, `CashFlowsFromUsedInOperatingActivities`) to `us-gaap` (`2021–2026`, `CostOfRevenue` `2021–2024` -> `CostOfGoodsAndServicesSold` `2023–2026`).
  - **SAP (`0001000184`)**: Reports `ifrs-full` in `EUR` (`2018–2025`, `20-F`, no `10-Q`); ratios computed in native `EUR` before USD conversion via `FRED EXUSEU` (`2018–2026`, `107` monthly H.10 rates); CapEx uses `ifrs-full:PurchaseOfPropertyPlantAndEquipmentIntangibleAssetsOtherThanGoodwillInvestmentPropertyAndOtherNoncurrentAssets` (raw standard tag returned `0/7`).
  - **Workday (`0001327811`) & Intuit (`0000896878`)**: Omit `us-gaap:GrossProfit` and consolidated COGS (`16` honest `null` annual `gross_margin_pct` rows).
  - **PP&E CapEx Gaps (`15` honest `null` annual rows)**: `veeva` (`6`), `twilio` (`4`), `workday` (`3`), `box-inc` (`2`) lack standalone `PaymentsToAcquirePropertyPlantAndEquipment`/`PaymentsToAcquireProductiveAssets` in `companyfacts`, leaving `fcf_margin_pct` and `rule_of_40_pct` honestly `null`.
  - **52/53-Week Calendars (`Adobe`, `Synopsys`) & Leap Years**: End dates shift `1–6` days YoY; match prior-year ends via `durationDays(prevEnd, end) >= 350 && <= 380`.
  - **Non-Dec FY2023 Fiscal Window**: Issuers with Jan/Feb/Apr/Jun/Jul FYEs have `FY2023` covering mostly pre-ChatGPT calendar `2022`; fiscal-window `era_class` vs. `2023-01-01` classifies those cleanly as `spanning` or `pre_ai`.
- **YAML & Canonical Preservation**:
  - Preserve all YAML comments in `data/registries/orgs.yaml` and `data/registries/providers.yaml`.
  - Keep `DATASET_MANIFEST.length === 67` and `sources` `dup_urls === 4` exact.
  - Keep `data/synthesis/mechanisms.yaml` at `partially_observed` so `validator.ts` Pass `4cc` and `phase10-inventory.ts` remain green.
  - Run `epoch-models` & `models-dev` `--offline --dry-run` immediately after appending the `6` new `software_vendor` orgs to confirm zero `alias-resolver.ts` drift.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/software.ts`
- Add enums:
  - `SaasPanelPeriodKindSchema = z.enum(['annual', 'quarterly', 'benchmark_cohort'])`
  - `SaasPanelFilingTypeSchema = z.enum(['10-K', '10-Q', '20-F', '40-F', 'earnings_or_benchmark'])`
- Add `7` strictly additive `.nullable().default(null)` fields to `SaasMarketPanelSchema` (preserving `.strict()`):
  - `period_kind: SaasPanelPeriodKindSchema.nullable().default(null)`
  - `filing_type: SaasPanelFilingTypeSchema.nullable().default(null)`
  - `period_end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null)`
  - `operating_margin_pct: z.number().finite().min(-500).max(100).nullable().default(null)`
  - `fcf_margin_pct: z.number().finite().min(-500).max(100).nullable().default(null)`
  - `rd_pct_revenue: z.number().finite().min(0).max(500).nullable().default(null)`
  - `sbc_pct_revenue: z.number().finite().min(0).max(500).nullable().default(null)`
- Export `SaasPanelPeriodKind` and `SaasPanelFilingType` types.

#### [NEW] `packages/pipeline/src/adapters/saas-edgar-panel.ts`
- Export `SAAS_EDGAR_COMPANIES` (`40` issuers across `5` strata with `orgId`, `name`, `ticker`, `cik`, `segment`, `pricingModelType`, `primaryCurrency`, `quarterlyEnabled`, `isExitedControl`, `exitSummary`, `aiPricingShiftNotes`).
  - Stratum 1 (`9`): `salesforce` (`CRM`), `servicenow` (`NOW`), `workday` (`WDAY`), `intuit` (`INTU`), `sap` (`SAP`, `EUR`, `quarterlyEnabled: false`), `hubspot` (`HUBS`), `atlassian` (`TEAM`), `veeva` (`VEEV`), `palantir` (`PLTR`).
  - Stratum 2 (`10`): `snowflake` (`SNOW`), `datadog` (`DDOG`), `cloudflare` (`NET`), `mongodb` (`MDB`), `twilio` (`TWLO`), `elastic-nv` (`ESTC`), `okta` (`OKTA`), `crowdstrike` (`CRWD`), `zscaler` (`ZS`), `confluent` (`CFLT`).
  - Stratum 3 (`13`): `shopify` (`SHOP`), `zoom-video` (`ZM`), `docusign` (`DOCU`), `asana` (`ASAN`), `gitlab` (`GTLB`), `duolingo` (`DUOL`), `chegg` (`CHGG`), `dropbox` (`DBX`), `box-inc` (`BOX`), `freshworks` (`FRSH`), `zoominfo` (`ZI`), `c3-ai` (`AI`), `figma` (`FIG`).
  - Stratum 4 (`4`, `segment: 'desktop_creative_os_devtools'`): `adobe` (`ADBE`), `autodesk` (`ADSK`), `unity-technologies` (`U`), `synopsys` (`SNPS`).
  - Stratum 5 (`4`, `isExitedControl: true`, `quarterlyEnabled: false`): `hashicorp` (`HCP`), `splunk` (`SPLK`), `new-relic` (`NEWR`), `zendesk` (`ZEN`).
- Reuse `buildSecHeaders`, `durationDays`, `classifyDuration`, `decumulateYtdFlow`, `parseFredExuseuAnnualRates`, `SEC_EDGAR_DATA_BASE`, and `type CompanyFactsPayload` / `type XbrlFact` from `./sec-edgar.ts`.
- Export pure helpers:
  - `FRED_EXUSEU_2018_2026_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=EXUSEU&cosd=2018-01-01&coed=2026-12-31'`
  - `classifySaasEra(periodStart: string, periodEnd: string): SoftwareEraClass` (`periodEnd < '2023-01-01'` -> `'pre_ai'`; `periodStart >= '2023-01-01'` -> `'ai_era'`; else `'spanning'`)
  - `deriveCalendarQuarter(periodEnd: string): string` (maps end month `01–03 -> Q1`, `04–06 -> Q2`, `07–09 -> Q3`, `10–12 -> Q4` anchored to end date year; verify zero collision across `2026` quarters for every issuer)
  - `matchPriorYearEnd(targetEnd: string, candidates: readonly string[]): string | null` (selects candidate with `durationDays(c, targetEnd)` in `[350, 380]`, closest to `365`)
  - `extractAnnualConcept(payload, endDate, unit, gaapTags, ifrsTags)` (checks `us-gaap` then `ifrs-full`, forms `10-K`/`20-F`/`40-F`/`10-K/A`, duration `340..385d`, latest `filed` wins)
  - `extractQuarterlyConcept(payload, endDate, unit, gaapTags)` (reuses `decumulateYtdFlow` on `10-Q`/`10-Q/A` facts with `end <= '2026-12-31'` and `periodStart >= '2025-10-01'` for `2026` bridge, plus `2025` prior-year same-quarter lookup for YoY growth)
  - `buildSaasSnapshotId(orgId, period)` -> `sanitizeSlug(\`saas-sec-${orgId}-${period.toLowerCase()}\`, 96)`
  - `buildSaasCompanySnapshotsFromFacts(company, payload, eurPerUsdByYear, sourceId)` returning `{ snapshots, excludedCount, identifiedCount }`.
- Cache layout (strictly under gitignored `.cache/raw/`):
  - `providerId: 'fred-bls'`, `slug: 'p1101-fred-exuseu-2018-2026'`, `extension: 'csv'`
  - `providerId: 'sec-edgar-xbrl'`, `slug: 'p1101-${company.orgId}-companyfacts'`, `extension: 'json'`
- Output tables:
  - `sources`: `41` `Public-Domain` `metadata_only` `src-p1101-*` rows (`local_path: null`, real HTTP-200 SHA-256)
  - `saas_market_panel`: `~283` annual (`2019–2026`) + `~100–105` `2026` standalone quarterly rows (`evidence_tier: 'E1_DISCLOSED_EXACT'`, `net_dollar_retention_pct: null`, `cac_payback_months: null`, `ev_ntm_revenue_multiple: null`)
  - `prisma_logs`: emitted automatically by `runAdapter` (`paperId: 'paper_11'`, `193 -> 194`) with identified/screened/excluded (pre-2019 / non-standard duration / duplicate restatement) counts.
- Export `createSaasEdgarPanelAdapter` and `saasEdgarPanelAdapter` (`id: 'saas-edgar-panel'`, `providerId: 'saas-edgar-panel-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: ['SEC_EDGAR_USER_AGENT']`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Import and append `saasEdgarPanelAdapter` to `ADAPTER_REGISTRY` (`81 -> 82`; update header comment `P2.02 - P11.01`).
- Add rate-limiter entries in `DEFAULT_PROVIDER_LIMITS`:
  - `'saas-edgar-panel-sources': { minIntervalMs: 120, maxConcurrent: 2 }`
  - `'saas-edgar-panel': { minIntervalMs: 120, maxConcurrent: 2 }`

#### [NEW] `packages/pipeline/test/saas-edgar-panel.test.ts`
- Test multi-tag revenue switches (Shopify `Excluding -> Revenues`, Chegg `Including -> Excluding`, CrowdStrike `Including`, Adobe `Revenues`).
- Test Atlassian `ifrs-full (2019–2020) -> us-gaap (2021–2026)` seamless stitch.
- Test SAP native `EUR` margins prior to `FRED EXUSEU` USD translation + IFRS CapEx tag (`PurchaseOfPropertyPlantAndEquipmentIntangibleAssetsOtherThanGoodwillInvestmentPropertyAndOtherNoncurrentAssets`).
- Test honest `null` Gross Margin on Workday/Intuit and honest `null` FCF/Rule-of-40 on missing PP&E CapEx.
- Test `±14`-day 52/53-week YoY matcher, fiscal-window `classifySaasEra` (`pre_ai`/`spanning`/`ai_era`), `10-Q` YTD cash-flow de-cumulation, `rule_of_40_pct` exact rounding, zero `NDR/CAC/EV-NTM` leakage on `saas-sec-*`.
- Test live `0`-diff offline replay (`runAdapter(saasEdgarPanelAdapter, { rootDir, mode: 'offline', dryRun: true })` verifying `added === 0`, `updated === 0`, `conflicts === 0`, `schemaErrors === 0`).

### Component 2 — Validation, SQLite View `#81` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View `#81` (`v_saas_market_panel`, `80 -> 81` SQL views / `81 -> 82` JSON exports) joining `saas_market_panel s`, `orgs o ON o.id = s.org_id`, and `sources ps ON ps.source_id = s.source_id`.
- Expose all panel fields plus `org_name`, `org_country_iso2`, `org_sec_cik`, `source_url`, `source_sha256`, `is_annual_flag`, `is_quarterly_flag`, `is_benchmark_flag`, `is_exited_control_flag` (`s.org_id IN ('hashicorp','splunk','new-relic','zendesk')`), `is_ai_era_flag`, `is_rule_of_40_pass` (`CASE WHEN s.rule_of_40_pct IS NULL THEN NULL WHEN s.rule_of_40_pct >= 40 THEN 1 ELSE 0 END`), and `gaap_op_to_fcf_sbc_wedge_pp` (`CASE WHEN s.fcf_margin_pct IS NOT NULL AND s.operating_margin_pct IS NOT NULL THEN ROUND(s.fcf_margin_pct - s.operating_margin_pct, 2) ELSE NULL END`). Strictly zero cross-issuer pooled scalar score.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4cd`** after Pass `4cc` with `6` mechanical guards:
  1. **Panel breadth & bellwether lock**: `>= 35` distinct `saas-sec-*` issuers (`40` target), all `15/15` roadmap-named tickers (`CRM`, `ADBE`, `WDAY`, `NOW`, `TEAM`, `HUBS`, `SNOW`, `DDOG`, `SHOP`, `ZM`, `DOCU`, `ASAN`, `GTLB`, `DUOL`, `CHGG`), `>= 275` annual `2019–2026` rows, `>= 90` `2026` quarterly `10-Q` rows, `>= 4` exited controls (`hashicorp`, `splunk`, `new-relic`, `zendesk`), `>= 2` segments (`b2b_web_saas`, `desktop_creative_os_devtools`), `3/3` eras (`pre_ai`, `spanning`, `ai_era`), and `100%` `org_id` FK with non-null `sec_cik`.
  2. **Accounting, tuple uniqueness & `P11.02` separation**: Unique `(org_id, period, period_kind)` tuple across `saas_market_panel`; `rule_of_40_pct` exact within `±0.05 pp` of `yoy_growth_pct + fcf_margin_pct` whenever both non-null (and `null` if either is `null`); `operating_margin_pct <= gross_margin_pct + 0.05` when both non-null; `saas-sec-*` rows MUST keep `net_dollar_retention_pct`, `cac_payback_months`, and `ev_ntm_revenue_multiple` strictly `null`.
  3. **`src-p1101-*` provenance & linkage**: `>= 41` `src-p1101-*` `Public-Domain` `metadata_only` sources with valid 64-hex SHA-256, `0` bare-root (`pathname === '/'`) URLs, `0` duplicate canonical URLs against all other `sources`, `100%` referenced by `saas_market_panel` (`0` unreferenced), and `saas-sec-*` rows strictly cite `src-p1101-*`.
  4. **Non-investment-advice & FAIR portability**: Reject investment-advice phrases (`buy rating`, `strong buy`, `price target`, `sell recommendation`, `outperform rating`, `underperform rating`, `invest in`), local `file://` URIs, bash-expanded `$` artifacts, and control chars across `saas_market_panel.ai_pricing_shift_notes`, `content/software/sec-edgar-public-saas-panel.md`, and Finding `#111`.
  5. **Dossier completeness**: `content/software/sec-edgar-public-saas-panel.md` exists, `>= 4,500` bytes, references `v_saas_market_panel`, non-investment-advice disclaimer, and counter-evidence / macro-confounder section.
  6. **Paper XII Finding `#111` isolation & hygiene**: `synthesis_findings` entry with `step_id === 'P11.01'`, `evidence_tier === 'E1_DISCLOSED_EXACT'`, `paper_ids` containing `'paper_11'` and `'paper_12'`, `source_ids` strictly `src-p1101-*` non-empty, plus non-empty `baseline_or_prior_refuted`, `counter_evidence_and_limits`, and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update line `147`: `expect(dbResult.viewsWritten.length).toBe(82)`.
- Assert `v_saas_market_panel.json` exists, has `>= 370` rows, `40` distinct issuers, `0` non-null NDR/CAC/EV-NTM on `saas-sec-*` rows, and `0` null `org_sec_cik`.
- Add negative tests for Pass `4cd`: corrupted `rule_of_40_pct`, leaked `net_dollar_retention_pct` on `saas-sec-*`, duplicate `(org_id, period, period_kind)` tuple, unreferenced/bare-root `src-p1101-*`, investment-advice phrase, and local `file://` URI.

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`569 -> 575`, preserve all YAML comments)
- Append `6` collision-free `software_vendor` orgs with live-verified `10`-digit `sec_cik`:
  - `crowdstrike` (`CrowdStrike Holdings, Inc.`, `US`, `0001535527`)
  - `veeva` (`Veeva Systems Inc.`, `US`, `0001393052`)
  - `zscaler` (`Zscaler, Inc.`, `US`, `0001713683`)
  - `confluent` (`Confluent, Inc.`, `US`, `0001699838`)
  - `freshworks` (`Freshworks Inc.`, `US`, `0001544522`)
  - `zoominfo` (`ZoomInfo Technologies Inc.`, `US`, `0001794515`)

#### [MODIFY] `data/registries/providers.yaml` (`82 -> 83`, preserve all YAML comments)
- Append `saas-edgar-panel-sources` (`tier: A3`, `ring: "2D"`, `auth_mode: none`, `license_spdx: "Public-Domain"`, `canonical_targets: ["saas_market_panel", "sources"]`, `refresh_cadence: quarterly`, caveats summarizing all live-verified XBRL tag switches, honest `null`s, `FRED EXUSEU` translation, and academic non-investment-advice scope).

#### [MODIFY] `data/software/saas-market-panel.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate strictly via `bun run sync saas-edgar-panel && bun run merge <run-id> --apply` (expected: `~383–390` `saas_market_panel` rows, `41` new `src-p1101-*` sources -> `3,624` total with `dup_urls === 4` exact, `1` new `paper_11` PRISMA log -> `194` total).

#### [NEW] `content/software/sec-edgar-public-saas-panel.md`
- SQLite-anchored empirical dossier (`>= 4,500`B, strictly academic research / non-investment-advice banner) documenting:
  - Panel composition (`40` issuers across `5` strata, `283` annual `10-K`/`20-F` + `2026` standalone `10-Q` bridge, `4` exited anti-survivorship controls, `4` desktop-to-cloud/EDA controls).
  - Pre-AI (`2019–2022`) vs. AI-era (`2023–2026`) stratified distributions (medians/IQRs by `segment` and `pricing_model_type` — zero cross-issuer grand mean): YoY revenue growth deceleration, gross margin stability vs. inference COGS, S&M % revenue compression, R&D % revenue intensity, GAAP operating margin vs. FCF margin SBC wedge, and Rule-of-40 pass rates.
  - Divergent case trajectories (`Palantir`/`Duolingo`/`Cloudflare` vs. `Chegg`/`ZoomInfo`/`C3.ai`/`Asana`/`Unity`, plus regulated moats `SAP`/`Veeva`/`ServiceNow`/`CrowdStrike`/`Zscaler` and exited controls `HashiCorp`/`Splunk`/`New Relic`/`Zendesk`).
  - Honest missingness & XBRL quirk table (`Workday`/`Intuit` GM, `15` PP&E CapEx `null`s, `SAP` `EUR`, `Atlassian` IFRS->GAAP, `Shopify`/`Chegg`/`CrowdStrike` tag switches).
  - Steelmanned counter-evidence section: `2022–2023` interest-rate / ZIRP normalization macro confounder vs. AI substitution, scale maturation / law of large numbers, GAAP-vs-Non-GAAP SBC illusion inflating FCF margins, and regulated-incumbent moat resilience.

#### [MODIFY] `data/synthesis/findings.jsonl`
- Append **Paper XII Finding `#111`** (`finding_id: 'find-public-saas-growth-deceleration-sbc-leverage-wedge-and-ai-divergence-2026'`, `step_id: 'P11.01'`, `finding_kind: 'empirical_law'`, `rings: ['2D', '2C', '2']`, `paper_ids: ['paper_11', 'paper_10', 'paper_3', 'paper_12']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `confidence_level: 'high'`, strictly `src-p1101-*` source IDs, populated with exact SQLite-computed numbers from Tick 2 Stage 3, baseline refuted, steelmanned counter-evidence, and falsification trigger). Keep `data/synthesis/mechanisms.yaml` at `partially_observed`.

#### [MODIFY] `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Add `saas-edgar-panel-sources` (`SEC EDGAR XBRL` + `FRED EXUSEU` `2018–2026`) attribution entry.
- Document verified SaaS SEC EDGAR XBRL quirks in `AGENTS.md` §6 (Shopify, Chegg, CrowdStrike, Adobe, Atlassian, SAP, Workday/Intuit, CapEx gaps, fiscal-window `era_class`).
- Mark `P11.01` `[x]` in `ROADMAP.md` with date (`2026-12-30`) and live empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT period_kind, era_class, COUNT(*) AS n, COUNT(DISTINCT org_id) AS n_orgs FROM v_saas_market_panel GROUP BY period_kind, era_class ORDER BY period_kind, era_class"`
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN revenue_usd_m IS NULL THEN 1 ELSE 0 END) AS null_rev, SUM(CASE WHEN yoy_growth_pct IS NULL THEN 1 ELSE 0 END) AS null_yoy, SUM(CASE WHEN gross_margin_pct IS NULL THEN 1 ELSE 0 END) AS null_gm, SUM(CASE WHEN sm_pct_revenue IS NULL THEN 1 ELSE 0 END) AS null_sm, SUM(CASE WHEN rd_pct_revenue IS NULL THEN 1 ELSE 0 END) AS null_rd, SUM(CASE WHEN operating_margin_pct IS NULL THEN 1 ELSE 0 END) AS null_op, SUM(CASE WHEN fcf_margin_pct IS NULL THEN 1 ELSE 0 END) AS null_fcf, SUM(CASE WHEN sbc_pct_revenue IS NULL THEN 1 ELSE 0 END) AS null_sbc, SUM(CASE WHEN rule_of_40_pct IS NULL THEN 1 ELSE 0 END) AS null_r40, SUM(CASE WHEN net_dollar_retention_pct IS NOT NULL OR cac_payback_months IS NOT NULL OR ev_ntm_revenue_multiple IS NOT NULL THEN 1 ELSE 0 END) AS leaked_p1102 FROM v_saas_market_panel WHERE period_kind IN ('annual','quarterly')"`
   - `bun run query "SELECT org_id, period, period_kind, COUNT(*) AS c FROM saas_market_panel GROUP BY org_id, period, period_kind HAVING COUNT(*) > 1"`
   - `bun run query "SELECT COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"` (must equal `4` exact)
   - `bun run query "SELECT segment, pricing_model_type, era_class, COUNT(*) AS n, ROUND(AVG(yoy_growth_pct), 2) AS avg_yoy, ROUND(AVG(gross_margin_pct), 2) AS avg_gm, ROUND(AVG(sm_pct_revenue), 2) AS avg_sm, ROUND(AVG(operating_margin_pct), 2) AS avg_op, ROUND(AVG(fcf_margin_pct), 2) AS avg_fcf, ROUND(AVG(sbc_pct_revenue), 2) AS avg_sbc, ROUND(AVG(gaap_op_to_fcf_sbc_wedge_pp), 2) AS avg_sbc_wedge FROM v_saas_market_panel WHERE period_kind = 'annual' GROUP BY segment, pricing_model_type, era_class ORDER BY segment, pricing_model_type, era_class"`
   - `bun run query "SELECT org_id, period, revenue_usd_m, yoy_growth_pct, gross_margin_pct, sm_pct_revenue, operating_margin_pct, fcf_margin_pct, sbc_pct_revenue, rule_of_40_pct FROM v_saas_market_panel WHERE period_kind = 'annual' ORDER BY period DESC, yoy_growth_pct ASC LIMIT 12"` (plus `DESC` top outliers)
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `Adobe FY2025` (`$23,769M`) and `Autodesk FY2026` (`$7,206M`) directly against `P10.06` audited 10-K figures in `content/software/` (`0` drift).
   - Cross-check `2022–2023` tightening timing using existing `macro_labor_series` rate observations (`FRED`) to test the strongest steelmanned counter-hypothesis ("ZIRP-normalization & scale-maturation slowdown rather than AI SaaS Apocalypse").
   - Test empirically whether `gross_margin_pct` compressed under AI inference COGS or held resilient while GAAP operating margins expanded via S&M/headcount compression and SBC normalization.

## Verification Plan (Tick 2 Stage 6)
1. **Unit, Alias-Parity & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/saas-edgar-panel.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync saas-edgar-panel --offline --dry-run` (`0` diffs)
   - `bun run sync epoch-models --offline --dry-run && bun run sync models-dev --offline --dry-run` (`0` diffs verifying `6` new orgs caused zero alias drift)
   - `bun run inventory:phase10` (`0 / 6,488` `unfilled_gap` non-regression)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P11.01): ingest audited SEC EDGAR public SaaS financial panel (40 bellwethers, 2019-2026)" --branch auto/phases-4-8 --mode implement --unit phase_11_step_01 --step P11.01 --json`
