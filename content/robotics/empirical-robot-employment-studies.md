# Empirical Causal Econometrics of Robot Deployment vs. Employment & Wages (`P5.06`)

> **Strictly Academic Economic Research Notice**: All corporate disclosures (Amazon SEC Form 10-K FY2020–FY2025, AboutAmazon Shreveport SHV1), OpenAlex CC0 scholarly metadata records, and statistical labor panels (`FRED`/`BLS`/`Eurostat`/`OECD`/`ILOSTAT`/`IFR`) analyzed here serve strictly academic labor-economics and industrial-automation research. Nothing in this dossier constitutes investment advice.

- **Canonical SQLite View**: `v_robotics_causal_econometrics` (`24` Ring 2B `physical_robotics` rows in `real_world_rcts`, `47 → 71` total; Phase 4's `6`-pillar `v_ecological_ground_truth` monograph remains isolated at `47` rows / `0 / 7,856` `unfilled_gap`)
- **CLI Analyzer**: `bun run analyze:robot-labor [--json]`
- **Primary Adapter & Provider**: `robotics-econometrics` (Adapter `#48`, `robotics-econometrics-sources`; `25` fresh `HTTP 200` SHA-256-verified `metadata_only` sources + `10` reused canonical Amazon sources; `0` null SHAs, `dup_urls = 4` unchanged)
- **Validator Gate**: Pass `4al` (`5` invariants: causal metadata completeness, `>= 2` studies across all `5` core regimes, `secondary_source_ids` dedupe/non-self FK, quasi-experimental/observational pairing, non-discovery `not_applicable` lock)
- **Paper VIII Synthesis Entry**: `find-causal-robot-employment-regime-divergence-firm-market-wedge-and-amazon-compression-2026` (Finding `#73`)

---

## 1. Executive Verdict — Regime-Conditioned Displacement vs. Absorption

Across **`24` SHA-256-verified empirical studies** (`21` quasi-experimental econometric designs + `3` observational enterprise warehouse audits), **the net employment effect of industrial robotics has no universal sign**. Institutional bargaining arrangements, demographic labor tightness, export-scale pass-through, and the unit of observation (`firm_or_plant` vs. `local_labor_market` / `worker_panel`) flip both the magnitude and sign of estimated labor-market responses:

- **U.S. Wage-Arbitrage Regime (`4` studies, `3` negative / `1` null-offset)**: Weak local retraining buffers and union decline produce unambiguous local commuting-zone displacement (`Acemoglu & Restrepo JPE 2020`: `-0.2 pp` emp/pop and `-0.42%` wages per `+1 robot / 1,000 workers`), task-displacement wage polarization (`Econometrica 2022`: `50%–70%` of 1980–2016 U.S. wage-structure shifts), and cross-border reshoring drag on Mexican maquiladoras (`Faber JIE 2020`).
- **Germany & Europe Absorption + Firm-vs-Market Reallocation (`8` studies, `3` positive / `3` mixed / `1` null-offset / `1` negative)**: German works councils and retraining fully offset manufacturing losses for incumbents via service reallocation (`Dauth et al. JEEA 2021`), shifting adjustment onto entering youth cohorts; meanwhile microdata exposes a **sharp `firm-vs-market` wedge** — `7/8` firm/plant studies globally show positive (`5`) or mixed (`2`) own-firm expansion, whereas `4/6` local-market/worker-panel studies document negative displacement.
- **Japan & South Korea Aging Shortage-Pull (`5` studies, `3` positive / `1` null-offset / `1` negative)**: Shrinking working-age cohorts and export competitiveness pull robots into unfilled positions (`Adachi, Kawaguchi & Saito JoLE 2024`: `+2.2%` employment per `+1 robot / 1,000 workers`; `Park, Shin & ADB 2025`), coexisting with `P5.04` 2025 densities of `452` (`JP`, `2.52%` U-3, `88.07%` `25–54` EPOP) and `1,066` (`KR`, `2.79%` U-3, `78.79%` `25–54` EPOP) — tempered by `Hyejin Kim (Empirical Economics 2024)` documenting dampened Korean job vacancies.
- **China Dual-Channel Adjustment (`2` studies, `1` positive firm-level / `1` negative household-level)**: Rapid industrial-upgrading scale (`Cheng et al. JEP 2019`: `87,000` annual installs in 2016, `+38%/yr` stock growth `2005–2016`) coexists with severe prefecture-level household adjustment costs (`Giuntella, Lu & Wang EJ 2024`: per `1-SD` exposure, `-1%` LFP, `-7%` employment, `-8%` hourly earnings, and `+8%` hours worked among survivors).
- **Amazon Fulfillment Ground Truth (`3` observational audits, `0` causal scalar effects)**: Between `2022` and `2025`, Amazon's AMR density rose **`+88.0%`** (`3,374.4 → 6,345.2` AMRs / `10k` employees) while consolidated headcount dipped **`-2.0%`** vs. the 2021 peak (`1,608k → 1,576k`) and U.S. `NAICS 493` warehousing employment (`P5.04`) surged **`+123.7%`** (`833.7k → 1,865.3k`, `2015–2025`) — yet consolidated revenue/employee (`$292.18k → $454.90k`, `+55.7%`) is heavily confounded by AWS cloud growth, 3P marketplace fees, and CPI inflation.

---

## 2. Methodological Guardrails & Anti-Pooling Policy

1. **Zero Pooled Grand Mean (`pooledGrandMean: null`)**: Treatment units across this literature are mathematically incommensurable — `+1 robot / 1,000 workers` in percentage points (`-0.2 pp`, `JPE 2020`) vs. percentage employment change (`+2.2%`, `JoLE 2024`), `+1-SD` robot exposure (`-7%`, `EJ 2024`), propensity-matched 4-year firm job creation (`+10%`, `EJ 2021`), and dimensionless elasticities (`+0.28`, `HAL 2020`). Computing a pooled average is prohibited in both SQLite (`v_robotics_causal_econometrics`) and `analyze:robot-labor`.
2. **Verbatim Abstract & Published-Text Grounding**: `measured_effect_pct` is populated on only **`4/24`** studies where an exact `%` or `pp` controlled employment estimate is verbatim verified (`Acemoglu–Restrepo 2020`: `-0.2 pp`; `Koch et al. 2021`: `+10%`; `Adachi–Kawaguchi–Saito 2024`: `+2.2%` per published *JoLE* Vol. 42 No. 2 headline, corroborated via RePEc/RIETI; `Giuntella–Lu–Wang 2024`: `-7%`). Paywalled OpenAlex records lacking abstracts (`Faber`, `Dekle`, `Park–Shin–Kikkawa`, `Kim`) and elasticity/non-employment-unit studies leave `measured_effect_pct: null` and `ci_low`/`ci_high: null` (zero synthesized confidence intervals).
3. **Observational Audit Exclusivity (Passes `4ac` & `4al`)**: All `3` enterprise warehouse rows use `study_design: 'observational_enterprise_audit'` and `control_baseline: 'observational_no_control'` with `measured_effect_pct = ci_low = ci_high = null`.
4. **Phase 4 Boundary Isolation**: `phase4-cards.ts` excludes `RING2B_RCT_PILLAR = 'physical_robotics'` from both `computePhase4SourceIds()` and `indexAllTableRefs()`; `phase4-inventory.ts` and `ecological-validity.ts` scope to non-robotics (`47` RCTs / `6` pillars), preserving `0 / 7,856` `unfilled_gap` and `0`-diff `phase4-cards` replay.
5. **Metadata-Only CC0 Provenance**: All `23` academic papers fetch official OpenAlex CC0 work JSONs (zero paywall/WAF bypass, zero copyrighted publisher prose copying). All `25/25` fresh `src-p506-*` sources carry verified `64`-hex SHA-256 hashes.

---

## 3. Master Evidence Table — `24` Ring 2B Studies (`v_robotics_causal_econometrics`)

| Regime | Study ID | Pub Date | Period | Unit | Direction | Verbatim Scalar (`%`/`pp`) | `n` | Tier | OA Cites |
| :--- | :--- | :---: | :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| `us_wage_arbitrage` | `study-acemoglu-restrepo-2020-us-robots-jpe` | `2019-08-02` | `1990-2007` | `local_labor_market` | `negative_displacement` | `-0.2` pp (`-0.42%` wages) | — | `E1` | `6,177` |
| `us_wage_arbitrage` | `study-acemoglu-restrepo-2022-us-wage-inequality-ecta` | `2022-01-01` | `1980-2016` | `industry_or_country` | `negative_displacement` | `null` (`50%–70%` wage-struct.) | — | `E1` | `1,471` |
| `us_wage_arbitrage` | `study-acemoglu-restrepo-2022-demographics-automation-restud` | `2021-06-10` | `1993-2014` | `industry_or_country` | `null_or_offset_reallocation` | `null` | — | `E1` | `792` |
| `us_wage_arbitrage` | `study-faber-2020-mexico-reshoring-jie` | `2020-09-02` | `1990-2015` | `local_labor_market` | `negative_displacement` | `null` (OA no abstract) | — | `E1` | `280` |
| `eu_union_retraining_and_firm` | `study-dauth-2021-germany-robots-jeea` | `2021-05-12` | `1994-2014` | `worker_panel` | `null_or_offset_reallocation` | `null` | — | `E1` | `869` |
| `eu_union_retraining_and_firm` | `study-deng-plumpe-stegmaier-2023-german-plants-jnst` | `2023-11-24` | `2014-2018` | `firm_or_plant` | `positive_complementary_or_scale` | `null` | — | `E1` | `38` |
| `eu_union_retraining_and_firm` | `study-acemoglu-lelarge-restrepo-2020-france-firms-aea` | `2020-05-01` | `2010-2015` | `firm_or_plant` | `mixed_firm_gain_market_loss` | `null` (`598` adopters) | `55,390` | `E1` | `659` |
| `eu_union_retraining_and_firm` | `study-koch-manuylov-smolka-2021-spain-firms-ej` | `2021-01-30` | `1990-2016` | `firm_or_plant` | `positive_complementary_or_scale` | `+10`% (`+20–25%` output) | — | `E1` | `710` |
| `eu_union_retraining_and_firm` | `study-bonfiglioli-2024-france-robot-imports-ej` | `2024-06-25` | `1994-2013` | `firm_or_plant` | `negative_displacement` | `null` | — | `E1` | `300` |
| `eu_union_retraining_and_firm` | `study-aghion-antonin-bunel-2020-france-automation-hal` | `2020-01-01` | `1994-2015` | `firm_or_plant` | `positive_complementary_or_scale` | `null` (elast. `+0.28`) | — | `E1` | `210` |
| `eu_union_retraining_and_firm` | `study-bessen-2020-netherlands-firms-aea` | `2020-05-01` | `2000-2016` | `firm_or_plant` | `mixed_firm_gain_market_loss` | `null` | — | `E1` | `130` |
| `eu_union_retraining_and_firm` | `study-acemoglu-koster-ozgen-2023-netherlands-workers-nber` | `2023-03-01` | `2009-2020` | `worker_panel` | `mixed_firm_gain_market_loss` | `null` | — | `E1` | `94` |
| `cross_country_multi_regime` | `study-graetz-michaels-2018-17-countries-restat` | `2018-07-16` | `1993-2007` | `industry_or_country` | `null_or_offset_reallocation` | `null` (`+0.36 pp` LP/yr) | — | `E1` | `2,799` |
| `cross_country_multi_regime` | `study-klenert-2023-eu28-robots-eid` | `2022-01-26` | `1995-2015` | `industry_or_country` | `positive_complementary_or_scale` | `null` | — | `E1` | `190` |
| `jp_kr_aging_shortage_pull` | `study-adachi-kawaguchi-saito-2024-japan-jole` | `2022-10-28` | `1978-2017` | `industry_or_country` | `positive_complementary_or_scale` | `+2.2`% (`JoLE` 2024) | — | `E1` | `131` |
| `jp_kr_aging_shortage_pull` | `study-dekle-2020-japan-ge-jjie` | `2020-10-05` | `1979-2011` | `industry_or_country` | `positive_complementary_or_scale` | `null` (OA no abstract) | — | `E1` | `116` |
| `jp_kr_aging_shortage_pull` | `study-park-shin-kikkawa-2021-korea-aging-jjie` | `2020-10-24` | `2000-2018` | `industry_or_country` | `null_or_offset_reallocation` | `null` (OA no abstract) | — | `E1` | `51` |
| `jp_kr_aging_shortage_pull` | `study-kim-2024-korea-vacancies-empec` | `2024-04-16` | `2010-2019` | `local_labor_market` | `negative_displacement` | `null` (OA no abstract) | — | `E1` | `13` |
| `jp_kr_aging_shortage_pull` | `study-park-shin-adb-2025-korea-ai-robots` | `2025-02-01` | `2010-2023` | `firm_or_plant` | `positive_complementary_or_scale` | `null` (sec: Jung–Lim 2020) | — | `E1` | `8` |
| `cn_wage_demographic_transition` | `study-cheng-jia-li-li-2019-china-cees-jep` | `2019-05-01` | `2005-2016` | `firm_or_plant` | `positive_complementary_or_scale` | `null` (`+38%/yr` stock) | — | `E1` | `505` |
| `cn_wage_demographic_transition` | `study-giuntella-lu-wang-2024-china-cfps-ej` | `2024-09-28` | `2010-2016` | `worker_panel` | `negative_displacement` | `-7`% (`-1%` LFP, `-8%` wage) | — | `E1` | `72` |
| `enterprise_warehouse_fulfillment` | `study-amazon-fy2020-2025-amr-headcount-audit` | `2026-02-06` | `2020-2025` | `enterprise_facility` | `null_or_offset_reallocation` | `null` (obs. audit) | — | `E1` | — |
| `enterprise_warehouse_fulfillment` | `study-amazon-shreveport-2024-nextgen-fc` | `2024-10-09` | `2024-2026` | `enterprise_facility` | `positive_complementary_or_scale` | `null` (`E2` vendor target) | — | `E2` | — |
| `enterprise_warehouse_fulfillment` | `study-berkeley-warehouse-work-2019-2022` | `2019-10-22` | `2018-2022` | `enterprise_facility` | `null_or_offset_reallocation` | `null` (sec: Berkers 2022) | — | `E4` | — |

---

## 4. Cross-Regime Synthesis & Live `P5.04` Density Coupling

Coupling `v_robotics_causal_econometrics` directly to `v_comparative_labor_and_robot_density` (`P5.04`, `2015–2025`) explains why identical IFR robots yield diverging labor outcomes across jurisdictions:

| Economy | IFR Density `2015` | IFR Density `2025` | `Δ` (`2015→2025`) | `2025` U-3 (`%`) | `2025` `25–54` EPOP (`%`) | Dominant Causal Mechanism |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **US** | `176` | `323` | `+83.5%` | `4.26%` | `80.60%` | Wage-arbitrage displacement in exposed CZs (`-0.2 pp` / `-0.42%` wages); routine task inequality |
| **DE** | `null` | `469` | — | `3.73%` | `84.92%` | Works-council retention & service reallocation for incumbents; slower youth vocational intake |
| **JP** | `null` | `452` | — | `2.52%` | `88.07%` | Aging labor-shortage pull + robot-export scale (`+2.2%` emp per `+1/1,000` workers) |
| **KR** | `631` (P5.04 `2016`/base) | `1,066` | — | `2.79%` | `78.79%` | World-highest density cushions aging yet dampens hiring-flow vacancies (`Kim 2024`) |
| **CN** | `49` | `193` | `+293.9%` | `null` (post-`2022`) | `null` (no `25–54`) | Rapid industrial upgrading (`CEES`) alongside sharp CFPS worker adjustment (`-7%` emp, `+8%` survivor hrs) |

> Note: `v_comparative_labor_and_robot_density` returns `null` for `2015` `DE`/`JP`/`KR` due to non-2015 IFR baseline release years in `P5.04` (never interpolated or fabricated). China's `2025` density (`193`) reflects the post-2024 NBS 5th Economic Census denominator break (`470 → 166 → 193`).

**Key Regime Takeaway (`H1: supported`)**: Demographics directly induce automation (`Acemoglu & Restrepo REStud 2022`), explaining why `JP`, `KR`, and `DE` maintain `2.52%–3.73%` U-3 unemployment despite `452–1,066` robots per `10k` manufacturing workers. Where working-age cohorts remain elastic and firm-level labor protections are weaker (U.S. rust-belt commuting zones; non-state Chinese migrant cohorts), the *displacement effect* dominates over short horizons (`5–10 yr`).

---

## 5. The Firm-vs-Market Reallocation Wedge (*Business Stealing Fallacy*)

A recurring analytical error in corporate AI/robotics debates is extrapolating *adopting-firm* job growth to the economy as a whole. Across our `24`-study corpus (`analyze:robot-labor` live output):

- **`firm_or_plant` (`8` studies)**: `5` `positive_complementary_or_scale`, `2` `mixed_firm_gain_market_loss`, `1` `negative_displacement` — **`7/8` (`87.5%`) show positive or mixed own-firm expansion** (e.g., `Koch et al. EJ 2021` Spain: `+20%–25%` output, `-5` to `-7 pp` labor cost share, `+10%` net own-firm job creation; `Park & Shin ADB 2025` Korea: firm-level employment rises, though joint AI+robot adoption shows zero productivity synergy).
- **`local_labor_market` / `worker_panel` (`6` studies)**: `4` `negative_displacement`, `1` `mixed_firm_gain_market_loss`, `1` `null_or_offset_reallocation` — **`4/6` (`66.7%`) document negative displacement** (`Acemoglu & Restrepo JPE 2020`, `Faber JIE 2020`, `Kim 2024`, `Giuntella et al. EJ 2024`).
- **`industry_or_country` (`7` studies)**: `3` positive, `3` null/offset, `1` negative — highly sensitive to export demand (`Adachi 2024`, `Klenert 2023`) vs. task-displacement accounting (`Acemoglu–Restrepo Ecta 2022`).

**Direct Reconciliation (`H2: supported`)**:
- `Acemoglu, Lelarge & Restrepo (AEA P&P 2020, France, n = 55,390 firms)`: The **`598` robot-adopting firms** accounted for `20%` of French manufacturing employment and *expanded* headcount — yet did so at the expense of non-adopting rivals, producing an overall **negative market-level employment association** and a sharp labor-share drop.
- `Acemoglu, Koster & Özgen (NBER WP 31009, 2023, Netherlands)`: Adopting firms grew value added and hours worked, while negative effects from competitors' robot adoption loaded specifically onto **directly affected routine blue-collar workers**.
- `Bonfiglioli et al. (EJ 2024, France)`: Distinguishes positive *demand-shock correlations* from *exogenous robot-import shocks*, showing causal automation exposure reduces employment once demand endogeneity is stripped out.
- `Bessen et al. (AEA P&P 2020, Netherlands)`: Even inside faster-growing automating firms, employment growth *slows markedly* right around lumpy automation spikes.

---

## 6. Amazon Fulfillment & Warehouse Automation Ground Truth

Live join across `robotics_deployments` (`linked_org_id = 'amazon'`, `P5.01`), `corporate_financials` (`org_id = 'amazon'`, `period_kind = 'annual'`), `v_comparative_labor_and_robot_density` (`P5.04`), and `v_occupation_exposure_panel` (`P5.05`):

| Year | Global AMRs | Global Headcount | AMRs / `10k` Emp | Consol. Revenue (`$B`) | Consol. CapEx (`$B`) | Rev / Emp (`$k`, Confounded*) | Primary Source |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `2020` | `null` | `1,298,000` | `null` | `null` | `null` | `null` | `src-rob-amzn-10k-fy2020` |
| `2021` | `null` | `1,608,000` | `null` | `$469.822` | `$61.053` | `$292.18` | `src-rob-amzn-10k-fy2021` |
| `2022` | `520,000` | `1,541,000` | `3,374.4` | `$513.983` | `$63.645` | `$333.54` | `src-rob-amzn-520k-2022` |
| `2023` | `750,000` | `1,525,000` | `4,918.0` | `$574.785` | `$52.729` | `$376.91` | `src-rob-amzn-750k-2023` |
| `2024` | `null` | `1,556,000` | `null` | `$637.959` | `$82.999` | `$410.00` | `src-rob-amzn-10k-fy2024` |
| `2025` | `1,000,000` | `1,576,000` | `6,345.2` | `$716.924` | `$131.819` | `$454.90` | `src-rob-amzn-1m-2025` |

*\*Severe Confounder Caveat: Consolidated SEC Form 10-K revenue/employee pools retail fulfillment, high-margin AWS cloud, advertising, and 3P marketplace fees plus 2021–2025 CPI inflation; global headcount pools warehouse, corporate, and AWS staff. It MUST NOT be misquoted as physical packages-per-hour labor productivity.*

- **AMR Scaling vs. Headcount Plateau (`H3: mixed_conditional`)**: From `2022` to `2025`, Amazon's AMR density jumped **`+88.0%`** (`3,374.4 → 6,345.2` per `10k`), while headcount stayed **`-2.0%`** below the `2021` peak (`1.608M → 1.576M`) and consolidated revenue/employee rose **`+55.7%`** (`2021–2025`). Meanwhile, economy-wide U.S. `NAICS 493` warehousing & transport employment (`P5.04`) expanded **`+123.7%`** (`833.7k → 1,865.3k`, `2015–2025`), and `P5.05`'s `warehousing_logistics` sector spans **`7` SOCs / `10,980.5k` workers** (`$43,965` weighted median wage, Moravec barrier **`3.53/5`**, physical exposure **`0.4932`**, cognitive exposure **`0.1542`**).
- **Shreveport Next-Gen FC (`SHV1`, `E2_DISCLOSED_QUALITATIVE`)**: Amazon's Oct 9, 2024 announcement reports `~2,500` employees at full ramp, `"10 times more robotics"` in subhead, `"reduced fulfillment processing times by up to 25%"`, a **`"25% improvement in our cost to serve at our next-generation facility"`**, `"30% more employees in reliability, maintenance, and engineering roles"`, and `"over 30% improvements in safety"`. These are un-audited flagship vendor targets, NOT fleet-wide realized causal ROI.
- **Independent Work-Design Ground Truth (`E4_EMPIRICAL_FORENSIC`)**: `Gutelius & Theodore (UC Berkeley Labor Center, 2019)` and `Berkers, Rispens & Le Blanc (IJHRM 2022, 8 logistic warehouses)` show warehouse robotization often creates *"left-over tasks"*, simplification, algorithmic pacing/intensification, and reduced autonomy when implemented top-down — **only `2/8` warehouses** used bottom-up worker participation.

---

## 7. Steelmanned Counter-Evidence (Symmetric Audit)

### Against the *Displacement-Doom* Thesis
1. **Product-Market Demand Elasticity & Exports**: `Aghion, Antonin, Bunel & Jaravel (HAL 2020, France)` find positive employment elasticity **`+0.28`** (profits `+0.78`, prices `-0.05`, sales `+0.37`) across plant, firm, *and* industry levels in internationally competing sectors — price pass-through expands output enough to offset task displacement.
2. **EU-28 & 17-Country Aggregate Panels**: `Graetz & Michaels (REStat 2018, 2,799 cites)` find **`+0.36 pp/yr`** labor productivity growth and no significant total employment reduction; `Klenert et al. (EID 2023)` find positive EU-28 aggregate employment links without low-skill share collapse.
3. **Aging Economies & Service Absorption**: `Dauth et al. (JEEA 2021)` (Germany), `Adachi et al. (JoLE 2024)` (`+2.2%`, Japan), and `P5.04` live tightness (`JP 2.52%`, `KR 2.79%`, `US NAICS 493 +123.7%`) refute claims that high robot density inevitably produces mass unemployment.
4. **Pre-Trends & Scope Limits**: `Acemoglu & Restrepo (JPE 2020)` relies on `1990–2007` articulated industrial arms concentrated in autos/metals; post-2010 AMR/collaborative logistics ecosystems behave differently from rigid factory cages.

### Against the *Reinstatement-Complacency* Thesis
1. **Hidden Hiring-Flow Dampening Even in Ultra-Tight Markets**: `Hyejin Kim (Empirical Economics 2024)` shows industrial robots dampen forward-looking *job vacancies* in South Korea even while headline U-3 sits at `2.79%`. Similarly, German incumbent protection (`Dauth 2021`) shifts adjustment onto *young entrants* leaving vocational tracks.
2. **Severe Adjustment Costs for Exposed Households**: In China's household panel (`Giuntella, Lu & Wang EJ 2024`), a `1-SD` exposure increase cuts employment **`-7%`**, hourly earnings **`-8%`**, and LFP **`-1%`**, while forcing survivors to work **`+8%` longer hours**. In the U.S., `Econometrica 2022` traces **`50%–70%`** of four-decade wage-structure shifts to task displacement.
3. **Zero AI+Robot Productivity Synergy to Date**: `Park & Shin (ADB WPS 2025)` find Korean firms adopting AI alone improve labor productivity (with falling labor share), whereas firms adopting *both* AI and industrial robots show **no evidence of productivity synergy** — cautioning against extrapolating additive frontier gains into `P5.07`/`P5.08`.
4. **Quality-of-Work & Task-Bifurcation Externalities**: `Berkers et al. (IJHRM 2022)` and `UC Berkeley (2019)` document that even when warehouse headcount stays stable, automation compresses autonomy and intensifies pace for routine line roles.

---

## 8. Calibration Priors for `P5.07`/`P5.08` & Bidirectional `2027–2030` Falsification Triggers

### Quantitative Priors Passed Forward
- **For `P5.07` (Robot-FTE TCO & 8-Sector S-Curves — completed in [`repetitive-workspace-replacement-curves.md`](./repetitive-workspace-replacement-curves.md))**: Do NOT apply a single global displacement elasticity. Parameterize separate institutional absorption multipliers (`US`: high wage-arbitrage substitution / slower retraining; `EU/DE`: incumbent retention + slower youth inflow; `JP/KR`: shortage-pull backfill; `CN`: dual upgrading + household adjustment), and separate *own-firm adoption ROI* from *net industry employment* (`business-stealing` haircut).
- **For `P5.08` (Dual-Front Cognitive + Physical Equilibrium — completed in [`dual-front-unemployment-synthesis.md`](./dual-front-unemployment-synthesis.md))**: Couple `P4.23`'s white-collar hiring-flow slowdown (recent-grad U-3 / entry-level postings) with `Dauth`/`Kim`'s *youth-entrant and vacancy-flow* channel rather than watching headline aggregate U-3 alone, which lags cohort displacement by `5–10` years.

### Bidirectional `2027–2030` Falsification Triggers
| Hypothesis | **Bull-Automation / Bear-Labor Trigger** | **Bear-Automation / Bull-Labor Trigger** |
| :--- | :--- | :--- |
| **`H1` (Regime Mediation)** | Uniform negative worker-panel employment elasticity (`<= -0.10 pp` per `+1/1,000`) emerges even inside aging `JP`/`KR`/`DE` despite `U-3 < 4%`. | Post-2025 U.S. commuting-zone IVs turn null/positive (`>= 0 pp`) as retraining/service absorption matches Germany's `Dauth` equilibrium. |
| **`H2` (Firm-vs-Market Wedge)** | Non-adopting rival contraction drives net sector headcount drops `>= 10%` in early humanoid/AMR adopters' domestic industries. | Industry-wide shift-share panels (controlling for imports) yield net positive employment `>=` adopting-firm job creation (`Aghion`-style scale). |
| **`H3` (Amazon & `NAICS 493`)** | U.S. `NAICS 493` employment drops `>= 10%` from peak while real parcel volumes expand and Amazon surpasses `1.5M` AMRs with flat/lower headcount. | Amazon global headcount surpasses `1.85M` while scaling `> 1.5M` AMRs by `2028`, and `NAICS 493` grows `>= +5%` above `2025` levels (`1,865.3k`). |
