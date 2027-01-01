# Audited Public SaaS Panel (`40` Issuers + `3` Pivot Series + `3` Cohorts) & Post-AI Archetypes Catalog (`9/9`) (`Ring 2D · Paper XI`)

> **Compliance Banner — Academic Non-Investment-Advice, Anti-Survivorship, Single-Issuer `PLTR` Isolation & Zero Scalar Pooling (`SPEC.md` §4.3C & §9.8, `AGENTS.md` §4)**
>
> - **Academic Research / Non-Investment-Advice**: Every SEC EDGAR XBRL row, valuation multiple, CAC payback calculation, pricing-pivot citation, and `2026–2031` archetype profile below constitutes strictly reproducible academic economic, accounting, and software-architecture research — never financial or investment advice.
> - **Anti-Survivorship & Balanced Analogs**: The `40`-issuer public SaaS panel retains **`5` exited/acquired controls** (`CFLT`, `HCP`, `NEWR`, `SPLK`, `ZEN`) alongside `4` desktop/EDA controls (`ADBE`, `ADSK`, `SNPS`, `U`), and the `9` `post_ai_archetypes` pair **`31` surviving products** with **`23` non-survivors (`42.6%`)** across `54` unique `software_product_cohort` analogs (`11` `offline_perpetual`).
> - **Single-Issuer `PLTR` Outlier Isolation**: `outcome_based` contains exactly **`1`** public issuer (**Palantir**, `PLTR`, `40.25×` AI-era EV/NTM, `147.59%` 2026 Q Rule of 40) and MUST be read separately from `non_seat_ex_pltr`.
> - **Zero Scalar Pooling**: Neither `v_saas_market_panel` (`#81`), `v_saas_benchmarks_and_pivots` (`#82`), `v_post_ai_archetypes` (`#84`), nor `v_saas_equilibrium_panel` (`#85`) computes any composite grand mean (`pooledSaasEquilibriumScore: null`, `pooledArchetypeScore: null`, `pooledBuildVsBuyScore: null`, `pooledSovereignResurgenceScore: null`, `pooledPlatformTimingScore: null`).
> - **Live Canonical Snapshot (`2026-12-31`, Phase 11 Wave 1–4 Complete, `0.11.0-phase11`)**: `87,105` canonical rows across `65 / 67` populated tables (`86` SQL views / `87` JSON exports, `ADAPTER_REGISTRY = 91`, `210` `prisma_logs`) · **`679` `saas_market_panel`** (`283` annual + `101` `2026` `10-Q` + `295` benchmark across **`46 / 46` distinct `ticker_or_cohort`**) · **`9 / 9` `post_ai_archetypes`** (`54` balanced analogs) · `586` `orgs` (incl. `+11` W1 Ring 2D stewards) · `163` `milestones` (`16` Ring 2D + `16` Ring 2C) · **`594` Phase 11 digests** (`0` open-cards; **`4,177 / 4,177 = 100.0%` global local `.md`**) · [`phase11-coverage-inventory.md`](../audits/phase11-coverage-inventory.md) (**`0 / 8,648` `unfilled_gap`**, Pass `4cm`).

---

## 1. Quick Summary Matrices (Live SQLite Views `#81`, `#82`, `#84`, `#85`)

### 1.1 `46 / 46` Distinct `ticker_or_cohort` Coverage Matrix (`v_saas_market_panel`, `n = 679`)

| Cohort Layer | Entities | Annual (`10-K`/`20-F`) | Quarterly (`2026 10-Q`) | Benchmark / Pivot Rows | Total Rows | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Public SEC EDGAR Issuers | `40` | `283` | `101` | `269` | **`653`** | `5` exited controls (`CFLT`, `HCP`, `NEWR`, `SPLK`, `ZEN`) + `4` desktop/EDA controls |
| Supplementary Pivot Tickers | `3` | `0` | `0` | `11` | **`11`** | `GTM` (bridges `ZI`), `INTERCOM-FIN`, `ZENDESK-AI` |
| Aggregate Benchmark Cohorts | `3` | `0` | `0` | `15` | **`15`** | `BVP-EMCLOUD` (`10`), `KEYBANC-SAPPHIRE-PRIVATE-SAAS` (`3`), `BENCHMARKIT-PRIVATE-SAAS` (`2`) |
| **Total (`ticker_or_cohort`)** | **`46`** | **`283`** | **`101`** | **`295`** | **`679`** | **`41` distinct non-null `org_id`s · `0` duplicate tuples** |

### 1.2 Public Issuer Breakdown by Pricing Model & NDR Disclosure Attrition (`v_saas_equilibrium_panel`, `n = 283`)

| Pricing Model | Issuers | Annual Rows | `2026 10-Q` Rows | Exited Controls | Benchmark Rows (incl. `ZI/GTM`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `per_seat` | `15` | `105` | `41` | `1` | `104` |
| `hybrid_seat_usage` | `15` | `108` | `39` | `1` | `111` |
| `usage_consumption` | `9` | `63` | `18` | `3` | `56` |
| `outcome_based` | `1` | `7` | `3` | `0` | `7` |

> *Benchmark-row reconciliation (`269 → 278 → 295`)*: Joining strictly by `ticker_or_cohort` yields `269` public-issuer benchmark rows (`per_seat = 95`); joining via `org_id` bridges ZoomInfo's `7` `GTM` rows and Zendesk's `2` `ZENDESK-AI` pivot rows (`per_seat = 104`, total `278` public-issuer rows), plus `2` private `INTERCOM-FIN` pivot rows and `15` aggregate cohort rows = `295` `benchmark_cohort` rows in `v_saas_benchmarks_and_pivots`.

| `ndr_disclosure_status` (`v_saas_equilibrium_panel`, `n = 283`) | Issuer-Years | Share | Analytical Role |
| :--- | :---: | :---: | :--- |
| `exact_disclosed` | `59` | `20.8%` | Primary H1 sample (`42` AI-era, `10` pre-AI) |
| `retired_from_10k` | `30` | `10.6%` | Selective attrition; paired exact NDR reduced to `n = 4` |
| `qualitative_or_threshold` | `35` | `12.4%` | Interval-censored thresholds (excluded from exact median) |
| `never_disclosed` | `92` | `32.5%` | Structural non-reporters |
| `null` (no NDR field) | `67` | `23.7%` | Missing benchmark-side disclosure |

### 1.3 `9 / 9` Post-AI Archetypes — Exact `N = 969` SMAA Simplex & Pareto Frontier (`v_post_ai_archetypes`, `analyze:saas-apocalypse`)

| Archetype ID | Horizon | Vector `[C,M,O,D]` | Pareto | `P(#1)` | `P(Top-3)` | `P(#9)` | Mean Rank (`Min–Max`) | Analogs (`Alive / NS / Off`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| [`arch-physical-hardware-coupled`](#arch-physical-hardware-coupled) | `2030_2035` | `[5,5,3,4]` | yes | `22.50%` | `87.10%` | `0.00%` | `2.30` (`1–5`) | `3 / 3 / 2` |
| [`arch-regulated-liability-verification`](#arch-regulated-liability-verification) | `2028_2031` | `[5,5,3,4]` | yes | `22.50%` | `87.10%` | `0.00%` | `2.30` (`1–5`) | `4 / 2 / 0` |
| [`arch-embedded-transaction-rail`](#arch-embedded-transaction-rail) | `2026_2028` | `[5,5,2,5]` | yes | `47.99%` | `65.02%` | `0.00%` | `2.75` (`1–6`) | `3 / 3 / 0` |
| [`arch-open-core-protocol-runtime`](#arch-open-core-protocol-runtime) | `2026_2028` | `[4,4,5,4]` | yes | `40.35%` | `52.12%` | `0.00%` | `3.08` (`1–6`) | `4 / 2 / 4` |
| [`arch-human-trust-curated-network`](#arch-human-trust-curated-network) | `2028_2031` | `[4,4,3,5]` | yes | `2.17%` | `24.77%` | `0.00%` | `4.43` (`1–7`) | `4 / 2 / 0` |
| [`arch-local-first-sovereign-owned`](#arch-local-first-sovereign-owned) | `2028_2031` | `[3,3,5,4]` | no | `0.00%` | `21.78%` | `0.00%` | `5.49` (`2–7`) | `5 / 1 / 4` |
| [`arch-proprietary-data-system-of-record`](#arch-proprietary-data-system-of-record) | `2026_2028` | `[4,5,2,4]` | no | `0.00%` | `0.00%` | `0.00%` | `5.96` (`4–7`) | `4 / 2 / 1` |
| [`arch-outcome-priced-vertical-agent`](#arch-outcome-priced-vertical-agent) | `2026_2028` | `[3,3,2,3]` | no | `0.00%` | `0.00%` | `0.00%` | `8.00` (`8–8`) | `3 / 3 / 0` |
| [`arch-thin-ai-wrapper-crud-control`](#arch-thin-ai-wrapper-crud-control) | `2026_2028` | `[1,1,1,1]` | no | `0.00%` | `0.00%` | `100.00%` | `9.00` (`9–9`) | `1 / 5 / 0` |

---

## 2. Complete 1:1 Anchored Profiles — `40 / 40` Audited SEC EDGAR Public SaaS Issuers

### 2.1 Per-Seat Subscription (`per_seat`) (`n = 15`)

#### 1. Autodesk, Inc. (`ADSK`) {#issuer-adsk}

- **Org ID**: `autodesk` · **Country**: `US` · **SEC CIK**: `0000769397` · **Segment**: `desktop_creative_os_devtools` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `7206.00M` · YoY `17.53%` · GM `90.98%` · OpM `21.90%` · FCF `33.43%` · SBC `10.94%` · R40 `50.96%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `2160.00M` · YoY `16.57%` · GM `90.56%` · OpM `25.51%` · FCF `23.38%` · R40 `39.95%`
- **Benchmark Snapshot**: Latest NDR status `qualitative_or_threshold` · Latest GAAP CAC payback `29.12 mo` (`2026`) · Latest forward EV/NTM `9.43×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=qualitative_or_threshold \| RuleOfX=61.97% \| EV/R40=0.2753) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=qualitative_or_threshold \| RuleOfX=96.41% \| EV/R40=0.1684)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-autodesk.md`](../sources/digests/p1101-sec-cf-autodesk.md), [`p1102-yahoo-autodesk.md`](../sources/digests/p1102-yahoo-autodesk.md)

#### 2. Asana, Inc. (`ASAN`) {#issuer-asan}

- **Org ID**: `asana` · **Country**: `US` · **SEC CIK**: `0001477720` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `790.81M` · YoY `9.25%` · GM `89.03%` · OpM `-24.95%` · FCF `10.95%` · SBC `27.17%` · R40 `20.20%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `219.26M` · YoY `9.07%` · GM `86.89%` · OpM `-14.43%` · FCF `6.23%` · R40 `15.30%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `96.00%`) · Latest GAAP CAC payback `81.92 mo` (`2026`) · Latest forward EV/NTM `1.76×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=138.55% \| EV/R40=n/a) · `2021`: Overlay FY2021 (bvp_consensus_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=52.19% \| EV/R40=n/a)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-asana.md`](../sources/digests/p1101-sec-cf-asana.md), [`p1102-asana-ai-studio.md`](../sources/digests/p1102-asana-ai-studio.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-sec-10k-asana-2025.md`](../sources/digests/p1102-sec-10k-asana-2025.md), [`p1102-sec-10k-asana-2026.md`](../sources/digests/p1102-sec-10k-asana-2026.md)

#### 3. Box, Inc. (`BOX`) {#issuer-box}

- **Org ID**: `box-inc` · **Country**: `US` · **SEC CIK**: `0001372612` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `1177.25M` · YoY `7.99%` · GM `79.22%` · OpM `7.07%` · FCF `29.76%` · SBC `19.85%` · R40 `37.75%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `333.05M` · YoY `10.61%` · GM `79.14%` · OpM `11.26%` · FCF `26.21%` · R40 `36.82%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `104.00%`) · Latest GAAP CAC payback `70.26 mo` (`2026`) · Latest forward EV/NTM `4.16×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=47.06% \| EV/R40=0.1519) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=34.52% \| EV/R40=0.1365)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-box-inc.md`](../sources/digests/p1101-sec-cf-box-inc.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-sec-10k-box-inc-2023.md`](../sources/digests/p1102-sec-10k-box-inc-2023.md), [`p1102-sec-10k-box-inc-2024.md`](../sources/digests/p1102-sec-10k-box-inc-2024.md), [`p1102-sec-10k-box-inc-2025.md`](../sources/digests/p1102-sec-10k-box-inc-2025.md), [`p1102-sec-10k-box-inc-2026.md`](../sources/digests/p1102-sec-10k-box-inc-2026.md), [`p1102-yahoo-box-inc.md`](../sources/digests/p1102-yahoo-box-inc.md)

#### 4. Chegg, Inc. (`CHGG`) {#issuer-chgg}

- **Org ID**: `chegg` · **Country**: `US` · **SEC CIK**: `0001364954` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `5` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `376.91M` · YoY `-38.97%` · GM `59.63%` · OpM `-31.00%` · FCF `-3.35%` · SBC `8.45%` · R40 `-42.32%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `46.47M` · YoY `-40.23%` · GM `52.16%` · OpM `-10.98%` · FCF `11.84%` · R40 `-28.39%`
- **Benchmark Snapshot**: Latest NDR status `null` · Latest GAAP CAC payback `14.28 mo` (`2021`) · Latest forward EV/NTM `1.83×` (`2023`)
- **AI Pricing Pivot Notes (`5`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=73.26% \| EV/R40=0.1285) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=137.68% \| EV/R40=0.1621)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-chegg.md`](../sources/digests/p1101-sec-cf-chegg.md), [`p1102-yahoo-chegg.md`](../sources/digests/p1102-yahoo-chegg.md)

#### 5. Dropbox, Inc. (`DBX`) {#issuer-dbx}

- **Org ID**: `dropbox` · **Country**: `US` · **SEC CIK**: `0001467623` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `6` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `2521.00M` · YoY `-1.07%` · GM `80.13%` · OpM `27.33%` · FCF `36.92%` · SBC `11.93%` · R40 `35.85%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `637.30M` · YoY `0.46%` · GM `80.61%` · OpM `27.49%` · FCF `39.51%` · R40 `39.97%`
- **Benchmark Snapshot**: Latest NDR status `null` · Latest GAAP CAC payback `143.97 mo` (`2024`) · Latest forward EV/NTM `4.11×` (`2024`)
- **AI Pricing Pivot Notes (`6`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=62.36% \| EV/R40=0.0756) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=56.04% \| EV/R40=0.0916)
- **Primary Digest Cards (`6`)**: [`p1101-sec-cf-dropbox.md`](../sources/digests/p1101-sec-cf-dropbox.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-yahoo-dropbox.md`](../sources/digests/p1102-yahoo-dropbox.md)

#### 6. Duolingo, Inc. (`DUOL`) {#issuer-duol}

- **Org ID**: `duolingo` · **Country**: `US` · **SEC CIK**: `0001562088` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `6` annual / `3` `2026` `10-Q` / `5` benchmark rows · **Span**: `2020..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `1037.59M` · YoY `38.71%` · GM `72.23%` · OpM `13.07%` · FCF `35.63%` · SBC `13.25%` · R40 `74.34%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `309.01M` · YoY `13.73%` · GM `72.86%` · OpM `7.83%` · FCF `25.39%` · R40 `39.12%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `7.21 mo` (`2025`) · Latest forward EV/NTM `13.96×` (`2024`)
- **AI Pricing Pivot Notes (`5`)**: `2021`: Overlay FY2021 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=112.41% \| EV/R40=0.0912) · `2022`: Overlay FY2022 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=107.7% \| EV/R40=0.0686)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-duolingo.md`](../sources/digests/p1101-sec-cf-duolingo.md), [`p1102-yahoo-duolingo.md`](../sources/digests/p1102-yahoo-duolingo.md)

#### 7. Figma, Inc. (`FIG`) {#issuer-fig}

- **Org ID**: `figma` · **Country**: `US` · **SEC CIK**: `0001579878` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `3` annual / `3` `2026` `10-Q` / `3` benchmark rows · **Span**: `2023..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `1055.79M` · YoY `40.96%` · GM `82.43%` · OpM `-122.23%` · FCF `23.32%` · SBC `129.21%` · R40 `64.28%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `391.42M` · YoY `42.76%` · GM `80.33%` · OpM `-30.44%` · FCF `10.60%` · R40 `53.36%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2025`: `122.00%`) · Latest GAAP CAC payback `27.31 mo` (`2025`) · Latest forward EV/NTM *null*
- **AI Pricing Pivot Notes (`3`)**: `2023`: Overlay FY2023 (no_ev \| no_cac \| ndr=exact_disclosed \| RuleOfX=n/a \| EV/R40=n/a) — 10-K: "Net Dollar Retention Rate 136 % 134 % 122 %" · `2024`: Overlay FY2024 (no_ev \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=88.22% \| EV/R40=n/a) — 10-K: "Net Dollar Retention Rate 136 % 134 % 122 %"
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-figma.md`](../sources/digests/p1101-sec-cf-figma.md), [`p1102-sec-10k-figma-2025.md`](../sources/digests/p1102-sec-10k-figma-2025.md)

#### 8. Okta, Inc. (`OKTA`) {#issuer-okta}

- **Org ID**: `okta` · **Country**: `US` · **SEC CIK**: `0001660134` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `2919.00M` · YoY `11.84%` · GM `77.36%` · OpM `5.10%` · FCF `29.98%` · SBC `18.64%` · R40 `41.82%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `834.00M` · YoY `12.40%` · GM `79.98%` · OpM `12.35%` · FCF `27.46%` · R40 `39.86%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `106.00%`) · Latest GAAP CAC payback `51.09 mo` (`2026`) · Latest forward EV/NTM `10.88×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=110.1% \| EV/R40=n/a) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=100.43% \| EV/R40=0.3039)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-okta.md`](../sources/digests/p1101-sec-cf-okta.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-sec-10k-okta-2023.md`](../sources/digests/p1102-sec-10k-okta-2023.md), [`p1102-sec-10k-okta-2024.md`](../sources/digests/p1102-sec-10k-okta-2024.md), [`p1102-sec-10k-okta-2025.md`](../sources/digests/p1102-sec-10k-okta-2025.md), [`p1102-sec-10k-okta-2026.md`](../sources/digests/p1102-sec-10k-okta-2026.md), [`p1102-yahoo-okta.md`](../sources/digests/p1102-yahoo-okta.md)

#### 9. Atlassian Corporation (`TEAM`) {#issuer-team}

- **Org ID**: `atlassian` · **Country**: `AU` · **SEC CIK**: `0001650372` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `2` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2026`, `10-K`)**: Rev `6572.31M` · YoY `26.02%` · GM `84.83%` · OpM `0.16%` · FCF `20.07%` · SBC `24.44%` · R40 `46.09%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `1772.15M` · YoY `23.71%` · GM `85.22%` · OpM `10.65%` · FCF `26.10%` · R40 `49.81%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `16.07 mo` (`2026`) · Latest forward EV/NTM `4.06×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=111.82% \| EV/R40=0.253) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=100.14% \| EV/R40=0.3058)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-atlassian.md`](../sources/digests/p1101-sec-cf-atlassian.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-bvp-emcloud-2026-12.md`](../sources/digests/p1102-bvp-emcloud-2026-12.md), [`p1102-yahoo-atlassian.md`](../sources/digests/p1102-yahoo-atlassian.md)

#### 10. Veeva Systems Inc. (`VEEV`) {#issuer-veev}

- **Org ID**: `veeva` · **Country**: `US` · **SEC CIK**: `0001393052` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `3195.31M` · YoY `16.34%` · GM `75.53%` · OpM `28.68%` · FCF *null* · SBC `14.79%` · R40 *null*
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `953.44M` · YoY `17.53%` · GM `75.37%` · OpM `31.69%` · FCF *null* · R40 *null*
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `15.18 mo` (`2026`) · Latest forward EV/NTM `8.87×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=84.79% \| EV/R40=0.2408) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=95.43% \| EV/R40=0.2241)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-veeva.md`](../sources/digests/p1101-sec-cf-veeva.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-bvp-emcloud-2026-12.md`](../sources/digests/p1102-bvp-emcloud-2026-12.md), [`p1102-yahoo-veeva.md`](../sources/digests/p1102-yahoo-veeva.md)

#### 11. Workday, Inc. (`WDAY`) {#issuer-wday}

- **Org ID**: `workday` · **Country**: `US` · **SEC CIK**: `0001327811` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `9552.00M` · YoY `13.09%` · GM *null* · OpM `7.55%` · FCF `29.07%` · SBC `17.02%` · R40 `42.16%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `2705.00M` · YoY `11.23%` · GM *null* · OpM `12.16%` · FCF `25.55%` · R40 `36.78%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback *null* · Latest forward EV/NTM `3.40×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| no_cac \| ndr=never_disclosed \| RuleOfX=77.7% \| EV/R40=0.2354) · `2020`: Overlay FY2020 (realized_forward_ntm \| no_cac \| ndr=never_disclosed \| RuleOfX=n/a \| EV/R40=n/a)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-workday.md`](../sources/digests/p1101-sec-cf-workday.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-bvp-emcloud-2026-12.md`](../sources/digests/p1102-bvp-emcloud-2026-12.md), [`p1102-yahoo-workday.md`](../sources/digests/p1102-yahoo-workday.md)

#### 12. Zendesk, Inc. (`ZEN`) {#issuer-zen}

- **Org ID**: `zendesk` · **Country**: `US` · **SEC CIK**: `0001463172` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat` · **Exited/Acquired Control**
- **Coverage**: `3` annual / `0` `2026` `10-Q` / `3` benchmark rows · **Span**: `2019..2026-12`
- **Latest Annual (`2021`, `10-K`)**: Rev `1338.60M` · YoY `30.02%` · GM `79.46%` · OpM `-12.45%` · FCF `11.55%` · SBC `17.20%` · R40 `41.57%`
- **Latest `2026` Quarterly**: *None* (`exited/acquired pre-2026`)
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2021`: `122.00%`) · Latest GAAP CAC payback `33.21 mo` (`2021`) · Latest forward EV/NTM `6.66×` (`2021`)
- **AI Pricing Pivot Notes (`3`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=78.84% \| EV/R40=n/a) — 10-K: "dollar-based net expansion rate was 116%" · `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=52.56% \| EV/R40=n/a) — 10-K: "dollar-based net expansion rate was 112%"
- **Primary Digest Cards (`6`)**: [`p1101-sec-cf-zendesk.md`](../sources/digests/p1101-sec-cf-zendesk.md), [`p1102-sec-10k-zendesk-2019.md`](../sources/digests/p1102-sec-10k-zendesk-2019.md), [`p1102-sec-10k-zendesk-2020.md`](../sources/digests/p1102-sec-10k-zendesk-2020.md), [`p1102-sec-10k-zendesk-2021.md`](../sources/digests/p1102-sec-10k-zendesk-2021.md), [`p1102-zendesk-ai-agents.md`](../sources/digests/p1102-zendesk-ai-agents.md), [`p1102-zendesk-obp-blog.md`](../sources/digests/p1102-zendesk-obp-blog.md)

#### 13. ZoomInfo Technologies Inc. (`ZI`) {#issuer-zi}

- **Org ID**: `zoominfo` · **Country**: `US` · **SEC CIK**: `0001794515` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `0` benchmark rows (benchmark ticker bridged via `GTM` on `org_id = zoominfo`) · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `1249.50M` · YoY `2.90%` · GM `84.03%` · OpM `18.06%` · FCF `31.16%` · SBC `9.30%` · R40 `34.06%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `308.80M` · YoY `-2.89%` · GM `83.19%` · OpM `7.64%` · FCF `10.95%` · R40 `8.06%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2025`: `90.00%`) · Latest GAAP CAC payback `168.13 mo` (`2025`) · Latest forward EV/NTM `4.08×` (`2024`)
- **Primary Digest Cards (`6`)**: [`p1101-sec-cf-zoominfo.md`](../sources/digests/p1101-sec-cf-zoominfo.md), [`p1102-sec-10k-zoominfo-2022.md`](../sources/digests/p1102-sec-10k-zoominfo-2022.md), [`p1102-sec-10k-zoominfo-2023.md`](../sources/digests/p1102-sec-10k-zoominfo-2023.md), [`p1102-sec-10k-zoominfo-2024.md`](../sources/digests/p1102-sec-10k-zoominfo-2024.md), [`p1102-sec-10k-zoominfo-2025.md`](../sources/digests/p1102-sec-10k-zoominfo-2025.md), [`p1102-yahoo-zoominfo.md`](../sources/digests/p1102-yahoo-zoominfo.md)

#### 14. Zoom Communications, Inc. (`ZM`) {#issuer-zm}

- **Org ID**: `zoom-video` · **Country**: `US` · **SEC CIK**: `0001585521` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `9` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `4868.77M` · YoY `4.36%` · GM `77.02%` · OpM `23.08%` · FCF `39.52%` · SBC `15.63%` · R40 `43.88%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `1290.64M` · YoY `4.94%` · GM `79.22%` · OpM `24.62%` · FCF `43.24%` · R40 `48.18%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `98.00%`) · Latest GAAP CAC payback `106.32 mo` (`2026`) · Latest forward EV/NTM `4.03×` (`2025`)
- **AI Pricing Pivot Notes (`9`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=243.31% \| EV/R40=n/a) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=195.06% \| EV/R40=0.0656)
- **Primary Digest Cards (`9`)**: [`p1101-sec-cf-zoom-video.md`](../sources/digests/p1101-sec-cf-zoom-video.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-sec-10k-zoom-video-2023.md`](../sources/digests/p1102-sec-10k-zoom-video-2023.md), [`p1102-sec-10k-zoom-video-2024.md`](../sources/digests/p1102-sec-10k-zoom-video-2024.md), [`p1102-sec-10k-zoom-video-2025.md`](../sources/digests/p1102-sec-10k-zoom-video-2025.md), [`p1102-sec-10k-zoom-video-2026.md`](../sources/digests/p1102-sec-10k-zoom-video-2026.md), [`p1102-yahoo-zoom-video.md`](../sources/digests/p1102-yahoo-zoom-video.md), [`p1102-zoom-ai-defense.md`](../sources/digests/p1102-zoom-ai-defense.md)

#### 15. Zscaler, Inc. (`ZS`) {#issuer-zs}

- **Org ID**: `zscaler` · **Country**: `US` · **SEC CIK**: `0001713683` · **Segment**: `b2b_web_saas` · **Pricing Model**: `per_seat`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `3352.52M` · YoY `25.42%` · GM `76.80%` · OpM `-3.98%` · FCF `25.42%` · SBC `24.52%` · R40 `50.84%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `949.33M` · YoY `20.46%` · GM `77.08%` · OpM `-3.50%` · FCF `45.73%` · R40 `66.19%`
- **Benchmark Snapshot**: Latest NDR status `retired_from_10k` · Latest GAAP CAC payback `34.40 mo` (`2026`) · Latest forward EV/NTM `12.95×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=129.21% \| EV/R40=0.333) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=93.22% \| EV/R40=0.4761)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-zscaler.md`](../sources/digests/p1101-sec-cf-zscaler.md), [`p1102-yahoo-zscaler.md`](../sources/digests/p1102-yahoo-zscaler.md)

### 2.2 Hybrid Seat + Usage / AI Credits (`hybrid_seat_usage`) (`n = 15`)

#### 16. Adobe Inc. (`ADBE`) {#issuer-adbe}

- **Org ID**: `adobe` · **Country**: `US` · **SEC CIK**: `0000796343` · **Segment**: `desktop_creative_os_devtools` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `23769.00M` · YoY `10.53%` · GM `89.27%` · OpM `36.63%` · FCF `41.45%` · SBC `8.17%` · R40 `51.98%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `6760.00M` · YoY `12.89%` · GM `88.71%` · OpM `34.82%` · FCF `36.07%` · R40 `48.96%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `38.52 mo` (`2025`) · Latest forward EV/NTM `5.56×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=83.47% \| EV/R40=0.1978) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=71.63% \| EV/R40=0.2587)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-adobe.md`](../sources/digests/p1101-sec-cf-adobe.md), [`p1102-adobe-firefly-news.md`](../sources/digests/p1102-adobe-firefly-news.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-yahoo-adobe.md`](../sources/digests/p1102-yahoo-adobe.md)

#### 17. Salesforce AI Research (`CRM`) {#issuer-crm}

- **Org ID**: `salesforce` · **Country**: `US` · **SEC CIK**: `0001108524` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `10` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `41525.00M` · YoY `9.58%` · GM `77.68%` · OpM `20.06%` · FCF `34.68%` · SBC `8.45%` · R40 `44.26%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `11630.00M` · YoY `13.36%` · GM `77.81%` · OpM `22.85%` · FCF `12.61%` · R40 `25.97%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `61.05 mo` (`2026`) · Latest forward EV/NTM `3.15×` (`2026`)
- **AI Pricing Pivot Notes (`10`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=73.14% \| EV/R40=0.1447) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=79.03% \| EV/R40=0.14)
- **Primary Digest Cards (`10`)**: [`p1101-sec-cf-salesforce.md`](../sources/digests/p1101-sec-cf-salesforce.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-bvp-emcloud-2026-12.md`](../sources/digests/p1102-bvp-emcloud-2026-12.md), [`p1102-sf-agentforce-pricing.md`](../sources/digests/p1102-sf-agentforce-pricing.md), [`p1102-sf-flex-credits-pr.md`](../sources/digests/p1102-sf-flex-credits-pr.md), [`p1102-yahoo-salesforce.md`](../sources/digests/p1102-yahoo-salesforce.md)

#### 18. CrowdStrike Holdings, Inc. (`CRWD`) {#issuer-crwd}

- **Org ID**: `crowdstrike` · **Country**: `US` · **SEC CIK**: `0001535527` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `4812.01M` · YoY `21.71%` · GM `74.67%` · OpM `-6.10%` · FCF `27.23%` · SBC `22.79%` · R40 `48.94%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `1583.42M` · YoY `28.29%` · GM `75.92%` · OpM `-0.05%` · FCF `31.73%` · R40 `60.02%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `115.00%`) · Latest GAAP CAC payback `34.29 mo` (`2026`) · Latest forward EV/NTM `34.28×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=197.2% \| EV/R40=n/a) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=189.5% \| EV/R40=0.0159)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-crowdstrike.md`](../sources/digests/p1101-sec-cf-crowdstrike.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-sec-10k-crowdstrike-2023.md`](../sources/digests/p1102-sec-10k-crowdstrike-2023.md), [`p1102-sec-10k-crowdstrike-2024.md`](../sources/digests/p1102-sec-10k-crowdstrike-2024.md), [`p1102-sec-10k-crowdstrike-2025.md`](../sources/digests/p1102-sec-10k-crowdstrike-2025.md), [`p1102-sec-10k-crowdstrike-2026.md`](../sources/digests/p1102-sec-10k-crowdstrike-2026.md), [`p1102-yahoo-crowdstrike.md`](../sources/digests/p1102-yahoo-crowdstrike.md)

#### 19. DocuSign, Inc. (`DOCU`) {#issuer-docu}

- **Org ID**: `docusign` · **Country**: `US` · **SEC CIK**: `0001261333` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `3219.50M` · YoY `8.16%` · GM `79.40%` · OpM `9.27%` · FCF `32.88%` · SBC `19.33%` · R40 `41.04%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `896.91M` · YoY `9.60%` · GM `80.58%` · OpM `15.56%` · FCF `36.87%` · R40 `46.47%`
- **Benchmark Snapshot**: Latest NDR status `retired_from_10k` · Latest GAAP CAC payback `74.90 mo` (`2026`) · Latest forward EV/NTM `3.73×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=76.9% \| EV/R40=0.1872) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=82.38% \| EV/R40=0.2095)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-docusign.md`](../sources/digests/p1101-sec-cf-docusign.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-bvp-emcloud-2026-12.md`](../sources/digests/p1102-bvp-emcloud-2026-12.md), [`p1102-yahoo-docusign.md`](../sources/digests/p1102-yahoo-docusign.md)

#### 20. Freshworks Inc. (`FRSH`) {#issuer-frsh}

- **Org ID**: `freshworks` · **Country**: `US` · **SEC CIK**: `0001544522` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `838.81M` · YoY `16.43%` · GM `84.96%` · OpM `1.57%` · FCF `28.22%` · SBC `17.50%` · R40 `44.65%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `245.43M` · YoY `14.09%` · GM `85.33%` · OpM `11.50%` · FCF `30.50%` · R40 `44.59%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2025`: `108.00%`) · Latest GAAP CAC payback `47.10 mo` (`2025`) · Latest forward EV/NTM `2.61×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=100.93% \| EV/R40=n/a) · `2021`: Overlay FY2021 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=98.81% \| EV/R40=0.0843)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-freshworks.md`](../sources/digests/p1101-sec-cf-freshworks.md), [`p1102-freshworks-pricing.md`](../sources/digests/p1102-freshworks-pricing.md), [`p1102-sec-10k-freshworks-2022.md`](../sources/digests/p1102-sec-10k-freshworks-2022.md), [`p1102-sec-10k-freshworks-2023.md`](../sources/digests/p1102-sec-10k-freshworks-2023.md), [`p1102-sec-10k-freshworks-2024.md`](../sources/digests/p1102-sec-10k-freshworks-2024.md), [`p1102-sec-10k-freshworks-2025.md`](../sources/digests/p1102-sec-10k-freshworks-2025.md), [`p1102-yahoo-freshworks.md`](../sources/digests/p1102-yahoo-freshworks.md)

#### 21. GitLab Inc. (`GTLB`) {#issuer-gtlb}

- **Org ID**: `gitlab` · **Country**: `US` · **SEC CIK**: `0001653482` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2020..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `955.22M` · YoY `25.81%` · GM `87.36%` · OpM `-7.38%` · FCF `23.24%` · SBC `22.50%` · R40 `49.05%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `293.61M` · YoY `20.16%` · GM `83.22%` · OpM `-14.00%` · FCF `21.60%` · R40 `41.76%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `118.00%`) · Latest GAAP CAC payback `30.47 mo` (`2026`) · Latest forward EV/NTM `5.56×` (`2026`)
- **AI Pricing Pivot Notes (`7`)**: `2021`: Overlay FY2021 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=126.35% \| EV/R40=n/a) · `2022`: Overlay FY2022 (bvp_consensus_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=110.94% \| EV/R40=0.163)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-gitlab.md`](../sources/digests/p1101-sec-cf-gitlab.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-gitlab-pricing.md`](../sources/digests/p1102-gitlab-pricing.md), [`p1102-sec-10k-gitlab-2025.md`](../sources/digests/p1102-sec-10k-gitlab-2025.md), [`p1102-sec-10k-gitlab-2026.md`](../sources/digests/p1102-sec-10k-gitlab-2026.md)

#### 22. HashiCorp, Inc. (`HCP`) {#issuer-hcp}

- **Org ID**: `hashicorp` · **Country**: `US` · **SEC CIK**: `0001720671` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage` · **Exited/Acquired Control**
- **Coverage**: `5` annual / `0` `2026` `10-Q` / `4` benchmark rows · **Span**: `2020..2024`
- **Latest Annual (`2024`, `10-K`)**: Rev `583.14M` · YoY `22.54%` · GM `81.36%` · OpM `-43.61%` · FCF `-1.98%` · SBC `29.26%` · R40 `20.56%`
- **Latest `2026` Quarterly**: *None* (`exited/acquired pre-2026`)
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2024`: `115.00%`) · Latest GAAP CAC payback `50.77 mo` (`2024`) · Latest forward EV/NTM *null*
- **AI Pricing Pivot Notes (`4`)**: `2021`: Overlay FY2021 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=128.69% \| EV/R40=n/a) · `2022`: Overlay FY2022 (no_ev \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=85.23% \| EV/R40=n/a) — 10-K: "net dollar retention rate was 131% and 123%"
- **Primary Digest Cards (`4`)**: [`p1101-sec-cf-hashicorp.md`](../sources/digests/p1101-sec-cf-hashicorp.md), [`p1102-sec-10k-hashicorp-2022.md`](../sources/digests/p1102-sec-10k-hashicorp-2022.md), [`p1102-sec-10k-hashicorp-2023.md`](../sources/digests/p1102-sec-10k-hashicorp-2023.md), [`p1102-sec-10k-hashicorp-2024.md`](../sources/digests/p1102-sec-10k-hashicorp-2024.md)

#### 23. HubSpot, Inc. (`HUBS`) {#issuer-hubs}

- **Org ID**: `hubspot` · **Country**: `US` · **SEC CIK**: `0001404655` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `3131.27M` · YoY `19.17%` · GM `83.76%` · OpM `0.24%` · FCF `22.60%` · SBC `16.87%` · R40 `41.77%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `947.57M` · YoY `17.05%` · GM `82.62%` · OpM `7.59%` · FCF `23.43%` · R40 `40.48%`
- **Benchmark Snapshot**: Latest NDR status `qualitative_or_threshold` · Latest GAAP CAC payback `39.23 mo` (`2025`) · Latest forward EV/NTM `6.36×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=74.77% \| EV/R40=0.1583) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=67.55% \| EV/R40=0.3553)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-hubspot.md`](../sources/digests/p1101-sec-cf-hubspot.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-hubspot-catalog.md`](../sources/digests/p1102-hubspot-catalog.md), [`p1102-yahoo-hubspot.md`](../sources/digests/p1102-yahoo-hubspot.md)

#### 24. Intuit Inc. (`INTU`) {#issuer-intu}

- **Org ID**: `intuit` · **Country**: `US` · **SEC CIK**: `0000896878` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `21448.00M` · YoY `13.90%` · GM *null* · OpM `27.43%` · FCF `40.39%` · SBC `9.59%` · R40 `54.29%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `4354.00M` · YoY `12.07%` · GM *null* · OpM `19.94%` · FCF `22.67%` · R40 `34.74%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback *null* · Latest forward EV/NTM `10.50×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| no_cac \| ndr=never_disclosed \| RuleOfX=58.34% \| EV/R40=0.2018) · `2020`: Overlay FY2020 (realized_forward_ntm \| no_cac \| ndr=never_disclosed \| RuleOfX=57.05% \| EV/R40=0.1826)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-intuit.md`](../sources/digests/p1101-sec-cf-intuit.md), [`p1102-yahoo-intuit.md`](../sources/digests/p1102-yahoo-intuit.md)

#### 25. Cloudflare, Inc. (`NET`) {#issuer-net}

- **Org ID**: `cloudflare` · **Country**: `US` · **SEC CIK**: `0001477333` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `2167.94M` · YoY `29.85%` · GM `74.51%` · OpM `-9.56%` · FCF `13.26%` · SBC `20.82%` · R40 `43.11%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `782.51M` · YoY `39.23%` · GM `71.21%` · OpM `-8.68%` · FCF `11.96%` · R40 `51.19%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2025`: `120.00%`) · Latest GAAP CAC payback `29.75 mo` (`2025`) · Latest forward EV/NTM `29.10×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=69.3% \| EV/R40=0.212) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=83.31% \| EV/R40=1)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-cloudflare.md`](../sources/digests/p1101-sec-cf-cloudflare.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-sec-10k-cloudflare-2023.md`](../sources/digests/p1102-sec-10k-cloudflare-2023.md), [`p1102-sec-10k-cloudflare-2024.md`](../sources/digests/p1102-sec-10k-cloudflare-2024.md), [`p1102-sec-10k-cloudflare-2025.md`](../sources/digests/p1102-sec-10k-cloudflare-2025.md), [`p1102-yahoo-cloudflare.md`](../sources/digests/p1102-yahoo-cloudflare.md)

#### 26. ServiceNow, Inc. (`NOW`) {#issuer-now}

- **Org ID**: `servicenow` · **Country**: `US` · **SEC CIK**: `0001373715` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `13278.00M` · YoY `20.88%` · GM `77.53%` · OpM `13.74%` · FCF `34.46%` · SBC `14.72%` · R40 `55.34%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `4106.00M` · YoY `20.52%` · GM `70.51%` · OpM `9.38%` · FCF `18.22%` · R40 `38.74%`
- **Benchmark Snapshot**: Latest NDR status `qualitative_or_threshold` · Latest GAAP CAC payback `29.61 mo` (`2025`) · Latest forward EV/NTM `11.94×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=qualitative_or_threshold \| RuleOfX=93.32% \| EV/R40=0.0369) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=qualitative_or_threshold \| RuleOfX=91.47% \| EV/R40=0.058)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-servicenow.md`](../sources/digests/p1101-sec-cf-servicenow.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-yahoo-servicenow.md`](../sources/digests/p1102-yahoo-servicenow.md)

#### 27. SAP SE (`SAP`) {#issuer-sap}

- **Org ID**: `sap` · **Country**: `DE` · **SEC CIK**: `0001000184` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `0` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2025`
- **Latest Annual (`2025`, `20-F`)**: Rev `41581.92M` · YoY `7.68%` · GM `72.86%` · OpM `26.13%` · FCF `22.87%` · SBC `4.61%` · R40 `30.55%`
- **Latest `2026` Quarterly**: *None* (`foreign 20-F filer without 10-Q`)
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `55.72 mo` (`2025`) · Latest forward EV/NTM `6.89×` (`2024`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=32.74% \| EV/R40=0.2581) · `2020`: Overlay FY2020 (realized_forward_ntm \| no_cac \| ndr=never_disclosed \| RuleOfX=21.77% \| EV/R40=0.2271)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-sap.md`](../sources/digests/p1101-sec-cf-sap.md), [`p1102-yahoo-sap.md`](../sources/digests/p1102-yahoo-sap.md)

#### 28. Shopify Inc. (`SHOP`) {#issuer-shop}

- **Org ID**: `shopify` · **Country**: `CA` · **SEC CIK**: `0001594805` · **Segment**: `b2b_web_saas` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `11556.00M` · YoY `30.14%` · GM `48.07%` · OpM `12.70%` · FCF `17.37%` · SBC `3.89%` · R40 `47.51%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `3742.00M` · YoY `31.58%` · GM `47.59%` · OpM `15.18%` · FCF `21.81%` · R40 `53.39%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `15.51 mo` (`2025`) · Latest forward EV/NTM `15.61×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=94.98% \| EV/R40=0.0146) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=184.34% \| EV/R40=0.0167)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-shopify.md`](../sources/digests/p1101-sec-cf-shopify.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-yahoo-shopify.md`](../sources/digests/p1102-yahoo-shopify.md)

#### 29. Synopsys, Inc. (`SNPS`) {#issuer-snps}

- **Org ID**: `synopsys` · **Country**: `US` · **SEC CIK**: `0000883241` · **Segment**: `desktop_creative_os_devtools` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2026`, `10-K`)**: Rev `9773.96M` · YoY `38.56%` · GM `73.24%` · OpM `10.51%` · FCF `31.06%` · SBC `9.67%` · R40 `69.62%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `2476.82M` · YoY `42.37%` · GM `72.57%` · OpM `14.43%` · FCF `30.13%` · R40 `72.50%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `9.41 mo` (`2026`) · Latest forward EV/NTM `8.77×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=33.28% \| EV/R40=0.2156) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=42.02% \| EV/R40=0.2367)
- **Primary Digest Cards (`2`)**: [`p1101-sec-cf-synopsys.md`](../sources/digests/p1101-sec-cf-synopsys.md), [`p1102-yahoo-synopsys.md`](../sources/digests/p1102-yahoo-synopsys.md)

#### 30. Unity Software Inc. (`U`) {#issuer-u}

- **Org ID**: `unity-technologies` · **Country**: `US` · **SEC CIK**: `0001810806` · **Segment**: `desktop_creative_os_devtools` · **Pricing Model**: `hybrid_seat_usage`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `1849.65M` · YoY `2.01%` · GM `74.17%` · OpM `-25.90%` · FCF `21.84%` · SBC `20.83%` · R40 `23.85%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `622.09M` · YoY `32.19%` · GM `81.92%` · OpM `16.18%` · FCF `35.32%` · R40 `67.51%`
- **Benchmark Snapshot**: Latest NDR status `retired_from_10k` · Latest GAAP CAC payback `289.85 mo` (`2025`) · Latest forward EV/NTM `3.99×` (`2024`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=67.05% \| EV/R40=n/a) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=82.54% \| EV/R40=0.5591)
- **Primary Digest Cards (`3`)**: [`p1101-sec-cf-unity-technologies.md`](../sources/digests/p1101-sec-cf-unity-technologies.md), [`p1102-sec-10k-unity-technologies-2025.md`](../sources/digests/p1102-sec-10k-unity-technologies-2025.md), [`p1102-yahoo-unity-technologies.md`](../sources/digests/p1102-yahoo-unity-technologies.md)

### 2.3 Usage / Consumption Metering (`usage_consumption`) (`n = 9`)

#### 31. C3.ai, Inc. (`AI`) {#issuer-ai}

- **Org ID**: `c3-ai` · **Country**: `US` · **SEC CIK**: `0001577526` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `250.27M` · YoY `-35.67%` · GM `30.92%` · OpM `-199.19%` · FCF `-76.77%` · SBC `105.37%` · R40 `-112.44%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `53.25M` · YoY `-29.15%` · GM `27.40%` · OpM `-168.67%` · FCF `-45.00%` · R40 `-74.15%`
- **Benchmark Snapshot**: Latest NDR status `never_disclosed` · Latest GAAP CAC payback `60.45 mo` (`2025`) · Latest forward EV/NTM `8.39×` (`2025`)
- **AI Pricing Pivot Notes (`8`)**: `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=101.46% \| EV/R40=n/a) · `2021`: Overlay FY2021 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=never_disclosed \| RuleOfX=12.51% \| EV/R40=n/a)
- **Primary Digest Cards (`3`)**: [`p1101-sec-cf-c3-ai.md`](../sources/digests/p1101-sec-cf-c3-ai.md), [`p1102-c3ai-consumption-fy23.md`](../sources/digests/p1102-c3ai-consumption-fy23.md), [`p1102-yahoo-c3-ai.md`](../sources/digests/p1102-yahoo-c3-ai.md)

#### 32. Confluent, Inc. (`CFLT`) {#issuer-cflt}

- **Org ID**: `confluent` · **Country**: `US` · **SEC CIK**: `0001699838` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption` · **Exited/Acquired Control**
- **Coverage**: `7` annual / `0` `2026` `10-Q` / `6` benchmark rows · **Span**: `2019..2025`
- **Latest Annual (`2025`, `10-K`)**: Rev `1166.75M` · YoY `21.08%` · GM `74.30%` · OpM `-32.58%` · FCF `5.20%` · SBC `34.05%` · R40 `26.28%`
- **Latest `2026` Quarterly**: *None* (`exited/acquired pre-2026`)
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2025`: `114.00%`) · Latest GAAP CAC payback `47.11 mo` (`2025`) · Latest forward EV/NTM `4.71×` (`2025`)
- **AI Pricing Pivot Notes (`6`)**: `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=80.72% \| EV/R40=n/a) · `2021`: Overlay FY2021 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=99.89% \| EV/R40=n/a)
- **Primary Digest Cards (`5`)**: [`p1101-sec-cf-confluent.md`](../sources/digests/p1101-sec-cf-confluent.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-sec-10k-confluent-2024.md`](../sources/digests/p1102-sec-10k-confluent-2024.md), [`p1102-sec-10k-confluent-2025.md`](../sources/digests/p1102-sec-10k-confluent-2025.md)

#### 33. Datadog, Inc. (`DDOG`) {#issuer-ddog}

- **Org ID**: `datadog` · **Country**: `US` · **SEC CIK**: `0001561550` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `3427.16M` · YoY `27.68%` · GM `79.96%` · OpM `-1.29%` · FCF `29.19%` · SBC `21.90%` · R40 `56.87%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `1197.09M` · YoY `35.16%` · GM `80.19%` · OpM `6.24%` · FCF `23.31%` · R40 `58.47%`
- **Benchmark Snapshot**: Latest NDR status `qualitative_or_threshold` · Latest GAAP CAC payback `19.32 mo` (`2025`) · Latest forward EV/NTM `12.88×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=qualitative_or_threshold \| RuleOfX=169.31% \| EV/R40=0.0867) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=qualitative_or_threshold \| RuleOfX=149.86% \| EV/R40=0.3331)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-datadog.md`](../sources/digests/p1101-sec-cf-datadog.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-yahoo-datadog.md`](../sources/digests/p1102-yahoo-datadog.md)

#### 34. Elastic N.V. (`ESTC`) {#issuer-estc}

- **Org ID**: `elastic-nv` · **Country**: `NL` · **SEC CIK**: `0001707753` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `1739.33M` · YoY `17.26%` · GM `76.07%` · OpM `-1.92%` · FCF `18.50%` · SBC `17.16%` · R40 `35.76%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `495.95M` · YoY `17.11%` · GM `75.96%` · OpM `4.45%` · FCF `8.80%` · R40 `25.91%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `112.00%`) · Latest GAAP CAC payback `43.76 mo` (`2026`) · Latest forward EV/NTM `3.33×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=129.62% \| EV/R40=0.2349) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=106.49% \| EV/R40=0.1593)
- **Primary Digest Cards (`8`)**: [`p1101-sec-cf-elastic-nv.md`](../sources/digests/p1101-sec-cf-elastic-nv.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-sec-10k-elastic-nv-2023.md`](../sources/digests/p1102-sec-10k-elastic-nv-2023.md), [`p1102-sec-10k-elastic-nv-2024.md`](../sources/digests/p1102-sec-10k-elastic-nv-2024.md), [`p1102-sec-10k-elastic-nv-2025.md`](../sources/digests/p1102-sec-10k-elastic-nv-2025.md), [`p1102-sec-10k-elastic-nv-2026.md`](../sources/digests/p1102-sec-10k-elastic-nv-2026.md), [`p1102-yahoo-elastic-nv.md`](../sources/digests/p1102-yahoo-elastic-nv.md)

#### 35. MongoDB, Inc. (`MDB`) {#issuer-mdb}

- **Org ID**: `mongodb` · **Country**: `US` · **SEC CIK**: `0001441816` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `8` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `2463.80M` · YoY `22.79%` · GM `71.75%` · OpM `-5.56%` · FCF `20.30%` · SBC `22.34%` · R40 `43.09%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `781.70M` · YoY `24.41%` · GM `72.52%` · OpM `4.37%` · FCF `21.78%` · R40 `46.19%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `121.00%`) · Latest GAAP CAC payback `34.54 mo` (`2026`) · Latest forward EV/NTM `5.36×` (`2026`)
- **AI Pricing Pivot Notes (`8`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=103.37% \| EV/R40=n/a) · `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=108.03% \| EV/R40=n/a)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-mongodb.md`](../sources/digests/p1101-sec-cf-mongodb.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-sec-10k-mongodb-2025.md`](../sources/digests/p1102-sec-10k-mongodb-2025.md), [`p1102-sec-10k-mongodb-2026.md`](../sources/digests/p1102-sec-10k-mongodb-2026.md), [`p1102-yahoo-mongodb.md`](../sources/digests/p1102-yahoo-mongodb.md)

#### 36. New Relic, Inc. (`NEWR`) {#issuer-newr}

- **Org ID**: `new-relic` · **Country**: `US` · **SEC CIK**: `0001448056` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption` · **Exited/Acquired Control**
- **Coverage**: `5` annual / `0` `2026` `10-Q` / `5` benchmark rows · **Span**: `2019..2023`
- **Latest Annual (`2023`, `10-K`)**: Rev `925.63M` · YoY `17.84%` · GM `73.38%` · OpM `-20.01%` · FCF `5.47%` · SBC `17.29%` · R40 `23.31%`
- **Latest `2026` Quarterly**: *None* (`exited/acquired pre-2026`)
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2023`: `118.00%`) · Latest GAAP CAC payback `46.70 mo` (`2023`) · Latest forward EV/NTM `3.33×` (`2022`)
- **AI Pricing Pivot Notes (`5`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=85.01% \| EV/R40=n/a) · `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=56.07% \| EV/R40=n/a) — 10-K: "dollar-based net expansion rate decreased to 115.9%"
- **Primary Digest Cards (`5`)**: [`p1101-sec-cf-new-relic.md`](../sources/digests/p1101-sec-cf-new-relic.md), [`p1102-sec-10k-new-relic-2020.md`](../sources/digests/p1102-sec-10k-new-relic-2020.md), [`p1102-sec-10k-new-relic-2021.md`](../sources/digests/p1102-sec-10k-new-relic-2021.md), [`p1102-sec-10k-new-relic-2022.md`](../sources/digests/p1102-sec-10k-new-relic-2022.md), [`p1102-sec-10k-new-relic-2023.md`](../sources/digests/p1102-sec-10k-new-relic-2023.md)

#### 37. Snowflake Inc. (`SNOW`) {#issuer-snow}

- **Org ID**: `snowflake` · **Country**: `US` · **SEC CIK**: `0001640147` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption`
- **Coverage**: `8` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q4`
- **Latest Annual (`2026`, `10-K`)**: Rev `4683.95M` · YoY `29.16%` · GM `67.17%` · OpM `-30.64%` · FCF `23.92%` · SBC `34.15%` · R40 `53.08%`
- **Latest `2026` Quarterly (`2026-Q4`)**: Rev `1735.38M` · YoY `43.08%` · GM `65.91%` · OpM `-12.94%` · FCF `9.55%` · R40 `52.63%`
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2026`: `125.00%`) · Latest GAAP CAC payback `34.84 mo` (`2026`) · Latest forward EV/NTM `12.04×` (`2026`)
- **AI Pricing Pivot Notes (`7`)**: `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=274.05% \| EV/R40=n/a) · `2021`: Overlay FY2021 (bvp_consensus_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=233.67% \| EV/R40=0.3969)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-snowflake.md`](../sources/digests/p1101-sec-cf-snowflake.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-sec-10k-snowflake-2024.md`](../sources/digests/p1102-sec-10k-snowflake-2024.md), [`p1102-sec-10k-snowflake-2025.md`](../sources/digests/p1102-sec-10k-snowflake-2025.md), [`p1102-sec-10k-snowflake-2026.md`](../sources/digests/p1102-sec-10k-snowflake-2026.md)

#### 38. Splunk Inc. (`SPLK`) {#issuer-splk}

- **Org ID**: `splunk` · **Country**: `US` · **SEC CIK**: `0001353283` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption` · **Exited/Acquired Control**
- **Coverage**: `5` annual / `0` `2026` `10-Q` / `0` benchmark rows · **Span**: `2019..2023`
- **Latest Annual (`2023`, `10-K`)**: Rev `3653.71M` · YoY `36.66%` · GM `77.67%` · OpM `-6.45%` · FCF `11.93%` · SBC `21.60%` · R40 `48.59%`
- **Latest `2026` Quarterly**: *None* (`exited/acquired pre-2026`)
- **Benchmark Snapshot**: Latest NDR status `null` · Latest GAAP CAC payback *null* · Latest forward EV/NTM *null*
- **Primary Digest Cards (`1`)**: [`p1101-sec-cf-splunk.md`](../sources/digests/p1101-sec-cf-splunk.md)

#### 39. Twilio Inc. (`TWLO`) {#issuer-twlo}

- **Org ID**: `twilio` · **Country**: `US` · **SEC CIK**: `0001447669` · **Segment**: `b2b_web_saas` · **Pricing Model**: `usage_consumption`
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `5067.22M` · YoY `13.66%` · GM `48.92%` · OpM `3.11%` · FCF *null* · SBC `11.85%` · R40 *null*
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `1559.54M` · YoY `19.93%` · GM `48.77%` · OpM `9.53%` · FCF *null* · R40 *null*
- **Benchmark Snapshot**: Latest NDR status `exact_disclosed` (latest exact `2025`: `108.00%`) · Latest GAAP CAC payback `35.17 mo` (`2025`) · Latest forward EV/NTM `2.73×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=146.28% \| EV/R40=0.0864) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=110.99% \| EV/R40=0.2965)
- **Primary Digest Cards (`7`)**: [`p1101-sec-cf-twilio.md`](../sources/digests/p1101-sec-cf-twilio.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-sec-10k-twilio-2022.md`](../sources/digests/p1102-sec-10k-twilio-2022.md), [`p1102-sec-10k-twilio-2023.md`](../sources/digests/p1102-sec-10k-twilio-2023.md), [`p1102-sec-10k-twilio-2024.md`](../sources/digests/p1102-sec-10k-twilio-2024.md), [`p1102-sec-10k-twilio-2025.md`](../sources/digests/p1102-sec-10k-twilio-2025.md), [`p1102-yahoo-twilio.md`](../sources/digests/p1102-yahoo-twilio.md)

### 2.4 Outcome-Based (`outcome_based` — Single-Issuer `PLTR` Outlier Isolated) (`n = 1`)

#### 40. Palantir Technologies Inc. (`PLTR`) {#issuer-pltr}

- **Org ID**: `palantir` · **Country**: `US` · **SEC CIK**: `0001321655` · **Segment**: `b2b_web_saas` · **Pricing Model**: `outcome_based` · **Single-Issuer `outcome_based` Outlier (isolate from `non_seat_ex_pltr`)**
- **Coverage**: `7` annual / `3` `2026` `10-Q` / `7` benchmark rows · **Span**: `2019..2026-Q3`
- **Latest Annual (`2025`, `10-K`)**: Rev `4475.45M` · YoY `56.18%` · GM `82.37%` · OpM `31.59%` · FCF `46.94%` · SBC `15.28%` · R40 `103.12%`
- **Latest `2026` Quarterly (`2026-Q3`)**: Rev `2313.41M` · YoY `95.87%` · GM `83.43%` · OpM `46.89%` · FCF `51.72%` · R40 `147.59%`
- **Benchmark Snapshot**: Latest NDR status `retired_from_10k` · Latest GAAP CAC payback `9.56 mo` (`2025`) · Latest forward EV/NTM `75.73×` (`2025`)
- **AI Pricing Pivot Notes (`7`)**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=25.41% \| EV/R40=n/a) · `2020`: Overlay FY2020 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=retired_from_10k \| RuleOfX=66.04% \| EV/R40=0.7295)
- **Primary Digest Cards (`4`)**: [`p1101-sec-cf-palantir.md`](../sources/digests/p1101-sec-cf-palantir.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-sec-10k-palantir-2025.md`](../sources/digests/p1102-sec-10k-palantir-2025.md), [`p1102-yahoo-palantir.md`](../sources/digests/p1102-yahoo-palantir.md)

---

## 3. Supplementary Pricing-Pivot Series (`3`) & Aggregate Benchmark Cohorts (`3`) — Completing `46 / 46` `ticker_or_cohort`

### 3.1 Supplementary Pricing-Pivot Series (`n = 3`)

#### 1. `GTM` — ZoomInfo Technologies Inc. {#cohort-gtm}

- **Org ID**: `zoominfo` · **SEC CIK**: `0001794515` · **Pricing Model**: `per_seat` · **Rows**: `7` benchmark rows · **Span**: `2019..2025`
- **Role & Pivot Notes**: `2019`: Overlay FY2019 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=217.02% \| EV/R40=n/a) · `2020`: Overlay FY2020 (no_ev \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=156.81% \| EV/R40=n/a) · `2021`: Overlay FY2021 (realized_forward_ntm \| gaap_implied_gm_adjusted \| ndr=unassessed \| RuleOfX=150.73% \| EV/R40=0.2602) · `2022`: Overlay FY2022 (bvp_consensus_ntm \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=129.25% \| EV/R40=0.103) — 10-K: "net annual retention rate was 104%" · `2023`: Overlay FY2023 (bvp_consensus_ntm \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=58.73% \| EV/R40=0.1065) — 10-K: "Net Revenue Retention rate as of December 31, 2023 was 87%" · `2024`: Overlay FY2024 (bvp_consensus_ntm \| no_cac \| ndr=exact_disclosed \| RuleOfX=21.02% \| EV/R40=0.177) — 10-K: "net annual retention rate was 87% and 87%" · `2025`: Overlay FY2025 (no_ev \| gaap_implied_gm_adjusted \| ndr=exact_disclosed \| RuleOfX=36.96% \| EV/R40=n/a) — 10-K: "net revenue retention rate was 90% and 87%"
- **Primary Digest Cards (`5`)**: [`p1102-sec-10k-zoominfo-2022.md`](../sources/digests/p1102-sec-10k-zoominfo-2022.md), [`p1102-sec-10k-zoominfo-2023.md`](../sources/digests/p1102-sec-10k-zoominfo-2023.md), [`p1102-sec-10k-zoominfo-2024.md`](../sources/digests/p1102-sec-10k-zoominfo-2024.md), [`p1102-sec-10k-zoominfo-2025.md`](../sources/digests/p1102-sec-10k-zoominfo-2025.md), [`p1102-yahoo-zoominfo.md`](../sources/digests/p1102-yahoo-zoominfo.md)

#### 2. `INTERCOM-FIN` — Intercom, Inc. {#cohort-intercom-fin}

- **Org ID**: `intercom` · **SEC CIK**: `null` · **Pricing Model**: `outcome_based` · **Rows**: `2` benchmark rows · **Span**: `2025-01..2026-12`
- **Role & Pivot Notes**: `2025-01`: Documents strict one-outcome-per-conversation billing boundary and measurable resolution criteria governing $0.99 outcome charges. [Verified HTTP-200 token=outcome, textLen=13880] · `2026-12`: Pure outcome-based pricing benchmark: $0.99 per verified resolved support outcome ($1.99 per voice outcome), deployable across third-party helpdesks without forcing seat migration. [Verified HTTP-200 token=$0.99, textLen=13465]
- **Primary Digest Cards (`2`)**: [`p1102-intercom-fin-outcomes-doc.md`](../sources/digests/p1102-intercom-fin-outcomes-doc.md), [`p1102-intercom-fin-pricing.md`](../sources/digests/p1102-intercom-fin-pricing.md)

#### 3. `ZENDESK-AI` — Zendesk, Inc. {#cohort-zendesk-ai}

- **Org ID**: `zendesk` · **SEC CIK**: `0001463172` · **Pricing Model**: `outcome_based` · **Rows**: `2` benchmark rows · **Span**: `2025-06..2026-12`
- **Role & Pivot Notes**: `2025-06`: Post-take-private Zendesk outcome-based pricing framework linking AI agent fees to verified Automated Resolutions alongside agent seat subscriptions. [Verified HTTP-200 token=Outcome-based pricing, textLen=34069] · `2026-12`: Zendesk hybrid agent-seat plus automated-resolution AI agent packaging, reflecting the transition from pure pre-AI seat licensing (taken private Nov 2022) to outcome-linked metering. [Verified HTTP-200 token=AI agent, textLen=23545]
- **Primary Digest Cards (`2`)**: [`p1102-zendesk-ai-agents.md`](../sources/digests/p1102-zendesk-ai-agents.md), [`p1102-zendesk-obp-blog.md`](../sources/digests/p1102-zendesk-obp-blog.md)

### 3.2 Aggregate Benchmark Cohorts (`n = 3`)

#### 1. `BENCHMARKIT-PRIVATE-SAAS` {#cohort-benchmarkit-private-saas}

- **Segment**: `b2b_web_saas` · **Rows**: `2` aggregate index/survey snapshots · **Span**: `2024..2025` · **Evidence Tier**: `E2_DISCLOSED_QUALITATIVE`
- **Snapshots**: `2024`: EV/NTM *null*, NDR *null*, CAC *null*, R40 *null* · `2025`: EV/NTM *null*, NDR `101.0%`, CAC *null*, R40 *null*
- **Primary Digest Cards (`2`)**: [`p1102-benchmarkit-2024.md`](../sources/digests/p1102-benchmarkit-2024.md), [`p1102-benchmarkit-2025.md`](../sources/digests/p1102-benchmarkit-2025.md)

#### 2. `BVP-EMCLOUD` {#cohort-bvp-emcloud}

- **Segment**: `b2b_web_saas` · **Rows**: `10` aggregate index/survey snapshots · **Span**: `2021-03..2026-12` · **Evidence Tier**: `E1_DISCLOSED_EXACT`
- **Snapshots**: `2021-03`: EV/NTM `14.00×`, NDR *null*, CAC *null*, R40 `35.44%` · `2021-08`: EV/NTM `14.13×`, NDR *null*, CAC *null*, R40 `38.98%` · `2021-12`: EV/NTM `10.17×`, NDR *null*, CAC *null*, R40 `42.29%` · `2022-11`: EV/NTM `3.97×`, NDR *null*, CAC *null*, R40 `36.56%` · `2023-11`: EV/NTM `5.32×`, NDR *null*, CAC *null*, R40 `31.34%` · `2024-12`: EV/NTM `6.60×`, NDR *null*, CAC *null*, R40 `35.30%` · `2025-10`: EV/NTM `5.16×`, NDR *null*, CAC *null*, R40 `38.10%` · `2026-05`: EV/NTM `3.37×`, NDR *null*, CAC *null*, R40 `39.70%` · `2026-09`: EV/NTM `4.52×`, NDR *null*, CAC *null*, R40 `39.74%` · `2026-12`: EV/NTM `4.31×`, NDR *null*, CAC *null*, R40 `40.47%`
- **Primary Digest Cards (`10`)**: [`p1102-bvp-emcloud-2021-03.md`](../sources/digests/p1102-bvp-emcloud-2021-03.md), [`p1102-bvp-emcloud-2021-08.md`](../sources/digests/p1102-bvp-emcloud-2021-08.md), [`p1102-bvp-emcloud-2021-12.md`](../sources/digests/p1102-bvp-emcloud-2021-12.md), [`p1102-bvp-emcloud-2022-11.md`](../sources/digests/p1102-bvp-emcloud-2022-11.md), [`p1102-bvp-emcloud-2023-11.md`](../sources/digests/p1102-bvp-emcloud-2023-11.md), [`p1102-bvp-emcloud-2024-12.md`](../sources/digests/p1102-bvp-emcloud-2024-12.md), [`p1102-bvp-emcloud-2025-10.md`](../sources/digests/p1102-bvp-emcloud-2025-10.md), [`p1102-bvp-emcloud-2026-05.md`](../sources/digests/p1102-bvp-emcloud-2026-05.md), [`p1102-bvp-emcloud-2026-09.md`](../sources/digests/p1102-bvp-emcloud-2026-09.md), [`p1102-bvp-emcloud-2026-12.md`](../sources/digests/p1102-bvp-emcloud-2026-12.md)

#### 3. `KEYBANC-SAPPHIRE-PRIVATE-SAAS` {#cohort-keybanc-sapphire-private-saas}

- **Segment**: `b2b_web_saas` · **Rows**: `3` aggregate index/survey snapshots · **Span**: `2023..2025` · **Evidence Tier**: `E2_DISCLOSED_QUALITATIVE`
- **Snapshots**: `2023`: EV/NTM `6.00×`, NDR `104.0%`, CAC `23.0 mo`, R40 *null* · `2024`: EV/NTM `5.50×`, NDR `101.0%`, CAC *null*, R40 *null* · `2025`: EV/NTM *null*, NDR *null*, CAC *null*, R40 *null*
- **Primary Digest Cards (`3`)**: [`p1102-kb-sapphire-2023-pr.md`](../sources/digests/p1102-kb-sapphire-2023-pr.md), [`p1102-kb-sapphire-2024-pr.md`](../sources/digests/p1102-kb-sapphire-2024-pr.md), [`p1102-kb-sapphire-2025-pr.md`](../sources/digests/p1102-kb-sapphire-2025-pr.md)

---

## 4. Complete 1:1 Anchored Profiles — `9 / 9` `post_ai_archetypes` (`54` Balanced Cohort Analogs)

### 1. Embedded Transaction & Payment Rail {#arch-embedded-transaction-rail}

- **ID**: `arch-embedded-transaction-rail` · **Class**: `embedded_transaction_rail` · **Negative Control**: `false` · **Horizon**: `2026_2028` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=1` → **`code_insulation=5`** (`= 6 - exposure`) · `non_code_moat=5` · `ownership_resilience=2` · `cac_defensibility=5`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=true` · `P(#1)=47.99%` · `P(Top-3)=65.02%` · `P(#9)=0.00%` · `meanRank=2.75` (`1–6`) · Dominated by: *None (Pareto frontier)* · Dominates: `arch-outcome-priced-vertical-agent`, `arch-proprietary-data-system-of-record`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Developer-first SDK/API defaults embedded inside merchant, SaaS, and platform checkouts, compounding through cross-border acquiring, sponsor-bank networks, and instant-rail certification.
- **Monetization & Ownership**: Percentage-of-GMV/TPV take rate plus FX, fraud/underwriting, and instant-payout spread; operationally tethered cloud/regulated ledger with high switching friction and merchant lock-in risk.
- **Linked Rings (`4`)**: `2`, `2D`, `3D`, `4` · **Linked Blockers (`3`)**: `blk/liability-insurability-trust`, `blk/macro-demand-fiscal-shock`, `blk/adversarial-agentic-security`
- **Balanced Cohort Analogs (`6` — `3` alive / `3` non-survivor / `0` `offline_perpetual`)**: [`stripe-payments`](./product-cohort-and-ownership-events-catalog.md#stripe-payments) (active, `cloud_revocable`), [`shopify-commerce`](./product-cohort-and-ownership-events-catalog.md#shopify-commerce) (active, `cloud_revocable`), [`uber-mobility`](./product-cohort-and-ownership-events-catalog.md#uber-mobility) (active, `cloud_revocable`), [`fast-checkout`](./product-cohort-and-ownership-events-catalog.md#fast-checkout) (failed_bankrupt, `cloud_revocable`), [`convoy-freight`](./product-cohort-and-ownership-events-catalog.md#convoy-freight) (failed_bankrupt, `cloud_revocable`), [`groupon-deals`](./product-cohort-and-ownership-events-catalog.md#groupon-deals) (zombie, `cloud_revocable`)
- **Steelmanned Failure Mode**: Subsidized checkout/freight unit economics with weak fraud/chargeback discipline burn cash rapidly (Fast, Convoy), merchant-discounting deals collapse once acquisition subsidies end (Groupon), and sovereign instant-payment rails (FedNow/PIX/UPI) or agentic checkout routing can compress card-interchange spreads.
- **Bull Confirmation Trigger**: Through 2028-Q4, leading embedded payment-rail platforms sustain positive operating leverage and net take-rate variance within <= 15 bps while capturing >= 20% of autonomous agent-to-merchant metered transaction volume.
- **Bear Falsification Trigger**: By 2028-Q4, account-to-account instant rails and AI checkout routers compress net merchant-acquiring take rates by >= 30% across mature e-commerce cohorts, erasing software-subsidy margins.
- **Sources (`12`)**: [`p1106-sec-shopify-10k-fy2025.md`](../sources/digests/p1106-sec-shopify-10k-fy2025.md) (`src-p1106-sec-shopify-10k-fy2025`), [`p1106-stripe-connect-docs.md`](../sources/digests/p1106-stripe-connect-docs.md) (`src-p1106-stripe-connect-docs`), [`p1106-stripe-billing-usage.md`](../sources/digests/p1106-stripe-billing-usage.md) (`src-p1106-stripe-billing-usage`), [`p1106-fed-fednow-about.md`](../sources/digests/p1106-fed-fednow-about.md) (`src-p1106-fed-fednow-about`), [`p1106-shopify-payments-docs.md`](../sources/digests/p1106-shopify-payments-docs.md) (`src-p1106-shopify-payments-docs`), [`p1106-oa-rysman-2009.md`](../sources/digests/p1106-oa-rysman-2009.md) (`src-p1106-oa-rysman-2009`), [`p1106-oa-rochet-tirole-2002.md`](../sources/digests/p1106-oa-rochet-tirole-2002.md) (`src-p1106-oa-rochet-tirole-2002`), [`p1106-oa-varian-2010.md`](../sources/digests/p1106-oa-varian-2010.md) (`src-p1106-oa-varian-2010`), [`p1106-oa-philippon-2015.md`](../sources/digests/p1106-oa-philippon-2015.md) (`src-p1106-oa-philippon-2015`), [`p1106-oa-berg-fuster-puri-2022.md`](../sources/digests/p1106-oa-berg-fuster-puri-2022.md) (`src-p1106-oa-berg-fuster-puri-2022`), [`p1106-oa-fuster-2019.md`](../sources/digests/p1106-oa-fuster-2019.md) (`src-p1106-oa-fuster-2019`), [`p1106-oa-economides-1996.md`](../sources/digests/p1106-oa-economides-1996.md) (`src-p1106-oa-economides-1996`)

### 2. Human-Trust & Curated Network Marketplace {#arch-human-trust-curated-network}

- **ID**: `arch-human-trust-curated-network` · **Class**: `human_trust_curated_network` · **Negative Control**: `false` · **Horizon**: `2028_2031` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=2` → **`code_insulation=4`** (`= 6 - exposure`) · `non_code_moat=4` · `ownership_resilience=3` · `cac_defensibility=5`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=true` · `P(#1)=2.17%` · `P(Top-3)=24.77%` · `P(#9)=0.00%` · `meanRank=4.43` (`1–7`) · Dominated by: *None (Pareto frontier)* · Dominates: `arch-outcome-priced-vertical-agent`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Direct habit-forming community participation, verified human-authored reputation graphs, identity-anchored peer reviews, and two-sided liquidity flywheel avoiding paid-search auctions.
- **Monetization & Ownership**: Two-sided marketplace take rate, native community advertising, and commercial API/data-licensing revenue; platform owns identity graph and curation rules, creating moderate lock-in tension.
- **Linked Rings (`5`)**: `1B`, `2C`, `2D`, `3C`, `3D` · **Linked Blockers (`3`)**: `blk/static-data-exhaustion`, `blk/adversarial-agentic-security`, `blk/verification-gap`
- **Balanced Cohort Analogs (`6` — `4` alive / `2` non-survivor / `0` `offline_perpetual`)**: [`reddit-platform`](./product-cohort-and-ownership-events-catalog.md#reddit-platform) (active, `cloud_revocable`), [`strava-fitness`](./product-cohort-and-ownership-events-catalog.md#strava-fitness) (active, `cloud_revocable`), [`airbnb-platform`](./product-cohort-and-ownership-events-catalog.md#airbnb-platform) (active, `cloud_revocable`), [`valve-steam`](./product-cohort-and-ownership-events-catalog.md#valve-steam) (active, `drm_tethered`), [`chegg-study`](./product-cohort-and-ownership-events-catalog.md#chegg-study) (zombie, `cloud_revocable`), [`clubhouse-audio`](./product-cohort-and-ownership-events-catalog.md#clubhouse-audio) (zombie, `cloud_revocable`)
- **Steelmanned Failure Mode**: Synthetic AI slop and automated sybil reviews erode trust-graph signal quality while AI search answers intercept informational demand before users reach the community (Chegg collapse), and transient synchronous-audio fads lose retention rapidly (Clubhouse); API gating can trigger moderator revolts.
- **Bull Confirmation Trigger**: Through 2030-Q4, verified human-curated networks sustain >= 60% direct/app-originating traffic (independent of search referral) and grow high-margin commercial human-data licensing or transaction take revenue >= 15% YoY.
- **Bear Falsification Trigger**: By 2030-Q4, bot/synthetic content exceeds >= 30% of perceived active contributions without effective proof-of-humanity controls, driving >= 25% YoY declines in verified DAU and commercial API licensing renewals.
- **Sources (`13`)**: [`p1106-sec-reddit-10k-fy2025.md`](../sources/digests/p1106-sec-reddit-10k-fy2025.md) (`src-p1106-sec-reddit-10k-fy2025`), [`p1106-sec-airbnb-10k-fy2025.md`](../sources/digests/p1106-sec-airbnb-10k-fy2025.md) (`src-p1106-sec-airbnb-10k-fy2025`), [`p1106-reddit-data-api-wiki.md`](../sources/digests/p1106-reddit-data-api-wiki.md) (`src-p1106-reddit-data-api-wiki`), [`p1106-wikimedia-ai-humans-first.md`](../sources/digests/p1106-wikimedia-ai-humans-first.md) (`src-p1106-wikimedia-ai-humans-first`), [`p1106-steamworks-pricing.md`](../sources/digests/p1106-steamworks-pricing.md) (`src-p1106-steamworks-pricing`), [`p1106-oa-akerlof-1970.md`](../sources/digests/p1106-oa-akerlof-1970.md) (`src-p1106-oa-akerlof-1970`), [`p1106-oa-shapiro-1983.md`](../sources/digests/p1106-oa-shapiro-1983.md) (`src-p1106-oa-shapiro-1983`), [`p1106-oa-spence-1973.md`](../sources/digests/p1106-oa-spence-1973.md) (`src-p1106-oa-spence-1973`), [`p1106-oa-resnick-2000.md`](../sources/digests/p1106-oa-resnick-2000.md) (`src-p1106-oa-resnick-2000`), [`p1106-oa-tadelis-2016.md`](../sources/digests/p1106-oa-tadelis-2016.md) (`src-p1106-oa-tadelis-2016`), [`p1106-oa-cabral-hortacsu-2010.md`](../sources/digests/p1106-oa-cabral-hortacsu-2010.md) (`src-p1106-oa-cabral-hortacsu-2010`), [`p1106-oa-luca-2011.md`](../sources/digests/p1106-oa-luca-2011.md) (`src-p1106-oa-luca-2011`), [`p1106-oa-einav-2016.md`](../sources/digests/p1106-oa-einav-2016.md) (`src-p1106-oa-einav-2016`)

### 3. Local-First Sovereign Owned Software {#arch-local-first-sovereign-owned}

- **ID**: `arch-local-first-sovereign-owned` · **Class**: `local_first_sovereign_owned` · **Negative Control**: `false` · **Horizon**: `2028_2031` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=3` → **`code_insulation=3`** (`= 6 - exposure`) · `non_code_moat=3` · `ownership_resilience=5` · `cac_defensibility=4`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=false` · `P(#1)=0.00%` · `P(Top-3)=21.78%` · `P(#9)=0.00%` · `meanRank=5.49` (`2–7`) · Dominated by: `arch-open-core-protocol-runtime` · Dominates: `arch-outcome-priced-vertical-agent`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Developer and power-user word-of-mouth, open-format community ecosystems, self-hosted repositories, and privacy-sensitive SMB/prosumer direct downloads.
- **Monetization & Ownership**: One-time perpetual binary license, BYO-key local inference, or optional end-to-end encrypted sync add-on with offline-readable files surviving vendor exit.
- **Linked Rings (`4`)**: `1A`, `2C`, `2D`, `3C` · **Linked Blockers (`3`)**: `blk/liability-insurability-trust`, `blk/wave3-privacy-telemetry`, `blk/ood-algorithmic-novelty`
- **Balanced Cohort Analogs (`6` — `5` alive / `1` non-survivor / `4` `offline_perpetual`)**: [`obsidian-notes`](./product-cohort-and-ownership-events-catalog.md#obsidian-notes) (active, `offline_perpetual`), [`ollama-local-llm`](./product-cohort-and-ownership-events-catalog.md#ollama-local-llm) (active, `offline_perpetual`), [`sqlite-db`](./product-cohort-and-ownership-events-catalog.md#sqlite-db) (active, `offline_perpetual`), [`zed-editor`](./product-cohort-and-ownership-events-catalog.md#zed-editor) (active, `offline_perpetual`), [`skiff-privacy-suite`](./product-cohort-and-ownership-events-catalog.md#skiff-privacy-suite) (sunset, `cloud_revocable`), [`serif-affinity-designer`](./product-cohort-and-ownership-events-catalog.md#serif-affinity-designer) (acquired, `drm_tethered`)
- **Steelmanned Failure Mode**: One-time licensing starves recurring R&D and cloud AI inference COGS, enterprise buyers demand centralized RBAC/SOC2/e-discovery beyond pure client-side CRDTs, and acquisition exits can reverse ownership terms overnight (Skiff sunset; Serif Affinity absorbed into Canva).
- **Bull Confirmation Trigger**: By 2030-Q4, >= 25% of surveyed SMB/prosumer knowledge-tool spend accrues to local-first, BYO-key, or perpetual-fallback products and >= 1 OSI-permissive <= 128 GB local model narrows the frontier ECI gap to <= 5 points.
- **Bear Falsification Trigger**: By 2030-Q4, frontier cloud ECI gap remains >= 15 points and >= 75% of leading local-first/local-AI vendors derive > 80% of revenue from metered cloud tiers while cloud-to-offline reversals stay < 5%.
- **Sources (`7`)**: [`p1106-home-assistant-install.md`](../sources/digests/p1106-home-assistant-install.md) (`src-p1106-home-assistant-install`), [`p1106-zed-about.md`](../sources/digests/p1106-zed-about.md) (`src-p1106-zed-about`), [`p1106-syncthing-security.md`](../sources/digests/p1106-syncthing-security.md) (`src-p1106-syncthing-security`), [`p1106-oa-baldwin-clark-2000.md`](../sources/digests/p1106-oa-baldwin-clark-2000.md) (`src-p1106-oa-baldwin-clark-2000`), [`p1106-oa-chesbrough-2010.md`](../sources/digests/p1106-oa-chesbrough-2010.md) (`src-p1106-oa-chesbrough-2010`), [`p1106-oa-dierickx-cool-1989.md`](../sources/digests/p1106-oa-dierickx-cool-1989.md) (`src-p1106-oa-dierickx-cool-1989`), [`p1106-oa-tucker-2019.md`](../sources/digests/p1106-oa-tucker-2019.md) (`src-p1106-oa-tucker-2019`)

### 4. Open-Core Protocol & Neutral Runtime {#arch-open-core-protocol-runtime}

- **ID**: `arch-open-core-protocol-runtime` · **Class**: `open_core_protocol_runtime` · **Negative Control**: `false` · **Horizon**: `2026_2028` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=2` → **`code_insulation=4`** (`= 6 - exposure`) · `non_code_moat=4` · `ownership_resilience=5` · `cac_defensibility=4`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=true` · `P(#1)=40.35%` · `P(Top-3)=52.12%` · `P(#9)=0.00%` · `meanRank=3.08` (`1–6`) · Dominated by: *None (Pareto frontier)* · Dominates: `arch-local-first-sovereign-owned`, `arch-outcome-priced-vertical-agent`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Bottom-up developer adoption via OSI/neutral-foundation repositories, package registries, wire-protocol standards (MCP/CNCF), and cloud-marketplace one-click deployments.
- **Monetization & Ownership**: Free OSI-licensed core runtime guaranteeing anti-lock-in exit rights, paired with commercial enterprise governance, RBAC, SLA, and managed-control-plane hosting tiers.
- **Linked Rings (`5`)**: `1A`, `2C`, `2D`, `3`, `3D` · **Linked Blockers (`3`)**: `blk/capex-depreciation-patience`, `blk/adversarial-agentic-security`, `blk/verification-gap`
- **Balanced Cohort Analogs (`6` — `4` alive / `2` non-survivor / `4` `offline_perpetual`)**: [`gitlab-devops`](./product-cohort-and-ownership-events-catalog.md#gitlab-devops) (active, `drm_tethered`), [`mongodb-atlas`](./product-cohort-and-ownership-events-catalog.md#mongodb-atlas) (active, `cloud_revocable`), [`llama-cpp-runtime`](./product-cohort-and-ownership-events-catalog.md#llama-cpp-runtime) (active, `offline_perpetual`), [`valkey-db`](./product-cohort-and-ownership-events-catalog.md#valkey-db) (active, `offline_perpetual`), [`rethinkdb-db`](./product-cohort-and-ownership-events-catalog.md#rethinkdb-db) (failed_bankrupt, `offline_perpetual`), [`centos-linux`](./product-cohort-and-ownership-events-catalog.md#centos-linux) (sunset, `offline_perpetual`)
- **Steelmanned Failure Mode**: Hyperscalers fork permissive cores and absorb managed hosting revenue without contributing proportionally, while relicensing to SSPL/BSL/FSL fractures developer trust and triggers retaliatory foundation forks (Valkey, CentOS Stream), or commercialization fails outright (RethinkDB).
- **Bull Confirmation Trigger**: By 2028-Q4, neutral-foundation or open-core protocol runtimes power >= 40% of new production enterprise AI agent/tool integrations and >= 2 independent vendors exceed $1B ARR with OSI-permissive cores intact.
- **Bear Falsification Trigger**: By 2028-Q4, >= 60% of venture-backed open-core AI runtimes retreat from OSI licenses to source-available/proprietary cloud gates or fail to exceed 10% paid enterprise conversion on top of free self-hosted deployments.
- **Sources (`7`)**: [`p1106-cncf-about.md`](../sources/digests/p1106-cncf-about.md) (`src-p1106-cncf-about`), [`p1106-linux-foundation-about.md`](../sources/digests/p1106-linux-foundation-about.md) (`src-p1106-linux-foundation-about`), [`p1106-mcp-spec-2025.md`](../sources/digests/p1106-mcp-spec-2025.md) (`src-p1106-mcp-spec-2025`), [`p1106-oa-baldwin-clark-2000.md`](../sources/digests/p1106-oa-baldwin-clark-2000.md) (`src-p1106-oa-baldwin-clark-2000`), [`p1106-oa-economides-1996.md`](../sources/digests/p1106-oa-economides-1996.md) (`src-p1106-oa-economides-1996`), [`p1106-oa-chesbrough-2010.md`](../sources/digests/p1106-oa-chesbrough-2010.md) (`src-p1106-oa-chesbrough-2010`), [`p1106-oa-jacobides-2006.md`](../sources/digests/p1106-oa-jacobides-2006.md) (`src-p1106-oa-jacobides-2006`)

### 5. Outcome-Priced Vertical Agent {#arch-outcome-priced-vertical-agent}

- **ID**: `arch-outcome-priced-vertical-agent` · **Class**: `outcome_priced_vertical_agent` · **Negative Control**: `false` · **Horizon**: `2026_2028` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=3` → **`code_insulation=3`** (`= 6 - exposure`) · `non_code_moat=3` · `ownership_resilience=2` · `cac_defensibility=3`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=false` · `P(#1)=0.00%` · `P(Top-3)=0.00%` · `P(#9)=0.00%` · `meanRank=8.00` (`8–8`) · Dominated by: `arch-embedded-transaction-rail`, `arch-human-trust-curated-network`, `arch-local-first-sovereign-owned`, `arch-open-core-protocol-runtime`, `arch-physical-hardware-coupled`, `arch-proprietary-data-system-of-record`, `arch-regulated-liability-verification` · Dominates: `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Enterprise founder-led and domain-partner sales embedding directly into existing CRM, ticketing, legal, or RCM workflows with outcome-verified pilot proof.
- **Monetization & Ownership**: Per-resolution, per-case, or hybrid base-plus-outcome fee replacing seat licenses; cloud-revocable execution layer requiring live inference and audit logging.
- **Linked Rings (`4`)**: `1A`, `2D`, `3C`, `4` · **Linked Blockers (`4`)**: `blk/compounding-step-decay`, `blk/verification-gap`, `blk/adversarial-agentic-security`, `blk/liability-insurability-trust`
- **Balanced Cohort Analogs (`6` — `3` alive / `3` non-survivor / `0` `offline_perpetual`)**: [`sierra-cx-agent`](./product-cohort-and-ownership-events-catalog.md#sierra-cx-agent) (active, `cloud_revocable`), [`intercom-fin`](./product-cohort-and-ownership-events-catalog.md#intercom-fin) (active, `cloud_revocable`), [`harvey-legal-ai`](./product-cohort-and-ownership-events-catalog.md#harvey-legal-ai) (active, `cloud_revocable`), [`olive-ai-healthcare`](./product-cohort-and-ownership-events-catalog.md#olive-ai-healthcare) (failed_bankrupt, `cloud_revocable`), [`bench-accounting`](./product-cohort-and-ownership-events-catalog.md#bench-accounting) (failed_bankrupt, `cloud_revocable`), [`c3-ai-suite`](./product-cohort-and-ownership-events-catalog.md#c3-ai-suite) (zombie, `cloud_revocable`)
- **Steelmanned Failure Mode**: Attribution disputes over what qualifies as a resolved outcome, human-in-the-loop fallback labor hidden inside gross margins, and incumbent CRM/helpdesk suites bundling native agents at near-zero marginal distribution cost can collapse net margins to services-firm levels (as seen in Olive AI and Bench).
- **Bull Confirmation Trigger**: By 2028-Q4, >= 3 audited public or Form S-1 vertical-agent vendors sustain >= 65% GAAP gross margin and >= 110% NDR with >= 50% of revenue billed strictly per verified outcome rather than seats or token passthrough.
- **Bear Falsification Trigger**: By 2028-Q4, median vertical-agent GAAP gross margin falls below 50% under inference and QA labor costs, or > 60% of enterprise buyers revert to incumbent-bundled agents within 24 months of pilot.
- **Sources (`12`)**: [`p1106-sierra-about.md`](../sources/digests/p1106-sierra-about.md) (`src-p1106-sierra-about`), [`p1106-sierra-customers.md`](../sources/digests/p1106-sierra-customers.md) (`src-p1106-sierra-customers`), [`p1106-harvey-company.md`](../sources/digests/p1106-harvey-company.md) (`src-p1106-harvey-company`), [`p1106-harvey-security.md`](../sources/digests/p1106-harvey-security.md) (`src-p1106-harvey-security`), [`p1106-stripe-billing-usage.md`](../sources/digests/p1106-stripe-billing-usage.md) (`src-p1106-stripe-billing-usage`), [`p1106-openai-canvas-intro.md`](../sources/digests/p1106-openai-canvas-intro.md) (`src-p1106-openai-canvas-intro`), [`p1106-github-copilot-agent.md`](../sources/digests/p1106-github-copilot-agent.md) (`src-p1106-github-copilot-agent`), [`p1106-sequoia-act-two.md`](../sources/digests/p1106-sequoia-act-two.md) (`src-p1106-sequoia-act-two`), [`p1106-oa-holmstrom-1979.md`](../sources/digests/p1106-oa-holmstrom-1979.md) (`src-p1106-oa-holmstrom-1979`), [`p1106-oa-eisenhardt-1989.md`](../sources/digests/p1106-oa-eisenhardt-1989.md) (`src-p1106-oa-eisenhardt-1989`), [`p1106-oa-lambrecht-skiera-2006.md`](../sources/digests/p1106-oa-lambrecht-skiera-2006.md) (`src-p1106-oa-lambrecht-skiera-2006`), [`p1106-oa-teece-2010.md`](../sources/digests/p1106-oa-teece-2010.md) (`src-p1106-oa-teece-2010`)

### 6. Physical Hardware-Coupled Software & Systems {#arch-physical-hardware-coupled}

- **ID**: `arch-physical-hardware-coupled` · **Class**: `physical_hardware_coupled` · **Negative Control**: `false` · **Horizon**: `2030_2035` · **Tier**: `E5_STRUCTURAL_ESTIMATE`
- **4 Scored Axes + Derived Insulation**: `exposure=1` → **`code_insulation=5`** (`= 6 - exposure`) · `non_code_moat=5` · `ownership_resilience=3` · `cac_defensibility=4`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=true` · `P(#1)=22.50%` · `P(Top-3)=87.10%` · `P(#9)=0.00%` · `meanRank=2.30` (`1–5`) · Dominated by: *None (Pareto frontier)* · Dominates: `arch-outcome-priced-vertical-agent`, `arch-proprietary-data-system-of-record`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Integrated hardware-OEM retail, industrial/broadcast integrator networks, embedded device pre-installation, and physical supply-chain channel partnerships.
- **Monetization & Ownership**: Upfront hardware margin subsidizing perpetual or long-cycle bundled software, optional pro studio keys, and maintenance/fleet service contracts; shielded from pure-code cloning by atoms.
- **Linked Rings (`5`)**: `2`, `2B`, `2D`, `3`, `3C` · **Linked Blockers (`4`)**: `blk/physical-wetlab-latency`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, `blk/capex-depreciation-patience`
- **Balanced Cohort Analogs (`6` — `3` alive / `3` non-survivor / `2` `offline_perpetual`)**: [`blackmagic-davinci-resolve`](./product-cohort-and-ownership-events-catalog.md#blackmagic-davinci-resolve) (active, `offline_perpetual`), [`home-assistant-os`](./product-cohort-and-ownership-events-catalog.md#home-assistant-os) (active, `offline_perpetual`), [`apple-macos`](./product-cohort-and-ownership-events-catalog.md#apple-macos) (active, `drm_tethered`), [`humane-ai-pin`](./product-cohort-and-ownership-events-catalog.md#humane-ai-pin) (sunset, `cloud_revocable`), [`rabbit-r1-os`](./product-cohort-and-ownership-events-catalog.md#rabbit-r1-os) (zombie, `cloud_revocable`), [`bird-micromobility`](./product-cohort-and-ownership-events-catalog.md#bird-micromobility) (failed_bankrupt, `cloud_revocable`)
- **Steelmanned Failure Mode**: Inventory financing, BOM cost shocks, geopolitical component chokepoints, unit-economics depreciation, and consumer refusal to carry single-purpose AI gadgets destroy hardware-coupled ventures far faster than SaaS (Humane AI Pin, Rabbit r1, Bird micromobility).
- **Bull Confirmation Trigger**: Through 2033-Q4, profitable integrated hardware-software platforms with local silicon or industrial actuation sustain >= 40% blended gross margins and low churn while pure-play AI software rivals suffer margin compression below 55%.
- **Bear Falsification Trigger**: By 2033-Q4, commoditized white-label hardware plus open-weight OS stacks collapse incumbent integrated hardware-software gross margins below 25%, or supply-chain/tariff shocks stall fleet deployment growth below IFR baseline.
- **Sources (`5`)**: [`p1106-apple-silicon-dev.md`](../sources/digests/p1106-apple-silicon-dev.md) (`src-p1106-apple-silicon-dev`), [`p1106-blackmagic-resolve-studio.md`](../sources/digests/p1106-blackmagic-resolve-studio.md) (`src-p1106-blackmagic-resolve-studio`), [`p1106-oa-jacobides-2006.md`](../sources/digests/p1106-oa-jacobides-2006.md) (`src-p1106-oa-jacobides-2006`), [`p1106-oa-baldwin-clark-2000.md`](../sources/digests/p1106-oa-baldwin-clark-2000.md) (`src-p1106-oa-baldwin-clark-2000`), [`p1106-oa-teece-2007.md`](../sources/digests/p1106-oa-teece-2007.md) (`src-p1106-oa-teece-2007`)

### 7. Proprietary Data System of Record {#arch-proprietary-data-system-of-record}

- **ID**: `arch-proprietary-data-system-of-record` · **Class**: `proprietary_data_system_of_record` · **Negative Control**: `false` · **Horizon**: `2026_2028` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=2` → **`code_insulation=4`** (`= 6 - exposure`) · `non_code_moat=5` · `ownership_resilience=2` · `cac_defensibility=4`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=false` · `P(#1)=0.00%` · `P(Top-3)=0.00%` · `P(#9)=0.00%` · `meanRank=5.96` (`4–7`) · Dominated by: `arch-embedded-transaction-rail`, `arch-physical-hardware-coupled`, `arch-regulated-liability-verification` · Dominates: `arch-outcome-priced-vertical-agent`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Top-down enterprise CIO/CFO procurement, global systems-integrator implementation channels, and multi-year cross-department suite expansion agreements.
- **Monetization & Ownership**: Annual multi-year enterprise platform commits mixing capacity, seats, and data-egress governance; high switching costs anchored in historical state and schema gravity.
- **Linked Rings (`4`)**: `1B`, `2D`, `3D`, `4` · **Linked Blockers (`3`)**: `blk/static-data-exhaustion`, `blk/wave3-privacy-telemetry`, `blk/liability-insurability-trust`
- **Balanced Cohort Analogs (`6` — `4` alive / `2` non-survivor / `1` `offline_perpetual`)**: [`salesforce-crm`](./product-cohort-and-ownership-events-catalog.md#salesforce-crm) (active, `cloud_revocable`), [`servicenow-platform`](./product-cohort-and-ownership-events-catalog.md#servicenow-platform) (active, `cloud_revocable`), [`workday-hcm`](./product-cohort-and-ownership-events-catalog.md#workday-hcm) (active, `cloud_revocable`), [`sap-r2-s4hana`](./product-cohort-and-ownership-events-catalog.md#sap-r2-s4hana) (active, `cloud_revocable`), [`ashton-tate-dbase`](./product-cohort-and-ownership-events-catalog.md#ashton-tate-dbase) (zombie, `offline_perpetual`), [`evernote-notes`](./product-cohort-and-ownership-events-catalog.md#evernote-notes) (zombie, `cloud_revocable`)
- **Steelmanned Failure Mode**: If autonomous agents decouple UI and workflow state onto open lakehouse/ontology layers, incumbent SoRs suffer seat deflation, headcount-linked ARR compression, and pricing backlash; legacy database/note incumbents also decay when portability or architectural transitions stall (dBase, Evernote).
- **Bull Confirmation Trigger**: Through 2028-Q4, core public ERP/CRM/ITSM incumbents preserve median NDR >= 105% and <= 3% net logo attrition to bespoke internal AI rebuilds while capturing metered agent/data-cloud add-on growth.
- **Bear Falsification Trigger**: By 2028-Q4, >= 20% of Fortune 1000 enterprises complete full production migration off a core ERP/CRM/HCM system of record onto AI-generated internal software or thin open-table stacks without third-party SoR replacement.
- **Sources (`8`)**: [`p1106-snowflake-architecture.md`](../sources/digests/p1106-snowflake-architecture.md) (`src-p1106-snowflake-architecture`), [`p1106-palantir-foundry.md`](../sources/digests/p1106-palantir-foundry.md) (`src-p1106-palantir-foundry`), [`p1106-oa-barney-1991.md`](../sources/digests/p1106-oa-barney-1991.md) (`src-p1106-oa-barney-1991`), [`p1106-oa-teece-2007.md`](../sources/digests/p1106-oa-teece-2007.md) (`src-p1106-oa-teece-2007`), [`p1106-oa-dierickx-cool-1989.md`](../sources/digests/p1106-oa-dierickx-cool-1989.md) (`src-p1106-oa-dierickx-cool-1989`), [`p1106-oa-bajari-2019.md`](../sources/digests/p1106-oa-bajari-2019.md) (`src-p1106-oa-bajari-2019`), [`p1106-oa-tucker-2019.md`](../sources/digests/p1106-oa-tucker-2019.md) (`src-p1106-oa-tucker-2019`), [`p1106-oa-goldfarb-2023.md`](../sources/digests/p1106-oa-goldfarb-2023.md) (`src-p1106-oa-goldfarb-2023`)

### 8. Regulated Liability & Verification Infrastructure {#arch-regulated-liability-verification}

- **ID**: `arch-regulated-liability-verification` · **Class**: `regulated_liability_verification` · **Negative Control**: `false` · **Horizon**: `2028_2031` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **4 Scored Axes + Derived Insulation**: `exposure=1` → **`code_insulation=5`** (`= 6 - exposure`) · `non_code_moat=5` · `ownership_resilience=3` · `cac_defensibility=4`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=true` · `P(#1)=22.50%` · `P(Top-3)=87.10%` · `P(#9)=0.00%` · `meanRank=2.30` (`1–5`) · Dominated by: *None (Pareto frontier)* · Dominates: `arch-outcome-priced-vertical-agent`, `arch-proprietary-data-system-of-record`, `arch-thin-ai-wrapper-crud-control`
- **Distribution**: Board-mandated compliance, audit, CISO, and general-counsel procurement gated by FedRAMP, PCI DSS, FDA PCCP, OCC/FDIC TPRM, and EU AI Act certification pipelines.
- **Monetization & Ownership**: Annual audited-assurance, transaction-verification, and enterprise indemnification contracts; vendor carries contractual liability, attestations, and regulator-ready audit trails.
- **Linked Rings (`4`)**: `2D`, `3`, `3D`, `4` · **Linked Blockers (`3`)**: `blk/liability-insurability-trust`, `blk/verification-gap`, `blk/adversarial-agentic-security`
- **Balanced Cohort Analogs (`6` — `4` alive / `2` non-survivor / `0` `offline_perpetual`)**: [`okta-identity`](./product-cohort-and-ownership-events-catalog.md#okta-identity) (active, `cloud_revocable`), [`docusign-esignature`](./product-cohort-and-ownership-events-catalog.md#docusign-esignature) (active, `cloud_revocable`), [`cadence-virtuoso`](./product-cohort-and-ownership-events-catalog.md#cadence-virtuoso) (active, `drm_tethered`), [`splunk-enterprise`](./product-cohort-and-ownership-events-catalog.md#splunk-enterprise) (acquired, `drm_tethered`), [`synapse-baas`](./product-cohort-and-ownership-events-catalog.md#synapse-baas) (failed_bankrupt, `cloud_revocable`), [`forward-carepods`](./product-cohort-and-ownership-events-catalog.md#forward-carepods) (failed_bankrupt, `cloud_revocable`)
- **Steelmanned Failure Mode**: Regulatory moats cut both ways: compliance failures, ledger-reconciliation breakdowns, or uninsurable clinical/financial tail events trigger catastrophic license revocation and bankruptcy (Synapse BaaS, Forward CarePods), while deregulatory repeal or automated certification lowers entry barriers.
- **Bull Confirmation Trigger**: Through 2030-Q4, FedRAMP/DORA/EU AI Act/FDA-regulated software cohorts maintain >= 15 pp higher gross-retention stability and <= 1/3 the AI-native churn hazard of unregulated horizontal SMB SaaS.
- **Bear Falsification Trigger**: By 2030-Q4, automated AI compliance harnesses cut full FedRAMP/SOC2/FDA software certification timelines and total cost by >= 70%, driving a >= 3x surge in newly authorized direct competitors and >= 25% incumbent pricing compression.
- **Sources (`9`)**: [`p1106-fr-tprm-2023.md`](../sources/digests/p1106-fr-tprm-2023.md) (`src-p1106-fr-tprm-2023`), [`p1106-fr-baas-rfi-2024.md`](../sources/digests/p1106-fr-baas-rfi-2024.md) (`src-p1106-fr-baas-rfi-2024`), [`p1106-ec-ai-act-policy.md`](../sources/digests/p1106-ec-ai-act-policy.md) (`src-p1106-ec-ai-act-policy`), [`p1106-fda-samd-pccp.md`](../sources/digests/p1106-fda-samd-pccp.md) (`src-p1106-fda-samd-pccp`), [`p1106-pci-ssc-about.md`](../sources/digests/p1106-pci-ssc-about.md) (`src-p1106-pci-ssc-about`), [`p1106-oa-dranove-jin-2010.md`](../sources/digests/p1106-oa-dranove-jin-2010.md) (`src-p1106-oa-dranove-jin-2010`), [`p1106-oa-aghion-bergeaud-vanreenen-2023.md`](../sources/digests/p1106-oa-aghion-bergeaud-vanreenen-2023.md) (`src-p1106-oa-aghion-bergeaud-vanreenen-2023`), [`p1106-oa-fuster-2019.md`](../sources/digests/p1106-oa-fuster-2019.md) (`src-p1106-oa-fuster-2019`), [`p1106-oa-berg-fuster-puri-2022.md`](../sources/digests/p1106-oa-berg-fuster-puri-2022.md) (`src-p1106-oa-berg-fuster-puri-2022`)

### 9. Thin AI Wrapper & Commodity CRUD SaaS (Negative Control) **[Negative Control]** {#arch-thin-ai-wrapper-crud-control}

- **ID**: `arch-thin-ai-wrapper-crud-control` · **Class**: `thin_ai_wrapper_crud_control` · **Negative Control**: `true` · **Horizon**: `2026_2028` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **4 Scored Axes + Derived Insulation**: `exposure=5` → **`code_insulation=1`** (`= 6 - exposure`) · `non_code_moat=1` · `ownership_resilience=1` · `cac_defensibility=1`
- **Exact SMAA (`N = 969`) & Pareto**: `paretoOptimal=false` · `P(#1)=0.00%` · `P(Top-3)=0.00%` · `P(#9)=100.00%` · `meanRank=9.00` (`9–9`) · Dominated by: `arch-embedded-transaction-rail`, `arch-human-trust-curated-network`, `arch-local-first-sovereign-owned`, `arch-open-core-protocol-runtime`, `arch-outcome-priced-vertical-agent`, `arch-physical-hardware-coupled`, `arch-proprietary-data-system-of-record`, `arch-regulated-liability-verification` · Dominates: *None*
- **Distribution**: SEO content blogs, paid-search/social arbitrage, Product Hunt launch spikes, and viral demo clips lacking proprietary data, compliance barriers, or owned habit-forming channels.
- **Monetization & Ownership**: Low-ACV (<$50/mo) cloud-revocable seat or prompt-credit subscription passing through third-party foundation-model API tokens with zero local-file portability or durable switching costs.
- **Linked Rings (`4`)**: `1A`, `1B`, `2C`, `2D` · **Linked Blockers (`3`)**: `blk/static-data-exhaustion`, `blk/compounding-step-decay`, `blk/capex-depreciation-patience`
- **Balanced Cohort Analogs (`6` — `1` alive / `5` non-survivor / `0` `offline_perpetual`)**: [`jasper-ai`](./product-cohort-and-ownership-events-catalog.md#jasper-ai) (zombie, `cloud_revocable`), [`copy-ai`](./product-cohort-and-ownership-events-catalog.md#copy-ai) (zombie, `cloud_revocable`), [`tome-ai-decks`](./product-cohort-and-ownership-events-catalog.md#tome-ai-decks) (sunset, `cloud_revocable`), [`builder-ai-studio`](./product-cohort-and-ownership-events-catalog.md#builder-ai-studio) (failed_bankrupt, `cloud_revocable`), [`kite-ai-autocomplete`](./product-cohort-and-ownership-events-catalog.md#kite-ai-autocomplete) (sunset, `cloud_revocable`), [`stackblitz-bolt-new`](./product-cohort-and-ownership-events-catalog.md#stackblitz-bolt-new) (active, `cloud_revocable`)
- **Steelmanned Failure Mode**: Upstream foundation labs envelop wrapper features natively (GPTs, Canvas, Copilot Agent), zero-click AI search collapses SEO funnels (-34.5% to -58.0% Pos-1 CTR), low-ACV cohorts suffer severe GRR/NRR churn (23%/32% below $50/mo), and token COGS compress gross margins toward zero.
- **Bull Confirmation Trigger**: Control falsified only if >= 25% of standalone <$50/mo prompt-wrapper SaaS entrants without proprietary data, compliance, or hardware moats achieve >= 75% 24-month GRR and >= 100% NRR through 2028-Q4.
- **Bear Falsification Trigger**: Negative control confirmed through 2028-Q4 if standalone thin wrappers keep < 35% GRR below $50/mo, > 20% 2-to-3-year hard-dead/sunset attrition, and suffer continued native feature envelopment by frontier model labs.
- **Sources (`10`)**: [`p1106-openai-gpts-intro.md`](../sources/digests/p1106-openai-gpts-intro.md) (`src-p1106-openai-gpts-intro`), [`p1106-openai-canvas-intro.md`](../sources/digests/p1106-openai-canvas-intro.md) (`src-p1106-openai-canvas-intro`), [`p1106-github-copilot-agent.md`](../sources/digests/p1106-github-copilot-agent.md) (`src-p1106-github-copilot-agent`), [`p1106-sequoia-act-two.md`](../sources/digests/p1106-sequoia-act-two.md) (`src-p1106-sequoia-act-two`), [`p1106-a16z-platform-moats.md`](../sources/digests/p1106-a16z-platform-moats.md) (`src-p1106-a16z-platform-moats`), [`p1106-oa-stigler-1961.md`](../sources/digests/p1106-oa-stigler-1961.md) (`src-p1106-oa-stigler-1961`), [`p1106-oa-bakos-1997.md`](../sources/digests/p1106-oa-bakos-1997.md) (`src-p1106-oa-bakos-1997`), [`p1106-oa-brynjolfsson-smith-2000.md`](../sources/digests/p1106-oa-brynjolfsson-smith-2000.md) (`src-p1106-oa-brynjolfsson-smith-2000`), [`p1106-oa-barney-1991.md`](../sources/digests/p1106-oa-barney-1991.md) (`src-p1106-oa-barney-1991`), [`p1106-oa-goldfarb-2023.md`](../sources/digests/p1106-oa-goldfarb-2023.md) (`src-p1106-oa-goldfarb-2023`)

---

## 5. Navigation

- [Rings 2C–2D Master Index](./README.md) · [Ring 2C Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md) · [P11.01 SEC EDGAR Panel](./sec-edgar-public-saas-panel.md) · [P11.02 Retention, Multiples & Pivots](./saas-retention-valuation-and-pricing-pivots.md) · [P11.03 AI Micro-SaaS Oversupply](./ai-micro-saas-oversupply-and-churn.md) · [P11.04 Build vs. Buy & Moats](./build-vs-buy-and-incumbent-moats.md) · [P11.05 Local-First & Sovereign Resurgence](./local-first-sovereign-software-resurgence.md) · [P11.06 Archetype Matrix](./post-ai-product-archetype-matrix.md) · [P11.07 Build-Now-for-2030 Timing](./build-now-for-2030-timing-framework.md) · [P11.08 Equilibrium & Strategy](./post-ai-software-equilibrium-and-strategy.md) · [P11.09 Pre-Registered Forecasts](./preregistered-software-saas-forecasts.md)
