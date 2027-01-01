# Live GPU Spot-Rental Markets, Secondary Salvage-Value Decay & Empirical Depreciation Proof (`P4.15`)

> **Academic Non-Investment-Advice Notice**: This dossier is strictly open scientific economic research anchored in live zero-auth cloud/neocloud pricing APIs, IOSCO-examined daily rental indices, Epoch AI hardware baselines (`P4.04`), secondary ITAD dealer disclosures, and audited SEC filings (`P4.12`, `P4.14`). Nothing herein constitutes investment, credit, or securities advice. All observations live reproducibly in SQLite view `v_gpu_spot_depreciation` (`data/observations/pricing-perf.jsonl`, `pricing_kind IN ('gpu_cloud_rental', 'gpu_secondary_hardware')`; `2,598` legacy Ring 1A `llm_api_token` rows completely isolated).

---

## 1. Executive Summary

- **Dataset Snapshot (`2026-12-26`, Adapter `#39` `gpu-spot-prices`, Pass `4z`, `0` Errors)**:
  - **`295` GPU pricing rows** appended (`284` `gpu_cloud_rental` across `9` hosts + `11` `gpu_secondary_hardware` across `3` hosts), paired with **`12` new live-cached `HTTP 200` SHA-256-verified `metadata_only` `PrimarySource`s** (`0` synthetic hashes, `0` WAF/auth bypasses, `0` RunPod `$0.50` sentinels, `0` unmatched `chip_supply` joins, `0`-diff offline replay verified).
  - **Ring 1A Isolation**: Existing `2,598` `llm_api_token` rows untouched; `v_model_coverage_inventory` locked at **`1,199` models**.
- **Headline Finding #50 (`find-gpu-spot-rebound-front-loaded-cash-yield-and-neocloud-vs-hyperscaler-depreciation-split-2026`, `E1_DISCLOSED_EXACT`)**:
  - Neither naive extreme survives live December 2026 empirical reality:
    1. **Refuting "Year-4 `$0` Brick" Bear Dogma**: 6.5-year-old `A100` hardware (launched May 2020) still clears **`$0.85–$1.05/hr`** on Vast.ai (`n=42–49`), **`$1.29/hr`** on Silicon Data Neocloud (`SDA100RT`), **`$1.72/hr`** blended, **`$1.38/hr`** CoreWeave Spot, and **`$1.00–$2.19/hr`** on RunPod, alongside **`$4.8k–$18.9k`** secondary resale bands (mid **`$11.85k–$13.35k`**). Late-2026 `H100` blended rental stabilized/rebounded to **`$3.12/hr`** (`SDH100RT`, `+1.63%` over 30d; **`$2.53/hr`** Neocloud sub-index).
    2. **Refuting "6-Year Straight-Line Risk-Free" Bull Dogma**: Cash yields are sharply **front-loaded and declining-balance**, exposed to sudden generational repricing (AWS's **June 1, 2025** official **`-44%` `p5.48xlarge` (`H100`)**, **`-25%` `p5en` (`H200`)**, and **`-33%` `p4d` (`A100`)** cuts), Amazon's **FY2025 `6 → 5 yr` reversal (`+$1.40B` D&A headwind)**, and extreme **On-Demand→Spot repricing cliffs** (`CoreWeave`: **`-57.5%` to `-71.3%`** across `A100`/`H100`/`H200`/`B200`/`B300`/`GB200`).
    3. **Capital-Structure Split**: At Silicon Data Neocloud clearing (`$2.53/hr` `H100`, `$5.45/hr` `B200`, `$6.95/hr` `B300`), mid-case net operating cash flow (`75%` util, `$0.10/kWh`, `$0.30/hr` colo/ops) yields **`2.72 yr` (`H100`)**, **`1.66 yr` (`B200`)**, and **`1.48 yr` (`B300`)** simple payback on `1.40×` OEM system cost — covering low-WACC hyperscaler `7% / 6 yr` capital recovery comfortably, whereas **levered neoclouds carrying `9%–15%` DDTL debt (`CoreWeave` `$46.873B` total debt, Q3 2026 `10-Q`)** face acute rollover fragility if contracted backlog rolls down toward spot/preemptible floors (`$0.79–$2.78/hr` `H100`).

---

## 2. Multi-Provider Live Spot, Community, On-Demand & Reserved Matrix (`2026-12-26`)

All prices normalized strictly **per single GPU-hour (`$/GPU-hr`)** from live SQLite view `v_gpu_spot_depreciation` (`observed_at >= '2026-12-25'`). CoreWeave node prices divided by verified GPU counts (`8` HGX, `4` GB200/GB300 NVL72 Superchip instances, `1` GH200); Vast.ai offers divided by `num_gpus`; RunPod gated on `secureCloud === true` / `communityCloud === true` and `>= $0.75/hr` (filtering `$0.50` unavailable-SKU sentinels on `MI300X` and `H200 NVL`).

| GPU Gen | AWS EC2 (`p4d`/`p5`/`p5en`) OD / Spot | CoreWeave OD / Spot | Lambda OD (8x) / Reserved | Nebius OD / Spot Floor | RunPod Secure / Community | Vast.ai Med OD (`n`) / Bid Med | SD Blended / Neocloud (`2026-12-25`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **A100** | `$2.745` / `$1.715` (`40GB`) | `$4.24` / `$1.38` (`-67.5%`) | `$1.99–$3.19` / — | — | `$2.09–$2.19` / `$1.00–$1.39` | `$0.85–$1.05` (`42–49`) / `$0.56–$0.73` | **`$1.72`** / **`$1.29`** |
| **H100** | `$6.880` / `$3.774` (`p5`) | `$8.07` / `$2.78` (`-65.6%`) | `$4.59` / `$5.54–$6.16` | `$4.50` / `from $0.79` | `$2.89–$4.39` / `$1.99–$2.69` | `$2.54–$3.20` (`2–5`) / `$1.34–$2.00` | **`$3.12`** / **`$2.53`** |
| **H200** | `$7.912` / `$5.255` (`p5en`) | `$8.14` / `$2.96` (`-63.6%`) | — | `$5.40` / `from $0.79` | `$3.79–$5.29` / `$3.59` | `$4.21` (`9`) / `$1.32` | **`$3.70`** / **`$3.10`** |
| **GH200** | — | `$6.50` / `$4.10` (`-36.9%`) | `$2.59` (`1x`) / — | — | — | — | — |
| **B200** | — | `$14.38` / `$5.01` (`-65.2%`) | `$7.69` / `$8.87–$9.86` | `$8.50` / `from $0.99` | `$8.99` / `$5.98` | `$7.81` (`26`) / `$6.89` | **`$7.34`** / **`$5.45`** |
| **GB200** | — | `$13.77` / `$5.85` (`-57.5%`) | — | — | — | `$9.38` (`4`) / `$7.50` | — |
| **B300** | — | `$18.80` / `$5.40` (`-71.3%`) | `$9.50` / — | `$9.50` / `from $0.99` | `$9.29` / `$6.94` | `$9.39` (`27`) / `$8.75` | **`$8.46`** / **`$6.95`** |
| **GB300** | — | *Contact* / `$7.69` | — | — | — | — | — |
| **MI300X** | — | — | — | — | `$2.39` / *(filtered `$0.50`)* | — | **`$3.14`** / **`$2.12`** |

### CoreWeave On-Demand vs. Spot Repricing Cliff (`src-coreweave-cloud-pricing-2026`)
| SKU (`gpu_form_factor`) | On-Demand (`$/GPU-hr`) | Spot (`$/GPU-hr`) | Discount vs. OD |
| :--- | :---: | :---: | :---: |
| `A100` (`HGX-8x-80GB`) | `$4.24` | `$1.38` | **`-67.5%`** |
| `H100` (`HGX-8x-80GB`) | `$8.07` | `$2.78` | **`-65.6%`** |
| `H200` (`HGX-8x-141GB`) | `$8.14` | `$2.96` | **`-63.6%`** |
| `B200` (`HGX-8x-180GB`) | `$14.38` | `$5.01` | **`-65.2%`** |
| `B300` (`HGX-8x-270GB`) | `$18.80` | `$5.40` | **`-71.3%`** |
| `GB200` (`NVL72-4x-186GB`) | `$13.77` | `$5.85` | **`-57.5%`** |
| `GH200` (`1x-96GB`) | `$6.50` | `$4.10` | **`-36.9%`** |

### SF Compute Idle-Capacity Resale & Multi-Year Blackwell Lock-In (`E2` Public Disclosures)
- **`src-sf-compute-realized-discount-2026-09` (`2026-09-09`)**: SF Compute discloses an average **`25%` realized discount** when buyers resell idle reserved compute (`$4.50/GPU-hr` headline list → **`$3.375/GPU-hr`** net realized cost).
- **`src-sf-compute-tcv-q3-2026` (`2026-09-10`)**: Discloses **`$245M` total contract value** across two **36-month** Blackwell `B300` clusters — confirming that primary-market demand anchors 3-year commit windows (well inside hyperscalers' 5.5–6 yr depreciation horizon). Live `/pricing` and `/markets` orderbooks are gated behind `hosted-authkit` login and were **NOT** bypassed.

---

## 3. 30-Day Silicon Data Indices & Historical Price Reset (`2025–2026`)

### Silicon Data IOSCO-Examined 30-Day Daily Window (`2026-11-26 → 2026-12-25`, `n=180` rows)
| Ticker | GPU Gen | `2026-11-26` | 30d Low | 30d High | `2026-12-25` | 30d Change | Neocloud Sub-Index |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `SDA100RT` | `A100` | `$1.64` | `$1.64` | `$1.77` | `$1.72` | **`+4.88%`** | `$1.29` |
| `SDH100RT` | `H100` | `$3.07` | `$3.04` | `$3.21` | `$3.12` | **`+1.63%`** | `$2.53` |
| `SDH200RT` | `H200` | `$3.71` | `$3.53` | `$3.80` | `$3.70` | **`-0.27%`** | `$3.10` |
| `SDB200RT` | `B200` | `$7.02` | `$7.02` | `$7.68` | `$7.34` | **`+4.56%`** | `$5.45` |
| `SDB300RT` | `B300` | `$7.84` | `$7.83` | `$9.06` | `$8.46` | **`+7.91%`** | `$6.95` |
| `SDMI300XRT` | `MI300X` | `$2.78` | `$2.78` | `$3.14` | `$3.14` | **`+12.95%`** | `$2.12` |

### AWS June 2025 Structural Price Reset (`src-aws-ec2-gpu-price-cut-2025-06` + `src-vantage-aws-ec2-gpu-prices-2026`)
Official AWS News Blog (`2025-06-05`, On-Demand effective `2025-06-01`, Savings Plans `2025-06-04`) enacted permanent double-digit list-price cuts:
- **`p5.48xlarge` (`8× H100`)**: **`-44%`** On-Demand (`-44%` to `-45%` Savings Plans) → `$12.2857/GPU-hr` implied `2025-05-31` baseline → **`$6.8800/GPU-hr`** (`$55.04/hr` node verified live via Vantage `us-east-1`; Spot `$3.7739/GPU-hr`).
- **`p5en.48xlarge` (`8× H200`)**: **`-25%`** On-Demand (`-25%` to `-26%` Savings Plans) → `$10.5493/GPU-hr` implied baseline → **`$7.9120/GPU-hr`** (`$63.296/hr` node; Spot `$5.2549/GPU-hr`).
- **`p4d.24xlarge` (`8× A100 40GB`)**: **`-33%`** On-Demand (`-25%` to `-31%` Savings Plans) → `$4.0966/GPU-hr` implied baseline → **`$2.7447/GPU-hr`** (`$21.958/hr` node; Spot `$1.7153/GPU-hr`).

**Historical Arc**: Hashrate Index documents `H100` cloud rentals falling from **`~$7–$10/hr`** at 2023 launch to **`~$2–$4/hr`** (and `<$2/hr` spot) by late 2025, followed by a modest 2026 stabilization/rebound (`$2.53` Neocloud / `$3.12` blended in Dec 2026). All 6 Silicon Data tickers held flat-to-firm (`-0.27%` to `+12.95%`) during Nov–Dec 2026, falsifying continuous monotonic free-fall models.

---

## 4. Compute-Normalized `$/H100e-hr` Deflation (`P4.04` `chip_supply` Join)

Joining live `2026-12-25..26` quotes against `P4.04` `chip_supply` FP8 `unit_h100e` (`0` unmatched rows in `v_gpu_spot_depreciation`) exposes why nominal `$/GPU-hr` comparisons mislead:

| GPU Gen | `chip_cost_usd` | `chip_tdp_watts` | `unit_h100e` | CoreWeave Spot `$/H100e-hr` | RunPod Comm `$/H100e-hr` | SD Neocloud `$/H100e-hr` | SD Blended `$/H100e-hr` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`A100`** | `$12,000` | `400 W` | `0.3153` | `$4.3768` | `$3.17–$4.41` | `$4.0913` | `$5.4551` |
| **`H100`** | `$25,000` | `700 W` | `1.0000` | `$2.7800` | `$1.99–$2.69` | `$2.5300` | `$3.1200` |
| **`H200`** | `$25,000` | `700 W` | `1.0000` | `$2.9600` | `$3.5900` | `$3.1000` | `$3.7000` |
| **`B200`** | `$37,000` | `1,200 W` | `2.5265` | **`$1.9830`** | **`$2.3669`** | **`$2.1571`** | `$2.9052` |
| **`B300`** | `$43,000` | `1,400 W` | `2.5265` | **`$2.1373`** | **`$2.7469`** | **`$2.7508`** | `$3.3485` |
| **`MI300X`** | `$12,500` | `750 W` | `1.3213` | — | *(filtered)* | **`$1.6045`** | `$2.3764` |

**Key Structural Mechanism**: On an FP8 compute-equivalent basis, **`B200` (`$1.98–$2.37/H100e-hr` spot/community/neocloud) undercuts `A100` (`$3.17–$4.41/H100e-hr`) by `~45%–55%`** and undercuts **`H100` (`$2.53–$2.78/H100e-hr`) by `~15%–29%`**. Because newer silicon sets the marginal clearing price per FLOP, legacy `A100` and `H100` fleets experience **economic obsolescence compression** even when hardware remains physically healthy (`HBM`/`NVLink` intact). *(Caveat: `H200`'s `141 GB` vs `80 GB` and `B300`'s `288 GB` vs `180 GB` carry inference-memory premiums not captured in peak FP8 FLOP `unit_h100e`, explaining `H200`'s `+$0.57–$0.58/hr` spread over `H100` and `MI300X`'s `192 GB` discount reflecting CUDA ecosystem friction.)*

---

## 5. Secondary Hardware Resale & Salvage-Value Curve (`E2`/`E4`/`E5`)

Zero eBay CAPTCHA scraping was attempted and zero fabricated auction IDs were minted. All secondary benchmarks link to live-cached primary trackers (`src-hashrateindex-used-gpu-2026-04`, `src-serverbuyback-used-gpu-2026-12`, and `P4.04` `src-epoch-ai-chip-sales-2026-12-26`).

| Provider / Tier | GPU Gen | Form Factor | Age (mo) | Observed | Midpoint (`$`) | Published Band / Context | % of Chip Baseline |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- | :---: |
| `epoch-ai` (`E5`, MSRP) | `A100` | die baseline | `0` | `2026-06-30` | `$12,000` | `chip_supply` modeled chip cost | `100%` |
| `hashrateindex` (`E4`) | `A100` | `PCIe-80GB` refurb | `71` | `2026-04-08` | `$13,350` | `$7,800` (40GB refurb)–`$18,900` (80GB PCIe) | `111%` *(SKU mix)* |
| `serverbuyback` (`E2`) | `A100` | `80GB` bulk lot | `79` | `2026-12-01` | `$11,850` | `$4,800–$18,900` (wide condition dispersion) | `40%–158%` |
| `epoch-ai` (`E5`, MSRP) | `H100` | die baseline | `0` | `2026-06-30` | `$25,000` | `chip_supply` modeled chip cost (`$25k–$40k` OEM) | `100%` |
| `hashrateindex` (`E4`) | `H100` | `SXM5-80GB` peak | `18` | `2024-07-01` | `$50,000` | Mid-2024 scarcity ceiling (`2×` retail) | `200%` |
| `hashrateindex` (`E4`) | `H100` | `HGX-8x-80GB` server | `30` | `2026-04-08` | `$165,000` | `$150k–$180k` (`$18.75k–$22.5k/GPU` incl. chassis) | **`54%–64%`** vs `1.4×` |
| `serverbuyback` (`E2`) | `H100` | `80GB` bulk lot | `39` | `2026-12-01` | `$21,500` | `$15,000–$28,000` (air-cooled demand floor) | `60%–112%` |
| `serverbuyback` (`E2`) | `H200` | `141GB` bulk lot | `23` | `2026-12-01` | `$36,500` | `$28,000–$45,000` (scarce air-cooled slot premium) | `112%–180%` |

- **Empirical Salvage Profile**: Secondary data-center GPU markets do **not** drop to zero at Year 3. Loose `H100` units retraced **`-57%`** from their anomalous `$50k` mid-2024 scarcity spike to **`$15k–$28k`** (~39 mo age), while intact **8-GPU HGX `H100` servers** hold **`$150k–$180k`** (`~$18.75k–$22.5k/GPU`, roughly `54%–64%` of a `$35k/GPU` `1.40×` turnkey node cost) due to bundled baseboard/NVSwitch/InfiniBand value. Note the wide private-OTC dispersion (`A100` `$4.8k–$18.9k`): thermal wear, warranty expiry, and HBM diagnostic logs heavily discount unmonitored training-cluster exits.

---

## 6. Net Cash-Yield & Payback Sensitivity vs. 5–6 Yr GAAP Depreciation

Model parameters (locked in `P4.15-Q3`): **Turnkey OEM System CapEx** = `1.40 × chip_cost_usd` (`A100 $16.8k`, `H100/H200 $35.0k`, `B200 $51.8k`, `B300 $60.2k`, `MI300X $17.5k`). **Power draw per GPU** = `chip_tdp_watts × 1.40 (host/NVSwitch overhead) × 1.30 (PUE)`. Three scenarios:
- **LOW (Stress)**: `60%` utilization, `$0.12/kWh`, `$0.40/GPU-hr` colo/ops
- **MID (Base)**: `75%` utilization, `$0.10/kWh`, `$0.30/GPU-hr` colo/ops
- **HIGH (Bull)**: `85%` utilization, `$0.08/kWh`, `$0.20/GPU-hr` colo/ops

Contrasted against annualized Capital Recovery Factor (`CRF`): **Low-WACC Hyperscaler (`7%`, `6 yr`)** vs. **Levered Neocloud (`12%` DDTL mid-range, `5 yr`)**. *(Note: `GH200`/`GB200`/`GB300` liquid-cooled Grace-superchip rack-scale deployments incur higher CapEx multipliers than `1.40×` die-level `chip_supply` baselines; omitted from the HGX table below to prevent false precision.)*

| GPU Gen | Rate Benchmark | `1.40×` CapEx | Power `@$0.10` | LOW Net/yr (`PB`) | MID Net/yr (`PB`) | HIGH Net/yr (`PB`) | `CRF(7%,6y)` | `CRF(12%,5y)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`A100`** | SD Neocloud `$1.29` | `$16,800` | `$0.07/hr` | `$2,511` (`6.69y`) | `$5,210` (`3.22y`) | `$7,343` (`2.29y`) | `$3,525` | `$4,660` |
| **`A100`** | CoreWeave Spot `$1.38` | `$16,800` | `$0.07/hr` | `$2,984` (`5.63y`) | `$5,801` (`2.90y`) | `$8,013` (`2.10y`) | `$3,525` | `$4,660` |
| **`H100`** | SD Neocloud `$2.53` | `$35,000` | `$0.13/hr` | `$8,454` (`4.14y`) | `$12,878` (`2.72y`) | `$16,194` (`2.16y`) | `$7,343` | `$9,709` |
| **`H100`** | CoreWeave Spot `$2.78` | `$35,000` | `$0.13/hr` | `$9,768` (`3.58y`) | `$14,521` (`2.41y`) | `$18,055` (`1.94y`) | `$7,343` | `$9,709` |
| **`H100`** | SD Blended `$3.12` | `$35,000` | `$0.13/hr` | `$11,555` (`3.03y`) | `$16,754` (`2.09y`) | `$20,587` (`1.70y`) | `$7,343` | `$9,709` |
| **`H100`** | AWS `p5` OD `$6.88` | `$35,000` | `$0.13/hr` | `$31,318` (`1.12y`) | `$41,458` (`0.84y`) | `$48,584` (`0.72y`) | `$7,343` | `$9,709` |
| **`H100`** | CoreWeave OD `$8.07` | `$35,000` | `$0.13/hr` | `$37,573` (`0.93y`) | `$49,276` (`0.71y`) | `$57,444` (`0.61y`) | `$7,343` | `$9,709` |
| **`H200`** | SD Neocloud `$3.10` | `$35,000` | `$0.13/hr` | `$11,450` (`3.06y`) | `$16,623` (`2.11y`) | `$20,438` (`1.71y`) | `$7,343` | `$9,709` |
| **`B200`** | CoreWeave Spot `$5.01` | `$51,800` | `$0.22/hr` | `$20,533` (`2.52y`) | `$28,375` (`1.83y`) | `$34,022` (`1.52y`) | `$10,867` | `$14,370` |
| **`B200`** | SD Neocloud `$5.45` | `$51,800` | `$0.22/hr` | `$22,845` (`2.27y`) | `$31,265` (`1.66y`) | `$37,298` (`1.39y`) | `$10,867` | `$14,370` |
| **`B300`** | CoreWeave Spot `$5.40` | `$60,200` | `$0.25/hr` | `$22,200` (`2.71y`) | `$30,618` (`1.97y`) | `$36,671` (`1.64y`) | `$12,630` | `$16,700` |
| **`B300`** | SD Neocloud `$6.95` | `$60,200` | `$0.25/hr` | `$30,347` (`1.98y`) | `$40,801` (`1.48y`) | `$48,212` (`1.25y`) | `$12,630` | `$16,700` |
| **`MI300X`** | SD Neocloud `$2.12` | `$17,500` | `$0.14/hr` | `$6,204` (`2.82y`) | `$10,105` (`1.73y`) | `$13,077` (`1.34y`) | `$3,671` | `$4,855` |

### GAAP Useful-Life Reconciliation (`P4.12` & `P4.14` SEC Filings)
| Issuer | GAAP Server/GPU Life | FY2025/2026 D&A Shift / Debt Context | Alignment With Empirical Cash-Yield Curve |
| :--- | :---: | :--- | :--- |
| **Microsoft** (`FY26 10-K`) | `6 yr` (up from `4 yr`, FY23) | Internal cloud + OpenAI `$10B` Q1 FY27 rev; `$115.95B` FY26 CapEx | Physically plausible (`A100` earns at 6.5 yr), but straight-line **overstates Yr 4–6 earnings** vs. front-loaded cash decay |
| **Alphabet** (`FY25 10-K`) | `6 yr` (up from `4 yr`, Jan 23) | Internal TPU + GCP; `17.03%` D&A/CapEx lag (`P4.14`) | Same front-loaded mismatch, cushioned by low WACC and custom-ASIC margin |
| **Oracle** (`FY26 10-K`) | `6 yr` (up from `5 yr`, FY25) | `$55.66B` FY26 CapEx; `14.21%` D&A/CapEx lag | Higher exposure to contract renewal pricing vs. MSFT/GOOGL |
| **Meta** (`FY25 10-K`) | `5.5 yr` (up from `5.0 yr`, Jan 25) | **`-$2.92B`** FY25 D&A reduction; `$45.196B` VIE/RVG exposure | Aggressive upward shift during `B200`/`B300` deflation cycle |
| **Amazon** (`FY25 10-K`) | **`5 yr`** (REVERSED `6 → 5 yr`, Jan 25) | **`+$1.40B`** FY25 D&A increase citing "increased pace of technology development" | Closest match to **economic reality** (reinforces June 2025 `-44%` AWS `p5` repricing!) |
| **CoreWeave** (`FY25 10-K` / `Q3 26 10-Q`) | `6 yr` (up from `5 yr`, Jan 23) | `$41.600B` recourse (`DDTL 9%–15%`, `OEM 10%`, `Notes 9%–10%`) + `$5.273B` non-recourse; **`$1.9B` deferred rev reclassified cancellable** | **Highest fragility**: straight-line 6-yr life meets levered debt maturities; rollover below `$1.50/hr` `H100` fails `CRF(12%, 5y)` |

---

## 7. Steelmanned Counter-Evidence, Bidirectional Falsification & Methodology Limits

- **Steelmanned Case *Against* Bubble-Panic / 3-Year-Zero Narratives**:
  1. **6.5-Year-Old `A100` Cash Flow**: `A100` still earns **`$1.29–$1.72/hr`** on Silicon Data and clears `CRF(7%, 6y)` in base (`$5,210` vs. `$3,525`) and bull scenarios (`$7,343`). Physical hardware migrates from frontier pretraining → fine-tuning → batch inference without turning into e-waste.
  2. **Contracted Backlog & Take-or-Pay Insulation**: Hyperscalers monetize via enterprise software, ads, and long-term reservations (not uncontracted spot); SF Compute's `$245M` 36-month `B300` deals confirm institutional buyers lock in multi-year cash flows upfront.
  3. **Late-2026 Spot Rebound**: All 5 NVIDIA Silicon Data tickers plus `MI300X` rose or stayed flat (`-0.27%` to `+12.95%`) over Nov–Dec 2026, contradicting linear collapse projections.
- **Steelmanned Case *Against* 6-Year Straight-Line Complacency**:
  1. **Declining-Balance Economics**: Earning `$41k/yr` in Years 1–2 and `$5k/yr` in Year 5 is **not** straight-line depreciation; reporting flat `1/6`th annual expense front-loads GAAP operating margins during CapEx booms.
  2. **AWS's Own Double Signal**: The largest cloud operator simultaneously cut `H100` prices **`-44%`** (June 2025) *and* reversed server useful lives **`6 → 5 yr`** (`+$1.40B` D&A) — revealed preference by the party with the richest internal fleet telemetry.
  3. **Spot-Market Thinness & Neocloud Debt Rollover (`P4.16` Bridge)**: Levered neoclouds cannot absorb a CoreWeave-scale `-65%` OD→Spot repricing at debt maturity (`DDTL 9%–15%`) without refinancing or hyperscaler backstops (`P4.14` `$60B` NVIDIA backstops).
- **Bidirectional Falsification Triggers**:
  - **Bear Confirmation**: Silicon Data `SDH100RT` falls sustainably `< $1.50/hr` (or `SDB200RT < $3.50/hr`), used 8× HGX `H100` servers trade `< $90k` (`<35%` of `$35k/GPU` node), **or** `>= 2` additional hyperscalers shorten GAAP GPU lives to `<= 4 yr`.
  - **Bull Falsification**: `SDH100RT` holds `>= $2.50/hr` through end-2027 despite `B200`/`B300`/`Rubin` volume ramp, secondary 4-year `H100` HGX systems clear `>= $120k`, and Amazon reverses back up to `6 yr`.
- **Methodology Limits & Non-Bypass Boundaries**:
  - `sfcompute.com/pricing` & `/markets` (`hosted-authkit` login) and eBay resale listings (anti-bot CAPTCHA) were strictly **not bypassed**. Secondary resale rows rely on `E2`/`E4` published midpoints/ranges (`n=6`), carrying private-OTC liquidity dispersion.
  - Spot quotes reflect **thin marginal excess capacity**, not weighted-average hyperscaler enterprise contract ASPs. Private-credit covenant contagion (`2001` vs. `2008` test) and full depreciation-trap balance-sheet modeling are deferred to **`P4.16`** and **`P4.21`**.
