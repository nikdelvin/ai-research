# Sovereign Debt, Interest Burden & Fiscal Headroom (1870–2026): Contrasting 1999 vs. 2026

> **Academic Research Notice**: This dossier is strictly academic macroeconomic research anchored in public historical archives (`JST Macrohistory R6`, `Maddison Project Database 2023`, `IMF DataMapper FPP/GDD/WEO/FM`, and `FRED`/`OECD`/`RBI`). It is **not** financial, legal, or investment advice.

- **Step / Ring / Paper**: `P7.01` · Ring `3` (`paper_4`, cross-coupled to Ring `2` `paper_3`)
- **Adapter & Sources**: Adapter `#52` (`jst-maddison-imf`, zero-auth, `0`-diff offline replay) · `9` fresh `structured_digest_only` `src-p701-*` sources (`100.0%` local `.md` post-Wave 2; all SHA-256 verified from HTTP `200` raw captures on `2026-12-29`)
- **Canonical Panel**: `data/history/sovereign-macro.jsonl` (`4,048` dense rows across `30` economies, `1870–2026`, incl. `+904` cached Wave 1 rows adding `AE, IL, PL, RU, SA, SG, TR, TW, UA` for `24/24` sovereign debt coverage in View `#66` plus R2 `D3` `SG 1990–2020` WEO debt backfill & R2 `D4` `IL`/`PL` `2025–2026` FRED OECD 10Y yields; `0` post-`2026` forecasts; `525` IMF `2027–2031` projection cells excluded)
- **Analytical SQL View**: `#61` `v_sovereign_macro_headroom` (`66` SQL views / `67` JSON exports; zero pooled 30-country grand-mean row)

---

## 1. Executive Summary

Comparing the **1999 dot-com baseline** against the **2024–2026 AI CapEx and rate-reset window** reveals an asymmetric fiscal-headroom shift across major AI and semiconductor powers — **driven primarily by higher debt stocks and deeper primary deficits rather than historically unprecedented interest rates**:

- **United States (`US`)**: Gross public debt rose `2.15×` from `59.10%` of GDP (`1999`, `jst_r6`) to `122.32%` (`2024`, `imf_fpp`) and `126.80%` (`2026`, `imf_weo_oct2026`). Simultaneously, the primary balance swung **`-10.34 pp`** from a **`+5.42%`** surplus (`1999`) to **`-4.92%`** (`2026`), collapsing Blanchard fiscal headroom (`pb - pb*`) by **`-9.41 pp`** (`+6.18%` → **`-3.23%`**).
- **China (`CN`)**: Gross public debt expanded `4.83×` from `21.61%` (`1999`) to `88.32%` (`2024`) and **`104.40%`** (`2026`), while the primary balance widened to **`-6.94%`** of GDP (`2026`). Net interest remains muted (`1.10%` in `2026`), yet `2025–2026` real 10Y yields remain **honest `null`** because FRED `IRLTLT01CNM156N` returns HTTP `404` (3-month interbank rates are never substituted).
- **France (`FR`) & United Kingdom (`GB`)**: `FR` debt rose from `60.50%` to `118.50%` (headroom **`+0.74%` → `-4.23%`**); `GB` debt rose `2.59×` from `39.43%` to `102.00%` (headroom **`+3.46%` → `-1.39%`**).
- **Japan (`JP`)**: Gross debt climbed from `129.03%` (`1999`) to `236.66%` (`2024`, `imf_fpp`), then appears at `199.40%` (`2026`, `imf_weo_oct2026`) following the **October 2026 WEO downward benchmark revision** (`2024` Japan: `213.6%` WEO vs. `236.7%` Dec 2025 FPP). Crucially, Japan's 10Y nominal yield averaged **`2.61%`** across 11 months of `2026` (`2.64%` in Nov `2026`), flipping Japan's Fisher real 10Y yield positive (**`+0.60%`**) for the first time since the `2024` (`-1.85%`) and `2025` (`-1.60%`) negative-real-rate regime.
- **Sharp Fiscal Divergence (Counter-Baseline)**: Germany (`DE` debt `60.14% → 64.60%`), South Korea (`KR` `47.30%` debt in `2026`, `0.27%` net interest), and net-creditor sovereigns (`NO` `-4.75%`, `DK` `-0.55%`, `CA` `-0.07%`, `CH` `-0.03%` net interest in `2026`) demonstrate that there is **no uniform global "sovereign debt wall."**

---

## 2. Benchmark Panel: 1999 vs. 2024 & 2026 (`v_sovereign_macro_headroom`)

All ratios are `% of GDP` except `r`, `g`, and `r - g` (percentage points, `pp`). Gross interest (`gi`, `FPP ie`) ends in `2024` and is never spliced into signed net interest (`ni`, `FM GGXONLB - GGXCNL`). `pb* = ((r - g) / (100 + g)) × d`; `Headroom = pb - pb*` (positive = debt-reducing; negative = debt-expanding). Rows for `2026` carry `observation_kind = 'preliminary_or_weo_estimate'`.

| Economy | Year | Debt `% GDP` (`debt_source_tag`) | Gross Int `gi` | Net Int `ni` | Primary Bal `pb` | Real 10Y `r` | Real Growth `g` | `r - g` | `pb*` | Headroom (`pb - pb*`) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **US** | 1999 | `59.10` (`jst_r6`) | `2.70` | `null` | `+5.42` | `+3.44` | `+4.79` | `-1.35` | `-0.76` | **`+6.18`** |
| **US** | 2024 | `122.32` (`imf_fpp`) | `3.95` | `3.19` | `-4.08` | `+1.26` | `+2.79` | `-1.54` | `-1.83` | `-2.25` |
| **US** | 2026 | `126.80` (`imf_weo_oct2026`) | `null` | `3.62` | `-4.92` | `+0.93`* | `+2.30` | `-1.37` | `-1.69` | **`-3.23`** |
| **CN** | 1999 | `21.61` (`imf_fpp`) | `0.65` | `0.65` | `-1.64` | `null` | `+7.68` | `null` | `null` | `null` |
| **CN** | 2024 | `88.32` (`imf_fpp`) | `0.95` | `0.95` | `-6.39` | `+2.02` | `+5.00` | `-2.98` | `-2.51` | `-3.88` |
| **CN** | 2026 | `104.40` (`imf_weo_oct2026`) | `null` | `1.10` | `-6.94` | `null`** | `+4.50` | `null` | `null` | `null` |
| **DE** | 1999 | `60.14` (`jst_r6`) | `3.17` | `2.79` | `+1.56` | `+3.88` | `+1.89` | `+1.99` | `+1.18` | `+0.38` |
| **DE** | 2024 | `63.89` (`imf_fpp`) | `1.06` | `0.80` | `-1.60` | `-0.16` | `-0.50` | `+0.34` | `+0.22` | `-1.82` |
| **DE** | 2026 | `64.60` (`imf_weo_oct2026`) | `null` | `0.94` | `-3.37` | `+0.37` | `+1.30` | `-0.93` | `-0.59` | `-2.78` |
| **JP** | 1999 | `129.03` (`jst_r6`) | `3.29` | `1.31` | `-3.46` | `+2.08` | `-0.33` | `+2.41` | `+3.13` | `-6.59` |
| **JP** | 2024 | `236.66` (`imf_fpp`) | `1.49` | `0.12` | `-0.04` | `-1.85` | `+0.10` | `-1.95` | `-4.61` | `+4.58` |
| **JP** | 2026 | `199.40` (`imf_weo_oct2026`) | `null` | `0.27` | `-1.17` | `+0.60` | `+0.70` | `-0.10` | `-0.20` | `-0.97` |
| **GB** | 1999 | `39.43` (`jst_r6`) | `2.83` | `1.70` | `+3.75` | `+3.76` | `+3.01` | `+0.75` | `+0.29` | `+3.46` |
| **GB** | 2024 | `101.29` (`imf_fpp`) | `2.84` | `2.02` | `-2.91` | `+1.59` | `+1.10` | `+0.49` | `+0.49` | `-3.41` |
| **GB** | 2026 | `102.00` (`imf_weo_oct2026`) | `null` | `2.63` | `-1.15` | `+1.54` | `+1.30` | `+0.24` | `+0.25` | `-1.39` |
| **FR** | 1999 | `60.50` (`jst_r6`) | `2.99` | `2.67` | `+1.18` | `+4.03` | `+3.28` | `+0.75` | `+0.44` | `+0.74` |
| **FR** | 2024 | `113.15` (`imf_fpp`) | `2.06` | `1.86` | `-3.71` | `+0.66` | `+1.10` | `-0.44` | `-0.50` | `-3.21` |
| **FR** | 2026 | `118.50` (`imf_weo_oct2026`) | `null` | `2.46` | `-2.90` | `+1.53` | `+0.40` | `+1.13` | `+1.34` | **`-4.23`** |
| **IT** | 1999 | `109.36` (`jst_r6`) | **`6.64`** | `6.10` | `+4.64` | `+3.08` | `+1.63` | `+1.45` | `+1.56` | `+3.08` |
| **IT** | 2024 | `135.33` (`imf_fpp`) | `3.89` | `3.61` | `+0.44` | `+2.62` | `+0.73` | `+1.89` | `+2.54` | `-2.10` |
| **IT** | 2026 | `137.90` (`imf_weo_oct2026`) | `null` | `3.90` | `+1.00` | `+0.57` | `+0.80` | `-0.23` | `-0.31` | `+1.31` |
| **CA** | 1999 | `91.37` (`jst_r6`) | **`7.64`** | `4.10` | `+9.25` | `+3.81` | `+5.16` | `-1.36` | `-1.18` | `+10.43` |
| **CA** | 2024 | `111.30` (`imf_fpp`) | `3.53` | `0.01` | `+1.52` | `+0.94` | `+1.55` | `-0.61` | `-0.67` | `+2.19` |
| **CA** | 2026 | `115.60` (`imf_weo_oct2026`) | `null` | **`-0.07`** | `-2.56` | `+0.76` | `+1.10` | `-0.34` | `-0.39` | `-2.16` |
| **KR** | 1999 | `14.63` (`imf_fpp`) | `0.96` | `null` | `+2.11` | `+7.78` | `+11.47` | `-3.69` | `-0.48` | `+2.59` |
| **KR** | 2024 | `44.77` (`imf_fpp`) | `1.03` | `0.30` | `+0.25` | `+0.83` | `+2.00` | `-1.18` | `-0.52` | `+0.76` |
| **KR** | 2026 | `47.30` (`imf_weo_oct2026`) | `null` | `0.27` | `-1.04` | `+1.26` | `+3.30` | `-2.04` | `-0.93` | `-0.10` |
| **IN** | 1999 | `71.27` (`imf_fpp`) | `5.53` | `3.83` | `-3.17` | `+5.55` | `+8.46` | `-2.91` | `-1.91` | `-1.26` |
| **IN** | 2024 | `81.29` (`imf_fpp`) | `5.11` | `4.89` | `-2.79` | `null` | `+6.49` | `null` | `null` | `null` |
| **IN** | 2026 | `83.10` (`imf_weo_oct2026`) | `null` | `5.34` | `-2.17` | `+1.87` | `+7.00` | `-5.13` | `-3.98` | `+1.81` |

*\*US `2026` Fisher real yield (`+0.93%`) deflates the 11-month `2026` `GS10` mean (`4.57%`) by WEO Oct 2026 `PCPIPCH` (`3.6%`). Independent spot market-priced 10Y TIPS real yield (`DFII10`, `2026-12-24`) stands at **`2.87%`** — a **`+1.94 pp`** forward-expectations wedge reflecting `Oct–Nov 2026` nominal yields at `5.13% / 4.97%` and lower expected 10Y inflation.*
*\*\*China `2025–2026` `real_long_rate_pct` is honest `null` because FRED `IRLTLT01CNM156N` returns HTTP `404`.*

**Net-Creditor Sovereign Reference (`NO`, `DK`, `CH`, `2026`)**: `NO` net interest **`-4.75%`** (`-4.94%` in `2025`, headroom `+8.92%`), `DK` `-0.55%` (debt `26.40%`, headroom `+1.36%`), and `CH` `-0.03%` (debt `38.30%`, headroom `+0.60%`). Signed `net_interest_pct_gdp` preserves negative values faithfully without clamping to zero.

### Wave 1 Spine Addendum: `9` Additional Economies (`2026` IMF WEO Oct 2026)

To achieve `24/24` sovereign-debt coverage inside View `#66` (`v_long_duree_ring3_synthesis`), Phase 7 Convergence Wave 1 added `+904` cached rows across `9` economies (`crisis_series_covered = false`). Red-Team Round 2 (`D3`/`D4`) subsequently restored `SG` `1990–2020` cached IMF WEO debt (`1990: 73.5%`, `1999: 85.3%`, `2020: 147.1%`; `24/24` `debt_pct_gdp_1999` in View `#66`) and added live FRED OECD 10Y yields for `IL` (`IRLTLT01ILM156N`) and `PL` (`IRLTLT01PLM156N`) (`2025–2026` Fisher real yields, `r - g`, and fiscal headroom; `16/26` `fiscal_headroom_gap_pct_2026` in View `#66`), while keeping `real_long_rate_pct` / headroom honestly `null` for non-FRED economies:

| Economy | Panel Span (`n`) | `2026` Debt `% GDP` (`imf_weo_oct2026`) | `2026` Net Int `ni` | `2026` Primary Bal `pb` | `2026` Real Growth `g` | `2026` Real 10Y / Headroom | `crisis_series_covered` |
| :--- | :---: | ---: | ---: | ---: | ---: | :---: | :---: |
| **`AE`** | `1950–2026` (`77`) | `32.8%` | `0.79%` | `+2.31%` | `-3.9%` | `null` | `false` |
| **`IL`** | `1950–2026` (`77`) | `68.8%` | `2.75%` | `-3.08%` | `+4.5%` | `+2.12%` / **`-1.51%`** *(R2 `D4`)* | `false` |
| **`PL`** | `1870–2026` (`123`) | `66.6%` | `2.70%` | `-4.47%` | `+3.4%` | `+2.41%` / **`-3.83%`** *(R2 `D4`)* | `false` |
| **`RU`** | `1870–2026` (`157`) | `19.3%` | `1.07%` | `-2.10%` | `+0.9%` | `null` | `false` |
| **`SA`** | `1870–2026` (`79`) | `35.4%` | `0.53%` | `-5.94%` | `-3.3%` | `null` | `false` |
| **`SG`** | `1870–2026` (`118`) | `166.4%` *(1999: `85.3%`, R2 `D3`)* | `null` | `null` | `+5.0%` | `null` | `false` |
| **`TR`** | `1870–2026` (`107`) | `22.5%` | `2.72%` | `-0.42%` | `+2.7%` | `null` | `false` |
| **`TW`** | `1870–2026` (`118`) | `21.1%` | `null` | `null` | `+10.7%` | `null` | `false` |
| **`UA`** | `1973–2026` (`48`) | `111.8%` | `5.08%` | `-6.26%` | `+1.0%` | `null` | `false` |

---

## 3. Long-Durée Context (`1870–2026`): Debt Peaks & `88` JST Financial Crises

- **Coverage**: `30` economies (`18` JST countries: `157` yrs each except `IE` `108` yrs; plus `CN` `93` yrs, `KR` `117` yrs, `IN` `157` yrs, and `9` Wave 1 additions `AE` `77`, `IL` `77`, `PL` `123`, `RU` `157`, `SA` `79`, `SG` `118`, `TR` `107`, `TW` `118`, `UA` `48`). Debt tag provenance: `jst_r6` (`2,489`), `imf_fpp` (`655`), `imf_weo_oct2026` (`95`, incl. `+31` R2 `D3` `SG 1990–2020`), `imf_gdd` (`46`). Real rate tag provenance: `imf_fpp_rltir` (`2,251`), `jst_fisher_ltrate_cpi` (`665`), `fred_oecd_10y_weo_cpi_fisher` (`44`, incl. `+4` R2 `D4` `IL`/`PL` `2025–2026`).
- **Peak Historical Ratios**: Max public debt/GDP = **`GB 1946: 269.80%`** (`jst_r6`); max gross interest paid = **`IT 1993: 12.66%`** (`imf_fpp`); lowest signed net interest = **`NO 2025: -4.94%`** (`imf_fm`).
- **`88` Verified JST Financial Crisis Country-Years (`1870–2020`, `18` Economies)**: Concentrated in the `1930s` (`14`), `1920s` (`13`), `2000s` (`13`), `1870s` (`10`), `1890s` (`9`), and `1900s` (`9`), with zero verified crises recorded inside the `2010–2020` window (and `crisis_series_covered = false` honestly stamped on `CN`/`KR`/`IN` and `2021–2026` so non-coverage is never misread as absence of stress).
- **Wartime / Hyperinflation Fisher Tails (`r < -50%`)**: Exactly `6` genuine `jst_fisher_ltrate_cpi` observations fall below `-50%`: `DE:1920 (-56.82%)`, `DE:1924 (-86.98%)`, `FI:1918 (-68.76%)`, `IT:1944 (-76.01%)`, `JP:1945 (-90.36%)`, and `JP:1947 (-53.98%)`. None appear in `imf_fpp_rltir` or post-`2024` FRED series.

---

## 4. Methodological Integrity, Upstream Quirks & Independent US Triangulation

1. **Zero-Splice PPP Cutoff**: Maddison 2023 `gdppc` is constant `2011 Int-$ PPP` ending in **`2022`** (`US 2020 = 54,379`). Years `2023–2026` remain honest `null` to prevent the artificial `+32%` jump from splicing current-dollar WEO `PPPPC`.
2. **Gross vs. Net Interest Separation**: `FPP ie` (gross general-government interest paid, `<= 2024`) is never mixed with `FM (GGXONLB - GGXCNL)` (net interest, `1990–2026`). Example `2024` gross-vs.-net wedges: `US 3.95% vs. 3.19%` (`+0.77 pp`), `JP 1.49% vs. 0.12%` (`+1.38 pp`), `CA 3.53% vs. 0.01%` (`+3.53 pp`), `NO 1.14% vs. -3.26%` (`+4.40 pp`).
3. **JST `debtgdp` 100× Decimal-Ratio Scaling**: JST R6 stores `debtgdp` as a decimal ratio (`US 1999 = 0.591`); multiplied by `100` to `59.1%` and locked mechanically by Pass `4ax` (every country max `>= 15%`, every value `<= 350%`).
4. **IMF WEO Oct 2026 vs. Dec 2025 FPP Japan Revision**: `JP 2024` gross debt/GDP is **`236.66%`** in `imf_fpp` (Dec 2025) vs. **`213.60%`** in `imf_weo_oct2026` (Oct 2026) — a `23.06 pp` benchmark revision (`US 2024` agrees tightly: `122.32%` FPP vs. `122.30%` WEO vs. `120.79%` GDD). Every row explicitly carries `debt_source_tag`.
5. **Independent US FRED Triangulation (Cached `2026-12-29`)**:
   - **`GFDEGDQ188S`** (Federal gross debt % GDP): `120.71%` (`2025-Q3`), `122.41%` (`2025-Q4`), `122.44%` (`2026-Q1`), `121.19%` (`2026-Q2`), **`121.48%` (`2026-Q3`)** — aligns tightly with IMF general-government `124.4%–126.8%` (the ~`3–5 pp` delta captures state/local liabilities).
   - **`FYOIGDA188S`** (Federal gross interest outlays % GDP): `2.75%` (`2022`), `3.16%` (`2023`), `3.86%` (`2024`), **`3.94%` (`2025`)** — corroborates FPP general-government gross `3.95%` (`2024`) and exceeds FM net interest (`3.18%` in `2025`) because OMB gross excludes intragovernmental/asset interest receipts.
   - **`DFII10`** (10Y TIPS real yield): **`2.87%` (`2026-12-24`)** — materially higher than contemporaneous headline-CPI Fisher `0.93%` for `2026`, reinforcing that forward market real financing costs remain elevated relative to `2020` (`-0.36%`).
6. **Dataverse & FRED Access Notes**: Maddison 2023 Dataverse file `421302` (`303` to `objectstore.surf.nl`) returns HTTP `403` on `HEAD` but HTTP `200` on `GET`. India `2025–2026` uses `INDIRLTLT01STM` (Nov `2026 = 7.28%`). China `IRLTLT01CNM156N` returns HTTP `404` and stays honest `null`.

---

## 5. Steelmanned Counter-Evidence & Limits Against a Uniform "Sovereign Debt Wall"

1. **Cross-Country Heterogeneity**: Grouping advanced and Asian economies under a single "fiscal crisis" label fails empirically. Germany (`64.6%` debt, `0.94%` net interest), South Korea (`47.3%` debt, `0.27%` net interest), and Nordic/Swiss net creditors (`NO -4.75%`, `DK -0.55%`, `CH -0.03%`) retain substantial balance-sheet capacity relative to `US`/`FR`/`GB`/`IT`/`CN`.
2. **Japan's Prolonged `>200%` Debt Sustainability**: Japan sustained debt ratios above `205%` of GDP (`2010: 205.69%`, `2020: 253.91%`, `2024: 236.66%` FPP) for over a decade without acute default or currency collapse, backed by domestic savings, current-account surpluses, and BOJ balance-sheet absorption — though `2026` nominal 10Y normalization (`2.61%` mean, `2.64%` Nov `2026`) tests whether that equilibrium persists at positive real yields (`+0.60%`).
3. **`1999` Actually Had *Higher* Real Long Yields and Higher `IT`/`CA` Gross Interest**: In `1999`, G7 real long rates (`US 3.44%`, `DE 3.88%`, `GB 3.76%`, `FR 4.03%`, `CA 3.81%`, `IT 3.08%`) exceeded `2026` WEO-CPI Fisher real rates (`0.37%–1.54%`; spot US `DFII10` `2.87%` is still below `1999` `US 3.44%`), and gross interest in `IT` (`6.64%`) and `CA` (`7.64%`) exceeded `2024` (`3.89%`, `3.53%`). Thus, the `2026` squeeze is a **`debt-stock × primary-deficit × normalizing-rate` interaction**, not record interest rates alone.
4. **Post-WWII `1946–1973` Deleveraging Precedent**: Major reserve sovereigns have historically compressed even larger war-time debt overhangs without overt default via combinations of strong real growth, primary surpluses, and financial repression: **`US` fell from `118.9%` (`1946`) to `34.4%` (`1973`, `-84.5 pp`)**; **`GB` fell from `269.8%` (`1946`) to `54.6%` (`1973`, `-215.2 pp`)**. Whether AI-driven productivity growth can reproduce post-WWII `g > r` under aging demographics is analyzed in [`P7.02`](./demographics-labor-tax-collision-1950-2100.md) and [`P7.06`](./long-duree-geopolitics-and-metascience.md).
5. **Revisions & Preliminary-Estimate Limit**: All `2025–2026` IMF WEO/FM values are flagged `preliminary_or_weo_estimate`, and contemporaneous CPI Fisher real yields diverge from forward TIPS yields during inflation transitions (`US 2026`: `+0.93%` vs. `DFII10 +2.87%`). Downstream modeling (`P7.06`, `P10.03`) should run sensitivity sweeps over both bases.
