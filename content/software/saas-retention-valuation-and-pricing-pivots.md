# SaaS Retention, Valuation Multiples, CAC Payback & Seat-to-Usage Pricing Pivots (`2019–2026+`)

> **Academic Research & Non-Investment-Advice Notice**: This dossier is strictly reproducible academic economic, accounting, and industrial-organization research anchored to `v_saas_benchmarks_and_pivots` (`data/software/saas-market-panel.jsonl`, `src-p1102-*`). Nothing in this document constitutes financial, trading, valuation, or portfolio advice; it contains zero recommendations, price targets, or buy/sell/hold commentary.

---

## 1. Executive Summary & Headline Findings

Appending **`295` strictly disjoint `benchmark_cohort` rows** (`saas-bench-*`, `filing_type: 'earnings_or_benchmark'`) and **`154` zero-collision, HTTP-200, SHA-256-verified `src-p1102-*` primary sources** alongside `P11.01`'s untouched **`384` audited `saas-sec-*` rows** (`679` total rows in `v_saas_market_panel`, `0` duplicate tuples, `dup_urls = 4` exact across `sources`) exposes **four structural empirical divergences** during the `2021–2026` transition from zero-interest-rate (`ZIRP`) SaaS expansion to agentic AI disruption:

1. **Two Distinct Valuation Compression Shocks (Rate Shock vs. AI De-Rating Trough)**: Across **`10` live + immutable Wayback `id_` captures** of the `BVP Nasdaq Emerging Cloud Index` (`cloudindex.bvp.com/companies` `capIq` JSON, `n = 57..75`), median consensus `EV/NTM Revenue` (`bvp_consensus_ntm`) compressed **twice**:
   - *Shock 1 (ZIRP-to-Tightening Rate Shock)*: **`14.13×`** (`2021-08`, `n=57`, Rule-of-40 `38.98%`) → **`3.97×`** (`2022-11`, `n=75`, Rule-of-40 `36.56%`, **`-71.9%`**), confirmed independently by `WCLD` (`$56.29 → $25.65`, `-54.4%`), `CLOU` (`$28.43 → $16.78`, `-41.0%`), and `IGV` (`$82.98 → $54.38`, `-34.5%`).
   - *Shock 2 (AI Re-Pricing & Bifurcation Trough)*: After recovering to **`6.60×`** (`2024-12`, `n=64`, Rule-of-40 `35.30%`), median `EV/NTM` compressed **`-48.9%`** to **`3.37×`** in **`2026-05`** (`n=64`) *even while* median Rule-of-40 **rose** `+4.40 pp` to **`39.70%`** and FCF margin climbed to **`20.58%`**, partially rebounding to **`4.31×`** (`2026-12`, mean **`6.95×`**, median Rule-of-40 **`40.47%`**, FCF **`22.11%`**). In `2026-12`, the same index spans a **`21.9×` valuation spread** between de-rated workflow/seat incumbents (`HUBS 1.60×`, `ASAN 1.76×`, `FRSH 1.93×`, `ADBE 2.88×` [R40 `49.4%`], `CRM 3.15×` [R40 `44.4%`]) and AI/data/security leaders (`SNOW 12.04×`, `SHOP 11.88×`, `DDOG 11.54×`, `NET 32.11×`, `CRWD 34.28×`, `PLTR 35.07×`).
2. **Exact `SEC EDGAR` `10-K` NDR Compression & Selective Disclosure Retirement**: Across **`59` audited `exact_disclosed` issuer-years (`18` distinct issuers)**, expansion softened sharply post-2022 and turned **sub-`100%` (net contraction)** among seat-exposed workflow/sales vendors: `ZoomInfo` (`87%` in `2023–2024`, `90%` in `2025`), `Asana` (`96%` in `2025–2026`), `Zoom` Enterprise (`98%` in `2025–2026`), and historical `New Relic` (`98.7%` in `2021`). Crucially, **selective metric retirement and qualitative opacity** create survivorship/reporting bias if ignored: `Datadog` (`"about 120%"`), `Autodesk` (`NR3` `"within the range of 100% and 110%"`), and `ServiceNow` (gross renewal only, not NDR) keep point values `null` (`qualitative_or_threshold`), while `Zscaler` (`115%–118%` in FY19 → `"above 125%"` in FY22 → omitted in FY26), `DocuSign`, `Palantir`, and `Unity` omit exact NDR in recent `10-K`s (`retired_from_10k`, honestly `null`).
3. **Dual-Definition CAC Payback Deterioration**: Under `gaap_implied_gm_adjusted` (`(S&M_t / (ΔRev_t × GM_t)) × 12`), median `b2b_web_saas` blended payback lengthened **`+47.1%`** from **`26.01 mo`** (`pre_ai`, `n=113`) to **`38.26 mo`** (`ai_era`, `n=84`), and lagged prior-year `S&M_{t-1}` payback surged **`+80.3%`** from **`18.96 mo`** (`n=92`) to **`34.18 mo`** (`n=84`). Independent private-SaaS `survey_new_arr_median` benchmarks confirm worsening acquisition efficiency without pooling definitions: `KeyBanc × Sapphire Ventures` reports `~23 mo` median payback (`2022`) alongside NRR falling `108% → 104% → ~101%`, while `Benchmarkit 2025` (`FY2024` actuals) reports **New CAC ratio `+14%` YoY (`$2.00` per `$1.00` New ARR; 4th quartile `$2.82`)** and **CAC payback `+12.5%` since `2022`**.
4. **Live Seat → Hybrid / Usage / Outcome Pricing Re-Architecture**: **`13` HTTP-200 verified vendor-primary pricing records** (`saas-bench-pivot-*`) document commercial migration away from pure per-seat licensing: `Salesforce Agentforce` (`2025-05` Flex Credits at `$500/100k = $0.10/action` + Flex Agreements converting seats to credits), `Intercom Fin` (`$0.99/outcome`, `$1.99/voice outcome`), `Zendesk AI` (hybrid seats + Automated Resolutions / OBP), `GitLab` (`$8/$16` monthly AI credits), `HubSpot` (`legal.hubspot.com` catalog), `Freshworks`, `Asana` AI Studio, and `Adobe` Firefly credit tiers — alongside `Zoom` (transitioned from its earlier `$0` AI Companion bundling into rebranded `ZoomMate`: limited free `ZoomMate Basic` plus a paid `/user/month` tier metering `2,200` AI credits/user/month) and contrasted against `C3.ai` (`2022-08` vCPU/hour consumption transition cautionary control).

---

## 2. Two-Shock `BVP EMCLOUD` Valuation Decomposition (`2021–2026`, `v_saas_benchmarks_and_pivots`)

All `10` captures parse `<script id="__NEXT_DATA__">` `props.pageProps.capIq[]` deterministically with `ev_multiple_basis = 'bvp_consensus_ntm'` (Meritech's public portal returns Framer `404` / auth SPA and is explicitly excluded rather than scraped or fabricated):

| Period | Capture Date | `era_class` | Constituents `n` | Median `EV/NTM` | Mean `EV/NTM` | Median `YoY` % | Median `FCF` % | Median `Rule-of-40` % |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `2021-03` | `2021-03-12` | `pre_ai` | `61` | `14.00×` | `16.03×` | `30.63%` | `8.36%` | `35.44%` |
| `2021-08` | `2021-08-01` | `pre_ai` | `57` | `14.13×` | `16.99×` | `29.98%` | `9.09%` | `38.98%` |
| `2021-12` | `2021-12-02` | `pre_ai` | `58` | `10.17×` | `14.00×` | `32.47%` | `6.23%` | `42.29%` |
| `2022-11` | `2022-11-09` | `pre_ai` | `75` | `3.97×` | `4.61×` | `27.04%` | `1.33%` | `36.56%` |
| `2023-11` | `2023-11-30` | `ai_era` | `70` | `5.32×` | `6.01×` | `18.55%` | `9.85%` | `31.34%` |
| `2024-12` | `2024-12-13` | `ai_era` | `64` | `6.60×` | `7.35×` | `14.55%` | `19.20%` | `35.30%` |
| `2025-10` | `2025-10-06` | `ai_era` | `69` | `5.16×` | `7.47×` | `19.35%` | `18.90%` | `38.10%` |
| `2026-05` | `2026-05-04` | `ai_era` | `64` | **`3.37×`** | `4.98×` | `18.16%` | `20.58%` | `39.70%` |
| `2026-09` | `2026-09-04` | `ai_era` | `65` | `4.52×` | `6.66×` | `18.11%` | `21.35%` | `39.74%` |
| `2026-12` | `2026-12-30` | `ai_era` | `64` | `4.31×` | `6.95×` | `18.41%` | `22.11%` | `40.47%` |

**ETF Triangulation (`Yahoo Finance v8/finance/chart`)**:

| ETF | `2021-11` | `2022-11` | `2024-12` | `2026-05` | `2026-12` | Note |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| `WCLD` | `$56.29` | `$25.65` | `$37.52` | `$32.95` | `$43.35` | Pure-play emerging cloud tracks EMCLOUD closely |
| `CLOU` | `$28.43` | `$16.78` | `$23.96` | `$24.27` | `$27.30` | Broader cloud infrastructure buffers seat compression |
| `IGV` | `$82.98` | `$54.38` | `$100.12` | `$101.66` | `$104.66` | Mega-cap software/platform weight (MSFT/ORCL/PLTR) decouples from median SaaS |

**Cross-Sectional `2026-12` Skew (`n=64` live BVP `capIq`, `21` overlapping `P11.01` bellwethers)**: Mean (`6.95×`) exceeds median (`4.31×`) by **`+2.64×`**, driven by right-tail AI/cyber/edge outliers (`PLTR 35.07×`, `CRWD 34.28×`, `NET 32.11×`). Conversely, mature/seat-exposed incumbents trade at `1.6×–4.4×` despite `38%–57%` Rule-of-40 (`HUBS 1.60×`, `ASAN 1.76×`, `FRSH 1.93×`, `ADBE 2.88×`, `FIG 3.08×`, `CRM 3.15×`, `WDAY 3.40×`, `TWLO 3.67×`, `DOCU 3.73×`, `TEAM 4.06×`, `NOW 4.37×`). For non-EMCLOUD and pre-2021 active issuers, Layer 2 bridges pinned `Yahoo Finance v8` monthly closes (mapping ZoomInfo's migrated symbol **`ZI → GTM`**) with cached `P11.01` `SEC companyfacts` balance-sheet items, strictly tagged `realized_forward_ntm` (`2019–2025`, `EV_t / Revenue_{t+1}`) or `trailing_ltm` (`2026`, `EV_t / Revenue_t`).

---

## 3. Audited `SEC EDGAR` `10-K` NDR & Selective Metric-Retirement / Opacity Audit

Point values are emitted under `E1_DISCLOSED_EXACT` strictly when verified verbatim inside sequential `SEC EDGAR` `10-K` HTML filings (`sec.gov/Archives/edgar/data/{cik}/{acc}/{doc}`, zero `Range:` headers, zero URL collisions with `P10.06` / `P11.01`). Qualitative bands, threshold caps, gross-renewal-only metrics, and discontinued disclosures remain honestly **`null`**:

- **`exact_disclosed` (`18` issuers, `59` audited issuer-years)**: `asana` (`96%` FY25–26), `box-inc` (`108% → 101% → 102% → 104%`), `cloudflare` (`115% → 111% → 120%`), `confluent` (`117% → 114%`), `crowdstrike` (`125.3% → 119% → 112% → 115%`), `elastic-nv` (`117% → 110% → 112% → 112%`), `figma` (`136% → 134% → 122%`), `freshworks` (`108% → 107% → 103% → 108%`), `gitlab` (`123% → 118%` below `130%` cap), `hashicorp` (`131% → 131% → 115%`), `mongodb` (`118% → 121%`), `new-relic` (`115.9% → 98.7% → 119% → 118%`), `okta` (`120% → 111% → 107% → 106%`), `snowflake` (`131% → 126% → 125%`), `twilio` (`121% → 103% → 105% → 108%`), `zendesk` (`116% → 112% → 122%`), `zoom-video` (`98%` Enterprise FY25–26), `zoominfo` (`87% → 87% → 90%`). *(Note: `hubspot` stores Net Revenue Retention in spaced HTML table cells — `103.9% → 102.2% → 103.5%` — verified in cached `10-K`s `src-p1102-sec-10k-hubspot-{2023..2025}` and conservatively left `null` in the general regex pass; `8` exact observations fall strictly **below `100%`** net contraction.)*
- **`qualitative_or_threshold` (honest `null`)**: `datadog` (`"about 120%"`, `"high-110%'s"`), `autodesk` (`NR3` band `"within the range of 100% and 110%"`), `servicenow` (gross renewal `~98%`, excludes expansion), and `gitlab` quarters/years exceeding its `130%` reporting cap.
- **`retired_from_10k` (honest `null` — Selective Metric-Retirement Bias)**: `zscaler` (disclosed exact `115%–118%` in FY19 `10-K`, shifted to `"above 125%"` in FY22, omitted standardized NDR in FY26 `10-K`), `docusign` (omitted in FY25/FY26 `10-K`s), `palantir`, and `unity-technologies`. Treating only surviving exact reporters without flagging `retired_from_10k` induces upward survivorship bias in panel NDR averages.

---

## 4. Dual-Definition CAC Payback Paradox (`gaap_implied_gm_adjusted` vs. `survey_new_arr_median`)

Conflating public GAAP blended payback with private-survey New-ARR payback corrupts unit-economics comparisons because GAAP `SellingAndMarketingExpense` bundles renewal S&M, account expansion, and stock-based compensation (`SBC`). `P11.02` enforces explicit method tags:

| Method Tag | Universe | Formula / Definition | `pre_ai` / `2022–2023` | `ai_era` / `2024–2025` | Change |
| :--- | :--- | :--- | ---: | ---: | ---: |
| `gaap_implied_gm_adjusted` (contemp.) | Public `b2b_web_saas` (`SEC 10-K`) | `(S&M_t / (ΔRev_t × GM_t)) × 12` (`yoy > 0, GM > 0`) | **`26.01 mo`** (`n=113`) | **`38.26 mo`** (`n=84`) | **`+47.1%`** |
| `gaap_implied_gm_adjusted` (lagged) | Public `b2b_web_saas` (`SEC 10-K`) | `(S&M_{t-1} / (ΔRev_t × GM_t)) × 12` (sensitivity) | **`18.96 mo`** (`n=92`) | **`34.18 mo`** (`n=84`) | **`+80.3%`** |
| `survey_new_arr_median` (`KeyBanc × Sapphire`) | Private SaaS (`>100` cos, `$25.5M` med ARR) | New-ARR CAC payback (ex-SBC/renewals) | **`~23 mo`** (`2022`, NRR `108% → 104%`) | NRR `~101%` (`2024`), qual `>100%` (`2025`) | Growth `35%→26%→19%→20%` |
| `survey_new_arr_median` (`Benchmarkit`) | Private B2B SaaS survey | New CAC Ratio / Payback YoY | `2022` baseline; `2023` growth `27%` | `2024` New CAC **`$2.00/$1` (`+14%` YoY)** | Payback **`+12.5%` vs `2022`** |

*Note on WAF hygiene*: `www.key.com` returns `HTTP 403`; `P11.02` cites open `HTTP 200` `sapphireventures.com/press/...` press releases (`14th`, `15th`, `16th Annual`) plus `sapphireventures.com/blog/2026-softwares-ai-inflection-point/` and `benchmarkit.ai/{2024,2025}benchmarks` with zero bypass.

---

## 5. Seat → Hybrid / Usage / Outcome AI Pricing-Pivot Taxonomy (`13` Verified Records)

All `13` `saas-bench-pivot-*` records cite live `HTTP 200` non-SPA vendor primaries with zero `P10.04` URL collisions and zero banned WAF-`403` hosts (`helpx.adobe.com`, `www.servicenow.com`, `www.key.com`):

| Vendor (`org_id`) | Period | Model Type | Verified Commercial Mechanic |
| :--- | :--- | :--- | :--- |
| `salesforce` (`CRM`) | `2025-05` / `2026-12` | `hybrid_seat_usage` | **Flex Credits** (`$500 / 100k credits = $0.10/action` at `20` credits/action) + **Flex Agreements** reallocating unused seats toward AI agents |
| `intercom` (`INTERCOM-FIN`) | `2025-01` / `2026-12` | `outcome_based` | **`$0.99/outcome`** (`$1.99/voice outcome`), strict 1-outcome-per-conversation rule, works across third-party helpdesks |
| `zendesk` (`ZENDESK-AI`) | `2025-06` / `2026-12` | `outcome_based` / `hybrid_seat_usage` | Post-take-private Automated Resolutions / OBP layered onto agent seats |
| `hubspot` (`HUBS`) | `2026-12` | `hybrid_seat_usage` | Legal catalog (`legal.hubspot.com`, replacing `17`-char JS SPA): seats + contacts + Breeze AI credits |
| `freshworks` (`FRSH`) | `2026-12` | `hybrid_seat_usage` | Freshdesk seats + session-based Freddy AI Agent packs |
| `gitlab` (`GTLB`) | `2026-12` | `hybrid_seat_usage` | DevSecOps seats bundling **`$8/$16`** included GitLab AI Credits per user/month |
| `asana` (`ASAN`) | `2026-12` | `hybrid_seat_usage` | Credit-metered AI Studio workflow add-on amid `96%` core NDR |
| `adobe` (`ADBE`) | `2025-02` | `hybrid_seat_usage` | Firefly Standard (`$9.99/mo`, `2,000` video/audio credits) & Firefly Pro (`$29.99/mo`, `7,000` credits) alongside Creative Cloud (via `news.adobe.com`, Feb 2025) |
| `zoom-video` (`ZM`, control) | `2026-12` | `hybrid_seat_usage` | **Seat-defense-to-credits transition**: shifted from earlier `$0` AI Companion bundling to rebranded **ZoomMate** (limited free `ZoomMate Basic` + paid `/user/month` tier including `2,200` AI credits/user/month) |
| `c3-ai` (`AI`, control) | `2022-08` | `usage_consumption` | **Transition cautionary control**: Q1 FY23 vCPU/hour consumption pivot causing revenue trough |

---

## 6. Steelmanned Counter-Evidence Pillars (`5` Competing Explanations)

1. **Real-Yield Discount-Factor Compression (Macro Confounder)**: The `2021-08 → 2022-11` EMCLOUD crash (`14.13× → 3.97×`) occurred alongside a `+390 bps` 10Y real-yield surge (`-1.04% → +2.86%` by `2026-12`, per `equity_valuations`) *before* enterprise AI agents existed — long-duration multiple compression cannot be attributed purely to generative AI.
2. **Rule-of-X Growth-Weighting (Not Pure AI Panic)**: BVP's `Rule-of-X` (`2×Growth + FCF`) weights durable growth twice as heavily as mature margin. Legacy incumbents (`ADBE`, `CRM`, `WDAY`, `DOCU`) deliver `39%–49%` Rule-of-40 mostly from `30%–40%` FCF margins on `~10%` growth; their lower `EV/NTM` partially reflects normal growth-to-value maturity rather than imminent extinction.
3. **Renewal S&M + SBC Inflation Inside GAAP Payback**: Public `gaap_implied_gm_adjusted` payback (`38.26 mo`) overstates pure new-logo CAC payback relative to private `survey_new_arr_median` because GAAP S&M includes `SBC`, account-management/renewal headcount, and branding spend.
4. **CIO Billing-Unpredictability Friction**: Outcome-based pricing (`$0.99/outcome`, Flex Credits) introduces procurement variance, attribution disputes ("what counts as resolved?"), and audit overhead — slowing full displacement of predictable annual seat budgets (explaining why `hybrid_seat_usage` dominates pure `outcome_based`).
5. **Index Constituent-Turnover Survivorship**: `BVP EMCLOUD` reconstitutes annually (`n = 57..75`), adding fast-growing AI/security winners and removing acquired or lagging firms (`CFLT`, `HCP`, `SPLK`, `NEWR`, `ZEN`). Longitudinal index medians therefore carry upward turnover bias relative to a frozen `2021` cohort.

---

## 7. Bidirectional Falsification Triggers (`2027–2031`)

- **Bear / Structural SaaS-Disruption Confirmation**:
  - Median `BVP EMCLOUD` `EV/NTM` holds below **`4.0×`** across `>= 4` consecutive quarters *despite* median Rule-of-40 `>= 42%` and 10Y real yields falling below `+1.50%`, AND
  - `>= 40%` of exact-disclosing `per_seat` workflow issuers drop below **`100%` NDR** or retire NDR disclosure, while `gaap_implied_gm_adjusted` payback exceeds **`45 mo`**.
- **Bull / Seat-Incumbent Adaptation Falsification**:
  - Median `BVP EMCLOUD` `EV/NTM` recovers above **`7.5×`** on **realized revenue re-acceleration** (median `YoY >= 24%`), AND
  - Exact-disclosing incumbents (`CRM`/`HUBS`/`ASAN`/`OKTA`/`ZM`) sustain `NDR >= 108%` with `hybrid_seat_usage` AI credits representing `>= 15%` of net-new ARR and `gaap_implied_gm_adjusted` payback compressing back below **`28 mo`**.

---

## 8. Post-Convergence (`W1–W3`) Provenance & Cross-Links

- **Wave 2 Local Digest Parity**: All **`154 / 154`** `src-p1102-*` sources carry verified `structured_digest_only` local digests under `content/sources/digests/p1102-*.md` (`5/5` OpenAlex = **`686`** cumulative cites; `4,177 / 4,177 = 100.0%` global local `.md`).
- **Waves 1 & 3 Cross-Ring Synthesis**: Finding `#112` is graph-linked (`586` canonical `orgs`, `163` `milestones` incl. `16` Ring 2D), `blk/verification-gap` was enriched with `src-p1102-{zendesk-obp-blog,intercom-fin-outcomes-doc}` (`30 → 38`), and both Ring `2C→2D` mechanisms were promoted to **`empirically_observed`** in Wave 3 (`36` sources each).
- **Navigation**: [Rings 2C–2D Master Index](./README.md) · [Public SaaS Panel (`46/46`) & Post-AI Archetypes (`9/9`) Catalog](./saas-panel-and-archetypes-catalog.md) · [P11.01 SEC EDGAR Panel](./sec-edgar-public-saas-panel.md) · [P11.08 Equilibrium & Strategy](./post-ai-software-equilibrium-and-strategy.md)
