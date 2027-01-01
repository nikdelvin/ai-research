# O*NET 31.1 × BLS OEWS May 2025: 8-Sector Physical vs. Cognitive Automation Exposure Panel

> **Academic Research & Non-Investment-Advice Notice**: Strictly reproducible academic labor-economics research anchored to public statistical datasets (`O*NET 31.1`, `BLS OEWS May 2025`) and peer-reviewed task-exposure indices (`Eloundou et al. 2024`, `Felten et al. 2021`). Nothing in this dossier constitutes financial, securities, or investment advice.
> **Ring / Paper**: Ring 2B (`Paper VI`) · Step `P5.05` (`[DATA]`)
> **Generated / Verified**: `2026-12-27` (Wave 3 synced `2026-12-28`) from live `dist/ai-research.sqlite` (`v_occupation_exposure_panel`, `64` rows, `0` missing O*NET sub-scores, `0` wage-parity errors, `63/64` Felten `AIOE` matched, `0` duplicate URLs beyond legacy baseline `4`).
> **Sources**: `O*NET 31.1` (Dec 2026, `CC-BY-4.0`, `src-onet-31-1-db`), `BLS OEWS May 2025` (`USDL-26-0725`, released `2026-05-15`, `Public-Domain`, `src-oews-may-2025-nat`), `Eloundou et al. (Science 2024, MIT, src-eloundou-gpts-2024)`, `Felten, Raj & Seamans (SMJ 2021, Report-Attribution, src-felten-aioe-2021)`.

---

## 1. Executive Summary & Non-Pooling Rules

This dossier documents the empirical U.S. occupational baseline feeding `P5.06` (causal robotics econometrics), `P5.07` (robot-FTE TCO breakeven and `2030–2040` replacement S-curves), and Observatory Lens 8. Zero-auth Adapter **#47 (`onet-oews`)** joins `O*NET 31.1` task/ability/context ratings to `BLS OEWS May 2025` employment and wage distributions (`median annual/hourly`, `p10`, `p90`) and peer-reviewed cognitive-exposure indices across **`64` detailed U.S. SOC-2018 occupations** representing **`62,664.14k` (`62.66M`) workers — `40.30%` of total U.S. OEWS employment (`155,495,730`, overall median `$50,980/yr` / `$24.51/hr`)**.

Three strict epistemic rules govern this panel:

1. **Zero cross-sector pooled grand mean**: Averages are computed **strictly within each `sector_group`** weighted by `employment_thousands`. Combining manual physical trades and desk white-collar occupations into a single headline mean would destroy both Moravec barrier validity and wage-arbitrage interpretability.
2. **Modeled S-curves now populated (`P5.07`, originally null in `P5.05`)**: At `P5.05` ingestion time, all `64` rows carried `null` for `robot_fte_breakeven_capex_usd` and `2030–2040` replacement rates so zero placeholder `0%` forecasts existed before `P5.06`/`P5.07`. Those **`64 / 64`** `E5_STRUCTURAL_ESTIMATE` columns are now populated by `robotics-tco` (`P5.07`) — see [Robot-FTE TCO & 8-Sector S-Curves](./repetitive-workspace-replacement-curves.md) — and preserved verbatim by `onet-oews.ts` across `upsert` replays.
3. **Physical-vs.-cognitive orthogonality & keyboard-typing artifact guard**: Cognitive exposure uses peer-reviewed **`Eloundou et al. (Science 2024)` `human_rating_beta`** ($E_1 + 0.5 E_2$, averaged across mapped O*NET children) alongside `eloundou_gpt4_beta_0_1` (`dv_rating_beta`) and `felten_aioe_score`. Physical repetitive exposure gates `4.C.2.d.1.i` / `4.C.3.b.7` / `4.C.3.d.3` (*Routine Motion*, weight `0.65`) and `4.C.2.d.1.g` (*Hand Control*, weight `0.35`) by **physical manual handling intensity** (`4.A.3.a.1` *Performing General Physical Activities* + `4.A.3.a.2` *Handling and Moving Objects*, `IM`, explicitly excluding `4.A.3.a.3` computer/machine control):
   $$\text{phys} = n(\text{handling}_{\text{IM}}) \times \bigl(0.65 \cdot n(\text{routine}_{\text{CX}}) + 0.35 \cdot n(\text{hand}_{\text{CX}})\bigr), \quad n(x) = \operatorname{clamp}\!\left(\frac{x - 1}{4}, 0, 1\right)$$
   Moravec dexterity barrier (`1–5`) maps:
   $$m_{\text{raw}} = 0.45 \cdot n(\text{dexterity}_{\text{IM}}) + 0.35 \cdot n(\text{unstructured}_{\text{CX}}) + 0.20 \cdot \max\!\bigl(n(\text{proximity}_{\text{CX}}),\, 1 - n(\text{indoors}_{\text{CX}})\bigr)$$
   via fixed cutoffs `<0.22 -> 1`, `<0.36 -> 2`, `<0.50 -> 3`, `<0.64 -> 4`, `>=0.64 -> 5`. On `white_collar_reference`, a score of `1–2` denotes **non-physical desk work, not robotic replaceability**.

### Transparent Tick 1 → Tick 2 Empirical Deviations

Two real upstream O*NET 31.1 findings surfaced once the exact `work_activities.csv` ZIP basename guard eliminated the `abilities_to_work_activities.csv` suffix collision:

- **`13-2051.00` substitution → `13-2052.00`**: `13-2051.00` (*Financial and Investment Analysts*, `361.98k` OEWS workers) appears in `occupation_data.csv`, OEWS May 2025, Eloundou (2024), and Felten (2021), but carries **zero ratings** in O*NET 31.1 `abilities.csv`, `work_context.csv`, and `work_activities.csv`. Rather than imputing missing scores, it was logged as an excluded unrated O*NET omission in PRISMA (`4` total unrated alongside `51-2099.00`, `45-2099.00`, `37-2019.00`) and substituted with adjacent rated peer `13-2052.00` (*Personal Financial Advisors*, `266.80k`, `100%` matched across all 4 sources).
- **Pass `4ak` typing-gate threshold calibrated `0.25 → 0.28`**: Using the un-overfitted locked formula on full `work_activities.csv`, `43-4051` (*Customer Service Representatives*, `2,595.75k`) scores **`0.2606`** (down **`59.5%` / `2.47×`** from `0.6435` un-gated, because real incumbents rate `4.A.3.a.1 = 2.55` and `4.A.3.a.2 = 2.69`, `mean = 2.62`) and `43-9021` (*Data Entry Keyers*) scores **`0.2286`** (down **`63.0%` / `2.70×`** from `0.6178` un-gated). Every other white-collar occupation scores `0.0043–0.1288` (`15-1252` *Software Developers*: `0.4246` un-gated → `0.0462` gated, **`9.19×` suppression**). Pass `4ak` locks `white_collar_reference` at `<= 0.28` so raw un-gated artifacts (`0.42–0.64`) remain mechanically rejected while honoring exact upstream ratings.

---

## 2. 9-Sector Employment-Weighted Summary (`v_occupation_exposure_panel`)

All metrics below come directly from SQLite `occupation_exposure` (52 repetitive physical SOCs = **`51,803.5k` / `51.80M`**; 12 white-collar reference SOCs = **`10,860.6k` / `10.86M`**; combined panel = **`62,664.1k`**).

| Sector Group | SOCs (`n`) | Employment (`k`) | Wtd Median Annual (USD) | Wtd Median Hourly (USD) | Wtd Eloundou Human (`β`) | Wtd Eloundou GPT-4 (`β`) | Wtd Physical Exposure | Wtd Moravec (`1–5`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `warehousing_logistics` | `7` | `10,980.5` | `$43,965` | `$21.14` | `0.1542` | `0.1872` | **`0.4932`** | `3.53` |
| `white_collar_reference` | `12` | `10,860.6` | `$77,745` | `$37.38` | **`0.5323`** | **`0.6496`** | `0.1207` | `1.25`* |
| `eldercare_support` | `5` | `10,004.8` | `$58,417` | `$28.09` | `0.2401` | `0.2211` | `0.3411` | `3.01` |
| `food_prep_qsr` | `7` | `9,616.9` | `$33,665` | `$16.19` | `0.1061` | `0.0857` | `0.3087` | `2.91` |
| `retail_stocking` | `5` | `8,780.0` | `$36,563` | `$17.58` | `0.3779` | `0.3225` | `0.2231` | `2.03` |
| `commercial_cleaning` | `6` | `3,930.3` | `$37,130` | `$17.85` | `0.0486` | `0.0292` | `0.3760` | `2.78` |
| `construction_trades` | `8` | `3,812.8` | `$56,844` | `$27.33` | `0.0754` | `0.0979` | **`0.4897`** | **`4.05`** |
| `automotive_assembly` | `8` | `3,345.6` | `$48,277` | `$23.21` | `0.0975` | `0.2231` | **`0.4666`** | `3.02` |
| `agriculture_harvesting` | `6` | `1,332.6`† | `$38,807` | `$18.66` | `0.0378` | `0.0552` | `0.2175` | `3.22` |

\* `white_collar_reference` Moravec `1.25` reflects indoor sedentary desk work, not low physical-robotic barrier.
† **OEWS survey exclusion**: BLS OEWS excludes `NAICS 111/112` crop/animal farm establishments, reporting only `265.50k` workers in `45-2092` versus `>1M` in USDA/CPS agricultural surveys.

**Headline empirical duality**: The three highest-physical-exposure sectors (`warehousing_logistics` `0.4932`, `construction_trades` `0.4897`, `automotive_assembly` `0.4666`) carry **3.5×–7.1× lower** weighted cognitive exposure (`0.0754–0.1542`) than `white_collar_reference` (`0.5323`). Only `retail_stocking` (`0.3779` cognitive / `0.2231` physical) exhibits a genuinely dual-exposed customer-interface profile, and `eldercare_support` sits in the middle (`0.2401` / `0.3411`) because `29-1141` (*Registered Nurses*, `3,379.72k`, `$97,550`) blends documentation/triage with bedside care.

**Single-assignment deduplication**: SOC-2018 `53-7065` (*Stockers and Order Fillers*, `2,833.81k`, retired SOC-2010 `43-5081`) is assigned **once** to `warehousing_logistics`, preventing double-counting with `retail_stocking`. Three hybrid OEWS codes carry explicit O*NET-SOC 2019 crosswalks: `51-2090 -> ['51-2092.00']` (`1,405.03k`), `51-2028 -> ['51-2022.00', '51-2023.00']` (`246.97k`), and `31-1120 -> ['31-1121.00', '31-1122.00']` (`4,305.81k`).

---

## 3. Flagship Occupation Profiles (Top 2 by Employment per Sector)

| Sector | SOC | Title | Emp (`k`) | Median (`$/yr` · `$/hr`) | `p10–p90` (`$/yr`) | Cog (`Human` / `GPT-4`) | Felten AIOE | Phys | Moravec |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `warehousing_logistics` | `53-7062` | Laborers & Freight Movers, Hand | `2,950.28` | `$40,240` · `$19.35` | `$31,270–$55,140` | `0.0600` / `0.0400` | `-1.7092` | `0.5508` | `4` |
| `warehousing_logistics` | `53-7065` | Stockers & Order Fillers | `2,833.81` | `$37,330` · `$17.95` | `$30,110–$49,260` | `0.1909` / `0.1818` | `-0.7893` | `0.4918` | `3` |
| `eldercare_support` | `31-1120` | Home Health & Personal Care Aides | `4,305.81` | `$35,800` · `$17.21` | `$27,040–$45,040` | `0.1859` / `0.1496` | `-0.6094` | `0.3344` | `3` |
| `eldercare_support` | `29-1141` | Registered Nurses | `3,379.72` | `$97,550` · `$46.90` | `$68,940–$137,470` | `0.3810` / `0.3333` | `+0.2294` | `0.3844` | `3` |
| `food_prep_qsr` | `35-3023` | Fast Food & Counter Workers | `3,854.05` | `$31,200` · `$15.00` | `$22,840–$42,650` | `0.0729` / `0.0625` | `-0.5078` | `0.2404` | `3` |
| `food_prep_qsr` | `35-3031` | Waiters & Waitresses | `2,270.91` | `$35,230` · `$16.94` | `$18,100–$64,720` | `0.2245` / `0.1837` | `-0.9481` | `0.3454` | `3` |
| `retail_stocking` | `41-2031` | Retail Salespersons | `3,897.86` | `$35,410` · `$17.03` | `$27,210–$47,890` | `0.3553` / `0.3421` | `+0.0873` | `0.2367` | `2` |
| `retail_stocking` | `41-2011` | Cashiers | `3,089.41` | `$32,880` · `$15.81` | `$24,530–$40,410` | `0.3605` / `0.2093` | `-0.2481` | `0.2106` | `2` |
| `commercial_cleaning` | `37-2011` | Janitors & Cleaners | `2,209.76` | `$36,840` · `$17.71` | `$28,640–$50,270` | `0.0278` / `0.0000` | `-1.4362` | `0.3568` | `3` |
| `commercial_cleaning` | `37-2012` | Maids & Housekeeping Cleaners | `860.67` | `$35,510` · `$17.07` | `$27,640–$48,570` | `0.0588` / `0.0000` | `-1.4807` | `0.3814` | `2` |
| `construction_trades` | `47-2061` | Construction Laborers | `1,096.78` | `$47,120` · `$22.66` | `$35,090–$78,090` | `0.0250` / `0.0500` | `-1.6230` | `0.4261` | `4` |
| `construction_trades` | `47-2111` | Electricians | `757.22` | `$63,190` · `$30.38` | `$42,640–$108,510` | `0.1463` / `0.1463` | `-0.7797` | `0.6297` | `4` |
| `automotive_assembly` | `51-2090` | Misc. Assemblers & Fabricators | `1,405.03` | `$44,650` · `$21.47` | `$33,280–$64,880` | `0.0882` / `0.2353` | `-0.8305` | `0.4972` | `3` |
| `automotive_assembly` | `51-9061` | Inspectors, Testers & Sorters | `597.37` | `$48,570` · `$23.35` | `$35,510–$77,860` | `0.1771` / `0.4167` | `-0.0293` | `0.4043` | `3` |
| `agriculture_harvesting` | `37-3011` | Landscaping & Groundskeeping | `952.64` | `$39,150` · `$18.82` | `$31,150–$56,730` | `0.0244` / `0.0244` | `-1.8243` | `0.1398` | `3` |
| `agriculture_harvesting` | `45-2092` | Crop, Nursery & Greenhouse | `265.50` | `$35,660` · `$17.15` | `$32,900–$45,690` | `0.0714` / `0.1429` | `-1.6013` | `0.4240` | `4` |
| `white_collar_reference` | `43-4051` | Customer Service Reps | `2,595.75` | `$44,770` · `$21.53` | `$31,750–$63,590` | `0.7045` / `0.5682` | `+0.9563` | `0.2606` | `2` |
| `white_collar_reference` | `43-6014` | Secretaries & Admin Assistants | `1,706.79` | `$47,540` · `$22.86` | `$33,280–$66,350` | `0.5673` / `0.6442` | `+1.0991` | `0.1288` | `1` |

*Notable extremes across all `64` rows*: Highest physical repetitive scores = `47-2111` Electricians (`0.6297`), `53-7051` Industrial Truck/Forklift Operators (`0.6112`), `31-1132` Orderlies (`0.6028`), `47-2181` Roofers (`0.6016`), and `51-4031` Cutting/Press Operators (`0.5817`). Highest Eloundou human cognitive exposure = `43-4051` Customer Service (`0.7045`), `41-2021` Counter/Rental Clerks (`0.6774`), `13-2052` Personal Financial Advisors (`0.6711`), `27-3042` Technical Writers (`0.6333`), and `15-2051` Data Scientists (`0.5938`).

---

## 4. Moravec Barrier vs. Wage Anatomy (`P5.07` Feeder Matrix)

Across the `52` manual repetitive occupations (`51,803.5k` workers), **`60.9%` sit at Moravec `3/5` (`31` SOCs, `31,536.7k`)**, `19.8%` at Moravec `2/5` (`6` SOCs, `10,264.1k`), `18.9%` at Moravec `4/5` (`13` SOCs, `9,814.6k`), and `0.4%` at Moravec `5/5` (`2` SOCs, `188.0k`: `47-2181` Roofers `135.49k` and `47-2021` Brickmasons `52.55k`).

| Tier for `P5.07` TCO Modeling | Criteria | Key Occupations & Median Annual Wages (`2025-05`) |
| :--- | :--- | :--- |
| **Tier 1 Structured Factory / Warehouse Beachheads** | `phys >= 0.40`, `moravec <= 3`, controlled indoor floor | `51-4041` Machinists (`$58,750`, `287.05k`), `51-9161` CNC Operators (`$50,690`, `169.45k`), `51-9061` Inspectors (`$48,570`, `597.37k`), `51-4031` Cutting/Press (`$46,330`, `171.20k`), `51-2028` Electrical Assemblers (`$45,850`, `246.97k`), `43-5071` Shipping Clerks (`$45,260`, `816.87k`), `51-2090` Misc. Assemblers (`$44,650`, `1,405.03k`), `53-7065` Stockers/Order Fillers (`$37,330`, `2,833.81k`), `53-7064` Hand Packers (`$36,280`, `559.82k`) |
| **Tier 2 High-Wage / High-Barrier Trades** | `moravec >= 4`, `$47k–$64k`, outdoor/cramped/custom geometry | `47-2152` Plumbers (`$63,800`, `465.84k`), `47-2111` Electricians (`$63,190`, `757.22k`), `47-2021` Brickmasons (`$62,120`, `52.55k`, Moravec `5`), `49-9021` HVAC Mechanics (`$61,010`, `409.67k`), `47-2031` Carpenters (`$60,580`, `670.09k`), `53-3032` Heavy Truck Drivers (`$58,640`, `2,062.04k`), `47-2181` Roofers (`$55,440`, `135.49k`, Moravec `5`) |
| **Tier 3 Low-Wage / High-Moravec Compression Trap** | `moravec >= 4`, `$35k–$41k`, tight TCO headroom | `45-2092` Crop Farmworkers (`$35,660`, `265.50k`), `45-2093` Animal Farmworkers (`$36,670`, `32.81k`), `31-1132` Orderlies (`$38,290`, `52.44k`), `53-7062` Freight/Material Movers (`$40,240`, `2,950.28k` — highest-volume robotics prize, yet `$19.35/hr` median limits single-shift capex!) |

---

## 5. Independent Triangulation, Counter-Evidence & Measurement Limits

### Cross-Source Validation
- **Eloundou human (`Science 2024`) vs. Felten AIOE (`SMJ 2021`)**: Following Wave 1's SOC-2010→2018 crosswalk recovery (`+9` rows, `54/64 → 63/64` [`98.4%`]), **`Eloundou human` vs. Felten `AIOE`** achieves Spearman **`ρ = 0.8478`** (Pearson **`r = 0.8743`**; **`GPT-4 β` vs. Felten `AIOE`**: **`ρ = 0.8215`**, **`r = 0.8555`**), confirming strong ordinal convergence between two independent task-exposure methodologies despite a 3-year vintage gap. Only **`15-2051` (*Data Scientists*)** remains honestly `null` (absent from Felten's SOC-2010 taxonomy). *(Historical pre-Wave-1 `n = 54/64` subset scored `ρ = 0.8649`.)*
- **Human vs. GPT-4 rater disagreement (`Eloundou 2024`, `n = 64`)**: Ordinal agreement is high (**`ρ = 0.9231`**), yet level divergence averages **`|Δ| = 0.0755`** (mean `GPT-4 − human = +0.0405`), peaking sharply on coding and accounting: `43-3031` Bookkeeping (`0.3140` human vs. `0.8023` GPT-4, `+0.4883`), `15-1252` Software Developers (`0.4474` vs. `0.8684`, `+0.4210`), `43-9021` Data Entry (`0.5000` vs. `0.8929`, `+0.3929`), and `51-9061` Inspectors (`0.1771` vs. `0.4167`, `+0.2396`). Conversely, humans rated interpersonal advisory/service roles higher than GPT-4: `13-2052` Personal Financial Advisors (`0.6711` vs. `0.5000`, `-0.1711`), `41-2011` Cashiers (`0.3605` vs. `0.2093`, `-0.1512`), `41-2021` Counter Clerks (`0.6774` vs. `0.5323`, `-0.1451`), and `43-4051` Customer Service (`0.7045` vs. `0.5682`, `-0.1363`).
- **Cross-check against `P5.04` BLS CES May 2025 mean hourly earnings**:
  - `CES4349300003` (`NAICS 493` Warehousing & Storage mean, all employees incl. supervisors): **`$25.46/hr`** in `2025-05` (`$27.02/hr` latest `2026-10`) vs. OEWS May 2025 `warehousing_logistics` weighted median **`$21.14/hr`** (`53-7062` `$19.35`, `53-7065` `$17.95`, `53-7064` `$17.44`, `53-7051` `$22.32`, `53-3032` `$28.19`) — a **`-$4.32/hr` (`-17.0%`)** gap reflecting mean-vs.-median skew and inclusion of salaried warehouse managers/engineers in CES.
  - `CES3000000003` (Manufacturing mean, all employees incl. engineers & executives): **`$35.31/hr`** in `2025-05` (`$37.33/hr` latest `2026-11`) vs. OEWS May 2025 `automotive_assembly` weighted median **`$23.21/hr`** (`51-2090` `$21.47`, `51-2028` `$22.04`, `51-4121` `$25.84`, `51-4041` `$28.24`) — a **`-$12.10/hr` (`-34.3%`)** gap reflecting manufacturing's high engineering/executive wage tail. `P5.07` TCO breakeven modeling must therefore use **occupation-specific OEWS wages (plus explicit employer benefits burden)**, not raw CES sector means.

### Steelmanned Counter-Evidence & Structural Limits
1. **Task bundling inside SOCs**: Automating `40%` of tasks inside a SOC does not automatically eliminate `40%` of FTEs; firms often re-bundle remaining exceptions, accountability, and customer trust onto the same worker (as seen in `P5.04` where `US NAICS 493` warehousing grew `+133.5%` alongside massive AMR deployment).
2. **BLS OEWS agriculture & gig omissions**: Excluding `NAICS 111/112` farm establishments, H-2A seasonal visas, and self-employed workers understates true U.S. agricultural labor (`265.50k` OEWS `45-2092` vs. `>1M` farmworkers nationwide) and misses independent owner-operator truckers (`53-3032`) and gig couriers (`53-3033`).
3. **O*NET survey lag vs. 2025–2026 VLA/LLM gains**: O*NET `31.1` mixes incumbent/analyst snapshots spanning multiple survey waves; neither Eloundou's `2023/2024` GPT-4 ratings nor O*NET physical ratings reflect `2025–2026` dual-system VLAs (`Helix 02` `1 kHz`, `π*0.6`), agentic coding scaffolds, or voice-AI call centers.
4. **Exposure ≠ displacement**: Theoretical task overlap measures *technical contact surface*, not causal labor shedding. Empirical elasticities, union retraining absorption, and productivity-scale rebound effects are deferred strictly to `P5.06`.
5. **U.S.-only occupation taxonomy**: This baseline covers U.S. SOC-2018 wages and tasks; translating directly onto China, EU/Germany, Japan, or South Korea without adjusting for wages (`P5.04`: DE `€49.50/$55.97/hr` vs. CN `$833/$1,481 PPP/mo`), union institutions, and demographic tightness would induce severe bias.

---

## 6. Bidirectional Falsification Signals (`2027–2030`)

- **Accelerates displacement (Bear labor / Bull robotics)**: Between `2026` and `2030`, BLS OEWS headcount declines `>=15%` inside `>=3` Tier-1 indoor Moravec-`3` beachheads (`51-2090`, `51-2028`, `51-4031`, `53-7064`, `53-7065`) *while* real sector output grows, or `43-4051` / `43-9021` / `43-3031` shrink `>=20%` validating GPT-4 rater optimism over human raters.
- **Refutes rapid substitution (Bull labor / Bear robotics)**: By `2030-12-31`, Tier-1 Moravec-`3` manufacturing and warehouse hand-packing SOCs stay within `±5%` of May 2025 employment (`51-2090 >= 1.33M`, `53-7065 >= 2.69M`, `53-7062 >= 2.80M`) with real median wages rising above CPI, and Moravec-`4/5` skilled trades (`47-2111`, `47-2152`, `49-9021`) expand alongside rising apprentice wages.
