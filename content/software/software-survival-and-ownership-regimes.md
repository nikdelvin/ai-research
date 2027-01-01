# 75-Year Software Survival Curves, Competing Risks, Immortal-Time Collapse & Ownership-Revocability Regimes (1948–2026+)

> **Non-Investment-Advice & Academic Scope Banner**: This monograph presents strictly academic biostatistical, econometric, and software-history research grounded in live SQLite View `#80` (`v_software_survival_panel`, `n = 296`), `v_software_supply_series` (`1,004` rows), View `#79` (`v_digital_ownership_revocation_events`, `31` events), and `40/40` DOI-locked OpenAlex `CC0-1.0` primary methodology works (`src-p1009-oa-*`, `1958-06-01` to `2019-09-01`, `207,904` cumulative live citations). Nothing herein constitutes financial or investment advice, stock selection, or valuation guidance.

---

## 1. Executive Verdict & Anti-Pooling Policy (`pooledSoftwareSurvivalScore: null`)

Across `75+` years of commercial, desktop, web SaaS, mobile, game, and open-source software (`1948–2026+`), **software longevity cannot be collapsed into a single cross-era or cross-registry average**. The deterministic CLI analyzer (`bun run analyze:software-history [--json]`, `packages/cli/src/software-history.ts`) explicitly enforces **`pooledSoftwareSurvivalScore: null`**: survival probabilities are reported strictly within comparable strata and strictly set to `null` whenever horizon `t > maxObservedT`.

Five headline empirical conclusions survive rigorous biostatistical adjustment:

1. **Perpetual-to-Subscription Survival Premium Is Predominantly an Immortal-Time Artifact (`H1` — Falsified Naive Artifact)**: Among `100` products launched under perpetual ownership/maintenance licenses, the naive fixed-group log-rank test (`chi2 = 35.9812`, `p < 0.0001`, `E1 = 17.2994` vs. `O1 = 0` for `n = 98` dated products) collapses by **`91.17%`** under exact **Mantel-Byar** (`1974`) time-varying adjustment (`chi2 = 3.1787`, `p = 0.0746`, `E1 = 2.4986`, `unswitched PY = 2,019` vs. `switched PY = 363`) and by **`99.30%`** under `n = 100` midpoint-imputed sensitivity including the two undated dead switchers `google-stadia` and `caldera-openlinux` (`chi2 = 0.2110`, `p = 0.6460`, `O1 = 2`, `E1 = 2.6698`).
2. **End-of-Life `drm_tethered` Survival Outperformance Is a Survivor-Migration Artifact (`H2` — Falsified Naive Artifact)**: Stratifying by *current* end-of-life `ownership_revocability_tier` makes `drm_tethered` (`S(20) = 0.8373`) appear vastly safer than `offline_perpetual` (`S(20) = 0.4611`). In reality, **`64 / 132` (`48.48%`)** of offline/OSS launches migrated rightward into `drm_tethered` (`42`) or `cloud_revocable` (`22`), whereas **`0 / 126` (`0.00%`)** of cloud/mobile/AI launches moved backward to `offline_perpetual`. Stratifying strictly by exogenous `t = 0` `initial_ownership_regime` **reverses the ranking**: `init_offline_or_oss_perpetual` (`S(20) = 0.6733`) > `init_bundled_or_drm_storefront` (`S(20) = 0.5618`) > `init_cloud_mobile_or_ai_tethered` (`S(20) = 0.4832`, median `18 yr`).
3. **One-Way Ownership-Revocability Ratchet (`H3` — Supported)**: The share of launches currently classified as `cloud_revocable` rises monotonically across every exogenous launch epoch: **`8.33%`** (`1948–1989`, `4/48`) → **`39.36%`** (`1990–2007`, `37/94`) → **`67.86%`** (`2008–2021`, `76/112`) → **`85.71%`** (`2022–2026`, `36/42`), a **`+77.38 pp`** (**`10.29x`**) structural ratchet.
4. **2022–2026 AI-Native Early Mortality Is Elevated but Horizon-Limited (`H4` — Partially Supported, Horizon-Limited)**: AI-native launches (`n = 32`, `maxT = 4 yr`) record `S(1) = 0.8719`, `S(3) = 0.8138`, `S(4) = 0.6781` (`RMST(3) = 2.7281 yr`, `RMST(4) = 3.5419 yr`) versus `2008–2021` web/mobile launches (`n = 67`): `S(1) = 0.9851`, `S(3) = 0.9240`, `S(4) = 0.8624` (`RMST(3) = 2.9478 yr`, `RMST(4) = 3.8717 yr`). Exact log-rank tests sit directly on the conventional significance threshold: `tau = 3` gives `chi2 = 3.0789` (`p = 0.0793`), and `tau = 4` gives `chi2 = 3.8417` (`p = 0.0500`).
5. **User-Utility vs. Vendor-Entity Survival Divergence (`H5` — Supported)**: Across the **`10`** terminally shut-down `cloud_revocable` games (`soe-star-wars-galaxies`, `zynga-farmville`, `onlive-cloud-gaming`, `ubisoft-the-crew`, `blizzard-overwatch-1`, `google-stadia`, `square-enix-babylons-fall`, `sony-concord`, `ubisoft-xdefiant`, `wb-multiversus`), **`0/10`** remain natively playable post-shutdown. Across the **`11`** terminally shut-down `oss_local_first` projects, **`10/11`** preserved functional lineage (`8` direct community forks plus OpenJDK successor for `apache-harmony` and CNCF Apache-2.0 relicensed continuation for `rethinkdb-db`; only `caldera-openlinux` liquidated via Chapter 11).

---

## 2. Cohort Construction, `era_class` Outcome-Contamination Audit & Exogenous `t = 0` Design (`View #80`)

SQLite View `#80` (`v_software_survival_panel`, `packages/cli/src/db-builder.ts`) projects **`296` rows (`1:1` over `v_software_product_cohort`, zero fan-out, zero `'other'` classifications)**. It resolves four structural hazards identified during pre-implementation read-only SQLite auditing:

- **Retrospective `era_class` Contamination Caught**: In the upstream cohort schema, `era_class = 'pre_ai'` (`74` rows) contains **`0` active and `0` zombie products by construction** (only products already dead before `2022` receive `pre_ai`; surviving contemporaries migrate into `spanning = 190`; `ai_era = 32`). Using `era_class` in survival analysis would guarantee artificial `100%` mortality in `pre_ai`. View `#80` therefore defines exogenous `release_year` **`launch_epoch`** buckets (`1948–1989`, `1990–2007`, `2008–2021`, `2022–2026`).
- **Exogenous `t = 0` Ownership Classification**: `initial_ownership_regime` maps strictly from `initial_distribution_model` at launch (`init_offline_or_oss_perpetual`: `132`; `init_bundled_or_drm_storefront`: `38`; `init_cloud_mobile_or_ai_tethered`: `126`).
- **Same-Year `0`-Year Exits**: Five products exited in their launch year (`quibi-streaming`, `meta-galactica`, `casetext-cocounsel`, `38-studios-amalur`, `sony-concord`). View `#80` maps `analysis_duration_years = MAX(0.5, CAST(observed_lifespan_years AS REAL))` so **Kaplan-Meier**, log-rank, and **Cox** partial likelihoods evaluate strictly positive finite times.
- **Competing Events & Switch Timestamps**: `competing_event_code` distinguishes terminal death (`1`: `105` = `75` `sunset` + `30` `failed_bankrupt`), acquisition (`2`: `25` `acquired`), and right-censoring at `2026` (`0`: `166` = `134` `active` + `32` undated `zombie`). Broad perpetual-to-recurring switchers (`is_broad_recurring_switcher = 1`) capture `38` transitions out of `100` `is_initial_perpetual` launches (`36` dated + `2` undated dead switchers: `google-stadia`, `caldera-openlinux`).

---

## 3. Segment-Stratified Kaplan-Meier, Nelson-Aalen, RMST & Cox PH Curves (`n = 296`)

All survival estimates below use the non-parametric **Kaplan-Meier** (1958) product-limit estimator with Greenwood standard errors, log-log `95%` confidence intervals, Brookmeyer-Crowley (1982) median intervals, Nelson-Aalen (1972/1978) cumulative hazards, and Royston-Parmar (2013) Restricted Mean Survival Time (`RMST(tau)`).

| Segment | `n` | Deaths | `maxT` (yr) | `S(1)` | `S(5)` | `S(10)` | `S(15)` | `S(20)` | `S(30)` | Median (95% CI) | `RMST(10)` | `RMST(20)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `desktop_creative_os_devtools` | `96` | `35` | `69` | `0.9896` | `0.9572` | `0.8362` | `0.7541` | `0.6666` | `0.5835` | `NR (27, null)` | `9.3731` | `17.0139` |
| `oss_local_first` | `40` | `11` | `39` | `1.0000` | `0.9722` | `0.7994` | `0.7402` | `0.6554` | `0.6554` | `NR (20, null)` | `9.4924` | `16.8891` |
| `b2b_web_saas` | `120` | `42` | `27` | `0.9665` | `0.8383` | `0.6668` | `0.5862` | `0.5189` | `null` | `22 (15, null)` | `8.5410` | `14.4981` |
| `games_drm_storefronts` | `40` | `17` | `41` | `0.8750` | `0.7955` | `0.6270` | `0.5175` | `0.5175` | `0.5175` | `NR (8, null)` | `7.9595` | `13.4079` |

**Multivariate Cox Proportional Hazards (Efron vs. Breslow Ties & Time-Split Diagnostics)**:

| Cox Model (Reference Baseline) | Covariate | Efron HR (95% CI) | Wald `p` | Breslow HR | Early-Window HR | Late-Window HR |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `segment_vs_desktop_baseline` (`LRT = 8.8781`, `df = 3`, `p = 0.0310`, split `t = 10`) | `is_b2b_web_saas` | `1.7569 (1.1039–2.7961)` | `0.0175` | `1.7481` | `2.2959` | `1.2270` |
| `segment_vs_desktop_baseline` | `is_games_drm` | `1.8166 (1.0132–3.2572)` | `0.0451` | `1.8030` | `2.8091` | `0.7747` |
| `segment_vs_desktop_baseline` | `is_oss_local_first` | `0.9182 (0.4650–1.8131)` | `0.8059` | `0.9186` | `1.1733` | `0.7107` |
| `initial_ownership_vs_offline_baseline` (`LRT = 9.1380`, `df = 2`, `p = 0.0104`, split `t = 10`) | `init_bundled_or_drm` | `1.3744 (0.7754–2.4361)` | `0.2762` | `1.3708` | `1.1534` | `1.6982` |
| `initial_ownership_vs_offline_baseline` | `init_cloud_mobile_ai` | `1.9418 (1.2640–2.9832)` | `0.0025` | `1.9279` | `1.9904` | `1.7308` |
| `launch_epoch_vs_1990_2007_baseline` (`LRT = 41.5023`, `df = 3`, `p < 0.0001`, split `t = 4`) | `epoch_1948_1989` | `1.1035 (0.6162–1.9762)` | `0.7404` | `1.1011` | `0.0000`* | `1.2194` |
| `launch_epoch_vs_1990_2007_baseline` | `epoch_2008_2021` | `2.9794 (1.8040–4.9204)` | `<0.0001` | `2.9366` | `3.2471` | `2.8255` |
| `launch_epoch_vs_1990_2007_baseline` | `epoch_2022_2026` | `16.3556 (6.4115–41.7229)` | `<0.0001` | `15.6391` | `15.4957` | `1.0000`* |

*Note on time-split monotone separation*: `1948–1989` records zero deaths inside `t <= 4` (pushing early-window HR to `0.0000`), and `2022–2026` has zero observations with `t > 4` (leaving late-window HR unidentifiable at `1.0000`). Both Efron (1977) and Breslow (1974) full-horizon fits converge tightly and agree to `< 1%` across segment and ownership models. Time-split HRs expose **non-proportionality** in `games_drm_storefronts` (`2.81` early → `0.77` late) and `b2b_web_saas` (`2.30` early → `1.23` late), confirming why **RMST** and **Mantel-Haenszel** comparisons supplement **Cox** hazard ratios (Grambsch & Therneau 1994). In contrast, `init_cloud_mobile_ai` stays remarkably proportional across early (`1.99`) and late (`1.73`) windows.

---

## 4. Pre-AI vs. AI-Era Launch-Epoch Survival (`1948–2026+`) & Short-Horizon Censoring Bounds

| Exogenous Launch Epoch | `n` | Deaths | `maxT` | `S(1)` | `S(3)` | `S(5)` | `S(10)` | `S(15)` | `S(20)` | `S(30)` | `RMST(3)` | `RMST(10)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `1948-1989` | `48` | `19` | `69` | `1.0000` | `1.0000` | `1.0000` | `0.9370` | `0.8306` | `0.6815` | `0.5963` | `3.0000` | `9.8537` |
| `1990-2007` | `94` | `29` | `36` | `1.0000` | `0.9787` | `0.9574` | `0.8394` | `0.7744` | `0.7172` | `0.6599` | `3.0000` | `9.4880` |
| `2008-2021` | `112` | `47` | `18` | `0.9821` | `0.9365` | `0.8539` | `0.6135` | `0.5125` | `null` | `null` | `2.9464` | `8.4696` |
| `2022-2026` | `42` | `10` | `4` | `0.8059` | `0.7634` | `null` | `null` | `null` | `null` | `null` | `2.5879` | `null` |

Strictly refusing extrapolation beyond `maxObservedT` prevents projecting `2022–2026` (`maxT = 4 yr`) into `5–30 yr` survival curves. Against *all* pre-2022 launches (`n = 254`), `2022–2026` (`n = 42`, `10` deaths) exhibits a sharp early-mortality spike (`log-rank tau = 4`: `O = 10` vs. `E = 2.1182`, `chi2 = 33.5799`, `p < 0.0001`). However, comparing `ai_native_2022_plus` (`n = 32`, `S(1) = 0.8719`, `S(3) = 0.8138`, `S(4) = 0.6781`) strictly against its closest structural peer — **`2008–2021` web/mobile launches** (`n = 67`, `S(1) = 0.9851`, `S(3) = 0.9240`, `S(4) = 0.8624`) — narrows the gap substantially (`tau = 3`: `O = 5` vs. `E = 2.6116`, `chi2 = 3.0789`, `p = 0.0793`; `tau = 4`: `O = 6` vs. `E = 3.0662`, `chi2 = 3.8417`, `p = 0.0500`). Part of the apparent `2022–2026` gap reflects higher zero-cost experimentation and rapid foundation-model obsolescence (e.g., `meta-galactica`, `casetext-cocounsel`), rather than purely weaker long-run equilibrium viability.

---

## 5. Competing Risks (`Aalen-Johansen`) & Dual Anti-Immortal-Time Collapse

### 5.1 Non-Parametric Aalen-Johansen Competing-Risks CIF (`105` Deaths vs. `25` Acquisitions)

Treating M&A acquisitions (`n = 25`) purely as non-informative censoring overstates terminal death probability. **Aalen-Johansen** subdistribution cumulative incidence functions guarantee exact probability conservation (`sFree + cifDeath + cifAcquired === 1.0000`, verified `identityGap = 0` to `1e-12` across every horizon):

| Segment | `n` | Deaths | Acquired | Censored | `CIF_death(10)` | `CIF_acq(10)` | `S_free(10)` | `CIF_death(20)` | `CIF_acq(20)` | `S_free(20)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `desktop_creative_os_devtools` | `96` | `35` | `8` | `53` | `0.1610` | `0.0428` | `0.7962` | `0.3213` | `0.0544` | `0.6243` |
| `oss_local_first` | `40` | `11` | `3` | `26` | `0.1987` | `0.0286` | `0.7727` | `0.3345` | `0.0584` | `0.6071` |
| `b2b_web_saas` | `120` | `42` | `12` | `66` | `0.3171` | `0.0629` | `0.6200` | `0.4477` | `0.1161` | `0.4363` |
| `games_drm_storefronts` | `40` | `17` | `2` | `21` | `0.3605` | `0.0508` | `0.5887` | `0.4633` | `0.0508` | `0.4859` |

### 5.2 Immortal-Time Bias Collapse #1: Perpetual → Subscription Switching (`Mantel-Byar` + `Simon-Makuch` + Landmarks)

Of `100` products launched under perpetual ownership or maintenance licenses, **`38`** later switched into broad recurring models (`36` dated switchers with switch age min `5` / median `24` / mean `24.89` / max `42` yr, plus `2` undated dead switchers: `google-stadia` and `caldera-openlinux`). Because a product **must survive** to age `24` (median) to switch, naive fixed-group assignment grants decades of "immortal time" to switchers (Suissa 2008; Anderson, Cain & Gelber 1983). Applying **Mantel-Byar** (`1974`) (`exposed_at_t iff switched && switchTime !== null && switchTime < t`) and **Simon-Makuch** (`1984`) eliminates that bias:

| Test Specification | `n` | Switchers | `O_sw` | `E_sw` | Variance | `chi2` | `p`-value | Unswitched PY (Rate/100 PY) | Switched PY (Rate/100 PY) | `chi2` Collapse |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Naive Fixed-Group (`n = 98` dated) | `98` | `36` | `0` | `17.2994` | `8.3174` | `35.9812` | `<0.0001` | — | — | Baseline |
| **Mantel-Byar (`n = 98` dated)** | `98` | `36` | `0` | `2.4986` | `1.9641` | `3.1787` | `0.0746` | `2,019` (`1.7335`) | `363` (`0.0000`) | **`-91.17%`** |
| Naive Fixed-Group (`n = 100` all) | `100` | `38` | `2` | `18.2969` | `8.8144` | `30.1312` | `<0.0001` | — | — | Baseline |
| **Mantel-Byar (`n = 100` midpoint)** | `100` | `38` | `2` | `2.6698` | `2.1259` | `0.2110` | `0.6460` | `2,026` (`1.7275`) | `370` (`0.5405`) | **`-99.30%`** |

Landmark checks confirm zero statistically significant post-landmark switching advantage across all tested horizons (`L = 5`: `1` switched / `89` unswitched, `chi2 = 0.4708`, `p = 0.4926`; `L = 10`: `1` / `75`, `chi2 = 0.3490`, `p = 0.5547`; `L = 15`: `5` / `60`, `chi2 = 0.6320`, `p = 0.4266`; `L = 20`: `9` / `46`, `chi2 = 0.6667`, `p = 0.4142`).

### 5.3 Immortal-Time Bias Collapse #2: End-of-Life Revocability Tier vs. Exogenous `t = 0` Ownership Regime

| Stratification Basis | Tier / Regime | `n` | Deaths | `S(5)` | `S(10)` | `S(15)` | `S(20)` | `S(30)` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| *End-of-life (Biased)* | `drm_tethered` | `64` | `13` | `0.9688` | `0.8891` | `0.8373` | **`0.8373`** | `0.7632` |
| *End-of-life (Biased)* | `cloud_revocable` | `153` | `54` | `0.8176` | `0.6516` | `0.5893` | `0.5453` | `0.5193` |
| *End-of-life (Biased)* | `offline_perpetual` | `79` | `38` | `0.9596` | `0.7619` | `0.6237` | **`0.4611`** | `0.3737` |
| **Exogenous `t = 0`** | `init_offline_or_oss_perpetual` | `132` | `44` | `0.9457` | `0.7987` | `0.7553` | **`0.6733`** | `0.5946` |
| **Exogenous `t = 0`** | `init_bundled_or_drm_storefront` | `38` | `16` | `0.8940` | `0.7856` | `0.5949` | `0.5618` | `0.5150` |
| **Exogenous `t = 0`** | `init_cloud_mobile_or_ai_tethered` | `126` | `45` | `0.8246` | `0.6470` | `0.5520` | **`0.4832`** | `null` |

---

## 6. The One-Way Ownership-Revocability Ratchet, View `#79` Policy Overlay & User-Utility Survival

### 6.1 `3×3` Launch-to-Current Ownership Transition Matrix (`n = 296`)

| Initial `t = 0` Ownership Regime | `offline_perpetual` | `drm_tethered` | `cloud_revocable` | Total |
| :--- | :---: | :---: | :---: | :---: |
| `init_offline_or_oss_perpetual` | `68 (51.52%)` | `42 (31.82%)` | `22 (16.67%)` | `132` |
| `init_bundled_or_drm_storefront` | `11 (28.95%)` | `20 (52.63%)` | `7 (18.42%)` | `38` |
| `init_cloud_mobile_or_ai_tethered` | **`0 (0.00%)`** | `2 (1.59%)` | `124 (98.41%)` | `126` |

Direction counts confirm structural asymmetry: **`71`** products eroded toward stricter DRM or cloud revocability, **`214`** stayed stable, and **`11`** opened from bundled/storefront models to `offline_perpetual` (e.g., mainframe/open-source/DRM-free exceptions) — while **zero (`0/126`) cloud/mobile/AI launches ever moved backward into `offline_perpetual`**.

### 6.2 Launch-Epoch `cloud_revocable` Ratchet & View `#79` Policy Counter-Movement Overlay

| Launch Epoch | `n` | `cloud_revocable` | Share (%) | `drm_tethered` | `offline_perpetual` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `1948-1989` | `48` | `4` | `8.33%` | `21` | `23` |
| `1990-2007` | `94` | `37` | `39.36%` | `22` | `35` |
| `2008-2021` | `112` | `76` | `67.86%` | `21` | `15` |
| `2022-2026` | `42` | `36` | **`85.71%`** | `0` | `6` |

Calendar-time regulatory friction from View `#79` (`v_digital_ownership_revocation_events`, `31` events across `1993–2026`: `13` `eula_lockout_or_shutdown` + `18` `statutory_or_judicial_countermovement`) tracks this ratchet directly: `1990s` (`0` lockouts / `1` statutory) → `2000s` (`1` / `1`) → `2010s` (`2` / `8`) → `2020s` (`10` / `8`, concentrated in `2023–2026` post-shutdown EULA backlash and `ECI(2024)000007` / CA `AB 2426`).

### 6.3 User-Utility vs. Vendor-Entity Survival Divergence

When a vendor shuts down a `cloud_revocable` game (`10` terminal games in our cohort), vendor-entity exit instantaneously kills **native user utility** (`0/10` playable without unauthorized emulation/private servers). Conversely, across `11` terminal `oss_local_first` projects, **`10/11`** maintained user-utility continuity via community or foundation lineage (`xfree86-server`, `mandriva-linux`, `centos-linux`, `truecrypt-crypto`, `apache-harmony` → OpenJDK, `hudson-ci`, `sun-opensolaris`, `cyanogenmod-rom`, `rethinkdb-db` → CNCF Apache-2.0, `coreos-container-linux`; only `caldera-openlinux` liquidated outright).

---

## 7. Disjoint `supply_layer` Pre-AI vs. AI-Era Launch Deltas (`v_software_supply_series`, `1,004` Rows)

Rather than pooling registries across incompatible units (`package_or_code_volume` vs. `commercial_app_or_game_storefront`), `analyze:software-history` computes deltas strictly within each `(supply_layer, series_kind, registry_source, metric_name)` series (`13` registries, `54` metrics):

| `supply_layer` | `registry_source` | `metric_name` | Baseline | Latest | Ratio | `%Δ` | Role |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `package_or_code_volume` | `cargo` | `cargo_active_crates_stock` | `2021`: `73,683` | `2026`: `431,564` | `5.86x` | `+485.70%` | AI/Rust surge |
| `package_or_code_volume` | `other_open_registry` | `swh_archived_unique_source_files_stock` | `2021`: `9.84B` | `2026`: `32.24B` | `3.28x` | `+227.56%` | Archival volume |
| `package_or_code_volume` | `other_open_registry` | `swh_archived_origins_stock` | `2021`: `153.54M` | `2026`: `469.35M` | `3.06x` | `+205.68%` | Repository count |
| `package_or_code_volume` | `pypi` | `pypi_active_projects_stock` | `2021`: `348,146` | `2026`: `956,933` | `2.75x` | `+174.87%` | Python/ML surge |
| `package_or_code_volume` | `npm` | `npm_active_packages_stock` | `2021`: `1.83M` | `2026`: `4.79M` | `2.62x` | `+161.54%` | Spam-exposed (`+31.24%` wedge) |
| `package_or_code_volume` | `rubygems` | `rubygems_active_gems_stock` | `2021`: `169,768` | `2024`: `183,623` | `1.08x` | `+8.16%` | **Negative control** |
| `commercial_app_or_game_storefront` | `steam` | `steam_gamalytic_games_released_annual` | `2021`: `10,268` | `2026`: `34,858` | `3.39x` | `+239.48%` | Storefront flow |
| `commercial_app_or_game_storefront` | `apple_app_store` | `apple_app_store_transparency_active_apps_stock` | `2022`: `1.78M` | `2024`: `1.96M` | `1.10x` | `+10.00%` | Gatekept stock (`24.85%–27.53%` rejections) |
| `commercial_app_or_game_storefront` | `google_play` | `google_play_appbrain_active_apps_stock` | `2021`: `2.78M` | `2026`: `2.24M` | `0.80x` | `-19.55%` | Post-purge contraction |
| `commercial_app_or_game_storefront` | `google_play` | `google_play_appbrain_apps_unpublished_annual` | `2022`: `708,742` | `2026`: `484,796` | `0.68x` | `-31.60%` | Storefront pruning flow |

Storefront gatekeeping (`Google Play` net stock contraction `-19.55%`; `Apple` steady `+10.00%`) starkly contrasts with frictionless package/repository registries (`Cargo 5.86x`, `SWH files 3.28x`, `PyPI 2.75x`, `npm 2.62x`).

---

## 8. Left-Truncation Sensitivity, Manski `zombie` Bounds & Six-Pillar Steelmanned Counter-Evidence

### 8.1 Left-Truncation Infant-Mortality Sensitivity (`psi in {1, 2, 5, 10}`, `tau = 10 yr`)

Because pre-web `1948–1989` software catalogs systematically omitted short-lived infant failures (Turnbull 1976; Heckman 1979; Woodroofe 1985), observed `S(10) = 0.9370` (`0` deaths in `t <= 5`) is strictly an upper bound. Calibrating unobserved infant failures against the `2008–2021` reference early failure rate (`0.1461`, `base = 7` infant deaths) vs. `1990–2007` observed early deaths (`base = 4`):

| Epoch | Observed `S(10)` (`psi = 1x`) | `psi = 2x` (`delta pp`) | `psi = 5x` (`delta pp`) | `psi = 10x` (`delta pp`) | Calibration Basis |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `1948-1989` (`n = 48`) | `0.9370` | `0.8178 (-11.92 pp)` | `0.5918 (-34.52 pp)` | `0.4052 (-53.18 pp)` | `calibrated_2008_2021_reference` (`+7/+28/+63` infant deaths) |
| `1990-2007` (`n = 94`) | `0.8394` | `0.8052 (-3.42 pp)` | `0.7173 (-12.21 pp)` | `0.6070 (-23.24 pp)` | `observed_early_deaths` (`+4/+16/+36` infant deaths) |

Under just `psi = 5x` unobserved pre-web infant failures, `1948–1989` `S(10)` (`0.5918`) falls **below** observed `2008–2021` `S(10)` (`0.6135`), demonstrating why historical era comparisons must never ignore left-truncation.

### 8.2 Manski Partial-Identification Bounds Over `32` Undated `zombie` Rows

| Stratum | `n` | `zombie` | `S(5)` `[Worst, Best]` (Width) | `S(10)` `[Worst, Best]` (Width) | `S(20)` `[Worst, Best]` (Width) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `all_cohort` | `296` | `32` | `[0.8593, 0.8916]` (`3.23 pp`) | `[0.6744, 0.7393]` (`6.49 pp`) | `[0.4795, 0.5872]` (`10.77 pp`) |
| `desktop_creative_os_devtools` | `96` | `11` | `[0.9463, 0.9572]` (`1.09 pp`) | `[0.8254, 0.8362]` (`1.08 pp`) | `[0.5854, 0.6666]` (`8.12 pp`) |
| `oss_local_first` | `40` | `4` | `[0.9722, 0.9722]` (`0.00 pp`) | `[0.7698, 0.7994]` (`2.96 pp`) | `[0.5197, 0.6554]` (`13.57 pp`) |
| `b2b_web_saas` | `120` | `14` | `[0.7849, 0.8383]` (`5.34 pp`) | `[0.5462, 0.6668]` (`12.06 pp`) | `[0.3905, 0.5189]` (`12.84 pp`) |
| `games_drm_storefronts` | `40` | `3` | `[0.7424, 0.7955]` (`5.31 pp`) | `[0.5470, 0.6270]` (`8.00 pp`) | `[0.4471, 0.5175]` (`7.04 pp`) |

### 8.3 Six-Pillar Steelmanned Counter-Evidence

1. **Left-Truncation & Curated-Cohort Historical Notability Bias**: Pre-web `1948–1989` `S(5) = 1.0000` is an archival upper bound caused by unrecorded infant failures; primary inference anchors against `2008–2021` and `psi` sensitivity sweeps (Turnbull 1976; Heckman 1979; Woodroofe 1985).
2. **Informative Censoring, M&A Competing Risks & Undated `zombie` Ambiguity**: The `25` `acquired` exits combine strategic successes with distressed rescues; `32` undated `zombie` rows widen `20`-year survival intervals by `7.04–13.57 pp` (Fine & Gray 1999; Putter et al. 2007; Manski 1997).
3. **Small-Sample Power, Short `2022–2026` Follow-Up (`<= 4 yr`) & Non-Proportional Hazards**: AI-native launches (`n = 32`, `maxT = 4 yr`) yield borderline `tau = 3` `chi2 = 3.0789` (`p = 0.0793`); time-split Cox HRs detect non-PH in games/SaaS, requiring RMST and extended follow-up (Grambsch & Therneau 1994; Royston & Parmar 2013).
4. **Legitimate Cloud/Subscription Welfare, Patching & CapEx Trade-Offs**: Cloud delivery funds continuous CVE remediation, real-time collaboration, multi-device sync, and GPU-hosted inference that explain rational user adoption despite revocability loss (Cusumano, Kahl & Suárez 2014; Ceccagnoli et al. 2012).
5. **Registry-Level OSS Abandonment vs. Curated Landmark OSS Resilience**: The `10/11` fork/successor rate reflects landmark OSS ecosystems, not median GitHub/PyPI packages where abandonment dominates (Comino, Manenti & Parisi 2007; Coelho & Valente 2017; Valiev, Vasilescu & Herbsleb 2018; Avelino et al. 2019).
6. **Supply-Volume Surge vs. Commercial-Survival Construct Separation**: Package-registry creation surges (including `npm`'s spam wedge) and experimentation option value (Boudreau 2012) must never be conflated with firm survival or pooled across registries.

---

## 9. Bidirectional `2027–2035` Falsification Matrix & Downstream Handoffs

| Hypothesis | Bull / Persistence Falsification Trigger (`2027–2035`) | Bear / Regime-Break Confirmation Trigger (`2027–2035`) |
| :--- | :--- | :--- |
| `H1` (Immortal-time switch neutrality) | Balanced `>= 100`-product prospective cohort shows `Mantel-Byar` `p < 0.01` survival gain for subscription switchers post-switch | Replicated prospective Mantel-Byar `p > 0.20` with nonzero post-switch termination events in legacy seat-SaaS incumbents |
| `H2` (Exogenous `t = 0` ownership ordering) | `2022–2028` cloud/AI-native launches sustain `S(10) >= 0.70`, matching historical offline/OSS launches | `2022–2028` cloud/AI-native cohort realizes `S(10) <= 0.50` while local-first/OSS cohorts hold `S(10) >= 0.65` |
| `H3` (One-way revocability ratchet) | `>= 25%` of top-20 new `2027–2031` software launches ship verifiable offline-capable perpetual or EU-mandated EOL unlock binaries | `cloud_revocable` share holds `>= 85%` with `0` major commercial cloud-to-offline reversals |
| `H4` (AI-era early mortality compression) | Extended `2022–2026` follow-up (`tau = 8`) converges within `+/- 5 pp` of `2008–2021` web/mobile (`S(8)`) | Extended `2022–2026` `S(8)` stays `>= 15 pp` below `2008–2021` web/mobile (`p < 0.01` log-rank) |
| `H5` (User-utility fork protection) | Statutory end-of-life mandates keep `>= 80%` of newly sunset commercial cloud games natively playable post-shutdown | Unpatched cloud-game shutdowns remain `< 10%` playable while `>= 75%` of retired major OSS projects preserve active forks |

**Completed Ring 2C Links & Downstream Handoffs**:
- **`P10.10` (Complete)**: [`historical-laws-of-software-longevity.md`](./historical-laws-of-software-longevity.md) synthesizes `L1–L6`; Wave 3 authored [Ring 2C Master Index](./README.md) & [Entity Catalog](./product-cohort-and-ownership-events-catalog.md) and promoted both Ring 2C→2D mechanisms strictly to **`partially_observed`** (`18` `src-p10*` IDs each).
- **`P11.03` / `P11.07`**: Couple AI-era survival hazards and `H3`/`H4` bounds directly with `SEC EDGAR` SaaS panel NDR/EV compression (`P11.01`) and `4–5` yr platform-timing frameworks.
- **`P13.11` & Observatory Lens 12 (`P12.13`)**: Replicate Python `lifelines`/PyMC Bayesian survival checks directly against `dist/ai-research.sqlite` View `#80 v_software_survival_panel` (`296` rows).

*Note on excluded already-canonical literature (prose cross-reference only, `0` duplicate URLs)*: Bresnahan & Greenstein (1999, `W2112390372`), Farrell & Klemperer (2007, `W3125061297`), Decan et al. (2019, `W2766195476`), and Zhou et al. (2020, `W3090035558`).

---

## 10. References (`40/40` `src-p1009-oa-*`, OpenAlex `CC0-1.0`, Wave 2 `structured_digest_only` Digests)

*Post-Wave 2/3 provenance note: all `40/40` `src-p1009-oa-*` works (`207,904` cumulative cites) carry SHA-verified local digests under `content/sources/digests/p1009-*.md` within `3,583/3,583 = 100.0%` global local `.md` coverage.*

| # | Pillar | `source_id` | Published | Live Cites | Authors & Title |
| :---: | :---: | :--- | :---: | :---: | :--- |
| 1 | P1 | `src-p1009-oa-kaplan-meier-1958` | `1958-06-01` | `52,956` | Edward L. Kaplan, Paul Meier — Nonparametric Estimation from Incomplete Observations |
| 2 | P1 | `src-p1009-oa-cox-1972` | `1972-01-01` | `50,130` | David Roxbee Cox — Regression Models and Life-Tables |
| 3 | P1 | `src-p1009-oa-peto-peto-1972` | `1972-01-01` | `3,946` | Richard Peto, Julian Peto — Asymptotically Efficient Rank Invariant Test Procedures |
| 4 | P1 | `src-p1009-oa-nelson-1972` | `1972-11-01` | `1,038` | Wayne B. Nelson — Theory and Applications of Hazard Plotting for Censored Failure Data |
| 5 | P1 | `src-p1009-oa-breslow-1974` | `1974-03-01` | `2,169` | N. E. Breslow — Covariance Analysis of Censored Survival Data |
| 6 | P1 | `src-p1009-oa-efron-1977` | `1977-09-01` | `1,575` | Bradley Efron — The Efficiency of Cox's Likelihood Function for Censored Data |
| 7 | P1 | `src-p1009-oa-aalen-1978` | `1978-07-01` | `1,894` | Odd Olai Aalen — Nonparametric Inference for a Family of Counting Processes |
| 8 | P1 | `src-p1009-oa-fine-gray-1999` | `1999-06-01` | `15,523` | Jason P. Fine, Robert J. Gray — A Proportional Hazards Model for the Subdistribution of a Competing Risk |
| 9 | P1 | `src-p1009-oa-putter-fiocco-geskus-2007` | `2006-10-10` | `3,018` | Hein Putter, Marta F. Fiocco, Ronald Bertus Geskus — Tutorial in biostatistics: competing risks and multi-state models |
| 10 | P1 | `src-p1009-oa-royston-parmar-2013` | `2013-12-07` | `1,387` | Patrick J Royston, Mahesh Parmar — Restricted mean survival time: an alternative to the hazard ratio for the design and analysis of randomized trials with a time-to-event outcome |
| 11 | P2 | `src-p1009-oa-mantel-byar-1974` | `1974-03-01` | `475` | Nathan Mantel, David P. Byar — Evaluation of Response-Time Data Involving Transient States: An Illustration Using Heart-Transplant Data |
| 12 | P2 | `src-p1009-oa-turnbull-1976` | `1976-07-01` | `2,155` | Bruce W. Turnbull — The Empirical Distribution Function with Arbitrarily Grouped, Censored and Truncated Data |
| 13 | P2 | `src-p1009-oa-heckman-1979` | `1979-01-01` | `34,500` | James J. Heckman — Sample Selection Bias as a Specification Error |
| 14 | P2 | `src-p1009-oa-brookmeyer-crowley-1982` | `1982-03-01` | `947` | Ron Brookmeyer, John J. Crowley — A Confidence Interval for the Median Survival Time |
| 15 | P2 | `src-p1009-oa-anderson-cain-gelber-1983` | `1983-11-01` | `1,309` | J R Anderson, Kevin C. Cain, Richard D. Gelber — Analysis of survival by tumor response |
| 16 | P2 | `src-p1009-oa-simon-makuch-1984` | `1984-01-01` | `418` | Richard M Simon, Robert W. Makuch — A non-parametric graphical representation of the relationship between survival and the occurrence of an event |
| 17 | P2 | `src-p1009-oa-woodroofe-1985` | `1985-03-01` | `600` | Michael B. Woodroofe — Estimating a Distribution Function with Truncated Data |
| 18 | P2 | `src-p1009-oa-grambsch-therneau-1994` | `1994-08-01` | `6,742` | Patricia M. Grambsch, Terry M. Therneau — Proportional hazards tests and diagnostics based on weighted residuals |
| 19 | P2 | `src-p1009-oa-manski-1997` | `1997-11-01` | `489` | Charles F. Manski — Monotone Treatment Response |
| 20 | P2 | `src-p1009-oa-suissa-2008` | `2008-01-07` | `2,254` | Samy Suissa — Immortal Time Bias in Pharmacoepidemiology |
| 21 | P3 | `src-p1009-oa-gort-klepper-1982` | `1982-09-01` | `1,856` | Michael Gort, Steven Klepper — Time Paths in the Diffusion of Product Innovations |
| 22 | P3 | `src-p1009-oa-jovanovic-1982` | `1982-05-01` | `5,946` | Boyan Jovanovic — Selection and the Evolution of Industry |
| 23 | P3 | `src-p1009-oa-freeman-carroll-hannan-1983` | `1983-10-01` | `2,260` | John Freeman, Glenn Robert Carroll, Michael T. Hannan — The Liability of Newness: Age Dependence in Organizational Death Rates |
| 24 | P3 | `src-p1009-oa-dunne-roberts-samuelson-1988` | `1988-01-01` | `2,018` | Timothy Dunne, Mark J. Roberts, Larry Samuelson — Patterns of Firm Entry and Exit in U.S. Manufacturing Industries |
| 25 | P3 | `src-p1009-oa-klepper-graddy-1990` | `1990-01-01` | `912` | Steven Klepper, Elizabeth A. Graddy — The Evolution of New Industries and the Determinants of Market Structure |
| 26 | P3 | `src-p1009-oa-hopenhayn-1992` | `1992-09-01` | `3,431` | Hugo A. Hopenhayn — Entry, Exit, and Firm Dynamics in Long Run Equilibrium |
| 27 | P3 | `src-p1009-oa-suarez-utterback-1995` | `1995-01-01` | `1,037` | Fernando F. Suárez, James M. Utterback — Dominant designs and the survival of firms |
| 28 | P3 | `src-p1009-oa-agarwal-gort-1996` | `1996-08-01` | `595` | Rajshree Agarwal, Michael Gort — The Evolution of Markets and Entry, Exit and Survival of Firms |
| 29 | P3 | `src-p1009-oa-christensen-suarez-utterback-1998` | `1998-12-01` | `794` | Clayton M. Christensen, Fernando F. Suárez, James M. Utterback — Strategies for Survival in Fast-Changing Industries |
| 30 | P3 | `src-p1009-oa-klepper-2002` | `2002-01-01` | `489` | Steven Klepper — Firm Survival and the Evolution of Oligopoly |
| 31 | P4 | `src-p1009-oa-greenstein-1993` | `1993-01-01` | `165` | Shane M. Greenstein — Did Installed Base Give an Incumbent Any (Measurable) Advantages in Federal Computer Procurement? |
| 32 | P4 | `src-p1009-oa-comino-manenti-parisi-2007` | `2007-11-19` | `163` | Stefano Comino, Fabio M. Manenti, Maria Laura Parisi — From planning to mature: On the success of open source projects |
| 33 | P4 | `src-p1009-oa-boudreau-2012` | `2011-09-28` | `917` | Kevin J. Boudreau — Let a Thousand Flowers Bloom? An Early Look at Large Numbers of Software App Developers |
| 34 | P4 | `src-p1009-oa-ceccagnoli-2012` | `2012-03-01` | `1,126` | Marco Ceccagnoli, Chris Forman, Peng Huang — Cocreation of Value in a Platform Ecosystem: The Case of Enterprise Software |
| 35 | P4 | `src-p1009-oa-cusumano-kahl-suarez-2014` | `2014-03-03` | `689` | Michael A. Cusumano, Steven J. Kahl, Fernando F. Suárez — Services, industry evolution, and the competitive strategies of product firms |
| 36 | P4 | `src-p1009-oa-tiwana-2015` | `2015-04-24` | `584` | Amrit Tiwana — Evolutionary Competition in Platform Ecosystems |
| 37 | P4 | `src-p1009-oa-coelho-valente-2017` | `2017-08-21` | `285` | Jailton Junior de Sousa Coelho, Marco Tulio Valente — Why modern open source projects fail |
| 38 | P4 | `src-p1009-oa-valiev-vasilescu-herbsleb-2018` | `2018-10-26` | `210` | Marat Valiev, Bogdan Vasilescu, James D. Herbsleb — Ecosystem-level determinants of sustained activity in open-source projects (PyPI) |
| 39 | P4 | `src-p1009-oa-zhu-liu-2018` | `2018-08-28` | `737` | Feng Zhu, Qihong Liu — Competing with complementors: An empirical look at Amazon.com |
| 40 | P4 | `src-p1009-oa-avelino-2019-abandonment` | `2019-09-01` | `165` | Guilherme Amaral Avelino, Eleni Constantinou, Marco Túlio Valente, Alexander Serebrenik — On the abandonment and survival of open source projects |
