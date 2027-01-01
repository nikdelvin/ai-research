# China's Parallel Sovereign AI Stack, Domestic Silicon & the Open-Weight Margin Weapon (`P7.04`)

> **Ring 3A Empirical Evidence Audit** · Step `P7.04` · Paper IV (`Geopolitics, Silicon Sovereignty & Cross-Ring Macro`) · Evidence Tier `E4_EMPIRICAL_FORENSIC` · Date: `2026-12-29`
> **Methodological Scope**: Non-partisan academic economic and geopolitical research anchored strictly in audited disclosures (`Huawei Annual Report 2025`, `FRED H.10 DEXCHUS`), U.S. Congressional reporting (`USCC 2025 Ch. 6`, `USCC 2026 Ch. 8`, `USCC Two Loops 2026`), peer-reviewed/preprint engineering papers (`arXiv:2506.12708`, `2505.09343`, `2512.02556`, `2502.11089`), official API pricing documentation, and live `dist/ai-research.sqlite` views (`v_china_parallel_stack_audit`, `v_sovereign_defense_floor`, `chip_supply`, `pricing_perf`, `composites`). Zero investment advice; zero WAF/paywall bypasses; zero synthetic SHA-256 hashes.

---

## 1. Executive Synthesis & Symmetric Hypothesis Verdicts (`H1–H3`)

This audit tests two competing theses about U.S. and allied semiconductor export controls and China's open-weight frontier ecosystem across all `19/19` physical supply-chain chokepoint nodes, China's reserved sovereign-capital record `def-cn-2026`, the complete 6-vendor global accelerator panel (`2024-Q1..2026-Q2`), and paid-only frontier API pricing across `5` capability bands (`ECI 125–165+`).

The live evidence reveals a **Dual Export-Control Paradox** (Paper X Finding `#86`) — neither "export controls halted China" nor "open weights killed Western frontier pricing power" matches the data:

| Hypothesis | Verdict | Headline Empirical Evidence | Key Counter-Evidence / Scope Limit |
| :--- | :---: | :--- | :--- |
| **`H1` — Export controls retarded immediate leading-edge silicon & compute parity** | **`supported`** | Complete `2026-Q2` China-market share fell from `8.49%` (`2024-Q1`) to `4.95%` (`1.5664M / 31.6538M H100e`); domestic silicon sits at `3.71%` global share (`2.94×` density penalty); `3/19` EUV nodes remain `zero_domestic_hvm_chokepoint`; `CN_OPEN - WEST_CLOSED` ECI gap re-widened from `-5.56` (`2025-Q3`) to `-16.17` (`2026-Q4`). | `CloudMatrix384` supernodes, `MoE`/`MLA`/`FP8`/`DSA` co-design, and remote Southeast Asian cloud access let Chinese labs remain competitive below `ECI 165`. |
| **`H2` — Export controls accelerated an independent parallel Chinese silicon & software stack** | **`supported`** | Domestic silicon (`Huawei` + `Cambricon`) scaled `25.99×` (`0.0452M -> 1.1747M H100e`) over `2024-Q1..2026-Q2`, reaching `75.00%` of China's installed base as Western China-SKU quarterly flows hit `0` in `2026-Q2`; Big Fund III adds CNY `344B` (`$47.4974B` / `15 yr` = `$3.1665B/yr`) alongside Huawei FY25 R&D of CNY `192.3B` (`21.8%` of revenue) and `vllm-ascend`. | Beijing pursued semiconductor self-sufficiency for two decades (`MIC2025`) prior to 2019 controls; controls added urgency rather than originating the goal, while SMIC DUV-SAQP yields (`~40%`) and efficiency still lag Blackwell (`60–80%`). |
| **`H3` — Chinese open weights compress Western closed-API margins asymmetrically below `ECI 165` while leaving `165+` uncontested** | **`mixed_conditional`** | Paid-only `WEST_CLOSED / CN_OPEN` average API price ratios span `8.77×–40.32×` across `ECI 125–164.9` (with `:free`/sentinel tiers quarantined); yet `ECI 165+` contains `0` Chinese models vs. `17` priced `WEST_CLOSED` models averaging `$8.8235/M` (`$2.00–$20.00/M`). | Enterprise zero-data-retention/compliance moats, Jevons token-volume elasticity, and a late-2026 Chinese `L2 -> L1` license shift (`Kimi K3/K3.1 Pro`, `HY4`, `GLM-5.3/5.4`) cushion Western frontier margins. |

> **Statistical Guardrail**: `bun run analyze:china-stack` enforces **`pooledGrandMean: null`** — pricing ratios are strictly stratified within `ECI` capability bands, never pooled across heterogeneous model tiers or unadjusted `:free` routing endpoints.

---

## 2. Complete `19/19` SPOF Domestic-Substitution & Reverse-Leverage Matrix

Every node in `data/geopolitics/supply-chokepoints.yaml` carries 6 additive `china_parallel_*` fields (`View #64: v_china_parallel_stack_audit`) while keeping all certified Phase 4–6 fields (`primary_source_ids`, `annual_capacity_ceiling`, `lead_time_*`, `halt_months_*`, `last_audited_at`) and the `19`-node / `24`-edge DAG byte-untouched.

| Status | Count | Nodes | Frontier Gap (`yr`) | Strategic Meaning |
| :--- | :---: | :--- | :---: | :--- |
| **`zero_domestic_hvm_chokepoint`** | `3` | `asml-euv`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems` | `8–15` | Hard physical wall: zero HVM EUV scanners, picometer Mo/Si Bragg optics, CO2 drive lasers, or actinic mask inspection (`SMEE` leadership noted blueprints alone cannot replicate EUV). |
| **`pilot_or_prototype_only`** | `2` | `hbm-memory`, `ajinomoto-abf-substrate` | `3–6` | Early sampling/packaging work (`CXMT` small-quantity HBM3E sampling reported Aug 2026; `JCET` XDFOI / `Tongfu`), ~2 generations behind volume leaders. |
| **`lagging_1_to_3_gen`** | `6` | `tsmc-advanced-node`, `nvidia-broadcom-optical`, `us-eda-software`, `japan-wafers-photoresists`, `spruce-pine-quartz`, `heavy-duty-gas-turbines` | `2–8` | Operational domestic workarounds with yield, power, or sign-off gaps: `SMIC` DUV multi-patterning (`N+3` density > TSMC `N6` yet mid-2023 performance & lower efficiency), `Empyrean` EDA (Entity List Dec 2024), `Ascend 910C` vs. `B200` (`3×` TPP / `2.5×` BW lag offset at rack scale). |
| **`commercial_parity_or_cost_leader`** | `4` | `grid-transformers`, `liquid-cooling-power-gear`, `precision-robot-actuators`, `dexterous-tactile-hands` | `0–2` | Industrial-commons parity or cost leadership driven by UHV electrification (`29%` of China final energy vs. `21%` US), `CloudMatrix384` cooling/power integration, and EV-to-robotics actuator flywheels. |
| **`china_dominant_exporter`** | `3` | `gallium-germanium`, `copper-supply`, `ndfeb-rare-earth-magnets` | `0` | Asymmetric reverse-leverage strongholds: dominant global refining/processing of `Ga`/`Ge`, refined copper (`~48.3%` in `2025e`), and sintered `NdFeB` permanent magnets (`~90%`), plus optical preform (`59%`), fiber (`57%`), and cable (`47%`). |
| **`not_applicable`** | `1` | `freshwater-arid-hubs` | `n/a` | Localized climatic/utility constraint rather than export-control substitution (mirrored in China's `5` arid Inner Mongolia data-center clusters). |

### Key Hardware & Software Engineering Workarounds (Primary-Source Verified)
- **`SMIC` DUV Multi-Patterning**: `USCC 2026 Ch. 8` documents `SMIC`'s `N+3` DUV multi-patterning reaching higher transistor density than `TSMC N6` on Huawei's Kirin 9030, while operating at mid-2023 performance and materially lower energy efficiency; reported `Huawei Ascend` yields improved from `~20%` to nearly `~40%` by Feb 2025 vs. `60–80%` estimated for `Nvidia Blackwell`.
- **`Huawei Ascend 910C` vs. `B200` & `CloudMatrix384`**: Per `USCC 2026 Ch. 8` Table 3, single-die `Ascend 910C` delivers `12,800` TPP and `3.2 TB/s` memory bandwidth vs. `B200` `40,000` TPP (`~3×`) and `8 TB/s` (`~2.5×`). `arXiv:2506.12708` counters that gap at the supernode layer: **CloudMatrix384** integrates `384` Ascend `910` NPUs and `192` Kunpeng CPUs over an ultra-high-bandwidth Unified Bus (`UB`) running `EP320` expert parallelism for `DeepSeek-R1` at `6,688` prefill and `1,943` decode tok/s per NPU (`<50 ms` TPOT; `538` tok/s at `15 ms`).
- **Algorithmic Co-Design (`DeepSeek`)**: `arXiv:2505.09343` (ISCA 2025) documents `DeepSeek-V3` trained on `2,048` Nvidia `H800` GPUs using Multi-head Latent Attention (`MLA`), fine-grained `MoE`, and `FP8` mixed precision; `arXiv:2502.11089` introduces `NSA` and `arXiv:2512.02556` scales `DSA` (DeepSeek Sparse Attention) + RL post-training to `DeepSeek-V3.2`.
- **Ascend Software Stack**: Open-source `vllm-project/vllm-ascend` (`Apache-2.0`) reduces CUDA lock-in friction for inference serving, though full training-ecosystem parity with `CUDA`/`cuDNN` remains incomplete (`USCC 2026 Ch. 8`).

---

## 3. Complete-Quarter `chip_supply` Audit (`2024-Q1..2026-Q2`) & Satellite Data Centers

> **Incomplete-Quarter Quarantine**: `chip_supply` quarters `2026-Q3` (`2` vendors) and `2026-Q4` (`1` vendor) carry `is_incomplete_quarter = 1` and are **mechanically excluded** by `analyze:china-stack` and `v_china_parallel_stack_audit` to avoid artificially collapsing China's share to `1.15%`.

- **Global vs. China Installed Base (`2024-Q1 -> 2026-Q2`, Complete `6/6` Vendors)**:
  - `2024-Q1`: Global `2.4472M H100e` | China-market `0.2077M` (`8.49%`) | Domestic (`Huawei` + `Cambricon`) `0.0452M` (`1.85%` global / `21.76%` of China).
  - `2026-Q2`: Global `31.6538M H100e` | China-market `1.5664M` (`4.95%`) | Domestic `1.1747M` (`3.71%` global / **`75.00%` of China** — **`25.99×` cumulative domestic scaling** since `2024-Q1`).
  - **Breakdown (`2026-Q2` domestic)**: `Huawei Ascend 910C` `0.8365M H100e` (`1,077,971` cum. units; `171,188` in Q2), `Ascend 910B`, `Ascend 950PR`, and `Cambricon Siyuan 590`.
  - **Western China-SKU Shutdown**: All `4` export-compliant Western SKUs (`Nvidia H20`, `H800`, `A800`, `AMD MI308X`) recorded **`0` quarterly shipped units** in `2026-Q2` (`allWesternChinaSkusZeroFlowLatest: true`).
  - **Density Penalty**: `2.94×` (China's unit share far exceeds its `H100e` compute share because domestic/restricted dies deliver lower per-chip compute density).
- **China Satellite Data Centers (`data_centers WHERE country_iso2 = 'CN'`)**: `7` sites totaling `4.1635 GW` planned (`1.3593 GW` current; `1.2624M` planned / `0.4498M` current `H100e`), including **`5` Inner Mongolia sites (`3.3715 GW` planned)** — illustrating how China substitutes abundant northern inland grid power and land for single-die energy efficiency.

---

## 4. Sovereign Capital Accounting (`def-cn-2026`) vs. US Hyperscaler CapEx

To preserve `sipri-defense --offline --dry-run` (`0` diff across `def-cn-1989..2025`), `P7.04` leaves all prior `1,701` rows byte-untouched and appends strictly **`def-cn-2026`** (`1,702` after `P7.04`; `1,704` post-Wave-1 after `def-ca-2026` and `def-sa-2026`) with honest `null` SIPRI milex and classified PLA defense-AI/R&D fields:

| Capital Vehicle / Flow | Disclosed Scale | FX & Horizon Basis | Accounting Treatment in `def-cn-2026` |
| :--- | :---: | :--- | :--- |
| **Big Fund III** (`2024-05-24`, `2024–2039`) | `CNY 344.0B` (`$47.4974B`) | `FRED DEXCHUS` `7.2425` (`2024-05-24`); `15`-yr term | **Included**: `sovereign_compute_pledge_total_usd_b = 47.4974`, annualized **`$3.1665B/yr`** (`E3_LEGAL_REGULATORY_RECORD`). |
| **National AI Industry Investment Fund** (`Jan 2025`) | `CNY 60.0B` (`$8.2517B`) | `FRED DEXCHUS` `7.2712` (`2025-01-21`); JV w/ Big Fund III + Guozhi | **Excluded from additive headline** to prevent double-counting parent Big Fund III equity capital. |
| **Huawei FY2025 Corporate R&D** (`Annual Report 2025`) | `CNY 192.3B` (`21.8%` of `CNY 880,941M` / `$126,018M` rev; `10`-yr `CNY 1.382T`) | Audited corporate income statement (`OP CNY 96,937M`, `11.0%`) | **Excluded from sovereign total** (private/employee-owned corporate R&D, not fiscal outlay). |
| **Provincial / LGFV / SOE guidance funds & PLA AI** | Unquantified / Classified | — | Honest `null` (documented explicitly in `budget_scope_notes`). |
| **Reference Anchor**: China `2025` SIPRI Milex | `$335.5242B` | `def-cn-2025` (`sipri_v1_2_country`) | Separate defense-floor line. |
| **Reference Anchor**: US 5-Hyperscaler CapEx | `$378.7230B` (`FY2025`) / `$678.06B` (`TTM-2026`) | Live `v_sovereign_defense_floor` | Central Big Fund III annualized flow (`$3.1665B/yr`) = **`0.47%`** of US 5-hyperscaler `TTM-2026` CapEx — underscoring that China's parallel stack relies on massive corporate R&D, municipal/provincial mobilization, and algorithmic efficiency rather than central equity funds alone. |

---

## 5. Open-Weight Frontier U-Curve, Stratified API Pricing & `L2 -> L1` License Shift

### 5.1 Frontier `epoch_eci` Gap U-Curve (`2024-Q1..2026-Q4`)
Across `models UNION ALL models_tier2` × `epoch_eci`, the gap between the strongest Chinese open-weight model (`CN_OPEN`) and strongest Western closed model (`WEST_CLOSED`) traced a pronounced **U-curve**:
- `2024-Q1`: **`-15.72`**
- `2025-Q1` (`DeepSeek-R1` shock): **`-5.65`**
- `2025-Q3` (narrowest trough): **`-5.56`**
- `2026-Q4` (re-widening): **`-16.17`** (`WEST_CLOSED` lead widened via `174–177` ECI models while `CN_OPEN` topped out near `161.08`, narrowing `CN_OPEN - WEST_OPEN` to `+0.95`).

### 5.2 Paid-Only Stratified API Pricing Compression (`:free` Tiers Quarantined)
Filtering strictly to `pricing_kind = 'llm_api_token' AND blended_3to1_usd > 0 AND is_dynamic_sentinel = 0` quarantines **`68`** OpenRouter `:free` zero-dollar routing rows and dynamic routers:

| ECI Band | `CN_OPEN` (`n` / priced) | `CN_OPEN` Avg (`$/M`) | `CN_OPEN` Min–Max (`$/M`) | `WEST_CLOSED` (`n` / priced) | `WEST_CLOSED` Avg (`$/M`) | `WEST_CLOSED / CN_OPEN` Ratio |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`125–134.9`** | `5` / `5` | `$0.1690` | `$0.1325–$0.2000` | `17` / `16` | `$6.8145` | **`40.32×`** |
| **`135–144.9`** | `17` / `17` | `$0.4349` | `$0.0950–$0.9600` | `23` / `20` | `$10.8528` | **`24.96×`** |
| **`145–154.9`** | `18` / `18` | `$0.7127` | `$0.0525–$1.4835` | `25` / `23` | `$6.2495` | **`8.77×`** |
| **`155–164.9`** | `8` / `8` | `$1.3238` | `$0.1470–$4.1190` | `26` / `26` | `$12.1083` | **`9.15×`** |
| **`165+`** | **`0` / `0`** | `—` | `—` | `18` / `17` | **`$8.8235`** (`$2.00–$20.00`) | **`null` (no CN entrant)** |

Official live DeepSeek API documentation (`api-docs.deepseek.com/quick_start/pricing/`, captured `2026-12-29`) confirms this aggressive floor: `deepseek-flash` (`DeepSeek-V4.1-Flash-1214`) bills `$0.15/$0.60` off-peak (`$0.30/$1.20` peak) per 1M input/output tokens (`$0.003–$0.006` cache hit), and `deepseek-v4-pro` (`DeepSeek-V4-Pro-0813`) bills `$0.66/$1.98` off-peak (`$1.32/$3.96` peak).

### 5.3 Late-2026 `L2 -> L1` License Retreat Among Chinese Frontier Releases
The open-weight ecosystem is no longer uniformly OSI-permissive: at **`ECI >= 150`**, `16` Chinese open-weight models split `9` `L2` permissive vs. `7` `L1` restricted; at **`ECI >= 155`**, **`5/8`** (`62.5%`) ship under restricted custom **`L1_open_weights_restricted`** licenses (`Kimi K3.1 Pro` `161.08` `2.78T`, `Tencent HY4` `160.29` `774.4B`, `Kimi K3` `158.36` `2.80T` `Non-Commercial-Research`, `GLM-5.4` `157.52` `754.0B`, `GLM-5.3` `156.81` `744.0B`), while only **`3/8`** (`DeepSeek V4.1 Flash 1017` `158.75`, `V4.1 Flash` `156.66`, `V4 Pro 0813` `155.68`) retain permissive `L2` `MIT` licenses.

---

## 6. Five Steelmanned Bidirectional Counter-Evidence Pillars

1. **System-Level & Algorithmic Workarounds (`Anti-H1` Steelman)**: `Huawei CloudMatrix384` (`384` NPUs, `UB` all-to-all fabric, `EP320`) and `DeepSeek` `MLA`/`MoE`/`FP8`/`DSA`/`NSA` demonstrate that system-scale co-design and northern grid energy partially compensate for lagging single-die lithography and `HBM` bandwidth.
2. **DUV Multi-Patterning Yield, Energy & EUV Wall (`Pro-H1 / Anti-Autarky` Steelman)**: `SMIC N+3` hits physical efficiency penalties; `Ascend` yields (`~20% -> ~40%`) trail `Blackwell` (`60–80%`), zero domestic HVM EUV exists, and China's ECI lag re-widened from `-5.56` to `-16.17` in `2026-Q4` as Western labs pushed `165+` models.
3. **Preserved Western `165+` Frontier, Compliance Moats & Jevons Demand (`Anti-H3` Steelman)**: `0` Chinese models inhabit `ECI 165+` (`$2.00–$20.00/M`). Enterprise buyers paying for zero-data-retention guarantees, SOC2/FedRAMP compliance, and U.S. legal domicile — plus elastic token-volume expansion (`Jevons` effect) — shield core hyperscaler gross margins above commodity bands.
4. **Chinese `L2 -> L1` License Retreat (`Anti-Pure-Commoditization` Steelman)**: As frontier training costs escalate, multiple Chinese labs shifted `ECI >= 155` releases to restricted custom `L1` licenses rather than unconditional MIT/Apache-2.0, dampening effortless Western commercial redistribution and margin erosion.
5. **Upstream Reverse-Leverage Deterrence (`Asymmetric Mutual Chokepoint` Steelman)**: China's dominance in `Ga`/`Ge`, refined copper (`~48.3%`), sintered `NdFeB` magnets (`~90%`), optical fiber (`57%`), and EV-robotics actuators means unilateral export escalation faces reciprocal physical-input retaliation across Western semiconductor, grid, and robotics supply chains.

---

## 7. `2027–2030` Bidirectional Falsification Table

| Hypothesis | Bull / Escalation Falsification Threshold | Bear / Containment Threshold | Observable Data Anchor |
| :--- | :--- | :--- | :--- |
| **`H1` (Binding silicon lag)** | Falsified if domestic Chinese fabs reach **`>= 10%`** of complete global quarterly `H100e` **OR** ship volume `HBM3E`/`HBM4`-parity silicon **AND** a CN model reaches **`ECI >= 165`** without foreign EUV/TSMC access by **`2028-Q4`**. | Confirmed if domestic share stays **`< 6%`** of global `H100e` and `CN_OPEN - WEST_CLOSED` stays **`<= -12` ECI** through `2028-Q4`. | `chip_supply` (complete 6-vendor panel) & `composites` (`epoch_eci`). |
| **`H2` (Parallel-stack acceleration)** | Confirmed if domestic share rises **`>= 85%`** of China's installed base and `CloudMatrix`-class / `CXMT` HBM3E lines scale commercially in `2027`. | Falsified if domestic Chinese silicon stalls **`< 5%`** globally and falls **`< 50%`** of China stock under active Western controls through `2029`. | `chip_supply` + `v_china_parallel_stack_audit`. |
| **`H3` (Sub-`165` margin squeeze)** | Confirmed if `WEST_CLOSED / CN_OPEN` stays **`>= 5×`** across `ECI 125–164.9` while enterprises migrate commodity routing to open weights, pressuring hyperscaler CapEx ROI. | Falsified if Western closed-API averages in `ECI 125–164.9` converge **`<= 2×`** paid `CN_OPEN` averages **OR** Chinese labs close **`>= 80%`** of `155+` releases to API-only by `2028-Q4`. | `pricing_perf` (paid-only `> 0`) & `models ∪ models_tier2` license tags. |

---

## 8. Primary Sources (`src-p704-*`, Zero Synthetic SHA-256, `dup_urls = 4` Preserved)

All `23` `src-p704-*` sources are cached verbatim under `.cache/raw/china-stack/2026-12-29/` (plus raw READMEs under `.cache/raw/phase7-cards/2026-12-29/`) with lowercase 64-hex SHA-256 verification and registered in `data/observations/sources.jsonl` (**`23/23` `100.0%` local `.md` post-Wave 2**: `3` verbatim permissive GitHub README open-cards with Pass `4a` disk SHA-256 parity — [`p704-github-vllm-ascend.md`](../sources/open-cards/p704-github-vllm-ascend.md) [`Apache-2.0`], [`p704-github-deepseek-v3.md`](../sources/open-cards/p704-github-deepseek-v3.md) [`MIT`], [`p704-github-qwen3.md`](../sources/open-cards/p704-github-qwen3.md) [`Apache-2.0`] — plus `20` grounded `structured_digest_only` digests), strictly isolated from certified Phase 4–6 card indexes via `china_parallel_source_ids`. Wave 2 OpenAlex `CC0` citation counts populate `4/4` `src-p704-arxiv-*` papers: `DeepSeek-V3.2` (`2,090`, `1,044.5/yr`), `NSA` (`852`, `426.0/yr`), `DeepSeek-V3 Hardware` (`161`, `80.5/yr`), and `CloudMatrix384` (`99`, `49.5/yr`). Key anchors include `src-p704-uscc-2026-ch8-silicon-sovereignty`, `src-p704-uscc-2025-ch6-innovation-flywheels`, `src-p704-uscc-two-loops-2026`, `src-p704-arxiv-2506-12708-cloudmatrix384`, `src-p704-arxiv-2505-09343-deepseek-v3-hardware`, `src-p704-arxiv-2512-02556-deepseek-v3-2`, `src-p704-arxiv-2502-11089-deepseek-nsa`, `src-p704-huawei-annual-report-2025`, `src-p704-deepseek-api-pricing`, `src-p704-github-vllm-ascend`, `src-p704-github-deepseek-v3`, `src-p704-github-qwen3`, `src-p704-fred-dexchus-fx`, and `src-p704-wiki-{big-fund-detail,smic,cxmt,smee,cambricon,empyrean-eda,hua-hong,jcet-co,ymtc,hisilicon}`.
