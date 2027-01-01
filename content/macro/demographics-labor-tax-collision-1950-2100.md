# Demographics & Labor-Tax Collision (1950–2100) — UN WPP 2024 × OECD Revenue Statistics `S13`

- **Step**: `P7.02` (`[DATA]`, Ring 3 / Paper IV, cross-linked to Rings 2 & 2B)
- **Date**: `2026-12-29`
- **Canonical Panel**: `data/history/demographics-fiscal.jsonl` (`6,554` rows across `44` entities: `40` sovereign economies = strict superset of `P7.01`'s `30` economies plus `10` EU-East & Global South anchors, alongside `4` official non-synthetic macro-blocs: `EU`, `SSA`, `GLOBAL`, `OECD`; incl. `+1,208` Wave 1 UN WPP rows adding `AE, IL, RU, SA, SG, TR, TW, UA` for `26/26` `100%` demographic coverage in View `#66`)
- **SQLite View**: `v_demographics_fiscal_stress` (View `#62`, `66` SQL views / `67` JSON exports incl. `summary.json`)
- **Provenance**: `5` `src-p702-*` + `2` Wave 1 OECD `S13` tax `src-p7w1-*` + `1` Red-Team R2 `src-p7r2-oecd-rsglobal-v2-1-s13-ukr` `structured_digest_only` records (`100.0%` local `.md`; `CC-BY-3.0-IGO` / `CC-BY-4.0`, real HTTP-`200` SHA-256 hashes; `dup_urls = 4` unchanged)
- **Scope Note**: Strictly academic economic research anchored in official public releases (`UN DESA`, `OECD`, `World Bank`). Non-investment-advice.

---

## 1. Executive Summary

Pairing **UN World Population Prospects 2024 (Medium Variant, `1950–2100`)** with **OECD SDMX Revenue Statistics (`S13` General Government, `1965–2025`, `DF_RSOECD v2.0` + `DF_RSGLOBAL v2.1`)** reveals two structural asymmetries shaping the `2026–2040+` AI transition:

1. **Extreme Working-Age Divergence Across Major AI Powers vs. the Global South**: Between `2025` and `2040`/`2050`/`2100`, prime-age-bracket (`15–64`) headcounts contract sharply in **South Korea (`-20.3%` / `-34.0%` / `-71.9%`, peaking at `OADR = 113.71` in `2083`)**, **China (`-12.9%` / `-24.5%` / `-70.3%`)**, **Japan (`-15.9%` / `-25.5%` / `-45.7%`)**, **Germany (`-11.3%` / `-15.6%` / `-25.5%`)**, and **EU-27 (`-10.1%` / `-17.1%` / `-34.0%`)**, while the **United States continues growing modestly (`+2.5%` / `+3.7%` / `+7.5%`)** and **Sub-Saharan Africa expands dramatically (`+48.4%` / `+83.6%` / `+203.7%`)**.
2. **Definitional Sensitivity of the `60–75%` OECD Labor-Tax Prior**: Under canonical **General Government (`S13`) narrow direct labor taxation (`T_1100` PIT + `T_2000` SSC + `T_3000` Payroll)**, the official 38-country unweighted average (`OECD_REP`, `2024`) stands at **`51.07%`** (`PIT 24.02% + SSC 25.68% + Payroll 1.36%`) — only **`3 / 23`** sampled OECD economies clear `>= 60%` (`DE 66.02%`, `US 63.05%`, `SE 61.49%`). By contrast, adding **`VAT` (`T_5111`)** lifts `OECD_REP 2024` to **`71.42%`** and places **`22 / 23`** sampled OECD economies cleanly inside **`60%–85%`** (sole outlier below `60%`: `AU 58.05%`). Adding all Goods & Services (`T_5000`) brings `OECD_REP 2024` to **`82.01%`** (up to `DE 91.71%`). The `60–75%` heuristic holds as a **direct-labor + VAT** or **central/federal-only** benchmark (compare U.S. federal-only MTS Table 4 at `84.14%–86.19%` in `P4.23`), not as `S13` narrow direct labor alone.

---

## 2. Working-Age (`15–64`) & Old-Age Dependency (`OADR`) Trajectories (`1950–2100`)

All figures come directly from `v_demographics_fiscal_stress` (`UN WPP 2024` `Age5GroupSex_Medium` + `Demographic_Indicators_Medium`). Years `<= 2023` are tagged `historical_estimate`; years `>= 2024` are tagged `wpp2024_medium_projection`. Headcounts are rounded to millions (`M`) and `%Δ` measures change relative to `2025` (`wa_pop_index_2025_100 - 100`).

| Entity | 1950 `15–64` (M / % / OADR) | 2000 `15–64` (M / % / OADR) | 2025 `15–64` (M / % / OADR / TFR) | 2040 `15–64` (M / `%Δ vs '25` / OADR) | 2050 `15–64` (M / `%Δ vs '25` / OADR) | 2100 `15–64` (M / `%Δ vs '25` / OADR) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **US** | `100M` / `64.73%` / `12.32` | `188M` / `66.65%` / `18.28` | `224M` / `64.51%` / `28.50` / `1.62` | `230M` / `+2.5%` / `35.53` | `232M` / `+3.7%` / `37.90` | `241M` / `+7.5%` / `49.68` |
| **CN** | `327M` / `60.17%` / `8.38` | `869M` / `68.44%` / `10.25` | `987M` / `69.68%` / `21.40` / `1.02` | `859M` / `-12.9%` / `41.59` | `745M` / `-24.5%` / `52.29` | `293M` / `-70.3%` / `98.90` |
| **DE** | `47M` / `66.95%` / `13.41` | `56M` / `67.89%` / `24.25` | `52M` / `62.41%` / `37.98` / `1.46` | `47M` / `-11.3%` / `51.27` | `44M` / `-15.6%` / `53.51` | `39M` / `-25.5%` / `56.56` |
| **JP** | `52M` / `59.88%` / `8.18` | `87M` / `68.18%` / `25.58` | `72M` / `58.77%` / `51.04` / `1.23` | `61M` / `-15.9%` / `65.19` | `54M` / `-25.5%` / `73.10` | `39M` / `-45.7%` / `73.22` |
| **KR** | `11M` / `54.41%` / `5.04` | `34M` / `71.93%` / `9.86` | `36M` / `69.47%` / `29.27` / `0.75` | `29M` / `-20.3%` / `57.89` | `24M` / `-34.0%` / `75.61` | `10M` / `-71.9%` / `97.92` |
| **EU** | `216M` / `65.81%` / `12.81` | `288M` / `67.40%` / `23.28` | `284M` / `63.36%` / `35.42` / `1.42` | `256M` / `-10.1%` / `48.41` | `236M` / `-17.1%` / `54.97` | `188M` / `-34.0%` / `61.50` |
| **IN** | `204M` / `58.97%` / `5.26` | `635M` / `60.04%` / `7.35` | `1,002M` / `68.43%` / `10.78` / `1.94` | `1,118M` / `+11.6%` / `16.25` | `1,134M` / `+13.2%` / `21.75` | `848M` / `-15.3%` / `53.06` |
| **BR** | `29M` / `55.09%` / `4.32` | `113M` / `64.96%` / `7.93` | `147M` / `69.13%` / `16.61` / `1.60` | `146M` / `-0.9%` / `26.62` | `137M` / `-7.1%` / `35.81` | `88M` / `-39.9%` / `62.05` |
| **ID** | `39M` / `57.06%` / `3.06` | `139M` / `64.18%` / `7.81` | `195M` / `68.21%` / `11.06` / `2.10` | `210M` / `+7.8%` / `17.99` | `211M` / `+8.1%` / `23.05` | `175M` / `-10.1%` / `43.53` |
| **NG** | `21M` / `55.28%` / `5.42` | `67M` / `53.23%` / `5.71` | `134M` / `56.41%` / `5.44` / `4.30` | `193M` / `+44.2%` / `5.97` | `232M` / `+73.1%` / `7.03` | `321M` / `+139.8%` / `18.23` |
| **ET** | `9M` / `53.18%` / `5.66` | `33M` / `49.64%` / `5.27` | `78M` / `57.92%` / `5.69` / `3.81` | `117M` / `+48.7%` / `7.21` | `145M` / `+85.3%` / `8.29` | `233M` / `+197.0%` / `27.41` |
| **SSA** | `97M` / `54.71%` / `6.12` | `343M` / `52.38%` / `5.74` | `718M` / `56.41%` / `5.74` / `4.18` | `1,066M` / `+48.4%` / `6.60` | `1,319M` / `+83.6%` / `7.80` | `2,182M` / `+203.7%` / `21.11` |
| **GLOBAL** | `1,499M` / `60.13%` / `8.43` | `3,875M` / `62.78%` / `10.89` | `5,366M` / `65.19%` / `15.97` / `2.24` | `5,916M` / `+10.2%` / `22.22` | `6,117M` / `+14.0%` / `25.80` | `6,064M` / `+13.0%` / `40.16` |

- **Peak Old-Age Dependency Ratio (`OADR`)**: **`KR 2083` reaches `113.71`** (`42.88%` working-age share, `TFR = 1.23`), meaning `1.14` retirees (`65+`) per working-age resident (`15–64`). Passing `OADR` uncapped (`[0, 150]` in Pass `4ay`) prevents distorting East Asian peak trajectories (`KR 2079–2086` all exceed `110`).
- **Median Age Shift (`2025 → 2050 → 2100`)**: `KR 45.6 → 56.7 → 59.8`, `CN 40.1 → 52.1 → 60.7`, `JP 49.8 → 52.8 → 53.0`, `DE 45.5 → 47.9 → 47.4`, `US 38.5 → 41.9 → 45.3`, `IN 28.8 → 38.3 → 47.8`, `SSA 18.4 → 23.4 → 34.3`.

### Wave 1 Spine Addendum: `8` Additional Entities (`2025 → 2040 / 2050 / 2100`, `+1,208` UN WPP Rows)

| Entity | 2025 `15–64` (M / % / OADR / TFR) | 2040 `15–64` (M / `%Δ vs '25` / OADR) | 2050 `15–64` (M / `%Δ vs '25` / OADR) | 2100 `15–64` (M / `%Δ vs '25` / OADR) |
| :--- | :--- | :--- | :--- | :--- |
| **TW** | `15.82M` / `68.44%` / `29.31` / `0.86` | `12.85M` / `-18.74%` / `52.14` | `10.30M` / `-34.87%` / `73.08` | `4.84M` / `-69.38%` / `86.54` |
| **UA** | `26.25M` / `67.33%` / `28.18` / `1.00` | `23.27M` / `-11.33%` / `36.56` | `19.43M` / `-25.97%` / `47.82` | `7.56M` / `-71.19%` / `83.90` |
| **SG** | `4.35M` / `74.10%` / `19.18` / `0.96` | `4.14M` / `-4.75%` / `32.05` | `3.90M` / `-10.35%` / `41.72` | `2.05M` / `-52.93%` / `82.55` |
| **RU** | `93.86M` / `65.18%` / `27.30` / `1.46` | `89.67M` / `-4.46%` / `32.84` | `82.37M` / `-12.24%` / `39.40` | `74.72M` / `-20.39%` / `45.07` |
| **TR** | `59.98M` / `68.41%` / `15.45` / `1.62` | `61.31M` / `+2.22%` / `24.75` | `57.44M` / `-4.24%` / `35.18` | `33.47M` / `-44.20%` / `73.80` |
| **IL** | `5.72M` / `60.14%` / `21.10` / `2.75` | `7.13M` / `+24.62%` / `23.47` | `7.95M` / `+38.97%` / `25.88` | `11.59M` / `+102.54%` / `40.78` |
| **SA** | `25.34M` / `73.32%` / `4.17` / `2.29` | `31.09M` / `+22.65%` / `7.31` | `34.21M` / `+34.97%` / `11.43` | `46.83M` / `+84.79%` / `25.40` |
| **AE** | `9.33M` / `82.23%` / `2.18` / `1.21` | `10.88M` / `+16.63%` / `3.36` | `12.26M` / `+31.40%` / `2.60` | `18.32M` / `+96.38%` / `16.30` |

---

## 3. OECD `S13` Revenue Decomposition vs. the `60–75%` Labor-Tax Prior & `P7.01` Sovereign Debt Cross-Join

All tax shares are **`S13` General Government (`%` of total tax revenue, `PT_OTR_SECTOR`)** strictly capped at **`year <= 2025`** (`0` tax projections post-`2025`). Narrow direct labor = `PIT (T_1100) + SSC (T_2000) + Payroll (T_3000)`. `Tax/GDP` uses `PT_B1GQ` (`_T`). Sovereign debt & fiscal headroom join live from **`P7.01` `v_sovereign_macro_headroom` (`2026` WEO/FM estimates)**.

| Entity | Tax Yr | Narrow Labor | PIT | SSC | Payroll | CIT | G&S (`T_5000`) | VAT (`T_5111`) | Narrow + VAT | Broad (`Narrow+G&S`) | Labor / CIT | Tax / GDP | `2026` Debt / GDP | `2026` Headroom Gap |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DE** | `2025` | **`66.02%`** | `25.92%` | `40.10%` | `0.00%` | `5.56%` | `25.69%` | `17.87%` | `83.88%` | `91.71%` | `11.87×` | `38.95%` | `64.60%` | `-2.78%` |
| **US** | `2025` | **`63.05%`** | `39.96%` | `23.01%` | `0.08%` | `8.39%` | `17.74%` | `0.00%` | `63.05%` | `80.78%` | `7.51×` | `26.23%` | `126.80%` | `-3.23%` |
| **SE** | `2025` | **`61.49%`** | `26.53%` | `22.01%` | `12.95%` | `9.39%` | `26.94%` | `21.53%` | `83.02%` | `88.43%` | `6.55×` | `40.61%` | `35.10%` | `-2.11%` |
| **BE** | `2025` | `59.40%` | `28.33%` | `31.06%` | `0.00%` | `9.84%` | `23.21%` | `14.61%` | `74.00%` | `82.61%` | `6.03×` | `41.63%` | `109.80%` | `-2.39%` |
| **FR** | `2025` | `59.37%` | `21.40%` | `33.45%` | `4.52%` | `5.65%` | `25.02%` | `15.74%` | `75.11%` | `84.39%` | `10.52×` | `44.24%` | `118.50%` | `-4.23%` |
| **ES** | `2025` | `59.14%` | `25.19%` | `33.96%` | `0.00%` | `8.42%` | `26.32%` | `18.02%` | `77.16%` | `85.46%` | `7.02×` | `37.65%` | `97.60%` | `+2.27%` |
| **FI** | `2025` | `59.08%` | `30.70%` | `28.38%` | `0.00%` | `5.92%` | `31.51%` | `22.71%` | `81.79%` | `90.59%` | `9.98×` | `42.37%` | `90.60%` | `-2.96%` |
| **DK** | `2025` | `56.75%` | `55.92%` | `0.16%` | `0.67%` | `8.66%` | `27.55%` | `20.56%` | `77.31%` | `84.30%` | `6.55×` | `43.72%` | `26.40%` | `+1.36%` |
| **IT** | `2025` | `56.60%` | `25.82%` | `30.78%` | `0.00%` | `6.23%` | `26.74%` | `15.40%` | `72.00%` | `83.35%` | `9.09×` | `43.11%` | `137.90%` | `+1.31%` |
| **JP** | `2024` | `56.13%` | `17.09%` | `39.03%` | `0.00%` | `15.05%` | `20.64%` | `15.29%` | `71.42%` | `76.77%` | `3.73×` | `32.37%` | `199.40%` | `-0.97%` |
| **NL** | `2025` | `56.10%` | `23.93%` | `32.16%` | `0.00%` | `11.58%` | `28.22%` | `18.29%` | `74.38%` | `84.31%` | `4.84×` | `38.87%` | `45.40%` | `-1.48%` |
| **CA** | `2025` | `54.62%` | `37.38%` | `14.98%` | `2.27%` | `13.25%` | `21.17%` | `13.74%` | `68.36%` | `75.79%` | `4.12×` | `33.69%` | `115.60%` | `-2.16%` |
| **CH** | `2025` | `54.47%` | `30.64%` | `23.83%` | `0.00%` | `12.65%` | `20.07%` | `11.72%` | `66.19%` | `74.54%` | `4.31×` | `27.38%` | `38.30%` | `+0.60%` |
| **PL** | `2025` | `53.47%` | `14.30%` | `39.17%` | `null` | `6.38%` | `32.90%` | `22.91%` | `76.38%` | `86.37%` | `8.38×` | `36.79%` | `66.60%` | `-3.83%` |
| **OECD** (`OECD_REP`) | `2024` | **`51.07%`** | `24.02%` | `25.68%` | `1.36%` | `11.40%` | `30.95%` | `20.35%` | **`71.42%`** | **`82.01%`** | `4.48×` | `33.89%` | — | — |
| **GB** | `2025` | `50.91%` | `31.77%` | `18.74%` | `0.41%` | `9.43%` | `28.75%` | `20.02%` | `70.94%` | `79.67%` | `5.40×` | `34.65%` | `102.00%` | `-1.39%` |
| **KR** | `2025` | `50.09%` | `20.73%` | `29.04%` | `0.33%` | `13.67%` | `22.48%` | `15.20%` | `65.29%` | `72.58%` | `3.66×` | `26.18%` | `47.30%` | `-0.10%` |
| **NO** | `2025` | `49.86%` | `26.17%` | `23.55%` | `0.14%` | `22.58%` | `24.38%` | `18.81%` | `68.67%` | `74.25%` | `2.21×` | `38.64%` | `40.00%` | `+8.92%` |
| **PT** | `2025` | `48.09%` | `17.67%` | `30.41%` | `0.00%` | `9.76%` | `37.82%` | `25.96%` | `74.04%` | `85.91%` | `4.93×` | `35.42%` | `85.10%` | `+3.37%` |
| **AU** | `2024` | `46.71%` | `41.51%` | `0.00%` | `5.20%` | `20.16%` | `23.02%` | `11.34%` | `58.05%` | `69.73%` | `2.32×` | `30.09%` | `52.60%` | `-1.72%` |
| **IE** | `2025` | `45.86%` | `29.46%` | `15.46%` | `0.94%` | `24.86%` | `24.82%` | `17.41%` | `63.27%` | `70.68%` | `1.84×` | `21.99%` | `33.50%` | `+1.40%` |
| **VN** | `2024` | `39.39%` | `9.42%` | `29.97%` | `0.00%` | `20.47%` | `39.94%` | `24.73%` | `64.12%` | `79.33%` | `1.92×` | `17.18%` | — | — |
| **CN** | `2024` | `39.05%` | `5.52%` | `33.53%` | `0.00%` | `15.54%` | `37.04%` | `24.97%` | `64.02%` | `76.09%` | `2.51×` | `19.51%` | `104.40%` | `null` |
| **ZA** | `2024` | `38.06%` | `35.58%` | `1.27%` | `1.20%` | `15.67%` | `38.28%` | `22.68%` | `60.74%` | `76.34%` | `2.43×` | `27.08%` | — | — |
| **MX** | `2025` | `37.94%` | `21.25%` | `13.46%` | `3.23%` | `20.58%` | `36.20%` | `22.38%` | `60.32%` | `74.14%` | `1.84×` | `19.00%` | — | — |
| **BR** | `2024` | `35.35%` | `9.65%` | `24.01%` | `1.68%` | `11.01%` | `42.70%` | `20.26%` | `55.60%` | `78.05%` | `3.21×` | `33.68%` | — | — |
| **PH** | `2024` | `32.65%` | `17.49%` | `15.16%` | `0.00%` | `15.95%` | `41.95%` | `25.09%` | `57.74%` | `74.60%` | `2.05×` | `18.10%` | — | — |
| **EG** | `2025` | `26.66%` | `15.95%` | `10.72%` | `0.00%` | `31.05%` | `40.90%` | `25.98%` | `52.64%` | `67.56%` | `0.86×` | `13.24%` | — | — |
| **ID** | `2024` | `13.57%` | `9.30%` | `4.28%` | `0.00%` | `31.22%` | `43.07%` | `30.86%` | `44.43%` | `56.64%` | `0.43×` | `11.84%` | — | — |
| **NG** | `2025` | `12.19%` | `6.20%` | `5.98%` | `0.00%` | `44.33%` | `37.14%` | `20.05%` | `32.24%` | `49.33%` | `0.27×` | `9.69%` | — | — |
| **BD** | `2024` | `8.21%` | `8.21%` | `0.00%` | `0.00%` | `26.02%` | `64.67%` | `37.08%` | `45.30%` | `72.89%` | `0.32×` | `6.72%` | — | — |
| **TR** *(W1)* | `2025` | `46.16%` | `18.17%` | `27.99%` | `0.00%` | `7.90%` | `41.66%` | `21.18%` | `67.34%` | `87.82%` | `5.84×` | `24.48%` | `22.50%` | `null` |
| **IL** *(W1)* | `2025` | `40.26%` | `21.34%` | `15.89%` | `3.03%` | `13.24%` | `32.51%` | `22.64%` | `62.90%` | `72.77%` | `3.04×` | `32.99%` | `68.80%` | `-1.51%` |
| **SG** *(W1)* | `2024` | `18.35%` | `18.35%` | `0.00%` | `0.00%` | `30.39%` | `28.04%` | `19.30%` | `37.64%` | `46.38%` | `0.60×` | `13.42%` | `166.40%` | `null` |
| **UA** *(R2 `D2`)* | `2025` | `46.51%` | `25.33%` | `21.17%` | `0.00%` | `9.86%` | `41.78%` | `27.13%` | `73.64%` | `88.29%` | `4.72×` | `35.03%` | `111.80%` | `null` |

**Note on `P7.01` Triple-Collision Sovereigns**: Among major AI/macro powers, **France (`118.50%` debt, `-4.23%` headroom, `59.37%` narrow / `75.11%` narrow+VAT, `EU -10.1%` working-age)**, **United States (`126.80%` debt, `-3.23%` headroom, `63.05%` narrow, `+2.5%` working-age)**, **Japan (`199.40%` debt, `-0.97%` headroom, `56.13%` narrow / `71.42%` narrow+VAT, `-15.9%` working-age)**, and **China (`104.40%` debt, `39.05%` narrow / `64.02%` narrow+VAT, `19.51%` Tax/GDP, `-12.9%` working-age)** combine acute fiscal rigidity with heavy labor/consumption tax reliance. `CN` `2026` headroom is honestly `null` because FRED `IRLTLT01CNM156N` returns HTTP `404` (`P7.01`).

---

## 4. Methodological Integrity, Quarantines & Independent Triangulation

- **UN WPP 2024 Internal Parity & Multi-Member Gzip**: `WPP2024_PopulationByAge5GroupSex_Medium.csv.gz` (`29,948,947` B) and `WPP2024_Demographic_Indicators_Medium.csv.gz` (`16,557,272` B) are multi-member gzip files where `Bun.gunzipSync` silently truncates after member #1 (`634` B); `un-oecd.ts` decompresses strictly via `node:zlib.gunzipSync` and strips UTF-8 BOM `\uFEFF`. Across all **`6,493` entity-years (`43` WPP entities × `151` years, incl. `+1,208` Wave 1 rows + `61` `OECD_REP` = `6,554`)**, `bracket_mismatches = 0` (`21` 5-year brackets everywhere) and max `Age5`-vs-`TPopulation1July` relative diff is **`0.0002%`** (`IE:1971`).
- **World Bank `source=40` Independent Triangulation (`lastupdated 2026-07-01`)**: Comparing `SP.POP.1564.TO.ZS` (`2025–2050`) against `UN WPP 2024` yields **`0.000071 pp`** max absolute diff across **`832` sovereign country-years** (`32` countries; max at `IE:2026`, `65.8153%` vs. `65.815371%`) — confirming exact 4-decimal identity. Including the `3` regional blocs (`910` matched rows), max diff is **`0.034911 pp`** (`SSA:2031`, `58.1569%` vs. `58.121989%`), reflecting minor World Bank vs. UN DESA Sub-Saharan Africa geographic-boundary differences. Reconciles closely with `P5.08`'s earlier `SP.POP.1564.TO` `2025–2040` working-age deltas (`US +1.98%` vs. `+2.5%`, `EU -10.38%` vs. `-10.1%`, `DE -11.09%` vs. `-11.3%`, `CN -13.23%` vs. `-12.9%`, `JP -16.49%` vs. `-15.9%`, `KR -20.95%` vs. `-20.3%`).
- **OECD `UNIT_MEASURE` Separation & Quarantine Log (`1,588` valid narrow-labor rows; `1,652` Tax/GDP rows post-Wave-1 `IL/TR/SG` and R2 `D2` `UA` `2012–2025` [`+14` yrs, `2024`: `43.90%` narrow / `72.38%` narrow+VAT / `86.45%` broad / `33.66%` Tax/GDP] additions; `0` post-`2025` leaks)**:
  - `PT_OTR_SECTOR` (`%` total tax revenue) and `PT_B1GQ` (`_T` Tax/GDP) are strictly separated.
  - **`CHN 2007–2018` (`12` rows) + `OECD_REP 2025` (`1` row) = `13` `missing_pit_tax_only` rows quarantined**: Live byte inspection of `DF_RSGLOBAL v2.1` revealed that `CHN 2007–2018` emits **empty `PT_OTR_SECTOR` cells** (`,,`) and omits `T_2000` SSC prior to `2019` (while populating `PT_B1GQ`, e.g., `2015`: `T_1100 = 1.23%` GDP, `T_1200 = 3.86%` GDP, `T_5000 = 10.20%` GDP, `_T = 17.78%` GDP). Quarantining prevents splicing non-SSC China onto `2019–2024` SSC-included China (`32.30% → 39.05%`), while preserving `tax_to_gdp_pct`.
  - **`T_1300 > 15%` Unallocable Income Tax Quarantine (`51` rows)**: `ID` `1997–2001` (`5` rows, max `54.53%`), `MX` `1980–2001` (`22` rows, max `36.97%`), and `PT` `1965–1988` (`24` rows, max `25.76%`) pool PIT and CIT in `T_1300`; narrow labor and broad shares are nulled while `tax_to_gdp_pct` and `unallocable_income_tax_share_pct` remain preserved.
  - **Honest Absences**: `AE`, `ET`, `IN`, `RU`, `SA`, `TW`, `EU`, `SSA`, and `GLOBAL` (`9` entities total) carry `0` OECD tax rows (`ARE`, `ETH`, `IND`, `RUS`, `SAU`, and `TWN` are confirmed absent across all `DF_RSOECD v2.0` / `DF_RSGLOBAL v2.1` sectors). `JP` and `AU` stop at `2024` for category breakdowns (`OECD_REP 2025` reports only `Tax/GDP = 34.17%`).

---

## 5. Steelmanned Counter-Evidence (4 Pillars Against Simplistic "Demographic-Tax Wall" Determinism)

1. **`60–75%` Labor-Tax Definition Sensitivity**: Claiming "all OECD governments collect `60–75%` from income and payroll taxes" overstates narrow `S13` General Government direct wage taxation (`OECD_REP 2024 = 51.07%`; only `3 / 23` sampled OECD members exceed `60%`). However, under **`narrow + VAT` (`OECD_REP 71.42%`, `22 / 23` in `60%–85%`)** or **federal-only U.S. MTS (`84.14%–86.19%`)**, household labor and consumption bases dominate public finance — meaning white-collar *and* consumption compression still transmit strongly into sovereign revenues.
2. **Non-Monolithic Global South (Weak Tax Capacity & Early Aging)**: Treating "the Global South" as a uniform young replacement pool fails empirically. **Brazil already shrinks `-7.1%` by `2050` (`-39.9%` by `2100`)**, **India peaks mid-century and shrinks `-15.3%` by `2100`**, and **Indonesia shrinks `-10.1%` by `2100`**. Massive post-`2050` labor growth concentrates heavily in **Sub-Saharan Africa (`+203.7%`)**, yet comparable emerging economies (`BD 6.72%`, `NG 9.69%`, `ID 11.84%`, `EG 13.24%` `Tax/GDP`) exhibit narrow formal tax capacity and cannot automatically absorb global pension liabilities or high-skill AI/robotics deficits.
3. **Tax-Base Broadening, Resource/CIT Rents & Productivity Offsets**: High aging need not imply automatic insolvency if governments shift tax bases or sustain labor participation and productivity. **Norway (`22.58%` CIT/petroleum, `labor/CIT = 2.21×`, `+8.92%` headroom)**, **Ireland (`24.86%` CIT, `1.84×`, `+1.40%` headroom)**, and **Australia (`20.16%` CIT, `2.32×`, `narrow+VAT = 58.05%`)** demonstrate that non-wage corporate, resource, and capital bases materially dilute labor-tax exposure. Older-worker participation, VAT rate adjustments, and AI/robotics TFP gains could offset part of the `10%–20%` `2025–2040` working-age contraction in `DE`, `JP`, `KR`, and `CN`.
4. **UN Medium-Variant Projection Uncertainty (`2050–2100`)**: Every row from `2024` onward is a deterministic **Medium-variant** projection (`TFR` reverting slowly upward toward `~1.3–1.7` in low-fertility economies). Policy shocks, automation-induced fertility shifts, or cross-border migration can swing `2100` working-age headcounts substantially in both directions; the `2025–2040` window carries much tighter cohort momentum because nearly all `2040` workers are already born.

---

## 6. Bidirectional Falsification Criteria

- **Bull / Resilience Falsification**: Refuted as an acute fiscal-collision regime if major aging economies (`DE`, `FR`, `JP`, `KR`, `IT`, `US`) keep total `Tax/GDP` within `+-2 pp` of `2025` baselines through `2040` while either (a) raising `CIT` + capital/land/resource shares above `30%` of `S13` revenue without capital flight, or (b) delivering sustained per-worker productivity growth offsetting `15–64` headcount shrinkage so `fiscal_headroom_gap_pct >= 0`.
- **Bear / Collision Confirmation**: Strengthened if `S13` direct labor (`T_1100 + T_2000 + T_3000`) plus `VAT` declines by `>= 5%` of total revenue over `5` years in `>= 2` G7 economies alongside `OADR` crossing `>= 50` in `DE`/`CN`/`KR` and negative `fiscal_headroom_gap_pct < -3%`.
