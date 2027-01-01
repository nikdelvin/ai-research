# Post-AI Digital Product, Distribution & Business-Model Archetype Matrix (`2026–2031`, `P11.06`)

> [!IMPORTANT]
> **Academic Research Scope & Non-Pooling Notice (`pooledArchetypeScore: null`)**: All analyses, ordinal scores, SEC filing excerpts, regulatory records, and historical analog comparisons in this dossier constitute **strictly academic economic and technical systems research** — **never financial or investment advice**, never security valuations, and never portfolio recommendations. This dossier intentionally declares **`pooledArchetypeScore: null`**: no arbitrary scalar grand mean is hardcoded in `post_ai_archetypes` or SQLite view `v_post_ai_archetypes`. Multi-axis weight-vector sensitivity rankings are deferred to `P11.08` (`bun run analyze:saas-apocalypse`) and interactive `Lens 13` sliders.

- **Step**: `P11.06` (`[DATA]`, Ring `2D` — Paper XI)
- **Canonical Table**: `data/software/post-ai-archetypes.yaml` (`0 → 9` rows; populated tables `64/67 → 65/67`, Parquet exports `64 → 65`)
- **SQLite Analytical View**: `v_post_ai_archetypes` (View `#84`, `84` SQL views / `85` JSON exports)
- **Adapter & Provider**: Zero-auth Adapter `#87` (`post-ai-archetypes`), `data/registries/providers.yaml` `#88` (`post-ai-archetypes-sources`)
- **Evidentiary Base**: `67` live-verified `HTTP 200`, lowercase 64-hex SHA-256, non-bare-root, zero-collision `src-p1106-*` records upgraded in **Wave 2 (`phase11-cards.ts`)** from step-time `metadata_only` to **`67/67` `structured_digest_only` local digests** under `content/sources/digests/p1106-*.md` (`4,177 / 4,177 = 100.0%` global local `.md`; `3` SEC EDGAR FY2025 `10-K` filings, `2` Federal Register JSON documents, `29` primary institutional/regulatory/architecture/pricing/strategy docs, and `33` direct OpenAlex `CC0-1.0` scholarly works `1961–2023`, **`292,204` live cumulative citations**, mean **`8,854.7`**)
- **Balanced Analog Sample**: **`54` unique `software_product_cohort` products** (`6` per archetype across all `4` segments: `31` `active`/`acquired` + `23` non-survivors [`42.6%` `failed_bankrupt`/`sunset`/`zombie`]; `11` `offline_perpetual`)
- **Cross-Ring Scope**: `10` distinct rings (`1A`, `1B`, `2`, `2B`, `2C`, `2D`, `3`, `3C`, `3D`, `4`), `12/13` canonical `blockers`, `3/3` `target_horizon_window` values (`5` in `2026_2028`, `3` in `2028_2031`, `1` in `2030_2035`)
- **Upstream Prerequisites**: `P5.08`, `P8.05`, `P9.05`, `P10.09`, `P11.03`, `P11.04`, `P11.05` (plus Ring 2D buyer/SaaS panel context from `P11.01` and `P11.02`)

---

## 1. Executive Summary & Core Trade-Off

Marginal software implementation cost is collapsing faster than customer acquisition, regulatory compliance, physical actuation, or human trust can be compressed. Evaluating nine structurally distinct product archetypes across four ordinal axes exposes a **core non-dominating trade-off between moat/CAC defensibility and digital-ownership sovereignty**:

1. **No Universal Winner**: Archetypes scoring `5/5` on non-code moat durability and `5/5` on code insulation (`regulated_liability_verification`, `physical_hardware_coupled`, `embedded_transaction_rail`, and `proprietary_data_system_of_record` at `5/5` moat) tend to score only `2–3/5` on `ownership_backlash_resilience_1_5` because regulated ledgers, multi-party clearing, and centralized operational state rely on cloud-revocable or DRM-tethered control planes.
2. **Sovereignty vs. Capital-Formation Tension**: Conversely, maximum ownership resilience (`5/5` in `local_first_sovereign_owned` and `open_core_protocol_runtime`) protects buyers against vendor shutdown and repricing (`P10.09` exogenous `t=0` `init_offline_or_oss_perpetual S(20) = 0.6733` vs. `cloud_revocable 0.4832`), yet faces lower recurring R&D budgets, hyperscaler fork risk, or cloud-reversion pressure from metered AI inference COGS (`P11.05`).
3. **Strictly Dominated Control Baseline**: The negative control (`thin_ai_wrapper_crud_control`, `is_negative_control = true`, score tuple `[5, 1, 1, 1]`, `code_insulation_1_5 = 1`) lacks proprietary data, compliance liability, physical hardware coupling, or direct habit channels — exposing it simultaneously to frontier-lab feature envelopment (`OpenAI GPTs`, `Canvas`, `GitHub Copilot Agent`), zero-click search decay (`-34.5%` to `-58.0%` Pos-1 CTR), and sub-`$50/mo` churn cliffs (`23%/32%` GRR/NRR).

Because every viable archetype trades off durability, CAC defensibility, horizon latency, and ownership sovereignty, **`pooledArchetypeScore: null`** is enforced mechanically at the database and validator layer.

---

## 2. Scoring Rubric, Polarity Inversion & Prerequisite Baselines

### 2.1 Four Ordinal Axes (`1–5`) and Inverted Code-Exposure Polarity

| Axis Column | Scale Definition (`1` → `5`) | Polarity vs. Durability | Derived Surface in `v_post_ai_archetypes` |
| :--- | :--- | :---: | :--- |
| `code_commoditization_exposure_1_5` | `1` = minimally exposed (atoms, law, clearing, consensus state); `5` = fully replicable prompt/CRUD UI | **Inverted (`5` = worst)** | **`code_insulation_1_5 = 6 - code_commoditization_exposure_1_5`** |
| `non_code_moat_strength_1_5` | `1` = negligible switching cost / replicable prompt; `5` = deep asset-stock accumulation, regulatory license, two-sided liquidity, or physical capital | Positive (`5` = strongest) | Raw `1–5` |
| `ownership_backlash_resilience_1_5` | `1` = cloud-revocable, zero exportability, high repricing backlash; `5` = local-first files, OSI core, or perpetual offline fallback | Positive (`5` = most resilient) | Raw `1–5` |
| `distribution_cac_defensibility_1_5` | `1` = SEO / paid-search / Product Hunt launch spikes; `5` = embedded SDK checkout default or direct habit-forming human trust graph | Positive (`5` = most defensible) | Raw `1–5` |

### 2.2 Live SQLite Cross-Ring Prerequisite Baselines

Every score is anchored to verified live empirical baselines rather than ungrounded heuristics:

- **`P5.08` (Dual-Front Physical Robotics)**: `52` physical SOCs (`51,803.50k` workers, `$3,175.69B` loaded compensation), Layer-6 SPOF `1.5×` IFR manufacturing ceiling (`904.96k units/yr`), and multi-year physical actuation lead times (`2030–2035+`) justify `code_commoditization_exposure_1_5 = 1` and `2030_2035` horizon for `physical_hardware_coupled`.
- **`P8.05` (Evolutionary-Recency Inverse-Moravec Law)**: `12` neural subsystems spanning `5.02` OOM (`ρ = +0.7866`, `p₁ = 0.002219`), `6/2/4` embodied split (`R² = 0.9369`), GB300 `70.0×` power-cost penalty (`0.0143×` efficiency), and `9+/9-` verification-rate split separate easily automated symbolic text workflows from embodied, high-verification domains.
- **`P9.05` (Replicator–Niche Power Equilibria)**: `5/6` pure `3rd_degree` lock-in cases fall in `power_ess_lock_in` vs. `6/7` `counter_lock_in` cases in `cooperative_or_commons_equilibrium` (Perdomo performative wedges `0.1111–0.4832`), grounding the governance difference between centralized transaction rails/SoRs and neutral open-core protocols.
- **`P10.09` (75-Year Software Survival & Revocability Ratchet)**: Across `n = 296` cohort products, exogenous `t=0` `init_offline_or_oss_perpetual` achieves `S(20) = 0.6733` > `drm_tethered 0.5618` > `cloud_revocable 0.4832` (`HR = 1.9418`, `p = 0.0025`); the `cloud_revocable` ratchet moved one-way from `8.33% → 85.71%` (`0/126` reversals); `ai_native_2022_plus` tracks `S(4) = 0.6781` vs. `2008–2021` `0.8624` (`p = 0.0500`).
- **`P11.01–P11.02` (Audited Public SaaS & Benchmark Panel)**: `b2b_web_saas` YoY growth compressed `41.42% → 19.20%`, GAAP operating margin shifted `-14.57% → -1.29%`, `BVP EMCLOUD` EV/NTM fell `14.13× → 3.97× → 3.37× → 4.31×`, and GAAP CAC payback lengthened `26.01 → 38.26 mo` (`+47.1%`; lagged `+80.3%`).
- **`P11.03` (AI Micro-SaaS Oversupply & Distribution Decay)**: `YC 2026` reached `83.70%` AI text+tag share, `GitHub topic:ai` grew `33.27×` (`topic:llm 525.24×`), `Ahrefs` measured `-34.5% → -58.0%` Pos-1 CTR decay, `PH Graveyard` hit `22.04%` hard-dead, and `ChartMogul` exposed a sharp price-tier cliff (`<$50/mo` `23%/32%` vs. `>$250/mo` `70%/85%` GRR/NRR).
- **`P11.04` (Build vs. Buy & Compliance Moats)**: `Menlo 2024 → 2025` reversed `47% → 24%` internal build toward `53% → 76%` bought; `517` FedRAMP Authorized offerings face `128,457` `topic:ai` GitHub repos; `Klarna FY2025 20-F` cut FTEs `-34.9%` (`4,352 → 2,831`) with `0` mentions of replacing core ERP/CRM incumbents.
- **`P11.05` (Ownership Backlash & Three-Axis Sovereignty Paradox)**: `1,222,653` GitHub stars across `15` local-first/open-core repos coexist with cloud-reversion pressure (`Ollama Cloud`, `JetBrains AI`, `Canva Affinity`, `Supabase` exclusions) and the frontier capability wall (`ECI 160+`, `ARC-AGI-3 -83.88 pp` open-weight gap).

---

## 3. Full `9`-Archetype Comparison Matrix (`v_post_ai_archetypes`)

Scores appear in the canonical four-axis order alongside derived **`code_insulation_1_5 = 6 - code_commoditization_exposure_1_5`** and live `software_product_cohort` analog survival counts. **Zero scalar grand-mean ranking (`pooledArchetypeScore: null`)**.

| # | `archetype_class` | Ctrl | Horizon | Exp ↓ | Insul ↑ | Moat ↑ | Own ↑ | CAC ↑ | Tier | Rings | Blks | `src` | Analogs (`Act/NS/Off`) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `outcome_priced_vertical_agent` | No | `2026_2028` | `3` | `3` | `3` | `2` | `3` | `E4` | `4` | `4` | `12` | `6` (`3/3/0`) |
| 2 | `local_first_sovereign_owned` | No | `2028_2031` | `3` | `3` | `3` | `5` | `4` | `E4` | `4` | `3` | `7` | `6` (`5/1/4`) |
| 3 | `proprietary_data_system_of_record` | No | `2026_2028` | `2` | `4` | `5` | `2` | `4` | `E4` | `4` | `3` | `8` | `6` (`4/2/1`) |
| 4 | `regulated_liability_verification` | No | `2028_2031` | `1` | `5` | `5` | `3` | `4` | `E3` | `4` | `3` | `9` | `6` (`4/2/0`) |
| 5 | `physical_hardware_coupled` | No | `2030_2035` | `1` | `5` | `5` | `3` | `4` | `E5` | `5` | `4` | `5` | `6` (`3/3/2`) |
| 6 | `open_core_protocol_runtime` | No | `2026_2028` | `2` | `4` | `4` | `5` | `4` | `E4` | `5` | `3` | `7` | `6` (`4/2/4`) |
| 7 | `human_trust_curated_network` | No | `2028_2031` | `2` | `4` | `4` | `3` | `5` | `E4` | `5` | `3` | `13` | `6` (`4/2/0`) |
| 8 | `embedded_transaction_rail` | No | `2026_2028` | `1` | `5` | `5` | `2` | `5` | `E4` | `4` | `3` | `12` | `6` (`3/3/0`) |
| 9 | `thin_ai_wrapper_crud_control` | **Yes** | `2026_2028` | `5` | `1` | `1` | `1` | `1` | `E4` | `4` | `3` | `10` | `6` (`1/5/0`) |

*Column Legend*: `Exp` = `code_commoditization_exposure_1_5` (inverted); `Insul` = `code_insulation_1_5`; `Moat` = `non_code_moat_strength_1_5`; `Own` = `ownership_backlash_resilience_1_5`; `CAC` = `distribution_cac_defensibility_1_5`; `Act/NS/Off` = surviving (`active`/`acquired`), non-survivor (`failed_bankrupt`/`sunset`/`zombie`), and `offline_perpetual` counts joined live from `software_product_cohort` (`54` unique total = `31` surviving + `23` non-survivors + `11` `offline_perpetual`).

---

## 4. Per-Archetype Deep-Dive Cards (`9` Cards, `54` Balanced Cohort Analogs)

### 4.1 `outcome_priced_vertical_agent` (`arch-outcome-priced-vertical-agent`, `[3, 3, 2, 3]`, `2026_2028`)
- **Distribution & Monetization**: Founder-led and domain-partner enterprise sales embedding into CRM/ticketing/legal/RCM workflows; per-resolution or hybrid base-plus-outcome billing on a cloud-revocable execution layer.
- **Theoretical Anchors**: Moral hazard and observability in outcome contracting (Hölmstrom 1979, `10,321` cites), agency theory (Eisenhardt 1989, `22,054` cites), tariff-choice biases (Lambrecht & Skiera 2006, `481` cites), business-model value capture (Teece 2010, `13,761` cites), plus live vendor primaries (`sierra.ai`, `harvey.ai`, `docs.stripe.com/billing/subscriptions/usage-based`).
- **Balanced Analogs (`3` active / `3` non-survivors)**: `sierra-cx-agent` (`active`), `intercom-fin` (`active`), `harvey-legal-ai` (`active`) paired with `olive-ai-healthcare` (`failed_bankrupt`, `2023`), `bench-accounting` (`failed_bankrupt`, `2024`), and `c3-ai-suite` (`zombie`).
- **Steelmanned Failure Mode**: Resolution-attribution disputes, hidden human-in-the-loop fallback labor, and incumbent CRM/helpdesk suites bundling native agents at near-zero marginal distribution cost can collapse gross margins toward outsourced-services levels.

### 4.2 `local_first_sovereign_owned` (`arch-local-first-sovereign-owned`, `[3, 3, 5, 4]`, `2028_2031`)
- **Distribution & Monetization**: Developer/power-user word-of-mouth, open-format communities, self-hosted installs, and direct downloads; perpetual license, BYO-key local inference, or optional E2EE sync surviving vendor exit.
- **Theoretical Anchors**: Modularity and design rules (Baldwin & Clark 2000, `4,642` cites), business-model innovation barriers (Chesbrough 2010, `6,043` cites), asset-stock accumulation (Dierickx & Cool 1989, `10,798` cites), digital data/essential-facility limits (Tucker 2019, `119` cites), plus `home-assistant.io`, `zed.dev`, and `syncthing.net`.
- **Balanced Analogs (`5` active/acquired / `1` non-survivor; `4` `offline_perpetual`)**: `obsidian-notes` (`active`), `ollama-local-llm` (`active`), `sqlite-db` (`active`), `zed-editor` (`active`), `serif-affinity-designer` (`acquired`, `2024`, `drm_tethered`) paired with `skiff-privacy-suite` (`sunset`, `2024`, `cloud_revocable`).
- **Steelmanned Failure Mode**: One-time licensing starves recurring R&D and cloud AI inference COGS, enterprise governance demands centralized RBAC/SOC2/e-discovery beyond client-side CRDTs, and acquisition exits reverse ownership terms rapidly.

### 4.3 `proprietary_data_system_of_record` (`arch-proprietary-data-system-of-record`, `[2, 5, 2, 4]`, `2026_2028`)
- **Distribution & Monetization**: Top-down CIO/CFO procurement, global SI implementation channels, and multi-year suite expansions monetizing capacity, seats, and data-governance egress.
- **Theoretical Anchors**: Resource-based view (Barney 1991, `95,878` cites — highest-cited work in this corpus), dynamic capabilities (Teece 2007, `28,107` cites), time-compression diseconomies (Dierickx & Cool 1989), empirical big-data returns (Bajari et al. 2019, `265` cites), ML as GPT (Goldfarb et al. 2023, `324` cites), plus `docs.snowflake.com` and `palantir.com/docs/foundry/platform-overview`.
- **Balanced Analogs (`4` active / `2` non-survivors)**: `salesforce-crm` (`active`), `servicenow-platform` (`active`), `workday-hcm` (`active`), `sap-r2-s4hana` (`active`) paired with `ashton-tate-dbase` (`zombie`, `offline_perpetual`) and `evernote-notes` (`zombie`, `cloud_revocable`).
- **Steelmanned Failure Mode**: Decoupling UI/workflow state onto open lakehouse/ontology layers exposes seat-licensed incumbents to headcount-linked ARR deflation and pricing backlash; architectural transitions can strand legacy SoRs.

### 4.4 `regulated_liability_verification` (`arch-regulated-liability-verification`, `[1, 5, 3, 4]`, `2028_2031`)
- **Distribution & Monetization**: Compliance, audit, CISO, and general-counsel procurement gated by FedRAMP, PCI DSS, FDA PCCP, OCC/FDIC TPRM, and EU AI Act certification; annual audited-assurance and indemnification contracts.
- **Theoretical Anchors**: Quality disclosure & certification (Dranove & Jin 2010, `963` cites), regulation and innovation (Aghion, Bergeaud & Van Reenen 2023, `348` cites), FinTech regulatory intermediation (Fuster et al. 2019, `1,583` cites; Berg, Fuster & Puri 2022, `371` cites), plus Federal Register `2023-12340` (`2023-06-09`) and `2024-16838` (`2024-07-31`), EC AI Act policy, FDA AI/ML PCCP guidance, and PCI SSC.
- **Balanced Analogs (`4` active/acquired / `2` non-survivors)**: `okta-identity` (`active`), `docusign-esignature` (`active`), `cadence-virtuoso` (`active`), `splunk-enterprise` (`acquired`) paired with `synapse-baas` (`failed_bankrupt`, `2024`) and `forward-carepods` (`failed_bankrupt`, `2024`).
- **Steelmanned Failure Mode**: Compliance moats cut symmetrically: ledger reconciliation failures or clinical/financial tail events trigger license revocation and bankruptcy (`Synapse`, `Forward`), while automated certification harnesses could compress entry barriers.

### 4.5 `physical_hardware_coupled` (`arch-physical-hardware-coupled`, `[1, 5, 3, 4]`, `2030_2035`)
- **Distribution & Monetization**: OEM retail, broadcast/industrial integrators, and pre-installed silicon/device channels; upfront hardware margins subsidizing bundled perpetual or maintenance-tier software.
- **Theoretical Anchors**: Industry architectures and value appropriation (Jacobides, Knudsen & Augier 2006, `1,150` cites), modularity (Baldwin & Clark 2000), dynamic capabilities (Teece 2007), plus `developer.apple.com/documentation/apple-silicon.md` and `blackmagicdesign.com/products/davinciresolve/studio`.
- **Balanced Analogs (`3` active / `3` non-survivors; `2` `offline_perpetual`)**: `blackmagic-davinci-resolve` (`active`), `home-assistant-os` (`active`), `apple-macos` (`active`) paired with `humane-ai-pin` (`sunset`, `2025`), `rabbit-r1-os` (`zombie`), and `bird-micromobility` (`failed_bankrupt`, `2023`).
- **Steelmanned Failure Mode**: Inventory working-capital burn, BOM/tariff/geopolitical chokepoint shocks, physical depreciation, and consumer rejection of single-purpose AI gadgets destroy hardware-coupled ventures rapidly.

### 4.6 `open_core_protocol_runtime` (`arch-open-core-protocol-runtime`, `[2, 4, 5, 4]`, `2026_2028`)
- **Distribution & Monetization**: Bottom-up developer adoption via neutral foundations, package registries, and wire-protocol standards; OSI-licensed core paired with paid enterprise governance, RBAC, SLA, and managed cloud planes.
- **Theoretical Anchors**: Network economics (Economides 1996, `1,958` cites), modularity (Baldwin & Clark 2000), business-model innovation (Chesbrough 2010), industry architectures (Jacobides et al. 2006), plus `cncf.io`, `linuxfoundation.org`, and `modelcontextprotocol.io/specification/2025-03-26`.
- **Balanced Analogs (`4` active / `2` non-survivors; `4` `offline_perpetual`)**: `gitlab-devops` (`active`), `mongodb-atlas` (`active`), `llama-cpp-runtime` (`active`), `valkey-db` (`active`) paired with `rethinkdb-db` (`failed_bankrupt`, `2016`) and `centos-linux` (`sunset`, `2024`).
- **Steelmanned Failure Mode**: Hyperscalers fork permissive cores and capture managed hosting revenue; conversely, source-available relicensing triggers retaliatory foundation forks (`Valkey`, `CentOS`) and erodes community trust.

### 4.7 `human_trust_curated_network` (`arch-human-trust-curated-network`, `[2, 4, 3, 5]`, `2028_2031`)
- **Distribution & Monetization**: Habit-forming community participation and verified human reputation graphs bypassing paid-search auctions; take rates, native ads, and commercial data/API licensing.
- **Theoretical Anchors**: Asymmetric information (Akerlof 1970, `34,710` cites), signaling (Spence 1973, `32,192` cites), reputation premiums (Shapiro 1983, `3,080` cites), online reputation & feedback systems (Resnick et al. 2000, `2,677` cites; Tadelis 2016, `706` cites; Cabral & Hortaçsu 2010, `630` cites; Luca 2011, `714` cites; Einav, Farronato & Levin 2016, `752` cites), **Reddit FY2025 Form 10-K** (`2,003,270B`, `data licensing` & AI risk markers confirmed live), **Airbnb FY2025 Form 10-K** (`2,131,405B`, `service fee` & AI risk markers confirmed live), `redditinc.com/policies/data-api-terms`, Wikimedia humans-first AI strategy (`2025-04-30`), and Steamworks pricing.
- **Balanced Analogs (`4` active / `2` non-survivors)**: `reddit-platform` (`active`), `strava-fitness` (`active`), `airbnb-platform` (`active`), `valve-steam` (`active`) paired with `chegg-study` (`zombie`) and `clubhouse-audio` (`zombie`).
- **Steelmanned Failure Mode**: Synthetic AI slop and sybil review rings degrade human-signal quality, AI answers intercept informational search traffic upstream (`Chegg`), synchronous-audio novelty decays (`Clubhouse`), and API-pricing shifts provoke moderator revolts.

### 4.8 `embedded_transaction_rail` (`arch-embedded-transaction-rail`, `[1, 5, 2, 5]`, `2026_2028`)
- **Distribution & Monetization**: Developer SDK/API checkout defaults compounding via cross-border acquiring and sponsor-bank networks; % GMV/TPV take rate plus FX, fraud, and payout spreads on a regulated cloud ledger.
- **Theoretical Anchors**: Two-sided markets (Rysman 2009, `1,752` cites), payment-card associations (Rochet & Tirole 2002, `781` cites), computer-mediated transactions (Varian 2010, `441` cites), financial-intermediation unit cost (Philippon 2015, `640` cites), FinTech lending (Berg, Fuster & Puri 2022; Fuster et al. 2019), **Shopify FY2025 Form 10-K** (`2,520,946B`, `merchant solutions` & AI risk markers confirmed live), `docs.stripe.com/connect`, `help.shopify.com/.../shopify-payments`, and Federal Reserve `FedNow`.
- **Balanced Analogs (`3` active / `3` non-survivors)**: `stripe-payments` (`active`), `shopify-commerce` (`active`), `uber-mobility` (`active`) paired with `fast-checkout` (`failed_bankrupt`, `2022`), `convoy-freight` (`failed_bankrupt`, `2023`), and `groupon-deals` (`zombie`).
- **Steelmanned Failure Mode**: Subsidized transaction unit economics without fraud/chargeback discipline burn cash rapidly (`Fast`, `Convoy`), merchant-discount deals lose retention post-subsidy (`Groupon`), and instant A2A rails (`FedNow`) or AI checkout routers compress card-interchange spreads.

### 4.9 `thin_ai_wrapper_crud_control` (`arch-thin-ai-wrapper-crud-control`, `[5, 1, 1, 1]`, `2026_2028`, **Negative Control**)
- **Distribution & Monetization**: SEO blogs, paid-search arbitrage, Product Hunt launch spikes, and viral clips monetized via `<$50/mo` cloud-revocable seat or prompt-credit subscriptions reselling third-party foundation-model tokens.
- **Theoretical Anchors**: Economics of information & search costs (Stigler 1961, `8,133` cites; Bakos 1997, `2,804` cites; Brynjolfsson & Smith 2000, `3,026` cites), RBV non-imitability failure (Barney 1991), ML complementarity (Goldfarb et al. 2023), plus platform-envelopment primaries (`openai.com/index/introducing-gpts/`, `openai.com/index/introducing-canvas/`, `blog.github.com/.../github-copilot-the-agent-awakens/`, Sequoia *Act Two*, a16z *Who Owns the Generative AI Platform?*).
- **Balanced Analogs (`1` active peer / `5` non-survivors)**: Includes `stackblitz-bolt-new` (`active`) alongside `jasper-ai` (`zombie`), `copy-ai` (`zombie`), `tome-ai-decks` (`sunset`, `2025`), `builder-ai-studio` (`failed_bankrupt`, `2025`), and `kite-ai-autocomplete` (`sunset`, `2022`) to avoid 100% outcome-selection bias.
- **Steelmanned Failure Mode**: Simultaneous frontier-lab feature envelopment, zero-click search funnel collapse, `<$50/mo` retention cliffs (`23%/32%` GRR/NRR), and API token COGS compression eliminate standalone gross profit.

---

## 5. Cross-Ring Coupled Bottleneck & Survival Reconciliation

Linking `v_post_ai_archetypes` against `v_software_survival_panel` (`n = 296`) and upstream rings explains **why no single product model satisfies every economic constraint simultaneously**:

- **Ownership Survival vs. Cloud Control (`P10.09` × `P11.06`)**: All `11` `offline_perpetual` analogs concentrate in just `4` archetypes (`local_first_sovereign_owned`: `4`, `open_core_protocol_runtime`: `4`, `physical_hardware_coupled`: `2`, `proprietary_data_system_of_record`: `1` legacy `ashton-tate-dbase`). The three highest-moat revenue-capture archetypes (`regulated_liability_verification`, `embedded_transaction_rail`, `human_trust_curated_network`) hold `0` `offline_perpetual` analogs because legal attestations, payment clearing, and live peer reputation graphs inherently require canonical remote state.
- **Non-Code Moat Hierarchy (`P11.04` × `P11.05` × `P11.06`)**: Purely software-resident defenses erode fastest when code generation approaches zero marginal cost, shifting value capture toward: (a) **liability-bearing regulatory certifications** (`FedRAMP`, `FDA PCCP`, `PCI DSS`, `OCC/FDIC TPRM`, `EU AI Act`); (b) **multi-party clearing and ledger gravity** (`Stripe Connect`, `Shopify Payments`); (c) **verified human trust graphs** (`Reddit`, `Airbnb`, `Steam`); and (d) **physical hardware/actuation lead times** (`P5.08`, `P8.05`).
- **Blocker Coupling (`12/13` Canonical Blockers)**: Across the `9` archetypes, `12/13` canonical blockers in `data/registries/blockers.yaml` are coupled directly (`blk/continual-online-learning` is intentionally reserved for model-layer Rings 1A/4).

---

## 6. Six Steelmanned Counter-Evidence & Measurement-Limit Pillars

1. **Ordinal Rubric Subjectivity**: Integer `1–5` ratings encode structured qualitative synthesis rather than cardinal ratio measurements; changing weights by `±20%` re-orders mid-tier archetypes (`outcome_priced_vertical_agent` vs. `local_first_sovereign_owned` vs. `open_core_protocol_runtime`). `pooledArchetypeScore: null` prevents false precision until `P11.08` tests explicit weight vectors.
2. **Platform-Envelopment Shocks Across High-Moat Tiers**: Frontier labs and hyperscalers do not only envelop thin wrappers (`GPTs`, `Canvas`, `Copilot Agent`); agentic browsers, OS-level wallets, and cloud marketplaces can compress discovery and checkout rents even for `embedded_transaction_rail` and `human_trust_curated_network` leaders.
3. **Regulatory Arbitrage & Compliance-Cost Collapse**: Automated AI compliance harnesses or deregulatory policy shifts could cut `FedRAMP`/`SOC2`/`FDA PCCP` certification cost and delay sharply, shrinking `regulated_liability_verification` incumbency premiums (Aghion, Bergeaud & Van Reenen 2023).
4. **Open-Weight Convergence & Lakehouse Decoupling**: If open-weight models close the `ECI 160+` / `ARC-AGI-3` gap on `<= 128 GB` hardware, `local_first_sovereign_owned` and `open_core_protocol_runtime` could capture far more enterprise spend than cloud-centric baselines imply; likewise, open table formats (`Iceberg`/ontologies) could weaken `proprietary_data_system_of_record` switching costs.
5. **Post-Hoc Analog Selection & Boundary Ambiguity**: Hybrid real-world firms span multiple archetypes (`Shopify` combines `proprietary_data_system_of_record` + `embedded_transaction_rail`; `Apple` combines `physical_hardware_coupled` + `embedded_transaction_rail` App Store fees). Disjoint `54`-analog assignment avoids double-counting inside `v_post_ai_archetypes`, not underlying multi-product conglomerate revenue.
6. **Young-Cohort Right-Censoring & Survivorship**: Several AI-native analogs (`sierra-cx-agent`, `harvey-legal-ai`, `stackblitz-bolt-new`, `ollama-local-llm`) have short observation windows (`<= 4` years). Pairing every archetype with `>= 1` non-survivor (`23/54` = `42.6%`) counters naive winner-picking, but cannot eliminate unresolved right-censoring on `2023–2026` entrants.

---

## 7. Bidirectional `2027–2035` Falsification Matrix

Every archetype carries pre-registered **bull-confirmation** and **bear-falsification** thresholds directly in `data/software/post-ai-archetypes.yaml`:

| Archetype | Bull Confirmation Trigger | Bear Falsification Trigger |
| :--- | :--- | :--- |
| `outcome_priced_vertical_agent` | By `2028-Q4`, `>= 3` public/S-1 vendors sustain `>= 65%` GAAP GM and `>= 110%` NDR with `>= 50%` outcome-billed revenue | By `2028-Q4`, median GAAP GM `< 50%` under inference/QA labor or `> 60%` revert to incumbent-bundled agents within `24 mo` |
| `local_first_sovereign_owned` | By `2030-Q4`, `>= 25%` SMB/prosumer spend hits local-first/BYO-key/perpetual & `<= 128 GB` OSI model within `<= 5` ECI pts | By `2030-Q4`, frontier ECI gap stays `>= 15` pts, `>= 75%` vendors `> 80%` cloud revenue, cloud→offline reversals `< 5%` |
| `proprietary_data_system_of_record` | Through `2028-Q4`, core ERP/CRM/ITSM incumbents hold median NDR `>= 105%` and `<= 3%` logo loss to internal AI rebuilds | By `2028-Q4`, `>= 20%` Fortune 1000 migrate fully off a core ERP/CRM/HCM onto AI-built internal code |
| `regulated_liability_verification` | Through `2030-Q4`, regulated cohorts keep `>= 15 pp` GRR advantage and `<= 1/3` SMB AI-native churn hazard | By `2030-Q4`, automated compliance cuts certification cost/time `>= 70%`, `>= 3×` new entrants, `>= 25%` price compression |
| `physical_hardware_coupled` | Through `2033-Q4`, integrated silicon/actuation platforms hold `>= 40%` blended GM while pure-play AI software `< 55%` | By `2033-Q4`, white-label hardware + open OS pushes blended GM `< 25%` or shocks stall fleets below IFR baseline |
| `open_core_protocol_runtime` | By `2028-Q4`, neutral runtimes power `>= 40%` new enterprise agent integrations; `>= 2` vendors `>$1B` ARR OSI-intact | By `2028-Q4`, `>= 60%` VC open-core AI runtimes retreat from OSI or fail to clear `10%` paid enterprise conversion |
| `human_trust_curated_network` | Through `2030-Q4`, `>= 60%` direct/app traffic & `>= 15%` YoY human-data/transaction take growth | By `2030-Q4`, synthetic/bot share `>= 30%` of active posts driving `>= 25%` YoY verified-DAU & API-renewal drops |
| `embedded_transaction_rail` | Through `2028-Q4`, leaders hold net take rate within `<= 15 bps` and capture `>= 20%` agent-to-merchant volume | By `2028-Q4`, A2A instant rails & AI checkout routers cut net acquiring take rates `>= 30%` |
| `thin_ai_wrapper_crud_control` | Falsified only if `>= 25%` standalone `<$50/mo` wrappers achieve `>= 75%` 24-mo GRR & `>= 100%` NRR through `2028-Q4` | Control confirmed if `< 35%` GRR below `$50/mo`, `> 20%` hard-dead/sunset attrition, ongoing lab envelopment |

---

## 8. Downstream Handoffs & Live Upstream Quirks

- **Live Upstream Quirks Logged (`2026-12-30/31`)**:
  - `support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki` returned Cloudflare `HTTP 403` (`"Just a moment..."`) against honest non-browser `User-Agent`; replaced cleanly without WAF bypass by Reddit's canonical legal primary `https://redditinc.com/policies/data-api-terms` (`HTTP 200`, `549,470B`, zero collision).
  - `palantir.com/platforms/foundry/` returned a client-side JS shell (`12` visible chars under R9 D1); replaced cleanly by server-rendered documentation `https://www.palantir.com/docs/foundry/platform-overview` (`HTTP 200`, `124,089B`, `21,589` visible chars, zero collision).
  - `modelcontextprotocol.io` specification (`src-p1106-mcp-spec-2025`) carries `CC-BY-4.0` per R8 D3 license verification.
  - `github.blog/.../github-copilot-the-agent-awakens/` redirected cleanly to `https://blog.github.com/news-insights/product-news/github-copilot-the-agent-awakens/` (used directly as canonical URL).
  - Banned traps mechanically rejected by `post-ai-archetypes.ts` and Validator Pass `4ci`: Akamai-`403` `servicenow.com/platform/now-platform.html`, `823B` geo-redirect stub `airbnb.com/aircover`, bare-root `investors.adyen.com/`, SI-rebranded FDA AI/ML device list (`super-intelligence-enabled-medical-devices`), unrelated Federal Register disaster notice `2024-21208.json`, `6` dead `404`/`ENOTFOUND` URLs, `4` wrong-paper DOIs (`10.2307/20032125`, `10.1111/j.1467-6451.2010.00413.x`, `10.2202/1446-9022.1079`, `10.1287/isre.1040.0029`), and `35` already-canonical URLs.
- **Completed Downstream Links & Post-Convergence (`W1–W3`)**:
  - `P11.07`: [Build-Now-for-2030 Timing Framework](./build-now-for-2030-timing-framework.md) mapping archetype horizons (`2026_2028`, `2028_2031`, `2030_2035`).
  - `P11.08`: [Post-AI Software Equilibrium & Strategy](./post-ai-software-equilibrium-and-strategy.md) (`bun run analyze:saas-apocalypse` exact `N = 969` SMAA sensitivity rankings; `pooledArchetypeScore: null` preserved).
  - `P11.09`: [Pre-Registered Ring 2D Forecasts](./preregistered-software-saas-forecasts.md) (`31` `v5-ring2d` forecasts anchoring Section 7's bidirectional triggers).
  - Master Indexes: [Rings 2C–2D Master Index](./README.md) · [Public SaaS Panel (`46/46`) & Post-AI Archetypes (`9/9`) Catalog](./saas-panel-and-archetypes-catalog.md).
  - `P13.12`: Reproducible Python econometrics cross-checking ordinal stability and analog Kaplan-Meier survival overlays.
  - `Lens 13`: Interactive observatory sliders weighting code insulation, non-code moat, ownership resilience, and CAC defensibility.
  - `data/synthesis/mechanisms.yaml` promoted both Ring `2C→2D` mechanisms from step-time `partially_observed` to **`empirically_observed`** in Phase `11` Wave `3` (`36` sources each), and enriched `blk/liability-insurability-trust` (`46 → 54`, incl. `src-p1106-fda-samd-pccp`).

---

## 9. Complete `67/67` `src-p1106-*` Provenance, SEC Filing & Scholarly Citation Appendix

### 9.1 SEC EDGAR FY2025 `10-K` Filings (`3`, `Public-Domain`) & Federal Register API Records (`2`, `Public-Domain`)
- `src-p1106-sec-reddit-10k-fy2025` — Reddit, Inc. FY2025 Form 10-K (`2026-02-06`, `2,003,270B`, `data licensing` & AI risk markers, SHA `c641cfd2008a…`)
- `src-p1106-sec-airbnb-10k-fy2025` — Airbnb, Inc. FY2025 Form 10-K (`2026-02-13`, `2,131,405B`, `service fee` & AI risk markers, SHA `3a2d6eef55de…`)
- `src-p1106-sec-shopify-10k-fy2025` — Shopify Inc. FY2025 Form 10-K (`2026-02-11`, `2,520,946B`, `merchant solutions` & AI risk markers, SHA `e08faa760b74…`)
- `src-p1106-fr-tprm-2023` — OCC/Fed/FDIC Interagency TPRM Guidance (`FR 2023-12340`, `2023-06-09`, SHA `3c357d510133…`)
- `src-p1106-fr-baas-rfi-2024` — OCC/Fed/FDIC Bank-Fintech Arrangements RFI (`FR 2024-16838`, `2024-07-31`, SHA `ca5d79fe5ef0…`)

### 9.2 Primary Institutional, Regulatory, Architecture, Pricing & Strategy Docs (`29`)
`src-p1106-sierra-about` (`b7fcb7efae8a…`), `src-p1106-sierra-customers` (`d848ccac7dc9…`), `src-p1106-harvey-company` (`f5690d0951b0…`), `src-p1106-harvey-security` (`1973d54df70b…`), `src-p1106-home-assistant-install` (`73e40007404e…`), `src-p1106-zed-about` (`8bbb845e4658…`), `src-p1106-syncthing-security` (`38d9056653e4…`), `src-p1106-snowflake-architecture` (`6975342aae7b…`), `src-p1106-palantir-foundry` (`dd3a03a3dfab…`), `src-p1106-ec-ai-act-policy` (`600c9f29fc95…`), `src-p1106-fda-samd-pccp` (`fa230abe877c…`), `src-p1106-pci-ssc-about` (`e0341642bdc0…`), `src-p1106-apple-silicon-dev` (`0af69f2eb790…`), `src-p1106-blackmagic-resolve-studio` (`7b37ab4551e5…`), `src-p1106-cncf-about` (`0ff11f1e61ce…`), `src-p1106-linux-foundation-about` (`b417cb7d6901…`), `src-p1106-mcp-spec-2025` (`ff3b9ce64962…`), `src-p1106-reddit-data-api-wiki` (`https://redditinc.com/policies/data-api-terms`, `689be2392b15…`), `src-p1106-wikimedia-ai-humans-first` (`0fdf93b40676…`), `src-p1106-steamworks-pricing` (`859fb81b9f9b…`), `src-p1106-stripe-connect-docs` (`1bd4bf3d1625…`), `src-p1106-stripe-billing-usage` (`902aeaedc300…`), `src-p1106-fed-fednow-about` (`cf3784459ef1…`), `src-p1106-shopify-payments-docs` (`32a631d396f6…`), `src-p1106-openai-gpts-intro` (`a8248906cfbe…`), `src-p1106-openai-canvas-intro` (`22e2c5f6765f…`), `src-p1106-github-copilot-agent` (`0bc8a340e92b…`), `src-p1106-sequoia-act-two` (`86c4ed0e6e75…`), `src-p1106-a16z-platform-moats` (`8410efcff42a…`).

### 9.3 Direct OpenAlex `CC0-1.0` Scholarly Works (`33`, **`292,204` Live Citations**, Mean **`8,854.7`**)

| Source ID | Year / Date | Citations | Authors | Short Title |
| :--- | :---: | :---: | :--- | :--- |
| `src-p1106-oa-barney-1991` | `1991-03-01` | `95,878` | Jay Bryan Barney | Firm Resources and Sustained Competitive Advantage |
| `src-p1106-oa-akerlof-1970` | `1970-08-01` | `34,710` | George A. Akerlof | The Market for "Lemons" |
| `src-p1106-oa-spence-1973` | `1973-08-01` | `32,192` | Michael Spence | Job Market Signaling |
| `src-p1106-oa-teece-2007` | `2007-08-07` | `28,107` | David J. Teece | Explicating dynamic capabilities |
| `src-p1106-oa-eisenhardt-1989` | `1989-01-01` | `22,054` | Kathleen M. Eisenhardt | Agency Theory: An Assessment and Review |
| `src-p1106-oa-teece-2010` | `2009-11-19` | `13,761` | David J. Teece | Business Models, Business Strategy and Innovation |
| `src-p1106-oa-dierickx-cool-1989` | `1989-12-01` | `10,798` | Ingemar Dierickx, Karel O. Cool | Asset Stock Accumulation |
| `src-p1106-oa-holmstrom-1979` | `1979-01-01` | `10,321` | Bengt Robert Holmström | Moral Hazard and Observability |
| `src-p1106-oa-stigler-1961` | `1961-06-01` | `8,133` | George Joseph Stigler | The Economics of Information |
| `src-p1106-oa-chesbrough-2010` | `2009-08-27` | `6,043` | Henry W. Chesbrough | Business Model Innovation |
| `src-p1106-oa-baldwin-clark-2000` | `2000-01-01` | `4,642` | Carliss Y. Baldwin, Kim B. Clark | Design Rules: The Power of Modularity |
| `src-p1106-oa-shapiro-1983` | `1983-11-01` | `3,080` | Carl D. Shapiro | Premiums for High Quality Products as Returns to Reputations |
| `src-p1106-oa-brynjolfsson-smith-2000` | `2000-04-01` | `3,026` | Erik Brynjolfsson, Michael D. Smith | Frictionless Commerce? |
| `src-p1106-oa-bakos-1997` | `1997-12-01` | `2,804` | J. Yannis Bakos | Reducing Buyer Search Costs |
| `src-p1106-oa-resnick-2000` | `2000-12-01` | `2,677` | Paul Resnick et al. | Reputation systems |
| `src-p1106-oa-economides-1996` | `1996-10-01` | `1,958` | Nicholas Economides | The economics of networks |
| `src-p1106-oa-rysman-2009` | `2009-08-01` | `1,752` | Marc Rysman | The Economics of Two-Sided Markets |
| `src-p1106-oa-fuster-2019` | `2019-04-04` | `1,583` | Andreas Fuster et al. | The Role of Technology in Mortgage Lending |
| `src-p1106-oa-jacobides-2006` | `2006-10-01` | `1,150` | Michael G. Jacobides et al. | Benefiting from innovation: industry architectures |
| `src-p1106-oa-dranove-jin-2010` | `2010-12-01` | `963` | David Dranove, Ginger Zhe Jin | Quality Disclosure and Certification |
| `src-p1106-oa-rochet-tirole-2002` | `2002-01-01` | `781` | Jean-Charles Rochet, Jean Tirole | Payment Card Associations |
| `src-p1106-oa-einav-2016` | `2016-10-31` | `752` | Liran Einav, Chiara Farronato, Jonathan Levin | Peer-to-Peer Markets |
| `src-p1106-oa-luca-2011` | `2011-01-01` | `714` | Michael Luca | Reviews, Reputation, and Revenue: Yelp.com |
| `src-p1106-oa-tadelis-2016` | `2016-08-30` | `706` | Steven Tadelis | Reputation and Feedback Systems |
| `src-p1106-oa-philippon-2015` | `2015-03-27` | `640` | Thomas Philippon | Financial Intermediation Efficiency |
| `src-p1106-oa-cabral-hortacsu-2010` | `2010-03-01` | `630` | Luís Cabral, Ali Hortaçsu | Dynamics of Seller Reputation: eBay |
| `src-p1106-oa-lambrecht-skiera-2006` | `2006-05-01` | `481` | Anja Lambrecht, Bernd Skiera | Tariff-Choice Biases |
| `src-p1106-oa-varian-2010` | `2010-05-01` | `441` | Hal R. Varian | Computer Mediated Transactions |
| `src-p1106-oa-berg-fuster-puri-2022` | `2022-08-12` | `371` | Tobias Berg, Andreas Fuster, Manju Puri | FinTech Lending |
| `src-p1106-oa-aghion-bergeaud-vanreenen-2023` | `2023-10-30` | `348` | Philippe Aghion, Antonin Bergeaud, John Van Reenen | The Impact of Regulation on Innovation |
| `src-p1106-oa-goldfarb-2023` | `2022-10-14` | `324` | Avi Goldfarb, Bledi Taska, Florenta Teodoridis | Could ML be a GPT? |
| `src-p1106-oa-bajari-2019` | `2019-05-01` | `265` | Patrick Bajari et al. | Impact of Big Data on Firm Performance |
| `src-p1106-oa-tucker-2019` | `2019-02-13` | `119` | Catherine E. Tucker | Digital Data, Platforms & Essential Facility |
