# Implementation Plan — `P4.16` (Private Credit, Shadow Banking & Pension/Insurer Contagion Audit (`2001 Equity Crash vs. 2008 Credit Crisis` Test))

## Goal Description
Trace the ultimate credit-risk holders behind AI data-center SPVs, private-credit mega-funds, and GPU-collateralized neocloud debt across alternative asset managers (`Blue Owl`, `Apollo`, `Blackstone`, `BlackRock`, `KKR`, `PIMCO`, `Magnetar`), consolidated life insurers (`Athene`, `Global Atlantic`, `Kuvare`), public pensions (`CalPERS`, `CPPIB`), sovereign capital (`MGX`), and bank-NBFI credit lines — auditing covenants, redemption gates, private letter ratings (`PLR` / `NAIC RBC`), maturity walls, and leverage chains to test whether an AI CapEx reset stays a contained equity crash (`2001` dot-com) or transmits into shadow-banking credit contagion (`2008` ABS/CDO).

Extend `StructuredFinancingDealSchema` strictly additively (preserving the **`55`-table `DATASET_MANIFEST`** and all `23` untouched `P4.14` `append_only` rows), expand `data/registries/orgs.yaml` (`173 → 179`), cache `11–14` new live-verified `metadata_only` `PrimarySource` rows (honest `content_sha256: null` on WAF-403 `content.naic.org`), append **`12` `append_only` credit-chain rows** (`23 → 35` total, ALL `include_in_net_off_bs_sum: false` so `P4.14`'s `$271.096B` hyperscaler/NVIDIA net off-BS sum stays exact to the dollar), harden `validator.ts` **Pass `4y` (`7 → 11` invariants)**, extend `v_structured_financing_audit` and add SQLite view **#34 `v_private_credit_contagion`** (**`35` JSON exports** = `34` views + `summary.json`), author the SQLite-anchored 7-section Ring 2 dossier **`content/macro/private-credit-shadow-banking-contagion.md`**, enrich `mech-deflation-capex-margin-squeeze` in `data/synthesis/mechanisms.yaml`, and append Paper VIII **Finding #51** (`find-private-credit-insurer-contagion-hybrid-2001-vs-2008-test-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Trace ultimate credit-risk holders behind AI data-center SPVs and GPU-collateralized neocloud debt across private-credit managers (`Blue Owl`, `Apollo`, `Blackstone`, `BlackRock`, `PIMCO`, `Magnetar`), life insurers, and pension funds — auditing covenants, ratings, and leverage chains to test whether an AI CapEx reset stays a contained equity crash (`2001` dot-com) or transmits into shadow-banking credit contagion (`2008` ABS/CDO).

---

## Locked Decisions From `grill.md`
- **`P4.16-Q1` (Additive `StructuredFinancingDealSchema` Credit-Chain Extension)**: Keep `DATASET_MANIFEST.length === 55` and leave all `23` `P4.14` rows untouched (`append_only`); extend `StructuredFinancingDealSchema` (`packages/schema/src/macro.ts`) strictly additively with: (a) `2` new `deal_type` enum values (`'private_credit_dc_financing'`, `'insurer_pension_credit_channel'`), (b) `4` new `gaap_accounting_mechanism` enum values (`'rule_144a_private_placement'`, `'abs_cmbs_securitization'`, `'private_letter_rating_naic_rbc'`, `'bank_nbfi_credit_line_leverage'`), and (c) `9` nullable/defaulted credit-chain fields (`ultimate_risk_holder_classes`, `credit_rating_or_naic_tier`, `rating_regime`, `coupon_or_spread_bps_note`, `maturity_year_or_range`, `covenant_and_redemption_notes`, `liquidity_mismatch_severity`, `bank_interlinkage_channel`, `contagion_analog_classification`); expand `structured_financing_deals.searchFields.body` in `packages/schema/src/manifest.ts` with `ultimate_risk_holder_classes`, `credit_rating_or_naic_tier`, `covenant_and_redemption_notes`, `bank_interlinkage_channel`, and `contagion_analog_classification`.
- **`P4.16-Q2` (Appended Credit-Chain Corpus `12` Rows, `23 → 35` Total & Anti-Double-Counting Boundary)**: Append **`12` primary-sourced `append_only` rows** (`23 → 35` total) to `data/macro/structured-financing-deals.jsonl` — ALL explicitly setting **`include_in_net_off_bs_sum: false`** so `P4.14`'s audited **`$271.096B`** hyperscaler/NVIDIA contingent off-BS sum remains unchanged — organized across `5` `private_credit_dc_financing` deals, `5` `insurer_pension_credit_channel` manager/holder transmission rows, `1` `BIS Bulletin 143` + `Fed FSR` systemic ecosystem row, and `1` `historical_2008_benchmark` ABS/CDO/SIV/AIG control row. Strictly defer reverse-acquihires/SBC/Form 4 insiders to `P4.17`, formal re-consolidated leverage stress equations to `P4.21`, and 1840–2025 bubble cliometrics to `P4.22`.
- **`P4.16-Q3` (Org Registry Expansion `173 → 179`, Live-Cached Primary Sources & Zero-WAF-Bypass Provenance)**: Append `6` canonical orgs to `data/registries/orgs.yaml` (`173 → 179`, preserving YAML comments): `kkr` (`sec_cik: "0001404912"`), `mgx`, `cppib`, `calpers`, `crusoe`, and `aligned-data-centers`; keep consolidated insurers/REITs (`Athene`, `Global Atlantic`, `QTS`/`BXDC`) under their SEC-filing parents; reuse existing `P4.12`/`P4.14`/`P4.15` `source_id`s; fetch/cache under `.cache/raw/private-credit-contagion/2026-12-26/` **`11–14` new `metadata_only` `PrimarySource` rows** with real SHA-256 hashes (plus honest `content_sha256: null` on WAF-403 `src-naic-cmb-private-credit-2026`); verify verbatim text anchors against cached SEC HTMLs & BIS PDFs and append `1` `PrismaScreeningLog`.
- **`P4.16-Q4` (SQLite View #34 `v_private_credit_contagion`, 7-Dimension `2001 vs. 2008` Dossier & Finding #51)**: Expose the `9` new columns in `v_structured_financing_audit` AND add SQLite view **#34 `v_private_credit_contagion`** (`dist/views/`: `34 → 35` JSON exports) joining credit-chain rows with `orgs`, `sources`, latest `corporate_financials`, and latest `equity_valuations` macro spreads; author 7-section Ring 2 dossier `content/macro/private-credit-shadow-banking-contagion.md` featuring the **7-Dimension `2001 vs. 2008` Empirical Test Matrix** concluding a **Bifurcated Hybrid Regime**, steelmanned counter-evidence in both directions, and bidirectional falsification thresholds; enrich `mech-deflation-capex-margin-squeeze` in `data/synthesis/mechanisms.yaml` and append Paper VIII **Finding #51** (`find-private-credit-insurer-contagion-hybrid-2001-vs-2008-test-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).
- **`P4.16-Q5` (Hardened `validator.ts` Pass `4y` `7 → 11` Invariants & Negative Tests)**: Keep all `7` existing `P4.14` Pass `4y` invariants intact and append **`4` new `P4.16` invariants (`#8–#11`)**: (#8) deduplicated `ultimate_risk_holder_classes`, (#9) `insurer_pension_credit_channel` requires `include_in_net_off_bs_sum === false`, (#10) `private_credit_dc_financing` / `insurer_pension_credit_channel` require non-empty `ultimate_risk_holder_classes`, non-`not_applicable` `liquidity_mismatch_severity` & `contagion_analog_classification`, and non-null `covenant_and_redemption_notes`, (#11) `historical_2008_benchmark` requires `deal_status === 'historical_benchmark'` and `include_in_net_off_bs_sum === false`; add `4` negative tests + update `viewsWritten.length` `34 → 35` in `packages/cli/test/pipeline.test.ts` and schema tests in `packages/schema/test/schema.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Zero Ad Hominem**: Strictly academic economic research anchored in audited public filings (`SEC EDGAR`), central-bank/multilateral stability reports (`BIS`, `Federal Reserve`, `IMF`, `FSB`), and public enforcement/commission archives. When contextualizing **Magnetar Capital**'s historical 2006–2008 CDO strategy alongside its 2024–2026 CoreWeave DDTL lending, cite strictly verifiable public records with zero partisan commentary or allegations of misconduct.
  - **SPDX Snapshot Allowlist & Zero WAF/Paywall Bypass**: Every new `PrimarySource` row uses `storage_mode: 'metadata_only'`. `https://content.naic.org/capital-markets-bureau` returned **`HTTP 403`** WAF during Tick 1 — NEVER bypass WAFs; record honest `content_sha256: null` and note WAF restriction. Never commit `404` URLs.
  - **Append-Only Temporal Immutability**: `structured_financing_deals` (`staging.ts:63`), `prisma_logs`, and `synthesis_findings` are **`append_only`**. Leave all `23` existing `P4.14` rows untouched byte-for-byte; append `12` new deterministic `deal_id` rows, ALL with `include_in_net_off_bs_sum: false`.
  - **Anti-Double-Counting Discipline**: Manager AUM (`APO $1.07T`, `BX $1.37T`, `OWL $329.9B`, `KKR/GA`), deal-level DC financings overlapping hyperscaler footnotes (e.g., Meta/BlackRock Texas IG bonds tagged `reconsolidation_overlap_group: 'meta-note5-note10-leases'`), BIS aggregate AI debt (`~$1.2T–$1.5T`), and the `2008` benchmark row MUST NEVER be summed into `P4.14`'s `$271.096B` contingent hyperscaler/NVIDIA off-BS total.
- **Verified Upstream Quirks (`AGENTS.md` §6 + Tick 1 Probes)**:
  1. **SEC EDGAR `User-Agent`**: Always send `User-Agent: ai-research/0.4 (nikdelvin.dev@gmail.com)` (`(+https://...)` URLs trigger Akamai WAF `HTTP 403`).
  2. **BIS URL Schema**: Live URLs live under `/publications/bulletin-<NNN>-<slug>` (NOT `/publ/bisbull<NNN>.htm`, which returns `404`):
     - `BIS Bulletin 143` (`16 Dec 2026`, `HTTP 200`): `https://www.bis.org/publications/bulletin-143-who-funding-ai-build-out-and-who-bears-risk` & `.pdf`
     - `BIS Bulletin 140` (`27 Oct 2026`, `HTTP 200`): `https://www.bis.org/publications/bulletin-140-building-ai-credit-structures-and-spillovers.pdf` & `/publications/bis-bulletin/bisbulletin-140-building-ai-credit-structures-and-spillovers-online-annex.pdf`
  3. **Fed May 2026 FSR URLs**: `2026-may-financial-stability-report-purpose.htm` returns `404`; use verified `HTTP 200` `2026-may-financial-stability-report-leverage.htm` and `2026-may-financial-stability-report-funding-risks.htm` (and hub `financial-stability-report.htm`).
  4. **Verified Q3 2026 `10-Q` Accessions**:
     - `OWL` (`0001823945-26-000055`, `owl-20260930.htm`, filed `2026-10-30`)
     - `OBDC` (`0001655888-26-000069`, `obdc-20260930.htm`, filed `2026-11-04`)
     - `APO` (`0001858681-26-000067`, `apo-20260930.htm`, filed `2026-11-05`)
     - `BX` (`0001193125-26-451802`, `d179995d10q.htm`, filed `2026-11-06`)
     - `BLK` (`0001193125-26-447043`, `blk-20260930.htm`, filed `2026-11-04`)
     - `KKR` (`0001404912-26-000034`, `kkr-20260930.htm`, filed `2026-11-09`)
  5. **Tick 2 Verbatim-Verification Rule (Zero Guessing)**: Before writing a single number into `structured-financing-deals.jsonl` or the dossier, extract verbatim values directly from cached `bulletin-143-*.pdf`, `bulletin-140-*.pdf`, `owl/obdc/apo/bx/blk/kkr` Q3 2026 `10-Q` HTMLs (incl. exact Athene net invested assets, FABN `$B` total, U.S. & Bermuda RBC `%`, `OBDC` non-accrual/PIK `%`, `BX` Credit & Insurance AUM & `BCRED` redemptions, `BLK` GIP/HPS AUM, `KKR` Global Atlantic assets & FABN/FHLB), and live-verified primary announcements for **Aligned `$40B`**, **AI XPV `$35B`**, **Crusoe Abilene `$11.6B`**, **Meta/BlackRock Texas IG bonds**, and **Intel Fab 34 Ireland SCIP `$11B`**. If any announcement is blocked/changed, record the exact live-verified deal terms or honest `null` — NEVER fabricate or copy an unverified press headline.
  6. **YAML Preservation**: Preserve all comments in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Schema, Manifest FTS5 & Schema Tests (`packages/schema`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `StructuredFinancingDealSchema` strictly additively (preserving all `24` existing fields intact):
  - Append `2` enum values to `deal_type`:
    - `'private_credit_dc_financing'`
    - `'insurer_pension_credit_channel'`
  - Append `4` enum values to `gaap_accounting_mechanism`:
    - `'rule_144a_private_placement'`
    - `'abs_cmbs_securitization'`
    - `'private_letter_rating_naic_rbc'`
    - `'bank_nbfi_credit_line_leverage'`
  - Append `9` nullable/defaulted credit-chain fields:
    - `ultimate_risk_holder_classes: z.array(z.enum(['hyperscaler_balance_sheet', 'bank_syndicate', 'private_credit_fund', 'semi_liquid_bdc_interval', 'life_insurer_general_account', 'reinsurer_offshore_bermuda', 'public_pension_sovereign', 'bond_mutual_fund_etf', 'hedge_fund_opportunistic', 'untraced_opaque'])).default([])`
    - `credit_rating_or_naic_tier: z.string().min(1).nullable().default(null)`
    - `rating_regime: z.enum(['public_nrsro', 'private_letter_rating', 'unrated_bilateral', 'internal_model', 'not_applicable']).default('not_applicable')`
    - `coupon_or_spread_bps_note: z.string().min(1).nullable().default(null)`
    - `maturity_year_or_range: z.string().min(1).nullable().default(null)`
    - `covenant_and_redemption_notes: z.string().min(1).nullable().default(null)`
    - `liquidity_mismatch_severity: z.enum(['low', 'moderate', 'high', 'acute', 'not_applicable']).default('not_applicable')`
    - `bank_interlinkage_channel: z.string().min(1).nullable().default(null)`
    - `contagion_analog_classification: z.enum(['2001_equity_contained', 'hybrid_bifurcated', '2008_credit_contagion_risk', 'historical_2008_benchmark', 'not_applicable']).default('not_applicable')`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- Expand `structured_financing_deals.searchFields.body` by appending: `'ultimate_risk_holder_classes'`, `'credit_rating_or_naic_tier'`, `'covenant_and_redemption_notes'`, `'bank_interlinkage_channel'`, `'contagion_analog_classification'`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive tests validating extended `StructuredFinancingDealSchema` (`private_credit_dc_financing`, `insurer_pension_credit_channel`, all `4` new GAAP/reg enums, all `9` new credit-chain fields, `DATASET_MANIFEST.length === 55`, and backward compatibility of legacy `P4.14` row shape omitting the `9` defaulted fields).
- Add negative tests rejecting invalid `ultimate_risk_holder_classes` entry, invalid `rating_regime`, invalid `liquidity_mismatch_severity`, and invalid `contagion_analog_classification`.

---

### Component 2 — Hardened Validation (`Pass 4y` `#8–#11`), SQLite View #34 & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Keep all `7` existing `P4.14` Pass `4y` invariants intact; add **`4` new `P4.16` invariants (`#8–#11`)**:
  - **#8 (Risk-Holder Array Deduplication)**: `ultimate_risk_holder_classes` contains zero duplicate entries.
  - **#9 (Channel Anti-Double-Counting)**: `deal_type === 'insurer_pension_credit_channel'` MUST have `include_in_net_off_bs_sum === false`.
  - **#10 (Credit-Chain Completeness)**: `deal_type === 'private_credit_dc_financing'` or `'insurer_pension_credit_channel'` requires: `ultimate_risk_holder_classes.length >= 1`, `liquidity_mismatch_severity !== 'not_applicable'`, `contagion_analog_classification !== 'not_applicable'`, and non-null non-empty `covenant_and_redemption_notes`.
  - **#11 (`2008` Historical Benchmark Isolation)**: `contagion_analog_classification === 'historical_2008_benchmark'` requires `deal_status === 'historical_benchmark'` AND `include_in_net_off_bs_sum === false`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Expose the `9` new columns in existing SQL view **`v_structured_financing_audit`** (appending after `include_in_net_off_bs_sum`/`net_off_bs_contribution_usd_b` so existing column consumers remain compatible).
- Add SQLite view **#34 `v_private_credit_contagion`** (updating `dist/views/` to **`35` JSON exports** = `34` views + `summary.json`):
  - CTE `latest_fin`: latest `corporate_financials` per `org_id` (`ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period_end_date DESC, filing_type ASC) = 1`).
  - CTE `latest_macro`: latest `equity_valuations` row where `entity_scope = 'market_index'` AND `hy_credit_spread_bps IS NOT NULL` (`ORDER BY period DESC LIMIT 1`) exposing `macro_period`, `macro_shiller_cape`, `macro_hy_oas_bps`, `macro_ig_oas_bps`, `macro_baa10y_bps`, `macro_real_10y_yield_pct`.
  - Select from `structured_financing_deals d` `JOIN orgs o`, `JOIN sources ps`, `LEFT JOIN latest_fin lf`, `CROSS JOIN latest_macro lm` filtered to `d.deal_type IN ('off_balance_sheet_spv', 'vendor_lease_backstop', 'gpu_collateralized_debt', 'private_credit_dc_financing', 'insurer_pension_credit_channel') OR d.deal_status = 'historical_benchmark'`.
  - Order by `CASE WHEN d.deal_status = 'historical_benchmark' THEN 1 ELSE 0 END ASC, CASE d.deal_type WHEN 'insurer_pension_credit_channel' THEN 0 WHEN 'private_credit_dc_financing' THEN 1 WHEN 'off_balance_sheet_spv' THEN 2 WHEN 'vendor_lease_backstop' THEN 3 WHEN 'gpu_collateralized_debt' THEN 4 ELSE 5 END ASC, d.principal_or_commitment_usd_b DESC, d.deal_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(34)` → `35`.
- Add `4` negative unit tests exercising **Pass `4y` `#8–#11`** (duplicate `ultimate_risk_holder_classes`, `insurer_pension_credit_channel` with `include_in_net_off_bs_sum: true`, `private_credit_dc_financing` missing `ultimate_risk_holder_classes` / `covenant_and_redemption_notes` / `'not_applicable'` enum, and `historical_2008_benchmark` with `deal_status: 'active'` or `include_in_net_off_bs_sum: true`), plus a valid control row passing all `11` invariants.

---

### Component 3 — Canonical Data, Dossier, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`173 → 179`, Preserve All Comments)
Append `6` verified canonical orgs:
- `kkr` (`capital_investor`, `US`, `sec_cik: "0001404912"`, KKR & Co. Inc. — consolidates Global Atlantic)
- `mgx` (`capital_investor`, `AE`, `sec_cik: null`, MGX Abu Dhabi AI investment vehicle)
- `cppib` (`capital_investor`, `CA`, `sec_cik: null`, Canada Pension Plan Investment Board)
- `calpers` (`capital_investor`, `US`, `sec_cik: null`, California Public Employees' Retirement System)
- `crusoe` (`hyperscaler`, `US`, `sec_cik: null`, Crusoe Energy Systems LLC)
- `aligned-data-centers` (`hyperscaler`, `US`, `sec_cik: null`, Aligned Data Centers)

#### [MODIFY] `data/observations/sources.jsonl` & `.cache/raw/private-credit-contagion/2026-12-26/`
- **Reuse existing `source_id`s** (`src-bis-qr-2026-03`, `src-bis-bulletin-120-2026`, `src-bis-bulletin-137-2026`, `src-bis-bulletin-140-2026`, `src-coreweave-10q-q3-2026`, `src-meta-ai-10k-fy2025`, `src-meta-ai-10q-q3-fy2026`, `src-nvidia-10q-q3-fy2027`, `src-alphabet-10q-q3-fy2026`).
- **Fetch, cache under `.cache/raw/private-credit-contagion/2026-12-26/`, SHA-256 hash, and append `11–14` `metadata_only` `PrimarySource` rows**:
  1. `src-bis-bulletin-143-2026` — BIS Bulletin No. 143 (`16 Dec 2026`, PDF `HTTP 200`, Lewrick, Schmieder, Stastny: *"Who is funding the AI build-out and who bears the risk?"*)
  2. `src-bis-bulletin-140-pdf-2026` — BIS Bulletin No. 140 PDF & annex reference (or note in `src-bis-bulletin-140-2026` — prefer distinct `src-bis-bulletin-140-annex-2026` if annex PDF cached separately; never duplicate canonical URL!)
  3. `src-blue-owl-10q-q3-2026` — Blue Owl Capital `Q3 2026 10-Q` (`0001823945-26-000055`)
  4. `src-obdc-10q-q3-2026` — Blue Owl Capital Corp `Q3 2026 10-Q` (`0001655888-26-000069`)
  5. `src-apollo-10q-q3-2026` — Apollo Global Management `Q3 2026 10-Q` (`0001858681-26-000067`)
  6. `src-blackstone-10q-q3-2026` — Blackstone Inc. `Q3 2026 10-Q` (`0001193125-26-451802`)
  7. `src-blackrock-10q-q3-2026` — BlackRock, Inc. `Q3 2026 10-Q` (`0001193125-26-447043`)
  8. `src-kkr-10q-q3-2026` — KKR & Co. Inc. `Q3 2026 10-Q` (`0001404912-26-000034`)
  9. `src-fed-fsr-2026-05-leverage` — Federal Reserve May 2026 FSR §3 Leverage in the Financial Sector (`HTTP 200`)
  10. `src-fed-fsr-2026-05-funding` — Federal Reserve May 2026 FSR §4 Funding Risks (`HTTP 200`)
  11. `src-imf-gfsr-2026-10` — IMF Global Financial Stability Report Oct 2026 (`HTTP 200`)
  12. `src-fsb-nbfi-monitoring-2026` — FSB Nonbank Financial Intermediation Monitoring hub (`HTTP 200`)
  13. `src-naic-cmb-private-credit-2026` — NAIC Capital Markets Bureau (`content.naic.org/capital-markets-bureau`, `HTTP 403` WAF → honest `content_sha256: null`, zero bypass!)
  14. `1–3` live-verified primary press/commission releases (`Aligned` `$40B`, `AI XPV` `$35B`, `Crusoe Abilene` `$11.6B`, and live-verified **2008 FCIC Final Report / Fed Flow of Funds historical benchmark**; skip or use `null` SHA on any WAF-blocked host — zero `404` URLs!).

#### [MODIFY] `data/macro/structured-financing-deals.jsonl` (`+12` Rows → `35` Total, `append_only`, ALL `include_in_net_off_bs_sum: false`)
| # | `deal_id` | `deal_type` | Sponsor → Counterparty IDs | Headline `$B` *(verify verbatim in Tick 2!)* | Analog Class | Primary `source_id` |
| :-: | :--- | :--- | :--- | ---: | :--- | :--- |
| 24 | `deal-pc-blue-owl-crusoe-abilene-2025` | `private_credit_dc_financing` | `blue-owl` → `crusoe`, `oracle` | *verify `$11.6B` / JV eq* | `hybrid_bifurcated` | *live press/filing* |
| 25 | `deal-pc-blk-gip-mgx-aligned-2026` | `private_credit_dc_financing` | `blackrock` → `mgx`, `aligned-data-centers`, `microsoft`, `nvidia` | *verify `$40.0B` EV* | `2001_equity_contained` | *live press/filing* |
| 26 | `deal-pc-bx-apo-ai-xpv-broadcom-2026` | `private_credit_dc_financing` | `blackstone` → `apollo-global`, `broadcom`, `anthropic` | *verify `$35.0B` platform* | `hybrid_bifurcated` | *live press/filing* |
| 27 | `deal-pc-meta-blk-texas-ig-bonds-2026` | `private_credit_dc_financing` | `meta-ai` → `blackrock` | *verify exact bond `$B`* (`meta-note5-note10-leases`) | `2001_equity_contained` | *live press / `meta-ai` 10-Q* |
| 28 | `deal-pc-apollo-intel-fab34-scip-2024` | `private_credit_dc_financing` | `apollo-global` → `intel` | *verify `$11.0B` SCIP 49%* | `hybrid_bifurcated` | *verify `intel` 10-K / press* |
| 29 | `deal-ch-apollo-athene-insurer-2026` | `insurer_pension_credit_channel` | `apollo-global` → `apollo-global` | *`$1,070B` AUM / verify net inv.* | `hybrid_bifurcated` | `src-apollo-10q-q3-2026` |
| 30 | `deal-ch-blue-owl-kam-ipi-obdc-2026` | `insurer_pension_credit_channel` | `blue-owl` → `blue-owl` | `329.9` *(AUM)* | `hybrid_bifurcated` | `src-blue-owl-10q-q3-2026` |
| 31 | `deal-ch-blackstone-bcred-qts-ins-2026` | `insurer_pension_credit_channel` | `blackstone` → `coreweave`, `crux-ai` | `1368.3` *(AUM)* | `hybrid_bifurcated` | `src-blackstone-10q-q3-2026` |
| 32 | `deal-ch-kkr-global-atlantic-insurer-2026` | `insurer_pension_credit_channel` | `kkr` → `kkr` | *verify Q3 2026 GA AUM* | `hybrid_bifurcated` | `src-kkr-10q-q3-2026` |
| 33 | `deal-ch-pimco-magnetar-pension-swf-2026` | `insurer_pension_credit_channel` | `pimco` → `magnetar`, `calpers`, `cppib`, `mgx` | `27.294` *(Beignet anchor ref.)* | `hybrid_bifurcated` | `src-bis-bulletin-143-2026` |
| 34 | `deal-ch-bis143-fed-systemic-ai-debt-2026` | `insurer_pension_credit_channel` | `blackrock` → `apollo-global`, `blue-owl`, `blackstone`, `kkr`, `pimco` | *verify exact BIS 143 `$T` (e.g., `1200`–`1500` `$B`)* | `hybrid_bifurcated` | `src-bis-bulletin-143-2026` |
| 35 | `deal-hist-subprime-abs-cdo-siv-2008` | `private_credit_dc_financing` | `blackrock` → `blackrock` *(use neutral historical placeholder sponsor check — better verify existing org or keep `deal_status: 'historical_benchmark'`)* | *verify FCIC/Fed exact ABCP/CDO peak `$B`* | `historical_2008_benchmark` | *live FCIC/Fed source* |

*(Tick 2 note: verify `deal-hist-subprime-abs-cdo-siv-2008` sponsor org — pick the cleanest existing neutral institutional org or note explicitly in `economic_risk_holder_notes` that it represents the 2007–2008 US shadow-banking system benchmark, OR append `federal-reserve` if helpful; keep `deal_status: 'historical_benchmark'`, `contagion_analog_classification: 'historical_2008_benchmark'`, `include_in_net_off_bs_sum: false`.)*

#### [MODIFY] `data/audits/prisma-logs.jsonl`
- Append `1` `PrismaScreeningLog` documenting the `P4.16` primary filing, BIS/Fed/IMF/FSB, and rating-regime screening sweep.

#### [NEW] `content/macro/private-credit-shadow-banking-contagion.md`
- 7-section SQLite-anchored Ring 2 empirical dossier (with explicit Academic Non-Investment-Advice notice):
  1. **Executive Summary & Verdict: Bifurcated Hybrid Regime** (neither pure 2001 equity-contained nor pure 2008 G-SIB wholesale-funding collapse; `$271.096B` `P4.14` net off-BS sum preserved untouched).
  2. **Follow-the-Money Risk-Holder Map (`BIS Bulletin 143` + `Fed May 2026 FSR`)** (`~30%` banks/private credit, `~18%` insurers, `~16%` investment funds, `>18%` untraced opacity gap; bank-NBFI credit lines as largest exposure category; `~$531B` life-insurer nontraditional liabilities).
  3. **Alternative Asset-Manager, Life-Insurer & Pension Transmission Chains** (`APO/Athene` FHLB/FABN/Bermuda RBC/surrender charges, `OWL/KAM/IPI/OBDC` permanent capital vs. semi-liquid BDCs, `BX/BCRED/QTS/BXDC`, `BLK/GIP/HPS/Aligned`, `KKR/Global Atlantic`, `PIMCO`/`Magnetar`/`CalPERS`/`CPPIB`/`MGX` — factual public-record framing).
  4. **Data-Center Project Debt, CoreWeave Maturity Wall & Covenant Audit** (`$47.505B` principal schedule `2026–2030+`, `DDTL 1.0–5.5` parent guarantee vs. `DDTL 4.0` non-recourse covenants, `$1.9B` cancellable deferred revenue, `P4.15` `2.72 yr` H100 payback vs. `9%–15%` DDTL rollover cliff).
  5. **Rating Transformation, Private Letter Ratings (`PLR`) & `NAIC RBC` Arbitrage** (`BIS Bulletin 140` + `143`, `S&P A+` *Beignet* rating reliance on Meta lease/RVG vs. pre-construction risk, `NAIC SVO` PLR challenge process, honest WAF-403 disclosure).
  6. **The 7-Dimension `2001 Equity Crash vs. 2008 Shadow-Credit Crisis` Test Matrix**:
     - (1) *Maturity Transformation & Run Risk* (overnight ABCP/repo vs. locked-up funds, surrender-protected annuities, gated BDCs, FABNs/FHLB)
     - (2) *Core-Borrower Balance-Sheet Strength* (2000 CLECs vs. `$727.62B` ann. hyperscaler OCF vs. levered neoclouds)
     - (3) *Leverage & Re-Hypothecation Chain Depth* (30×+ CDO²/AIG CDS vs. bank-NBFI subscription/NAV lines + 1940 Act BDC limits + Bermuda reinsurance)
     - (4) *Credit-Rating Arbitrage & Opacity* (subprime AAA CDOs vs. hyperscaler-wrapped PLR 144A bonds + `>18%` untraced BIS debt)
     - (5) *Underlying Collateral Useful Life & Salvage Decay* (`25 yr` fiber / `30 yr` housing vs. `3–6 yr` GPUs + `15–25 yr` powered shells, anchored to `P4.15`)
     - (6) *Valuation vs. Credit-Spread Divergence* (`P4.13`: `CAPE 38.33` / Aug `41.09` vs. benign `HY OAS 355 bps`, `IG OAS 96 bps`)
     - (7) *Systemic Bank Core Buffer & Contagion Channels* (2008 undercapitalized G-SIBs vs. post-Basel III capital + indirect NBFI credit lines)
  7. **Steelmanned Counter-Evidence, Bidirectional Falsification & Scope Deferrals** (both *Why NOT 2008* and *Why NOT Benignly 2001*, exact quantitative triggers for Bull / Contained-2001 vs. Bear / 2008-Amplification, and clean deferral to `P4.17`/`P4.21`/`P4.22`).

#### [MODIFY] `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich `mech-deflation-capex-margin-squeeze` (`quantified_elasticity_or_threshold`, `counter_mechanism_notes`, `source_ids`) with `BIS 143`, `Fed FSR`, and hybrid contagion findings.
- Append Paper VIII **Finding #51** (`find-private-credit-insurer-contagion-hybrid-2001-vs-2008-test-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience`, `mech-deflation-capex-margin-squeeze`, and regimes `B`/`D`/`E`).
- Update `ATTRIBUTION.md` (BIS Bulletin 143, Fed May 2026 FSR, IMF GFSR Oct 2026, FSB NBFI, NAIC metadata-only WAF note, OWL/OBDC/APO/BX/BLK/KKR SEC filings).
- Update `AGENTS.md` §5/§6 (`34` SQL views / `35` JSON exports, Pass `4y` `11` invariants, `P4.16` quirks: BIS `/publications/bulletin-143-*` slug, Fed FSR `purpose.htm` 404, `content.naic.org` WAF-403).
- Mark **`P4.16`** as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT deal_type, deal_status, COUNT(*) AS n, ROUND(SUM(principal_or_commitment_usd_b),3) AS gross_b, ROUND(SUM(net_off_bs_contribution_usd_b),3) AS net_off_bs_b FROM v_structured_financing_audit GROUP BY 1,2 ORDER BY 1,2;"` *(verify `SUM(net_off_bs_contribution_usd_b) === 271.096` unchanged!)*
   - `bun run query "SELECT contagion_analog_classification, liquidity_mismatch_severity, COUNT(*) AS n FROM v_private_credit_contagion GROUP BY 1,2 ORDER BY 1,2;"`
   - `bun run query "SELECT COUNT(*) AS bad_channel FROM structured_financing_deals WHERE deal_type='insurer_pension_credit_channel' AND include_in_net_off_bs_sum=1;"` *(MUST equal `0`)*
   - `bun run query "SELECT COUNT(*) AS bad_2008 FROM structured_financing_deals WHERE contagion_analog_classification='historical_2008_benchmark' AND (deal_status!='historical_benchmark' OR include_in_net_off_bs_sum=1);"` *(MUST equal `0`)*
   - `bun run search "Athene"` and `bun run search "Aligned"` *(verify FTS5 indexing on new rows)*
2. **Independent Triangulation & Bidirectional Steelmanned Counter-Evidence**:
   - Cross-check `BIS Bulletin 143` insurer share (`~18%`) and `~2%` aggregate capital loss stress test against `Fed FSR May 2026` (`~$531B` nontraditional liabilities) and `APO/Athene` (`87%` surrender-charge/MVA protected, `36%` non-surrenderable reserves).
   - Cross-check `P4.15` `2.72 yr` H100 neocloud payback & CoreWeave `-57.5%..-71.3%` OD→Spot cliff against `CRWV` `$10.974B` 2027 maturity wall & `9%–15%` DDTL rates.
   - Steelman *Why NOT 2008*: closed-end/permanent capital lockups (`OWL ~85%`), surrender charges/MVAs (`Athene ~87%`), Basel III G-SIB capital buffers, zero AIG-scale naked CDS selling, hyperscaler `$727.62B` OCF.
   - Steelman *Why NOT Benignly 2001*: `>18%` untraced BIS AI debt, semi-liquid BDC redemption gating already observed in 2025–2026, dual bank-NBFI lending loops, PLR/NAIC RBC arbitrage on pre-construction assets, and correlated AI-equity + AI-credit concentration (`SPY 38.28%` top-10 + `$1.2T–$1.5T` AI debt).

---

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` with `0` validation errors).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.16): private credit, shadow banking, and pension/insurer contagion audit (2001 vs. 2008 test)" --branch auto/phases-4-8 --mode implement --unit phase_4_step_16 --step P4.16 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.16 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
