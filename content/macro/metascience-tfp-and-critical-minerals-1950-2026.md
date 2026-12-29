# Metascience R&D Productivity, TFP Regimes & Critical-Mineral Concentration (1950–2026)

> **Scope & Provenance**: Ring 3A (`Paper IV`, Step `P7.05`, Adapter `#55 metascience-minerals`, Validator **Pass `4bb`/`4bd`**, SQLite View **`#65 v_metascience_tfp_and_minerals`**). Grounded strictly in `26` live HTTP-`200` SHA-256-verified `src-p705-*` `structured_digest_only` sources (`100.0%` local `.md`) + Wave 1 `src-p7w1-oecd-msti-v1-3-isr-nor-tur` + Red-Team R2 `D1` `4` companion World Bank WDI `src-p7r2-wb-*` sources (`NOR;SAU;TUR;UKR`; `0` duplicate URLs, `0` bare-root URLs, `0` WAF bypasses; Springer `503`, WIPO `403`, and legacy USPTO `taf` `404` skipped cleanly). Academic economic and metascience research only; non-investment-advice.

---

## 1. Panel Architecture & Zero-Splice Basis Separation (`1,894` Canonical Rows)

`data/history/metascience-tfp.jsonl` expands from `10` legacy Epoch rows (`epoch-acad-share-global-2017..2026`, kept byte-for-byte immutable) to **`1,894` rows** (`1,884` `meta-*` rows, incl. `+222` Wave 1 rows adding `NO, SA, TR, UA` PWT `11.0` + OECD MSTI `v1.3` for `NO`/`TR` and `+4` R2 `D1` World Bank WDI boundary rows `meta-sa-2024`, `meta-ua-1992`, `meta-ua-1993`, `meta-ua-2024`) across **`29` entities** (`27` sovereign economies plus `EU` and `GLOBAL`) spanning **`1950–2026`**. SQLite View **`v_metascience_tfp_and_minerals`** coalesces `GLOBAL` `2017–2024` across `meta-*` and `epoch-acad-share-*` by `(country_iso2, year)` to **`1,886` rows** with zero synthetic cross-country grand-mean row.

To prevent index-splicing artifacts, **economy-wide PWT 11.0 TFP** (`rtfpna`, `2021 = 1.0`, `1950–2023`, verified exact against FRED `RTFPNAUSA632NRUG` to `max diff <= 0.000001`) is **never** spliced onto **U.S. BLS `XG` private nonfarm business TFP** (`2017 = 100`, released `Nov 20, 2026`, `1948–2025`).

### Upstream World Bank WDI Anomaly Caught & Quarantined
Live Stage-3 inspection revealed a **12-year upstream data corruption** inside World Bank WDI `GB.XPD.RSDV.GD.ZS` (`WLD` aggregate, `2005–2016`), returning `12,716,471%` to `139,748,926%` of GDP (`120,490,545.83%` in `2010`). All `12` corrupted rows are quarantined to honest `null` with exact `series_scope_notes` and mechanically blocked by Validator **Pass `4bb`** (`rd_spend_pct_gdp <= 15%`), leaving valid `GLOBAL` observations (`1996–2004: 1.95%–2.06%`; `2017–2023: 2.14%–2.58%`) and max sovereign value (`IL 2023: 6.3309%`) clean.

---

## 2. Long-Durée TFP Regimes: PWT 11.0 (`1950–2023`) vs. BLS `XG` (`1950–2025`)

| Economy | PWT `1973` | PWT `1990` | PWT `2000` | PWT `2019` | PWT `2021` | PWT `2023` | `ctfp 2023` (`US=1`) | Latest R&D (`% GDP`) | Researchers / M | Resident Patents (`2024`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `US` | `0.7823` | `0.8092` | `0.8794` | `0.9643` | `1.0000` | `0.9930` | `1.0000` | `3.44%` (`2023`) | `4,937.49` (`2022`) | `270,295` |
| `CN` | `0.2628` | `0.3519` | `0.5125` | `0.9468` | `1.0000` | `1.0137` | `0.4709` | `2.58%` (`2023`) | `2,107.27` (`2023`) | `1,672,001` |
| `DE` | `0.6763` | `0.8239` | `0.9296` | `0.9984` | `1.0000` | `0.9942` | `1.0218` | `3.13%` (`2023`) | `5,926.07` (`2023`) | `40,085` |
| `JP` | `0.8838` | `1.0213` | `0.9896` | `1.0142` | `1.0000` | `1.0050` | `0.6398` | `3.31%` (`2023`) | `5,608.63` (`2023`) | `237,169` |
| `KR` | `0.5677` | `0.7110` | `0.8189` | `0.9948` | `1.0000` | `0.9769` | `0.6608` | `4.94%` (`2023`) | `9,471.83` (`2023`) | `195,786` |
| `GB` | `0.8779` | `0.9362` | `1.0126` | `1.0182` | `1.0000` | `0.9985` | `0.8342` | `2.64%` (`2023`) | `4,472.69` (`2017`) | `11,105` |
| `FR` | `0.7925` | `0.9661` | `1.0480` | `1.0329` | `1.0000` | `0.9820` | `0.8872` | `2.18%` (`2023`) | `5,368.64` (`2023`) | `12,751` |
| `IN` | `0.7511` | `0.7816` | `0.8492` | `1.0357` | `1.0000` | `1.0105` | `0.3972` | `0.82%` (`2022`) | `259.26` (`2020`) | `63,217` |
| `IL` | `1.0392` | `0.9649` | `0.9469` | `0.9656` | `1.0000` | `0.9791` | `0.7236` | `6.33%` (`2023`) | `null` (WB omitted) | `1,448` |
| `TW` | `0.4123` | `0.6122` | `0.7622` | `0.9454` | `1.0000` | `0.9869` | `0.8255` | `4.10%` (`2024`, MSTI) | `7,532.68` (`2023`, MSTI) | `null` (WB omitted) |
| `NO` *(W1/R2)* | `0.8242` | `0.9565` | `1.1249` | `1.0031` | `1.0000` | `0.9810` | `1.0766` | `1.85%` (`2023`) / `1.80%` (`2024`, MSTI) | `7,409.27` (`2023`, MSTI) | `732` *(R2 `D1`)* |
| `SA` *(W1/R2)* | `null` | `2.4382` | `2.0884` | `1.1046` | `1.0000` | `0.9467` | `0.6498` | `0.63%` (`2024`; `2023`: `0.49%`, WB) | `1,234.71` (`2024`, WB) | `3,108` *(R2 `D1`)* |
| `TR` *(W1/R2)* | `1.3316` | `1.1850` | `1.0177` | `0.9571` | `1.0000` | `0.9902` | `1.0925` | `1.39%` (`2023`) / `1.46%` (`2024`, MSTI) | `2,641.59` (`2023`, MSTI) | `10,004` *(R2 `D1`)* |
| `UA` *(W1/R2)* | `null` | `null` | `0.5836` | `0.9636` | `1.0000` | `0.7604` | `0.3099` | `0.37%` (`2024`; `2023`: `0.32%`, WB) | `586.08` (`2022`, WB) | `969` *(R2 `D1`)* |

*Taiwan (`TW`), Norway (`NO`), Turkiye (`TR`), Saudi Arabia (`SA`), and Ukraine (`UA`) R&D/patent backfill*: World Bank WDI omits `TWN` (`IP.PAT.RESD`), so `TW` uses OECD MSTI `v1.3`. Wave 1 extended OECD MSTI `v1.3` (`src-p7w1-oecd-msti-v1-3-isr-nor-tur`) to `NO`/`TR` (`G` / `PT_B1GQ` for GERD `% GDP`, and `T_RS` / `FTE` divided by PWT 11.0 `pop` in millions to match WB `SP.POP.SCIE.RD.P6` units). Red-Team Round 2 (`D1`) added `4` companion zero-auth World Bank WDI queries (`src-p7r2-wb-*`) for `NOR;SAU;TUR;UKR`, populating `SA` (`16` R&D yrs `2003–2024`, `5` researcher yrs `2020–2024`, `33` patent yrs), `UA` (`28` R&D yrs `1997–2024`, `17` researcher yrs `2006–2022`, `33`/`32` patent yrs), `NO` (`45` patent yrs), and `TR` (`44` patent yrs) while preserving OECD MSTI precedence for `NO`/`TR` R&D & researchers (`NO 2023` `1.8514%`, `TR 2023` `1.3936%`). `IL` `researchers_per_million` remains honestly `null` upstream in both WB WDI and OECD MSTI `v1.3`; `AE`/`ARE` PWT `rtfpna` remains honestly `null`; U.S. USPTO `PATENTUSALLTOTAL` remains capped at `2020 = 183,147`.

### U.S. BLS `XG` Private Nonfarm Business TFP Business-Cycle CAGRs (`Nov 20, 2026` Release)
- **`1948–1973` (Golden Age)**: **`+1.9%/yr`** (`1950` index `50.287` → `1973: 74.752`)
- **`1973–1990` (Solow Computer Lag)**: **`+0.4%/yr`** (`1990: 79.474`)
- **`1990–2000` (Early ICT)**: **`+0.9%/yr`** (`2000: 87.190`)
- **`2000–2007` (ICT Deployment Boom)**: **`+1.3%/yr`** (`2007: 95.319`)
- **`2007–2019` (Great Slowdown)**: **`+0.6%/yr`** (`2017: 100.000` → `2019: 101.940`)
- **`2019–2025` (Post-COVID / Early AI Transition)**: **`+1.1%/yr`** (`2023: 106.055` → `2024: 107.875` → `2025: 108.854`), matching the `1948–2025` historical mean (`+1.1%/yr`) and lifting FRED `OPHNFB` labor productivity from `119.823` (`2025-Q4`) to `122.317` (`2026-Q3`).

---

## 3. R&D Inputs vs. Outputs: Patents, FDA CDER, Frontier AI Share & Raw `CD5`

- **Expanding Global R&D Effort**: Global R&D intensity climbed from `1.95%` (`1996`) to `2.58%` (`2023`), while global researchers reached `1,651.53` per million (`2020`, vs. `1,080.91` in `2000`) and global resident patent applications tripled from `864,300` (`2000`) to `2,702,600` (`2024`, led by China `1,672,001`). FRED/USPTO `PATENTUSALLTOTAL` rose from `58,694` (`1992`) to `186,118` (`2019`) / `183,147` (`2020`). This rising-input / slowing-growth backdrop anchors Bloom et al. (*AER* 2020, OpenAlex `W2750722266`, `1,537` citations) and Scannell et al. (*NRDD* 2012 Eroom's Law, `W2028279608`, `2,585` citations).
- **FDA CDER Novel Drug & Biologic Approvals (`1985–2026`: `1,448` Total)**:
  - `1985–2025` XLSX (`1,387` total = `1,108` NDA + `279` BLA); `2025 = 46` (`34` NDA + `12` BLA), matching the official HTML table `1:1` (`46 === 46`).
  - Live `2026` HTML through `2026-12-18` hits **`61` novel approvals** — an **all-time record** surpassing `1996` (`59`) and `2018` (`59`). Because the summary HTML omits NDA/BLA breakdown, `fda_cder_nda_approvals` and `fda_cder_bla_approvals` stay honest `null` for `2026`.
- **Academic Share of Frontier AI Collapse (`GLOBAL`, Untouched Epoch Overlay)**: Pure-academic share of notable frontier AI models fell from **`34.55%`** (`2017`, plus `18.18%` industry-academic collab) to `15.13%` (`2023`, `25.21%` collab), `3.03%` (`2024`), `1.82%` (`2025`), and **`0.00%`** (`2026`, `0.84%` collab) — reflecting compute/CapEx concentration rather than academic talent disappearance.
- **Raw Uncorrected `Park et al.` (*Nature* 2023, `arXiv:2106.11184`) Table 3 `CD5` Series**:
  - **WoS Papers (`Col 1`, `N = 22,456,096`, `Constant = 0.28`)**: `1950 = 0.18` → `1980 = 0.07` → `2000 = 0.02` → `2010 = 0.01` (`cd_index_basis = 'park_2023_raw_table3_wos_col1'`).
  - **USPTO Patents (`Col 5`, `N = 2,926,923`, `Constant = 0.38`)**: `1980 = 0.38` → `1981 = 0.33` → `1990 = 0.14` → `2000 = 0.07` → `2007 = 0.04` → `2010 = 0.05` (`cd_index_basis = 'park_2023_raw_table3_uspto_col5_uncorrected'`).

---

## 4. USGS `MCS 2026` Critical-Mineral Concentration & Lower-Bound HHI (`5` SPOF Nodes)

All `MCS2026_Commodities_Data.csv` (`8,886` rows) bytes are decoded strictly as **`windows-1252`** (`0` `U+FFFD` replacement chars). Where named-producer sums exceed rounded USGS `World total` (`Gallium 909,000` vs. `900,000 kg`; `Copper mine 23,013` vs. `23,000 kt`; `Fluorspar 10,235` vs. `10,000 kt`), shares divide by `denom = Math.max(worldTotal, observedSum)` so no share ever exceeds `100%`. Reported `HHI` sums `s_c^2` strictly over named countries (excluding `Other countries` residuals -> conservative **lower bound**).

| SPOF Node ID | Mineral Basis (`2025e`) | Mine Top / Share / HHI (LB) | Refining Top / Share / HHI (LB) | U.S. Net Import Reliance | Critical Separation Caveat |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `gallium-germanium` | Gallium primary byproduct; Ge; He | `null` (byproduct, not standalone mine) | `CN` **`99.01%`** / HHI **`9,804`** | `100%` Ga; `>50%` Ge; `67%` REO | Rounded World `900k` vs. named `909k` kg; Ge has no world table; **Helium `190M m3`: `US 81M (42.63%)` net exporter**, `QA 63M (33.16%)`. |
| `ndfeb-rare-earth-magnets` | Rare Earths (REO) mine | `CN` **`69.23%`** / HHI **`5,054`** (`Other 0.14%`) | `null` (omitted from CSV) | `67%` REO; `100%` Heavy REEs | Separates REO mining (`US 51k t = 13.08%`) from un-tabulated `~90%` China sintered NdFeB magnet processing (`P5.03`). |
| `copper-supply` | Copper mine vs. refinery | `CL` **`23.03%`** / HHI **`1,036`** (`Other 13.04%`) | `CN` **`48.28%`** / HHI **`2,532`** (`Other 7.24%`) | `57%` refined (`2025e`) | Dispersed Andean/DRC mining vs. concentrated China smelting/refining. Added to US 2025 Critical Minerals List. |
| `japan-wafers-photoresists` | **Upstream feedstocks ONLY** (Fluorspar / Si metal) | `CN` **`58.62%`** / HHI **`3,889`** (`Other 1.95%`) | `CN` **`86.96%`** / HHI **`7,589`** (`Other 1%`, excl. US `W`) | `100%` Fluorspar; `>50%` Si metal | Upstream mineral feedstocks (HF fluorspar & metallurgical Si) — **distinct** from Japanese 11N prime wafer & EUV resist monopolies. |
| `spruce-pine-quartz` | Ground high-purity quartz | `null` (no world table) | `null` (no world table) | `NA` (US salient only) | Reports US `Sold or used = 100,000 t` (`USD 500–12,000/t`) only; honest `null` rather than substituting non-USGS figures. |

USGS `T4` (`Country_Export_Control.csv`, effective Jan 2026) documents **14 Chinese export-licensing regimes** covering gallium (`2023`), germanium (`2023`), graphite (`2023`), antimony (`2024`), rare earths (`2025`), indium (`2025`), tungsten (`2025`), bismuth (`2025`), molybdenum (`2025`), tellurium (`2025`), synthesized diamond (`2025`), and silver (`2026`).

---

## 5. Four Steelmanned Counter-Evidence Pillars & Bidirectional Falsification

Naive narratives declaring *"science is dying, AI failed Solow Paradox 2.0, and China owns every AI atom"* fail four peer-reviewed empirical tests:

1. **CD-Index Measurement-Bias Audits (`2023–2026`, `8/8` Wave 2 OpenAlex `CC0` Citations Synced)**: Raw Park *Nature* 2023 `CD5` drops (`1,439` cites, `437/yr`; anchoring Scannell 2012 `2,585` & Bloom 2020 `1,537`) cannot be read as pure innovation collapse. Macher, Rutzer & Weder (*Research Policy* 2024, `arXiv:2306.10774`, `61` cites) show pre-1976 citation left-truncation drives roughly `88%` of the apparent `1980–2010` USPTO patent `CD5` decline; Holst et al. (`arXiv:2402.14583`, `40` cites; `arXiv:2612.11597`, `0` cites) document dataset artefacts including zero-reference `CD5 = 1` patents and systematic reference-count confounding (*"The disruption index measures reference counts, not breakthroughs"*); Petersen, Arroyave & Pammolli (`arXiv:2406.15311`, `42` cites) show citation inflation confounding; and Macher et al. (`arXiv:2603.17881`, `1` cite) demonstrate cross-country citation bias.
2. **GPT J-Curve & Post-2019 BLS TFP Rebound**: General-purpose technologies exhibit decades-long intangible reorganization lags (e.g., electrification and `1973–1990` computer lag at `+0.4%/yr`). U.S. BLS `XG` TFP for `2019–2025` already runs at **`+1.1%/yr`** — nearly double `2007–2019`'s `+0.6%/yr` and equal to the `1948–2025` long-run average — alongside `OPHNFB` reaching `122.317` in `2026-Q3`, even before mature agentic AI diffusion.
3. **FDA `2026` All-Time Approval Peak & Modality Complexity**: Far from terminal exhaustion, CDER hit **`61` novel approvals** through `Dec 18, 2026`, surpassing prior peaks (`59` in `1996` and `2018`). Higher clinical trial costs per dollar (`Eroom's Law`) partly reflect tougher safety hurdles, higher standards of care, and biologic/orphan complexity (`279` BLAs across `1985–2025`, `16`–`17`/yr recently vs. `2`/yr in `1990`).
4. **Critical-Mineral Diversification, Scrap & Substitution Headroom**: U.S. rare-earth mine share climbed to `51,000 / 390,000 = 13.08%` (`2025e`), the U.S. is a net helium exporter (`81M m3`), urban scrap supplies roughly `30%` of U.S. copper demand (`copper-supply`), and grain-boundary-diffusion magnets reduce heavy-REE intensity — though midstream refining (`Gallium 99.01%`, `Copper 48.28%`, `NdFeB ~90%`) remains the binding near-term geopolitical bottleneck.

### Bidirectional Falsification Thresholds (`2027–2035`)
- **AI Solow-Paradox Confirmed (`Bear`)**: U.S. BLS `XG` 5-year rolling TFP CAGR falls `<= 0.6%/yr` through `2031` despite sustained hyperscaler CapEx `>= 2%` GDP, AND FDA CDER 5-year mean novel approvals drop `< 40/yr`.
- **AI Productivity Breakout (`Bull`)**: U.S. BLS `XG` TFP CAGR exceeds **`>= 1.8%/yr`** over `2026–2032` (matching or beating `1948–1973` Golden Age), OR non-Chinese gallium + heavy-REE refining exceeds `>= 25%` global share by `2030` eliminating midstream `HHI > 5,000` Chokepoints.
