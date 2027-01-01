# Epoch AI Chip Sales & Global Compute Supply (2022–2026): Flow vs. Stock, China-Market Penalty & `P4.03` Reconciliation

- **Step / Ring**: `P4.04` · Ring 2 (`Paper III` — Physical AI Infrastructure & Hardware Economics)
- **Snapshot Date**: `2026-12-26` (`src-epoch-ai-chip-sales-2026-12-26`, `CC-BY-4.0`)
- **Upstream Archive**: [`ai_chip_sales.zip`](https://epoch.ai/data/ai_chip_sales.zip) (`28,250 B`, SHA-256 `01738cb65c25c73b93b63627127f37ee9f408b687b3d7c7e9a83a092e554b80a`)
- **Canonical SQLite Surface**: `chip_supply` (`277` quarterly panel rows: `176` active shipment quarters + `101` legacy stock carry-forward rows across `20` quarters `2022-Q1..2026-Q4`, `6` designers, `29` chip lines), `v_chip_supply_quarterly` (`24`th SQL view / `25` JSON exports), enforced by `validator.ts` Pass `4t`
- **Academic Research & Non-Investment-Advice Notice**: Strictly academic semiconductor supply economics anchored to public Epoch AI estimates (`CC-BY-4.0`) and cross-referenced against satellite-verified campus data (`P4.03`); not financial or investment advice.

---

## 1. Executive Summary & Staggered Vendor Cutoffs (`2022-Q1..2026-Q4`)

Epoch AI's chip-level shipment and cumulative stock CSVs (`timelines_by_chip.csv` + `cumulative_timelines.csv`, joined cleanly while **excluding stale `cumulative_timelines_by_designer.csv`**) capture an explosive shift from unit expansion toward silicon compute-density compounding. Across the **complete 6-vendor overlap panel** (`2024-Q1` through `2026-Q2`, `complete_6vendor_panel_flag = 1`), quarterly flow jumped from `1,453,038` units (`0.851M H100e`, `$19.59B` priced spend) to `3,087,741` units (`6.329M H100e`, `$81.19B` priced spend): **units grew `2.13×`, priced bare-chip CapEx grew `4.15×`, and compute shipped grew `7.44×`** — lifting mean shipped compute density **`3.50×`** (`0.586 → 2.050 H100e/chip`) while reducing priced flow cost per `H100e` by **`-44.3%`** (`$23,015 → $12,828/H100e`).

Because upstream vendor reporting lags asymmetrically (`2022-Q1..Q3` = Nvidia only [`1/6`]; `2022-Q4..2023-Q4` = Nvidia + Google [`2/6`]; `2024-Q1..2026-Q2` = complete `6/6`; `2026-Q3` = Nvidia complete + Google incomplete; `2026-Q4` = Nvidia incomplete fiscal Q ending `2026-10-25`), naive trailing sums in `v_chip_supply_quarterly` appear to dip in `2026-Q3/Q4`. Always filter by `complete_6vendor_panel_flag = 1` for apples-to-apples quarterly series, or take each vendor's latest row for carried-forward global stock:

| Quarter | Vendors (`Inc.`) | `Full6` | Q Shipped Units | Cum. Units | Q `H100e (M)` | Cum. `H100e (M)` (`p05–p95`) | Cum. Chip TDP (`GW`) | Q Priced (`$B`) | Cum. Priced (`$B`) | China `H100e (M)` | Nvidia Share |
| :--- | :---: | :---: | ---: | ---: | ---: | :--- | ---: | ---: | ---: | ---: | ---: |
| `2022-Q1` | `1` (`0`) | `0` | `212,126` | `212,126` | `0.067` | `0.067` (`0.052–0.087`) | `0.085` | `$2.55B` | `$2.55B` | `0.000` | `100.0%` |
| `2022-Q4` | `2` (`3`) | `0` | `276,996` | `937,661` | `0.091` | `0.304` (`0.236–0.392`) | `0.375` | `$2.83B` | `$10.84B` | `0.009` | `95.5%` |
| `2023-Q4` | `2` (`0`) | `0` | `870,860` | `3,255,332` | `0.535` | `1.595` (`1.288–1.958`) | `1.452` | `$12.61B` | `$42.98B` | `0.154` | `87.0%` |
| `2024-Q1` | `6` (`0`) | **`1`** | `1,453,038` | `4,712,174` | `0.851` | `2.447` (`1.963–3.030`) | `2.160` | `$19.59B` | `$62.56B` | `0.208` | `81.1%` |
| `2024-Q4` | `6` (`0`) | **`1`** | `2,451,851` | `10,998,075` | `1.908` | `6.699` (`5.373–8.306`) | `5.486` | `$35.09B` | `$150.33B` | `0.482` | `70.5%` |
| `2025-Q4` | `6` (`0`) | **`1`** | `2,501,414` | `20,633,410` | `4.412` | `20.328` (`16.712–24.502`) | `13.024` | `$59.84B` | `$342.28B` | `1.135` | `67.1%` |
| `2026-Q1` | `6` (`0`) | **`1`** | `2,586,436` | `23,229,828` | — | `25.320` (`20.773–30.554`) | `15.700` | — | `$411.33B` | `1.349` | `67.2%` |
| **`2026-Q2`** | **`6` (`0`)** | **`1`** | **`3,087,741`** | **`26,319,236`** | **`6.329`** | **`31.654` (`25.821–38.481`)** | **`18.925`** | **`$81.19B`** | **`$492.52B`** | **`1.566`** | **`66.3%`** |
| `2026-Q3`* | `2` (`7`) | `0` | `2,069,877` | `22,644,729` | — | `33.243` (`27.384–39.763`) | `18.469` | — | `$518.87B` | `0.381` | `79.1%` |
| `2026-Q4`* | `1` (`8`) | `0` | `496,377` | `15,639,127` | — | `27.851` (`23.503–32.847`) | `15.765` | — | `$501.18B` | `0.381` | `100.0%` |

*\*Partial trailing quarters: `2026-Q3` reports Nvidia (complete) + Google (`Incomplete=True`); `2026-Q4` reports Nvidia only (`Incomplete=True`, fiscal quarter ending `2026-10-25`, incl. early `Rubin (R200)`). Missing-TDP rows (`3` active: `TPU v8i` `2026-Q2/Q3`, `Ascend 950PR` `2026-Q2`) and unpriced active rows (`16`: `Trainium1` `4Q`, `Trainium3` `1Q`, `Siyuan 590` `10Q`, `Ascend 950PR` `1Q`) are stored strictly as SQL `NULL` (zero bad zero-sentinels verified).*

---

## 2. Vendor Share & Silicon Generation Transition

Comparing the complete `2026-Q2` snapshot (`6/6` vendors) against late-2026 carried-forward totals (each vendor's latest reported quarter, `28,886,162` units / `39.247M H100e` / `22.456 GW` chip-only TDP / `$597.58B` priced bare-chip spend):

| Vendor (`org_id`) | Latest Q | Lines | `2026-Q2` Units | `2026-Q2` `H100e (M)` (Share) | `2026-Q2` Priced (`$B`) | Carried-Fwd Units | Carried-Fwd `H100e (M)` (Share) | Carried-Fwd TDP (`GW`) | Carried-Fwd Priced (`$B`) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nvidia** (`nvidia`) | `2026-Q4`* | `8` | `13,362,332` | `20.975` (`66.26%`) | `$399.60B` (`81.13%`) | `15,639,127` | `27.851` (`70.96%`) | `15.765` | `$501.18B` (`83.87%`) |
| **Google** (`alphabet`) | `2026-Q3`* | `7` | `7,211,849` | `6.241` (`19.72%`) | `$36.69B` | `7,501,980` | `6.958` (`17.73%`) | `3.426` | `$40.17B` |
| **AMD** (`amd`) | `2026-Q2` | `7` | `1,153,367` | `1.732` (`5.47%`) | `$17.71B` | `1,153,367` | `1.732` (`4.41%`) | `1.022` | `$17.71B` |
| **Amazon** (`amazon`) | `2026-Q2` | `3` | `2,545,000` | `1.531` (`4.84%`) | `$7.96B`† | `2,545,000` | `1.531` (`3.90%`) | `1.202` | `$7.96B`† |
| **Huawei** (`huawei`) | `2026-Q2` | `3` | `1,815,971` | `1.115` (`3.52%`) | `$30.56B`† | `1,815,971` | `1.115` (`2.84%`) | `0.995` | `$30.56B`† |
| **Cambricon** (`cambricon`) | `2026-Q2` | `1` | `230,717` | `0.060` (`0.19%`) | `NULL`† | `230,717` | `0.060` (`0.15%`) | `0.046` | `NULL`† |
| **Total** | — | **`29`** | **`26,319,236`** | **`31.654`** | **`$492.52B`** | **`28,886,162`** | **`39.247`** | **`22.456`** | **`$597.58B`** |

*†Excludes unpriced chip lines (`Trainium1`, `Trainium3`, `Ascend 950PR`, `Siyuan 590`).*

### Key Generation Transitions (`chip_supply` Late-2026 Snapshot)
- **Nvidia Blackwell & Early Rubin Wave**: `B300` (`5,638,041` units, **`14.245M H100e`**, `7.893 GW`, `$242.44B` at `$43k`/unit) and `B200` (`2,656,746` units, `6.712M H100e`, `3.188 GW`, `$98.30B` at `$37k`) dominate the global installed base, overtaking `H100/H200` (`4,423,603` units, `4.424M H100e`, `3.097 GW`, `$110.59B` at `$25k`). **`Rubin (R200)`** entered volume shipments in `2026-Q3` (`146,477` units, `1.295M H100e`, `$10.99B` at `$75k`, `2,300 W` TDP) and reached **`201,961` cumulative units (`1.786M H100e`, `0.465 GW`, `$15.15B`)** in partial `2026-Q4`.
- **Nvidia Revenue Sanity-Check**: Priced annual Nvidia end-user chip spend tracks `$10.52B` (`2022`), `$29.20B` (`2023`), `$85.90B` (`2024`), `$152.28B` (`2025`), and **`$223.27B`** (`2026` through fiscal Q ending `2026-10-25`) — a plausible order-of-magnitude match against Nvidia Data Center disclosures (exact SEC 10-K/10-Q reconciliation queued for `P4.12`). Note Nvidia captures **`50.77%` of `2026-Q2` units (`54.14%` late-2026), `66.26%` of `H100e` (`70.96%` late-2026), and `81.13%` of priced CapEx (`83.87%` late-2026)** — reflecting high margin capture per FLOP versus custom hyperscaler ASICs (`TPU v7` at `$11,737`, `Trainium2` at `$4,000`).
- **Hyperscaler Custom ASICs**: Google scaled **`TPU v7`** to `1,495,964` units (`3.488M H100e`, `1.436 GW`, `$17.49B`) alongside `TPU v6e` (`2,637,350` units, `2.447M H100e`, `$10.65B`), `TPU v5e` (`2,368,144`, `0.470M H100e`), and initial **`TPU v8i`** (`40,250` units, `0.205M H100e`, missing TDP = `NULL`). Amazon reached `2,005,000` `Trainium2` (`1.316M H100e`, `$7.96B`), `445,000` `Trainium1` (`0.094M H100e`, unofficial `300 W` TDP, unpriced = `NULL`), and initial **`Trainium3`** (`95,000` units, `0.121M H100e`, `700 W`, unpriced = `NULL`).
- **AMD Instinct**: `MI300X` (`549,411` units, `0.726M H100e`), `MI355X` (`160,406`, `0.408M H100e`, `$4.41B`), `MI350X` (`131,566`, `0.307M H100e`), `MI325X` (`120,365`, `0.158M H100e`), `MI300A` (`114,813`, `0.114M H100e`), `MI250X` (`45,023`, `0.009M H100e`), and China-market `MI308X` (`31,783`, `0.010M H100e`).

---

## 3. Export-Control & China-Market Silicon Sub-Ledger (`2026-Q2`)

Across all `8` chip lines flagged `is_china_market = 1` in `chip_types.csv`, China-market accelerators account for **`14.57%` of global unit stock (`3,835,391 / 26,319,236`), `10.98%` of priced CapEx (`$54.10B / $492.52B`), and `9.52%` of chip-only TDP (`1.802 / 18.925 GW`) — yet just `4.95%` of global `H100e` compute (`1.5664M / 31.6538M`)**, a **`2.94×` compute-density penalty** relative to global averages (staging `P4.09` / `P7.*`):

| Vendor | Chip Line | `2026-Q2` Units | `H100e (M)` | Share of China `H100e` | TDP (`GW`) | Priced Spend (`$B`) | Notes |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| `huawei` | **Ascend 910C** | `1,077,971` | `0.837` | `53.4%` | `0.755` | `$21.56B` | `2.64%` of global `H100e`; `2.38×` 90% CI span |
| `nvidia` | **H20** | `1,520,126` | `0.227` | `14.5%` | `0.608` | `$18.24B` | `39.6%` of China units, only `14.5%` of China `H100e` |
| `huawei` | **Ascend 910B** | `600,000` | `0.209` | `13.3%` | `0.240` | `$9.00B` | Modeled `0.336–0.354 H100e/unit` (vs. `0.190` `chip_types.csv`) |
| `nvidia` | **H800** | `115,526` | `0.116` | `7.4%` | `0.081` | `$3.47B` | Pre-Oct-2023 export-control cohort |
| `huawei` | **Ascend 950PR** | `138,000` | `0.070` | `4.5%` | `NULL` | `NULL` | Missing TDP & unit price (`0`-sentinels nulled) |
| `cambricon` | **Siyuan 590** | `230,717` | `0.060` | `3.8%` | `0.046` | `NULL` | Unpriced (`0`-sentinel nulled); revenue-ratio model |
| `nvidia` | **A800** | `121,268` | `0.038` | `2.4%` | `0.049` | `$1.46B` | Pre-Oct-2023 export-control cohort |
| `amd` | **Instinct MI308X** | `31,783` | `0.010` | `0.6%` | `0.024` | `$0.38B` | Export-limited China SKU |
| **Total** | **`8` Lines** | **`3,835,391`** | **`1.566`** | **`100.0%`** | **`1.802`** | **`$54.10B`** | **`4.95%` of global `2026-Q2` `H100e`** |

---

## 4. Direct Cross-Reconciliation With `P4.03` Frontier Data Centers & IEA *Energy and AI*

Joining `chip_supply` directly against live `v_datacenter_pipeline` (`101` satellite-verified campuses from `P4.03`):

| Dimension | `P4.03` Active Frontier Campuses (`N = 81` op / `101` total) | `P4.04` `2026-Q2` Complete 6-Vendor | `P4.04` Late-2026 Carried-Forward | Structural Interpretation |
| :--- | ---: | ---: | ---: | :--- |
| **Compute Stock (`M H100e`)** | **`17.513 M`** *(planned `74.086 M`)* | `31.654 M` | **`39.247 M`** | `P4.03` satellite campuses capture **`44.6%`** of late-2026 global stock (**`55.3%`** of `2026-Q2`); remainder resides in enterprise cloud, smaller AI clusters, China, and non-frontier inference fleets |
| **Bare-Chip TDP vs. IT Power (`GW`)** | `16.489 GW` IT *(facility `21.248 GW`, PUE `1.289`)* | `18.925 GW` chip | **`22.456 GW` chip** | Chip-only TDP equals **`1.15×–1.36×`** `P4.03` active IT power; applying **`1.4–1.6×` server/CPU/NIC overhead × `1.289` PUE** implies **`34.15–39.03 GW` (`2026-Q2`) to `40.52–46.31 GW` (late-2026)** total facility nameplate (**`1.91×–2.18×`** `P4.03`'s `21.248 GW`) |
| **Annual Electricity vs. IEA *Energy and AI*** | `130–149 TWh/yr` (`70–80%` LF) | `209–274 TWh/yr` (est. facility) | **`248–325 TWh/yr`** (`70–80%` LF) | Implied global AI-accelerator facility load sits cleanly inside IEA's `~415 TWh` 2024 global data-centre total (~`60–78%` at 2026 cumulative nameplate, consistent with 2024→2026 AI buildout) |
| **Capital Basis (`USD B`)** | **`$624.62B`** *(all-in `2025 USD`)* | `$492.52B` *(bare chips)* | **`$597.58B`** *(bare chips)* | `P4.03` all-in campus CapEx exceeds bare-chip list spend despite holding `44.6%–55.3%` of H100e because campus totals include **shells, substations, cooling, racks, host CPUs, networking, and HBM systems** (~`2×` bare-silicon multiplier) |

---

## 5. Steelmanned Counter-Evidence & Methodological Limits

1. **Wide Vendor Uncertainty & Non-Additivity of Medians**: While the summed `2026-Q2` `p05–p95` band spans `25.821–38.481M H100e` (`1.49×`), unmodeled ASIC lines carry far wider uncertainty — **`Trainium3` (`9.83×`: `0.038–0.375M`)**, **`TPU v8i` (`6.26×`: `0.059–0.368M`)**, **`Trainium1` (`5.13×`: `0.041–0.212M`)**, and **`Ascend 910C` (`2.38×`: `0.517–1.233M`)**. As Epoch warns on Huawei notes, revenue-free unit CIs are heuristic rather than formal posteriors, and summing per-chip medians/percentiles omits cross-vendor correlation.
2. **Unpriced & Missing-TDP Lines**: `16` active rows omit pricing (`Trainium1`, `Trainium3`, `Siyuan 590`, `Ascend 950PR`) and `3` active rows omit TDP (`TPU v8i` `2026-Q2/Q3`, `Ascend 950PR` `2026-Q2`). Raw Airtable `"0"` sentinels are converted strictly to `NULL`, making `cumulative_priced_capex_usd_b` and `cumulative_power_gw` slight **lower bounds** (while retaining `Trainium1`'s `300 W` unofficial TDP).
3. **Omitted Hyperscaler & Domestic Accelerators**: The `6`-designer panel omits **Microsoft Maia, Meta MTIA, Tesla Dojo, Intel Gaudi, Baidu Kunlunxin, Alibaba T-Head, Cerebras, Groq, and SambaNova**, understating total global silicon deployment (especially domestic Chinese inference and internal hyperscaler inference fleets).
4. **Zero Retirement, Scrappage & Failure Model**: `cumulative_timelines.csv` carries forward `100%` of shipped `2022–2023` units (`A100` `961,856`, `TPU v4` `264,153`, `TPU v4i` `30,217`) indefinitely with `0%` attrition, RMA loss, or decommissioning — slightly overstating *active* late-2026 energized GW and creating friction against 3–6 yr accounting depreciation tests queued for `P4.14`/`P4.15`.
5. **FP8 Peak `H100e` vs. Memory Bandwidth Reality**: Epoch's `H100e` ratios weight peak 8-bit/16-bit compute rather than HBM capacity, HBM bandwidth, or NVLink/scale-out bisection bandwidth, which dominate decoding latency and MoE communication.
6. **Stale Designer Rollup CSV & Upstream Quirks Verified**: `cumulative_timelines_by_designer.csv` (`75` rows, excluded from ingestion) lags Nvidia `2026-Q3` by **`-4.125M H100e`** (`22.160M` vs. `26.285M` in `cumulative_timelines.csv`). `timelines_by_chip.csv` refined Google TPU prices run **`~$3.1B` lower** than approximate `chip_types.csv` placeholders; `Ascend 910B` carries `0.336–0.354` effective `H100e/unit` (vs. `0.190` in `chip_types.csv`) and a `0.0014%` rounding step (`208,784 → 208,781` H100e between `2025-Q4` and `2026-Q1`); and `3` initial `Google 2022-Q4` cumulative rows (`TPU v4`, `TPU v4i`, `TPU v5e`) absent from `cumulative_timelines.csv` are synthesized verbatim from `timelines_by_chip.csv`.
