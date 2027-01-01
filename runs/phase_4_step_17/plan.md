# Implementation Plan — `P4.17` (Reverse-Acquihires, Antitrust Loopholes, SBC Dilution & Insider Secondary Cash-Outs (Governance Forensics))

## Goal Description
Audit three interlocking governance and capital-allocation structures across the AI build-out using audited SEC filings, federal/UK/EU antitrust records, and public beneficial-ownership disclosures: (1) non-M&A reverse-acquihire antitrust workarounds (IP-license + founder-hire deals across `Microsoft/Inflection`, `Amazon/Adept`, `Google/Character.AI`, `Amazon/Covariant`, `Meta/Scale AI`, `Google/Windsurf`, `NVIDIA/Groq`, and `NVIDIA/Poolside`, alongside the 2024–2026 FTC/DOJ/CMA/ECJ enforcement arc culminating in the Dec 17, 2026 FTC–DOJ Joint Policy Statement); (2) stock-based compensation (`SBC`) dilution, `RSU` net-share-settlement tax withholding burn, and the 2026 hyperscaler buyback collapse (`Alphabet`, `Meta`, `Oracle`, `Amazon` vs. `Microsoft` and `NVIDIA`) plus equity-issuance reversal (`Alphabet` `$61.933B` 9M 2026 net proceeds); and (3) private-lab secondary tender offers (`OpenAI`, `Anthropic`, `Databricks`, `CoreWeave`) paired with public-executive SEC Form 4 `Rule 10b5-1` sales anchored to `DEF 14A` beneficial-ownership retention denominators.

Extend `PolicySocialEventSchema` and `StructuredFinancingDealSchema` strictly additively (preserving the **`55`-table `DATASET_MANIFEST`**, all `100` `policy_social_events`, all `35` `structured_financing_deals`, and all `121` `corporate_financials` `append_only` rows byte-for-byte), expand `data/registries/orgs.yaml` (`179 → 185`), cache `14–18` new live-verified `metadata_only` `PrimarySource` rows (honest `content_sha256: null` on any WAF-blocked host; zero anti-bot bypass), append **`17` `append_only` governance rows** (`35 → 52` total, ALL `include_in_net_off_bs_sum: false` preserving `P4.14`'s exact **`$271.096B`** net contingent off-BS sum) and **`10` `append_only` `antitrust_merger_ruling` rows** (`100 → 110` total, ALL `content_modality: 'infrastructure_non_ip'` preserving `v_copyright_litigation_timeline` at exact **`46`** rows), harden `validator.ts` **Pass `4p`** (antitrust guards) and **Pass `4y` (`11 → 14` invariants)**, extend `v_structured_financing_audit` and add SQLite views **#35 `v_governance_forensics_sbc`** and **#36 `v_antitrust_acquihire_rulings`** (**`37` JSON exports** = `36` views + `summary.json`), author the SQLite-anchored 7-section Ring 2 dossier **`content/macro/governance-acquihires-sbc-insiders.md`**, enrich `mech-founder-concentration-governance-drift` in `data/synthesis/mechanisms.yaml`, and append Paper VIII **Finding #52** (`find-governance-forensics-acquihire-goodwill-sbc-buyback-reversal-and-insider-retention-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Audit non-M&A antitrust workarounds (IP-license + founder-hire deals: `Microsoft/Inflection`, `Amazon/Adept`, `Google/Character.AI`, `Meta/Scale`), stock-based compensation (SBC) dilution vs. buyback cash burn in SEC 10-K filings, and private-lab secondary tender offers / executive Form 4 sales to measure insider liquidity extraction vs. long-term conviction.

---

## Locked Decisions From `grill.md`
- **`P4.17-Q1` (Additive Schema Extensions on `PolicySocialEventSchema` & `StructuredFinancingDealSchema`)**: Keep `DATASET_MANIFEST.length === 55` and leave all `100` `policy_social_events`, `35` `structured_financing_deals`, and `121` `corporate_financials` rows untouched (`append_only`). Add `'antitrust_merger_ruling'` to `PolicySocialEventSchema.category` and `'agency_inquiry_or_clearance'` to `PolicySocialEventSchema.legal_posture`. Add `2` `deal_type` enums (`'reverse_acquihire_license_hire'`, `'secondary_tender_or_insider_liquidity'`), `5` `gaap_accounting_mechanism` enums (`'ASC_805_goodwill_workforce_acquihire'`, `'ASC_321_non_voting_minority_stake'`, `'HSR_7A_non_exclusive_license_carveout'`, `'ASC_718_sbc_tender_liquidity'`, `'SEC_rule_10b5_1_insider_disposition'`), and `5` nullable/defaulted governance fields (`governance_workaround_type`, `goodwill_recognized_usd_b`, `hsr_notified_flag`, `insider_retention_pct`, `regulatory_review_status`) to `StructuredFinancingDealSchema`; expand `structured_financing_deals.searchFields.body` in `packages/schema/src/manifest.ts` with `'governance_workaround_type'`, `'hsr_notified_flag'`, and `'regulatory_review_status'`.
- **`P4.17-Q2` (Canonical Governance Corpus: `+17` Deals [`35 → 52`] & `+10` Antitrust Events [`100 → 110`])**: Append `17` `append_only` rows to `data/macro/structured-financing-deals.jsonl` (ALL `include_in_net_off_bs_sum: false` preserving `P4.14`'s exact `$271.096B`): `8` `reverse_acquihire_license_hire`, `4` private/pre-IPO/IPO `secondary_tender_or_insider_liquidity`, and `5` public-executive `form4_10b5_1_executive_sale` rows. Append `10` `append_only` `antitrust_merger_ruling` rows to `data/macro/policy-social-events.jsonl` (ALL `content_modality: 'infrastructure_non_ip'` preserving `v_copyright_litigation_timeline` at exact `46` rows).
- **`P4.17-Q3` (SBC Dilution vs. Buyback Cash-Burn Methodology)**: Keep all `121` `corporate_financials` rows and `sec-edgar.ts` untouched (`0`-diff offline replay preserved). Compute derived ratios inside SQLite view **#35 `v_governance_forensics_sbc`**, and triangulate exact `WeightedAverageNumberOfDilutedSharesOutstanding`, `PaymentsRelatedToTaxWithholdingForShareBasedCompensation`, and Alphabet's `$61.933B` 9M 2026 equity issuance verbatim from cached `P4.12` SEC `companyfacts` JSONs and `10-Q` HTMLs inside `content/macro/governance-acquihires-sbc-insiders.md`.
- **`P4.17-Q4` (Org Expansion `179 → 185`, Live-Cached Zero-WAF-Bypass Sources & Goldwater-Rule Form 4 Discipline)**: Append `6` canonical orgs to `data/registries/orgs.yaml` (`adept-ai`, `scale-ai`, `windsurf`, `groq`, `poolside`, `covariant`, preserving YAML comments); reuse `P4.12`/`P4.14` SEC `source_id`s; cache `14–18` new `metadata_only` `PrimarySource` rows under `.cache/raw/governance-forensics/2026-12-26/` with real SHA-256 hashes (honest `null` on WAF-blocked hosts; zero WAF bypass on `justice.gov` / `eur-lex`); append `1` `PrismaScreeningLog`; pair every Form 4 sale total with `Rule 10b5-1` flag and `DEF 14A` `insider_retention_pct` denominator.
- **`P4.17-Q5` (Hardened Pass `4p` & Pass `4y` [`11 → 14`], Views #35 & #36 [`37` Exports], Mechanism Enrichment & Paper VIII Finding #52)**: Harden `validator.ts` Pass `4p` with `antitrust_merger_ruling` guards and append Pass `4y` invariants `#12–#14` (+ negative tests in `pipeline.test.ts`); extend `v_structured_financing_audit` and add SQLite views **#35 `v_governance_forensics_sbc`** & **#36 `v_antitrust_acquihire_rulings`** (`viewsWritten.length`: `35 → 37`); author 7-section dossier `content/macro/governance-acquihires-sbc-insiders.md`, enrich `mech-founder-concentration-governance-drift`, and append Paper VIII **Finding #52** (`find-governance-forensics-acquihire-goodwill-sbc-buyback-reversal-and-insider-retention-2026`, `E1_DISCLOSED_EXACT`).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice, Goldwater Rule & Zero Ad Hominem**: Strictly academic economic and corporate-governance research anchored in audited public filings (`SEC EDGAR`) and official competition-authority records (`FTC`, `UK CMA`, `EU ECJ`). For every public executive Form 4 sale, report the **exact `Rule 10b5-1` plan flag** alongside **post-sale `DEF 14A` beneficial-ownership retention (`insider_retention_pct`)** — zero psychological speculation or editorializing.
  - **SPDX Snapshot Allowlist & Zero WAF/Anti-Bot Bypass**: All new `PrimarySource` rows use `storage_mode: 'metadata_only'`. **`justice.gov`** returns `Challenge Validation` WAF and **`eur-lex.europa.eu`** returns `HTTP 202` JS challenge — NEVER bypass; use verified `HTTP 200` mirrors (`ftc.gov` Joint Policy Statement and `curia.europa.eu` `cp240128en.pdf`) and record honest `content_sha256: null` if any secondary host blocks automated access. Zero `404` URLs.
  - **Append-Only Temporal Immutability**: `structured_financing_deals` (`35` rows untouched), `policy_social_events` (`100` rows untouched), `corporate_financials` (`121` rows untouched), `prisma_logs`, and `synthesis_findings` are `append_only`. Preserve exact `$271.096B` `P4.14` net off-BS contingent sum and exact `46`-row `v_copyright_litigation_timeline`.
- **Verified Upstream Quirks (`AGENTS.md` §6 + Tick 1 Probes)**:
  1. **SEC EDGAR `User-Agent`**: Always send `User-Agent: ai-research/0.4 (nikdelvin.dev@gmail.com)`.
  2. **UK CMA URL Slug Quirk**: `microsoft-slash-inflection-inquiry` returns `404`; the live `HTTP 200` slug (verified via GOV.UK Search API) is **`microsoft-slash-inflection-ai-inquiry`**. Verified companion `HTTP 200` slugs: `amazon-slash-anthropic-partnership-merger-inquiry`, `alphabet-inc-google-llc-slash-anthropic-merger-inquiry`, `microsoft-slash-mistral-ai-partnership-merger-inquiry`.
  3. **FTC `HTTP 200` URLs Verified**:
     - `2026-12-17` Joint Policy Statement: `https://www.ftc.gov/news-events/news/press-releases/2026/12/ftc-doj-issue-antitrust-policy-statement-reverse-acquihires`
     - `2025-01-17` Section 6(b) Staff Report: `https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-issues-staff-report-ai-partnerships-investments-study` & PDF `https://www.ftc.gov/system/files/ftc_gov/pdf/p246201_aipartnerships6breport_redacted_0.pdf`
     - `2024-10-10` HSR Premerger Form Final Rule: `https://www.ftc.gov/news-events/news/press-releases/2024/10/ftc-finalizes-changes-premerger-notification-form`
  4. **EU ECJ *Illumina/Grail* (`C-611/22 P`)**: `https://curia.europa.eu/site/upload/docs/application/pdf/2024-09/cp240128en.pdf` (`HTTP 200`, `application/pdf`).
  5. **Tick 2 Verbatim-Verification Rule (Zero Guessing)**:
     - Resolve **Safra Catz's** exact reporting-owner CIK directly from Oracle `0001341439` Form 4 XML filings (do NOT reuse `0001182150`, which belongs to `DRAGON COEUR LLC II L`).
     - Extract exact Form 4 XML sales totals (code `S`, dates, `10b5-1` checkbox `<affTenB5One>`) and `2026 DEF 14A` post-sale beneficial ownership percentages for **Jensen Huang**, **Mark Zuckerberg**, **Jeff Bezos**, **Safra Catz** (plus contrast with **Larry Ellison**'s retention), and **Satya Nadella**.
     - Verify exact June 2025 tender-offer wording & share/dollar figures from cached `anthropic-424b4-2026.htm`, exact Dec 2023 `41M` / Oct 2024 `14M` tender prices from cached `crwv-10k-fy2025.htm`, and live-verified primary/credible sources for `Microsoft/Inflection`, `Amazon/Adept`, `Google/Character.AI`, `Amazon/Covariant`, `Google/Windsurf`, `OpenAI` tenders (`2024–2026`), and `Databricks` tenders (`2024–2026`). Record honest `null` rather than guessing any undisclosed figure.
  6. **YAML Comment Preservation**: Preserve all comments in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Schemas, Manifest FTS5 & Schema Tests (`packages/schema`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `PolicySocialEventSchema` strictly additively:
  - Append `'antitrust_merger_ruling'` to `category` enum.
  - Append `'agency_inquiry_or_clearance'` to `legal_posture` enum.
- Extend `StructuredFinancingDealSchema` strictly additively:
  - Append `2` enum values to `deal_type`:
    - `'reverse_acquihire_license_hire'`
    - `'secondary_tender_or_insider_liquidity'`
  - Append `5` enum values to `gaap_accounting_mechanism`:
    - `'ASC_805_goodwill_workforce_acquihire'`
    - `'ASC_321_non_voting_minority_stake'`
    - `'HSR_7A_non_exclusive_license_carveout'`
    - `'ASC_718_sbc_tender_liquidity'`
    - `'SEC_rule_10b5_1_insider_disposition'`
  - Append `5` nullable/defaulted governance fields:
    - `governance_workaround_type: z.enum(['ip_license_plus_hire', 'minority_non_voting_stake_plus_hire', 'private_employee_tender_offer', 'ipo_selling_stockholder_secondary', 'form4_10b5_1_executive_sale', 'not_applicable']).default('not_applicable')`
    - `goodwill_recognized_usd_b: z.number().nonnegative().nullable().default(null)`
    - `hsr_notified_flag: z.enum(['yes', 'no_unreported', 'exempt_statutory', 'under_review', 'not_applicable']).default('not_applicable')`
    - `insider_retention_pct: z.number().min(0).max(100).nullable().default(null)`
    - `regulatory_review_status: z.enum(['cleared_no_jurisdiction', 'cleared_phase_1', 'inquiry_or_investigation', 'policy_statement_tightened', 'unreviewed', 'not_applicable']).default('not_applicable')`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- Expand `structured_financing_deals.searchFields.body` by appending: `'governance_workaround_type'`, `'hsr_notified_flag'`, `'regulatory_review_status'`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive tests for `PolicySocialEventSchema` (`antitrust_merger_ruling`, `agency_inquiry_or_clearance`), extended `StructuredFinancingDealSchema` (both new `deal_type`s, all `5` new GAAP/reg enums, all `5` new governance fields, backward compatibility of legacy `35` rows omitting defaulted fields), and `DATASET_MANIFEST.length === 55`.
- Add negative tests rejecting invalid `governance_workaround_type`, negative `goodwill_recognized_usd_b`, `insider_retention_pct > 100`, invalid `hsr_notified_flag`, and invalid `regulatory_review_status`.

---

### Component 2 — Hardened Validation (`Pass 4p` + `Pass 4y` `#12–#14`), SQLite Views #35–#36 & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- **Pass `4p` (`policy_social_events`)**: Add `category === 'antitrust_merger_ruling'` invariants:
  - Requires non-null `docket_or_statute_id` AND non-null `legal_posture`.
  - Requires `linked_org_ids.length >= 1`.
  - Requires `content_modality === null || content_modality === 'infrastructure_non_ip'` (mechanically protecting `v_copyright_litigation_timeline` at `46` rows).
- **Pass `4y` (`structured_financing_deals`, `11 → 14` invariants)**: Keep `#1–#11` intact and append `#12–#14`:
  - **#12 (Governance Anti-Double-Counting)**: `deal_type === 'reverse_acquihire_license_hire'` or `'secondary_tender_or_insider_liquidity'` MUST have `include_in_net_off_bs_sum === false`.
  - **#13 (Reverse-Acquihire Completeness & Goodwill Bound)**: `deal_type === 'reverse_acquihire_license_hire'` requires `governance_workaround_type !== 'not_applicable'`, `hsr_notified_flag !== 'not_applicable'`, `regulatory_review_status !== 'not_applicable'`, `counterparty_org_ids.length >= 1`, and if `goodwill_recognized_usd_b !== null`, `goodwill_recognized_usd_b <= principal_or_commitment_usd_b + 0.01`.
  - **#14 (Insider-Liquidity Completeness & Retention Denominator)**: `deal_type === 'secondary_tender_or_insider_liquidity'` requires `governance_workaround_type !== 'not_applicable'`, and when `governance_workaround_type === 'form4_10b5_1_executive_sale'`, requires non-null `insider_retention_pct`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Extend existing view **`v_structured_financing_audit`** by appending `d.governance_workaround_type`, `d.goodwill_recognized_usd_b`, `d.hsr_notified_flag`, `d.insider_retention_pct`, `d.regulatory_review_status` (preserving all existing column names/types).
- Add SQLite view **#35 `v_governance_forensics_sbc`**:
  - Select from `corporate_financials cf JOIN orgs o ON o.id = cf.org_id JOIN sources ps ON ps.source_id = cf.source_id`:
    - `cf.snapshot_id`, `cf.org_id`, `o.name AS org_name`, `cf.fiscal_period`, `cf.period_kind`, `cf.period_end_date`, `cf.filing_type`, `cf.sec_accession_number`, `cf.total_revenue_usd_b`, `cf.operating_cash_flow_usd_b`, `cf.capex_usd_b`, `cf.free_cash_flow_usd_b`, `cf.stock_based_compensation_usd_b`, `cf.share_repurchases_usd_b`,
    - `CASE WHEN cf.total_revenue_usd_b > 0 AND cf.stock_based_compensation_usd_b IS NOT NULL THEN ROUND(100.0 * cf.stock_based_compensation_usd_b / cf.total_revenue_usd_b, 2) END AS sbc_pct_of_revenue`,
    - `CASE WHEN cf.operating_cash_flow_usd_b > 0 AND cf.stock_based_compensation_usd_b IS NOT NULL THEN ROUND(100.0 * cf.stock_based_compensation_usd_b / cf.operating_cash_flow_usd_b, 2) END AS sbc_pct_of_ocf`,
    - `CASE WHEN cf.free_cash_flow_usd_b IS NOT NULL AND cf.stock_based_compensation_usd_b IS NOT NULL THEN ROUND(cf.free_cash_flow_usd_b - cf.stock_based_compensation_usd_b, 3) END AS sbc_adjusted_fcf_usd_b`,
    - `CASE WHEN cf.share_repurchases_usd_b IS NOT NULL AND cf.stock_based_compensation_usd_b IS NOT NULL THEN ROUND(cf.share_repurchases_usd_b - cf.stock_based_compensation_usd_b, 3) END AS buybacks_minus_sbc_usd_b`,
    - `CASE WHEN cf.stock_based_compensation_usd_b > 0 AND cf.share_repurchases_usd_b IS NOT NULL THEN ROUND(cf.share_repurchases_usd_b / cf.stock_based_compensation_usd_b, 2) END AS buyback_to_sbc_ratio`,
    - `cf.source_id`, `ps.canonical_url AS source_url`.
  - Order by `cf.org_id ASC, cf.period_kind ASC, cf.period_end_date ASC`.
- Add SQLite view **#36 `v_antitrust_acquihire_rulings`**:
  - Select `p.event_id`, `p.date`, `p.country_iso2`, `p.jurisdiction`, `p.impact_direction`, `p.docket_or_statute_id`, `p.legal_posture`, `p.linked_org_ids`, `p.monetary_impact_usd_m`, `p.summary`, `p.source_id`, `ps.title AS source_title`, `ps.canonical_url AS source_url` from `policy_social_events p JOIN sources ps ON ps.source_id = p.source_id WHERE p.category = 'antitrust_merger_ruling' ORDER BY p.date ASC, p.event_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(35)` → `37`.
- Add negative unit tests for Pass `4p` `antitrust_merger_ruling` (missing docket/posture, empty `linked_org_ids`, non-infrastructure `content_modality` leak).
- Add negative unit tests for Pass `4y` **`#12–#14`** (`include_in_net_off_bs_sum: true` on `reverse_acquihire_license_hire`, goodwill exceeding total consideration, missing `hsr_notified_flag`/`regulatory_review_status`/`counterparty_org_ids`, and `form4_10b5_1_executive_sale` with `insider_retention_pct: null`), plus valid control rows passing all `14` Pass `4y` invariants.

---

### Component 3 — Canonical Data, Dossier, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`179 → 185`, Preserve All Comments)
Append `6` verified canonical orgs:
- `adept-ai` (`frontier_lab`, `US`, `sec_cik: null`, Adept AI Labs, Inc.)
- `scale-ai` (`data_provider`, `US`, `sec_cik: null`, Scale AI, Inc.)
- `windsurf` (`frontier_lab`, `US`, `sec_cik: null`, Windsurf / Exafunction, Inc. [formerly Codeium])
- `groq` (`chipmaker`, `US`, `sec_cik: null`, Groq, Inc.)
- `poolside` (`frontier_lab`, `US`, `sec_cik: null`, Poolside, Inc.)
- `covariant` (`robotics_oem`, `US`, `sec_cik: null`, Covariant.ai, Inc.)

#### [MODIFY] `data/observations/sources.jsonl` & `.cache/raw/governance-forensics/2026-12-26/`
- **Reuse existing `source_id`s**: `src-nvidia-10k-fy2026`, `src-nvidia-10q-q3-fy2027`, `src-meta-ai-10k-fy2025`, `src-meta-ai-10q-q3-fy2026`, `src-alphabet-10k-fy2025`, `src-alphabet-10q-q3-fy2026`, `src-amazon-10k-fy2025`, `src-amazon-10q-q3-fy2026`, `src-microsoft-10k-fy2026`, `src-microsoft-10q-q1-fy2027`, `src-oracle-10k-fy2026`, `src-oracle-10q-q2-fy2027`, `src-anthropic-424b4-2026`, `src-coreweave-10k-fy2025`.
- **Fetch, cache under `.cache/raw/governance-forensics/2026-12-26/`, SHA-256 hash, and append `14–18` `metadata_only` `PrimarySource` rows**:
  1. `src-ftc-doj-reverse-acquihire-policy-2026` — FTC–DOJ Joint Policy Statement press release (`2026-12-17`, `HTTP 200`).
  2. `src-ftc-6b-ai-partnerships-report-2025` — FTC Section 6(b) Staff Report PR (`2025-01-17`, `HTTP 200`).
  3. `src-ftc-6b-ai-partnerships-pdf-2025` — FTC Section 6(b) Staff Report redacted PDF (`HTTP 200`).
  4. `src-ftc-hsr-final-rule-2024` — FTC Final Premerger Notification Form Rule (`2024-10-10`, `HTTP 200`).
  5. `src-cma-microsoft-inflection-2024` — UK CMA *Microsoft / Inflection AI* inquiry (`HTTP 200`).
  6. `src-cma-amazon-anthropic-2024` — UK CMA *Amazon / Anthropic* partnership inquiry (`HTTP 200`).
  7. `src-cma-alphabet-anthropic-2024` — UK CMA *Alphabet / Anthropic* inquiry (`HTTP 200`).
  8. `src-cma-microsoft-mistral-2024` — UK CMA *Microsoft / Mistral AI* inquiry (`HTTP 200`).
  9. `src-ecj-illumina-grail-c611-22p-2024` — EU Curia Press Release No. 128/24 PDF (`C-611/22 P`, `2024-09-03`, `HTTP 200`).
  10. `src-nvda-def14a-2026`, `src-meta-def14a-2026`, `src-amzn-def14a-2026`, `src-googl-def14a-2026`, `src-msft-def14a-2026`, `src-orcl-def14a-2026`, `src-crwv-def14a-2026` — `2026 DEF 14A` proxy statements (for exact post-sale beneficial ownership retention `%` & dual-class voting power).
  11. `src-sec-form4-ai-executives-2024-2026` (or per-executive Form 4 index JSON cached per CIK) — SEC EDGAR Form 4 XML archive for Huang, Zuckerberg, Bezos, Catz (resolved CIK), and Nadella.
  12. Live-verified primary announcements / blog posts for `Microsoft/Inflection`, `Amazon/Adept`, `Google/Character.AI`, `Amazon/Covariant`, `Google/Windsurf`, `OpenAI` tenders, and `Databricks` Series L/M tenders (honest `content_sha256: null` on any WAF-blocked host; zero `404` URLs!).

#### [MODIFY] `data/macro/structured-financing-deals.jsonl` (`+17` Rows → `52` Total, `append_only`, ALL `include_in_net_off_bs_sum: false`)
| # | `deal_id` | `deal_type` | Sponsor → Counterparty IDs | Workaround Type | Headline `$B` *(verify verbatim in Tick 2)* | Goodwill `$B` / Retention `%` |
| :-: | :--- | :--- | :--- | :--- | ---: | :--- |
| 36 | `deal-acq-msft-inflection-2024` | `reverse_acquihire_license_hire` | `microsoft` → `inflection-ai` | `ip_license_plus_hire` | `0.650` *(verify MSFT FY24 10-K/CMA)* | *verify / `null`* |
| 37 | `deal-acq-amzn-adept-2024` | `reverse_acquihire_license_hire` | `amazon` → `adept-ai` | `ip_license_plus_hire` | *verify AMZN 10-K/press* | *verify / `null`* |
| 38 | `deal-acq-googl-character-ai-2024` | `reverse_acquihire_license_hire` | `alphabet` → `character-ai` | `ip_license_plus_hire` | *verify GOOGL 10-K/press (`~$2.7B`)* | *verify / `null`* |
| 39 | `deal-acq-amzn-covariant-2024` | `reverse_acquihire_license_hire` | `amazon` → `covariant` | `ip_license_plus_hire` | *verify press/10-K* | *verify / `null`* |
| 40 | `deal-acq-meta-scale-ai-2025` | `reverse_acquihire_license_hire` | `meta-ai` → `scale-ai` | `minority_non_voting_stake_plus_hire` | `13.800` *(META FY25 10-K `ASC 321`)* | `null` (`ASC 321`) |
| 41 | `deal-acq-googl-windsurf-2025` | `reverse_acquihire_license_hire` | `alphabet` → `windsurf` | `ip_license_plus_hire` | *verify `$2.4B` primary/press* | *verify / `null`* |
| 42 | `deal-acq-nvda-groq-2025` | `reverse_acquihire_license_hire` | `nvidia` → `groq` | `ip_license_plus_hire` | `17.000` *(NVDA FY26 10-K Note 2)* | **`14.400`** (`84.7%`) |
| 43 | `deal-acq-nvda-poolside-2026` | `reverse_acquihire_license_hire` | `nvidia` → `poolside` | `ip_license_plus_hire` | `6.600` *(NVDA Q3 FY27 10-Q Note 15)* | **`5.300`** (`80.3%`) |
| 44 | `deal-liq-openai-employee-tenders-2024-2026` | `secondary_tender_or_insider_liquidity` | `openai` → `openai` | `private_employee_tender_offer` | *verify `$1.5B + $6.6B + $7.0B = $15.1B`* | `null` |
| 45 | `deal-liq-anthropic-tender-ipo-secondary-2025-2026` | `secondary_tender_or_insider_liquidity` | `anthropic` → `anthropic` | `ipo_selling_stockholder_secondary` | `1.950` *(424B4 selling sh. + note Jun 25 tender)* | `null` |
| 46 | `deal-liq-databricks-structured-tenders-2024-2026` | `secondary_tender_or_insider_liquidity` | `databricks` → `databricks` | `private_employee_tender_offer` | *verify exact tender `$B` from Databricks PR* | `null` |
| 47 | `deal-liq-coreweave-preipo-tenders-2023-2024` | `secondary_tender_or_insider_liquidity` | `coreweave` → `coreweave` | `private_employee_tender_offer` | *verify `41M + 14M` sh. `$B` in CRWV 10-K* | `null` |
| 48 | `deal-f4-nvda-jensen-huang-2024-2026` | `secondary_tender_or_insider_liquidity` | `nvidia` → `nvidia` | `form4_10b5_1_executive_sale` | *exact Form 4 XML `$B`* | *exact DEF 14A `%`* |
| 49 | `deal-f4-meta-mark-zuckerberg-2024-2026` | `secondary_tender_or_insider_liquidity` | `meta-ai` → `meta-ai` | `form4_10b5_1_executive_sale` | *exact Form 4 XML `$B`* | *exact DEF 14A `%`* |
| 50 | `deal-f4-amzn-jeff-bezos-2024-2026` | `secondary_tender_or_insider_liquidity` | `amazon` → `amazon` | `form4_10b5_1_executive_sale` | *exact Form 4 XML `$B`* | *exact DEF 14A `%`* |
| 51 | `deal-f4-orcl-safra-catz-2024-2026` | `secondary_tender_or_insider_liquidity` | `oracle` → `oracle` | `form4_10b5_1_executive_sale` | *exact Form 4 XML `$B`* | *exact DEF 14A `%`* |
| 52 | `deal-f4-msft-satya-nadella-2024-2026` | `secondary_tender_or_insider_liquidity` | `microsoft` → `microsoft` | `form4_10b5_1_executive_sale` | *exact Form 4 XML `$B`* | *exact DEF 14A `%`* |

#### [MODIFY] `data/macro/policy-social-events.jsonl` (`+10` Rows → `110` Total, `append_only`, ALL `category: 'antitrust_merger_ruling'`, `content_modality: 'infrastructure_non_ip'`)
1. `pse-us-ftc-6b-ai-inquiry-launch-2024` (`2024-01-25`, US, FTC §6(b) launch)
2. `pse-uk-cma-msft-inflection-clearance-2024` (`2024-09-04`, GB, CMA *Microsoft/Inflection* Phase 1 clearance — confirm exact decision date on cached GOV.UK page)
3. `pse-eu-ecj-illumina-grail-c611-2024` (`2024-09-03`, EU, ECJ `C-611/22 P` Art. 22 below-threshold referral limits)
4. `pse-uk-cma-amzn-anthropic-clearance-2024` (`2024-09-27`, GB, verify exact date on cached GOV.UK page)
5. `pse-us-ftc-hsr-final-rule-2024` (`2024-10-10`, US, expanded Premerger Notification Form)
6. `pse-uk-cma-googl-anthropic-clearance-2024` (`2024-11-19`, GB, verify exact date on cached GOV.UK page)
7. `pse-uk-cma-msft-mistral-clearance-2024` (`2024-05-17`, GB, verify exact date on cached GOV.UK page)
8. `pse-us-ftc-6b-ai-partnerships-report-2025` (`2025-01-17`, US, redacted §6(b) Staff Report)
9. `pse-us-ftc-doj-reverse-acquihire-inquiry-wave-2025-2026` *(anchor strictly on an exact verifiable agency action/filing date in 2025–2026 — e.g. Senate inquiry / FTC comment / CMA DMCCA — NOT an unverified rumor)*
10. `pse-us-ftc-doj-reverse-acquihire-joint-policy-2026` (`2026-12-17`, US, FTC–DOJ Joint Policy Statement declaring reverse acquihires reportable asset acquisitions under Clayton Act §7 & HSR §7A)

#### [MODIFY] `data/audits/prisma-logs.jsonl`
- Append `1` `PrismaScreeningLog` documenting the `P4.17` SEC `10-K`/`10-Q`/`DEF 14A`/Form 4, FTC, UK CMA, and EU ECJ screening sweep.

#### [NEW] `content/macro/governance-acquihires-sbc-insiders.md`
- 7-section SQLite-anchored Ring 2 empirical dossier (with explicit Academic Non-Investment-Advice & Goldwater-Rule Compliance notice):
  1. **Executive Verdict & Governance-Forensics Taxonomy** (`$271.096B` `P4.14` off-BS sum and `46` copyright rulings preserved exact).
  2. **The Reverse-Acquihire Wave & The `ASC 805` Goodwill Smoking Gun** (all `8` deals: `$14.4B` / `84.7%` Groq goodwill + `$5.3B` / `80.3%` Poolside goodwill vs. Meta `ASC 321` `$13.80B` Scale AI non-voting stake vs. NVIDIA's Sept 2026 `$11.9B` traditional Hugging Face M&A).
  3. **Trans-Atlantic Antitrust Loophole & Closure Arc (`2024–2026`)** (FTC §6(b), UK CMA `4` inquiries, EU ECJ *Illumina/Grail* `C-611/22 P`, and the Dec 17, 2026 FTC–DOJ Joint Policy Statement closing HSR §7A carveouts).
  4. **SEC `10-K`/`10-Q` SBC Dilution, RSU Tax-Withholding Burn & The 2026 CapEx Buyback Collapse** (full SQLite table from `v_governance_forensics_sbc` + XBRL `WeightedAverageNumberOfDilutedSharesOutstanding` + `RSU` tax withholding + Alphabet `$61.933B` 9M 2026 equity issuance vs. NVIDIA `$61.166B` 9M FY27 buyback counter-trend).
  5. **Private-Lab Secondary Tender Offers & Governance Polarity** (`OpenAI`, `Databricks`, `CoreWeave` 10-vote Class B vs. `Anthropic` Delaware PBC / `LTBT` `Class T` & `$1.950B` IPO secondary cash-out).
  6. **Public-Executive SEC Form 4 Sales vs. Beneficial-Ownership Retention (`Rule 10b5-1` + `DEF 14A`)** (strict numerator + denominator table for Huang, Zuckerberg, Bezos, Catz vs. Ellison contrast, and Nadella — zero psychological speculation).
  7. **Steelmanned Counter-Evidence, Bidirectional Falsification Thresholds & Scope Deferrals** (balanced pro-innovation/talent-alignment vs. HSR-evasion/dilution-extraction analysis; falsification triggers for `2027–2029`; clean deferrals to `P4.21`, `P4.22`, and Phase 6 `Ring 3B`).

#### [MODIFY] `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Enrich `mech-founder-concentration-governance-drift` (`quantified_elasticity_or_threshold`, `counter_mechanism_notes`, `source_ids`) with `ASC 805` goodwill ratios, `2026` buyback collapse / Alphabet equity issuance, Dec 17 2026 FTC–DOJ Policy Statement, and Form 4 retention data.
- Append Paper VIII **Finding #52** (`find-governance-forensics-acquihire-goodwill-sbc-buyback-reversal-and-insider-retention-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience`, `mech-founder-concentration-governance-drift`, and regimes `B`/`D`/`E`).
- Update `ATTRIBUTION.md` (FTC, UK CMA, EU Curia, SEC `DEF 14A`/Form 4).
- Update `AGENTS.md` §5/§6 (`36` SQL views / `37` JSON exports, Pass `4p` antitrust & Pass `4y` `14` invariants, `P4.17` quirks: CMA `-ai-inquiry` slug, `justice.gov` WAF, `eur-lex` `HTTP 202`, Oracle Catz CIK).
- Mark **`P4.17`** as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT ROUND(SUM(net_off_bs_contribution_usd_b), 3) AS net_off_bs_b FROM v_structured_financing_audit;"` *(MUST equal `271.096` unchanged!)*
   - `bun run query "SELECT COUNT(*) AS copyright_rows FROM v_copyright_litigation_timeline;"` *(MUST equal `46` unchanged!)*
   - `bun run query "SELECT COUNT(*) AS antitrust_rows FROM v_antitrust_acquihire_rulings;"` *(MUST equal `10`)*
   - `bun run query "SELECT org_id, fiscal_period, total_revenue_usd_b, free_cash_flow_usd_b, stock_based_compensation_usd_b, share_repurchases_usd_b, sbc_adjusted_fcf_usd_b, buyback_to_sbc_ratio FROM v_governance_forensics_sbc WHERE period_kind='annual' AND fiscal_period IN ('FY2024','FY2025','FY2026') ORDER BY org_id, fiscal_period;"`
   - `bun run query "SELECT COUNT(*) AS bad_gov FROM structured_financing_deals WHERE deal_type IN ('reverse_acquihire_license_hire','secondary_tender_or_insider_liquidity') AND include_in_net_off_bs_sum=1;"` *(MUST equal `0`)*
   - `bun run search "Groq"`, `bun run search "Poolside"`, and `bun run search "Reverse Acquihire"` *(verify FTS5 indexing)*.
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `ASC 805` goodwill shares (`84.7%` Groq, `80.3%` Poolside) against the Dec 17, 2026 FTC–DOJ Policy Statement criteria and NVIDIA's traditional Sept 2026 Hugging Face M&A (`$11.9B`, Note 16).
   - Cross-check `v_governance_forensics_sbc` annual & 9M 2026 SBC/buybacks against `companyfacts` diluted-share trajectories and `RSU` tax-withholding cash burn (`GOOGL`, `META`, `NVDA`, `MSFT`, `AMZN`, `ORCL`).
   - Steelman *Benign / Pro-Innovation Defense*: non-exclusive IP licenses keep startups alive for residual investors vs. distress liquidation; RSU SBC retains scarce frontier researchers; `10b5-1` sales fund philanthropy/diversification while leaving founder alignment overwhelmingly intact; structured private tenders reduce premature-IPO distortion.
   - Steelman *Adverse / Governance-Extraction Critique*: `>80%` `ASC 805` goodwill demonstrates substantive asset acquisitions structured outside HSR §7A; 2026 buyback halts (`$0` at `GOOGL`/`META`/`ORCL`/`AMZN`) + `$61.933B` Alphabet equity issuance expose structural SBC dilution masked during the 2021–2024 low-CapEx era; multi-billion private tenders transfer late-cycle valuation risk before public S-1 discipline; 10-vote Class B shares insulate insiders from shareholder CapEx scrutiny.

---

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` with `0` validation errors).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.17): reverse-acquihires, antitrust loopholes, SBC dilution, and insider liquidity forensics" --branch auto/phases-4-8 --mode implement --unit phase_4_step_17 --step P4.17 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.17 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
