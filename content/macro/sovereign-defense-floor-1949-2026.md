# Sovereign Defense Floor & Military Expenditure Panel (1949–2026)

> **Scope & Epistemic Notice**: Strictly academic macroeconomic and geopolitical budget research anchored in audited public statistical releases (`SIPRI v1.2`, `World Bank WDI`, `BEA/FRED FDEFX`, `USAspending Agency 097`, and official `DARPA`/`NATO`/`EC`/`GOV.UK`/`IndiaAI` documents). **Not investment advice**; contains zero operational weapons, targeting, or dual-use synthesis information.

- **Canonical Table**: `data/geopolitics/defense-budgets.jsonl` (`1,704` dense entity-years across `26` geopolitical entities: `24` sovereign countries + `EU` + `GLOBAL`, `1949–2026`, incl. `P7.04` `def-cn-2026` + Wave 1 `def-ca-2026` & `def-sa-2026`; `0` empty rows, `0` schema errors, `0`-diff offline replay)
- **Analytical SQLite View**: `#63 v_sovereign_defense_floor` (live-joined against `corporate_financials` 5-hyperscaler CapEx, `v_sovereign_macro_headroom`, `v_demographics_fiscal_stress`, and `sources`)
- **Primary Provenance**: `16` isolated `src-p703-*` `structured_digest_only` rows (`100.0%` local `.md` post-Wave 2; `15` HTTP-`200` SHA-256-verified + `1` honest `content_sha256: null` on WAF-`403` `comptroller.defense.gov` FY2026 Overview PDF; zero bypass; `dup_urls = 4` preserved exact) + `3` Wave 1 `src-p7w1-*` compute/equity sources
- **Adapter & Validator**: Adapter `#54` (`sipri-defense`), Validator Pass `4az`, PRISMA sweep `sweep-20261229t084233z-sipri-defense` (`2,031` identified/screened, `326` all-null omitted, `4` pre-1992 `USSR`/`RU` excluded, `1,701` base included → `1,704` post-`P7.04`/W1)
- **Cross-Links**: Live `def-cn-2026` (`$3.1665B/yr`) completed in [`P7.04` China Parallel Stack](./china-sovereign-silicon-open-weight-weapon.md) · capstone synthesis in [`P7.06`](./long-duree-geopolitics-and-metascience.md) · [Ring 2 & 3A Master Index](./README.md)

---

## 1. Long-Durée Military Expenditure Trajectory (1953–2025, Current USD Billions)

Parsed strictly by Excel column coordinate (`parseXlsxSheetGrids`) from `SIPRI-Milex-data-1949-2025_v1.2.xlsx` (`© SIPRI 2026`; country sheets converted from `US$ millions` via `÷ 1000`, `Share of GDP` and `Share of Govt. spending` from decimal fractions via `× 100`). Missing-value sentinels (`"..."`, `". ."`, Unicode `"…"` U+2026 on `World 1991`, and `"xxx"`) normalize strictly to `null`.

| Entity | Bloc | 1953 | 1960 | 1988 | 2000 | 2014 | 2021 | 2024 | 2025 | 2025 Const-2024 $B | 2025 % GDP | 2025 % Govt |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `US` | `us_nato_allies` | 51.52 | 47.35 | 309.66 | 320.09 | 647.79 | 806.23 | 1,004.90 | **954.39** | 929.16 | 3.12% | 8.25% |
| `CN` | `china_russia_axis` | — | — | — | 22.24 | 182.11 | 286.06 | 311.90 | **335.52** | 335.02 | 1.72% | 5.12% |
| `RU` | `china_russia_axis` | — | — | — | 9.23 | 84.70 | 65.92 | 149.40 | **190.42** | 158.24 | 7.50% | 19.83% |
| `DE` | `us_nato_allies` | 1.38 | 2.70 | 32.88 | 26.44 | 44.72 | 56.52 | 86.15 | **113.59** | 106.73 | 2.27% | 4.50% |
| `IN` | `global_south_major` | — | 0.68 | 11.35 | 14.29 | 50.91 | 76.25 | 85.60 | **92.06** | 93.25 | 2.30% | 8.18% |
| `GB` | `us_nato_allies` | 5.17 | 5.13 | 38.36 | 39.34 | 67.00 | 65.15 | 89.81 | **88.98** | 87.98 | 2.35% | 5.45% |
| `UA` | `us_nato_allies` | — | — | — | 1.14 | 3.96 | 6.84 | 64.77 | **84.11** | 77.56 | **39.56%** | **62.90%** |
| `SA` | `gulf_sovereign_capital` | — | 0.14 | 13.35 | 19.96 | 80.76 | 63.19 | 80.33 | **83.18** | 81.47 | 6.48% | 23.53% |
| `FR` | `us_nato_allies` | 3.28 | 3.26 | 30.33 | 28.47 | 53.21 | 58.74 | 63.57 | **68.01** | 64.52 | 2.03% | 3.53% |
| `JP` | `indo_pacific_democracies` | 0.40 | 0.48 | 28.22 | 45.51 | 46.90 | 53.62 | 54.25 | **62.16** | 59.49 | 1.41% | 3.81% |
| `IL` | `middle_east_frontline` | 0.08 | 0.19 | 7.00 | 8.21 | 17.15 | 23.60 | 45.92 | **48.28** | 43.66 | 7.81% | 17.83% |
| `KR` | `indo_pacific_democracies` | 0.06 | 0.28 | 7.73 | 13.80 | 37.55 | 50.87 | 47.60 | **47.77** | 48.85 | 2.60% | 10.79% |
| `PL` | `us_nato_allies` | 2.28 | 3.55 | 1.78 | 3.15 | 10.35 | 15.28 | 34.46 | **46.76** | 42.53 | 4.50% | 9.02% |
| `TW` | `indo_pacific_democracies` | — | — | 7.11 | 8.80 | 9.80 | 13.93 | 15.23 | **18.19** | 17.34 | 2.10% | 12.36% |
| `AE` | `gulf_sovereign_capital` | — | — | — | 5.88 | 22.76 | — | — | — | — | — | — |
| `EU` | `eu_bloc` (WB `EUU`) | — | 13.48 | 120.91 | 120.09 | 207.25 | 261.39 | 360.22 | **460.56** | — | 2.18% | — |
| `GLOBAL` | `global_aggregate` | — | — | 638.36 | 742.25 | 1,757.31 | 2,076.55 | 2,667.01 | **2,886.57** | 2,771.29 | — | — |

Key structural breaks preserved without splicing:
- **Post-Cold-War Peace Dividend vs. Rearmament**: Global real (constant-2024 USD) military spending fell from `$1,759.88B` (`1988`) to `$1,415.48B` (`1992`, with `1991` left honest `null` per SIPRI's Unicode `"…"` sentinel) before surging past `$2,227.78B` (`2021`) to `$2,771.29B` (`2025`, `$2,886.57B` current).
- **U.S. Historical Peak vs. Today**: Korean War peak `1953` reached `13.58%` of GDP (`$603.95B` constant-2024 USD) versus `3.12%` of GDP (`$929.16B` constant-2024 USD) in `2025` — larger in real dollars, roughly one-quarter the GDP burden.
- **No `USSR`/`RU` or `AE` Fabrication**: `RU` begins strictly in `1992` (`1993` current USD, `34` rows; `4` `USSR`/pre-1992 entries excluded). `AE` terminates at `2014` (`$22.76B`, SIPRI Footnote 98; `0` post-2014 SIPRI milex leaks).

---

## 2. Sovereign AI, Autonomy, DARPA & Compute Fund Accounting (Flow vs. Pledge)

To eliminate stock-flow errors, multi-year headline commitments live in `sovereign_compute_pledge_total_usd_b` + `sovereign_compute_horizon_years`, while annualized public fiscal flows live in `sovereign_compute_fund_usd_b`. Appropriated R&D (`darpa_or_defense_rd_usd_b`) is separated from standalone autonomy/AI procurement (`ai_autonomy_defense_budget_usd_b`).

| Record | Entity & Year | DARPA / Def. R&D ($B) | AI / Autonomy Budget ($B) | Annualized Public Compute ($B/yr) | Multi-Year Pledge ($B / yr) | Evidence Tier | Scope & Classification |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- | :--- |
| `def-us-2016` | `US 2016` | — | 0.600 | — | — | `E2_DISCLOSED_QUALITATIVE` | CRS R45178 unclassified DoD AI ("just over $600M in FY2016") |
| `def-us-2021` | `US 2021` | — | 2.500 | — | — | `E1_DISCLOSED_EXACT` | CRS R45178 unclassified DoD AI incl. autonomy (FY2021) |
| `def-us-2026` | `US 2026` | **4.322** | **13.400** | — | — | `E3_LEGAL_REGULATORY_RECORD` | DARPA FY2026 enacted (`$5.039B` FY2027 req.) + DoD standalone FY2026 autonomy req. (`$9.4B` aerial UAVs, `$1.7B` surface, `$1.2B` enabling software/integration, `$0.734B` underwater, `$0.210B` ground; excl. `$3.1B` counter-UAS & classified NIP/MIP) |
| `def-eu-2025` | `EU 2025` | — | — | **2.160** | 10.80 / 5 yr | `E3_LEGAL_REGULATORY_RECORD` | EC AI Factories policy (`<= EUR 10B` public at `1.08 USD/EUR` for up to 7 AI Gigafactories; excl. `>= EUR 20B` private co-invest & Feb 2025 InvestAI `EUR 200B` mobilization headline) |
| `def-gb-2025` | `GB 2025` | — | — | **0.512** | 2.56 / 5 yr | `E3_LEGAL_REGULATORY_RECORD` | UK Compute Roadmap (`<= GBP 2B` public through 2030 at `1.28 USD/GBP`, incl. `>GBP 1B` AIRR 20x + `<= GBP 750M` Edinburgh; excl. `GBP 44B` private DC investment) |
| `def-in-2025` | `IN 2025` | — | — | **0.220** | 1.10 / 5 yr | `E3_LEGAL_REGULATORY_RECORD` | IndiaAI Mission (`INR 10,371.92 crore`, `~US$1.1B` over 5 yr; `18,000+` subsidized GPU compute units at up to 40% reduced cost) |
| `def-ae-2025` | `AE 2025` | — | — | — (`null`) | 100.00 / 10 yr | `E2_DISCLOSED_QUALITATIVE` | Abu Dhabi `MGX` SWF equity vehicle (`$100B` AUM target) — explicitly NOT an appropriated defense outlay; SIPRI milex stays `null` |
| `def-cn-2026` | `CN 2026` (`P7.04`) | — | — | **3.1665** | 47.4974 / 15 yr | `E3_LEGAL_REGULATORY_RECORD` | Big Fund III (`CNY 344B` @ `7.2425` `FRED DEXCHUS`, `2024–2039`); Jan 2025 `CNY 60B` JV excluded for overlap; classified PLA AI & Huawei R&D excluded |
| `def-ca-2026` | `CA 2026` (`W1`) | — | — | **0.292** | 1.46 / 5 yr | `E3_LEGAL_REGULATORY_RECORD` | ISED Canadian Sovereign AI Compute Strategy (`CAD 2.0B` over 5 yr @ `0.73` USD/CAD = `0.043%` TTM-2026 CapEx; Budget 2024) |
| `def-sa-2026` | `SA 2026` (`W1`) | — | — | — (`null`) | 2.60 / 5 yr | `E1_DISCLOSED_EXACT` | PIF (`51%`) / Aramco (`49%`, `~SAR 9.9B` / `$2.6B` cash) `HUMAIN` close (Nov 1, 2026) — SWF/SOE equity pledge only, matching `def-ae-2025` |

---

## 3. Dual Sovereign Defense Floor Ratios vs. 5-Hyperscaler CapEx

Comparing total military payroll, pensions, ships, munitions, and fuel against private AI data-center CapEx commits a severe compositional error. View `#63 v_sovereign_defense_floor` therefore reports **both** ratios side by side against live `corporate_financials` sums for `microsoft`, `alphabet`, `meta-ai`, `amazon`, and `oracle` (`FY2021 = $127.140B`, `FY2022 = $154.713B`, `FY2023 = $148.827B`, `FY2024 = $224.133B`, `FY2025 = $378.723B`, and latest 4-quarter `TTM-2026 = $678.060B`).

| Comparison Basis | Numerator ($B) | 5-Hyperscaler CapEx ($B) | CapEx Basis | Ratio / Share | Interpretation |
| :--- | ---: | ---: | :--- | ---: | :--- |
| Headline `US 2021` Total Military | 806.23 | 127.14 | `annual_fy_5_complete` (`FY2021`) | **6.34×** | Pre-ChatGPT conventional defense base |
| Headline `US 2024` Total Military | 1,004.90 | 224.13 | `annual_fy_5_complete` (`FY2024`) | **4.48×** | US FY2024 incl. Ukraine supplemental |
| Headline `US 2025` Total Military | 954.39 | 378.72 | `annual_fy_5_complete` (`FY2025`) | **2.52×** | Compresses rapidly as private CapEx triples |
| Headline `GLOBAL 2025` Total Military | 2,886.57 | 378.72 | `annual_fy_5_complete` (`FY2025`) | **7.62×** | **Illusory ceiling** (mostly personnel/hardware/fuel) |
| Dedicated `US 2021` Disclosed AI | 2.50 | 127.14 | `annual_fy_5_complete` (`FY2021`) | **1.97%** | Early DoD unclassified baseline |
| Dedicated `US 2026` Autonomy + DARPA | 17.722 | 378.72 | `annual_fy_5_complete` (`FY2025`) | **4.68%** | Includes `$9.4B` aerial UAVs & non-AI DARPA |
| Dedicated `US 2026` Autonomy + DARPA | 17.722 | 678.06 | `ttm_4q_latest` (`2026`) | **2.61%** | **Disclosed US ratio vs. live CapEx run rate** |
| Strict `US 2026` Core AI SW + DARPA | 5.522 | 678.06 | `ttm_4q_latest` (`2026`) | **0.81%** | Excludes kinetic UAV/maritime/ground hulls |
| Disclosed `US26 + EU25 + GB25 + IN25` | 20.614 | 378.72 | `annual_fy_5_complete` (`FY2025`) | **5.44%** | Western + India annualized public AI/compute floor |
| Disclosed `US26 + EU25 + GB25 + IN25` | 20.614 | 678.06 | `ttm_4q_latest` (`2026`) | **3.04%** | **Compositional asymmetry exposed** |
| Disclosed Allied `US26 + EU25 + GB25 + IN25 + CA26` *(W1)* | 20.906 | 678.06 | `ttm_4q_latest` (`2026`) | **3.08%** | Adds Canada ISED public compute (`$0.292B/yr = 0.043%`) |
| Disclosed Global incl. `CN26` (`Big Fund III`) *(P7.04/W1)* | 24.073 | 678.06 | `ttm_4q_latest` (`2026`) | **3.55%** | Adds central Big Fund III (`$3.1665B/yr = 0.467%`) |

*(Note: `17.722B` equals `$13.4B` FY2026 standalone DoD autonomy/AI request + `$4.322B` FY2026 enacted DARPA, representing only `1.86%` of `US 2025` military spending — and `0.58%` if isolating pure `$1.2B` enabling autonomy software + `$4.322B` DARPA.)*

---

## 4. Triangulation & NATO Hague 5% GDP × Fiscal/Demographic Headroom

### Independent Statistical Triangulation
1. **World Bank WDI (`MS.MIL.XPND.CD`, `lastupdated 2026-12-16`) vs. SIPRI `v1.2`**: Across all overlapping sovereign country-years, `wb_max_sov_diff_usd_b = 0.0000` (exact parity). At the global aggregate level, World Bank `WLD 2025` (`$2,856.0127B`) sits **`-$30.5595B`** below SIPRI `World 2025` (`$2,886.5722B`) because World Bank omits non-WB entities such as `Taiwan` (`$18.1877B`). View `#63` strictly preserves SIPRI's `$2,886.5722B`.
2. **U.S. FY2024→FY2025 Roll-Off (`Footnote 44`) vs. BEA `FDEFX` & USAspending `097`**: SIPRI US uses Oct–Sep fiscal years and drops `-$50.514B` (`-5.03%` nominal; `-7.5%` real per SIPRI Fact Sheet) from FY2024 (`$1,004.901B`) to FY2025 (`$954.387B`) as Ukraine supplemental outlays rolled off. By contrast, calendar-year NIPA defense consumption/gross investment (`FRED FDEFX`, broader scope incl. capital consumption & atomic energy) rises from `$1,142.689B` (`2025-Q3` SAAR) to `$1,232.567B` (`2026-Q3` SAAR). `USAspending` Agency `097` tracks gross budgetary resources (`FY2025: $2,213.23B`, `FY2026: $2,243.44B`) and total outlays (`FY2025: $1,342.21B`, `FY2026: $1,417.82B`). None are spliced into SIPRI.

### NATO Hague 2025 `5%` GDP Commitment vs. `P7.01` Debt & `P7.02` Aging Collisions
At the June 25, 2025 Hague Summit, NATO Allies committed to **`5%` of GDP annually by `2035`** (`3.5%` core defense + `1.5%` resilience/infrastructure). Cross-joining `v_sovereign_defense_floor` with `P7.01` (`v_sovereign_macro_headroom`, `2025`) and `P7.02` (`v_demographics_fiscal_stress`, `2025 → 2035`) reveals acute fiscal crowding-out across major European and North American allies:

| Country | 2025 Milex % GDP | Gap to 3.5% Core (pp) | Gap to 5.0% Total (pp) | 2025 Debt % GDP (`P7.01`) | 2025 Fiscal Headroom Gap (`P7.01`) | 2025 → 2035 OADR (`P7.02`) | 2035 15–64 Index (`2025=100`) | 2025 Narrow Labor Tax (`P7.02`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `PL` | **4.50%** | 0.00 | +0.50 | **59.7%** | **-3.67%** | 32.03 → 36.67 | 94.95 | 53.47% |
| `US` | 3.12% | +0.38 | +1.88 | **124.4%** | **-2.97%** | 28.50 → 34.32 | 101.53 | 63.05% |
| `NO` | 3.28% | +0.22 | +1.72 | 54.0% | +5.77% | 29.36 → 36.68 | 99.68 | 49.86% |
| `SE` | 2.47% | +1.03 | +2.53 | 34.5% | -0.71% | 33.52 → 37.52 | 103.01 | 61.49% |
| `GB` | 2.35% | +1.15 | +2.65 | **102.1%** | **-2.61%** | 31.11 → 35.85 | 103.25 | 50.91% |
| `DE` | 2.27% | +1.23 | +2.73 | 62.7% | **-2.12%** | 37.98 → **49.71** | **90.52** | **66.02%** |
| `NL` | 2.19% | +1.31 | +2.81 | 44.7% | -0.48% | 32.51 → 41.08 | 97.39 | 56.10% |
| `ES` | 2.13% | +1.37 | +2.87 | 100.5% | +1.52% | 32.92 → 45.40 | 91.95 | 59.14% |
| `FR` | 2.03% | +1.47 | +2.97 | **115.5%** | **-4.76%** | 36.81 → 43.59 | 98.28 | 59.37% |
| `IT` | 1.89% | +1.61 | +3.11 | **137.1%** | **-1.45%** | 39.68 → **53.55** | **88.40** | 56.60% |
| `CA` | 1.63% | +1.87 | +3.37 | **113.6%** | **-1.02%** | 31.29 → 38.09 | 102.91 | 54.62% |

*(Note: Wave 1 backfilled `PL` [`2025` debt `59.7%`, `2026` `66.6%`], `NO`, and `SE` directly from `P7.01` and `P7.02`; Red-Team R2 `D4` added live FRED OECD 10Y `IRLTLT01PLM156N`, populating `PL` `2025` headroom `-3.67%` and `2026` headroom `-3.83%`.)*

---

## 5. Four Steelmanned Counter-Evidence Pillars

Dismissing the Sovereign Defense Floor as "only 2.6%–3.0% of hyperscaler CapEx" would overstate the bear case against sovereign backstops. Four strong counter-arguments qualify this finding:

1. **Classified NIP/MIP Black Budgets & Commercial-Cloud OpEx**: Disclosed lines (`$13.4B` DoD autonomy, `$4.322B` DARPA) exclude the U.S. National Intelligence Program (NIP), Military Intelligence Program (MIP), classified RDT&E, and commercial multi-year cloud contracts (e.g., JWCC) billed across non-AI service accounts. The `2.61%` (`TTM-2026`) and `0.81%` (strict software+DARPA) ratios are therefore **strict lower bounds** on true state demand.
2. **Survival Floor vs. CapEx-Parity Floor**: A `$20B–$60B/yr` sovereign floor cannot replace a `$300B+` Wall Street hyperscaler pullback during a Regime E capex digestion bust — **yet it can keep 2–4 frontier labs training and preserve strategic silicon fabrication lines**, echoing 1950s–1960s DoD/NASA semiconductor procurement that sustained Fairchild and early integrated circuits before commercial scale took over.
3. **Kinetic-Escalation & NATO Hague `5%` GDP Step-Function Upside**: If `EU` (`$460.56B`, `2.18%` GDP) and major allies converge toward `3.5%` core + `1.5%` resilience/AI-infrastructure by `2035`, incremental defense-and-resilience outlays would add hundreds of billions annually — **though constrained directly by `P7.01` debt headroom (`FR -4.76%`, `US -2.97%`, `GB -2.61%`, `DE -2.12%`) and `P7.02` aging (`DE OADR 37.98→49.71`, `IT 39.68→53.55`)**.
4. **Gulf SWFs, China Civil-Military Fusion & Open-Weight Deflation**: Non-traditional vehicles (`AE MGX` `$100B` AUM target, Saudi `HUMAIN` [`def-sa-2026`: `$2.60B` PIF/Aramco equity close]), China's parallel domestic silicon & Big Fund III ecosystem ([`def-cn-2026`](./china-sovereign-silicon-open-weight-weapon.md): `$3.17B/yr` annualized), and rapid open-weight efficiency deflation dramatically lower the dollar CapEx threshold required for sovereigns to sustain frontier-adjacent defense autonomy without matching U.S. hyperscaler spend 1-for-1.

### Bidirectional Falsification Thresholds
- **Falsifies "tiny/insufficient Sovereign Defense Floor"**: Disclosed annual Western+allied sovereign AI/compute/autonomy outlays (excluding kinetic airframes) reach `>= 15%` of 5-hyperscaler CapEx OR sustain frontier training runs (`>= 10^26 FLOP`) directly through a `>= 25%` private hyperscaler CapEx drawdown.
- **Confirms acute fiscal-constraint ceiling on NATO `5%` rearmament**: `>= 3` major European NATO economies (`DE`, `FR`, `GB`, `IT`, `ES`) remain `<= 2.5%` core defense GDP through `2030` while `fiscal_headroom_gap_pct < -2.0%`.
