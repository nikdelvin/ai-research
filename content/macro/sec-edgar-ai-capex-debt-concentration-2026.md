# SEC EDGAR Audited AI CapEx, Debt, Off-Balance-Sheet Leases & `ASC 280` Concentration (`2021–2026`)

> **Academic Research & Non-Investment-Advice Notice**: This dossier is strictly academic corporate-finance and industrial-economics research anchored in audited U.S. Public Domain SEC EDGAR filings (`10-K`, `10-Q`, `20-F`). Nothing herein constitutes financial, legal, or investment advice.

- **Step / Ring / Paper**: `P4.12` · Ring 2 (`Paper III`) · Linked to Rings 3–4 (`Papers IV, V, VIII`)
- **Snapshot Date**: `2026-12-26`
- **Canonical Dataset**: `121` audited rows in `data/macro/corporate-financials.jsonl` (`38` annual `10-K`/`20-F` + `83` standalone de-cumulated `10-Q` rows across `8` issuers), exposed via SQLite view #29 **`v_corporate_financials_panel`** (`30` JSON exports) and FTS5 `search_index`
- **Provenance & Mechanical Integrity**: Zero-auth Adapter #37 (`packages/pipeline/src/adapters/sec-edgar.ts`) combining Layer 1 SEC `companyfacts`/`submissions` JSON (with archived pagination for `alphabet` & `meta-ai`) and Layer 2 HTML-verified `Public-Domain` SEC Archives filings (`19` filings verified verbatim via `verifyFootnoteAnchorsAgainstHtml`, `0` synthetic SHAs). Validator **Pass `4w`** locks `0` `FCF != OCF - CapEx` mismatches (`±$0.05B`), `0` non-standard period durations (`340–380d` annual; `75–105d` standalone quarterly), `0` `2199-12-31` maturity leaks, `0` CIK mismatches, and exact `0`-diff `append_only` offline replay.

---

## 1. Executive Summary — The 2026 Cash-Flow Inversion

Between FY2021 and late 2026, the five U.S. hyperscalers (**Microsoft, Alphabet, Meta Platforms, Amazon, and Oracle**) transitioned from asset-light cash machines into the largest debt- and lease-backed industrial buildout in modern corporate history:

- **Annual Panel (`FY2021 → Latest Annual`)**: Combined revenue rose `+63.2%` (`$1,053.96B → $1,719.92B`), operating cash flow (`OCF`) rose `+120.2%` (`$288.29B → $634.94B`), and gross cash PP&E CapEx surged **`+265.4%`** (`$127.14B → $464.57B`, jumping from `44.1%` to `73.2%` of OCF). Free cash flow (`FCF = OCF - CapEx`) stalled at `$170.37B` (`vs. $161.15B` in FY2021).
- **Standalone Latest Quarter Inflection (`Q3 2026 / Q1 FY2027 / Q2 FY2027`)**: Across their single most recent `10-Q` standalone quarters, the five hyperscalers deployed **`$232.75B`** in cash CapEx (**`$930.99B` annualized run-rate**) against **`$181.90B`** in OCF (**`$727.62B` annualized**), flipping aggregate quarterly FCF deeply **negative (`-$50.84B`, or `-$203.38B` annualized)** — with **4 of 5 hyperscalers individually FCF-negative** (`Alphabet -$9.07B`, `Amazon -$34.84B`, `Meta -$1.16B`, `Oracle -$24.42B`; only `Microsoft +$18.63B` stayed positive).
- **Off-Balance-Sheet Expansion**: Beyond **`$560.45B`** of financial debt, **`$221.93B`** of on-BS operating leases, and **`$99.69B`** of on-BS finance leases (**`$882.07B` on-BS total**), the five hyperscalers disclosed **`$1,278.75B` in uncommenced leases** plus **`$77.10B` in non-overlapping unconsolidated VIE/RVG/funding commitments** (**`$1,355.85B` off-BS**), lifting **all-in obligations to `$2,237.92B`**. Adding NVIDIA's `$74.00B` uncommenced leases (`Q3 FY2027`) lifts all 8 anchor issuers to **`$2,389.67B`**.
- **`ASC 280` Supply-Chain Concentration**: Revenue concentration remains acute across all three semiconductor tiers — **ASML** (`4` customers `= 61.2%`, FY2025), **TSMC** (`2` customers `= 36%` [`19% + 17%`], FY2025; top-10 `= 78%`), and **NVIDIA** (`2` direct `= 36%` FY2026; `3` direct `= 54%` Q1 FY27; `3` direct `= 36%` Q3 FY27 / `4` direct `= 48%` 9M FY27).

---

## 2. Annual vs. Late-2026 Standalone Quarterly Panel (`v_corporate_financials_panel`)

Exact live SQLite query outputs (`$B` USD; `USD = native / fx_rate_to_usd`):

| Issuer | Period | Form | Revenue | CapEx | OCF | FCF | CapEx/OCF | D&A/CapEx | Fin. Debt | On-BS Total | Off-BS | All-In | Server Life | `ASC 280` |
| :--- | :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: | :---: |
| Alphabet | FY2025 | `10-K` | `402.84` | `91.45` | `164.71` | `73.27` | `55.5%` | `23.1%` | `48.54` | `67.00` | `59.60` | `126.60` | `6 yr` | — |
| Alphabet | Q1–Q3 FY26 (3Q sum) | `10-Q` | `357.27` | `131.95` | `127.15` | **`-4.80`** | `103.8%` | `17.3%` | `126.12` *(Q3)* | `150.33` | `162.40` | `312.73` | `6 yr` | — |
| Alphabet | **Q3 FY2026** | `10-Q` | `127.58` | `51.36` | `42.29` | **`-9.07`** | `121.4%` | `17.0%` | `126.12` | `150.33` | `162.40` | `312.73` | `6 yr` | — |
| Amazon | FY2025 | `10-K` | `716.92` | `131.82` | `139.51` | `7.70` | `94.5%` | `49.9%` | `68.85` | `170.39` | `96.37` | `266.76` | **`5 yr`** | — |
| Amazon | Q1–Q3 FY26 (3Q sum) | `10-Q` | `584.07` | `175.67` | `113.84` | **`-61.83`** | `154.3%` | `34.1%` | `180.33` *(Q3)* | `295.12` | `164.92` | `460.04` | `5 yr` | — |
| Amazon | **Q3 FY2026** | `10-Q` | `201.94` | `77.26` | `42.42` | **`-34.84`** | `182.1%` | `27.1%` | `180.33` | `295.12` | `164.92` | `460.04` | `5 yr` | — |
| Meta | FY2025 | `10-K` | `200.97` | `69.69` | `115.80` | `46.11` | `60.2%` | `26.7%` | `58.74` | `85.08` | `135.59` | `220.67` | `5.5 yr` | — |
| Meta | Q1–Q3 FY26 (3Q sum) | `10-Q` | `181.71` | `83.06` | `96.87` | `13.82` | `85.7%` | `23.5%` | `83.67` *(Q3)* | `114.84` | **`400.93`** | **`515.77`** | `5.5 yr` | — |
| Meta | **Q3 FY2026** | `10-Q` | `64.60` | `33.94` | `32.79` | **`-1.16`** | `103.5%` | `21.1%` | `83.67` | `114.84` | **`400.93`** | **`515.77`** | `5.5 yr` | — |
| Microsoft | FY2026 | `10-K` | `331.84` | `115.95` | `182.94` | `66.99` | `63.4%` | `33.6%` | `40.29` | `128.81` | `329.10` | `457.91` | `6 yr` | — |
| Microsoft | **Q1 FY2027** | `10-Q` | `92.28` | `39.37` | `58.00` | `18.63` | `67.9%` | `30.7%` | `35.48` | `133.93` | `364.60` | `498.53` | `6 yr` | — |
| Oracle | FY2026 | `10-K` | `67.36` | `55.66` | `31.98` | **`-23.69`** | `174.1%` | `16.7%` | `129.54` | `167.43` | `260.00` | `427.43` | `6 yr` | `0` (`<10%`) |
| Oracle | Q1–Q2 FY27 (2Q sum) | `10-Q` | `41.43` | `59.32` | `29.51` | **`-29.81`** | `201.0%` | `13.0%` | `134.85` *(Q2)* | `187.85` | `263.00` | `450.85` | `6 yr` | — |
| Oracle | **Q2 FY2027** | `10-Q` | `22.09` | `30.83` | `6.41` | **`-24.42`** | **`481.1%`** | `14.2%` | `134.85` | `187.85` | `263.00` | `450.85` | `6 yr` | — |
| NVIDIA | FY2026 | `10-K` | `215.94` | `6.04` | `102.72` | `96.68` | `5.9%` | `47.0%` | `8.47` | `11.41` | — | `11.41` | n/a | `2` / `36%` |
| NVIDIA | **Q3 FY2027** | `10-Q` | `115.84` | `4.42` | `48.25` | `43.83` | `9.2%` | `28.4%` | `32.37` | `38.71` | `74.00` | `112.71` | n/a | `3` / `36%` |
| TSMC | FY2025 (`NT$31.37`) | `20-F` | `121.42` | `40.56` | `72.52` | `31.96` | `55.9%` | `54.1%` | `32.93` | `34.06` | — | `34.06` | n/a | `2` / `36%` |
| ASML | FY2025 (`€0.885`) | `20-F` | `36.91` | `1.78` | `14.30` | `12.53` | `12.4%` | `65.2%` | `4.96` | `4.98` | — | `4.98` | n/a | `4` / `61.2%` |

*(Note: `D&A / CapEx` collapsed across hyperscalers to **`14.2%–30.7%`** in late-2026 standalone quarters — vs. `52.3%` combined in FY2021 — confirming that the depreciation wave from 2025–2026 GPU deployments has barely hit income statements yet.)*

---

## 3. Balance-Sheet Debt, Leases & Off-Balance-Sheet VIE/RVG Decomposition

Strict non-overlapping accounting taxonomy (zero double-counting between debt, on-BS leases, uncommenced leases, and unconsolidated VIEs):

| Issuer (Latest Filing) | Financial Debt | Op. Lease | Fin. Lease | On-BS Total | Uncommenced Leases | Non-Overlap VIE / RVG | Off-BS Total | All-In Commitments |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Meta (`Q3-FY2026`) | `83.669` | `31.173` | — | `114.842` | `355.730` | `45.196` | **`400.926`** | **`515.768`** |
| Microsoft (`Q1-FY2027`) | `35.481` | `27.477` | `70.973` | `133.931` | `364.600` | `0.000` | **`364.600`** | **`498.531`** |
| Amazon (`Q3-FY2026`) | `180.332` | `100.288` | `14.495` | `295.115` | `164.922` | `0.000` | **`164.922`** | **`460.037`** |
| Oracle (`Q2-FY2027`) | `134.851` | `42.488` | `10.515` | `187.854` | `263.000` | `0.000` | **`263.000`** | **`450.854`** |
| Alphabet (`Q3-FY2026`) | `126.118` | `20.508` | `3.705` | `150.331` | `130.500` | `31.900` | **`162.400`** | **`312.731`** |
| **5-Hyperscaler Subtotal** | **`560.451`** | **`221.934`** | **`99.688`** | **`882.073`** | **`1,278.752`** | **`77.096`** | **`1,355.848`** | **`2,237.921`** |
| NVIDIA (`Q3-FY2027`) | `32.371` | `6.342` | — | `38.713` | `74.000` | `0.000` | `74.000` | `112.713` |
| TSMC (`FY2025 20-F`) | `32.929` | `1.129` | `0.000` | `34.058` | — | — | — | `34.058` |
| ASML (`FY2025 20-F`) | `4.961` | — | `0.019` | `4.980` | — | — | — | `4.980` |
| **8-Issuer Total** | **`630.712`** | **`229.405`** | **`99.707`** | **`959.824`** | **`1,352.752`** | **`77.096`** | **`1,429.848`** | **`2,389.672`** |

### Audited Overlap Guard — Meta Notes 5 & 10 (`0001628280-26-066773`)
Verbatim inspection of Meta's Q3 2026 `10-Q` confirms:
- **Note 10**: `$355.73B` operating & finance leases not yet commenced (`2026–2036`, `1–30 yr` terms), plus `$454.52B` non-cancelable contractual commitments.
- **Note 5 (Louisiana 20% + Texas 20% Data Center Ventures)**: `$68.404B` total maximum exposure = `$4.732B` equity carrying value + **`$18.476B` initial lease commitments** + `$3.703B` future funding + `$41.493B` maximum residual value guarantees (`RVGs`).
- Because Note 10 does **not** explicitly carve out Venture leases from `$355.73B`, `P4.12` conservatively books **only `future_funding + max_RVG` (`$45.196B` Q3 2026; `$31.815B` FY2025)** in `unconsolidated_vie_rvg_exposure_usd_b`, excluding on-BS equity and initial lease commitments so **`$0` is double-counted**. (Alphabet's Note 5 similarly confirms data-center leasing VIEs are already inside Note 4 finance leases; `$31.9B` covers future funding & support incl. `$20.0B` milestone equity derivative and `$10.0B` Crux AI JV backstop. Detailed SPV deal forensics continue in `P4.14`.)

*(Note also **NVIDIA Q3 FY2027**: beyond `$74B` uncommenced leases, Note discloses `$390B` supply/capacity obligations, `$28B` cloud + `$32B` neocloud agreements, and `$20B` equity commitments — audited further in `P4.16`.)*

---

## 4. `ASC 280` Customer Concentration Cascade

Concentration tightens moving upstream toward physical lithography:

| Tier / Issuer | FY2021 | FY2022 | FY2023 | FY2024 | FY2025 | FY2026 / Late-2026 | Primary Caveat |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **ASML** (`20-F`) | `2` / `67.2%` | `2` / `55.8%` | `2` / `53.9%` | `4` / `53.8%` | **`4` / `61.2%`** (`€20.0B`) | — | Foundry/memory capex cycles shift top-4 share sharply |
| **TSMC** (`20-F` Note 38) | — | — | `2` / `36%` (`25+11`) | `2` / `34%` (`22+12`) | **`2` / `36%`** (`19+17`) | — | Top-10 customers rose `70% → 76% → 78%` (`2023–2025`) |
| **NVIDIA** (`10-K`/`10-Q`) | — | — | — | `1` / `13%` | `3` / `34%` (`12+11+11`) | FY26: `2`/`36%` · Q1 FY27: `3`/`54%` · Q3 FY27: **`3`/`36%`** *(9M FY27: `4`/`48%`)* | Direct customers include ODMs/OEMs/AIBs; end-buyer concentration differs |
| **Oracle** (`10-K`) | — | — | — | `0` (`<10%`) | `0` (`<10%`) | **`0` (`<10%`)** | FY26 `10-K` explicitly confirms no single customer `>=10%` in FY24–FY26 |

NVIDIA's `Q3 FY2027` `10-Q` additionally notes that **AR balance concentration reached `2` direct customers `= 35%`** (`18% + 17%`, vs. `3` direct `= 56%` at FY2026 year-end) and estimates *"one AI research and deployment company contributed a meaningful amount of our revenue by purchasing cloud services from our customers"* during 9M FY27.

---

## 5. Server / GPU Useful-Life Extensions vs. Amazon's AI/ML Reversal

| Issuer | Audited Timeline (`gpu_useful_life_years_accounting`) | Filing Evidence & Earnings Effect |
| :--- | :--- | :--- |
| **Microsoft** | `4 yr` → `6 yr` (FY2023–FY2027) | `FY2026 10-K` Note 1: servers & network equipment `2–6 yrs` |
| **Alphabet** | `4 yr` → `6 yr` (Jan 2023–Q3 2026) | `FY2025 10-K` Note 1: servers & network equipment generally `6 yrs` |
| **Meta** | `4 yr` → `5 yr` (2022) → **`5.5 yr`** (Jan 2025) | `FY2025 10-K` Note 1: Jan 1, 2025 extension cut FY25 depreciation **`-$2.92B`** (`+$2.59B` net income, `+$1.00` diluted EPS) |
| **Oracle** | `4 yr` → `5 yr` (FY23) → `6 yr` (FY25–FY27) | `FY2026 10-K` & `Q2 FY2027 10-Q`: servers & network equipment `6 yrs` |
| **Amazon** | `4 yr` → `5 yr` (2022) → `6 yr` (2024) → **`5 yr`** (Jan 2025) | `FY2025 10-K` Note 1: shortened AI/ML server subset **`6 → 5 yrs`** eff. Jan 1, 2025 (**`+$1.4B` D&A**, `-$1.0B` net income / `-$0.10` EPS) |

Fab/tool lifetimes on semiconductor issuers are kept strictly **out** of `gpu_useful_life_years_accounting` (`null`): `TSMC` machinery `5 yrs` (buildings `10–20 yrs`); `ASML` machinery `1–7 yrs` (buildings `5–45 yrs`). Full GPU economic-life vs. spot-rental salvage-value decay modeling proceeds in `P4.15`.

---

## 6. SBC Dilution & Buybacks Preview (`P4.17` Setup)

Latest audited annual `stock_based_compensation_usd_b` vs. `share_repurchases_usd_b`:
- **5 Hyperscalers Combined**: `SBC` surged **`+81.3%`** (`$45.25B` FY2021 → **`$82.06B`** latest annual), while `share_repurchases` **fell `-34.1%`** (`$143.13B → $94.32B`) as CapEx absorbed cash flow.
- **Standalone Latest Annual `SBC / OCF`**: Meta **`17.64%`** (`$20.43B` SBC / `$26.25B` buybacks), Alphabet **`15.15%`** (`$24.95B` / `$45.71B`), Oracle **`15.05%`** (`$4.81B` / `$0.10B`), Amazon **`13.95%`** (`$19.47B` / buybacks undisclosed/0), Microsoft **`6.78%`** (`$12.41B` / `$22.27B`), NVIDIA **`6.22%`** (`$6.39B` / `$40.09B`), ASML **`1.60%`** (`$0.23B` / `$6.72B`), TSMC **`0.06%`** (`$0.04B` / `$0.00B`). Note that Alphabet & Meta both showed **`$0.00B` buybacks in Q3 2026**.

---

## 7. Cross-Reconciliation With `P4.03`–`P4.06`

1. **vs. `P4.03` (`v_datacenter_pipeline`)**: Epoch AI tracks `101` satellite-verified frontier campuses (`$624.62B` active CapEx / `21.248 GW` → **`$1,574.24B` planned / `54.465 GW`**, `+$949.62B` unbuilt). That `+$949.62B` unbuilt campus envelope aligns closely with the 5 hyperscalers' **`$1,278.75B`** uncommenced leases (which also cover 15–30 yr power, shell, colocation, and non-frontier enterprise facilities beyond Epoch's active-groundbreaking satellite filter).
2. **vs. `P4.04` (`chip_supply`)**: Audited NVIDIA GAAP Data Center segment revenue grew `FY2024 $47.53B (78.0%) → FY2025 $115.19B (88.3%) → FY2026 $193.74B (89.7%) → Q1–Q3 FY2027 $271.88B` (`$75.25B / $89.02B / $107.61B`, `92.2%–92.9%` of total revenue). Epoch AI's modeled NVIDIA hardware spend (`2026-Q1..Q3`: `$55.56B + $66.13B + $79.10B = $200.79B`) runs **`26.1%` below** audited Data Center revenue (`$271.88B`), cleanly matching expected networking, rack-system (GB200/GB300 NVL72), switch, optics, and software/CUDA markup excluded from bare-chip ASP models.
3. **vs. `P4.05` & `P4.06`**: ASML FY2025 `20-F` net sales match `€32,667.3M` (`$36.912B` at FRED H.10 `EUR 0.8850/USD`) and TSMC FY2025 `20-F` net revenue matches `NT$3,809,054.3M` (`$121.423B` at Fed H.10 `NT$31.37/USD`; CapEx `$40.561B` vs. MD&A wtd avg `$40.895B` at `NT$31.11/USD`) with **`0` numerical drift**.

---

## 8. Steelmanned Counter-Evidence, Methodology & Limits

1. **Undiscounted Lease Horizon vs. Present Value**: `$1,278.75B` of uncommenced leases reflects **undiscounted nominal cash flows across `1–30 year` terms** (`2026–2036` commencement). Discounting at `5%–6%` reduces true PV obligations substantially, and several arrangements carry contractual conditions precedent or renewal break clauses (e.g., Meta's 4-year initial term with options up to 20 years, offset by RVGs).
2. **Operating Cash-Flow Cushion**: Even with 4 of 5 hyperscalers FCF-negative in their latest single quarter, consolidated **annualized OCF still exceeds `$727B/yr`** — predominantly core Search, Advertising, Retail/Prime, and Enterprise SaaS cash flows rather than speculative startup funding.
3. **ODM Billing-Hub Nuance (`ASC 280`)**: NVIDIA's direct-customer percentages (`36%–54%`) reflect invoicing counterparties (ODMs, AIBs, OEMs, distributors, CSPs), NOT exclusively single end-users; diversifying across multiple CSPs behind one ODM exaggerates apparent end-demand concentration (though indirect concentration also remains elevated per Item 1A).
4. **Building-Shell Longevity vs. Silicon Depreciation**: Hyperscaler PP&E mixes short-lived GPUs (`3–6 yrs`) with `15–40 yr` data-center shells, substations, and fiber. Amazon's `6 → 5 yr` shortening specifically targeted its *AI/ML server subset*, showing GAAP audit committees actively differentiate asset classes rather than uniformly inflating earnings.
5. **Panel Limits**: Unfiled Q4 `10-Q` rows are never synthesized (`10-K` covers full FY); `ASML`/`TSMC` `20-F` annual filings omit intra-year quarters in `companyfacts`; FX rates reflect annual Fed H.10 averages (`ASML`) or convenience rates (`TSMC`) creating `±1%–3%` translation sensitivity; early NVIDIA FY21/Q1–Q3 FY23 CapEx tags (`PaymentsToAcquireProductiveAssets`) were absent from `companyfacts` (`4` honest `null`s).
