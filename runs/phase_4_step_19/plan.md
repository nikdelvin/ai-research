# Implementation Plan — `P4.19` (Compile Land-Use Laws, Zoning Moratoriums, Local Backlash, PPAs & Sovereign Campus Deals)

## Goal Description
Document verified municipal and national data-center zoning moratoriums, water/land/air-emissions community backlash, residential electricity-bill and co-located-load tariff rulings, horizon-stratified nuclear/natural-gas power purchase agreements (PPAs), and sovereign AI buildout agreements across all six required jurisdictions (`US`, `EU`, `UAE`, `SA`, `CN`, `UK`). Couple these regulatory and commercial commitments directly to `P4.03`'s `101` satellite-verified frontier campuses (`21.248 → 54.465 GW`, where only `1/101` [`dc-colossus-1`] currently carries `zoning_friction_flag = 1`) and `P4.18`'s empirical grid-queue and tariff divergence panel (`61 mo / 5.08 yr` U.S. median IR→COD, `VA` Com. `+61.8%`, `OH 2026-YTD10` `+22.0%` Ind. / `+11.9%` Res., IEA `US $50/MWh` vs. `CN $68` vs. `EU $107`, Ireland `23%` metered DC share).

Extend `PolicySocialEventSchema` strictly additively (preserving the **`55`-table `DATASET_MANIFEST`**, all `110` existing `policy_social_events`, and all `101` `data_centers` `append_only` rows byte-for-byte), expand `data/registries/orgs.yaml` (`185 → 194`), live-fetch and cache `24–32` new `metadata_only` `PrimarySource` rows under `.cache/raw/grid-land-zoning/2026-12-26/` (honest `content_sha256: null` on WAF-403 hosts; zero anti-bot bypass), append **`36` non-overlapping `append_only` rows** (`110 → 146` total, ALL `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, `hazard_class: null` protecting all `4` existing views exact), harden `validator.ts` **Pass `4p`** across all `5` `P4.19` categories plus `linked_facility_ids` deduplication, add SQLite view **#39 `v_grid_land_zoning_policy`** (**`40` JSON exports** = `39` views + `summary.json`), author the SQLite-anchored 7-section Ring 2 dossier **`content/macro/grid-land-zoning-reality.md`**, finalize `blk/energy-grid-zoning-ceilings` (removing `(pending P4.19)`), enrich `mech-spof-geopolitics-vs-defense-floor`, and append Paper VIII **Finding #54** (`find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Document verified municipal moratoriums, water/land disputes, residential electricity-bill politics, nuclear/gas PPAs, and sovereign AI buildout agreements (US, EU, UAE, Saudi, China, UK).

---

## Locked Decisions From `grill.md`
- **`P4.19-Q1` (Additive `PolicySocialEventSchema` Extensions)**: Keep `DATASET_MANIFEST.length === 55` and leave all `110` existing `policy_social_events` and `101` `data_centers` rows untouched (`append_only`, preserving `epoch-datacenters.ts` `0`-diff offline replay). Add `2` `legal_posture` enum values (`'commercial_agreement_or_mou'`, `'executive_order_or_strategy'`) and `4` nullable/defaulted structured fields (`capacity_mw`, `power_source_type`, `friction_domain`, `evidence_tier`) to `PolicySocialEventSchema` (`packages/schema/src/macro.ts`); expand `policy_social_events.searchFields.body` in `packages/schema/src/manifest.ts` with `'power_source_type'` and `'friction_domain'`.
- **`P4.19-Q2` (Five-Pillar Canonical Event Corpus: `+36` Rows → `146` Total)**: Append `36` non-overlapping `append_only` rows (`110 → 146`) to `data/macro/policy-social-events.jsonl` — ALL setting `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, and `hazard_class: null` — across `zoning_moratorium` (`7`), `community_opposition` (`6`), `grid_tariff_ruling` (`7`), horizon-stratified `energy_ppa_deal` (`8`), and `sovereign_subsidy` (`8` covering `US`, `EU`, `UAE`, `SA`, `CN`, `UK`). Enforce Tick 2 verbatim primary-source verification on every date, docket/statute ID, MW, and USD amount (honest `null` or verbatim-verified swap if unverifiable).
- **`P4.19-Q3` (Org Expansion `185 → 194` & Zero-WAF-Bypass Source Caching)**: Append `9` canonical orgs to `data/registries/orgs.yaml` (`constellation-energy`, `talen-energy`, `entergy`, `vistra`, `aep`, `kairos-power`, `x-energy`, `oklo` as `industrial_supplier`/`US` with SEC CIKs resolved from EDGAR for public issuers, plus `humain` as `sovereign`/`SA`, `sec_cik: null`), preserving all YAML comments. Reuse existing `P4.03`/`P4.10`/`P4.18` `source_id`s and cache `24–32` new `metadata_only` `PrimarySource` rows under `.cache/raw/grid-land-zoning/2026-12-26/` (real SHA-256 hashes or honest `null` on WAF-403 hosts; zero bypass, zero `404`s, zero Grade-D bare-root URLs) + `1` `PrismaScreeningLog` (`70 → 71`).
- **`P4.19-Q4` (Hardened Pass `4p` Infrastructure Guards & View `#39 v_grid_land_zoning_policy`)**: Extend `validator.ts` Pass `4p` to guard all `5` `P4.19` categories (modality/theater/hazard isolation, non-null `friction_domain` & `evidence_tier`, docket/posture on moratoriums & tariff rulings, `power_source_type` + `capacity_mw > 0` + `linked_org_ids.length >= 2` on PPAs, sovereign category/sizing checks, and `linked_facility_ids` deduplication). Add SQLite view **#39 `v_grid_land_zoning_policy`** joining `policy_social_events` + `sources` + `json_each(linked_facility_ids)` rollup over `data_centers`, bumping `viewsWritten.length`: `39 → 40` + negative Pass `4p` unit tests in `packages/cli/test/pipeline.test.ts`.
- **`P4.19-Q5` (7-Section Dossier, Blocker #8 Finalization, Mechanism Enrichment & Finding #54)**: Author `content/macro/grid-land-zoning-reality.md`, finalize `blk/energy-grid-zoning-ceilings` (removing `(pending P4.19)`, severity `4/5`), enrich `mech-spof-geopolitics-vs-defense-floor`, and append Paper VIII **Finding #54** (`find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Strict `E1–E5` Evidence Discipline**: Distinguish executed `E1`/`E3` filings/dockets/contracts (e.g., FERC `ER24-2172`, PUCO `24-0508-EL-ATA`, LPSC `U-37425`, executed nuclear PPAs) from `E2_DISCLOSED_QUALITATIVE` political/headline pledges (`$500B` U.S. Stargate, `€200B` EU InvestAI, `€109B` France Summit, `~$100B` HUMAIN roadmap). Never present announced SMRs (`2030+`) or unbinding MOUs as energized `2026` GW.
  - **Zero WAF / Cloudflare / Anti-Bot Bypass & SPDX Allowlist**: All new `PrimarySource` rows use `storage_mode: 'metadata_only'`. Never bypass Cloudflare/Akamai/JS challenges (e.g., `emp.lbl.gov`, `escholarship.org`, `ercot.com`, `eur-lex.europa.eu`); record honest `content_sha256: null` when a primary host returns `HTTP 403` and fetch official alternate mirrors (`sec.gov`, `ferc.gov`, `gov.uk`, `ec.europa.eu`, `loudoun.gov`, `ohio.gov`, `lpsc.louisiana.gov`, `whitehouse.gov`, etc.). Zero synthetic SHA-256 placeholders, zero `404` URLs, zero Grade-D bare-root URLs.
  - **Append-Only Temporal Immutability & Cross-View Isolation**: Leave all `110` existing `policy_social_events` rows and all `101` `data_centers` rows untouched. Protected views MUST stay exact: `v_copyright_litigation_timeline = 46`, `v_geopolitical_export_controls = 33`, `v_supply_chain_disasters = 21`, `v_antitrust_acquihire_rulings = 10`. Do NOT duplicate `P4.10`'s `pse-us-tx-sb6-large-load-2025`, `pse-us-tx-ercot-91gw-peak-batch-zero-2026`, `pse-ie-cso-dc-electricity-2024/2025`, `pse-nl-delta-programme-fund-gap-2026`, or `pse-us-sw-usbr-colorado-24mo-2026`.
  - **Non-Investment-Advice & Zero Ad Hominem**: Strictly academic energy-systems, land-use, and industrial-policy research. Frame community lawsuits, ratepayer interventions, and corporate PPAs neutrally via verifiable public dockets.
- **Verified Upstream Quirks (`AGENTS.md` §6)**:
  - **SEC EDGAR `User-Agent`**: Always send `User-Agent: ai-research/0.4 (nikdelvin.dev@gmail.com)` (Akamai WAF blocks parenthesized `(+https://...)` URLs).
  - **YAML Comment Preservation**: Preserve all comments in `data/registries/orgs.yaml`, `data/registries/blockers.yaml`, and `data/synthesis/mechanisms.yaml`.
  - **Tick 2 Verbatim Verification**: Do not hard-code any date, docket ID, MW figure, or USD amount from web search summaries without verifying against the cached primary source inside `.cache/raw/grid-land-zoning/2026-12-26/` (or EDGAR `10-K`/`8-K`/`20-F`).

---

## Proposed Changes

### Component 1 — Schemas, Manifest FTS5 & Schema Tests (`packages/schema`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `PolicySocialEventSchema` strictly additively:
  - Append `2` enum values to `legal_posture`:
    - `'commercial_agreement_or_mou'`
    - `'executive_order_or_strategy'`
  - Append `4` nullable/defaulted structured fields:
    - `capacity_mw: z.number().nonnegative().nullable().default(null)`
    - `power_source_type: z.enum(['grid_utility', 'nuclear_restart', 'nuclear_existing_uprate', 'nuclear_smr', 'natural_gas_grid', 'natural_gas_btm', 'renewables_storage', 'mixed_all_of_above', 'not_applicable']).nullable().default(null)`
    - `friction_domain: z.enum(['zoning_land_use', 'water_aquifer', 'air_emissions_noise', 'residential_ratepayer_tariff', 'grid_capacity_moratorium', 'co_location_interconnection', 'sovereign_permitting_fast_track', 'sovereign_compute_subsidy', 'energy_supply_ppa', 'not_applicable']).nullable().default(null)`
    - `evidence_tier: EvidenceTierSchema.nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- Expand `policy_social_events.searchFields.body` by appending `'power_source_type'` and `'friction_domain'`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive tests for the `2` new `legal_posture` values, all `4` new optional/defaulted fields, and backward compatibility of legacy `110` rows omitting them.
- Add negative tests rejecting negative `capacity_mw`, invalid `power_source_type`, invalid `friction_domain`, and invalid `evidence_tier`.
- Re-assert `DATASET_MANIFEST.length === 55`.

---

### Component 2 — Hardened Validation (`Pass 4p`), SQLite View `#39` & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Extend **Pass `4p` (`policy_social_events`)**:
  1. Reject duplicate `linked_facility_ids` entries on any `policy_social_events` row (mirroring existing `linked_chokepoint_ids` and `target_country_iso2s` dedupe checks).
  2. For `const P419_CATEGORIES = new Set(['zoning_moratorium', 'grid_tariff_ruling', 'community_opposition', 'energy_ppa_deal', 'sovereign_subsidy'])`:
     - Require `content_modality === null || content_modality === 'infrastructure_non_ip'`, `bilateral_theater === null`, and `hazard_class === null` (mechanically protecting `v_copyright_litigation_timeline = 46`, `v_geopolitical_export_controls = 33`, `v_supply_chain_disasters = 21`).
     - Require `friction_domain !== null && friction_domain !== 'not_applicable'` and `evidence_tier !== null`.
  3. For `zoning_moratorium` and `grid_tariff_ruling`: require non-null `docket_or_statute_id` and non-null `legal_posture`.
  4. For `energy_ppa_deal`: require `power_source_type !== null && power_source_type !== 'not_applicable'`, `capacity_mw !== null && capacity_mw > 0`, and `linked_org_ids.length >= 2` (buyer + energy counterparty).
  5. For `sovereign_subsidy`: require non-null `legal_posture`, `friction_domain === 'sovereign_permitting_fast_track' || friction_domain === 'sovereign_compute_subsidy'`, and when `friction_domain === 'sovereign_compute_subsidy'`, require `monetary_impact_usd_m !== null || capacity_mw !== null`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite view **#39 `v_grid_land_zoning_policy`** (incrementing `dist/views/` JSON exports `39 → 40`):
  ```sql
  CREATE VIEW v_grid_land_zoning_policy AS
  WITH fac_rollup AS (
    SELECT
      p.event_id,
      COUNT(dc.facility_id) AS linked_facility_count,
      ROUND(SUM(COALESCE(dc.power_capacity_mw, 0)) / 1000.0, 3) AS linked_facility_planned_gw
    FROM policy_social_events p, json_each(COALESCE(p.linked_facility_ids, '[]')) je
    JOIN data_centers dc ON dc.facility_id = je.value
    WHERE p.category IN ('zoning_moratorium', 'grid_tariff_ruling', 'community_opposition', 'energy_ppa_deal', 'sovereign_subsidy')
    GROUP BY p.event_id
  )
  SELECT
    p.event_id,
    p.date,
    p.country_iso2,
    p.jurisdiction,
    p.category,
    p.friction_domain,
    p.impact_direction,
    p.docket_or_statute_id,
    p.legal_posture,
    p.power_source_type,
    p.capacity_mw,
    p.monetary_impact_usd_m,
    p.evidence_tier,
    p.linked_org_ids,
    p.linked_facility_ids,
    COALESCE(f.linked_facility_count, 0) AS linked_facility_count,
    COALESCE(f.linked_facility_planned_gw, 0.0) AS linked_facility_planned_gw,
    p.summary,
    p.source_id,
    ps.title AS source_title,
    ps.canonical_url AS source_url
  FROM policy_social_events p
  JOIN sources ps ON ps.source_id = p.source_id
  LEFT JOIN fac_rollup f ON f.event_id = p.event_id
  WHERE p.category IN ('zoning_moratorium', 'grid_tariff_ruling', 'community_opposition', 'energy_ppa_deal', 'sovereign_subsidy')
  ORDER BY p.category ASC, p.date ASC, p.event_id ASC
  ```

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(39)` → `40`.
- Add negative unit tests for every new Pass `4p` rule:
  - duplicate `linked_facility_ids`;
  - non-infrastructure `content_modality`, non-null `bilateral_theater`, or non-null `hazard_class` on `P4.19` categories;
  - missing `friction_domain` / `'not_applicable'` or missing `evidence_tier`;
  - `zoning_moratorium` / `grid_tariff_ruling` missing `docket_or_statute_id` or `legal_posture`;
  - `energy_ppa_deal` missing `power_source_type`, `capacity_mw <= 0`/`null`, or `linked_org_ids.length < 2`;
  - `sovereign_subsidy` with invalid `friction_domain` or `sovereign_compute_subsidy` missing both `monetary_impact_usd_m` and `capacity_mw`.
- Add positive control assertions confirming `v_grid_land_zoning_policy` joins `data_centers` planned GW correctly.

---

### Component 3 — Canonical Data, Dossier, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`185 → 194`, Preserve All Comments)
Append `9` canonical orgs (resolving exact 10-digit SEC CIKs from EDGAR for publicly traded U.S. entities in Tick 2):
- `constellation-energy` (`industrial_supplier`, `US`, Constellation Energy Corporation — verify CIK)
- `talen-energy` (`industrial_supplier`, `US`, Talen Energy Corporation — verify CIK)
- `entergy` (`industrial_supplier`, `US`, Entergy Corporation — verify CIK)
- `vistra` (`industrial_supplier`, `US`, Vistra Corp. — verify CIK)
- `aep` (`industrial_supplier`, `US`, American Electric Power Company, Inc. — verify CIK)
- `kairos-power` (`industrial_supplier`, `US`, `sec_cik: null`, Kairos Power LLC)
- `x-energy` (`industrial_supplier`, `US`, `sec_cik: null`, X-energy Reactor Company, LLC)
- `oklo` (`industrial_supplier`, `US`, Oklo Inc. — verify CIK)
- `humain` (`sovereign`, `SA`, `sec_cik: null`, HUMAIN [Saudi PIF])

Reuse existing: `g42`, `core42`, `tii`, `mgx`, `softbank`, `crusoe`, `openai`, `oracle`, `microsoft`, `amazon`, `alphabet`, `meta-ai`, `xai`, `nvidia`, `amd`, `mistral-ai`, `huawei`, `china-mobile`, `alibaba-qwen`.

#### [MODIFY] `data/observations/sources.jsonl` & `.cache/raw/grid-land-zoning/2026-12-26/`
- Reuse existing `P4.03`/`P4.10`/`P4.18` sources where directly applicable (`src-epoch-data-centers-2026-12-26`, `src-tx-capitol-sb6-89r`, `src-ercot-peak-2026-batch-zero`, `src-cso-ie-dc-electricity-2025`, `src-usbr-colorado-river-24mo`, `src-nl-delta-fund`, `src-eia-form-861m-sales-revenue-2026`, `src-iea-electricity-2026-prices`, `src-iea-energy-and-ai-demand-2025`).
- Live-fetch, cache under `.cache/raw/grid-land-zoning/2026-12-26/`, compute SHA-256 hashes, and append **`24–32` `metadata_only` `PrimarySource` rows** spanning: Loudoun County VA, Atlanta GA, Tucson AZ, EirGrid/CRU Ireland, City of Amsterdam & Dutch national spatial policy, NAACP/SELC/Shelby County/MS environmental-justice filings, Prince William County Digital Gateway, New Carlisle IN / WI local press/gov, FERC `ER24-2172` & `EL25-49`, PJM `2025/2026` & `2026/2027` BRA reports, PUCO `24-0508-EL-ATA` / Ohio Supreme Court appeal, Georgia PSC docket, Virginia JLARC Dec 2024 report, Constellation/Talen/Kairos/X-energy/Meta-Constellation/Entergy LPSC `U-37425`/Vistra/Oklo/Crusoe filings & PRs, White House July 2025 EO, EU InvestAI `ec.europa.eu`, France AI Summit, UAE Stargate (`G42`/OpenAI), Saudi HUMAIN (`PIF`), UK `gov.uk` AI Opportunities Action Plan / AI Growth Zones (Culham), and China NDRC "East Data, West Computing". Use honest `content_sha256: null` on WAF-403 hosts; zero `404`s; zero Grade-D bare-root URLs.

#### [MODIFY] `data/macro/policy-social-events.jsonl` (`+36` Rows → `146` Total, `append_only`)
All `36` rows MUST set `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, and `hazard_class: null`. Verify every date, docket ID, MW, and USD figure verbatim in Tick 2:

| Pillar / Category | # | Proposed `event_id` | Geo / Verified `linked_facility_ids` | `friction_domain` / `power_source_type` | `capacity_mw` / Target Basis *(verify in Tick 2)* |
| :--- | :-: | :--- | :--- | :--- | :--- |
| **`zoning_moratorium` (7)** | 1 | `pse-us-va-loudoun-by-right-end-2025` | `US` / `dc-google-arcola` | `zoning_land_use` | Loudoun end of by-right zoning (`2025`, `E3`) |
| | 2 | `pse-us-va-loudoun-pause-2026` | `US` / `dc-google-arcola` | `zoning_land_use` | 12-mo pause on DC & substations (`Nov 2026`, `E3`) |
| | 3 | `pse-us-ga-atlanta-beltline-ban-2024` | `US` / `dc-microsoft-fairwater-atlanta` | `zoning_land_use` | BeltLine / transit overlay ban (`2024`, `E3`) |
| | 4 | `pse-us-az-tucson-project-blue-reject-2025` | `US` / `[]` *(site rejected)* | `water_aquifer` | `$3.6B` AWS/Beale annexation rejected (`Aug 2025`, `E3`) |
| | 5 | `pse-ie-eirgrid-cru-dublin-moratorium-2024` | `IE` / `[]` | `grid_capacity_moratorium` | Dublin connection moratorium & LEU reset (`E3`) |
| | 6 | `pse-nl-amsterdam-dc-ban-2030-2025` | `NL` / `[]` | `zoning_land_use` | Amsterdam ban extension through `2030` (`Apr 2025`, `E3`) |
| | 7 | `pse-nl-national-hyperscale-limit-2024` | `NL` / `[]` | `zoning_land_use` | National `>=70 MW / >=10 ha` clustering rule (`E3`) |
| **`community_opposition` (6)** | 8 | `pse-us-tn-xai-colossus-turbines-caa-2025` | `US` / `dc-colossus-1` | `air_emissions_noise` | Memphis/Shelby County gas-turbine CAA challenge (`E3`) |
| | 9 | `pse-us-ms-xai-southaven-permit-2026` | `US` / `dc-colossus-2` | `air_emissions_noise` | Southaven MS air-permit EJ challenge (`E3`/`E2`) |
| | 10 | `pse-us-va-pwc-digital-gateway-suit-2024` | `US` / `dc-google-bristow`, `dc-stack-infrastructure-nva02` | `zoning_land_use` | Prince William County Digital Gateway lawsuit (`E3`) |
| | 11 | `pse-us-az-tucson-water-revocation-2026` | `US` / `[]` | `water_aquifer` | Tucson May `2026` construction-water revocation (`E3`) |
| | 12 | `pse-us-in-new-carlisle-water-backlash-2025` | `US` / `dc-anthropic-amazon-new-carlisle` | `water_aquifer` | St. Joseph County aquifer & farmland dispute (`E2`/`E3`) |
| | 13 | `pse-us-wi-southeast-dc-opposition-2025` | `US` / `dc-microsoft-fairwater-wisconsin`, `dc-openai-stargate-wisconsin` | `zoning_land_use` | SE Wisconsin zoning/water/ratepayer opposition (`E2`/`E3`) |
| **`grid_tariff_ruling` (7)** | 14 | `pse-us-ferc-er24-2172-talen-aws-2024` | `US` / `dc-aws-berwick` | `co_location_interconnection` | `480 MW` Susquehanna ISA rejected 2–1 (`2024-11-01`, `E3`) |
| | 15 | `pse-us-pjm-bra-2025-2026-spike-2024` | `US` / `[]` | `residential_ratepayer_tariff` | `$28.92 → $269.92/MW-day` capacity spike (`E1`/`E3`) |
| | 16 | `pse-us-pjm-bra-2026-2027-collar-2025` | `US` / `[]` | `residential_ratepayer_tariff` | `$329.17/MW-day` Shapiro price-collar auction (`E1`/`E3`) |
| | 17 | `pse-us-oh-puco-24-0508-aep-dct-2025` | `US` / `dc-meta-prometheus` | `residential_ratepayer_tariff` | `>=85%` / `12-yr` Schedule DCT (`2025-07-09`, `E3`) |
| | 18 | `pse-us-ferc-el25-49-colocated-load-2025` | `US` / `dc-aws-berwick` | `co_location_interconnection` | Show-cause & co-located tariff order (`E3`) |
| | 19 | `pse-us-ga-psc-large-load-rule-2025` | `US` / `dc-microsoft-fairwater-atlanta` | `residential_ratepayer_tariff` | GA PSC `>=100 MW` cost-protection rule (`E3`) |
| | 20 | `pse-us-va-jlarc-ratepayer-audit-2024` | `US` / `dc-stack-infrastructure-nva02`, `dc-google-bristow` | `residential_ratepayer_tariff` | VA JLARC `2024-12-09` bill impact audit (`E1`/`E3`) |
| **`energy_ppa_deal` (8)** | 21 | `pse-us-ppa-msft-constellation-tmi-2024` | `US` / `[]` | `energy_supply_ppa` / `nuclear_restart` | `835 MW`, 20-yr Crane Clean Energy Center (`2024-09-20`) |
| | 22 | `pse-us-ppa-amzn-talen-susquehanna-2025` | `US` / `dc-aws-berwick` | `energy_supply_ppa` / `nuclear_existing_uprate` | `1,920 MW` restructured FTM PPA (`Jun 2025`) |
| | 23 | `pse-us-ppa-googl-kairos-smr-2024` | `US` / `[]` | `energy_supply_ppa` / `nuclear_smr` | `500 MW` SMR fleet target (`2024-10-14`, `2030+`) |
| | 24 | `pse-us-ppa-amzn-xenergy-smr-2024` | `US` / `[]` | `energy_supply_ppa` / `nuclear_smr` | `>5,000 MW` SMR target (`2024-10-16`, `2030+`) |
| | 25 | `pse-us-ppa-meta-constellation-clinton-2025` | `US` / `[]` | `energy_supply_ppa` / `nuclear_existing_uprate` | `1,121 MW` 20-yr Clinton IL PPA (`Jun 2025`) |
| | 26 | `pse-us-ppa-meta-entergy-lpsc-u37425-2025` | `US` / `dc-meta-hyperion` | `energy_supply_ppa` / `natural_gas_grid` | `~2,262 MW` gas plants, verify LPSC `U-37425` (`E3`) |
| | 27 | `pse-us-ppa-meta-pjm-nuclear-vistra-oklo-2026` | `US` / `dc-meta-prometheus` | `energy_supply_ppa` / `nuclear_existing_uprate` | Multi-GW nuclear expansion (`verify exact MW`, Vistra/Oklo) |
| | 28 | `pse-us-ppa-stargate-abilene-gas-2025` | `US` / `dc-openai-stargate-abilene` | `energy_supply_ppa` / `natural_gas_btm` | Crusoe/ERCOT bridging gas + grid (`verify exact MW`) |
| **`sovereign_subsidy` (8)** | 29 | `pse-us-stargate-500b-announcement-2025` | `US` / `dc-openai-stargate-abilene` | `sovereign_compute_subsidy` | `$500B` headline (`E2_DISCLOSED_QUALITATIVE`, `2025-01-21`) |
| | 30 | `pse-us-wh-eo-dc-permitting-2025` | `US` / `[]` | `sovereign_permitting_fast_track` | White House EO `>=100 MW` permitting (`2025-07-23`, `E3`) |
| | 31 | `pse-eu-investai-gigafactories-2025` | `BE` *(EU HQ)* / `[]` | `sovereign_compute_subsidy` | `€200B` / `€20B` AI Gigafactories (`2025-02-11`, `E2`) |
| | 32 | `pse-fr-paris-ai-summit-109b-2025` | `FR` / `dc-mistral-bruy-res-le-ch-tel` | `sovereign_compute_subsidy` | `€109B` France private/sovereign pledge (`2025-02-09`, `E2`) |
| | 33 | `pse-ae-stargate-uae-campus-2025` | `AE` / `dc-openai-stargate-uae` | `sovereign_compute_subsidy` | `1 GW` cluster / `5 GW` campus (`May 2025`, `g42`, `E2`) |
| | 34 | `pse-sa-pif-humain-launch-2025` | `SA` / `[]` | `sovereign_compute_subsidy` | PIF HUMAIN champion (`May 2025`, `~2.2 GW` / `$100B`? verify) |
| | 35 | `pse-gb-ai-growth-zones-culham-2025` | `GB` / `dc-google-waltham-cross` | `sovereign_permitting_fast_track` | UK *AI Opportunities Action Plan* / Culham (`2025-01-13`, `E3`) |
| | 36 | `pse-cn-ndrc-east-data-west-computing` | `CN` / `dc-china-mobile-horinger`, `dc-huawei-wuhu`, `dc-alibaba-zhangbei` | `sovereign_compute_subsidy` | 8-hub / 10-cluster green-power mandate (`PUE <= 1.25`, `E2`/`E3`) |

#### [MODIFY] `data/audits/prisma-logs.jsonl`
- Append `1` `PrismaScreeningLog` (`70 → 71`) documenting the `P4.19` municipal, PUC/FERC, corporate PPA, and 6-region sovereign screening sweep.

#### [NEW] `content/macro/grid-land-zoning-reality.md`
- 7-section SQLite-anchored Ring 2 dossier:
  1. **Executive Verdict & The `P4.03` `1/101` `zoning_friction_flag` Blind Spot** (cross-referencing `v_grid_land_zoning_policy` against `P4.03`'s `54.465 GW` planned fleet).
  2. **Municipal & National Zoning Moratoriums (`US`, `IE`, `NL`)** (Loudoun VA, Atlanta GA, Tucson AZ, Dublin/EirGrid, Amsterdam/Netherlands).
  3. **Water, Air Emissions & Community Backlash** (Memphis/Southaven xAI turbines, Prince William Digital Gateway, Tucson May 2026 water revocation, New Carlisle IN, SE Wisconsin).
  4. **Grid Tariffs, Co-Location Rules & Residential Ratepayer Politics** (FERC `ER24-2172` & `EL25-49`, PJM `$269.92 → $329.17/MW-day`, PUCO `24-0508-EL-ATA` Schedule DCT, Georgia PSC, VA JLARC — linked directly to `P4.18` EIA `VA` `+61.8%` Com. / `OH 2026-YTD10` `+22.0%` Ind. / `+11.9%` Res.).
  5. **Nuclear vs. Natural-Gas PPA Delivery-Horizon Stratification** (`2025–2027` Gas Bridges vs. `2027–2028` Nuclear Restarts/Existing vs. `2030+` Unproven SMRs; `capacity_mw` table from SQLite).
  6. **Six-Region Sovereign Campus Deal Matrix (`US`, `EU`, `UAE`, `SA`, `CN`, `UK`) & `E1–E3` Realization-Gap Audit** (headline pledge vs. energized `P4.03` GW vs. `P4.18` IEA industrial power price gap `US $50` vs. `CN $68` vs. `EU $107/MWh`).
  7. **Steelmanned Counter-Evidence, Bidirectional Falsification Thresholds & Scope Deferrals** (federal EO fast-tracking, UK AIGZs, behind-the-meter gas, Schedule DCT capital recovery, industrial-hub tax-revenue incentives; deferring macro labor/GDP series to `P4.20`).

#### [MODIFY] `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Finalize `blk/energy-grid-zoning-ceilings` in `data/registries/blockers.yaml` (remove `(pending P4.19)`, keep severity `4/5`, add verified `P4.19` metrics & `source_ids`).
- Enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` (note sovereign buildouts/fast-tracks vs. local moratorium/tariff backlash).
- Append Paper VIII **Finding #54** (`find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).
- Update `ATTRIBUTION.md`, `AGENTS.md` §5/§6 (`39` SQL views / `40` JSON exports, Pass `4p` `P4.19` guards, any newly discovered WAF/403 hosts), and mark **`P4.19`** `[x]` in `ROADMAP.md` with `2026-12-26` date and empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT category, COUNT(*) AS n, ROUND(SUM(COALESCE(capacity_mw, 0)), 1) AS total_mw FROM v_grid_land_zoning_policy GROUP BY category ORDER BY category;"` *(expect `36` total: `6`/`7`/`7`/`8`/`8`)*
   - `bun run query "SELECT 'copyright' AS v, COUNT(*) AS n FROM v_copyright_litigation_timeline UNION ALL SELECT 'geopolitics', COUNT(*) FROM v_geopolitical_export_controls UNION ALL SELECT 'disasters', COUNT(*) FROM v_supply_chain_disasters UNION ALL SELECT 'antitrust', COUNT(*) FROM v_antitrust_acquihire_rulings UNION ALL SELECT 'zoning_policy', COUNT(*) FROM v_grid_land_zoning_policy;"` *(expect `46`, `33`, `21`, `10`, `36`)*
   - `bun run query "SELECT power_source_type, COUNT(*) AS n, ROUND(SUM(capacity_mw), 1) AS mw FROM v_grid_land_zoning_policy WHERE category='energy_ppa_deal' GROUP BY power_source_type ORDER BY mw DESC;"`
   - `bun run query "SELECT country_iso2, evidence_tier, monetary_impact_usd_m, capacity_mw, linked_facility_planned_gw FROM v_grid_land_zoning_policy WHERE category='sovereign_subsidy' ORDER BY country_iso2;"`
   - `bun run query "SELECT COUNT(*) AS null_req FROM v_grid_land_zoning_policy WHERE friction_domain IS NULL OR evidence_tier IS NULL;"` *(expect `0`)*
   - `bun run search "Loudoun"`, `bun run search "Susquehanna"`, and `bun run search "HUMAIN"` *(verify FTS5 indexing)*.
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `P4.19` sovereign/nuclear headline MW against `P4.03`'s satellite-verified `data_centers` operational/planned GW and `P4.18`'s EIA/IEA tariff & queue baselines.
   - Steelman *Permitting-Acceleration / Abundance Case*: White House July 2025 EO (`>=100 MW`), UK AI Growth Zones, China West-hub siting, Schedule DCT (`>=85%` take-or-pay) neutralizing residential cross-subsidy fears, closed-loop dry cooling cutting water draw, and hyperscaler PPAs funding life-extensions of carbon-free nuclear plants.
   - Steelman *Binding Social/Grid-Friction Case*: Loudoun/Amsterdam/Dublin moratoriums hitting the highest-demand hubs, PJM `$269.92 → $329.17/MW-day` capacity inflation cascading into `OH`/`VA` residential bills, FERC `ER24-2172` blocking behind-the-meter bypass, and `2030+` SMRs arriving **2–3 GPU cycles too late** for `2026–2028` training clusters.

---

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync epoch-datacenters --offline --dry-run` *(verify `0` diffs on untouched `data_centers.jsonl`)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` with `0` validation errors).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.19): land-use laws, zoning moratoriums, ratepayer tariffs, PPAs, and sovereign campus deals" --branch auto/phases-4-8 --mode implement --unit phase_4_step_19 --step P4.19 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.19 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
