# Ring 2C Master Index — History of Software, Distribution Regimes & Digital Ownership Erosion (`1948–2026+`, `Paper X`, `content/software/`)

> **Compliance Banner — Academic Non-Investment-Advice, Anti-Survivorship, Outcome-Contamination & Zero Scalar Pooling (`SPEC.md` §4.3C & §9.7, `AGENTS.md` §4)**
>
> - **Academic Non-Investment-Advice**: All analyses of perpetual-to-subscription GAAP fish curves, public vendors, SEC EDGAR filings, digital-ownership statutes, and software survival hazards are strictly reproducible academic research — never financial or investment advice.
> - **Anti-Survivorship & Outcome-Contamination (`era_class = 'pre_ai'`)**: Registry supply series carry explicit left-truncation caveats (`1948–2026`), and `software_product_cohort` balances survivors with `105` terminal deaths (`75` `sunset`, `30` `failed_bankrupt`), `25` `acquired`, and `32` undated `zombie` rows. Because `era_class = 'pre_ai'` (`n = 74`) has `0` `active` and `0` `zombie` products by construction, survival modeling stratifies strictly by exogenous `release_year` `launch_epoch` and exogenous `t = 0` `initial_ownership_regime`.
> - **Zero Scalar Pooling**: Neither `analyze:software-history` (`pooledSoftwareSurvivalScore: null`), `P10.07` (`pooledDigitalOwnershipScore: null`), `P10.08` (`pooledReleaseCompressionScore: null`), nor `P10.10` (`pooledSoftwareLongevityLawScore: null`) computes any composite grand mean.
> - **Honest Null Preservation & Phase 11 Reservation**: Conway (1968) & Royce (1970) remain `citation_count: null`; all `396` non-paper rows remain `citation_count: null`. `data.sec.gov/api/xbrl/companyfacts/`, `product_hunt`, `yc_directory`, `saas_market_panel`, and `post_ai_archetypes` stay strictly reserved for **Phase 11 (Ring 2D · Paper XI)**.
> - **Live Canonical Snapshot (`2026-12-30`, Post-Wave 1–4 & R1–R2, `0.10.0-phase10`)**: `85,524` canonical rows across `63 / 67` populated tables (`80` SQL views / `81` JSON exports, `ADAPTER_REGISTRY = 81`, `193` `prisma_logs`) · `10` Ring 2C monographs (`P10.01`–`P10.10`) + `1` dedicated 1:1 catalog (`296/296` products + `31/31` events) · `4` SQLite views (`#77/#78/#79/#80`) · `2` analytical/audit CLIs (`analyze:software-history`, `inventory:phase10` [`0 / 6,488` `unfilled_gap` — [`phase10-coverage-inventory.md`](../audits/phase10-coverage-inventory.md)], Validator Pass `4cc`) · `1,004` `software_supply_series` (`13` registries, `54` disjoint metrics, `1948–2026`) · `296` `software_product_cohort` (`105` terminal deaths) · `31` `v_digital_ownership_revocation_events` (`13` EULA/shutdown + `18` statutory/judicial, `0/31` `other-*`) · `16` Ring 2C `milestones` (`2017–2026`) · `569` `orgs` (incl. `+10` Wave 1 stewards: `accc`, `cjeu`, `french-cour-de-cassation`, `internet-archive`, `software-heritage`, `uk-cma`, `uk-parliament`, `us-copyright-office`, `us-courts-ca2`, `us-courts-ca9`) · **`651` Phase 10 sources** (`4` verbatim OSI open-cards + `647` grounded digests = **`3,583 / 3,583 = 100.0%` global local `.md`**, `253/255 = 99.2%` OpenAlex-cited papers = **`439,529`** cumulative cites, `651/651` SHA-verified, `0` `null` SHAs) · **`10` Paper XII findings (`#101–#110`)** · both Ring 2C→2D mechanisms upgraded strictly to **`partially_observed`** (`18` `src-p10*` IDs each) · `3` non-Ring-2 blockers enriched (`+8` each, `49` unique union refreshed in `phase10-cards`).

---

## 1. Complete Ring 2C Monograph & Entity Catalog Index (`10` Monographs + `1` Catalog)

| Step | Monograph / Catalog | Primary SQLite View(s) | Core Live Scope (Post-Wave 1–4 & R1–R2) |
| :---: | :--- | :--- | :--- |
| `P10.01` | [Pre-Web, Desktop & Games Supply Census](./preweb-desktop-and-games-supply-census.md) | `v_software_supply_series` (`#77`) | `742` rows (`19` metrics, `1948–2026`), IA `-59.9%` dip, Steam `3.05×`, `26/26` `p1001` digests (`8/8` OA = `4,530` cites), Finding `#101` |
| `P10.02` | [OSS Packages & App Stores Supply Census](./oss-packages-and-app-stores-supply-census.md) | `v_software_supply_series` (`#77`) | `+262 → 1,004` rows (`35` metrics), GitHub `2.91×`, SWH `7.78×`, npm `+31.24%` spam wedge, Apple/Google purges, `49/49` `p1002` digests (`1,324` cites), Finding `#102` |
| `P10.03` | [Pre-Web & Desktop Software Cohort](./preweb-desktop-software-cohort.md) | `v_software_product_cohort` (`#78`) | `96` products (`1957–2025`), `1` `MIT` open-card + `57` digests (`12/12` OA = `14,802` cites), Finding `#103` |
| `P10.04` | [Web, SaaS, Mobile & AI-Native Cohort](./web-saas-mobile-ai-cohort.md) | `v_software_product_cohort` (`#78`) | `120` products (`96.7%` `cloud_revocable`), `108/108` digests (**`15/15` OA = `28,107` cites incl. W2 Galactica `+1,577`**), Finding `#104` |
| `P10.05` | [Games, DRM & Local-First OSS Cohort](./games-drm-and-local-first-cohort.md) | `v_software_product_cohort` (`#78`) | `80` products (`40/40`), `3` OSI open-cards + `95` digests (`14/14` OA = `4,808` cites), `2` W2 license fixes (`valkey`, `veracrypt`), Finding `#105` |
| `P10.06` | [Monetization & Subscription Transitions](./monetization-and-subscription-transitions.md) | `#78`, SEC EDGAR `10-K`/`8-K` | `38` broad switches, GAAP fish curves (Adobe, Autodesk, Broadcom/VMware, Unity, MSFT), `63/63` digests (`21,465` cites), Finding `#106` |
| `P10.07` | [Digital Ownership Revocation & Law](./digital-ownership-revocation-and-law.md) | `v_digital_ownership_revocation_events` (`#79`) | `31` events (`13` EULA + `18` statutory, **`0/31` `other-*`**), EC `C(2026) 4110`, CA `AB 2426`, EU DCD, `79/79` digests (`4,062` cites), Finding `#107` |
| `P10.08` | [55-Year Release-Cycle Compression (`1969–2026`)](./release-cycle-compression-1969-2026.md) | `#77`, `#78`, `P4.24` RCTs | Waterfall → Vibe, `DORA -7.2%`, `GitClear 4×`, `METR -18.8%`, `90/90` digests (`52/54` OA = `58,920` cites), Finding `#108` |
| **`P10.09`** | **[Software Survival & Ownership Regimes](./software-survival-and-ownership-regimes.md)** | **`v_software_survival_panel` (`#80`)** | **KM/Cox/Aalen-Johansen, Mantel-Byar `-91.17%/-99.30%`, `8.33%→85.71%` ratchet, `40/40` digests (`207,904` cites), Finding `#109`** |
| **`P10.10`** | **[Historical Laws of Software Longevity](./historical-laws-of-software-longevity.md)** | **`#77`–`#80` Capstone** | **Six audited laws `L1–L6`, `40/40` digests (`93,607` cites), Wave 3 `partially_observed` mechanisms, Finding `#110`** |
| `W3` | [Product Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md) | `#78`, `#79`, `#80`, `orgs`, `sources` | Dedicated 1:1 anchored entries for all `296/296` cohort products & all `31/31` revocation/statutory events w/ live card links |

---

## 2. Ring 2C SQLite Views (`#77`, `#78`, `#79`, `#80`) & Analytical CLI (`1` Command)

| View / CLI Command | Export / Engine | Live Scope |
| :--- | :--- | :--- |
| `v_software_supply_series` (`#77`) | `dist/views/v_software_supply_series.json` | `1,004` rows across `13` registries, `54` disjoint metrics, `1948–2026`, `supply_layer` separated |
| `v_software_product_cohort` (`#78`) | `dist/views/v_software_product_cohort.json` | `296` balanced products (`120/96/40/40`), `105` terminal deaths, `100%` canonical vendor FK |
| `v_digital_ownership_revocation_events` (`#79`) | `dist/views/v_digital_ownership_revocation_events.json` | `31` events (`13` EULA/shutdown + `18` statutory/judicial, `0/31` `other-*`, `1993–2026`) |
| `v_software_survival_panel` (`#80`) | `bun run analyze:software-history [--json]` ([`software-history.ts`](../../packages/cli/src/software-history.ts)) | `296`-row `1:1` survival panel, KM/Cox/Aalen-Johansen, Mantel-Byar, `3×3` ratchet, `ψ` & Manski bounds, `pooledSoftwareSurvivalScore: null` |

---

## 3. Ring 2C Timeline Milestones (`16` Wave 1 Anchored Events, `2017–2026`)

| Date | Event ID | Epoch | Category | Title | Source Card |
| :---: | :--- | :--- | :--- | :--- | :--- |
| `2017-05-01` | `ms-2017-05-spn-software-preservation-framework` | `epoch-0-foundations` | `data_wave` | Software Preservation Network Formalizes Institutional Software Archiving Framework | [`p1001-oa-meyerson-spn-2017.md`](../sources/digests/p1001-oa-meyerson-spn-2017.md) |
| `2018-10-16` | `ms-2018-10-mongodb-sspl-relicensing` | `epoch-0-foundations` | `policy_legal` | MongoDB Introduces Server Side Public License (SSPL) Source-Available Shift | [`p1004-mongodb-sspl-2018.md`](../sources/digests/p1004-mongodb-sspl-2018.md) |
| `2018-12-12` | `ms-2018-12-capitol-records-v-redigi-ca2` | `epoch-0-foundations` | `policy_legal` | Second Circuit Bars Digital First-Sale Exhaustion in Capitol Records v. ReDigi | [`p1007-ca2-redigi-2018-wb.md`](../sources/digests/p1007-ca2-redigi-2018-wb.md) |
| `2019-09-01` | `ms-2019-09-avelino-oss-abandonment-survival` | `epoch-0-foundations` | `scaling_law` | Avelino et al. Benchmark Open-Source Project Abandonment and Fork Survival | [`p1009-oa-avelino-2019-abandonment.md`](../sources/digests/p1009-oa-avelino-2019-abandonment.md) |
| `2020-07-08` | `ms-2020-07-software-heritage-swhid-archive` | `epoch-1-scaling-laws` | `infrastructure` | Software Heritage Publishes Universal Source-Code Archive and SWHID Referencing Model | [`p1002-oa-dicosmo-swh-2020.md`](../sources/digests/p1002-oa-dicosmo-swh-2020.md) |
| `2020-12-31` | `ms-2020-12-adobe-flash-player-eol-killswitch` | `epoch-1-scaling-laws` | `architecture` | Adobe Flash Player Reaches End-of-Life With Runtime Content Blocking | [`p1003-adobe-flash-eol-2020.md`](../sources/digests/p1003-adobe-flash-eol-2020.md) |
| `2021-09-07` | `ms-2021-09-parker-platform-merger-gatekeepers` | `epoch-1-scaling-laws` | `policy_legal` | Parker, Petropoulos & Van Alstyne Synthesize Platform Mergers and Gatekeeper Antitrust | [`p1010-oa-parker-petropoulos-vanalstyne-2021.md`](../sources/digests/p1010-oa-parker-petropoulos-vanalstyne-2021.md) |
| `2022-09-29` | `ms-2022-09-google-stadia-shutdown-refunds` | `epoch-2-rlhf-chat` | `infrastructure` | Google Announces Stadia Cloud-Gaming Shutdown With Full Consumer Refunds | [`p1005-google-stadia-eol.md`](../sources/digests/p1005-google-stadia-eol.md) |
| `2023-08-21` | `ms-2023-08-uk-cma-broadcom-vmware-clearance` | `epoch-2-rlhf-chat` | `policy_legal` | UK CMA Clears Broadcom–VMware Merger Ahead of Perpetual-License Retirement | [`p1006-cma-broadcom-vmware-2023.md`](../sources/digests/p1006-cma-broadcom-vmware-2023.md) |
| `2023-11-28` | `ms-2023-11-uk-cma-adobe-figma-provisional-block` | `epoch-2-rlhf-chat` | `policy_legal` | UK CMA Issues Provisional Findings Blocking Adobe–Figma Acquisition | [`p1003-uk-cma-adobe-figma-2023.md`](../sources/digests/p1003-uk-cma-adobe-figma-2023.md) |
| `2024-03-28` | `ms-2024-03-linux-foundation-valkey-fork` | `epoch-3-omni-open-convergence` | `architecture` | Linux Foundation Launches Valkey Open-Source Fork Following Redis Relicensing | [`p1005-valkey-lf-press.md`](../sources/digests/p1005-valkey-lf-press.md) |
| `2024-09-24` | `ms-2024-09-california-ab2426-digital-license-law` | `epoch-3-omni-open-convergence` | `policy_legal` | California Enacts AB 2426 Restricting Deceptive Digital Purchase Labels | [`p1007-ca-ab2426-statute.md`](../sources/digests/p1007-ca-ab2426-statute.md) |
| `2024-10-23` | `ms-2024-10-dora-2024-ai-delivery-stability-drop` | `epoch-3-omni-open-convergence` | `data_wave` | 2024 DORA Report Observes Delivery-Stability Drop Alongside AI Adoption | [`p1008-doc-dora-2024-report.md`](../sources/digests/p1008-doc-dora-2024-report.md) |
| `2025-05-01` | `ms-2025-05-redis-agplv3-open-source-return` | `epoch-4-rlvr-agents-computer-use` | `policy_legal` | Redis Returns to OSI-Approved Open Source Under AGPLv3 | [`p1005-redis-agpl-2025.md`](../sources/digests/p1005-redis-agpl-2025.md) |
| `2026-03-06` | `ms-2026-03-steamworks-2025-supply-surge` | `epoch-4-rlvr-agents-computer-use` | `data_wave` | Valve Steamworks 2025 Year in Review Documents Post-AI Catalog Expansion | [`p1001-steamworks-yir-2025.md`](../sources/digests/p1001-steamworks-yir-2025.md) |
| `2026-06-16` | `ms-2026-06-ec-c2026-4110-skg-response` | `epoch-4-rlvr-agents-computer-use` | `policy_legal` | European Commission Answers Stop Destroying Videogames ECI via C(2026) 4110 / IP/26/1369 | [`p1007-ec-skg-ip-26-1369-api.md`](../sources/digests/p1007-ec-skg-ip-26-1369-api.md) |

---

## 4. Phase 10 Provenance Summary (`651` Sources, `4` Verbatim Open-Cards / `647` Digests)

### 4.1 Exact `651`-Source Phase 10 Breakdown (`100.0%` Local `.md`, `0` Overlap With Phases 3–9)

| Prefix | Total | OpenAlex-Cited / Papers | Cumulative Citations | Open-Cards / Digests | Provenance Notes |
| :--- | :---: | :---: | ---: | :---: | :--- |
| `src-p1001-*` | `26` | `8 / 8` | `4,530` | `0 / 26` | Pre-web, IA, Steam & Wikidata census (`26/26` SHA, `0` open-cards) |
| `src-p1002-*` | `49` | `10 / 10` | `1,324` | `0 / 49` | OSS packages & gatekept app stores (`49/49` SHA, `0` open-cards) |
| `src-p1003-*` | `58` | `12 / 12` | `14,802` | `1 / 57` | Desktop cohort (`96`); `1` `MIT` open-card (`adobe-brackets-eol`) + `57` digests |
| `src-p1004-*` | `108` | `15 / 15` | `28,107` | `0 / 108` | B2B/web/SaaS/AI cohort (`120`); incl. W2 live Galactica `W4320005767` (`+1,577`) |
| `src-p1005-*` | `98` | `14 / 14` | `4,808` | `3 / 95` | Games/DRM & OSS (`80`); `3` OSI open-cards + `2` W2 lockstep license fixes (`valkey`, `veracrypt`) |
| `src-p1006-*` | `63` | `32 / 32` | `21,465` | `0 / 63` | Monetization forensics & `16` historical SEC EDGAR `10-K`/`8-K` (no `companyfacts/`) |
| `src-p1007-*` | `79` | `30 / 30` | `4,062` | `0 / 79` | Ownership revocation & statutory law (`21` official primaries, `31` View `#79` events) |
| `src-p1008-*` | `90` | `52 / 54` | `58,920` | `0 / 90` | 55-yr release cycles; Conway 1968 & Royce 1970 honestly `null` citations |
| `src-p1009-*` | `40` | `40 / 40` | `207,904` | `0 / 40` | Survival/biostatistics methodology (`40/40` DOI-locked OpenAlex `CC0-1.0`) |
| `src-p1010-*` | `40` | `40 / 40` | `93,607` | `0 / 40` | Longevity laws & lock-in theory (`40/40` DOI-locked OpenAlex `CC0-1.0`) |
| **Total** | **`651`** | **`253 / 255`** | **`439,529`** | **`4 / 647`** | **`651/651` SHA-verified (`0` `null` SHAs) · `396` non-paper rows `null` · `0` `null` `local_path`** |

### 4.2 All `4` Verbatim OSI GitHub README Open-Cards (`full_markdown_snapshot`, Pass `4a` Disk-SHA Verified)

| `#` | `source_id` | Title | Published | License | SHA-12 | Open-Card |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 1 | `src-p1003-adobe-brackets-eol` | Adobe Brackets Official Repository (End-of-Support September 1, 2021) | `2021-09-01` | `MIT` | `9ce1c6cb5ec1` | [`p1003-adobe-brackets-eol.md`](../sources/open-cards/p1003-adobe-brackets-eol.md) |
| 2 | `src-p1005-llamacpp-github` | llama.cpp — Local C/C++ LLM Inference Engine (GitHub Repository) | `2023-03-10` | `MIT` | `be153ae2e598` | [`p1005-llamacpp-github.md`](../sources/open-cards/p1005-llamacpp-github.md) |
| 3 | `src-p1005-ollama-github` | Ollama — Local LLM Runtime (GitHub Repository) | `2023-07-18` | `MIT` | `02904cdfc886` | [`p1005-ollama-github.md`](../sources/open-cards/p1005-ollama-github.md) |
| 4 | `src-p1005-rethinkdb-github` | RethinkDB — Open-Source Post-Bankruptcy Repository (Apache-2.0) | `2017-02-06` | `Apache-2.0` | `f08979055108` | [`p1005-rethinkdb-github.md`](../sources/open-cards/p1005-rethinkdb-github.md) |

### 4.3 Top-25 OpenAlex-Cited Phase 10 Landmark Papers (out of `253 / 255` Cited Scholarly Works)

| Rank | `source_id` | Title | Published | License | Citations | Velocity (`/yr`) | Digest Card |
| :---: | :--- | :--- | :---: | :--- | ---: | ---: | :--- |
| 1 | `src-p1009-oa-kaplan-meier-1958` | Nonparametric Estimation from Incomplete Observations | `1958-06-01` | `CC0-1.0` | `52,956` | `1839.0` | [`p1009-oa-kaplan-meier-1958.md`](../sources/digests/p1009-oa-kaplan-meier-1958.md) |
| 2 | `src-p1009-oa-cox-1972` | Regression Models and Life-Tables | `1972-01-01` | `CC0-1.0` | `50,130` | `2500.5` | [`p1009-oa-cox-1972.md`](../sources/digests/p1009-oa-cox-1972.md) |
| 3 | `src-p1009-oa-heckman-1979` | Sample Selection Bias as a Specification Error | `1979-01-01` | `CC0-1.0` | `34,500` | `1788.5` | [`p1009-oa-heckman-1979.md`](../sources/digests/p1009-oa-heckman-1979.md) |
| 4 | `src-p1009-oa-fine-gray-1999` | A Proportional Hazards Model for the Subdistribution of a Competing Risk | `1999-06-01` | `CC0-1.0` | `15,523` | `1363.0` | [`p1009-oa-fine-gray-1999.md`](../sources/digests/p1009-oa-fine-gray-1999.md) |
| 5 | `src-p1004-oa-armbrust-2010-cloud` | A view of cloud computing | `2010-04-01` | `CC0-1.0` | `13,476` | `953.0` | [`p1004-oa-armbrust-2010-cloud.md`](../sources/digests/p1004-oa-armbrust-2010-cloud.md) |
| 6 | `src-p1010-oa-teece-1986` | Profiting from technological innovation: Implications for integration, collaboration, licensing and public policy | `1986-12-01` | `CC0-1.0` | `11,591` | `747.5` | [`p1010-oa-teece-1986.md`](../sources/digests/p1010-oa-teece-1986.md) |
| 7 | `src-p1010-oa-henderson-clark-1990` | Architectural Innovation: The Reconfiguration of Existing Product Technologies and the Failure of Established Firms | `1990-03-01` | `CC0-1.0` | `11,077` | `455.5` | [`p1010-oa-henderson-clark-1990.md`](../sources/digests/p1010-oa-henderson-clark-1990.md) |
| 8 | `src-p1010-oa-tushman-anderson-1986` | Technological Discontinuities and Organizational Environments | `1986-09-01` | `CC0-1.0` | `7,683` | `264.5` | [`p1010-oa-tushman-anderson-1986.md`](../sources/digests/p1010-oa-tushman-anderson-1986.md) |
| 9 | `src-p1009-oa-grambsch-therneau-1994` | Proportional hazards tests and diagnostics based on weighted residuals | `1994-08-01` | `CC0-1.0` | `6,742` | `647.5` | [`p1009-oa-grambsch-therneau-1994.md`](../sources/digests/p1009-oa-grambsch-therneau-1994.md) |
| 10 | `src-p1008-oa-parnas-1972-modules` | On the criteria to be used in decomposing systems into modules | `1972-12-01` | `CC0-1.0` | `5,952` | `340.0` | [`p1008-oa-parnas-1972-modules.md`](../sources/digests/p1008-oa-parnas-1972-modules.md) |
| 11 | `src-p1009-oa-jovanovic-1982` | Selection and the Evolution of Industry | `1982-05-01` | `CC0-1.0` | `5,946` | `162.0` | [`p1009-oa-jovanovic-1982.md`](../sources/digests/p1009-oa-jovanovic-1982.md) |
| 12 | `src-p1010-oa-jacobides-cennamo-gawer-2018` | Towards a theory of ecosystems | `2018-06-05` | `CC0-1.0` | `5,904` | `1346.5` | [`p1010-oa-jacobides-cennamo-gawer-2018.md`](../sources/digests/p1010-oa-jacobides-cennamo-gawer-2018.md) |
| 13 | `src-p1010-oa-brynjolfsson-hitt-2000` | Beyond Computation: Information Technology, Organizational Transformation and Business Performance | `2000-11-01` | `CC0-1.0` | `4,845` | `545.5` | [`p1010-oa-brynjolfsson-hitt-2000.md`](../sources/digests/p1010-oa-brynjolfsson-hitt-2000.md) |
| 14 | `src-p1008-oa-boehm-1986-spiral` | A spiral model of software development and enhancement | `1986-08-01` | `CC0-1.0` | `4,498` | `138.5` | [`p1008-oa-boehm-1986-spiral.md`](../sources/digests/p1008-oa-boehm-1986-spiral.md) |
| 15 | `src-p1010-oa-armstrong-2006` | Competition in two-sided markets | `2006-09-01` | `CC0-1.0` | `4,407` | `389.5` | [`p1010-oa-armstrong-2006.md`](../sources/digests/p1010-oa-armstrong-2006.md) |
| 16 | `src-p1008-oa-brooks-1987-silver-bullet` | No Silver Bullet Essence and Accidents of Software Engineering | `1987-04-01` | `CC0-1.0` | `4,238` | `149.0` | [`p1008-oa-brooks-1987-silver-bullet.md`](../sources/digests/p1008-oa-brooks-1987-silver-bullet.md) |
| 17 | `src-p1010-oa-anderson-tushman-1990` | Technological Discontinuities and Dominant Designs: A Cyclical Model of Technological Change | `1990-12-01` | `CC0-1.0` | `4,166` | `142.0` | [`p1010-oa-anderson-tushman-1990.md`](../sources/digests/p1010-oa-anderson-tushman-1990.md) |
| 18 | `src-p1010-oa-bresnahan-brynjolfsson-hitt-2002` | Information Technology, Workplace Organization, and the Demand for Skilled Labor: Firm-Level Evidence | `2002-02-01` | `CC0-1.0` | `4,109` | `365.5` | [`p1010-oa-bresnahan-brynjolfsson-hitt-2002.md`](../sources/digests/p1010-oa-bresnahan-brynjolfsson-hitt-2002.md) |
| 19 | `src-p1004-oa-goldfarb-tucker-2019` | Digital Economics | `2019-03-01` | `CC0-1.0` | `4,048` | `1196.5` | [`p1004-oa-goldfarb-tucker-2019.md`](../sources/digests/p1004-oa-goldfarb-tucker-2019.md) |
| 20 | `src-p1010-oa-adner-kapoor-2010` | Value creation in innovation ecosystems: how the structure of technological interdependence affects firm performance in new technology generations | `2009-11-17` | `CC0-1.0` | `3,970` | `414.5` | [`p1010-oa-adner-kapoor-2010.md`](../sources/digests/p1010-oa-adner-kapoor-2010.md) |
| 21 | `src-p1009-oa-peto-peto-1972` | Asymptotically Efficient Rank Invariant Test Procedures | `1972-01-01` | `CC0-1.0` | `3,946` | `87.5` | [`p1009-oa-peto-peto-1972.md`](../sources/digests/p1009-oa-peto-peto-1972.md) |
| 22 | `src-p1003-oa-rochet-tirole-2006` | Two-sided markets: a progress report | `2006-09-01` | `CC0-1.0` | `3,926` | `280.5` | [`p1003-oa-rochet-tirole-2006.md`](../sources/digests/p1003-oa-rochet-tirole-2006.md) |
| 23 | `src-p1008-oa-dyba-dingsyr-2008-agile-sr` | Empirical studies of agile software development: A systematic review | `2008-03-18` | `CC0-1.0` | `3,911` | `234.5` | [`p1008-oa-dyba-dingsyr-2008-agile-sr.md`](../sources/digests/p1008-oa-dyba-dingsyr-2008-agile-sr.md) |
| 24 | `src-p1008-oa-jimenez-2024-swebench` | SWE-bench: Can Language Models Resolve Real-World GitHub Issues? | `2024-05-31` | `CC0-1.0` | `3,862` | `1849.5` | [`p1008-oa-jimenez-2024-swebench.md`](../sources/digests/p1008-oa-jimenez-2024-swebench.md) |
| 25 | `src-p1003-oa-gawer-cusumano-2013` | Industry Platforms and Ecosystem Innovation | `2013-09-04` | `CC0-1.0` | `3,513` | `530.5` | [`p1003-oa-gawer-cusumano-2013.md`](../sources/digests/p1003-oa-gawer-cusumano-2013.md) |

---

## 5. Cross-Ring Navigation

- [Ring 2 & 3A Macro, SPOF & Long-Durée](../macro/README.md) · [Ring 2B Embodied AI, Robotics & Labor](../robotics/README.md) · [Ring 3B Figures Behind](../people/README.md) · [Ring 3C Modular Brains & Cognition](../cognition/README.md) · [Ring 3D Neurochemical Drives & Power Equilibria](../evolutionary-dynamics/README.md) · [Ring 4 Audits, Security & Inventories](../audits/README.md) · [Structural Blockers (`13/13`) & Regimes (`5/5`)](../audits/structural-blockers-and-regimes.md) · [Tier-1 Model Dossiers](../models/README.md) · [`SPEC.md` §4.3C & §9.7](../../SPEC.md)
