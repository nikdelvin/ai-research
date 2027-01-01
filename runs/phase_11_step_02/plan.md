# Implementation Plan — `P11.02` (Compile SaaS Retention, Valuation Multiples, CAC Payback & Seat-to-Usage Pricing Pivot Benchmarks)

## Goal Description
Build zero-auth Adapter `#83` (`packages/pipeline/src/adapters/saas-benchmarks-pivots.ts`) and append strictly non-colliding `saas-bench-*` (`period_kind: 'benchmark_cohort'`, `filing_type: 'earnings_or_benchmark'`) records into `data/software/saas-market-panel.jsonl` without mutating any of the `384` audited `P11.01` `saas-sec-*` rows. Capture: (1) audited `SEC EDGAR` `10-K` HTML Net Dollar Retention (`2019–2026`, `>= 15` exact-disclosing issuers / `>= 45` issuer-years) plus explicit metric-retirement / qualitative-opacity tracking; (2) `BVP Nasdaq Emerging Cloud Index` (`EMCLOUD`) live + Wayback `capIq` consensus `EV/NTM` multiples and `Rule-of-40` `efficiency` (`2021–2026`, `10` captures); (3) pinned `Yahoo Finance v8` + cached `P11.01` `companyfacts` realized-forward (`2019–2025`) / trailing-LTM (`2026`) valuation bridge across all `35/35` active issuers (incl. ZoomInfo's ticker migration `ZI → GTM` and `WCLD`/`CLOU`/`IGV` ETF controls); (4) dual-definition CAC Payback separating audited public GAAP implied GM-adjusted blended payback (`(S&M_t / (ΔRev_t × GM_t)) × 12`) from private-SaaS New-ARR survey medians (`KeyBanc × Sapphire Ventures` `14th–16th Annual` press releases + `Benchmarkit` `2024–2025`); and (5) `>= 10` documented seat → hybrid/usage/outcome AI pricing transitions (`Salesforce Agentforce`, `Intercom Fin`, `Zendesk AI` + panel & seat-defense controls) anchored by `5` OpenAlex `CC0-1.0` SaaS economics papers. Complete the `P11.02` gate with upgraded View `#81` + new SQLite View `#82` (`v_saas_benchmarks_and_pivots`), Validator Pass `4ce` (`6` mechanical guards + negative tests), dossier `content/software/saas-retention-valuation-and-pricing-pivots.md`, and Paper XII Finding `#112`. Strictly academic research — never financial or investment advice.

## Locked Decisions From `grill.md`
- **`P11.02-Q1` (Additive schema discriminators & `append_only` layout)**: Add `3` strictly additive `.nullable().default(null)` methodological discriminator fields to `SaasMarketPanelSchema` (`ndr_disclosure_status`, `cac_payback_method`, `ev_multiple_basis`), keeping `DATASET_MANIFEST.length === 67`, `.strict()`, `TABLE_WRITE_POLICY.saas_market_panel = 'append_only'`, and all `384` `P11.01` `saas-sec-*` rows byte-for-byte untouched. Emit ALL `P11.02` rows strictly as `saas-bench-*` with `period_kind: 'benchmark_cohort'` and `filing_type: 'earnings_or_benchmark'` across macro/industry cohorts (`org_id: null`: `BVP-EMCLOUD`, `KEYBANC-SAPPHIRE-PRIVATE-SAAS`, `BENCHMARKIT-PRIVATE-SAAS`), per-issuer annual overlays (`saas-bench-issuer-<orgId>-<YYYY>`), and AI pricing-pivot case controls (`saas-bench-pivot-*` incl. `intercom` `INTERCOM-FIN` & `zendesk` `ZENDESK-AI`; `0` `orgs.yaml` edits).
- **`P11.02-Q2` (Two-layer zero-auth valuation multiples)**: Layer 1 parses consensus `EV/NTM Revenue` (`ev_multiple_basis: 'bvp_consensus_ntm'`) deterministically from `10` live + immutable Wayback `id_` captures of `https://cloudindex.bvp.com/companies` (`__NEXT_DATA__.props.pageProps.capIq`, `n=57..75`, `2021-03` through `2026-12`), emitting both `10` `BVP-EMCLOUD` cohort series rows and overlapping `P11.01` constituent snapshots (`23` in `2026`). Layer 2 bridges all `35/35` active issuers (incl. ZoomInfo `GTM`) + `WCLD`/`CLOU`/`IGV` ETF controls via pinned `Yahoo Finance v8/finance/chart` monthly closes joined to cached `P11.01` `companyfacts` (`40/40` shares, cash & ST investments, total debt), tagging `2019–2025` as `realized_forward_ntm` (`EV_t / Revenue_{t+1}`) and `2026` as `trailing_ltm` (`EV_t / Revenue_t`). Never mislabel trailing LTM as consensus NTM.
- **`P11.02-Q3` (SEC `10-K` NDR, retirement audit & dual CAC payback)**: Extract exact `E1_DISCLOSED_EXACT` `net_dollar_retention_pct` (`ndr_disclosure_status: 'exact_disclosed'`) strictly from immutable `SEC EDGAR` `10-K` HTML filings (`sec.gov/Archives/edgar/data/{cik}/{acc}/{doc}`, sequential `<= 10 req/s`, zero `Range:` headers) targeting `>= 15` distinct issuers and `>= 45` audited issuer-years spanning `pre_ai` and `ai_era`. Leave qualitative bands (`'qualitative_or_threshold'`: `Datadog`, `Autodesk`, `GitLab >=130%` cap), discontinued disclosures (`'retired_from_10k'`: `DocuSign`, `Zscaler`, `Palantir`, `Unity`, `Zoom`, `MongoDB`), and non-disclosers (`'never_disclosed'`) honestly `null`, quantifying selective NDR retirement bias in the dossier. Separate `gaap_implied_gm_adjusted` blended payback (`(S&M_t / (ΔRev_t × GM_t)) × 12` strictly when `yoy_growth_pct > 0 && gross_margin_pct > 0`, `null` otherwise, with lagged `S&M_{t-1}` sensitivity in the dossier) from `survey_new_arr_median` (`KeyBanc × Sapphire` + `Benchmarkit`).
- **`P11.02-Q4` (Adapter `#83`, pricing-pivot corpus & zero collisions)**: Register zero-auth `saas-benchmarks-pivots` (`ADAPTER_REGISTRY: 82 -> 83`, `providers.yaml: 83 -> 84`, `p1102-` cache slugs, `1` `paper_11` PRISMA log `194 -> 195`, `0`-diff offline replay, `0` `orgs.yaml` edits). Emit non-bare-root, HTTP-200 SHA-256-verified `src-p1102-*` `metadata_only` sources (`local_path: null` pending Wave 2 `phase11-cards.ts`), keeping `dup_urls === 4` exact by excluding all `P10.04`/`P10.06`/`P11.01` URLs and never bypassing WAF-`403` hosts (`helpx.adobe.com`, `www.servicenow.com`, `www.key.com`). Document `>= 10` verifiable seat → hybrid/usage/outcome pricing transitions (`Salesforce Agentforce` May 15, 2025 Flex Credits `$500/100k = $0.10/action`, `Intercom Fin` `$0.99/outcome` / `$1.99` voice, `Zendesk AI` Automated Resolutions / OBP, plus `HubSpot`, `Freshworks`, `GitLab`, `Asana`, `ServiceNow`, `Adobe`, and controls `Zoom` `$0` AI Companion & `C3.ai` FY23 consumption pivot) alongside `5` OpenAlex `CC0-1.0` SaaS economics papers.
- **`P11.02-Q5` (View `#81` upgrade + View `#82`, Pass `4ce`, dossier & Finding `#112`)**: Expose the `3` new additive columns in View `#81 v_saas_market_panel`, append SQLite View `#82 v_saas_benchmarks_and_pivots` (`81 -> 82` SQL / `82 -> 83` JSON; `packages/cli/test/pipeline.test.ts:147 -> 83`, zero pooled grand mean), append Validator Pass `4ce` (`6` mechanical guards + negative tests), author `content/software/saas-retention-valuation-and-pricing-pivots.md` (`>= 5,500`B), append Paper XII Finding `#112` (`E1_DISCLOSED_EXACT`, strictly `src-p1102-*` isolated), keep `data/synthesis/mechanisms.yaml` at `partially_observed`, and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P11.02 [x]`).

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Anti-Survivorship (Rings 2C–2D)**: Strictly academic economic research — never investment advice, price targets, buy/sell/hold language, or portfolio calls. Includes exited/taken-private controls (`HashiCorp`, `Splunk`, `New Relic`, `Zendesk`, `Confluent`) historical NDRs and `Zendesk AI` post-take-private pricing.
  - **Append-Only Temporal Immutability**: `TABLE_WRITE_POLICY.saas_market_panel` remains `'append_only'`; zero edits to `384` `P11.01` `saas-sec-*` rows.
  - **Zero WAF / Anti-Bot / Crumb Bypass**: `helpx.adobe.com` (`403`), `www.servicenow.com` (`403`), and `www.key.com` (`403`) are strictly banned from live fetches and replaced by open official `HTTP 200` primaries (no Yahoo `v10/v7` crumb bypass).
  - **Zero Synthetic Hashes / Bare-Root URLs / Duplicate URLs**: All `src-p1102-*` sources require HTTP-200 64-hex SHA-256 hashes, `new URL(url).pathname !== '/'`, `0` collisions across `3,624` existing sources (`dup_urls === 4` exact), and `local_path: null` until Wave 2 `phase11-cards.ts`.
  - **Zero NDR Fabrication**: Missing, qualitative, threshold-capped, or discontinued NDRs remain honestly `null` with explicit `ndr_disclosure_status`.
- **Verified `2026-12-30` Upstream Quirks**:
  - **BVP Cloud Index**: `cloudindex.bvp.com/` is bare-root — always fetch `https://cloudindex.bvp.com/companies` (`__NEXT_DATA__.props.pageProps.capIq`, live `n=64`, median `evForwardRevenue = 4.31×`, mean `6.95×`, median `efficiency = 40.46%`). `9` Wayback `id_` captures span `2021-03` (`14.00×`) through `2026-09` (`4.52×`), including the `2022-11` (`3.97×`) and `2026-05` (`3.37×`) troughs.
  - **ZoomInfo Ticker Migration**: `ZI` returns `404` on Yahoo `v8`; query **`GTM`** (`80` monthly points `2020-06..2026-12`). All `5` exited controls (`CFLT`, `HCP`, `SPLK`, `NEWR`, `ZEN`) return `404` as expected.
  - **Meritech Portal Gating**: `meritechcapital.com/benchmarking` returns Framer `404` and `meritechanalytics.com` is an auth/SPA portal — do NOT fabricate Meritech figures; anchor public consensus multiples directly to S&P Capital IQ data inside BVP `cloudindex.bvp.com/companies` and document Meritech gating transparently.
  - **KeyBanc × Sapphire Open Primaries**: `www.key.com/...` returns `HTTP 403`; use official `HTTP 200` `sapphireventures.com/press/...` releases (`14th`, `15th`, `16th Annual`) plus `sapphireventures.com/blog/2026-softwares-ai-inflection-point/` and `benchmarkit.ai/{2024,2025}benchmarks`.
  - **`P10.04` / `P10.06` / `P11.01` URL Deduplication**: Exclude `P10.04` URLs (`agentforce-announcement/`, `intercom.com/pricing`, `zendesk.com/pricing/`), `P10.06`'s `16` SEC HTML filings (`adobe`/`autodesk`/`atlassian`/`unity`/`intuit`/`ibm`), and all `P11.01` `companyfacts` URLs before emitting `src-p1102-*`.
  - **SEC EDGAR HTML Streaming**: Fetch immutable `10-K` HTMLs sequentially (`<= 10 req/s`, `buildSecHeaders`, zero `Range:` headers to prevent Bun gzip `ZlibError`).
  - **Issuer NDR Nuances**: `GitLab` caps disclosure at `130%` threshold (exact only below `130%`); `Datadog` reports qualitative bands (`"about 120%"`, `"high-110%'s"`); `Autodesk` reports `"above 100%"`; `ServiceNow` reports gross renewal (`98%`, NOT NDR); `DocuSign`, `Zscaler`, `Palantir`, `Unity`, `Zoom`, and `MongoDB` omit NDR in latest FY25/FY26 `10-K`s.
- **YAML & Canonical Preservation**:
  - Preserve all YAML comments in `data/registries/providers.yaml`. Zero edits to `data/registries/orgs.yaml` (`575`).
  - Keep `DATASET_MANIFEST.length === 67`, `sources` `dup_urls === 4` exact, `saas-sec-*` rows `=== 384` unchanged, and `data/synthesis/mechanisms.yaml` at `partially_observed`.

---

## Proposed Changes

### Component 1 — Schemas, Adapter `#83` & Tests (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/software.ts`
- Add `3` enums:
  - `SaasNdrDisclosureStatusSchema = z.enum(['exact_disclosed', 'qualitative_or_threshold', 'retired_from_10k', 'never_disclosed', 'cohort_survey_median'])`
  - `SaasCacPaybackMethodSchema = z.enum(['gaap_implied_gm_adjusted', 'survey_new_arr_median', 'company_disclosed'])`
  - `SaasEvMultipleBasisSchema = z.enum(['bvp_consensus_ntm', 'realized_forward_ntm', 'trailing_ltm', 'cohort_survey_median'])`
- Add `3` strictly additive `.nullable().default(null)` fields to `SaasMarketPanelSchema` (preserving `.strict()` and `DATASET_MANIFEST.length === 67`):
  - `ndr_disclosure_status: SaasNdrDisclosureStatusSchema.nullable().default(null)`
  - `cac_payback_method: SaasCacPaybackMethodSchema.nullable().default(null)`
  - `ev_multiple_basis: SaasEvMultipleBasisSchema.nullable().default(null)`
- Export `SaasNdrDisclosureStatus`, `SaasCacPaybackMethod`, and `SaasEvMultipleBasis` types.

#### [NEW] `packages/pipeline/src/adapters/saas-benchmarks-pivots.ts`
- Export `createSaasBenchmarksPivotsAdapter` and `saasBenchmarksPivotsAdapter` (`id: 'saas-benchmarks-pivots'`, `providerId: 'saas-benchmarks-pivots-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: ['SEC_EDGAR_USER_AGENT']`).
- Reuse `buildSecHeaders`, `sanitizeSlug`, and `SAAS_EDGAR_COMPANIES` (for ticker/CIK/pricing-model mappings; map `zoominfo` Yahoo symbol `'ZI' → 'GTM'`). Read canonical `saas_market_panel` (`saas-sec-*` rows only) and cached `P11.01` `companyfacts` (`shares`, `cash & ST investments`, `total debt`) read-only for Layer 2 EV and GAAP implied CAC payback — never mutating `P11.01` rows or files.
- Export pure deterministic helpers:
  - `parseBvpCompaniesNextData(html)` — parses `<script id="__NEXT_DATA__">` `props.pageProps.capIq[]` and computes median/mean `evForwardRevenue`, `evAnnualizedRevenue`, `efficiency`, `ruleOfX`, `revenueGrowthRate`, `grossMargin`, `ltmFcfMargin`, `salesMarketingRevenue`, `researchAndDevelopmentRevenue`.
  - `parseSec10kNdrDisclosures(html, rule)` — issuer-anchored MD&A HTML text extractor returning `{ valuePct, disclosureStatus, snippet }` with strict `null` for qualitative/threshold/retired/gross-renewal-only cases.
  - `computeGaapImpliedCacPaybackMonths(smPct, yoyPct, gmPct)` — returns `round2((smFrac / (((yoy/100)/(1+yoy/100)) * gmFrac)) * 12)` strictly when `yoy > 0 && gm > 0`, else `null`.
  - `computeYahooSecEnterpriseValue(priceUsd, sharesDilutedOrBasic, totalDebtUsdM, cashAndStiUsdM)` — returns `marketCap + totalDebt - cashAndSti` in USD millions (guarding currency conversion for SAP `EUR` via `FRED EXUSEU` when reading `companyfacts`).
  - `parseKeybancSapphireSurvey(html, year)` & `parseBenchmarkitMetrics(html, year)` — extract exact survey medians (`ARR growth`, `NRR`, `CAC payback`, `Rule of 40`, `public ~6x` reference).
  - `extractPricingPivotMetadata(html, spec)` — verifies HTTP-200 non-SPA content & records exact pricing mechanics (`$500/100k` Flex Credits = `$0.10/action`, `$0.99/outcome`, `$1.99` voice, `$1.50/$2.00` AR, etc.).
- Gitignored cache layout under `.cache/raw/{bvp-cloud-index,sec-edgar-xbrl,yahoo-finance-saas,saas-benchmarks-web,openalex-saas}/<YYYY-MM-DD>/` with `p1102-` cache slugs:
  - **BVP EMCLOUD (`10` captures + `5` Atlas essays)**: live `https://cloudindex.bvp.com/companies` + `9` Wayback `id_` captures (`20210312101857`, `20210801232136`, `20211202161922`, `20221109220932`, `20231130140522`, `20241213211705`, `20251006012006`, `20260504182036`, `20260904100529`) + `the-rule-of-x`, `state-of-the-cloud-{2022,2023,2024}`, `the-state-of-ai-2025`.
  - **Private SaaS Surveys (`6` sources)**: `3` `sapphireventures.com/press/...` (`14th/15th/16th Annual`) + `sapphireventures.com/blog/2026-softwares-ai-inflection-point/` + `benchmarkit.ai/{2024,2025}benchmarks`.
  - **Pricing-Pivot Official Primaries (`11+` sources)**: `salesforce.com/news/press-releases/2025/05/15/agentforce-flexible-pricing-news/`, `salesforce.com/agentforce/pricing/`, `fin.ai/pricing`, `intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes`, `zendesk.com/blog/ai/agentic-ai/outcome-based-pricing/`, `zendesk.com/service/ai/ai-agents/`, `hubspot.com/pricing`, `freshworks.com/freshdesk/pricing/`, `about.gitlab.com/pricing/`, `asana.com/product/ai/ai-studio`, `zoom.com/en/products/ai-assistant/`.
  - **SEC EDGAR `10-K` HTML Filings**: sequential fetches for exact-disclosing `P11.01` issuers (`2019–2026` comparative coverage; deduplicating any URL already owned by `P10.06`!).
  - **Yahoo Finance `v8/finance/chart` (`period1=1546300800&period2=1798761600&interval=1mo`)**: active issuers needing the `2019–2025` `realized_forward_ntm` / `2026` `trailing_ltm` bridge (incl. `GTM`) + ETF controls (`WCLD`, `CLOU`, `IGV`).
  - **OpenAlex `CC0-1.0` SaaS Economics Papers (`5` works)**: `10.1111/poms.13729`, `10.2753/mis0742-1222260209`, `10.1016/j.ejor.2008.04.023`, `10.1111/j.1468-5957.2010.02229.x`, `10.1287/opre.2022.2364`.
- Output tables:
  - `sources`: all new `src-p1102-*` `metadata_only` HTTP-200 SHA-256-verified non-bare-root rows (`local_path: null`, `0` URL collisions preserving `dup_urls === 4`).
  - `saas_market_panel`: append-only `saas-bench-*` rows (`period_kind: 'benchmark_cohort'`, `filing_type: 'earnings_or_benchmark'`) across (a) macro/survey cohorts (`BVP-EMCLOUD`, `KEYBANC-SAPPHIRE-PRIVATE-SAAS`, `BENCHMARKIT-PRIVATE-SAAS`), (b) per-issuer annual overlays (`saas-bench-issuer-<orgId>-<YYYY>`), and (c) pricing-pivot case controls (`saas-bench-pivot-*` incl. `intercom`, `zendesk`, and `>= 10` total transitions + seat-defense controls).
  - `prisma_logs`: `1` `paper_11` `PrismaScreeningLog` (`194 -> 195`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Import and register `saasBenchmarksPivotsAdapter` in `ADAPTER_REGISTRY` (`82 -> 83`; update comment `P2.02 - P11.02`).
- Add rate-limiter buckets in `DEFAULT_PROVIDER_LIMITS`:
  - `'saas-benchmarks-pivots': { minIntervalMs: 250, maxConcurrent: 2 }`
  - `'saas-benchmarks-pivots-sources': { minIntervalMs: 250, maxConcurrent: 2 }`
  - `'bvp-cloud-index': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'yahoo-finance-saas': { minIntervalMs: 300, maxConcurrent: 2 }`
  - `'saas-benchmarks-web': { minIntervalMs: 400, maxConcurrent: 2 }`

#### [NEW] `packages/pipeline/test/saas-benchmarks-pivots.test.ts`
- Unit tests covering: BVP `__NEXT_DATA__` parser (median/mean, outlier filter, `ruleOfX`); SEC `10-K` NDR exact extraction vs. qualitative/threshold/retired `null` discipline; GAAP implied GM-adjusted CAC payback (positive, negative growth `null`, null GM `null`); Yahoo+SEC EV formula (`GTM` ticker mapping + SAP EUR guard); KeyBanc/Benchmarkit parsers; pricing-pivot metadata extraction; zero mutation of `saas-sec-*` rows; and live `0`-diff `--offline --dry-run` replay.

### Component 2 — Validation, SQLite View `#82` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Expose `s.ndr_disclosure_status`, `s.cac_payback_method`, and `s.ev_multiple_basis` inside View `#81 v_saas_market_panel`.
- Append SQLite View `#82 v_saas_benchmarks_and_pivots` (`81 -> 82` SQL views / `82 -> 83` JSON exports) scoped strictly to `s.period_kind = 'benchmark_cohort'`, left-joining matching `P11.01` annual GAAP row `a` on `a.org_id = s.org_id AND a.period = s.period AND a.period_kind = 'annual'` and `orgs`/`sources`, computing per-row derived columns (zero pooled grand mean):
  - `rule_of_x_2x` (`CASE WHEN s.yoy_growth_pct IS NOT NULL AND s.fcf_margin_pct IS NOT NULL THEN ROUND(2 * s.yoy_growth_pct + s.fcf_margin_pct, 2) ELSE NULL END`)
  - `ev_to_rule_of_40_ratio` (`CASE WHEN s.ev_ntm_revenue_multiple IS NOT NULL AND s.rule_of_40_pct IS NOT NULL AND s.rule_of_40_pct > 0 THEN ROUND(s.ev_ntm_revenue_multiple / s.rule_of_40_pct, 4) ELSE NULL END`)
  - `is_sub_100_ndr_contraction` (`CASE WHEN s.net_dollar_retention_pct IS NULL THEN NULL WHEN s.net_dollar_retention_pct < 100 THEN 1 ELSE 0 END`)
  - `is_ai_pricing_pivot_case` (`CASE WHEN s.snapshot_id LIKE 'saas-bench-pivot-%' THEN 1 ELSE 0 END`)
  - `is_cohort_index_row` (`CASE WHEN s.org_id IS NULL THEN 1 ELSE 0 END`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ce`** after Pass `4cd` with `6` mechanical guards:
  1. **Breadth & required cohorts/pivots**: `saas-bench-*` rows exist with `period_kind === 'benchmark_cohort'` and `filing_type === 'earnings_or_benchmark'`; cohorts include `BVP-EMCLOUD` (`>= 8` periods spanning `2021–2026`), `KEYBANC-SAPPHIRE-PRIVATE-SAAS`, and `BENCHMARKIT-PRIVATE-SAAS`; `>= 15` distinct issuers carry `ndr_disclosure_status === 'exact_disclosed'` with `>= 45` exact NDR rows; `>= 10` `saas-bench-pivot-*` pricing-pivot case rows exist (incl. `salesforce`, `intercom`, `zendesk`).
  2. **Method-tag & accounting integrity + non-fabrication**: non-null `ev_ntm_revenue_multiple` requires non-null `ev_multiple_basis`; non-null `cac_payback_months` requires non-null `cac_payback_method`; non-null `net_dollar_retention_pct` requires `ndr_disclosure_status IN ('exact_disclosed', 'cohort_survey_median')` (`qualitative_or_threshold`, `retired_from_10k`, and `never_disclosed` MUST keep `net_dollar_retention_pct === null`); all `saas-bench-*` rows cite `src-p1102-*`.
  3. **`src-p1102-*` provenance, zero-collision & WAF-403 ban**: every `src-p1102-*` source has valid lowercase 64-hex SHA-256 (zero repeated-char / synthetic metadata JSON SHA), non-bare-root `canonical_url`, `0` duplicate URLs across `sources`, safe `storage_mode`, zero banned WAF-`403` hosts (`helpx.adobe.com`, `www.servicenow.com`, `www.key.com`), and `100%` linkage (`saas_market_panel` or `P11.02` `synthesis_findings`).
  4. **Non-investment-advice & FAIR portability**: reject investment-advice phrases, local `file:///` URIs, bash-expanded `$` artifacts, and control chars across `saas-bench-*` notes, `content/software/saas-retention-valuation-and-pricing-pivots.md`, and Finding `#112`.
  5. **Dossier completeness**: `content/software/saas-retention-valuation-and-pricing-pivots.md` exists, `>= 5,500` bytes, references `v_saas_benchmarks_and_pivots`, non-investment-advice disclaimer, selective NDR retirement audit, dual CAC definition, and counter-evidence section.
  6. **Paper XII Finding `#112` isolation & hygiene**: `synthesis_findings` entry with `step_id === 'P11.02'`, `evidence_tier === 'E1_DISCLOSED_EXACT'`, `paper_ids` containing `'paper_11'` and `'paper_12'`, `source_ids` strictly `src-p1102-*` non-empty, plus non-empty `baseline_or_prior_refuted`, `counter_evidence_and_limits`, and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update line `147`: `expect(dbResult.viewsWritten.length).toBe(83)`.
- Assert `v_saas_benchmarks_and_pivots.json` invariants (`BVP-EMCLOUD`, `KEYBANC-SAPPHIRE-PRIVATE-SAAS`, `BENCHMARKIT-PRIVATE-SAAS`, `intercom`, `zendesk`, `0` null method tags on populated metrics).
- Add Pass `4ce` negative tests: missing `ev_multiple_basis`, fabricated NDR on `retired_from_10k`, invalid `period_kind` on `saas-bench-*`, bare-root/duplicate `src-p1102-*`, banned WAF-`403` URL, investment-advice phrase, and local `file://` URI.

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml` (`83 -> 84`, preserve all YAML comments)
- Append `saas-benchmarks-pivots-sources` (`tier: A3`, `ring: "2D"`, `auth_mode: none`, `license_spdx: "Public-Fact-Metadata"`, `canonical_targets: ["saas_market_panel", "sources"]`, `refresh_cadence: quarterly`, caveats covering BVP `capIq` vs. Yahoo+SEC bridge, Meritech gating, KeyBanc×Sapphire open press-release substitution, ZoomInfo `ZI → GTM`, selective NDR retirement, dual CAC payback definitions, and non-investment-advice scope). Zero edits to `data/registries/orgs.yaml` (`575`).

#### [MODIFY] `data/software/saas-market-panel.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate strictly via `bun run sync saas-benchmarks-pivots && bun run merge <run-id> --apply` (all `384` `saas-sec-*` rows byte-for-byte preserved, `dup_urls === 4` exact, `prisma_logs: 194 -> 195`).

#### [NEW] `content/software/saas-retention-valuation-and-pricing-pivots.md`
- SQLite-anchored empirical dossier (`>= 5,500`B, academic non-investment-advice banner) covering: (1) Two-Shock `BVP EMCLOUD` Valuation Decomposition (`2021-08 14.13× → 2022-11 3.97×` rate shock vs. `2024-12 6.60× → 2026-05 3.37× → 2026-12 4.31×` AI de-rating + `23`-issuer bifurcation & `WCLD`/`CLOU`/`IGV` ETF controls); (2) Audited `SEC EDGAR` `10-K` NDR Compression & Selective Metric-Retirement / Opacity Audit (`exact_disclosed` vs. `qualitative_or_threshold` vs. `retired_from_10k` vs. `never_disclosed`); (3) Dual-Definition CAC Payback Paradox (`gaap_implied_gm_adjusted` `26.3 → 38.3 mo` contemporaneous / `18.5 → 34.2 mo` lagged vs. `KeyBanc × Sapphire` & `Benchmarkit` private-survey New-ARR payback); (4) Seat → Hybrid / Usage / Outcome Pricing-Pivot Taxonomy (`Salesforce Agentforce` Flex Credits, `Intercom Fin`, `Zendesk AI`, `HubSpot`, `Freshworks`, `GitLab`, `Asana`, `ServiceNow`, `Adobe` vs. `$0` `Zoom` defense & `C3.ai` consumption contraction); (5) `>= 5` steelmanned counter-evidence pillars; and (6) bidirectional `2027–2031` falsification triggers.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#112`** (`finding_id: 'find-saas-two-shock-multiple-compression-ndr-retirement-and-outcome-pricing-pivots-2026'`, `step_id: 'P11.02'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['2D', '2C', '2']`, `paper_ids: ['paper_11', 'paper_10', 'paper_3', 'paper_12']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, `confidence_level: 'high'`, strictly `src-p1102-*` isolated, populated from live SQLite numbers in Tick 2 Stage 3). Keep `data/synthesis/mechanisms.yaml` at `partially_observed`.
- Add `saas-benchmarks-pivots-sources` attribution entry in `ATTRIBUTION.md`, document `P11.02` upstream quirks in `AGENTS.md` §6, and mark `P11.02` `[x]` in `ROADMAP.md` with date (`2026-12-30`) and empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT ev_multiple_basis, cac_payback_method, ndr_disclosure_status, COUNT(*) AS n FROM v_saas_benchmarks_and_pivots GROUP BY ev_multiple_basis, cac_payback_method, ndr_disclosure_status ORDER BY n DESC"`
   - `bun run query "SELECT period, ev_ntm_revenue_multiple, rule_of_40_pct, rule_of_x_2x FROM v_saas_benchmarks_and_pivots WHERE ticker_or_cohort = 'BVP-EMCLOUD' ORDER BY period"`
   - `bun run query "SELECT pricing_model_type, COUNT(*) AS n, ROUND(AVG(ev_ntm_revenue_multiple), 2) AS avg_ev, ROUND(AVG(net_dollar_retention_pct), 2) AS avg_ndr, ROUND(AVG(cac_payback_months), 2) AS avg_cac FROM v_saas_benchmarks_and_pivots WHERE period = '2026' AND org_id IS NOT NULL GROUP BY pricing_model_type"`
   - `bun run query "SELECT ndr_disclosure_status, COUNT(DISTINCT org_id) AS n_orgs, COUNT(*) AS n_rows, SUM(CASE WHEN net_dollar_retention_pct < 100 THEN 1 ELSE 0 END) AS sub_100 FROM v_saas_benchmarks_and_pivots WHERE org_id IS NOT NULL GROUP BY ndr_disclosure_status"`
   - `bun run query "SELECT COUNT(*) AS p1101_intact FROM saas_market_panel WHERE snapshot_id LIKE 'saas-sec-%'"` (must equal `384` exact)
   - `bun run query "SELECT org_id, ticker_or_cohort, period, period_kind, COUNT(*) AS c FROM saas_market_panel GROUP BY COALESCE(org_id, ticker_or_cohort), period, period_kind HAVING COUNT(*) > 1"` (`0` rows)
   - `bun run query "SELECT COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"` (must equal `4` exact)
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check Yahoo `v8` + cached `SEC companyfacts` `EV/LTM` against live BVP `capIq` `evAnnualizedRevenue` across overlapping `P11.01` issuers (flagging any share-count/dual-class spread).
   - Cross-check public GAAP implied CAC payback trend (`26.3 → 38.3 mo` / `18.5 → 34.2 mo` lagged) against independent private-market `KeyBanc × Sapphire` (`23 mo` median `2022`) and `Benchmarkit` (`+12.5%` since `2022`, New CAC ratio `+14%` in `2024`) surveys.
   - Cross-check BVP EMCLOUD drawdowns against `WCLD`, `CLOU`, and `IGV` ETF monthly price paths.
   - Test steelmanned counter-evidence: (a) real-yield discount-factor sensitivity (`+390 bps` 10Y TIPS move) driving multiple compression independently of AI; (b) `Rule-of-X` growth-weighting explaining why slower-growing legacy seats de-rated despite `40–50%` FCF margins; (c) renewal S&M + SBC inflation inside GAAP implied payback vs. New-ARR payback; (d) CIO billing-unpredictability friction limiting outcome-based pricing adoption; and (e) EMCLOUD index constituent-turnover survivorship bias.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/saas-benchmarks-pivots.test.ts packages/pipeline/test/saas-edgar-panel.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync saas-benchmarks-pivots --offline --dry-run && bun run sync saas-edgar-panel --offline --dry-run` (`0` diffs on both)
   - `bun run inventory:phase10` (`0 / 6,488` `unfilled_gap` non-regression)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P11.02): compile SaaS NDR, EV/NTM multiples, CAC payback and AI pricing pivot benchmarks" --branch auto/phases-4-8 --mode implement --unit phase_11_step_02 --step P11.02 --json`
