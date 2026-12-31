# Software Product Cohort (`296/296`) & Digital Ownership / Revocation Events Catalog (`31/31`) (`Ring 2C · Paper X`)

> **Compliance Banner — Academic Non-Investment-Advice, Anti-Survivorship, Outcome-Contamination Warning & Zero Scalar Pooling (`SPEC.md` §4.3C & §9.7, `AGENTS.md` §4)**
>
> - **Academic Research / Non-Investment-Advice**: Every software-history, monetization, SEC EDGAR, statutory, and survival record below is strictly reproducible academic economic, legal, and biostatistical research — never financial or investment advice.
> - **Anti-Survivorship & Outcome-Contamination Warning (`era_class = 'pre_ai'`)**: Do **not** compare survival across `era_class` directly: `era_class = 'pre_ai'` (`n = 74`) contains **`0` `active` and `0` `zombie` products by construction** (`51` `sunset`, `21` `failed_bankrupt`, `2` `acquired`). Stratify longevity strictly by exogenous `release_year` `launch_epoch` and exogenous `t = 0` `initial_ownership_regime` (View `#80` `v_software_survival_panel`).
> - **Zero Scalar Pooling**: Neither `v_software_product_cohort` (`#78`), `v_digital_ownership_revocation_events` (`#79`), nor `v_software_survival_panel` (`#80`) computes any pooled composite index (`pooledSoftwareSurvivalScore: null`, `pooledSoftwareLongevityLawScore: null`, `pooledDigitalOwnershipScore: null`).
> - **Live Canonical Snapshot (`2026-12-31`, Post-Wave 1–4 & R1–R2, `0.10.0-phase10`, live repo `0.11.0-phase11`)**: `87,105` canonical rows across `65 / 67` populated tables (`86` SQL views / `87` JSON exports, `ADAPTER_REGISTRY = 91`, `210` `prisma_logs`) · **`296 / 296` `software_product_cohort`** (`105` terminal deaths, `25` acquired, `32` undated zombies) · **`31 / 31` `v_digital_ownership_revocation_events`** (`13` EULA/shutdown + `18` statutory/judicial, **`0/31` `other-*` placeholders**) · `16` Wave 1 Ring 2C `milestones` (`2017–2026`) · `586` `orgs` (incl. `+10` Ring 2C & `+11` Ring 2D W1 stewards) · **`651` Phase 10 sources** (`4` verbatim OSI open-cards + `647` grounded digests = **`4,177 / 4,177 = 100.0%` global local `.md`**).

---

## 1. Quick Navigation Summary Matrices (Live SQLite Views `#78`, `#79`, `#80`)

### 1.1 Segment × Lifecycle Status Matrix (`v_software_product_cohort`, `n = 296`)

| Segment | `active` | `sunset` | `zombie` | `failed_bankrupt` | `acquired` | Terminal Deaths | Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `desktop_creative_os_devtools` | `42` | `26` | `11` | `9` | `8` | `35` | **`96`** |
| `b2b_web_saas` | `52` | `28` | `14` | `14` | `12` | `42` | **`120`** |
| `games_drm_storefronts` | `18` | `13` | `3` | `4` | `2` | `17` | **`40`** |
| `oss_local_first` | `22` | `8` | `4` | `3` | `3` | `11` | **`40`** |
| **Total** | **`134`** | **`75`** | **`32`** | **`30`** | **`25`** | **`105`** | **`296`** |

### 1.2 Exogenous `t = 0` Ownership Regime × Current Tier `3×3` Ratchet (`v_software_survival_panel`, `n = 296`)

*Zero `init_cloud_mobile_or_ai_tethered` products ever reverted to `offline_perpetual` (`0 / 126`), proving the one-way revocability ratchet.*

| Exogenous `t = 0` `initial_ownership_regime` | `offline_perpetual` | `drm_tethered` | `cloud_revocable` | Total |
| :--- | :---: | :---: | :---: | :---: |
| `init_offline_or_oss_perpetual` | `68` | `42` | `22` | **`132`** |
| `init_bundled_or_drm_storefront` | `11` | `20` | `7` | **`38`** |
| `init_cloud_mobile_or_ai_tethered` | `0` | `2` | `124` | **`126`** |
| **Total** | **`79`** | **`64`** | **`153`** | **`296`** |

### 1.3 `era_class` × Lifecycle Status — Outcome-Contamination Audit (`n = 296`)

| `era_class` | `active` | `sunset` | `zombie` | `failed_bankrupt` | `acquired` | Total | Audit Caveat |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `pre_ai` | `0` | `51` | `0` | `21` | `2` | **`74`** | `0` active / `0` zombie by construction — **do not** use for naive survival comparisons |
| `spanning` | `112` | `18` | `31` | `9` | `20` | **`190`** | Launched pre-2022 and still active, acquired, zombie, or exited across epochs |
| `ai_era` | `22` | `6` | `1` | `0` | `3` | **`32`** | Severely right-censored (`2022–2025` launches; `<= 4` observed years) |

### 1.4 Digital Ownership & Revocation Events Summary (`v_digital_ownership_revocation_events`, `n = 31`)

| `event_regime` | Count | Span | `other-*` Placeholders |
| :--- | :---: | :---: | :---: |
| `eula_lockout_or_shutdown` | `13` | `2009–2024` | `0` |
| `statutory_or_judicial_countermovement` | `18` | `1993–2026` | `0` |
| **Total** | **`31`** | **`1993–2026`** | **`0 / 31`** |

---

## 2. Complete 1:1 Anchored Profiles — `296 / 296` `software_product_cohort` Products

### 2.1 Desktop, Creative, OS & DevTools (`desktop_creative_os_devtools`) (`n = 96`)

#### 1. IBM FORTRAN {#ibm-fortran-compiler}

- **ID**: `ibm-fortran-compiler` · **Vendor**: `ibm` (IBM Research, `US`, CIK `0000051143`) · **Release**: `1957` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `compiler_mainframe`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `69` yr (analysis `69` yr) · mechanism `Supplanted across new scientific workloads by open-source GCC/LLVM toolchains, Python, and MATLAB, surviving primarily as legacy maintenance for mainframe numerical archives.` · **Pricing Shift**: `1969` — IBM June 1969 unbundling separated program products from mainframe hardware leases, converting IBM compilers into separately priced software lines. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-grad-2002-ibm-unbundling.md`](../sources/digests/p1003-oa-grad-2002-ibm-unbundling.md) (`src-p1003-oa-grad-2002-ibm-unbundling`), [`p1003-oa-haigh-2002-software-1960s.md`](../sources/digests/p1003-oa-haigh-2002-software-1960s.md) (`src-p1003-oa-haigh-2002-software-1960s`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`)

#### 2. IBM OS/360 to z/OS {#ibm-os360-zos}

- **ID**: `ibm-os360-zos` · **Vendor**: `ibm` (IBM Research, `US`, CIK `0000051143`) · **Release**: `1964` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `mainframe_os`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `62` yr (analysis `62` yr) · **Pricing Shift**: `1969` — IBM unbundled software from System/360 hardware in 1969 and later shifted OS/390 and z/OS to recurring MSU capacity-based license fees tethered to mainframe hardware keys. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-grad-2002-ibm-unbundling.md`](../sources/digests/p1003-oa-grad-2002-ibm-unbundling.md) (`src-p1003-oa-grad-2002-ibm-unbundling`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`)

#### 3. IBM CICS {#ibm-cics}

- **ID**: `ibm-cics` · **Vendor**: `ibm` (IBM Research, `US`, CIK `0000051143`) · **Release**: `1969` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `transaction_monitor`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `annual_license_key` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `57` yr (analysis `57` yr) · **Pricing Shift**: `1969` — Launched as one of IBM first unbundled program products in 1969; later adopted sub-capacity MSU consumption billing (Tailored Fit Pricing) on z/OS. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-grad-2002-ibm-unbundling.md`](../sources/digests/p1003-oa-grad-2002-ibm-unbundling.md) (`src-p1003-oa-grad-2002-ibm-unbundling`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`)

#### 4. CP/M {#dri-cpm}

- **ID**: `dri-cpm` · **Vendor**: `digital-research` (Digital Research, Inc. (DRI), `US`) · **Release**: `1974` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `microcomputer_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `20` yr (analysis `20` yr) · exit `1994` (`Eclipsed on 16-bit PCs after IBM selected MS-DOS in 1981; Novell acquired Digital Research in 1991 and ended commercial CP/M-derived DR-DOS development by 1994.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`)

#### 5. Micro Focus COBOL {#micro-focus-cobol}

- **ID**: `micro-focus-cobol` · **Vendor**: `micro-focus` (Micro Focus International, `GB`) · **Release**: `1976` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `compiler_mainframe`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `47` yr (analysis `47` yr) · exit `2023` (`Micro Focus International was acquired by OpenText in January 2023 for approximately USD 5.8B enterprise value; COBOL products remain sold under OpenText maintenance.`) · **Pricing Shift**: `2017` — Following the 2017 HPE Software merger, Micro Focus accelerated enterprise Visual COBOL licensing toward term/annual subscription keys alongside legacy maintenance. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-haigh-2002-software-1960s.md`](../sources/digests/p1003-oa-haigh-2002-software-1960s.md) (`src-p1003-oa-haigh-2002-software-1960s`)

#### 6. SAS System {#sas-system}

- **ID**: `sas-system` · **Vendor**: `sas-institute` (SAS Institute Inc., `US`) · **Release**: `1976` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `statistical_enterprise`
- **Distribution**: `mainframe_bundled` → `desktop_subscription` · **Monetization**: `annual_license_key` → `seat_subscription` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `50` yr (analysis `50` yr) · **Pricing Shift**: `2019` — Transitioned from classic annual license-key site bundles toward SAS Viya cloud-ready seat and platform subscriptions with license-file enforcement. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 7. CATIA {#dassault-catia}

- **ID**: `dassault-catia` · **Vendor**: `dassault-systemes` (Dassault Systèmes SE, `FR`) · **Release**: `1977` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `cad_plm`
- **Distribution**: `mainframe_bundled` → `desktop_subscription` · **Monetization**: `perpetual_plus_maintenance` → `seat_subscription` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `49` yr (analysis `49` yr) · **Pricing Shift**: `2014` — Dassault Systèmes launched 3DEXPERIENCE (2014) to migrate CATIA aerospace/automotive accounts from legacy perpetual seats plus annual maintenance to named-user cloud/PLM subscriptions. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 8. DEC VMS / OpenVMS {#dec-vms-openvms}

- **ID**: `dec-vms-openvms` · **Vendor**: `digital-equipment` (Digital Equipment Corporation (DEC), `US`) · **Release**: `1977` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `minicomputer_os`
- **Distribution**: `mainframe_bundled` → `digital_download_perpetual` · **Monetization**: `perpetual_plus_maintenance` → `annual_license_key` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `49` yr (analysis `49` yr) · mechanism `Displaced by commodity Unix/Linux and x86 servers after DEC was acquired by Compaq (1998) and HP (2002); persists in narrow mission-critical maintenance under VSI.` · **Pricing Shift**: `2014` — HPE spun off active OpenVMS engineering to VMS Software Inc. (VSI) in 2014, which transitioned legacy perpetual PAK licenses to term-based x86-64 support contracts. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 9. Wang VS OS {#wang-vs-os}

- **ID**: `wang-vs-os` · **Vendor**: `wang-laboratories` (Wang Laboratories, Inc., `US`) · **Release**: `1977` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `minicomputer_os`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `15` yr (analysis `15` yr) · exit `1992` (`Wang Laboratories filed for Chapter 11 bankruptcy protection in August 1992 after failing to pivot from proprietary minicomputers and dedicated word processors to IBM-compatible PCs.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 10. WordStar {#micropro-wordstar}

- **ID**: `micropro-wordstar` · **Vendor**: `micropro` (MicroPro International, `US`) · **Release**: `1978` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `word_processor`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `21` yr (analysis `21` yr) · exit `1999` (`Delayed MS-DOS rewrite (WordStar 2000) broke keyboard muscle memory and file compatibility, ceding the market to WordPerfect and Microsoft Word before final discontinuation in 1999.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`)

#### 11. Oracle Database {#oracle-database}

- **ID**: `oracle-database` · **Vendor**: `oracle` (Oracle Corporation, `US`, CIK `0001341439`) · **Release**: `1979` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `enterprise_rdbms`
- **Distribution**: `mainframe_bundled` → `web_saas` · **Monetization**: `perpetual_plus_maintenance` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `47` yr (analysis `47` yr) · **Pricing Shift**: `2017` — Introduced Universal Credits and Autonomous Database OCPU/ECPU consumption metering in OCI (2017 onward) alongside legacy processor-metric licenses plus 22% annual support. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-sec-oracle.md`](../sources/digests/p1003-sec-oracle.md) (`src-p1003-sec-oracle`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 12. SAP R/2 to S/4HANA {#sap-r2-s4hana}

- **ID**: `sap-r2-s4hana` · **Vendor**: `sap` (SAP SE, `DE`, CIK `0001000184`) · **Release**: `1979` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `enterprise_erp`
- **Distribution**: `mainframe_bundled` → `web_saas` · **Monetization**: `perpetual_plus_maintenance` → `seat_subscription` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `47` yr (analysis `47` yr) · **Pricing Shift**: `2021` — RISE with SAP (2021) shifted enterprise ERP customers from on-premises perpetual licenses plus 22% maintenance to bundled Full User Equivalent cloud subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-sec-sap.md`](../sources/digests/p1003-sec-sap.md) (`src-p1003-sec-sap`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 13. VisiCalc {#visicorp-visicalc}

- **ID**: `visicorp-visicalc` · **Vendor**: `visicorp` (VisiCorp (Personal Software), `US`) · **Release**: `1979` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `spreadsheet`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `1985` (`Outflanked on IBM PC by Lotus 1-2-3 while crippled by the VisiCorp vs. Software Arts copyright lawsuit; VisiCorp collapsed and sold assets to Paladin Software in 1984-1985.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-bricklin-visicalc-wb.md`](../sources/digests/p1003-bricklin-visicalc-wb.md) (`src-p1003-bricklin-visicalc-wb`)

#### 14. dBASE {#ashton-tate-dbase}

- **ID**: `ashton-tate-dbase` · **Vendor**: `ashton-tate` (Ashton-Tate Corporation, `US`) · **Release**: `1980` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `desktop_database`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `46` yr (analysis `46` yr) · mechanism `Buggy dBASE IV release (1988), xBase clone wars (FoxPro/Clipper), and Borland acquisition (1991) eroded share to Microsoft Access/SQL; niche Windows editions remain maintained by dBase LLC.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`)

#### 15. WordPerfect {#wordperfect}

- **ID**: `wordperfect` · **Vendor**: `wordperfect-corp` (WordPerfect Corporation (Satellite Software International), `US`) · **Release**: `1980` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `word_processor`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `46` yr (analysis `46` yr) · mechanism `Late GUI port to Windows 3.1/95 allowed Microsoft Office suite bundling to capture enterprise word processing; persists as a niche legal/government maintenance suite under Corel/Alludo.` · **Pricing Shift**: `1996` — Sold to Novell (1994) and Corel (1996), transitioning into Corel WordPerfect Office perpetual retail packages with serial-key product activation. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`)

#### 16. MS-DOS {#microsoft-ms-dos}

- **ID**: `microsoft-ms-dos` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `1981` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `microcomputer_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `19` yr (analysis `19` yr) · exit `2000` (`Absorbed into Windows 9x and retired as a standalone operating system with the final MS-DOS 8.0 bootstrap inside Windows Me in September 2000 before the NT kernel transition.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`), [`p1003-oa-evans-hagiu-schmalensee-2006.md`](../sources/digests/p1003-oa-evans-hagiu-schmalensee-2006.md) (`src-p1003-oa-evans-hagiu-schmalensee-2006`)

#### 17. Symbolics Genera {#symbolics-genera}

- **ID**: `symbolics-genera` · **Vendor**: `symbolics` (Symbolics, Inc., `US`) · **Release**: `1981` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `lisp_machine_os`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `12` yr (analysis `12` yr) · exit `1993` (`Symbolics filed Chapter 11 bankruptcy in 1993 during the AI winter and workstation collapse, as cheaper general-purpose Unix workstations ran Lisp faster than proprietary hardware.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 18. Xerox Star 8010 {#xerox-star}

- **ID**: `xerox-star` · **Vendor**: `xerox` (Xerox Corporation, `US`) · **Release**: `1981` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `gui_workstation_os`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `1989` (`Commercial adoption stalled at ~25,000 units due to USD 16,595 per-seat system cost and closed proprietary hardware; succeeded by ViewPoint before Xerox ended Star hardware in 1989.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 19. AutoCAD {#autodesk-autocad}

- **ID**: `autodesk-autocad` · **Vendor**: `autodesk` (Autodesk, Inc., `US`, CIK `0000769397`) · **Release**: `1982` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `cad_design`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `44` yr (analysis `44` yr) · **Pricing Shift**: `2016` — Ended new standalone perpetual AutoCAD licenses on January 31, 2016, converting global CAD users to named-user annual/monthly Autodesk subscriptions with online validation. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sec-autodesk.md`](../sources/digests/p1003-sec-autodesk.md) (`src-p1003-sec-autodesk`), [`p1003-oa-zhang-seidmann-2009.md`](../sources/digests/p1003-oa-zhang-seidmann-2009.md) (`src-p1003-oa-zhang-seidmann-2009`)

#### 20. Turbo Pascal {#borland-turbo-pascal}

- **ID**: `borland-turbo-pascal` · **Vendor**: `borland` (Borland Software Corporation, `US`) · **Release**: `1983` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `compiler_ide`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `12` yr (analysis `12` yr) · exit `1995` (`Replaced by Borland Windows RAD successor Delphi in February 1995 as DOS software development migrated to Win16/Win32 GUIs.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-oa-evans-hagiu-schmalensee-2006.md`](../sources/digests/p1003-oa-evans-hagiu-schmalensee-2006.md) (`src-p1003-oa-evans-hagiu-schmalensee-2006`)

#### 21. IBM Db2 {#ibm-db2}

- **ID**: `ibm-db2` · **Vendor**: `ibm` (IBM Research, `US`, CIK `0000051143`) · **Release**: `1983` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `enterprise_rdbms`
- **Distribution**: `mainframe_bundled` → `web_saas` · **Monetization**: `annual_license_key` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `43` yr (analysis `43` yr) · **Pricing Shift**: `2014` — Expanded from mainframe monthly license charges and distributed PVU keys to managed cloud Db2 on Cloud / dashDB consumption tiers starting in 2014. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 22. Lotus 1-2-3 {#lotus-123}

- **ID**: `lotus-123` · **Vendor**: `lotus-development` (Lotus Development Corporation, `US`) · **Release**: `1983` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `spreadsheet`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `30` yr (analysis `30` yr) · exit `2013` (`Delayed Windows transition ceded the spreadsheet category to Microsoft Excel and Office suite bundling; IBM discontinued Lotus 1-2-3 and SmartSuite sales in June 2013.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`)

#### 23. Novell NetWare {#novell-netware}

- **ID**: `novell-netware` · **Vendor**: `novell` (Novell, Inc., `US`) · **Release**: `1983` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `network_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `27` yr (analysis `27` yr) · exit `2010` (`Lost dominant LAN directory and file-sharing share to Microsoft Windows NT/Server bundling and Active Directory; general support ended in March 2010 after Open Enterprise Server migration.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 24. Apple Classic Mac OS / macOS {#apple-macos}

- **ID**: `apple-macos` · **Vendor**: `apple` (Apple Inc., `US`, CIK `0000320193`) · **Release**: `1984` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `42` yr (analysis `42` yr) · **Pricing Shift**: `2013` — Apple eliminated boxed/paid OS X upgrades with Mavericks (2013), bundling macOS at zero incremental software price with Apple hardware under App Store/Gatekeeper signing. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`), [`p1003-oa-evans-hagiu-schmalensee-2006.md`](../sources/digests/p1003-oa-evans-hagiu-schmalensee-2006.md) (`src-p1003-oa-evans-hagiu-schmalensee-2006`)

#### 25. DEC Ultrix {#dec-ultrix}

- **ID**: `dec-ultrix` · **Vendor**: `digital-equipment` (Digital Equipment Corporation (DEC), `US`) · **Release**: `1984` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `workstation_unix`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `11` yr (analysis `11` yr) · exit `1995` (`DEC consolidated MIPS/VAX Unix development into Alpha-based Digital UNIX (Tru64) by 1995, terminating Ultrix feature releases after version 4.5.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 26. MATLAB {#mathworks-matlab}

- **ID**: `mathworks-matlab` · **Vendor**: `mathworks` (The MathWorks, Inc., `US`) · **Release**: `1984` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `scientific_computing`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_plus_maintenance` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `42` yr (analysis `42` yr) · **Pricing Shift**: `2016` — Added annual term-license options alongside campus-wide Total Academic Headcount and MathWorks Software Maintenance renewals tethered to FlexNet license servers. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 27. Aldus PageMaker {#aldus-pagemaker}

- **ID**: `aldus-pagemaker` · **Vendor**: `aldus` (Aldus Corporation, `US`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `desktop_publishing`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `19` yr (analysis `19` yr) · exit `2004` (`Acquired by Adobe in its 1994 merger with Aldus; superseded by modern Adobe InDesign architecture and officially discontinued after PageMaker 7.0 in 2004.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 28. Atari TOS {#atari-tos}

- **ID**: `atari-tos` · **Vendor**: `atari-corp` (Atari Corporation, `US`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `11` yr (analysis `11` yr) · exit `1996` (`Atari Corporation exited computer hardware and dissolved into a reverse merger with JTS Corporation in 1996 (which subsequently entered Chapter 11 in 1998), terminating TOS platforms.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-katz-shapiro-1994.md`](../sources/digests/p1003-oa-katz-shapiro-1994.md) (`src-p1003-oa-katz-shapiro-1994`)

#### 29. Paradox {#borland-paradox}

- **ID**: `borland-paradox` · **Vendor**: `borland` (Borland Software Corporation, `US`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `desktop_database`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `41` yr (analysis `41` yr) · mechanism `Displaced by Microsoft Access bundled in Office Professional after Borland sold Paradox to Corel in 1996; continues only as a legacy database inside WordPerfect Office.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`)

#### 30. FileMaker {#claris-filemaker}

- **ID**: `claris-filemaker` · **Vendor**: `claris` (Claris International Inc., `US`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `desktop_database`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `41` yr (analysis `41` yr) · **Pricing Shift**: `2014` — Apple subsidiary Claris introduced FileMaker annual volume licensing and Team subscriptions starting around 2014-2018 alongside higher-priced perpetual single-user seats. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 31. AmigaOS {#commodore-amigaos}

- **ID**: `commodore-amigaos` · **Vendor**: `commodore-international` (Commodore International, `US`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `9` yr (analysis `9` yr) · exit `1994` (`Commodore International declared bankruptcy and entered liquidation in April 1994 amid falling PC clone hardware prices, marketing missteps, and fragmented third-party software support.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-katz-shapiro-1994.md`](../sources/digests/p1003-oa-katz-shapiro-1994.md) (`src-p1003-oa-katz-shapiro-1994`)

#### 32. Microsoft Windows {#microsoft-windows}

- **ID**: `microsoft-windows` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `41` yr (analysis `41` yr) · **Pricing Shift**: `2015` — Shifted consumer Windows 10/11 upgrades to rolling cloud-activated OEM/digital entitlements tied to Microsoft accounts while retaining perpetual retail/enterprise licenses. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`), [`p1003-oa-rochet-tirole-2006.md`](../sources/digests/p1003-oa-rochet-tirole-2006.md) (`src-p1003-oa-rochet-tirole-2006`)

#### 33. Softimage 3D / XSI {#softimage-3d}

- **ID**: `softimage-3d` · **Vendor**: `autodesk` (Autodesk, Inc., `US`, CIK `0000769397`) · **Release**: `1986` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `3d_animation`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `28` yr (analysis `28` yr) · exit `2014` (`Passed through Microsoft (1994) and Avid (1998) before Autodesk acquired Softimage in 2008; Autodesk discontinued XSI after version 2015 in March 2014 to consolidate on Maya and 3ds Max.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sec-autodesk.md`](../sources/digests/p1003-sec-autodesk.md) (`src-p1003-sec-autodesk`)

#### 34. Adobe Illustrator {#adobe-illustrator}

- **ID**: `adobe-illustrator` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `vector_graphics`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `39` yr (analysis `39` yr) · **Pricing Shift**: `2013` — In May 2013 Adobe ended future Creative Suite (CS6) perpetual upgrades and transitioned Illustrator exclusively into Creative Cloud monthly/annual seat subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`4`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-adobe-cc-2013-news.md`](../sources/digests/p1003-adobe-cc-2013-news.md) (`src-p1003-adobe-cc-2013-news`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`), [`p1003-oa-zhang-seidmann-2009.md`](../sources/digests/p1003-oa-zhang-seidmann-2009.md) (`src-p1003-oa-zhang-seidmann-2009`)

#### 35. HyperCard {#apple-hypercard}

- **ID**: `apple-hypercard` · **Vendor**: `apple` (Apple Inc., `US`, CIK `0000320193`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `hypermedia_authoring`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `17` yr (analysis `17` yr) · exit `2004` (`Overtaken by the open World Wide Web and never ported natively to Mac OS X; Apple officially discontinued HyperCard sales in March 2004 after years without major updates.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 36. IBM OS/2 {#ibm-os2}

- **ID**: `ibm-os2` · **Vendor**: `ibm` (IBM Research, `US`, CIK `0000051143`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `19` yr (analysis `19` yr) · exit `2006` (`Lost desktop developer network effects after the IBM-Microsoft split and Windows 95 launch; IBM stopped sales in December 2005 and ended standard OS/2 Warp support in December 2006.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 37. Microsoft PowerPoint {#microsoft-powerpoint}

- **ID**: `microsoft-powerpoint` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `presentation`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `39` yr (analysis `39` yr) · **Pricing Shift**: `2011` — Folded into Office 365 / Microsoft 365 recurring per-seat cloud subscriptions launched June 2011 while maintaining slower-cadence LTSC/Home perpetual SKUs. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`)

#### 38. QuarkXPress {#quarkxpress}

- **ID**: `quarkxpress` · **Vendor**: `quark` (Quark Software Inc., `US`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `desktop_publishing`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `39` yr (analysis `39` yr) · mechanism `Delayed Mac OS X release and aggressive Adobe InDesign/Creative Suite bundling stripped dominant publishing share; persists as a niche print-layout tool under PE ownership.` · **Pricing Shift**: `2018` — Following Quark 2017 private-equity buyout, introduced QuarkXPress Advantage annual subscription/maintenance plans alongside costly perpetual licenses. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 39. Synopsys Design Compiler {#synopsys-design-compiler}

- **ID**: `synopsys-design-compiler` · **Vendor**: `synopsys` (Synopsys, Inc., `US`, CIK `0000883241`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `eda_chip_design`
- **Distribution**: `mainframe_bundled` → `desktop_subscription` · **Monetization**: `annual_license_key` → `annual_license_key` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `39` yr (analysis `39` yr) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sec-synopsys.md`](../sources/digests/p1003-sec-synopsys.md) (`src-p1003-sec-synopsys`)

#### 40. FreeHand {#macromedia-freehand}

- **ID**: `macromedia-freehand` · **Vendor**: `macromedia` (Macromedia, Inc., `US`) · **Release**: `1988` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `vector_graphics`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `19` yr (analysis `19` yr) · exit `2007` (`Following Adobe USD 3.4B acquisition of Macromedia in 2005, Adobe halted FreeHand development in May 2007 to eliminate overlap with Adobe Illustrator.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 41. SGI IRIX {#sgi-irix}

- **ID**: `sgi-irix` · **Vendor**: `silicon-graphics` (Silicon Graphics, Inc. (SGI), `US`) · **Release**: `1988` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `workstation_unix`
- **Distribution**: `mainframe_bundled` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `18` yr (analysis `18` yr) · exit `2006` (`Silicon Graphics filed Chapter 11 bankruptcy in May 2006 (and again in 2009) and ceased MIPS/IRIX production in 2006 as commodity x86 Linux clusters with GPUs replaced proprietary workstations.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 42. Wolfram Mathematica {#wolfram-mathematica}

- **ID**: `wolfram-mathematica` · **Vendor**: `wolfram-research` (Wolfram Research, Inc., `US`) · **Release**: `1988` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `scientific_computing`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `38` yr (analysis `38` yr) · **Pricing Shift**: `2017` — Expanded annual desktop-plus-cloud subscriptions alongside Premier Service renewals and activation keys, later phasing out most standard perpetual individual upgrades. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 43. Quattro Pro {#borland-quattro-pro}

- **ID**: `borland-quattro-pro` · **Vendor**: `borland` (Borland Software Corporation, `US`) · **Release**: `1989` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `spreadsheet`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `37` yr (analysis `37` yr) · mechanism `Unable to overcome Microsoft Excel network effects and Office bundling despite multi-sheet innovation; remains in minimal legacy compatibility maintenance inside WordPerfect Office.` · **Pricing Shift**: `1996` — Acquired from Borland by Novell (1994) and Corel (1996), repackaged inside activated Corel WordPerfect Office perpetual bundles after aggressive USD 49 launch price wars. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-liebowitz-margolis-1994.md`](../sources/digests/p1003-oa-liebowitz-margolis-1994.md) (`src-p1003-oa-liebowitz-margolis-1994`)

#### 44. CorelDRAW {#coreldraw}

- **ID**: `coreldraw` · **Vendor**: `corel` (Corel Corporation (Alludo), `CA`) · **Release**: `1989` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `vector_graphics`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `37` yr (analysis `37` yr) · **Pricing Shift**: `2019` — Introduced recurring CorelDRAW Graphics Suite annual subscriptions alongside higher upfront one-time perpetual purchases following KKR acquisition of Corel (Alludo) in 2019. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-oa-zhang-seidmann-2009.md`](../sources/digests/p1003-oa-zhang-seidmann-2009.md) (`src-p1003-oa-zhang-seidmann-2009`)

#### 45. Lotus Notes / HCL Notes {#lotus-notes}

- **ID**: `lotus-notes` · **Vendor**: `lotus-development` (Lotus Development Corporation, `US`) · **Release**: `1989` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `enterprise_groupware`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_plus_maintenance` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `30` yr (analysis `30` yr) · exit `2019` (`IBM divested Lotus Notes/Domino to HCL Technologies as part of a USD 1.8B software sale closed July 2019; HCL actively ships Notes/Domino v12-v14 to legacy enterprises.`) · **Pricing Shift**: `2019` — After HCL completed its acquisition of IBM Notes/Domino in July 2019, licensing shifted toward HCL Complete Collaboration Bundle (CCB) annual per-user term entitlements. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`)

#### 46. NeXTSTEP {#next-nextstep}

- **ID**: `next-nextstep` · **Vendor**: `next-computer` (NeXT Computer, Inc., `US`) · **Release**: `1989` · **Epoch**: `1948-1989` · **Era**: `pre_ai` · **Category**: `workstation_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `1997` (`Apple acquired NeXT Computer in February 1997 for USD 429M; standalone NeXTSTEP/OpenStep was retired and absorbed into Mac OS X (Cocoa and Darwin foundations).`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 47. Adobe Photoshop {#adobe-photoshop}

- **ID**: `adobe-photoshop` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1990` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `raster_graphics`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `36` yr (analysis `36` yr) · **Pricing Shift**: `2013` — Moved from USD 699-999 boxed/CS6 perpetual licenses to Creative Cloud Photography/All-Apps subscriptions requiring recurring cloud entitlement verification from May 2013. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-adobe-cc-2013-news.md`](../sources/digests/p1003-adobe-cc-2013-news.md) (`src-p1003-adobe-cc-2013-news`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 48. Cadence Virtuoso {#cadence-virtuoso}

- **ID**: `cadence-virtuoso` · **Vendor**: `cadence` (Cadence Design Systems, Inc., `US`, CIK `0000813672`) · **Release**: `1990` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `eda_chip_design`
- **Distribution**: `mainframe_bundled` → `desktop_subscription` · **Monetization**: `annual_license_key` → `annual_license_key` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `36` yr (analysis `36` yr) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sec-cadence.md`](../sources/digests/p1003-sec-cadence.md) (`src-p1003-sec-cadence`)

#### 49. Microsoft Office / Microsoft 365 {#microsoft-office-365}

- **ID**: `microsoft-office-365` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `1990` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `office_suite`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `36` yr (analysis `36` yr) · **Pricing Shift**: `2011` — Launched Office 365 in June 2011 (rebranded Microsoft 365 in 2020), pivoting flagship desktop productivity from boxed perpetual licenses to recurring cloud-authenticated per-seat subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`), [`p1003-oa-zhang-seidmann-2009.md`](../sources/digests/p1003-oa-zhang-seidmann-2009.md) (`src-p1003-oa-zhang-seidmann-2009`)

#### 50. Adobe Premiere Pro {#adobe-premiere-pro}

- **ID**: `adobe-premiere-pro` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1991` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `video_editing`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `35` yr (analysis `35` yr) · **Pricing Shift**: `2013` — Ended perpetual desktop major releases after CS6 in May 2013, migrating professional nonlinear video editors onto recurring Creative Cloud subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-adobe-cc-2013-news.md`](../sources/digests/p1003-adobe-cc-2013-news.md) (`src-p1003-adobe-cc-2013-news`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 51. Pro Tools {#avid-pro-tools}

- **ID**: `avid-pro-tools` · **Vendor**: `avid-technology` (Avid Technology, Inc., `US`) · **Release**: `1991` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `digital_audio_workstation`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `35` yr (analysis `35` yr) · **Pricing Shift**: `2015` — Introduced Pro Tools subscriptions tethered to iLok licensing in 2015, paused new perpetual sales in 2022, then restored higher-priced perpetual options alongside subscriptions in 2023. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-avid-protools-sub.md`](../sources/digests/p1003-avid-protools-sub.md) (`src-p1003-avid-protools-sub`)

#### 52. PenPoint OS {#go-penpoint-os}

- **ID**: `go-penpoint-os` · **Vendor**: `go-corporation` (GO Corporation, `US`) · **Release**: `1991` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `handheld_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `1994` (`Early pen-computing hardware limits, handwriting recognition errors, and Windows for Pen Computing competition led AT&T to absorb and shut down GO Corporation in 1994.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 53. Intuit QuickBooks Desktop {#intuit-quickbooks-desktop}

- **ID**: `intuit-quickbooks-desktop` · **Vendor**: `intuit` (Intuit Inc., `US`, CIK `0000896878`) · **Release**: `1992` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `accounting_desktop`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `34` yr (analysis `34` yr) · **Pricing Shift**: `2021` — Intuit transitioned QuickBooks Desktop Pro/Premier to annual subscription-only licensing beginning with the 2022 release (2021 launch) and halted new US sales of non-Enterprise tiers in 2024. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-sec-intuit.md`](../sources/digests/p1003-sec-intuit.md) (`src-p1003-sec-intuit`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 54. Sun Solaris {#sun-solaris}

- **ID**: `sun-solaris` · **Vendor**: `sun-microsystems` (Sun Microsystems, Inc., `US`) · **Release**: `1992` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `workstation_unix`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_plus_maintenance` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `34` yr (analysis `34` yr) · mechanism `Displaced across enterprise servers by Red Hat/Ubuntu Linux on commodity x86 hardware; Oracle ended major Solaris 12 roadmap development in 2017 and maintains Solaris 11.4 in sustaining mode.` · **Pricing Shift**: `2010` — Following its 2010 acquisition of Sun Microsystems, Oracle closed OpenSolaris development and tied Solaris 11 patches and updates to paid annual Oracle Premier Support contracts. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1003-wp-batch1-mainframe.md`](../sources/digests/p1003-wp-batch1-mainframe.md) (`src-p1003-wp-batch1-mainframe`), [`p1003-sec-oracle.md`](../sources/digests/p1003-sec-oracle.md) (`src-p1003-sec-oracle`), [`p1003-oa-bresnahan-greenstein-1999.md`](../sources/digests/p1003-oa-bresnahan-greenstein-1999.md) (`src-p1003-oa-bresnahan-greenstein-1999`)

#### 55. Adobe Acrobat {#adobe-acrobat}

- **ID**: `adobe-acrobat` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `document_pdf`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `33` yr (analysis `33` yr) · **Pricing Shift**: `2015` — Acrobat DC (April 2015) shifted enterprise PDF creation and signing onto cloud Document Cloud subscriptions while retaining capped desktop perpetual releases until Acrobat 2020 EOL. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 56. Adobe After Effects {#adobe-after-effects}

- **ID**: `adobe-after-effects` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `motion_graphics`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `33` yr (analysis `33` yr) · **Pricing Shift**: `2013` — Transitioned exclusively from CS6 boxed perpetual licenses to Creative Cloud monthly/annual seat subscriptions starting May 2013. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-adobe-cc-2013-news.md`](../sources/digests/p1003-adobe-cc-2013-news.md) (`src-p1003-adobe-cc-2013-news`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 57. Logic Pro {#apple-logic-pro}

- **ID**: `apple-logic-pro` · **Vendor**: `apple` (Apple Inc., `US`, CIK `0000320193`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `digital_audio_workstation`
- **Distribution**: `physical_media_floppy_cd` → `mobile_app_store` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `33` yr (analysis `33` yr) · **Pricing Shift**: `2011` — Shifted from USD 499 boxed Logic Studio media to a USD 199 Mac App Store one-time purchase in December 2011 (later paired with optional USD 4.99/mo iPad subscription). · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 58. CodeWarrior {#metrowerks-codewarrior}

- **ID**: `metrowerks-codewarrior` · **Vendor**: `metrowerks` (Metrowerks, `CA`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `compiler_ide`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `1999` (`Motorola acquired Metrowerks in 1999 (later Freescale/NXP); Apple replaced CodeWarrior on macOS with free Xcode, confining CodeWarrior to embedded microcontroller lines.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 59. Magic Cap {#general-magic-magic-cap}

- **ID**: `general-magic-magic-cap` · **Vendor**: `general-magic` (General Magic, Inc., `US`) · **Release**: `1994` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `handheld_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2002` (`Pre-smartphone communicator market arrived before cellular data and affordable screens; General Magic abandoned Magic Cap in 1997 and filed bankruptcy liquidation in September 2002.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 60. Netscape Navigator {#netscape-navigator}

- **ID**: `netscape-navigator` · **Vendor**: `netscape` (Netscape Communications Corporation, `US`) · **Release**: `1994` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `web_browser`
- **Distribution**: `digital_download_perpetual` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `14` yr (analysis `14` yr) · exit `2008` (`Lost >80% browser share during the First Browser War against OS-bundled Internet Explorer; AOL ended official Netscape browser support on March 1, 2008.`) · **Pricing Shift**: `1998` — Responded to free Windows-bundled Internet Explorer by making Navigator free and open-sourcing Communicator code as Mozilla in early 1998 before AOL acquisition. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-oa-bresnahan-yin-2006.md`](../sources/digests/p1003-oa-bresnahan-yin-2006.md) (`src-p1003-oa-bresnahan-yin-2006`)

#### 61. Taligent CommonPoint {#taligent-commonpoint}

- **ID**: `taligent-commonpoint` · **Vendor**: `taligent` (Taligent, Inc., `US`) · **Release**: `1994` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `4` yr (analysis `4` yr) · exit `1998` (`Apple-IBM-HP joint venture missed desktop OS shipping windows due to over-engineered object frameworks; IBM absorbed Taligent in 1995 and dissolved it in January 1998.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 62. BeOS {#be-beos}

- **ID**: `be-beos` · **Vendor**: `be-inc` (Be Incorporated, `US`) · **Release**: `1995` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `desktop_os`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2001` (`OEM pre-install lockouts (alleged in Be v. Microsoft antitrust suit) blocked retail desktop scale; Be Inc. liquidated its intellectual property to Palm for USD 11M in August 2001.`) · **Pricing Shift**: `2000` — Be Inc. released a free downloadable BeOS 5 Personal Edition in 2000 to build developer momentum after losing the Apple OS replacement bid to NeXT. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-evans-hagiu-schmalensee-2006.md`](../sources/digests/p1003-oa-evans-hagiu-schmalensee-2006.md) (`src-p1003-oa-evans-hagiu-schmalensee-2006`)

#### 63. Borland / Embarcadero Delphi {#borland-delphi}

- **ID**: `borland-delphi` · **Vendor**: `borland` (Borland Software Corporation, `US`) · **Release**: `1995` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `compiler_ide`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `31` yr (analysis `31` yr) · mechanism `Lost mainstream application-development share to Microsoft .NET/Visual Studio, Java, and web stacks after creator Anders Hejlsberg left Borland (1996); maintained under Embarcadero/Idera.` · **Pricing Shift**: `2016` — Following Idera acquisition of Embarcadero (late 2015), Delphi shifted primary developer seats to annual term/subscription licenses with mandatory update maintenance. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`)

#### 64. SolidWorks {#dassault-solidworks}

- **ID**: `dassault-solidworks` · **Vendor**: `dassault-systemes` (Dassault Systèmes SE, `FR`) · **Release**: `1995` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `cad_design`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_plus_maintenance` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `31` yr (analysis `31` yr) · **Pricing Shift**: `2023` — Effective July 2023 Dassault mandated two years of cloud/subscription services on all new SolidWorks desktop perpetual licenses and raised recurring maintenance pricing. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-oa-choudhary-2007.md`](../sources/digests/p1003-oa-choudhary-2007.md) (`src-p1003-oa-choudhary-2007`)

#### 65. Internet Explorer {#microsoft-internet-explorer}

- **ID**: `microsoft-internet-explorer` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `1995` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `web_browser`
- **Distribution**: `mainframe_bundled` → `digital_download_perpetual` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `27` yr (analysis `27` yr) · exit `2022` (`Ceded web-standards leadership and developer share to Google Chrome and Chromium; Microsoft officially retired the IE 11 desktop application on June 15, 2022 in favor of Edge.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch3-office-browsers.md`](../sources/digests/p1003-wp-batch3-office-browsers.md) (`src-p1003-wp-batch3-office-browsers`), [`p1003-msft-ie-retire-2022.md`](../sources/digests/p1003-msft-ie-retire-2022.md) (`src-p1003-msft-ie-retire-2022`), [`p1003-oa-bresnahan-yin-2006.md`](../sources/digests/p1003-oa-bresnahan-yin-2006.md) (`src-p1003-oa-bresnahan-yin-2006`)

#### 66. Adobe Flash Player {#adobe-flash-player}

- **ID**: `adobe-flash-player` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1996` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `multimedia_runtime`
- **Distribution**: `digital_download_perpetual` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `24` yr (analysis `24` yr) · exit `2020` (`Excluded from Apple iOS (2010), superseded by open HTML5/WebGL/WebAssembly standards, and plagued by security CVEs; Adobe ended Flash Player support and blocked playback after Dec 31, 2020.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-adobe-flash-eol-2020.md`](../sources/digests/p1003-adobe-flash-eol-2020.md) (`src-p1003-adobe-flash-eol-2020`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 67. Palm OS {#palm-os}

- **ID**: `palm-os` · **Vendor**: `palm` (Palm, Inc., `US`) · **Release**: `1996` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `handheld_os`
- **Distribution**: `mainframe_bundled` → `mainframe_bundled` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `13` yr (analysis `13` yr) · exit `2009` (`Corporate splits (PalmSource/ACCESS), stalled Cobalt rewrite, and smartphone disruption by iPhone and Android ended Palm OS device launches with Palm transition to webOS in 2009.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-oa-gawer-cusumano-2013.md`](../sources/digests/p1003-oa-gawer-cusumano-2013.md) (`src-p1003-oa-gawer-cusumano-2013`)

#### 68. Symantec Visual Café {#symantec-visual-cafe}

- **ID**: `symantec-visual-cafe` · **Vendor**: `symantec` (Symantec Corporation (Gen Digital), `US`) · **Release**: `1996` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `java_ide`
- **Distribution**: `physical_media_floppy_cd` → `physical_media_floppy_cd` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2002` (`Symantec spun Visual Café off to WebGain in 1999; eclipsed by free Eclipse, NetBeans, and IntelliJ IDEA, it was discontinued when WebGain collapsed in 2002.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 69. JBuilder {#borland-jbuilder}

- **ID**: `borland-jbuilder` · **Vendor**: `borland` (Borland Software Corporation, `US`) · **Release**: `1997` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `java_ide`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_plus_maintenance` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `29` yr (analysis `29` yr) · mechanism `Displaced rapidly by free open-source Eclipse (IBM 2001) and JetBrains IntelliJ IDEA; rebased on Eclipse in 2006 and left in legacy maintenance under Embarcadero.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-oa-rochet-tirole-2006.md`](../sources/digests/p1003-oa-rochet-tirole-2006.md) (`src-p1003-oa-rochet-tirole-2006`)

#### 70. Microsoft Visual Studio {#microsoft-visual-studio}

- **ID**: `microsoft-visual-studio` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `1997` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `compiler_ide`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `29` yr (analysis `29` yr) · **Pricing Shift**: `2015` — Introduced free Visual Studio Community Edition alongside cloud-linked MSDN/Visual Studio monthly and annual Enterprise subscriptions in 2014-2015. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`)

#### 71. Autodesk Maya {#autodesk-maya}

- **ID**: `autodesk-maya` · **Vendor**: `autodesk` (Autodesk, Inc., `US`, CIK `0000769397`) · **Release**: `1998` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `3d_animation`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_plus_maintenance` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `28` yr (analysis `28` yr) · **Pricing Shift**: `2016` — Autodesk discontinued new perpetual Maya licenses in 2016 (following Alias acquisition in 2006), shifting animation studios onto named-user cloud-checked subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sec-autodesk.md`](../sources/digests/p1003-sec-autodesk.md) (`src-p1003-sec-autodesk`)

#### 72. Adobe InDesign {#adobe-indesign}

- **ID**: `adobe-indesign` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `1999` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `desktop_publishing`
- **Distribution**: `physical_media_floppy_cd` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `27` yr (analysis `27` yr) · **Pricing Shift**: `2013` — Shifted exclusively to Adobe Creative Cloud subscription licensing in May 2013 after CS6, halting standalone perpetual major-version releases. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-adobe-cc-2013-news.md`](../sources/digests/p1003-adobe-cc-2013-news.md) (`src-p1003-adobe-cc-2013-news`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 73. VMware vSphere / ESX {#vmware-vsphere}

- **ID**: `vmware-vsphere` · **Vendor**: `vmware` (VMware, Inc., `US`) · **Release**: `1999` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `virtualization_infra`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `perpetual_plus_maintenance` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `24` yr (analysis `24` yr) · exit `2023` (`Broadcom completed its acquisition of VMware on November 22, 2023; vSphere/VCF remain shipped under steep subscription-only bundling and reduced SKU counts.`) · **Pricing Shift**: `2023` — Immediately after closing its USD 69B acquisition in November 2023, Broadcom terminated perpetual vSphere licenses and consolidated SKUs into bundled core-based subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sec-broadcom.md`](../sources/digests/p1003-sec-broadcom.md) (`src-p1003-sec-broadcom`)

#### 74. SketchUp {#trimble-sketchup}

- **ID**: `trimble-sketchup` · **Vendor**: `trimble` (Trimble Inc., `US`, CIK `0000864749`) · **Release**: `2000` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `cad_3d_modeling`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `26` yr (analysis `26` yr) · **Pricing Shift**: `2020` — Trimble discontinued Classic perpetual SketchUp Pro licenses and maintenance plans on November 4, 2020, shifting commercial users strictly to annual SketchUp subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-sketchup-classic-end-2020.md`](../sources/digests/p1003-sketchup-classic-end-2020.md) (`src-p1003-sketchup-classic-end-2020`)

#### 75. JetBrains IntelliJ IDEA {#jetbrains-intellij-idea}

- **ID**: `jetbrains-intellij-idea` · **Vendor**: `jetbrains` (JetBrains s.r.o., `CZ`) · **Release**: `2001` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `compiler_ide`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `25` yr (analysis `25` yr) · **Pricing Shift**: `2015` — JetBrains announced Toolbox subscription-only licensing on Sep 3, 2015; after developer backlash, added a perpetual fallback license granting offline ownership of the version paid for after 12 months (Sep 18, 2015). · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-jetbrains-toolbox-2015.md`](../sources/digests/p1003-jetbrains-toolbox-2015.md) (`src-p1003-jetbrains-toolbox-2015`), [`p1003-jetbrains-perpetual-2015.md`](../sources/digests/p1003-jetbrains-perpetual-2015.md) (`src-p1003-jetbrains-perpetual-2015`)

#### 76. Red Hat Enterprise Linux {#red-hat-enterprise-linux}

- **ID**: `red-hat-enterprise-linux` · **Vendor**: `red-hat` (Red Hat, Inc., `US`) · **Release**: `2002` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `enterprise_linux_os`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `annual_license_key` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `17` yr (analysis `17` yr) · exit `2019` (`IBM closed its USD 34B acquisition of Red Hat in July 2019; RHEL remains actively developed and shipped as IBM core hybrid-cloud Linux subscription platform.`) · **Pricing Shift**: `2003` — Replaced retail boxed Red Hat Linux with annual per-socket RHEL support, certified updates, and indemnity subscriptions anchored to Red Hat Network entitlements. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch2-desktop-os.md`](../sources/digests/p1003-wp-batch2-desktop-os.md) (`src-p1003-wp-batch2-desktop-os`), [`p1003-sec-ibm.md`](../sources/digests/p1003-sec-ibm.md) (`src-p1003-sec-ibm`)

#### 77. DaVinci Resolve {#blackmagic-davinci-resolve}

- **ID**: `blackmagic-davinci-resolve` · **Vendor**: `blackmagic-design` (Blackmagic Design Pty Ltd, `AU`) · **Release**: `2004` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `video_editing`
- **Distribution**: `mainframe_bundled` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `active` · **Observed Lifespan**: `22` yr (analysis `22` yr) · **Pricing Shift**: `2011` — After acquiring da Vinci Systems in 2009, Blackmagic unbundled Resolve from USD 100k+ hardware grading consoles, shipping a free version and USD 295-995 one-time Studio license. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch5-cad-av-eda.md`](../sources/digests/p1003-wp-batch5-cad-av-eda.md) (`src-p1003-wp-batch5-cad-av-eda`), [`p1003-blackmagic-resolve.md`](../sources/digests/p1003-blackmagic-resolve.md) (`src-p1003-blackmagic-resolve`)

#### 78. Apple Aperture {#apple-aperture}

- **ID**: `apple-aperture` · **Vendor**: `apple` (Apple Inc., `US`, CIK `0000320193`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `photo_management`
- **Distribution**: `physical_media_floppy_cd` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2015` (`Apple discontinued Aperture development in June 2014 and removed it from the Mac App Store in April 2015, redirecting photographers to Apple Photos or Adobe Lightroom.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-apple-aperture-eol.md`](../sources/digests/p1003-apple-aperture-eol.md) (`src-p1003-apple-aperture-eol`), [`p1003-sec-apple.md`](../sources/digests/p1003-sec-apple.md) (`src-p1003-sec-apple`)

#### 79. Unity Engine {#unity-engine}

- **ID**: `unity-engine` · **Vendor**: `unity-technologies` (Unity Software Inc., `US`, CIK `0001810806`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `game_engine`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `21` yr (analysis `21` yr) · **Pricing Shift**: `2023` — After shifting to seat subscriptions in 2016, Unity announced a retroactive per-install Runtime Fee in Sep 2023; severe studio backlash forced full cancellation of the Runtime Fee on Sep 12, 2024. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sec-unity.md`](../sources/digests/p1003-sec-unity.md) (`src-p1003-sec-unity`), [`p1003-unity-runtime-cancel-2024.md`](../sources/digests/p1003-unity-runtime-cancel-2024.md) (`src-p1003-unity-runtime-cancel-2024`)

#### 80. Sublime Text {#sublime-text}

- **ID**: `sublime-text` · **Vendor**: `sublime-hq` (Sublime HQ Pty Ltd, `AU`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `code_editor`
- **Distribution**: `digital_download_perpetual` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `18` yr (analysis `18` yr) · **Pricing Shift**: `2021` — With Sublime Text 4 (May 2021), shifted from major-version one-time keys to USD 99 licenses including 3 years of rolling updates plus permanent offline fallback ownership. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sublime-licensing.md`](../sources/digests/p1003-sublime-licensing.md) (`src-p1003-sublime-licensing`)

#### 81. JetBrains PyCharm {#jetbrains-pycharm}

- **ID**: `jetbrains-pycharm` · **Vendor**: `jetbrains` (JetBrains s.r.o., `CZ`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `compiler_ide`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `16` yr (analysis `16` yr) · **Pricing Shift**: `2015` — Adopted JetBrains Toolbox subscriptions with perpetual fallback rights in September 2015 alongside free Apache-2.0 Community Edition (later unified into freemium PyCharm). · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-jetbrains-toolbox-2015.md`](../sources/digests/p1003-jetbrains-toolbox-2015.md) (`src-p1003-jetbrains-toolbox-2015`), [`p1003-jetbrains-perpetual-2015.md`](../sources/digests/p1003-jetbrains-perpetual-2015.md) (`src-p1003-jetbrains-perpetual-2015`)

#### 82. Sketch {#sketch-app}

- **ID**: `sketch-app` · **Vendor**: `sketch-bv` (Sketch B.V., `NL`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ui_design`
- **Distribution**: `digital_download_perpetual` → `desktop_subscription` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `16` yr (analysis `16` yr) · **Pricing Shift**: `2021` — Shifted from USD 99 one-year-update desktop keys toward Workspace seat subscriptions in 2021 while preserving a higher-priced standalone Mac-only perpetual fallback license. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-sketch-pricing.md`](../sources/digests/p1003-sketch-pricing.md) (`src-p1003-sketch-pricing`)

#### 83. Adobe Brackets {#adobe-brackets}

- **ID**: `adobe-brackets` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `code_editor`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2021` (`Superseded by Microsoft Visual Studio Code extension ecosystem and TypeScript performance; Adobe officially ended Brackets maintenance and support on September 1, 2021.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-adobe-brackets-eol.md`](../sources/open-cards/p1003-adobe-brackets-eol.md) (`src-p1003-adobe-brackets-eol`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 84. Atom {#github-atom}

- **ID**: `github-atom` · **Vendor**: `github` (GitHub, Inc., `US`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `code_editor`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2022` (`Electron-based rival Visual Studio Code (under same post-2018 Microsoft umbrella) captured community share and Codespaces velocity; GitHub archived Atom on December 15, 2022.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-github-atom-sunset-2022.md`](../sources/digests/p1003-github-atom-sunset-2022.md) (`src-p1003-github-atom-sunset-2022`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`)

#### 85. Affinity Designer {#serif-affinity-designer}

- **ID**: `serif-affinity-designer` · **Vendor**: `serif-europe` (Serif (Europe) Ltd., `GB`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `vector_graphics`
- **Distribution**: `mobile_app_store` → `digital_download_perpetual` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `drm_tethered` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2024` (`Serif (Europe) Ltd. was acquired by Canva in March 2024; Affinity remains shipped as Adobe-alternative vector/creative tooling backed by Canva.`) · **Pricing Shift**: `2024` — Following Canva acquisition in March 2024, Canva pledged perpetual licensing continuity plus free educational/nonprofit seats and later unified Affinity distribution inside Canva accounts. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-canva-affinity-2024.md`](../sources/digests/p1003-canva-affinity-2024.md) (`src-p1003-canva-affinity-2024`)

#### 86. Visual Studio Code {#microsoft-vs-code}

- **ID**: `microsoft-vs-code` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `2015` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `code_editor`
- **Distribution**: `digital_download_perpetual` → `digital_download_perpetual` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `11` yr (analysis `11` yr) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`), [`p1003-oa-gawer-cusumano-2013.md`](../sources/digests/p1003-oa-gawer-cusumano-2013.md) (`src-p1003-oa-gawer-cusumano-2013`)

#### 87. Figma {#figma-design}

- **ID**: `figma-design` · **Vendor**: `figma` (Figma, Inc., `US`, CIK `0001579878`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ui_design`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `10` yr (analysis `10` yr) · **Pricing Shift**: `2017` — Exited free beta in 2017 with collaborative browser-native freemium-to-seat subscriptions; remained independent after Adobe terminated its USD 20B merger in December 2023. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`4`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-sec-figma.md`](../sources/digests/p1003-sec-figma.md) (`src-p1003-sec-figma`), [`p1003-adobe-figma-term-2023.md`](../sources/digests/p1003-adobe-figma-term-2023.md) (`src-p1003-adobe-figma-term-2023`), [`p1003-uk-cma-adobe-figma-2023.md`](../sources/digests/p1003-uk-cma-adobe-figma-2023.md) (`src-p1003-uk-cma-adobe-figma-2023`)

#### 88. Adobe XD {#adobe-xd}

- **ID**: `adobe-xd` · **Vendor**: `adobe` (Adobe Inc., `US`, CIK `0000796343`) · **Release**: `2017` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ui_design`
- **Distribution**: `desktop_subscription` → `desktop_subscription` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `9` yr (analysis `9` yr) · mechanism `Lost multiplayer browser-native UI collaboration to Figma and was placed into maintenance mode in 2023 ahead of Adobe terminated USD 20B Figma merger inquiry.` · **Pricing Shift**: `2023` — Removed standalone purchase option in 2023 during the pending Figma acquisition, leaving Adobe XD available strictly in maintenance mode inside Creative Cloud All Apps subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`4`)**: [`p1003-wp-batch4-creative-ui.md`](../sources/digests/p1003-wp-batch4-creative-ui.md) (`src-p1003-wp-batch4-creative-ui`), [`p1003-adobe-figma-term-2023.md`](../sources/digests/p1003-adobe-figma-term-2023.md) (`src-p1003-adobe-figma-term-2023`), [`p1003-uk-cma-adobe-figma-2023.md`](../sources/digests/p1003-uk-cma-adobe-figma-2023.md) (`src-p1003-uk-cma-adobe-figma-2023`), [`p1003-sec-adobe.md`](../sources/digests/p1003-sec-adobe.md) (`src-p1003-sec-adobe`)

#### 89. Visual Studio for Mac {#microsoft-vs-for-mac}

- **ID**: `microsoft-vs-for-mac` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `2017` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `compiler_ide`
- **Distribution**: `digital_download_perpetual` → `digital_download_perpetual` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2024` (`Rebranded MonoDevelop/Xamarin Studio struggled with feature parity against Windows Visual Studio and Rider; Microsoft ended support on August 31, 2024 alongside Xamarin EOL.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`3`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-msft-vsmac-retire-2024.md`](../sources/digests/p1003-msft-vsmac-retire-2024.md) (`src-p1003-msft-vsmac-retire-2024`), [`p1003-msft-xamarin-eol-2024.md`](../sources/digests/p1003-msft-xamarin-eol-2024.md) (`src-p1003-msft-xamarin-eol-2024`)

#### 90. InVision Studio {#invision-studio}

- **ID**: `invision-studio` · **Vendor**: `invision` (InVisionApp Inc., `US`) · **Release**: `2018` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ui_design`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2024` (`Displaced by Figma unified browser design-plus-prototyping workflow; InVision formally announced and executed shutdown of its design collaboration services at year-end 2024.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-invision-shutdown-wb-2024.md`](../sources/digests/p1003-invision-shutdown-wb-2024.md) (`src-p1003-invision-shutdown-wb-2024`), [`p1003-oa-gawer-cusumano-2013.md`](../sources/digests/p1003-oa-gawer-cusumano-2013.md) (`src-p1003-oa-gawer-cusumano-2013`)

#### 91. Kite {#kite-ai-autocomplete}

- **ID**: `kite-ai-autocomplete` · **Vendor**: `kite-inc` (Kite (Manhattan Engineering Inc.), `US`) · **Release**: `2019` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `ai_coding_assistant`
- **Distribution**: `digital_download_perpetual` → `digital_download_perpetual` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `2022` (`Pre-LLM deep-learning autocomplete could not convert individual developers to paid tiers before GitHub Copilot arrived; Kite voluntarily shut down in November 2022 (not court bankruptcy).`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-kite-shutdown-wb-2022.md`](../sources/digests/p1003-kite-shutdown-wb-2022.md) (`src-p1003-kite-shutdown-wb-2022`), [`p1003-oa-schilling-2002.md`](../sources/digests/p1003-oa-schilling-2002.md) (`src-p1003-oa-schilling-2002`)

#### 92. Cursor {#cursor-ide}

- **ID**: `cursor-ide` · **Vendor**: `cursor` (Cursor (Anysphere), `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_native_ide`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Pricing Shift**: `2025` — Evolved from flat fast-request Pro quotas (2023) to tiered usage-pool seat subscriptions (Pro/Pro+/Ultra) in 2025 as frontier agentic inference costs scaled. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-cursor-series-c-2025.md`](../sources/digests/p1003-cursor-series-c-2025.md) (`src-p1003-cursor-series-c-2025`)

#### 93. GitHub Copilot Workspace {#github-copilot-workspace}

- **ID**: `github-copilot-workspace` · **Vendor**: `github` (GitHub, Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_native_ide`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2025` (`Launched as technical preview in April 2024; sunset as a standalone environment in May 2025 as GitHub folded multi-file agent workflows into VS Code Agent Mode and Copilot coding agent.`) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-github-copilot-ws-blog.md`](../sources/digests/p1003-github-copilot-ws-blog.md) (`src-p1003-github-copilot-ws-blog`), [`p1003-sec-microsoft.md`](../sources/digests/p1003-sec-microsoft.md) (`src-p1003-sec-microsoft`)

#### 94. Windsurf {#windsurf-ide}

- **ID**: `windsurf-ide` · **Vendor**: `windsurf` (Windsurf (Exafunction, Inc.), `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_native_ide`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2025` (`Following a terminated OpenAI bid and Google licensing/talent agreement, Cognition AI acquired Windsurf remaining IP, brand, and product in July 2025.`) · **Pricing Shift**: `2025` — Transitioned from Codeium free autocomplete plugin to Windsurf Pro credit-based seat subscriptions in 2024-2025 ahead of its July 2025 ownership split. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-cognition-windsurf-2025.md`](../sources/digests/p1003-cognition-windsurf-2025.md) (`src-p1003-cognition-windsurf-2025`), [`p1003-cursor-series-c-2025.md`](../sources/digests/p1003-cursor-series-c-2025.md) (`src-p1003-cursor-series-c-2025`)

#### 95. Zed {#zed-editor}

- **ID**: `zed-editor` · **Vendor**: `zed-industries` (Zed Industries, Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_native_ide`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Pricing Shift**: `2024` — Open-sourced core Rust editor in January 2024 (GPL/AGPL/Apache) with local-first editing and optional hosted Zed AI / collaboration subscriptions. · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-wp-batch6-devtools-ai.md`](../sources/digests/p1003-wp-batch6-devtools-ai.md) (`src-p1003-wp-batch6-devtools-ai`), [`p1003-zed-open-source-2024.md`](../sources/digests/p1003-zed-open-source-2024.md) (`src-p1003-zed-open-source-2024`)

#### 96. Claude Code {#anthropic-claude-code}

- **ID**: `anthropic-claude-code` · **Vendor**: `anthropic` (Anthropic, `US`, CIK `0002130357`) · **Release**: `2025` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_coding_agent`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `1` yr (analysis `1` yr) · **Tier**: `E1_DISCLOSED_EXACT`
- **Sources (`2`)**: [`p1003-claude-code-docs-2025.md`](../sources/digests/p1003-claude-code-docs-2025.md) (`src-p1003-claude-code-docs-2025`), [`p1003-oa-rochet-tirole-2006.md`](../sources/digests/p1003-oa-rochet-tirole-2006.md) (`src-p1003-oa-rochet-tirole-2006`)

### 2.2 B2B, Web, SaaS, Mobile & AI-Native (`b2b_web_saas`) (`n = 120`)

#### 1. GeoCities {#geocities-hosting}

- **ID**: `geocities-hosting` · **Vendor**: `geocities` (GeoCities (Beverly Hills Internet), `US`) · **Release**: `1994` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `consumer_web_hosting`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `15` yr (analysis `15` yr) · exit `2009` (`Yahoo permanently shut down U.S. GeoCities in October 2009, erasing tens of millions of user-created web pages absent third-party Archive Team mirrors.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-gawer-2020-boundaries.md`](../sources/digests/p1004-oa-gawer-2020-boundaries.md) (`src-p1004-oa-gawer-2020-boundaries`)

#### 2. AltaVista {#altavista-search}

- **ID**: `altavista-search` · **Vendor**: `digital-equipment` (Digital Equipment Corporation (DEC), `US`) · **Release**: `1995` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `web_search`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `18` yr (analysis `18` yr) · exit `2013` (`Lost search relevance and portal focus against Google PageRank; acquired by Overture then Yahoo before final shutdown in July 2013.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-goldfarb-tucker-2019.md`](../sources/digests/p1004-oa-goldfarb-tucker-2019.md) (`src-p1004-oa-goldfarb-tucker-2019`)

#### 3. Napster (Classic) {#napster-classic}

- **ID**: `napster-classic` · **Vendor**: `napster-inc` (Napster, Inc. (Classic), `US`) · **Release**: `1999` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `p2p_music_network`
- **Distribution**: `digital_download_perpetual` → `web_saas` · **Monetization**: `free_oss_commons` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `2002` (`Court injunctions from RIAA copyright infringement litigation shut down the P2P directory in 2001 and forced Chapter 11 bankruptcy liquidation in June 2002.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-goldfarb-tucker-2019.md`](../sources/digests/p1004-oa-goldfarb-tucker-2019.md) (`src-p1004-oa-goldfarb-tucker-2019`)

#### 4. Salesforce CRM {#salesforce-crm}

- **ID**: `salesforce-crm` · **Vendor**: `salesforce` (Salesforce AI Research, `US`, CIK `0001108524`) · **Release**: `1999` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `enterprise_crm`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `27` yr (analysis `27` yr) · **Pricing Shift**: `2024` — Layered Agentforce per-conversation consumption billing atop multi-decade per-seat cloud CRM subscriptions in September 2024. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1004-sec-salesforce.md`](../sources/digests/p1004-sec-salesforce.md) (`src-p1004-sec-salesforce`), [`p1004-salesforce-agentforce-2024.md`](../sources/digests/p1004-salesforce-agentforce-2024.md) (`src-p1004-salesforce-agentforce-2024`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-cusumano-2010-saas.md`](../sources/digests/p1004-oa-cusumano-2010-saas.md) (`src-p1004-oa-cusumano-2010-saas`)

#### 5. Atlassian Jira {#atlassian-jira}

- **ID**: `atlassian-jira` · **Vendor**: `atlassian` (Atlassian Corporation, `AU`, CIK `0001650372`) · **Release**: `2002` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `issue_tracking_devops`
- **Distribution**: `digital_download_perpetual` → `web_saas` · **Monetization**: `perpetual_plus_maintenance` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `24` yr (analysis `24` yr) · **Pricing Shift**: `2024` — Ended self-hosted perpetual Jira Server support in February 2024, steering customers onto cloud seat subscriptions or annual Data Center keys. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1004-sec-atlassian.md`](../sources/digests/p1004-sec-atlassian.md) (`src-p1004-sec-atlassian`), [`p1004-atlassian-cloud-migration.md`](../sources/digests/p1004-atlassian-cloud-migration.md) (`src-p1004-atlassian-cloud-migration`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-fan-kumar-whinston-2008.md`](../sources/digests/p1004-oa-fan-kumar-whinston-2008.md) (`src-p1004-oa-fan-kumar-whinston-2008`)

#### 6. Delicious {#delicious-bookmarks}

- **ID**: `delicious-bookmarks` · **Vendor**: `delicious-inc` (Delicious, Inc., `US`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `social_bookmarking`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `14` yr (analysis `14` yr) · exit `2017` (`Multiple neglected ownership transfers (Yahoo, AVOS, Science, Delicious Media) culminated in Pinboard acquiring and shutting down the service in June 2017.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-gawer-2020-boundaries.md`](../sources/digests/p1004-oa-gawer-2020-boundaries.md) (`src-p1004-oa-gawer-2020-boundaries`)

#### 7. DocuSign eSignature {#docusign-esignature}

- **ID**: `docusign-esignature` · **Vendor**: `docusign` (DocuSign, Inc., `US`, CIK `0001261333`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `esignature_workflow`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `23` yr (analysis `23` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-docusign.md`](../sources/digests/p1004-sec-docusign.md) (`src-p1004-sec-docusign`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`)

#### 8. Myspace {#myspace-social}

- **ID**: `myspace-social` · **Vendor**: `myspace-inc` (Myspace LLC, `US`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `social_network`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `23` yr (analysis `23` yr) · mechanism `Lost social-graph dominance to Facebook amid heavy ad clutter, poor performance, and a 2019 server-migration data loss destroying 12 years of uploads.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-eisenmann-2011-envelopment.md`](../sources/digests/p1004-oa-eisenmann-2011-envelopment.md) (`src-p1004-oa-eisenmann-2011-envelopment`)

#### 9. Skype {#skype-communications}

- **ID**: `skype-communications` · **Vendor**: `skype-technologies` (Skype Technologies S.a.r.l., `LU`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `voip_messaging`
- **Distribution**: `digital_download_perpetual` → `web_saas` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `22` yr (analysis `22` yr) · exit `2025` (`Microsoft permanently retired consumer Skype in May 2025 after multi-year migration toward Teams following Zoom and WhatsApp displacement.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-skype-retire-2025.md`](../sources/digests/p1004-skype-retire-2025.md) (`src-p1004-skype-retire-2025`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 10. Splunk Enterprise / Cloud {#splunk-enterprise}

- **ID**: `splunk-enterprise` · **Vendor**: `splunk` (Splunk Inc., `US`, CIK `0001353283`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `siem_log_analytics`
- **Distribution**: `digital_download_perpetual` → `web_saas` · **Monetization**: `perpetual_plus_maintenance` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `21` yr (analysis `21` yr) · exit `2024` (`Acquired by Cisco Systems for $28B in March 2024, consolidating independent log-analytics SIEM ownership inside an enterprise networking incumbent.`) · **Pricing Shift**: `2019` — Transitioned from perpetual ingest-volume licenses to renewable term and workload-based cloud consumption contracts prior to Cisco acquisition. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-splunk.md`](../sources/digests/p1004-sec-splunk.md) (`src-p1004-sec-splunk`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-fan-kumar-whinston-2008.md`](../sources/digests/p1004-oa-fan-kumar-whinston-2008.md) (`src-p1004-oa-fan-kumar-whinston-2008`)

#### 11. Basecamp {#basecamp-saas}

- **ID**: `basecamp-saas` · **Vendor**: `37signals` (37signals LLC, `US`) · **Release**: `2004` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `project_management`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `22` yr (analysis `22` yr) · **Pricing Shift**: `2023` — Repackaged pricing into a flat unlimited-user Pro Unlimited tier and a smaller per-user option while opposing hyperscaler cloud rent extraction. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-basecamp-pricing.md`](../sources/digests/p1004-basecamp-pricing.md) (`src-p1004-basecamp-pricing`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 12. ServiceNow Now Platform {#servicenow-platform}

- **ID**: `servicenow-platform` · **Vendor**: `servicenow` (ServiceNow, Inc., `US`, CIK `0001373715`) · **Release**: `2004` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `enterprise_itsm`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `22` yr (analysis `22` yr) · **Pricing Shift**: `2024` — Introduced premium Pro Plus generative-AI seat tiers and consumption assist packs bundled onto enterprise workflow licenses. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-servicenow.md`](../sources/digests/p1004-sec-servicenow.md) (`src-p1004-sec-servicenow`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-armbrust-2010-cloud.md`](../sources/digests/p1004-oa-armbrust-2010-cloud.md) (`src-p1004-oa-armbrust-2010-cloud`)

#### 13. Box {#box-content-cloud}

- **ID**: `box-content-cloud` · **Vendor**: `box-inc` (Box, Inc., `US`, CIK `0001372612`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `enterprise_content_mgmt`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `21` yr (analysis `21` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-box.md`](../sources/digests/p1004-sec-box.md) (`src-p1004-sec-box`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 14. Google Reader {#google-reader}

- **ID**: `google-reader` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `rss_reader`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2013` (`Google terminated the cloud RSS reader in July 2013 citing declining usage and product consolidation, demonstrating unilateral revocability of free cloud utilities.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-google-reader-eol-2013.md`](../sources/digests/p1004-google-reader-eol-2013.md) (`src-p1004-google-reader-eol-2013`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 15. Reddit {#reddit-platform}

- **ID**: `reddit-platform` · **Vendor**: `reddit` (Reddit, Inc., `US`, CIK `0001713445`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `community_forum`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `21` yr (analysis `21` yr) · **Pricing Shift**: `2023` — Imposed commercial API rate pricing in 2023 and added AI training data-licensing revenue streams ahead of its 2024 NYSE public listing. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-reddit.md`](../sources/digests/p1004-sec-reddit.md) (`src-p1004-sec-reddit`), [`p1004-reddit-api-2023.md`](../sources/digests/p1004-reddit-api-2023.md) (`src-p1004-reddit-api-2023`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`)

#### 16. Workday HCM {#workday-hcm}

- **ID**: `workday-hcm` · **Vendor**: `workday` (Workday, Inc., `US`, CIK `0001327811`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `enterprise_erp_hcm`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `21` yr (analysis `21` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-workday.md`](../sources/digests/p1004-sec-workday.md) (`src-p1004-sec-workday`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-cusumano-2010-saas.md`](../sources/digests/p1004-oa-cusumano-2010-saas.md) (`src-p1004-oa-cusumano-2010-saas`)

#### 17. HubSpot {#hubspot-crm}

- **ID**: `hubspot-crm` · **Vendor**: `hubspot` (HubSpot, Inc., `US`, CIK `0001404655`) · **Release**: `2006` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `marketing_crm`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `20` yr (analysis `20` yr) · **Pricing Shift**: `2024` — Transitioned legacy hub bundles to unified per-seat pricing with core seats, view-only seats, and Breeze AI credit add-ons in March 2024. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-hubspot.md`](../sources/digests/p1004-sec-hubspot.md) (`src-p1004-sec-hubspot`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`)

#### 18. Shopify {#shopify-commerce}

- **ID**: `shopify-commerce` · **Vendor**: `shopify` (Shopify Inc., `CA`, CIK `0001594805`) · **Release**: `2006` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `ecommerce_platform`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `20` yr (analysis `20` yr) · **Pricing Shift**: `2013` — Launched Shopify Payments in 2013, shifting revenue mix from flat merchant subscriptions toward payment-processing GMV take rates. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-shopify.md`](../sources/digests/p1004-sec-shopify.md) (`src-p1004-sec-shopify`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-gawer-2014-platforms.md`](../sources/digests/p1004-oa-gawer-2014-platforms.md) (`src-p1004-oa-gawer-2014-platforms`)

#### 19. Twitter / X {#x-twitter}

- **ID**: `x-twitter` · **Vendor**: `x-corp` (X Corp. (formerly Twitter, Inc.), `US`, CIK `0001418091`) · **Release**: `2006` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `microblogging_mobile`
- **Distribution**: `web_saas` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `16` yr (analysis `16` yr) · exit `2022` (`Taken private in a $44B leveraged buyout by Elon Musk in October 2022 followed by steep ad-revenue contraction and rebranding as X.`) · **Pricing Shift**: `2023` — Restricted free developer API tiers, gated verification behind paid X Premium subscriptions, and rebranded from Twitter to X in 2023. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-twitter.md`](../sources/digests/p1004-sec-twitter.md) (`src-p1004-sec-twitter`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`)

#### 20. Grooveshark {#grooveshark-music}

- **ID**: `grooveshark-music` · **Vendor**: `escape-media` (Escape Media Group, Inc. (Grooveshark), `US`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `music_streaming`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2015` (`Lost major-label copyright infringement litigation over unlicensed streaming, triggering immediate shutdown and settlement liquidation on April 30, 2015.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-goldfarb-tucker-2019.md`](../sources/digests/p1004-oa-goldfarb-tucker-2019.md) (`src-p1004-oa-goldfarb-tucker-2019`)

#### 21. Heroku {#heroku-paas}

- **ID**: `heroku-paas` · **Vendor**: `heroku` (Heroku (Salesforce, Inc.), `US`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `cloud_paas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `19` yr (analysis `19` yr) · mechanism `Chronic under-investment post-Salesforce acquisition, the 2022 GitHub OAuth breach, and free-tier removal drove developers toward modern PaaS alternatives.` · **Pricing Shift**: `2022` — Eliminated free dynos, free Postgres, and free Redis tiers in November 2022, converting hobby developers to paid monthly dyno consumption. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-heroku-next-chapter-2022.md`](../sources/digests/p1004-heroku-next-chapter-2022.md) (`src-p1004-heroku-next-chapter-2022`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-sec-salesforce.md`](../sources/digests/p1004-sec-salesforce.md) (`src-p1004-sec-salesforce`)

#### 22. Intuit Mint {#intuit-mint}

- **ID**: `intuit-mint` · **Vendor**: `intuit` (Intuit Inc., `US`, CIK `0000896878`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `personal_finance`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `17` yr (analysis `17` yr) · exit `2024` (`Intuit shut down Mint permanently in March 2024, folding selected budgeting features into ad-driven Credit Karma and ending standalone zero-fee aggregation.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-intuit-mint-eol-2024.md`](../sources/digests/p1004-intuit-mint-eol-2024.md) (`src-p1004-intuit-mint-eol-2024`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`)

#### 23. Pocket {#mozilla-pocket}

- **ID**: `mozilla-pocket` · **Vendor**: `mozilla-corp` (Mozilla Corporation, `US`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `read_it_later`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `18` yr (analysis `18` yr) · exit `2025` (`Mozilla announced Pocket shutdown in May 2025 (effective July 2025) to reallocate engineering investment toward Firefox amid shifting web reading habits.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-pocket-shutdown-2025.md`](../sources/digests/p1004-pocket-shutdown-2025.md) (`src-p1004-pocket-shutdown-2025`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`)

#### 24. Netflix Streaming {#netflix-streaming}

- **ID**: `netflix-streaming` · **Vendor**: `netflix` (Netflix, Inc., `US`, CIK `0001065280`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `video_streaming`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `19` yr (analysis `19` yr) · **Pricing Shift**: `2022` — Launched ad-supported subscription tier in November 2022 alongside paid account-sharing enforcement after first post-decade subscriber decline. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-netflix.md`](../sources/digests/p1004-sec-netflix.md) (`src-p1004-sec-netflix`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`)

#### 25. Tumblr {#tumblr-blogging}

- **ID**: `tumblr-blogging` · **Vendor**: `tumblr-inc` (Tumblr, Inc., `US`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `microblogging`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `19` yr (analysis `19` yr) · mechanism `Yahoo $1.1B write-down, December 2018 content-policy ban driving mass user exodus, and sale to Automattic for under $3M left Tumblr persistently unprofitable.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-gawer-2020-boundaries.md`](../sources/digests/p1004-oa-gawer-2020-boundaries.md) (`src-p1004-oa-gawer-2020-boundaries`)

#### 26. Zendesk Support {#zendesk-support}

- **ID**: `zendesk-support` · **Vendor**: `zendesk` (Zendesk, Inc., `US`, CIK `0001463172`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `customer_support_saas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `outcome_based` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `15` yr (analysis `15` yr) · exit `2022` (`Taken private for $10.2B in November 2022 by a Hellman & Friedman and Permira consortium following activist-investor pressure and slowing SaaS multiples.`) · **Pricing Shift**: `2024` — Added automated-resolution outcome-based pricing for AI support agents alongside core human seat tiers after its 2022 take-private acquisition. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-zendesk.md`](../sources/digests/p1004-sec-zendesk.md) (`src-p1004-sec-zendesk`), [`p1004-zendesk-pricing.md`](../sources/digests/p1004-zendesk-pricing.md) (`src-p1004-zendesk-pricing`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`)

#### 27. Airbnb {#airbnb-platform}

- **ID**: `airbnb-platform` · **Vendor**: `airbnb` (Airbnb, Inc., `US`, CIK `0001559720`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `travel_marketplace`
- **Distribution**: `web_saas` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `18` yr (analysis `18` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-airbnb.md`](../sources/digests/p1004-sec-airbnb.md) (`src-p1004-sec-airbnb`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`)

#### 28. Dropbox {#dropbox-cloud}

- **ID**: `dropbox-cloud` · **Vendor**: `dropbox` (Dropbox, Inc., `US`, CIK `0001467623`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `cloud_storage_sync`
- **Distribution**: `desktop_subscription` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `18` yr (analysis `18` yr) · **Pricing Shift**: `2019` — Restricted free-tier device linking to three devices and raised Plus storage pricing to push casual users onto paid cloud subscriptions. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-dropbox.md`](../sources/digests/p1004-sec-dropbox.md) (`src-p1004-sec-dropbox`), [`p1004-dropbox-plans.md`](../sources/digests/p1004-dropbox-plans.md) (`src-p1004-dropbox-plans`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 29. Evernote {#evernote-notes}

- **ID**: `evernote-notes` · **Vendor**: `evernote` (Evernote Corporation, `US`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `note_taking_saas`
- **Distribution**: `desktop_subscription` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `18` yr (analysis `18` yr) · mechanism `Prolonged product stagnation, sync bugs, competition from Notion and Apple Notes, and aggressive post-buyout monetization shrank active mindshare.` · **Pricing Shift**: `2023` — Post-Bending Spoons acquisition raised subscription prices steeply and capped free accounts at 50 notes and one notebook in December 2023. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-evernote-plans.md`](../sources/digests/p1004-evernote-plans.md) (`src-p1004-evernote-plans`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 30. Groupon {#groupon-deals}

- **ID**: `groupon-deals` · **Vendor**: `groupon` (Groupon, Inc., `US`, CIK `0001490281`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `local_deals_marketplace`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `18` yr (analysis `18` yr) · mechanism `Negative merchant repeat economics and low defensibility collapsed daily-deal demand, reducing revenue and market capitalization sharply from 2011 IPO peaks.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-groupon.md`](../sources/digests/p1004-sec-groupon.md) (`src-p1004-sec-groupon`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`)

#### 31. New Relic {#new-relic-apm}

- **ID**: `new-relic-apm` · **Vendor**: `new-relic` (New Relic, Inc., `US`, CIK `0001448056`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `cloud_observability`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `15` yr (analysis `15` yr) · exit `2023` (`Taken private for $6.5B in November 2023 by Francisco Partners and TPG after margin compression and decelerating public-market growth.`) · **Pricing Shift**: `2020` — Replaced host-and-product seat bundles with unified data-ingest plus user consumption pricing in July 2020 to compete with Datadog. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-newrelic.md`](../sources/digests/p1004-sec-newrelic.md) (`src-p1004-sec-newrelic`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-ma-seidmann-2015.md`](../sources/digests/p1004-oa-ma-seidmann-2015.md) (`src-p1004-oa-ma-seidmann-2015`)

#### 32. Spotify {#spotify-streaming}

- **ID**: `spotify-streaming` · **Vendor**: `spotify` (Spotify Technology S.A., `LU`, CIK `0001639920`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `music_streaming`
- **Distribution**: `desktop_subscription` → `mobile_app_store` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `18` yr (analysis `18` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-spotify.md`](../sources/digests/p1004-sec-spotify.md) (`src-p1004-sec-spotify`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-ghose-han-2014-mobile.md`](../sources/digests/p1004-oa-ghose-han-2014-mobile.md) (`src-p1004-oa-ghose-han-2014-mobile`)

#### 33. Twilio {#twilio-cloud-comms}

- **ID**: `twilio-cloud-comms` · **Vendor**: `twilio` (Twilio Inc., `US`, CIK `0001447669`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `communications_api`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `18` yr (analysis `18` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-twilio.md`](../sources/digests/p1004-sec-twilio.md) (`src-p1004-sec-twilio`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-armbrust-2010-cloud.md`](../sources/digests/p1004-oa-armbrust-2010-cloud.md) (`src-p1004-oa-armbrust-2010-cloud`)

#### 34. Yammer {#yammer-enterprise}

- **ID**: `yammer-enterprise` · **Vendor**: `yammer` (Yammer, Inc., `US`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `enterprise_social`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `15` yr (analysis `15` yr) · exit `2023` (`Retired as a standalone brand by Microsoft in 2023 and absorbed into Viva Engage inside Microsoft 365 after years of overlap with Teams.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-oa-eisenmann-2011-envelopment.md`](../sources/digests/p1004-oa-eisenmann-2011-envelopment.md) (`src-p1004-oa-eisenmann-2011-envelopment`)

#### 35. C3.ai Platform {#c3-ai-suite}

- **ID**: `c3-ai-suite` · **Vendor**: `c3-ai` (C3.ai, Inc., `US`, CIK `0001577526`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `enterprise_ai_saas`
- **Distribution**: `web_saas` → `ai_native_agent` · **Monetization**: `seat_subscription` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `17` yr (analysis `17` yr) · mechanism `Chronic operating losses, frequent product-branding pivots, customer concentration, and repeated missed profitability timelines weigh on standalone viability.` · **Pricing Shift**: `2022` — Shifted from large multi-year enterprise subscriptions to consumption-based pilot contracts in FY2023, delaying recurring revenue visibility. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-c3ai.md`](../sources/digests/p1004-sec-c3ai.md) (`src-p1004-sec-c3ai`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`)

#### 36. Foursquare City Guide / Swarm {#foursquare-swarm}

- **ID**: `foursquare-swarm` · **Vendor**: `foursquare` (Foursquare Labs, Inc., `US`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `location_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `17` yr (analysis `17` yr) · mechanism `Split check-ins into Swarm in 2014, lost consumer network relevance to Google/Apple Maps, and pivoted to B2B location-data APIs; City Guide retired 2024.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-wen-zhu-2019-apps.md`](../sources/digests/p1004-oa-wen-zhu-2019-apps.md) (`src-p1004-oa-wen-zhu-2019-apps`)

#### 37. Google Wave {#google-wave}

- **ID**: `google-wave` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `realtime_collab`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `2012` (`Low consumer and enterprise adoption due to interface complexity led Google to halt development in 2010 and shut down Wave servers permanently in April 2012.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 38. Okta Workforce Identity {#okta-identity}

- **ID**: `okta-identity` · **Vendor**: `okta` (Okta, Inc., `US`, CIK `0001660134`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `identity_iam`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `17` yr (analysis `17` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-okta.md`](../sources/digests/p1004-sec-okta.md) (`src-p1004-sec-okta`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`)

#### 39. Strava {#strava-fitness}

- **ID**: `strava-fitness` · **Vendor**: `strava` (Strava, Inc., `US`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `fitness_social_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `17` yr (analysis `17` yr) · **Pricing Shift**: `2020` — Moved popular Segment Leaderboards and route-builder features behind the paid subscription paywall in May 2020 to reach sustainable profitability. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-ghose-han-2014-mobile.md`](../sources/digests/p1004-oa-ghose-han-2014-mobile.md) (`src-p1004-oa-ghose-han-2014-mobile`)

#### 40. WhatsApp {#whatsapp-messenger}

- **ID**: `whatsapp-messenger` · **Vendor**: `whatsapp-inc` (WhatsApp Inc., `US`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `mobile_messaging`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `annual_license_key` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2014` (`Acquired by Facebook for approximately $19B–$22B in October 2014 to secure dominant global mobile messaging distribution.`) · **Pricing Shift**: `2016` — Dropped the $0.99 annual consumer subscription fee in January 2016 and pivoted monetization toward per-conversation Business Platform messaging fees. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-whatsapp-free-2016.md`](../sources/digests/p1004-whatsapp-free-2016.md) (`src-p1004-whatsapp-free-2016`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-sec-meta.md`](../sources/digests/p1004-sec-meta.md) (`src-p1004-sec-meta`)

#### 41. Chegg Study {#chegg-study}

- **ID**: `chegg-study` · **Vendor**: `chegg` (Chegg, Inc., `US`, CIK `0001364954`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `edtech_subscription`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `16` yr (analysis `16` yr) · mechanism `Severe structural substitution by free generative-AI homework assistants beginning in 2023 drove steep subscriber churn, layoffs, and revenue contraction.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-chegg.md`](../sources/digests/p1004-sec-chegg.md) (`src-p1004-sec-chegg`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-openai-chatgpt-2022.md`](../sources/digests/p1004-openai-chatgpt-2022.md) (`src-p1004-openai-chatgpt-2022`)

#### 42. Datadog {#datadog-observability}

- **ID**: `datadog-observability` · **Vendor**: `datadog` (Datadog, Inc., `US`, CIK `0001561550`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `cloud_observability`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `16` yr (analysis `16` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-datadog.md`](../sources/digests/p1004-sec-datadog.md) (`src-p1004-sec-datadog`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-ma-seidmann-2015.md`](../sources/digests/p1004-oa-ma-seidmann-2015.md) (`src-p1004-oa-ma-seidmann-2015`)

#### 43. HipChat {#hipchat-atlassian}

- **ID**: `hipchat-atlassian` · **Vendor**: `atlassian` (Atlassian Corporation, `AU`, CIK `0001650372`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `team_messaging`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `9` yr (analysis `9` yr) · exit `2019` (`Discontinued in February 2019 after Atlassian sold its IP to Slack and migrated remaining enterprise chat customers off both HipChat and Stride.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-atlassian.md`](../sources/digests/p1004-sec-atlassian.md) (`src-p1004-sec-atlassian`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-sec-slack.md`](../sources/digests/p1004-sec-slack.md) (`src-p1004-sec-slack`)

#### 44. Instagram {#instagram-app}

- **ID**: `instagram-app` · **Vendor**: `instagram-inc` (Instagram, Inc., `US`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `social_photo_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `free_oss_commons` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `2` yr (analysis `2` yr) · exit `2012` (`Acquired by Facebook for $1B in cash and stock in April 2012 as a zero-revenue mobile-first photo network later scaled into ad-supported feed/Reels.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-sec-meta.md`](../sources/digests/p1004-sec-meta.md) (`src-p1004-sec-meta`), [`p1004-oa-kapoor-agarwal-2017.md`](../sources/digests/p1004-oa-kapoor-agarwal-2017.md) (`src-p1004-oa-kapoor-agarwal-2017`)

#### 45. Rdio {#rdio-streaming}

- **ID**: `rdio-streaming` · **Vendor**: `rdio-inc` (Rdio, Inc., `US`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `music_streaming`
- **Distribution**: `web_saas` → `mobile_app_store` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2015` (`Unable to compete against Spotify freemium funnel and Apple Music bundling under heavy music-label royalties; filed Chapter 11 bankruptcy in November 2015.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-sec-spotify.md`](../sources/digests/p1004-sec-spotify.md) (`src-p1004-sec-spotify`)

#### 46. Uber {#uber-mobility}

- **ID**: `uber-mobility` · **Vendor**: `uber` (Uber Technologies, Inc., `US`, CIK `0001543151`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `rideshare_marketplace`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `16` yr (analysis `16` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-uber.md`](../sources/digests/p1004-sec-uber.md) (`src-p1004-sec-uber`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`)

#### 47. Wunderlist {#wunderlist-tasks}

- **ID**: `wunderlist-tasks` · **Vendor**: `6wunderkinder` (6Wunderkinder GmbH, `DE`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `consumer_tasks`
- **Distribution**: `mobile_app_store` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2020` (`Acquired by Microsoft in 2015 and permanently retired in May 2020 after being replaced by Microsoft To Do with incomplete sync-feature parity.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-oa-wen-zhu-2019-apps.md`](../sources/digests/p1004-oa-wen-zhu-2019-apps.md) (`src-p1004-oa-wen-zhu-2019-apps`)

#### 48. Asana {#asana-work}

- **ID**: `asana-work` · **Vendor**: `asana` (Asana, Inc., `US`, CIK `0001477720`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `work_management`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Pricing Shift**: `2024` — Renamed core seat tiers and introduced AI Studio workflow-credit usage add-ons in late 2024 atop seat-based work-management subscriptions. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-asana.md`](../sources/digests/p1004-sec-asana.md) (`src-p1004-sec-asana`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 49. GitLab {#gitlab-devops}

- **ID**: `gitlab-devops` · **Vendor**: `gitlab` (GitLab Inc., `US`, CIK `0001653482`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `devsecops_platform`
- **Distribution**: `open_source_package` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Pricing Shift**: `2024` — Expanded enterprise license-key validation and introduced paid GitLab Duo AI add-on seat tiers atop self-managed and SaaS subscriptions. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-gitlab.md`](../sources/digests/p1004-sec-gitlab.md) (`src-p1004-sec-gitlab`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-niculescu-wu-2014.md`](../sources/digests/p1004-oa-niculescu-wu-2014.md) (`src-p1004-oa-niculescu-wu-2014`)

#### 50. Google+ {#google-plus}

- **ID**: `google-plus` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `social_network`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2019` (`Chronic low user engagement relative to Facebook plus two 2018 API privacy bugs prompted Google to shut down consumer Google+ permanently in April 2019.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-google-plus-eol-2018.md`](../sources/digests/p1004-google-plus-eol-2018.md) (`src-p1004-google-plus-eol-2018`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 51. Intercom / Fin AI {#intercom-fin}

- **ID**: `intercom-fin` · **Vendor**: `intercom` (Intercom, Inc., `US`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `customer_support_saas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `outcome_based` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Pricing Shift**: `2023` — Pioneered $0.99 per-resolution outcome-based pricing for Fin AI support agent in 2023 alongside traditional human helpdesk seat fees. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-intercom-fin-pricing.md`](../sources/digests/p1004-intercom-fin-pricing.md) (`src-p1004-intercom-fin-pricing`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 52. Parse {#parse-baas}

- **ID**: `parse-baas` · **Vendor**: `parse-inc` (Parse, Inc., `US`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `mobile_baas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2017` (`Parent company Facebook shut down the hosted backend service in January 2017 after releasing Parse Server open source, forcing mobile developers off the cloud.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-parse-shutdown-wb-2016.md`](../sources/digests/p1004-parse-shutdown-wb-2016.md) (`src-p1004-parse-shutdown-wb-2016`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-sec-meta.md`](../sources/digests/p1004-sec-meta.md) (`src-p1004-sec-meta`)

#### 53. Snapchat {#snapchat-app}

- **ID**: `snapchat-app` · **Vendor**: `snap-inc` (Snap Inc., `US`, CIK `0001564408`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `social_messaging_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Pricing Shift**: `2022` — Launched Snapchat+ paid consumer subscription in June 2022 to diversify beyond mobile ad revenue hit by Apple ATT privacy changes. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-snap.md`](../sources/digests/p1004-sec-snap.md) (`src-p1004-sec-snap`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`)

#### 54. Stripe {#stripe-payments}

- **ID**: `stripe-payments` · **Vendor**: `stripe` (Stripe, Inc., `US`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `payments_infrastructure`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-oa-goldfarb-tucker-2019.md`](../sources/digests/p1004-oa-goldfarb-tucker-2019.md) (`src-p1004-oa-goldfarb-tucker-2019`)

#### 55. Zoom Workplace / Meetings {#zoom-meetings}

- **ID**: `zoom-meetings` · **Vendor**: `zoom-video` (Zoom Communications, Inc., `US`, CIK `0001585521`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `video_conferencing`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-zoom.md`](../sources/digests/p1004-sec-zoom.md) (`src-p1004-sec-zoom`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 56. Bench Accounting {#bench-accounting}

- **ID**: `bench-accounting` · **Vendor**: `bench-accounting` (Bench Accounting, Inc., `CA`) · **Release**: `2012` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `fintech_bookkeeping_saas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `12` yr (analysis `12` yr) · exit `2024` (`Abruptly shut down on December 27, 2024 amid debt covenant defaults and unsustainable human-in-the-loop bookkeeping margins before asset rescue by Employer.com.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-bench-shutdown-wb-2024.md`](../sources/digests/p1004-bench-shutdown-wb-2024.md) (`src-p1004-bench-shutdown-wb-2024`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 57. Dark Sky {#dark-sky-weather}

- **ID**: `dark-sky-weather` · **Vendor**: `dark-sky-co` (The Dark Sky Company, LLC, `US`) · **Release**: `2012` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `weather_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `drm_tethered` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `11` yr (analysis `11` yr) · exit `2023` (`Acquired by Apple in 2020; Android app shut down immediately and paid iOS app plus third-party developer API permanently deactivated in January–March 2023.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-dark-sky-eol-wb-2023.md`](../sources/digests/p1004-dark-sky-eol-wb-2023.md) (`src-p1004-dark-sky-eol-wb-2023`), [`p1004-oa-wen-zhu-2019-apps.md`](../sources/digests/p1004-oa-wen-zhu-2019-apps.md) (`src-p1004-oa-wen-zhu-2019-apps`)

#### 58. Duolingo {#duolingo-app}

- **ID**: `duolingo-app` · **Vendor**: `duolingo` (Duolingo, Inc., `US`, CIK `0001562088`) · **Release**: `2012` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `edtech_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `14` yr (analysis `14` yr) · **Pricing Shift**: `2023` — Introduced higher-priced Duolingo Max AI roleplay subscription tier built on GPT-4 atop Super Duolingo and ad-supported free mobile tiers. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-duolingo.md`](../sources/digests/p1004-sec-duolingo.md) (`src-p1004-sec-duolingo`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-ghose-han-2014-mobile.md`](../sources/digests/p1004-oa-ghose-han-2014-mobile.md) (`src-p1004-oa-ghose-han-2014-mobile`)

#### 59. Olive AI {#olive-ai-healthcare}

- **ID**: `olive-ai-healthcare` · **Vendor**: `olive-ai` (Olive AI, Inc., `US`) · **Release**: `2012` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `healthcare_rpa_saas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `11` yr (analysis `11` yr) · exit `2023` (`Wound down operations and sold remaining healthcare automation units in October 2023 after failing to sustain hospital ROI promises at a $4B peak valuation.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-olive-ai-wb-2023.md`](../sources/digests/p1004-olive-ai-wb-2023.md) (`src-p1004-olive-ai-wb-2023`), [`p1004-oa-ewens-nanda-2018-vc.md`](../sources/digests/p1004-oa-ewens-nanda-2018-vc.md) (`src-p1004-oa-ewens-nanda-2018-vc`)

#### 60. Canva {#canva-platform}

- **ID**: `canva-platform` · **Vendor**: `canva` (Canva Pty Ltd, `AU`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `browser_design_saas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Pricing Shift**: `2024` — Repriced Teams plans upward significantly in 2024 after integrating Magic Studio generative-AI design features across browser subscriptions. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-oa-cusumano-2010-saas.md`](../sources/digests/p1004-oa-cusumano-2010-saas.md) (`src-p1004-oa-cusumano-2010-saas`)

#### 61. DoorDash {#doordash-delivery}

- **ID**: `doordash-delivery` · **Vendor**: `doordash` (DoorDash, Inc., `US`, CIK `0001792789`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `delivery_marketplace`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-doordash.md`](../sources/digests/p1004-sec-doordash.md) (`src-p1004-sec-doordash`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`)

#### 62. Google Hangouts {#google-hangouts}

- **ID**: `google-hangouts` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `consumer_messaging`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `9` yr (analysis `9` yr) · exit `2022` (`Fragmented Google messaging strategy led to gradual feature deprecation and full retirement of consumer Hangouts in November 2022 in favor of Google Chat.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 63. Slack {#slack-messaging}

- **ID**: `slack-messaging` · **Vendor**: `slack-technologies` (Slack Technologies, Inc., `US`, CIK `0001764925`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `team_messaging`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2021` (`Acquired by Salesforce for $27.7B in July 2021 amid fierce bundling pressure from Microsoft Teams included inside Microsoft 365 suites.`) · **Pricing Shift**: `2022` — Raised Pro per-user pricing for the first time since 2014 and tightened free-workspace history limits to a rolling 90-day retention cap. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1004-sec-slack.md`](../sources/digests/p1004-sec-slack.md) (`src-p1004-sec-slack`), [`p1004-slack-pricing.md`](../sources/digests/p1004-slack-pricing.md) (`src-p1004-slack-pricing`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-oa-eisenmann-2011-envelopment.md`](../sources/digests/p1004-oa-eisenmann-2011-envelopment.md) (`src-p1004-oa-eisenmann-2011-envelopment`)

#### 64. Sunrise Calendar {#sunrise-calendar}

- **ID**: `sunrise-calendar` · **Vendor**: `sunrise-atelier` (Sunrise Atelier, Inc., `US`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `calendar_mobile`
- **Distribution**: `mobile_app_store` → `web_saas` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `2016` (`Acquired by Microsoft for roughly $100M in 2015 and permanently shut down in August 2016 to merge selected features into Outlook mobile apps.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-oa-wen-zhu-2019-apps.md`](../sources/digests/p1004-oa-wen-zhu-2019-apps.md) (`src-p1004-oa-wen-zhu-2019-apps`)

#### 65. Telegram {#telegram-messenger}

- **ID**: `telegram-messenger` · **Vendor**: `telegram-fz` (Telegram FZ-LLC, `AE`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `mobile_messaging`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Pricing Shift**: `2022` — Introduced Telegram Premium subscription in June 2022 to offset massive cloud storage and bandwidth costs without restricting existing free features. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-niculescu-wu-2014.md`](../sources/digests/p1004-oa-niculescu-wu-2014.md) (`src-p1004-oa-niculescu-wu-2014`)

#### 66. Vine {#vine-video}

- **ID**: `vine-video` · **Vendor**: `vine-labs` (Vine Labs, Inc., `US`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `short_video_social`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `4` yr (analysis `4` yr) · exit `2017` (`Parent Twitter shut down new uploads in January 2017 after failing to monetize creators, who migrated en masse to Instagram Video, Snapchat, and YouTube.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-sec-twitter.md`](../sources/digests/p1004-sec-twitter.md) (`src-p1004-sec-twitter`)

#### 67. Inbox by Gmail {#google-inbox}

- **ID**: `google-inbox` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `consumer_email`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2019` (`Discontinued in April 2019 after selective bundling features migrated into flagship Gmail, leaving specialized triage users with no standalone client.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 68. HashiCorp Terraform {#hashicorp-terraform}

- **ID**: `hashicorp-terraform` · **Vendor**: `hashicorp` (HashiCorp, Inc., `US`, CIK `0001720671`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `infrastructure_as_code`
- **Distribution**: `open_source_package` → `web_saas` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `11` yr (analysis `11` yr) · exit `2025` (`Acquired by IBM in February 2025 for $6.4B enterprise value following open-source community backlash over the 2023 BSL 1.1 relicensing.`) · **Pricing Shift**: `2023` — Relicensed Terraform from MPL-2.0 to Business Source License 1.1 in August 2023, triggering the community OpenTofu fork and resource-based cloud tiers. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-hashicorp.md`](../sources/digests/p1004-sec-hashicorp.md) (`src-p1004-sec-hashicorp`), [`p1004-opentofu-fork-2023.md`](../sources/digests/p1004-opentofu-fork-2023.md) (`src-p1004-opentofu-fork-2023`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`)

#### 69. Snowflake Data Cloud {#snowflake-data-cloud}

- **ID**: `snowflake-data-cloud` · **Vendor**: `snowflake` (Snowflake Inc., `US`, CIK `0001640147`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `cloud_data_warehouse`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `12` yr (analysis `12` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-snowflake.md`](../sources/digests/p1004-sec-snowflake.md) (`src-p1004-sec-snowflake`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-ma-seidmann-2015.md`](../sources/digests/p1004-oa-ma-seidmann-2015.md) (`src-p1004-oa-ma-seidmann-2015`)

#### 70. Synapse Financial {#synapse-baas}

- **ID**: `synapse-baas` · **Vendor**: `synapse-financial` (Synapse Financial Technologies, Inc., `US`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `fintech_baas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2024` (`Filed Chapter 11 bankruptcy in April 2024 leaving roughly $65M–$96M in ledger shortfalls and freezing deposits for over 100,000 downstream fintech end users.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-oa-ewens-nanda-2018-vc.md`](../sources/digests/p1004-oa-ewens-nanda-2018-vc.md) (`src-p1004-oa-ewens-nanda-2018-vc`)

#### 71. Convoy {#convoy-freight}

- **ID**: `convoy-freight` · **Vendor**: `convoy-inc` (Convoy, Inc., `US`) · **Release**: `2015` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `digital_freight_marketplace`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2023` (`Shut down core digital freight brokerage in October 2023 during a severe freight recession and funding freeze, liquidating technology assets to Flexport.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-convoy-shutdown-wb-2023.md`](../sources/digests/p1004-convoy-shutdown-wb-2023.md) (`src-p1004-convoy-shutdown-wb-2023`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 72. Periscope {#periscope-live}

- **ID**: `periscope-live` · **Vendor**: `periscope-inc` (Periscope, Inc., `US`) · **Release**: `2015` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `live_video_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2021` (`Twitter discontinued the standalone mobile livestreaming app in March 2021 citing unsustainable operating maintenance costs and declining usage.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-sec-twitter.md`](../sources/digests/p1004-sec-twitter.md) (`src-p1004-sec-twitter`)

#### 73. Tally {#tally-debt-app}

- **ID**: `tally-debt-app` · **Vendor**: `tally-technologies` (Tally Technologies, Inc., `US`) · **Release**: `2015` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `fintech_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `9` yr (analysis `9` yr) · exit `2024` (`Liquidated in August 2024 after failing to secure rescue financing amid higher interest rates, credit-default losses, and failed B2B pivot.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-tally-shutdown-wb-2024.md`](../sources/digests/p1004-tally-shutdown-wb-2024.md) (`src-p1004-tally-shutdown-wb-2024`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`)

#### 74. Builder.ai {#builder-ai-studio}

- **ID**: `builder-ai-studio` · **Vendor**: `builder-ai` (Builder.ai (Engineer.ai Corp.), `GB`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_app_builder`
- **Distribution**: `web_saas` → `ai_native_agent` · **Monetization**: `seat_subscription` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `9` yr (analysis `9` yr) · exit `2025` (`Entered insolvency proceedings in May 2025 after lenders seized $37M amid allegations of overstated revenue and heavy reliance on human engineers behind AI claims.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-builder-ai-wb-2025.md`](../sources/digests/p1004-builder-ai-wb-2025.md) (`src-p1004-builder-ai-wb-2025`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`)

#### 75. Houseparty {#houseparty-video}

- **ID**: `houseparty-video` · **Vendor**: `life-on-air` (Life on Air, Inc. (Houseparty), `US`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `group_video_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2021` (`Owner Epic Games permanently closed Houseparty in October 2021 after reassigning its engineering team to build social features inside Fortnite.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-kapoor-agarwal-2017.md`](../sources/digests/p1004-oa-kapoor-agarwal-2017.md) (`src-p1004-oa-kapoor-agarwal-2017`)

#### 76. MongoDB Atlas {#mongodb-atlas}

- **ID**: `mongodb-atlas` · **Vendor**: `mongodb` (MongoDB, Inc., `US`, CIK `0001441816`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `cloud_database`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `10` yr (analysis `10` yr) · **Pricing Shift**: `2018` — Relicensed core database server from AGPLv3 to Server Side Public License (SSPL) in October 2018 to deter competing managed cloud services. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-mongodb.md`](../sources/digests/p1004-sec-mongodb.md) (`src-p1004-sec-mongodb`), [`p1004-mongodb-sspl-2018.md`](../sources/digests/p1004-mongodb-sspl-2018.md) (`src-p1004-mongodb-sspl-2018`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`)

#### 77. Notion {#notion-workspace}

- **ID**: `notion-workspace` · **Vendor**: `notion-labs` (Notion Labs, Inc., `US`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `collaborative_workspace`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `10` yr (analysis `10` yr) · **Pricing Shift**: `2023` — Launched Notion AI as a paid per-member add-on in February 2023 alongside existing workspace seat subscriptions. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-skiff-notion-2024.md`](../sources/digests/p1004-skiff-notion-2024.md) (`src-p1004-skiff-notion-2024`), [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`)

#### 78. TikTok {#tiktok-app}

- **ID**: `tiktok-app` · **Vendor**: `bytedance` (ByteDance, `CN`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `short_video_social`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `10` yr (analysis `10` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-kapoor-agarwal-2017.md`](../sources/digests/p1004-oa-kapoor-agarwal-2017.md) (`src-p1004-oa-kapoor-agarwal-2017`)

#### 79. Bird App / Fleet {#bird-micromobility}

- **ID**: `bird-micromobility` · **Vendor**: `bird-global` (Bird Global, Inc., `US`, CIK `0001861449`) · **Release**: `2017` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `micromobility_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2023` (`Filed Chapter 11 bankruptcy in December 2023 after brutal hardware depreciation, city permit restrictions, and SPAC-era cash burn collapsed equity value.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sec-bird.md`](../sources/digests/p1004-sec-bird.md) (`src-p1004-sec-bird`), [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`)

#### 80. Cloudflare Workers {#cloudflare-workers}

- **ID**: `cloudflare-workers` · **Vendor**: `cloudflare` (Cloudflare, Inc., `US`, CIK `0001477333`) · **Release**: `2017` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `edge_compute_paas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `9` yr (analysis `9` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-sec-cloudflare.md`](../sources/digests/p1004-sec-cloudflare.md) (`src-p1004-sec-cloudflare`), [`p1004-wp-batch1-saas-ent.md`](../sources/digests/p1004-wp-batch1-saas-ent.md) (`src-p1004-wp-batch1-saas-ent`), [`p1004-oa-armbrust-2010-cloud.md`](../sources/digests/p1004-oa-armbrust-2010-cloud.md) (`src-p1004-oa-armbrust-2010-cloud`)

#### 81. Forward CarePods {#forward-carepods}

- **ID**: `forward-carepods` · **Vendor**: `forward-health` (Forward Health, Inc., `US`) · **Release**: `2017` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_healthtech`
- **Distribution**: `mobile_app_store` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2024` (`Abruptly shut down clinics and CarePods rollout in November 2024 after exhausting over $400M in capital on hardware-heavy AI-kiosk unit economics.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-forward-shutdown-wb-2024.md`](../sources/digests/p1004-forward-shutdown-wb-2024.md) (`src-p1004-forward-shutdown-wb-2024`), [`p1004-oa-kerr-nanda-2014.md`](../sources/digests/p1004-oa-kerr-nanda-2014.md) (`src-p1004-oa-kerr-nanda-2014`)

#### 82. Google Podcasts {#google-podcasts}

- **ID**: `google-podcasts` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2018` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `podcast_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2024` (`Discontinued globally in June 2024 (U.S. April 2024) as Google consolidated audio distribution into YouTube Music, ending another standalone mobile client.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 83. Lensa AI {#prisma-lensa-ai}

- **ID**: `prisma-lensa-ai` · **Vendor**: `prisma-labs` (Prisma Labs, Inc., `US`) · **Release**: `2018` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_photo_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `8` yr (analysis `8` yr) · mechanism `Viral December 2022 Magic Avatars revenue spike rapidly decayed as free open-weight image pipelines commoditized one-off AI portrait packs.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-oa-ghose-han-2014-mobile.md`](../sources/digests/p1004-oa-ghose-han-2014-mobile.md) (`src-p1004-oa-ghose-han-2014-mobile`)

#### 84. Fast Checkout {#fast-checkout}

- **ID**: `fast-checkout` · **Vendor**: `fast-af` (Fast AF, Inc., `US`) · **Release**: `2019` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `fintech_checkout`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `2022` (`Ceased operations and liquidated in April 2022 after burning over $120M in venture capital with minimal checkout transaction revenue (~$600k annual).`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-fast-shutdown-wb-2022.md`](../sources/digests/p1004-fast-shutdown-wb-2022.md) (`src-p1004-fast-shutdown-wb-2022`), [`p1004-oa-ewens-nanda-2018-vc.md`](../sources/digests/p1004-oa-ewens-nanda-2018-vc.md) (`src-p1004-oa-ewens-nanda-2018-vc`)

#### 85. Hopin Events {#hopin-events}

- **ID**: `hopin-events` · **Vendor**: `hopin` (Hopin Ltd., `GB`) · **Release**: `2019` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `virtual_events_saas`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `4` yr (analysis `4` yr) · exit `2023` (`Core virtual-events SaaS collapsed post-pandemic demand normalization; Hopin sold its Events and Session lines to RingCentral in August 2023.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch2-collab-fail.md`](../sources/digests/p1004-wp-batch2-collab-fail.md) (`src-p1004-wp-batch2-collab-fail`), [`p1004-oa-ewens-nanda-2018-vc.md`](../sources/digests/p1004-oa-ewens-nanda-2018-vc.md) (`src-p1004-oa-ewens-nanda-2018-vc`)

#### 86. Clubhouse {#clubhouse-audio}

- **ID**: `clubhouse-audio` · **Vendor**: `alpha-exploration` (Alpha Exploration Co. (Clubhouse), `US`) · **Release**: `2020` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `social_audio_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `6` yr (analysis `6` yr) · mechanism `Pandemic lock-in spike collapsed after reopening and rapid feature cloning by X Spaces and Spotify; laid off over half its staff in 2023 and pivoted to async voice.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-eisenmann-2011-envelopment.md`](../sources/digests/p1004-oa-eisenmann-2011-envelopment.md) (`src-p1004-oa-eisenmann-2011-envelopment`)

#### 87. Copy.ai {#copy-ai}

- **ID**: `copy-ai` · **Vendor**: `copy-ai` (Copy.ai, Inc., `US`) · **Release**: `2020` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_marketing_wrapper`
- **Distribution**: `web_saas` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `6` yr (analysis `6` yr) · mechanism `Standalone consumer copywriting wrapper revenue eroded as general chatbots matched core output, compelling a defensive pivot toward B2B GTM workflow automation.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-copy-ai-blog.md`](../sources/digests/p1004-copy-ai-blog.md) (`src-p1004-copy-ai-blog`), [`p1004-openai-chatgpt-2022.md`](../sources/digests/p1004-openai-chatgpt-2022.md) (`src-p1004-openai-chatgpt-2022`)

#### 88. Quibi {#quibi-streaming}

- **ID**: `quibi-streaming` · **Vendor**: `quibi-holdings` (Quibi Holdings, LLC, `US`) · **Release**: `2020` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `short_video_mobile`
- **Distribution**: `mobile_app_store` → `mobile_app_store` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `0` yr (analysis `0.5` yr) · exit `2020` (`Shutdown and liquidation just six months post-launch (December 2020) after spending $1.75B with weak subscriber retention, no TV casting, and pandemic timing.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch4-mobile.md`](../sources/digests/p1004-wp-batch4-mobile.md) (`src-p1004-wp-batch4-mobile`), [`p1004-oa-kerr-nanda-2014.md`](../sources/digests/p1004-oa-kerr-nanda-2014.md) (`src-p1004-oa-kerr-nanda-2014`)

#### 89. Skiff {#skiff-privacy-suite}

- **ID**: `skiff-privacy-suite` · **Vendor**: `skiff-world` (Skiff (Skiff World, Inc.), `US`) · **Release**: `2020` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `encrypted_email_docs`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `4` yr (analysis `4` yr) · exit `2024` (`Acquired by Notion in February 2024 and sunset within six months (August 2024), terminating encrypted email and drive hosting despite privacy positioning.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-skiff-notion-2024.md`](../sources/digests/p1004-skiff-notion-2024.md) (`src-p1004-skiff-notion-2024`), [`p1004-wp-batch3-web-consumer.md`](../sources/digests/p1004-wp-batch3-web-consumer.md) (`src-p1004-wp-batch3-web-consumer`)

#### 90. Jasper {#jasper-ai}

- **ID**: `jasper-ai` · **Vendor**: `jasper-ai` (Jasper AI, Inc., `US`) · **Release**: `2021` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_marketing_wrapper`
- **Distribution**: `web_saas` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `5` yr (analysis `5` yr) · mechanism `Rapid early GPT-3 marketing-wrapper growth collided with ChatGPT commoditization, forcing 2023 layoffs, internal valuation cuts, and a slower enterprise pivot.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-jasper-blog.md`](../sources/digests/p1004-jasper-blog.md) (`src-p1004-jasper-blog`), [`p1004-openai-chatgpt-2022.md`](../sources/digests/p1004-openai-chatgpt-2022.md) (`src-p1004-openai-chatgpt-2022`)

#### 91. MosaicML {#mosaicml-platform}

- **ID**: `mosaicml-platform` · **Vendor**: `mosaicml` (MosaicML, Inc., `US`) · **Release**: `2021` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_training_platform`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `2` yr (analysis `2` yr) · exit `2023` (`Acquired by Databricks for $1.3B in June 2023 to internalize distributed model training and inference infrastructure inside the lakehouse platform.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-oa-armbrust-2010-cloud.md`](../sources/digests/p1004-oa-armbrust-2010-cloud.md) (`src-p1004-oa-armbrust-2010-cloud`)

#### 92. Neeva {#neeva-ai-search}

- **ID**: `neeva-ai-search` · **Vendor**: `neeva-inc` (Neeva, Inc., `US`) · **Release**: `2021` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `ai_search_subscription`
- **Distribution**: `web_saas` → `ai_native_agent` · **Monetization**: `seat_subscription` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `2` yr (analysis `2` yr) · exit `2023` (`Closed its consumer ad-free AI search engine in June 2023 due to extreme distribution-acquisition costs against Google defaults; sold enterprise search IP to Snowflake.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1004-neeva-shutdown-wb-2023.md`](../sources/digests/p1004-neeva-shutdown-wb-2023.md) (`src-p1004-neeva-shutdown-wb-2023`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-sec-snowflake.md`](../sources/digests/p1004-sec-snowflake.md) (`src-p1004-sec-snowflake`)

#### 93. Adept ACT-1 {#adept-act1}

- **ID**: `adept-act1` · **Vendor**: `adept-ai` (Adept AI Labs, Inc., `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_action_agent`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `2` yr (analysis `2` yr) · exit `2024` (`Hollowed out by Amazon June 2024 licensing and reverse-acquihire agreement hiring CEO David Luan and key agent-research staff away from standalone productization.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-adept-update-wb-2024.md`](../sources/digests/p1004-adept-update-wb-2024.md) (`src-p1004-adept-update-wb-2024`), [`p1004-oa-ewens-nanda-2018-vc.md`](../sources/digests/p1004-oa-ewens-nanda-2018-vc.md) (`src-p1004-oa-ewens-nanda-2018-vc`)

#### 94. Character.AI {#character-ai-chat}

- **ID**: `character-ai-chat` · **Vendor**: `character-ai` (Character.AI, `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_companion`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `4` yr (analysis `4` yr) · exit `2026` (`Following Google 2024 $2.7B reverse-acquihire licensing transaction stripping founding researchers, filed Chapter 11 restructuring in October 2026 amid inference costs and youth-safety litigation.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 95. Harvey AI {#harvey-legal-ai}

- **ID**: `harvey-legal-ai` · **Vendor**: `harvey-ai` (Harvey AI Corporation, `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `vertical_legal_ai`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `4` yr (analysis `4` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-harvey-blog.md`](../sources/digests/p1004-harvey-blog.md) (`src-p1004-harvey-blog`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 96. Meta Galactica {#meta-galactica}

- **ID**: `meta-galactica` · **Vendor**: `meta-ai` (Meta AI (Meta Platforms), `US`, CIK `0001326801`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `pre_ai` · **Category**: `ai_science_demo`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `0` yr (analysis `0.5` yr) · exit `2022` (`Meta pulled the public science LLM web demo offline after just three days in November 2022 following widespread academic backlash over confident hallucinations.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-galactica-arxiv-2022.md`](../sources/digests/p1004-galactica-arxiv-2022.md) (`src-p1004-galactica-arxiv-2022`), [`p1004-sec-meta.md`](../sources/digests/p1004-sec-meta.md) (`src-p1004-sec-meta`)

#### 97. Midjourney {#midjourney-bot}

- **ID**: `midjourney-bot` · **Vendor**: `midjourney` (Midjourney, `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_image_generation`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `4` yr (analysis `4` yr) · **Pricing Shift**: `2023` — Suspended free trials in March 2023 citing viral abuse and GPU compute costs, converting Midjourney strictly to paid monthly subscription tiers. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-oa-armbrust-2010-cloud.md`](../sources/digests/p1004-oa-armbrust-2010-cloud.md) (`src-p1004-oa-armbrust-2010-cloud`)

#### 98. ChatGPT {#openai-chatgpt}

- **ID**: `openai-chatgpt` · **Vendor**: `openai` (OpenAI, `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_assistant`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `4` yr (analysis `4` yr) · **Pricing Shift**: `2023` — Launched $20/mo ChatGPT Plus in February 2023 followed by Enterprise, Team, and $200/mo Pro tiers atop the free consumer web and mobile app. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-openai-chatgpt-2022.md`](../sources/digests/p1004-openai-chatgpt-2022.md) (`src-p1004-openai-chatgpt-2022`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 99. Perplexity {#perplexity-search}

- **ID**: `perplexity-search` · **Vendor**: `perplexity` (Perplexity AI, `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_answer_engine`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `4` yr (analysis `4` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-oa-goldfarb-tucker-2019.md`](../sources/digests/p1004-oa-goldfarb-tucker-2019.md) (`src-p1004-oa-goldfarb-tucker-2019`)

#### 100. Stability DreamStudio {#stability-dreamstudio}

- **ID**: `stability-dreamstudio` · **Vendor**: `stability-ai` (Stability AI, `GB`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_image_generation`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `usage_or_credit_consumption` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `4` yr (analysis `4` yr) · mechanism `Severe GPU cash burn, open-weight self-hosting cannibalization, leadership exits, and 2024 debt restructuring eroded hosted DreamStudio momentum.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-stability-news.md`](../sources/digests/p1004-stability-news.md) (`src-p1004-stability-news`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`)

#### 101. Tome {#tome-ai-decks}

- **ID**: `tome-ai-decks` · **Vendor**: `tome-app` (Tome (Magical Team, Inc.), `US`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `ai_presentation_saas`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `3` yr (analysis `3` yr) · exit `2025` (`Shut down its viral AI presentation-deck web product in April 2025 after commoditization by incumbents forced a restructuring into an enterprise sales-research tool.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-tome-shutdown-wb-2025.md`](../sources/digests/p1004-tome-shutdown-wb-2025.md) (`src-p1004-tome-shutdown-wb-2025`), [`p1004-oa-eisenmann-2011-envelopment.md`](../sources/digests/p1004-oa-eisenmann-2011-envelopment.md) (`src-p1004-oa-eisenmann-2011-envelopment`)

#### 102. Claude (Web & Pro) {#anthropic-claude-ai}

- **ID**: `anthropic-claude-ai` · **Vendor**: `anthropic` (Anthropic, `US`, CIK `0002130357`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_assistant`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Pricing Shift**: `2023` — Introduced $20/mo Claude Pro subscription in September 2023, later adding Team, Enterprise, and high-throughput Max tiers. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-anthropic-claude-pro-2023.md`](../sources/digests/p1004-anthropic-claude-pro-2023.md) (`src-p1004-anthropic-claude-pro-2023`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 103. Artifact {#artifact-news-ai}

- **ID**: `artifact-news-ai` · **Vendor**: `artifact-news` (Artifact (Nokto, Inc.), `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_news_mobile`
- **Distribution**: `mobile_app_store` → `ai_native_agent` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2024` (`Shut down in January 2024 less than one year after launch because the AI news reader addressable market did not justify continued operations; IP sold to Yahoo.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-oa-kerr-nanda-2014.md`](../sources/digests/p1004-oa-kerr-nanda-2014.md) (`src-p1004-oa-kerr-nanda-2014`)

#### 104. Casetext CoCounsel {#casetext-cocounsel}

- **ID**: `casetext-cocounsel` · **Vendor**: `casetext` (Casetext Inc., `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `vertical_legal_ai`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `0` yr (analysis `0.5` yr) · exit `2023` (`Acquired by Thomson Reuters for $650M cash in August 2023 just five months after launching its GPT-4-powered CoCounsel legal assistant.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-harvey-blog.md`](../sources/digests/p1004-harvey-blog.md) (`src-p1004-harvey-blog`)

#### 105. ElevenLabs {#elevenlabs-audio}

- **ID**: `elevenlabs-audio` · **Vendor**: `elevenlabs` (ElevenLabs Inc., `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_voice_generation`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-elevenlabs-blog.md`](../sources/digests/p1004-elevenlabs-blog.md) (`src-p1004-elevenlabs-blog`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 106. Google NotebookLM {#google-notebooklm}

- **ID**: `google-notebooklm` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_research_assistant`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Pricing Shift**: `2024` — Added NotebookLM Plus bundled inside Google One AI Premium and Workspace enterprise plans in December 2024 after viral Audio Overviews adoption. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-sec-alphabet.md`](../sources/digests/p1004-sec-alphabet.md) (`src-p1004-sec-alphabet`)

#### 107. Inflection Pi {#inflection-pi}

- **ID**: `inflection-pi` · **Vendor**: `inflection-ai` (Inflection AI, `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_assistant`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `free_oss_commons` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2024` (`Hollowed out by Microsoft $650M licensing and reverse-acquihire in March 2024 taking co-founders Mustafa Suleyman and Karen Simonyan, pivoting remaining company to enterprise AI.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`), [`p1004-oa-ewens-nanda-2018-vc.md`](../sources/digests/p1004-oa-ewens-nanda-2018-vc.md) (`src-p1004-oa-ewens-nanda-2018-vc`)

#### 108. Runway Gen Studio {#runway-gen-studio}

- **ID**: `runway-gen-studio` · **Vendor**: `runway` (Runway, `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_video_generation`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-runway-gen2-2023.md`](../sources/digests/p1004-runway-gen2-2023.md) (`src-p1004-runway-gen2-2023`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 109. Suno {#suno-music-ai}

- **ID**: `suno-music-ai` · **Vendor**: `suno-ai` (Suno, Inc., `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_music_generation`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-oa-ma-seidmann-2015.md`](../sources/digests/p1004-oa-ma-seidmann-2015.md) (`src-p1004-oa-ma-seidmann-2015`)

#### 110. Vercel v0 {#vercel-v0}

- **ID**: `vercel-v0` · **Vendor**: `vercel` (Vercel Inc., `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_app_builder`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-vercel-v0-2023.md`](../sources/digests/p1004-vercel-v0-2023.md) (`src-p1004-vercel-v0-2023`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 111. Grok {#xai-grok-app}

- **ID**: `xai-grok-app` · **Vendor**: `xai` (xAI, `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_assistant`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Pricing Shift**: `2024` — Expanded from X Premium+-only gating in late 2023 to a free rate-limited web/X tier and standalone SuperGrok subscriptions in late 2024. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`), [`p1004-sec-twitter.md`](../sources/digests/p1004-sec-twitter.md) (`src-p1004-sec-twitter`)

#### 112. Devin {#cognition-devin}

- **ID**: `cognition-devin` · **Vendor**: `cognition-labs` (Cognition AI, Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_coding_agent`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Pricing Shift**: `2025` — Moved from $500/mo fixed team seat billing launched in late 2024 to pay-as-you-go ACU consumption pricing starting at $20 in April 2025. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-cognition-devin-2024.md`](../sources/digests/p1004-cognition-devin-2024.md) (`src-p1004-cognition-devin-2024`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 113. DeepSeek Chat & API {#deepseek-chat-app}

- **ID**: `deepseek-chat-app` · **Vendor**: `deepseek` (DeepSeek, `CN`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_assistant`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `free_oss_commons` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-deepseek-r1-2025.md`](../sources/digests/p1004-deepseek-r1-2025.md) (`src-p1004-deepseek-r1-2025`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 114. Humane Ai Pin (CosmOS) {#humane-ai-pin}

- **ID**: `humane-ai-pin` · **Vendor**: `humane-inc` (Humane Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_hardware_service`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2025` (`Sold CosmOS software/IP to HP for $116M in February 2025 and bricked all sold $699 Ai Pin devices on February 28, 2025 by terminating cloud backend servers.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-hp-humane-2025.md`](../sources/digests/p1004-hp-humane-2025.md) (`src-p1004-hp-humane-2025`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`)

#### 115. Lovable {#lovable-app-builder}

- **ID**: `lovable-app-builder` · **Vendor**: `lovable-labs` (Lovable Labs AB, `SE`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_app_builder`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-lovable-blog.md`](../sources/digests/p1004-lovable-blog.md) (`src-p1004-lovable-blog`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 116. Rabbit R1 (rabbitOS) {#rabbit-r1-os}

- **ID**: `rabbit-r1-os` · **Vendor**: `rabbit-inc` (Rabbit Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_hardware_service`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `2` yr (analysis `2` yr) · mechanism `Cloud-dependent Android handheld received harsh reliability reviews on LAM promises and rapid post-launch engagement decay despite one-time $199 hardware sale.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-rabbit-r1-os.md`](../sources/digests/p1004-rabbit-r1-os.md) (`src-p1004-rabbit-r1-os`), [`p1004-wp-batch6-ai-mortality.md`](../sources/digests/p1004-wp-batch6-ai-mortality.md) (`src-p1004-wp-batch6-ai-mortality`)

#### 117. Replit Agent {#replit-agent}

- **ID**: `replit-agent` · **Vendor**: `replit` (Replit, Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_app_builder`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Pricing Shift**: `2025` — Introduced effort-based variable Agent usage checkpoints billed atop Replit Core seat subscriptions in 2025 to recover rising LLM inference costs. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-replit-agent-2024.md`](../sources/digests/p1004-replit-agent-2024.md) (`src-p1004-replit-agent-2024`), [`p1004-wp-batch5-ai-active.md`](../sources/digests/p1004-wp-batch5-ai-active.md) (`src-p1004-wp-batch5-ai-active`)

#### 118. Sierra {#sierra-cx-agent}

- **ID**: `sierra-cx-agent` · **Vendor**: `sierra-ai` (Sierra Technologies, Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_customer_agent`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `outcome_based` → `outcome_based` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-sierra-blog.md`](../sources/digests/p1004-sierra-blog.md) (`src-p1004-sierra-blog`), [`p1004-intercom-fin-pricing.md`](../sources/digests/p1004-intercom-fin-pricing.md) (`src-p1004-intercom-fin-pricing`)

#### 119. Bolt.new {#stackblitz-bolt-new}

- **ID**: `stackblitz-bolt-new` · **Vendor**: `stackblitz` (StackBlitz, Inc., `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_app_builder`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `freemium_or_open_core` → `usage_or_credit_consumption` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-bolt-support.md`](../sources/digests/p1004-bolt-support.md) (`src-p1004-bolt-support`), [`p1004-oa-ma-seidmann-2015.md`](../sources/digests/p1004-oa-ma-seidmann-2015.md) (`src-p1004-oa-ma-seidmann-2015`)

#### 120. OpenAI Operator {#openai-operator}

- **ID**: `openai-operator` · **Vendor**: `openai` (OpenAI, `US`) · **Release**: `2025` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `ai_browser_agent`
- **Distribution**: `ai_native_agent` → `ai_native_agent` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `1` yr (analysis `1` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1004-openai-operator-2025.md`](../sources/digests/p1004-openai-operator-2025.md) (`src-p1004-openai-operator-2025`), [`p1004-openai-chatgpt-2022.md`](../sources/digests/p1004-openai-chatgpt-2022.md) (`src-p1004-openai-chatgpt-2022`)

### 2.3 Games, DRM & Storefronts (`games_drm_storefronts`) (`n = 40`)

#### 1. Super Mario Bros. {#nintendo-super-mario-bros}

- **ID**: `nintendo-super-mario-bros` · **Vendor**: `nintendo` (Nintendo Co., Ltd., `JP`) · **Release**: `1985` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `console_cartridge_classic`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `41` yr (analysis `41` yr) · **Pricing Shift**: `2018` — Transitioned modern official re-releases from Virtual Console one-time purchases to recurring Nintendo Switch Online subscription access. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-nintendo-ir-sales.md`](../sources/digests/p1005-nintendo-ir-sales.md) (`src-p1005-nintendo-ir-sales`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-clements-ohashi-2005.md`](../sources/digests/p1005-oa-clements-ohashi-2005.md) (`src-p1005-oa-clements-ohashi-2005`)

#### 2. Myst {#cyan-myst}

- **ID**: `cyan-myst` · **Vendor**: `cyan-worlds` (Cyan Worlds, Inc., `US`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `cdrom_adventure_classic`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `33` yr (analysis `33` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-cyan-myst.md`](../sources/digests/p1005-cyan-myst.md) (`src-p1005-cyan-myst`), [`p1005-gog-preservation.md`](../sources/digests/p1005-gog-preservation.md) (`src-p1005-gog-preservation`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 3. Doom (1993) {#id-software-doom}

- **ID**: `id-software-doom` · **Vendor**: `id-software` (id Software LLC, `US`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `pc_fps_classic`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `33` yr (analysis `33` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-id-doom-github.md`](../sources/digests/p1005-id-doom-github.md) (`src-p1005-id-doom-github`), [`p1005-gog-preservation.md`](../sources/digests/p1005-gog-preservation.md) (`src-p1005-gog-preservation`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 4. StarCraft {#blizzard-starcraft}

- **ID**: `blizzard-starcraft` · **Vendor**: `activision-blizzard` (Activision Blizzard, Inc., `US`, CIK `0000718877`) · **Release**: `1998` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `pc_rts_classic`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `28` yr (analysis `28` yr) · **Pricing Shift**: `2017` — Made original StarCraft and Brood War free-to-play via Patch 1.18 on Battle.net alongside a paid Remastered edition. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-blizzard-starcraft-free.md`](../sources/digests/p1005-blizzard-starcraft-free.md) (`src-p1005-blizzard-starcraft-free`), [`p1005-sec-activision-blizzard.md`](../sources/digests/p1005-sec-activision-blizzard.md) (`src-p1005-sec-activision-blizzard`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 5. Half-Life {#valve-half-life}

- **ID**: `valve-half-life` · **Vendor**: `valve` (Valve Corporation, `US`) · **Release**: `1998` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `pc_fps_classic`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `28` yr (analysis `28` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-valve-ssa.md`](../sources/digests/p1005-valve-ssa.md) (`src-p1005-valve-ssa`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-perzanowski-schultz-2016.md`](../sources/digests/p1005-oa-perzanowski-schultz-2016.md) (`src-p1005-oa-perzanowski-schultz-2016`)

#### 6. RollerCoaster Tycoon {#sawyer-rollercoaster-tycoon}

- **ID**: `sawyer-rollercoaster-tycoon` · **Vendor**: `hasbro-interactive` (Hasbro Interactive, Inc., `US`) · **Release**: `1999` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `pc_sim_classic`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `27` yr (analysis `27` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-openrct2-github.md`](../sources/digests/p1005-openrct2-github.md) (`src-p1005-openrct2-github`), [`p1005-gog-preservation.md`](../sources/digests/p1005-gog-preservation.md) (`src-p1005-gog-preservation`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 7. Xbox Live / Xbox Store {#microsoft-xbox-store}

- **ID**: `microsoft-xbox-store` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `2002` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `console_digital_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `24` yr (analysis `24` yr) · **Pricing Shift**: `2017` — Expanded console online subscription with Xbox Game Pass, shifting discovery from a-la-carte digital licenses toward rotating catalog access. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-xbox-gamepass.md`](../sources/digests/p1005-xbox-gamepass.md) (`src-p1005-xbox-gamepass`), [`p1005-xbox-360-store-eol.md`](../sources/digests/p1005-xbox-360-store-eol.md) (`src-p1005-xbox-360-store-eol`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 8. Star Wars Galaxies {#soe-star-wars-galaxies}

- **ID**: `soe-star-wars-galaxies` · **Vendor**: `sony-interactive` (Sony Interactive Entertainment LLC, `JP`, CIK `0000313838`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `mmorpg_live_service`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2011` (`Sony Online Entertainment shut down Star Wars Galaxies servers permanently on December 15, 2011 upon expiration of its LucasArts license agreement.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sec-sony.md`](../sources/digests/p1005-sec-sony.md) (`src-p1005-sec-sony`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-mcdonough-2010-pvw.md`](../sources/digests/p1005-oa-mcdonough-2010-pvw.md) (`src-p1005-oa-mcdonough-2010-pvw`)

#### 9. Steam {#valve-steam}

- **ID**: `valve-steam` · **Vendor**: `valve` (Valve Corporation, `US`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `pc_digital_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `23` yr (analysis `23` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1005-valve-ssa.md`](../sources/digests/p1005-valve-ssa.md) (`src-p1005-valve-ssa`), [`p1005-valve-steam-about.md`](../sources/digests/p1005-valve-steam-about.md) (`src-p1005-valve-steam-about`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-vernik-2011-drm.md`](../sources/digests/p1005-oa-vernik-2011-drm.md) (`src-p1005-oa-vernik-2011-drm`)

#### 10. World of Warcraft {#blizzard-world-of-warcraft}

- **ID**: `blizzard-world-of-warcraft` · **Vendor**: `activision-blizzard` (Activision Blizzard, Inc., `US`, CIK `0000718877`) · **Release**: `2004` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `mmorpg_subscription`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `22` yr (analysis `22` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sec-activision-blizzard.md`](../sources/digests/p1005-sec-activision-blizzard.md) (`src-p1005-sec-activision-blizzard`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-marchand-hennig-thurau-2013.md`](../sources/digests/p1005-oa-marchand-hennig-thurau-2013.md) (`src-p1005-oa-marchand-hennig-thurau-2013`)

#### 11. Roblox {#roblox-platform}

- **ID**: `roblox-platform` · **Vendor**: `roblox-corp` (Roblox Corporation, `US`, CIK `0001315098`) · **Release**: `2006` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `ugc_game_platform`
- **Distribution**: `web_saas` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `20` yr (analysis `20` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sec-roblox.md`](../sources/digests/p1005-sec-roblox.md) (`src-p1005-sec-roblox`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-hamari-2015-virtual-goods.md`](../sources/digests/p1005-oa-hamari-2015-virtual-goods.md) (`src-p1005-oa-hamari-2015-virtual-goods`)

#### 12. PlayStation Store / PSN {#sony-playstation-store}

- **ID**: `sony-playstation-store` · **Vendor**: `sony-interactive` (Sony Interactive Entertainment LLC, `JP`, CIK `0000313838`) · **Release**: `2006` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `console_digital_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `seat_subscription` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `20` yr (analysis `20` yr) · **Pricing Shift**: `2022` — Overhauled PlayStation Plus into three recurring tiers (Essential, Extra, Premium) bundling rotating downloadable and cloud-streamed catalogs. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-ps-blog-psplus.md`](../sources/digests/p1005-ps-blog-psplus.md) (`src-p1005-ps-blog-psplus`), [`p1005-sec-sony.md`](../sources/digests/p1005-sec-sony.md) (`src-p1005-sec-sony`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 13. Games for Windows – Live {#microsoft-gfwl}

- **ID**: `microsoft-gfwl` · **Vendor**: `microsoft` (Microsoft Corporation, `US`, CIK `0000789019`) · **Release**: `2007` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `pc_drm_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `seat_subscription` → `free_oss_commons` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2014` (`Microsoft closed the GFWL marketplace in August 2013 and wound down core service support by 2014, breaking activation on numerous older PC retail games.`) · **Pricing Shift**: `2008` — Dropped the USD 50 annual Gold subscription requirement for PC multiplayer in July 2008 before shutting down the marketplace in 2013. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-xbox-360-store-eol.md`](../sources/digests/p1005-xbox-360-store-eol.md) (`src-p1005-xbox-360-store-eol`), [`p1005-oa-perzanowski-schultz-2016.md`](../sources/digests/p1005-oa-perzanowski-schultz-2016.md) (`src-p1005-oa-perzanowski-schultz-2016`)

#### 14. GOG.com {#gog-storefront}

- **ID**: `gog-storefront` · **Vendor**: `cd-projekt` (CD Projekt S.A., `PL`) · **Release**: `2008` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `drm_free_game_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `active` · **Observed Lifespan**: `18` yr (analysis `18` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1005-gog-about.md`](../sources/digests/p1005-gog-about.md) (`src-p1005-gog-about`), [`p1005-gog-preservation.md`](../sources/digests/p1005-gog-preservation.md) (`src-p1005-gog-preservation`), [`p1005-cdpr-history.md`](../sources/digests/p1005-cdpr-history.md) (`src-p1005-cdpr-history`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 15. Minecraft {#mojang-minecraft}

- **ID**: `mojang-minecraft` · **Vendor**: `mojang-studios` (Mojang Studios AB, `SE`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `sandbox_game`
- **Distribution**: `digital_download_perpetual` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2014` (`Acquired by Microsoft for USD 2.5B in September 2014, migrating Java account authentication onto Microsoft accounts and Xbox Live services.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-xbox-gamepass.md`](../sources/digests/p1005-xbox-gamepass.md) (`src-p1005-xbox-gamepass`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-corts-lederman-2008.md`](../sources/digests/p1005-oa-corts-lederman-2008.md) (`src-p1005-oa-corts-lederman-2008`)

#### 16. League of Legends {#riot-league-of-legends}

- **ID**: `riot-league-of-legends` · **Vendor**: `riot-games` (Riot Games, Inc., `US`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `moba_live_service`
- **Distribution**: `digital_download_perpetual` → `digital_game_storefront` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `2` yr (analysis `2` yr) · exit `2011` (`Majority acquired by Tencent Holdings in February 2011 (completed 100% ownership in December 2015) while continuing server-tethered live operation.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-riot-about.md`](../sources/digests/p1005-riot-about.md) (`src-p1005-riot-about`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-hamari-2015-virtual-goods.md`](../sources/digests/p1005-oa-hamari-2015-virtual-goods.md) (`src-p1005-oa-hamari-2015-virtual-goods`)

#### 17. FarmVille {#zynga-farmville}

- **ID**: `zynga-farmville` · **Vendor**: `zynga` (Zynga Inc., `US`, CIK `0001439404`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `social_browser_game`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `11` yr (analysis `11` yr) · exit `2020` (`Zynga terminated original FarmVille on December 31, 2020 coincident with Adobe Flash Player deprecation and migration toward mobile sequels.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sec-zynga.md`](../sources/digests/p1005-sec-zynga.md) (`src-p1005-sec-zynga`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-hamari-2015-virtual-goods.md`](../sources/digests/p1005-oa-hamari-2015-virtual-goods.md) (`src-p1005-oa-hamari-2015-virtual-goods`)

#### 18. Desura {#desura-storefront}

- **ID**: `desura-storefront` · **Vendor**: `bad-juju-games` (Bad Juju Games, Inc. (Desura), `US`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `pc_drm_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2015` (`Owner Bad Juju Games filed for bankruptcy in June 2015 leaving indie developers unpaid and taking Desura storefront downloads offline before liquidation.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-desura-wb.md`](../sources/digests/p1005-desura-wb.md) (`src-p1005-desura-wb`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 19. OnLive {#onlive-cloud-gaming}

- **ID**: `onlive-cloud-gaming` · **Vendor**: `onlive-inc` (OnLive, Inc., `US`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `cloud_gaming_storefront`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `seat_subscription` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2015` (`Entered assignment for benefit of creditors insolvency restructuring in 2012; successor sold patents to Sony and permanently shut down OnLive April 30, 2015.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-onlive-shutdown-wb.md`](../sources/digests/p1005-onlive-shutdown-wb.md) (`src-p1005-onlive-shutdown-wb`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-perzanowski-schultz-2016.md`](../sources/digests/p1005-oa-perzanowski-schultz-2016.md) (`src-p1005-oa-perzanowski-schultz-2016`)

#### 20. EA Origin {#ea-origin-store}

- **ID**: `ea-origin-store` · **Vendor**: `electronic-arts` (Electronic Arts Inc., `US`, CIK `0000712515`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `pc_drm_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `seat_subscription` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `14` yr (analysis `14` yr) · exit `2025` (`Electronic Arts retired the Origin desktop client on Windows and macOS by April 2025, forcing legacy license holders to migrate to the EA app.`) · **Pricing Shift**: `2016` — Introduced Origin Access PC subscription in January 2016, pivoting a publisher storefront into recurring EA Play catalog licensing. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-ea-origin-eol.md`](../sources/digests/p1005-ea-origin-eol.md) (`src-p1005-ea-origin-eol`), [`p1005-sec-ea.md`](../sources/digests/p1005-sec-ea.md) (`src-p1005-sec-ea`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 21. Nintendo eShop (3DS & Wii U) {#nintendo-3ds-wiiu-eshop}

- **ID**: `nintendo-3ds-wiiu-eshop` · **Vendor**: `nintendo` (Nintendo Co., Ltd., `JP`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `console_digital_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `12` yr (analysis `12` yr) · exit `2023` (`Nintendo permanently ended digital purchases on 3DS and Wii U eShops on March 27, 2023, stranding hundreds of digital-only Virtual Console and indie titles.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-nintendo-eshop-eol.md`](../sources/digests/p1005-nintendo-eshop-eol.md) (`src-p1005-nintendo-eshop-eol`), [`p1005-nintendo-ir-sales.md`](../sources/digests/p1005-nintendo-ir-sales.md) (`src-p1005-nintendo-ir-sales`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 22. Kingdoms of Amalur: Reckoning {#38-studios-amalur}

- **ID**: `38-studios-amalur` · **Vendor**: `38-studios` (38 Studios, LLC, `US`) · **Release**: `2012` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `action_rpg_game`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `0` yr (analysis `0.5` yr) · exit `2012` (`38 Studios filed Chapter 7 bankruptcy in June 2012 after defaulting on Rhode Island economic development loans, halting planned online MMO expansion.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-sec-ea.md`](../sources/digests/p1005-sec-ea.md) (`src-p1005-sec-ea`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 23. The Walking Dead (Telltale) {#telltale-walking-dead}

- **ID**: `telltale-walking-dead` · **Vendor**: `telltale-games` (Telltale Games (Telltale, Inc.), `US`) · **Release**: `2012` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `episodic_narrative_game`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2018` (`Original Telltale Games entered assignment for benefit of creditors liquidation in September 2018, temporarily delisting episodes across digital storefronts.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-telltale-2018-wb.md`](../sources/digests/p1005-telltale-2018-wb.md) (`src-p1005-telltale-2018-wb`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 24. SimCity (2013) {#ea-simcity-2013}

- **ID**: `ea-simcity-2013` · **Vendor**: `electronic-arts` (Electronic Arts Inc., `US`, CIK `0000712515`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `city_builder_drm`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `13` yr (analysis `13` yr) · mechanism `Severe always-online launch outages forced an offline single-player patch in 2014; Maxis Emeryville closed in 2015 leaving the game un-updated in maintenance.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sec-ea.md`](../sources/digests/p1005-sec-ea.md) (`src-p1005-sec-ea`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-vernik-2011-drm.md`](../sources/digests/p1005-oa-vernik-2011-drm.md) (`src-p1005-oa-vernik-2011-drm`)

#### 25. itch.io {#itch-io-storefront}

- **ID**: `itch-io-storefront` · **Vendor**: `itch-io` (itch.io Corp., `US`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `drm_free_indie_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-itch-about.md`](../sources/digests/p1005-itch-about.md) (`src-p1005-itch-about`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-sundararajan-2004-piracy-drm.md`](../sources/digests/p1005-oa-sundararajan-2004-piracy-drm.md) (`src-p1005-oa-sundararajan-2004-piracy-drm`)

#### 26. Ouya Store {#ouya-storefront}

- **ID**: `ouya-storefront` · **Vendor**: `ouya-inc` (Ouya, Inc., `US`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `microconsole_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2019` (`Following Razer acquisition of software assets in 2015, Razer shut down the Ouya Discover Store and account servers permanently on June 25, 2019.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-mcdonough-2010-pvw.md`](../sources/digests/p1005-oa-mcdonough-2010-pvw.md) (`src-p1005-oa-mcdonough-2010-pvw`)

#### 27. Grand Theft Auto V {#rockstar-gta-v}

- **ID**: `rockstar-gta-v` · **Vendor**: `take-two-interactive` (Take-Two Interactive Software, Inc., `US`, CIK `0000946581`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `open_world_hybrid_game`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Pricing Shift**: `2013` — Added persistent GTA Online live-service economy monetized via virtual currency Shark Cards and later GTA+ subscriptions alongside the base game. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sec-take-two.md`](../sources/digests/p1005-sec-take-two.md) (`src-p1005-sec-take-two`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-binken-stremersch-2009.md`](../sources/digests/p1005-oa-binken-stremersch-2009.md) (`src-p1005-oa-binken-stremersch-2009`)

#### 28. The Crew {#ubisoft-the-crew}

- **ID**: `ubisoft-the-crew` · **Vendor**: `ubisoft` (Ubisoft Entertainment SA, `FR`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `always_online_racing`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2024` (`Ubisoft delisted The Crew in December 2023 and shut down its mandatory servers on March 31, 2024 without an offline patch, revoking purchased copies.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-ubisoft-the-crew-wb.md`](../sources/digests/p1005-ubisoft-the-crew-wb.md) (`src-p1005-ubisoft-the-crew-wb`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-perzanowski-schultz-2016.md`](../sources/digests/p1005-oa-perzanowski-schultz-2016.md) (`src-p1005-oa-perzanowski-schultz-2016`)

#### 29. Heroes of the Storm {#blizzard-heroes-of-the-storm}

- **ID**: `blizzard-heroes-of-the-storm` · **Vendor**: `activision-blizzard` (Activision Blizzard, Inc., `US`, CIK `0000718877`) · **Release**: `2015` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `moba_live_service`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `11` yr (analysis `11` yr) · mechanism `Blizzard ended esports in 2018 and placed the live-service game in maintenance mode in July 2022 with no new heroes or purchasable content roadmap.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-blizzard-hots-2022.md`](../sources/digests/p1005-blizzard-hots-2022.md) (`src-p1005-blizzard-hots-2022`), [`p1005-sec-activision-blizzard.md`](../sources/digests/p1005-sec-activision-blizzard.md) (`src-p1005-sec-activision-blizzard`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 30. The Witcher 3: Wild Hunt {#cdpr-witcher-3}

- **ID**: `cdpr-witcher-3` · **Vendor**: `cd-projekt` (CD Projekt S.A., `PL`) · **Release**: `2015` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `aaa_drm_free_rpg`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `11` yr (analysis `11` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-cdpr-history.md`](../sources/digests/p1005-cdpr-history.md) (`src-p1005-cdpr-history`), [`p1005-gog-about.md`](../sources/digests/p1005-gog-about.md) (`src-p1005-gog-about`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 31. Overwatch (2016) {#blizzard-overwatch-1}

- **ID**: `blizzard-overwatch-1` · **Vendor**: `activision-blizzard` (Activision Blizzard, Inc., `US`, CIK `0000718877`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `hero_shooter_live_service`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2022` (`Blizzard took Overwatch (2016) servers permanently offline on October 3, 2022 to replace the bought client in place with live-service Overwatch 2.`) · **Pricing Shift**: `2022` — Shut down the paid 2016 Overwatch retail client on October 3, 2022 and overwrote it with free-to-play Overwatch 2 battle-pass monetization. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-blizzard-ow2-2022.md`](../sources/digests/p1005-blizzard-ow2-2022.md) (`src-p1005-blizzard-ow2-2022`), [`p1005-sec-activision-blizzard.md`](../sources/digests/p1005-sec-activision-blizzard.md) (`src-p1005-sec-activision-blizzard`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 32. Fortnite {#epic-fortnite}

- **ID**: `epic-fortnite` · **Vendor**: `epic-games` (Epic Games, Inc., `US`) · **Release**: `2017` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `battle_royale_live_service`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `9` yr (analysis `9` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-hamari-2015-virtual-goods.md`](../sources/digests/p1005-oa-hamari-2015-virtual-goods.md) (`src-p1005-oa-hamari-2015-virtual-goods`), [`p1005-oa-marchand-hennig-thurau-2013.md`](../sources/digests/p1005-oa-marchand-hennig-thurau-2013.md) (`src-p1005-oa-marchand-hennig-thurau-2013`)

#### 33. Epic Games Store {#epic-games-store}

- **ID**: `epic-games-store` · **Vendor**: `epic-games` (Epic Games, Inc., `US`) · **Release**: `2018` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `pc_digital_storefront`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `ad_or_marketplace_take_rate` → `ad_or_marketplace_take_rate` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `drm_tethered` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `8` yr (analysis `8` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`), [`p1005-oa-corts-lederman-2008.md`](../sources/digests/p1005-oa-corts-lederman-2008.md) (`src-p1005-oa-corts-lederman-2008`), [`p1005-oa-binken-stremersch-2009.md`](../sources/digests/p1005-oa-binken-stremersch-2009.md) (`src-p1005-oa-binken-stremersch-2009`)

#### 34. Artifact {#valve-artifact}

- **ID**: `valve-artifact` · **Vendor**: `valve` (Valve Corporation, `US`) · **Release**: `2018` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `digital_card_game`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `free_oss_commons` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `8` yr (analysis `8` yr) · mechanism `Rapid player collapse after monetized card-pack launch led Valve to halt Artifact Foundry development in March 2021, keeping servers idling without new content.` · **Pricing Shift**: `2021` — Removed real-money marketplace fees and made Artifact Classic and Artifact Foundry completely free upon ending active development in March 2021. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-valve-artifact-2021.md`](../sources/digests/p1005-valve-artifact-2021.md) (`src-p1005-valve-artifact-2021`), [`p1005-valve-ssa.md`](../sources/digests/p1005-valve-ssa.md) (`src-p1005-valve-ssa`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 35. Google Stadia {#google-stadia}

- **ID**: `google-stadia` · **Vendor**: `alphabet` (Alphabet Inc., `US`, CIK `0001652044`) · **Release**: `2019` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `cloud_gaming_storefront`
- **Distribution**: `web_saas` → `web_saas` · **Monetization**: `perpetual_owned` → `seat_subscription` · **Ownership Ratchet**: `init_cloud_mobile_or_ai_tethered` → `cloud_revocable` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `4` yr (analysis `4` yr) · exit `2023` (`Google shut down Stadia servers on January 18, 2023 after weak consumer adoption, refunding storefront purchases while permanently terminating cloud access.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-google-stadia-eol.md`](../sources/digests/p1005-google-stadia-eol.md) (`src-p1005-google-stadia-eol`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-perzanowski-schultz-2016.md`](../sources/digests/p1005-oa-perzanowski-schultz-2016.md) (`src-p1005-oa-perzanowski-schultz-2016`)

#### 36. Babylon's Fall {#square-enix-babylons-fall}

- **ID**: `square-enix-babylons-fall` · **Vendor**: `square-enix` (Square Enix Holdings Co., Ltd., `JP`) · **Release**: `2022` · **Epoch**: `2022-2026` · **Era**: `spanning` · **Category**: `always_online_action_rpg`
- **Distribution**: `physical_media_floppy_cd` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2023` (`Square Enix terminated always-online servers on February 27, 2023 less than 12 months after launch due to collapsed player counts, rendering discs unplayable.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-mcdonough-2010-pvw.md`](../sources/digests/p1005-oa-mcdonough-2010-pvw.md) (`src-p1005-oa-mcdonough-2010-pvw`)

#### 37. Baldur's Gate 3 {#larian-baldurs-gate-3}

- **ID**: `larian-baldurs-gate-3` · **Vendor**: `larian-studios` (Larian Studios NV, `BE`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `aaa_drm_free_rpg`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `offline_perpetual` (`opened_to_offline`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-larian-bg3.md`](../sources/digests/p1005-larian-bg3.md) (`src-p1005-larian-bg3`), [`p1005-gog-about.md`](../sources/digests/p1005-gog-about.md) (`src-p1005-gog-about`), [`p1005-wp-batch1-games-active.md`](../sources/digests/p1005-wp-batch1-games-active.md) (`src-p1005-wp-batch1-games-active`)

#### 38. Concord {#sony-concord}

- **ID**: `sony-concord` · **Vendor**: `sony-interactive` (Sony Interactive Entertainment LLC, `JP`, CIK `0000313838`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `hero_shooter_live_service`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `perpetual_owned` → `perpetual_owned` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `0` yr (analysis `0.5` yr) · exit `2024` (`Sony pulled Concord offline on September 6, 2024 — two weeks after launch — issuing full refunds and closing Firewalk Studios in October 2024.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-ps-concord-offline.md`](../sources/digests/p1005-ps-concord-offline.md) (`src-p1005-ps-concord-offline`), [`p1005-sec-sony.md`](../sources/digests/p1005-sec-sony.md) (`src-p1005-sec-sony`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

#### 39. XDefiant {#ubisoft-xdefiant}

- **ID**: `ubisoft-xdefiant` · **Vendor**: `ubisoft` (Ubisoft Entertainment SA, `FR`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `arena_shooter_live_service`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2025` (`Ubisoft announced XDefiant sunset in December 2024 and shut down servers permanently on June 3, 2025 after insufficient live-service retention.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`), [`p1005-oa-marchand-hennig-thurau-2013.md`](../sources/digests/p1005-oa-marchand-hennig-thurau-2013.md) (`src-p1005-oa-marchand-hennig-thurau-2013`)

#### 40. MultiVersus {#wb-multiversus}

- **ID**: `wb-multiversus` · **Vendor**: `warner-bros-games` (Warner Bros. Games (Warner Bros. Discovery, Inc.), `US`, CIK `0001437107`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `platform_fighter_live_service`
- **Distribution**: `digital_game_storefront` → `digital_game_storefront` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_bundled_or_drm_storefront` → `cloud_revocable` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `1` yr (analysis `1` yr) · exit `2025` (`Warner Bros. Games ended online live-service support and delisted MultiVersus on May 30, 2025 following steep post-relaunch engagement decline.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-wb-multiversus.md`](../sources/digests/p1005-wb-multiversus.md) (`src-p1005-wb-multiversus`), [`p1005-sec-wbd.md`](../sources/digests/p1005-sec-wbd.md) (`src-p1005-sec-wbd`), [`p1005-wp-batch2-games-shutdowns.md`](../sources/digests/p1005-wp-batch2-games-shutdowns.md) (`src-p1005-wp-batch2-games-shutdowns`)

### 2.4 Open-Source & Local-First (`oss_local_first`) (`n = 40`)

#### 1. GNU Compiler Collection (GCC) {#gnu-gcc}

- **ID**: `gnu-gcc` · **Vendor**: `free-software-foundation` (Free Software Foundation, `US`) · **Release**: `1987` · **Epoch**: `1948-1989` · **Era**: `spanning` · **Category**: `compiler_toolchain`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `39` yr (analysis `39` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-gnu-project-history.md`](../sources/digests/p1005-gnu-project-history.md) (`src-p1005-gnu-project-history`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-omahony-2003-commons.md`](../sources/digests/p1005-oa-omahony-2003-commons.md) (`src-p1005-oa-omahony-2003-commons`)

#### 2. Linux Kernel {#linux-kernel}

- **ID**: `linux-kernel` · **Vendor**: `linux-foundation` (The Linux Foundation, `US`) · **Release**: `1991` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `operating_system_kernel`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `35` yr (analysis `35` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-linux-kernel-about.md`](../sources/digests/p1005-linux-kernel-about.md) (`src-p1005-linux-kernel-about`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-bonaccorsi-rossi-2003.md`](../sources/digests/p1005-oa-bonaccorsi-rossi-2003.md) (`src-p1005-oa-bonaccorsi-rossi-2003`)

#### 3. XFree86 {#xfree86-server}

- **ID**: `xfree86-server` · **Vendor**: `xfree86-project` (The XFree86 Project, Inc., `US`) · **Release**: `1992` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `display_server`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `12` yr (analysis `12` yr) · exit `2004` (`Controversial GPL-incompatible XFree86 1.1 license change in 2004 caused major Linux distributions to abandon XFree86 en masse for the X.Org Foundation fork.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-xorg-foundation.md`](../sources/digests/p1005-xorg-foundation.md) (`src-p1005-xorg-foundation`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-zhou-2020-hard-forks.md`](../sources/digests/p1005-oa-zhou-2020-hard-forks.md) (`src-p1005-oa-zhou-2020-hard-forks`)

#### 4. Debian GNU/Linux {#debian-linux}

- **ID**: `debian-linux` · **Vendor**: `debian-project` (Debian Project, `GLOBAL`) · **Release**: `1993` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `linux_distribution`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `33` yr (analysis `33` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-debian-social-contract.md`](../sources/digests/p1005-debian-social-contract.md) (`src-p1005-debian-social-contract`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-omahony-2003-commons.md`](../sources/digests/p1005-oa-omahony-2003-commons.md) (`src-p1005-oa-omahony-2003-commons`)

#### 5. Blender {#blender-3d}

- **ID**: `blender-3d` · **Vendor**: `blender-foundation` (Blender Foundation, `NL`) · **Release**: `1994` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `3d_creative_suite`
- **Distribution**: `digital_download_perpetual` → `local_first_sovereign` · **Monetization**: `freemium_or_open_core` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `32` yr (analysis `32` yr) · **Pricing Shift**: `2002` — Following NaN insolvency in 2002, the community crowdfunded EUR 100k to buy and permanently release Blender under the GNU GPL license. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-blender-github.md`](../sources/digests/p1005-blender-github.md) (`src-p1005-blender-github`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-bonaccorsi-rossi-2003.md`](../sources/digests/p1005-oa-bonaccorsi-rossi-2003.md) (`src-p1005-oa-bonaccorsi-rossi-2003`)

#### 6. MySQL {#mysql-database}

- **ID**: `mysql-database` · **Vendor**: `mysql-ab` (MySQL AB, `SE`) · **Release**: `1995` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `relational_database`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `13` yr (analysis `13` yr) · exit `2008` (`Acquired by Sun Microsystems for USD 1B in 2008 (and Oracle in 2010), triggering original author Monty Wydenius to create the GPL MariaDB community fork.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-mariadb-about.md`](../sources/digests/p1005-mariadb-about.md) (`src-p1005-mariadb-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-nyman-lindman-2013-forking.md`](../sources/digests/p1005-oa-nyman-lindman-2013-forking.md) (`src-p1005-oa-nyman-lindman-2013-forking`)

#### 7. PostgreSQL {#postgresql-db}

- **ID**: `postgresql-db` · **Vendor**: `postgresql-global` (PostgreSQL Global Development Group, `GLOBAL`) · **Release**: `1996` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `relational_database`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `30` yr (analysis `30` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-postgres-license.md`](../sources/digests/p1005-postgres-license.md) (`src-p1005-postgres-license`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-omahony-2003-commons.md`](../sources/digests/p1005-oa-omahony-2003-commons.md) (`src-p1005-oa-omahony-2003-commons`)

#### 8. Caldera OpenLinux {#caldera-openlinux}

- **ID**: `caldera-openlinux` · **Vendor**: `sco-group` (The SCO Group, Inc. (formerly Caldera Systems), `US`, CIK `0001102542`) · **Release**: `1997` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `commercial_linux_distro`
- **Distribution**: `physical_media_floppy_cd` → `open_source_package` · **Monetization**: `perpetual_owned` → `annual_license_key` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2007` (`Successor The SCO Group pivoted from Linux distribution into protracted Unix copyright litigation and filed Chapter 11 bankruptcy in September 2007.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-sec-sco-group.md`](../sources/digests/p1005-sec-sco-group.md) (`src-p1005-sec-sco-group`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 9. Mandriva Linux {#mandriva-linux}

- **ID**: `mandriva-linux` · **Vendor**: `mandriva-sa` (Mandriva S.A., `FR`) · **Release**: `1998` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `desktop_linux_distro`
- **Distribution**: `physical_media_floppy_cd` → `open_source_package` · **Monetization**: `freemium_or_open_core` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `17` yr (analysis `17` yr) · exit `2015` (`Mandriva S.A. entered judicial liquidation in May 2015 after repeated insolvency restructurings; community contributors preserved lineage via the Mageia fork.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-mageia-about.md`](../sources/digests/p1005-mageia-about.md) (`src-p1005-mageia-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 10. Pidgin {#pidgin-im}

- **ID**: `pidgin-im` · **Vendor**: `pidgin-project` (Pidgin Project (IM Freedom), `GLOBAL`) · **Release**: `1998` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `instant_messaging_client`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `28` yr (analysis `28` yr) · mechanism `Closure of open XMPP/AIM/MSN messaging gateways in favor of proprietary walled-garden mobile apps eroded multi-protocol demand, keeping Pidgin in low-velocity maintenance.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-pidgin-about.md`](../sources/digests/p1005-pidgin-about.md) (`src-p1005-pidgin-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 11. Apache OpenOffice {#apache-openoffice}

- **ID**: `apache-openoffice` · **Vendor**: `apache-software-foundation` (The Apache Software Foundation, `US`) · **Release**: `2000` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `office_productivity`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `26` yr (analysis `26` yr) · mechanism `Most active developers migrated to the LibreOffice fork after Oracle donated OpenOffice.org in 2011, leaving Apache OpenOffice in slow maintenance mode.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-apache-openoffice.md`](../sources/digests/p1005-apache-openoffice.md) (`src-p1005-apache-openoffice`), [`p1005-libreoffice-about.md`](../sources/digests/p1005-libreoffice-about.md) (`src-p1005-libreoffice-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 12. Apache Subversion (SVN) {#apache-subversion}

- **ID**: `apache-subversion` · **Vendor**: `apache-software-foundation` (The Apache Software Foundation, `US`) · **Release**: `2000` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `centralized_vcs`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `26` yr (analysis `26` yr) · mechanism `Rapid developer migration to distributed Git and GitHub displaced Subversion from mainstream new projects, confining SVN to legacy enterprise maintenance.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-apache-svn.md`](../sources/digests/p1005-apache-svn.md) (`src-p1005-apache-svn`), [`p1005-git-about.md`](../sources/digests/p1005-git-about.md) (`src-p1005-git-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 13. Audacity {#audacity-audio}

- **ID**: `audacity-audio` · **Vendor**: `muse-group` (Muse Group, `CY`) · **Release**: `2000` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `audio_editor`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `21` yr (analysis `21` yr) · exit `2021` (`Trademark and project stewardship acquired by Muse Group in April 2021; privacy/CLA backlash sparked community forks while core builds remained GPL.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-audacity-about.md`](../sources/digests/p1005-audacity-about.md) (`src-p1005-audacity-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 14. SQLite {#sqlite-db}

- **ID**: `sqlite-db` · **Vendor**: `hwaci-sqlite` (Hwaci (SQLite Consortium), `US`) · **Release**: `2000` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `embedded_database`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `26` yr (analysis `26` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-sqlite-copyright.md`](../sources/digests/p1005-sqlite-copyright.md) (`src-p1005-sqlite-copyright`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-kleppmann-2019-local-first.md`](../sources/digests/p1005-oa-kleppmann-2019-local-first.md) (`src-p1005-oa-kleppmann-2019-local-first`)

#### 15. VLC Media Player {#vlc-media-player}

- **ID**: `vlc-media-player` · **Vendor**: `videolan` (VideoLAN, `FR`) · **Release**: `2001` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `media_player`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `25` yr (analysis `25` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-videolan-vlc.md`](../sources/digests/p1005-videolan-vlc.md) (`src-p1005-videolan-vlc`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`)

#### 16. Mozilla Firefox {#mozilla-firefox}

- **ID**: `mozilla-firefox` · **Vendor**: `mozilla-corp` (Mozilla Corporation, `US`) · **Release**: `2002` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `web_browser`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `24` yr (analysis `24` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-mozilla-manifesto.md`](../sources/digests/p1005-mozilla-manifesto.md) (`src-p1005-mozilla-manifesto`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`)

#### 17. WordPress {#wordpress-cms}

- **ID**: `wordpress-cms` · **Vendor**: `wordpress-foundation` (WordPress Foundation, `US`) · **Release**: `2003` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `web_cms`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `23` yr (analysis `23` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-wordpress-gpl.md`](../sources/digests/p1005-wordpress-gpl.md) (`src-p1005-wordpress-gpl`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-nyman-lindman-2013-forking.md`](../sources/digests/p1005-oa-nyman-lindman-2013-forking.md) (`src-p1005-oa-nyman-lindman-2013-forking`)

#### 18. CentOS Linux {#centos-linux}

- **ID**: `centos-linux` · **Vendor**: `red-hat` (Red Hat, Inc., `US`) · **Release**: `2004` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `enterprise_linux_distro`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `20` yr (analysis `20` yr) · exit `2024` (`Red Hat shifted CentOS downstream rebuilds to upstream CentOS Stream and ended CentOS Linux 7 EOL on June 30, 2024, spurring Rocky Linux and AlmaLinux forks.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-centos-stream-2020.md`](../sources/digests/p1005-centos-stream-2020.md) (`src-p1005-centos-stream-2020`), [`p1005-rocky-about.md`](../sources/digests/p1005-rocky-about.md) (`src-p1005-rocky-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 19. TrueCrypt {#truecrypt-crypto}

- **ID**: `truecrypt-crypto` · **Vendor**: `truecrypt-foundation` (TrueCrypt Foundation, `GLOBAL`) · **Release**: `2004` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `disk_encryption`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `10` yr (analysis `10` yr) · exit `2014` (`Anonymous developers abruptly halted development in May 2014 warning it was not secure; IDRIX and community stewards continued maintenance via the VeraCrypt fork.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-veracrypt-github.md`](../sources/digests/p1005-veracrypt-github.md) (`src-p1005-veracrypt-github`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-zhou-2020-hard-forks.md`](../sources/digests/p1005-oa-zhou-2020-hard-forks.md) (`src-p1005-oa-zhou-2020-hard-forks`)

#### 20. Apache Harmony {#apache-harmony}

- **ID**: `apache-harmony` · **Vendor**: `apache-software-foundation` (The Apache Software Foundation, `US`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `java_runtime_oss`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `6` yr (analysis `6` yr) · exit `2011` (`Retired to the Apache Attic in November 2011 after Sun/Oracle refused an unencumbered Java SE TCK compatibility license and IBM joined OpenJDK.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-apache-harmony-attic.md`](../sources/digests/p1005-apache-harmony-attic.md) (`src-p1005-apache-harmony-attic`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 21. Git {#git-scm}

- **ID**: `git-scm` · **Vendor**: `software-freedom-conservancy` (Software Freedom Conservancy, `US`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `distributed_vcs`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `21` yr (analysis `21` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-git-about.md`](../sources/digests/p1005-git-about.md) (`src-p1005-git-about`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-zhou-2020-hard-forks.md`](../sources/digests/p1005-oa-zhou-2020-hard-forks.md) (`src-p1005-oa-zhou-2020-hard-forks`)

#### 22. Hudson CI {#hudson-ci}

- **ID**: `hudson-ci` · **Vendor**: `eclipse-foundation` (Eclipse Foundation AISBL, `BE`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `ci_cd_server`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `12` yr (analysis `12` yr) · exit `2017` (`Following Oracle trademark dispute in 2011, contributors moved to the Jenkins fork while Eclipse Foundation officially retired Hudson CI in February 2017.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-jenkins-board.md`](../sources/digests/p1005-jenkins-board.md) (`src-p1005-jenkins-board`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 23. Mercurial {#mercurial-scm}

- **ID**: `mercurial-scm` · **Vendor**: `software-freedom-conservancy` (Software Freedom Conservancy, `US`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `spanning` · **Category**: `distributed_vcs`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `zombie` · **Observed Lifespan**: `21` yr (analysis `21` yr) · mechanism `Atlassian Bitbucket sunset Mercurial hosting in July 2020 and GitHub network effects marginalized Mercurial into niche internal enterprise and Mozilla deployments.` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-mercurial-about.md`](../sources/digests/p1005-mercurial-about.md) (`src-p1005-mercurial-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 24. OpenSolaris {#sun-opensolaris}

- **ID**: `sun-opensolaris` · **Vendor**: `sun-microsystems` (Sun Microsystems, Inc., `US`) · **Release**: `2005` · **Epoch**: `1990-2007` · **Era**: `pre_ai` · **Category**: `unix_operating_system`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `5` yr (analysis `5` yr) · exit `2010` (`Oracle discontinued the open-source OpenSolaris distribution after acquiring Sun Microsystems in August 2010; contributors forked the codebase as illumos.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-illumos-about.md`](../sources/digests/p1005-illumos-about.md) (`src-p1005-illumos-about`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-nyman-lindman-2013-forking.md`](../sources/digests/p1005-oa-nyman-lindman-2013-forking.md) (`src-p1005-oa-nyman-lindman-2013-forking`)

#### 25. CyanogenMod {#cyanogenmod-rom}

- **ID**: `cyanogenmod-rom` · **Vendor**: `cyanogen-inc` (Cyanogen Inc., `US`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `mobile_custom_os`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2016` (`Cyanogen Inc. shut down CyanogenMod infrastructure and nightly builds on December 31, 2016 amid corporate pivot collapse; community revived it as LineageOS.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-lineageos-2016.md`](../sources/digests/p1005-lineageos-2016.md) (`src-p1005-lineageos-2016`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-zhou-2020-hard-forks.md`](../sources/digests/p1005-oa-zhou-2020-hard-forks.md) (`src-p1005-oa-zhou-2020-hard-forks`)

#### 26. Redis {#redis-oss}

- **ID**: `redis-oss` · **Vendor**: `redis-ltd` (Redis Ltd., `IL`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `in_memory_database`
- **Distribution**: `open_source_package` → `web_saas` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `17` yr (analysis `17` yr) · **Pricing Shift**: `2024` — Replaced permissive BSD-3-Clause licensing with dual RSALv2/SSPLv1 source-available terms in March 2024 before adding an AGPLv3 option in May 2025. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-redis-license-2024.md`](../sources/digests/p1005-redis-license-2024.md) (`src-p1005-redis-license-2024`), [`p1005-redis-agpl-2025.md`](../sources/digests/p1005-redis-agpl-2025.md) (`src-p1005-redis-agpl-2025`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`)

#### 27. RethinkDB {#rethinkdb-db}

- **ID**: `rethinkdb-db` · **Vendor**: `rethinkdb-inc` (RethinkDB, Inc., `US`) · **Release**: `2009` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `realtime_nosql_database`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `freemium_or_open_core` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `failed_bankrupt` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2016` (`RethinkDB Inc. shut down in October 2016 after failing to raise sustainable enterprise revenue; CNCF purchased copyrights in 2017 and relicensed it Apache-2.0.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-rethinkdb-github.md`](../sources/open-cards/p1005-rethinkdb-github.md) (`src-p1005-rethinkdb-github`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-bonaccorsi-rossi-2003.md`](../sources/digests/p1005-oa-bonaccorsi-rossi-2003.md) (`src-p1005-oa-bonaccorsi-rossi-2003`)

#### 28. Elasticsearch {#elasticsearch-oss}

- **ID**: `elasticsearch-oss` · **Vendor**: `elastic-nv` (Elastic N.V., `NL`, CIK `0001707753`) · **Release**: `2010` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `search_analytics_engine`
- **Distribution**: `open_source_package` → `web_saas` · **Monetization**: `free_oss_commons` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `16` yr (analysis `16` yr) · **Pricing Shift**: `2021` — Pivoted core Elasticsearch from Apache-2.0 to dual SSPL/Elastic License in January 2021, then re-added OSI-approved AGPLv3 in August 2024. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1005-elastic-sspl-2021.md`](../sources/digests/p1005-elastic-sspl-2021.md) (`src-p1005-elastic-sspl-2021`), [`p1005-elastic-agpl-2024.md`](../sources/digests/p1005-elastic-agpl-2024.md) (`src-p1005-elastic-agpl-2024`), [`p1005-sec-elastic.md`](../sources/digests/p1005-sec-elastic.md) (`src-p1005-sec-elastic`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 29. LibreOffice {#libreoffice-suite}

- **ID**: `libreoffice-suite` · **Vendor**: `document-foundation` (The Document Foundation, `DE`) · **Release**: `2011` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `office_productivity`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `15` yr (analysis `15` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-libreoffice-about.md`](../sources/digests/p1005-libreoffice-about.md) (`src-p1005-libreoffice-about`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-nyman-lindman-2013-forking.md`](../sources/digests/p1005-oa-nyman-lindman-2013-forking.md) (`src-p1005-oa-nyman-lindman-2013-forking`)

#### 30. CoreOS Container Linux {#coreos-container-linux}

- **ID**: `coreos-container-linux` · **Vendor**: `coreos-inc` (CoreOS, Inc., `US`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `pre_ai` · **Category**: `container_linux_os`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `sunset` · **Observed Lifespan**: `7` yr (analysis `7` yr) · exit `2020` (`Red Hat ended CoreOS Container Linux support on May 26, 2020 after its 2018 acquisition; community users migrated onto the Flatcar Container Linux fork.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-flatcar-coreos.md`](../sources/digests/p1005-flatcar-coreos.md) (`src-p1005-flatcar-coreos`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 31. Docker {#docker-engine}

- **ID**: `docker-engine` · **Vendor**: `docker-inc` (Docker, Inc., `US`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `container_runtime`
- **Distribution**: `open_source_package` → `desktop_subscription` · **Monetization**: `free_oss_commons` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `drm_tethered` (`eroded_to_tethered_or_cloud`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Pricing Shift**: `2021` — Required paid Docker Desktop per-seat subscriptions for commercial enterprises exceeding 250 employees or USD 10M annual revenue in August 2021. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-docker-sub-2021.md`](../sources/digests/p1005-docker-sub-2021.md) (`src-p1005-docker-sub-2021`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`)

#### 32. Home Assistant {#home-assistant-os}

- **ID**: `home-assistant-os` · **Vendor**: `open-home-foundation` (Open Home Foundation, `CH`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `local_smart_home_os`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-open-home-foundation.md`](../sources/digests/p1005-open-home-foundation.md) (`src-p1005-open-home-foundation`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-kleppmann-2019-local-first.md`](../sources/digests/p1005-oa-kleppmann-2019-local-first.md) (`src-p1005-oa-kleppmann-2019-local-first`)

#### 33. Syncthing {#syncthing-sync}

- **ID**: `syncthing-sync` · **Vendor**: `syncthing-foundation` (Syncthing Foundation, `SE`) · **Release**: `2013` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `p2p_file_sync`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `13` yr (analysis `13` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-syncthing-github.md`](../sources/digests/p1005-syncthing-github.md) (`src-p1005-syncthing-github`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-kleppmann-2019-local-first.md`](../sources/digests/p1005-oa-kleppmann-2019-local-first.md) (`src-p1005-oa-kleppmann-2019-local-first`)

#### 34. Godot Engine {#godot-engine}

- **ID**: `godot-engine` · **Vendor**: `godot-foundation` (Godot Foundation, `NL`) · **Release**: `2014` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `game_engine`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `12` yr (analysis `12` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-godot-license.md`](../sources/digests/p1005-godot-license.md) (`src-p1005-godot-license`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`)

#### 35. Standard Notes {#standard-notes-app}

- **ID**: `standard-notes-app` · **Vendor**: `standard-notes-inc` (Standard Notes, Inc., `US`) · **Release**: `2016` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `encrypted_notes_local_first`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `freemium_or_open_core` → `seat_subscription` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `acquired` · **Observed Lifespan**: `8` yr (analysis `8` yr) · exit `2024` (`Acquired by Proton AG in April 2024 to integrate end-to-end encrypted open-source note taking into the Proton privacy subscription suite.`) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-proton-standard-notes.md`](../sources/digests/p1005-proton-standard-notes.md) (`src-p1005-proton-standard-notes`), [`p1005-wp-batch4-oss-turnover.md`](../sources/digests/p1005-wp-batch4-oss-turnover.md) (`src-p1005-wp-batch4-oss-turnover`), [`p1005-oa-kleppmann-2019-local-first.md`](../sources/digests/p1005-oa-kleppmann-2019-local-first.md) (`src-p1005-oa-kleppmann-2019-local-first`)

#### 36. Obsidian {#obsidian-notes}

- **ID**: `obsidian-notes` · **Vendor**: `dynalist-obsidian` (Dynalist Inc. (Obsidian), `CA`) · **Release**: `2020` · **Epoch**: `2008-2021` · **Era**: `spanning` · **Category**: `local_first_knowledge_base`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `freemium_or_open_core` → `freemium_or_open_core` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `6` yr (analysis `6` yr) · **Pricing Shift**: `2025` — Eliminated the USD 50/year commercial license requirement in February 2025, making core local-first Markdown vaults free for work. · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`4`)**: [`p1005-obsidian-free-for-work.md`](../sources/digests/p1005-obsidian-free-for-work.md) (`src-p1005-obsidian-free-for-work`), [`p1005-obsidian-about.md`](../sources/digests/p1005-obsidian-about.md) (`src-p1005-obsidian-about`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-kleppmann-2019-local-first.md`](../sources/digests/p1005-oa-kleppmann-2019-local-first.md) (`src-p1005-oa-kleppmann-2019-local-first`)

#### 37. llama.cpp {#llama-cpp-runtime}

- **ID**: `llama-cpp-runtime` · **Vendor**: `ggml-ai` (ggml.ai (llama.cpp Contributors), `BG`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `local_ai_inference_engine`
- **Distribution**: `open_source_package` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-llamacpp-github.md`](../sources/open-cards/p1005-llamacpp-github.md) (`src-p1005-llamacpp-github`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`)

#### 38. Ollama {#ollama-local-llm}

- **ID**: `ollama-local-llm` · **Vendor**: `ollama-inc` (Ollama Inc., `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `local_ai_runtime`
- **Distribution**: `local_first_sovereign` → `local_first_sovereign` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`2`)**: [`p1005-ollama-github.md`](../sources/open-cards/p1005-ollama-github.md) (`src-p1005-ollama-github`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`)

#### 39. OpenTofu {#opentofu-iac}

- **ID**: `opentofu-iac` · **Vendor**: `linux-foundation` (The Linux Foundation, `US`) · **Release**: `2023` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `infrastructure_as_code`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `3` yr (analysis `3` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-opentofu-faq.md`](../sources/digests/p1005-opentofu-faq.md) (`src-p1005-opentofu-faq`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-zhou-2020-hard-forks.md`](../sources/digests/p1005-oa-zhou-2020-hard-forks.md) (`src-p1005-oa-zhou-2020-hard-forks`)

#### 40. Valkey {#valkey-db}

- **ID**: `valkey-db` · **Vendor**: `linux-foundation` (The Linux Foundation, `US`) · **Release**: `2024` · **Epoch**: `2022-2026` · **Era**: `ai_era` · **Category**: `in_memory_database`
- **Distribution**: `open_source_package` → `open_source_package` · **Monetization**: `free_oss_commons` → `free_oss_commons` · **Ownership Ratchet**: `init_offline_or_oss_perpetual` → `offline_perpetual` (`stable`)
- **Lifecycle**: `active` · **Observed Lifespan**: `2` yr (analysis `2` yr) · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Sources (`3`)**: [`p1005-valkey-lf-press.md`](../sources/digests/p1005-valkey-lf-press.md) (`src-p1005-valkey-lf-press`), [`p1005-wp-batch3-oss-sovereign.md`](../sources/digests/p1005-wp-batch3-oss-sovereign.md) (`src-p1005-wp-batch3-oss-sovereign`), [`p1005-oa-nyman-lindman-2013-forking.md`](../sources/digests/p1005-oa-nyman-lindman-2013-forking.md) (`src-p1005-oa-nyman-lindman-2013-forking`)

---

## 3. Complete 1:1 Anchored Profiles — `31 / 31` `v_digital_ownership_revocation_events` (`1993–2026`, `0/31` `other-*`)

### 1. Directive-93-13-EEC — 1993-04-05 (European Union) {#pse-p1007-eu-uctd-1993}

- **Event ID**: `pse-p1007-eu-uctd-1993` · **Date**: `1993-04-05` · **Country / Jurisdiction**: `EU` / European Union · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `Directive-93-13-EEC` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `european-commission` (European Commission)
- **Summary**: Council Directive 93/13/EEC on Unfair Terms in Consumer Contracts bars non-negotiated standard-form clauses creating significant imbalances to consumers detriment — the foundational EU doctrine invoked against unilateral digital revocation clauses.
- **Primary Source**: [`p1007-eu-uctd-1993-13-cellar.md`](../sources/digests/p1007-eu-uctd-1993-13-cellar.md) (`src-p1007-eu-uctd-1993-13-cellar`) · **License**: `CC-BY-4.0` · **SHA-12**: `f66d765e1e46`

### 2. Directive-2009-24-EC — 2009-04-23 (European Union) {#pse-p1007-eu-software-dir-2009}

- **Event ID**: `pse-p1007-eu-software-dir-2009` · **Date**: `2009-04-23` · **Country / Jurisdiction**: `EU` / European Union · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `Directive-2009-24-EC` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `european-commission` (European Commission)
- **Summary**: Directive 2009/24/EC (Software Directive, lex specialis) codified EU distribution-right exhaustion upon first sale of a copy of a computer program in Article 4(2), later interpreted by the CJEU in UsedSoft to encompass perpetual downloads.
- **Primary Source**: [`p1007-eu-software-2009-24-cellar.md`](../sources/digests/p1007-eu-software-2009-24-cellar.md) (`src-p1007-eu-software-2009-24-cellar`) · **License**: `CC-BY-4.0` · **SHA-12**: `38f407097080`

### 3. Amazon-Kindle-1984-Remote-Deletion-2009 — 2009-07-17 (United States (Amazon Kindle Store)) {#pse-p1007-amazon-kindle-1984-2009}

- **Event ID**: `pse-p1007-amazon-kindle-1984-2009` · **Date**: `2009-07-17` · **Country / Jurisdiction**: `US` / United States (Amazon Kindle Store) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E4_EMPIRICAL_FORENSIC`
- **Docket / Statute**: `Amazon-Kindle-1984-Remote-Deletion-2009` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `amazon` (Amazon.com, Inc. (AWS))
- **Summary**: Amazon remotely deleted purchased Kindle copies of George Orwell's 1984 and Animal Farm from user devices with automatic refunds after a third-party rights-clearance dispute, demonstrating live remote revocation capability.
- **Primary Source**: [`p1007-kindle-1984-nyt-2009-wb.md`](../sources/digests/p1007-kindle-1984-nyt-2009-wb.md) (`src-p1007-kindle-1984-nyt-2009-wb`) · **License**: `LicenseRef-NYT-Archive` · **SHA-12**: `62aa5c428981`

### 4. 621-F3d-1102-Vernor-v-Autodesk — 2010-09-10 (United States (9th Circuit)) {#pse-p1007-us-vernor-v-autodesk-2010}

- **Event ID**: `pse-p1007-us-vernor-v-autodesk-2010` · **Date**: `2010-09-10` · **Country / Jurisdiction**: `US` / United States (9th Circuit) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `constraining` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `621-F3d-1102-Vernor-v-Autodesk` · **Legal Posture**: `appellate_ruling` · **Post-W1 Linked Orgs (`2`)**: `autodesk` (Autodesk, Inc.), `us-courts-ca9` (U.S. Court of Appeals for the Ninth Circuit)
- **Summary**: In Vernor v. Autodesk (621 F.3d 1102), the Ninth Circuit held software users are licensees rather than owners under 17 U.S.C. §109 whenever the vendor specifies a license, restricts transfer, and imposes notable use restrictions, blocking resale.
- **Primary Source**: [`p1007-ca9-vernor-autodesk-2010.md`](../sources/digests/p1007-ca9-vernor-autodesk-2010.md) (`src-p1007-ca9-vernor-autodesk-2010`) · **License**: `Public-Domain` · **SHA-12**: `d0b0bf44c42b`

### 5. CJEU-C-128-11-UsedSoft — 2012-07-03 (European Union (CJEU)) {#pse-p1007-eu-cjeu-usedsoft-2012}

- **Event ID**: `pse-p1007-eu-cjeu-usedsoft-2012` · **Date**: `2012-07-03` · **Country / Jurisdiction**: `EU` / European Union (CJEU) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `CJEU-C-128-11-UsedSoft` · **Legal Posture**: `appellate_ruling` · **Post-W1 Linked Orgs (`2`)**: `oracle` (Oracle Corporation), `cjeu` (Court of Justice of the European Union (CJEU))
- **Summary**: The CJEU Grand Chamber ruled in UsedSoft v. Oracle (C-128/11) that a perpetual downloaded software license sold for a one-time fee equivalent to economic value triggers Article 4(2) exhaustion under Directive 2009/24/EC, permitting resale if deactivated.
- **Primary Source**: [`p1007-cjeu-usedsoft-c128-11.md`](../sources/digests/p1007-cjeu-usedsoft-c128-11.md) (`src-p1007-cjeu-usedsoft-c128-11`) · **License**: `CC-BY-4.0` · **SHA-12**: `df7eddd8f0d3`

### 6. UK-Consumer-Rights-Act-2015 — 2015-03-26 (United Kingdom) {#pse-p1007-uk-cra-2015}

- **Event ID**: `pse-p1007-uk-cra-2015` · **Date**: `2015-03-26` · **Country / Jurisdiction**: `GB` / United Kingdom · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `UK-Consumer-Rights-Act-2015` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `uk-parliament` (Parliament of the United Kingdom)
- **Summary**: Part 1 Chapter 3 of the UK Consumer Rights Act 2015 created statutory satisfactory-quality, fitness-for-purpose, and as-described rights specifically for paid digital content, plus remedies when defective digital content is withdrawn.
- **Primary Source**: [`p1007-uk-cra-2015.md`](../sources/digests/p1007-uk-cra-2015.md) (`src-p1007-uk-cra-2015`) · **License**: `OGL-UK-3.0` · **SHA-12**: `4a4e9a676c39`

### 7. 80-FR-65944-DMCA-1201-2015 — 2015-10-28 (United States (Copyright Office)) {#pse-p1007-us-dmca-1201-2015}

- **Event ID**: `pse-p1007-us-dmca-1201-2015` · **Date**: `2015-10-28` · **Country / Jurisdiction**: `US` / United States (Copyright Office) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `mixed` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `80-FR-65944-DMCA-1201-2015` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`2`)**: `us-congress` (United States Congress), `us-copyright-office` (United States Copyright Office)
- **Summary**: The Sixth Triennial DMCA §1201 Rulemaking (80 FR 65944) granted narrow anti-circumvention exemptions enabling museums, libraries, and archives to restore abandoned video games requiring defunct authentication servers for on-premises preservation.
- **Primary Source**: [`p1007-fr-dmca1201-2015.md`](../sources/digests/p1007-fr-dmca1201-2015.md) (`src-p1007-fr-dmca1201-2015`) · **License**: `Public-Domain` · **SHA-12**: `e3c925c869f5`

### 8. 2016-FCA-196-ACCC-v-Valve — 2016-03-29 (Australia (Federal Court)) {#pse-p1007-au-accc-v-valve-2016}

- **Event ID**: `pse-p1007-au-accc-v-valve-2016` · **Date**: `2016-03-29` · **Country / Jurisdiction**: `AU` / Australia (Federal Court) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `2016-FCA-196-ACCC-v-Valve` · **Legal Posture**: `trial_verdict` · **Post-W1 Linked Orgs (`2`)**: `valve` (Valve Corporation), `accc` (Australian Competition and Consumer Commission (ACCC))
- **Summary**: In ACCC v. Valve ([2016] FCA 196), the Federal Court of Australia ruled Valve made misleading representations by claiming no refunds under Steam terms despite statutory Australian Consumer Law guarantees applying to digital games supplied in Australia.
- **Primary Source**: [`p1007-accc-valve-2016-wb.md`](../sources/digests/p1007-accc-valve-2016-wb.md) (`src-p1007-accc-valve-2016-wb`) · **License**: `CC-BY-4.0` · **SHA-12**: `76db2f72695f`

### 9. 910-F3d-649-Capitol-v-ReDigi — 2018-12-12 (United States (2nd Circuit)) {#pse-p1007-us-capitol-v-redigi-2018}

- **Event ID**: `pse-p1007-us-capitol-v-redigi-2018` · **Date**: `2018-12-12` · **Country / Jurisdiction**: `US` / United States (2nd Circuit) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `constraining` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `910-F3d-649-Capitol-v-ReDigi` · **Legal Posture**: `appellate_ruling` · **Post-W1 Linked Orgs (`1`)**: `us-courts-ca2` (U.S. Court of Appeals for the Second Circuit)
- **Summary**: In Capitol Records v. ReDigi (910 F.3d 649), the Second Circuit held that digital file transfers create a new fixation/reproduction outside the 17 U.S.C. §109 first-sale defense, foreclosing US secondary digital goods marketplaces without statutory reform.
- **Primary Source**: [`p1007-ca2-redigi-2018-wb.md`](../sources/digests/p1007-ca2-redigi-2018-wb.md) (`src-p1007-ca2-redigi-2018-wb`) · **License**: `Public-Domain` · **SHA-12**: `2f0a4a60e546`

### 10. Adobe-CC-Legacy-Versions-EOL-2019 — 2019-05-15 (Global (Adobe Creative Cloud)) {#pse-p1007-adobe-legacy-eol-2019}

- **Event ID**: `pse-p1007-adobe-legacy-eol-2019` · **Date**: `2019-05-15` · **Country / Jurisdiction**: `US` / Global (Adobe Creative Cloud) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Adobe-CC-Legacy-Versions-EOL-2019` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `adobe` (Adobe Inc.)
- **Summary**: Adobe removed installer access to older Creative Cloud versions and notified users that unauthorized continued use of superseded releases could risk third-party infringement claims amid ongoing Dolby licensing litigation.
- **Primary Source**: [`p1007-adobe-legacy-eol-2019-wb.md`](../sources/digests/p1007-adobe-legacy-eol-2019-wb.md) (`src-p1007-adobe-legacy-eol-2019-wb`) · **License**: `LicenseRef-Adobe-Blog` · **SHA-12**: `067fc8d2e57d`

### 11. Directive-EU-2019-770 — 2019-05-20 (European Union) {#pse-p1007-eu-dcd-2019-770}

- **Event ID**: `pse-p1007-eu-dcd-2019-770` · **Date**: `2019-05-20` · **Country / Jurisdiction**: `EU` / European Union · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `Directive-EU-2019-770` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `european-commission` (European Commission)
- **Summary**: Directive (EU) 2019/770 (Digital Content Directive) mandates objective conformity, security updates for a reasonable expected period, and modification safeguards (Art. 19) for digital content/services, while leaving indefinite post-EOL server playability unresolved.
- **Primary Source**: [`p1007-eu-dcd-2019-770-cellar.md`](../sources/digests/p1007-eu-dcd-2019-770-cellar.md) (`src-p1007-eu-dcd-2019-770-cellar`) · **License**: `CC-BY-4.0` · **SHA-12**: `f7f39a97410d`

### 12. Microsoft-Store-eBooks-DRM-Shutdown-2019 — 2019-07-01 (Global (Microsoft Store)) {#pse-p1007-msft-ebooks-shutdown-2019}

- **Event ID**: `pse-p1007-msft-ebooks-shutdown-2019` · **Date**: `2019-07-01` · **Country / Jurisdiction**: `US` / Global (Microsoft Store) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Microsoft-Store-eBooks-DRM-Shutdown-2019` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `microsoft` (Microsoft Corporation)
- **Summary**: Microsoft shut down its Microsoft Store eBooks storefront and decommissioned DRM license servers, rendering purchased ebooks unreadable despite issuing full customer refunds.
- **Primary Source**: [`p1007-msft-ebooks-eol-2019-wb.md`](../sources/digests/p1007-msft-ebooks-eol-2019-wb.md) (`src-p1007-msft-ebooks-eol-2019-wb`) · **License**: `LicenseRef-Microsoft-Docs` · **SHA-12**: `8ce3c3938426`

### 13. CJEU-C-263-18-Tom-Kabinet — 2019-12-19 (European Union (CJEU)) {#pse-p1007-eu-cjeu-tomkabinet-2019}

- **Event ID**: `pse-p1007-eu-cjeu-tomkabinet-2019` · **Date**: `2019-12-19` · **Country / Jurisdiction**: `EU` / European Union (CJEU) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `constraining` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `CJEU-C-263-18-Tom-Kabinet` · **Legal Posture**: `appellate_ruling` · **Post-W1 Linked Orgs (`2`)**: `european-commission` (European Commission), `cjeu` (Court of Justice of the European Union (CJEU))
- **Summary**: The CJEU Grand Chamber in Tom Kabinet (C-263/18) walled off UsedSoft from general digital media: supplying e-books for permanent use is a communication to the public under InfoSoc 2001/29/EC, not distribution subject to exhaustion.
- **Primary Source**: [`p1007-cjeu-tomkabinet-c263-18.md`](../sources/digests/p1007-cjeu-tomkabinet-c263-18.md) (`src-p1007-cjeu-tomkabinet-c263-18`) · **License**: `CC-BY-4.0` · **SHA-12**: `3cbe03b7cb71`

### 14. SIE-PS3-PSVita-Store-Closure-Reversal-2021 — 2021-04-19 (Global (Sony PlayStation Store)) {#pse-p1007-sony-ps3-vita-reversal-2021}

- **Event ID**: `pse-p1007-sony-ps3-vita-reversal-2021` · **Date**: `2021-04-19` · **Country / Jurisdiction**: `JP` / Global (Sony PlayStation Store) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `accelerating` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `SIE-PS3-PSVita-Store-Closure-Reversal-2021` · **Legal Posture**: `commercial_agreement_or_mou` · **Post-W1 Linked Orgs (`1`)**: `sony-interactive` (Sony Interactive Entertainment LLC)
- **Summary**: Sony Interactive Entertainment reversed its announced closure of the PS3 and PS Vita PlayStation Stores following customer backlash, keeping legacy digital purchases active while still proceeding with PSP store purchase retirement.
- **Primary Source**: [`p1007-ps3-vita-reversal-2021.md`](../sources/digests/p1007-ps3-vita-reversal-2021.md) (`src-p1007-ps3-vita-reversal-2021`) · **License**: `LicenseRef-Sony-Blog` · **SHA-12**: `f0f86f30b06a`

### 15. Regulation-EU-2022-2065-Arts-17-21 — 2022-10-19 (European Union) {#pse-p1007-eu-dsa-2022-2065}

- **Event ID**: `pse-p1007-eu-dsa-2022-2065` · **Date**: `2022-10-19` · **Country / Jurisdiction**: `EU` / European Union · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `Regulation-EU-2022-2065-Arts-17-21` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `european-commission` (European Commission)
- **Summary**: EU Digital Services Act Arts. 17–21 require covered online platforms to supply statements of reasons, internal complaint-handling, and out-of-court dispute settlement for account suspensions/terminations — procedural redress without substantive ownership title.
- **Primary Source**: [`p1007-eu-dsa-2022-2065-cellar.md`](../sources/digests/p1007-eu-dsa-2022-2065-cellar.md) (`src-p1007-eu-dsa-2022-2065-cellar`) · **License**: `CC-BY-4.0` · **SHA-12**: `11b119a7d45f`

### 16. Google-Stadia-Shutdown-Full-Refunds-2023 — 2023-01-18 (Global (Google Stadia)) {#pse-p1007-google-stadia-refunds-2023}

- **Event ID**: `pse-p1007-google-stadia-refunds-2023` · **Date**: `2023-01-18` · **Country / Jurisdiction**: `US` / Global (Google Stadia) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `mixed` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Google-Stadia-Shutdown-Full-Refunds-2023` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `alphabet` (Alphabet Inc.)
- **Summary**: Google permanently terminated its Stadia cloud-gaming platform (all cloud-tethered game entitlements ceased functioning), while setting a voluntary industry mitigation benchmark by refunding all Stadia hardware and store software purchases.
- **Primary Source**: [`p1007-google-stadia-faq-wb.md`](../sources/digests/p1007-google-stadia-faq-wb.md) (`src-p1007-google-stadia-faq-wb`) · **License**: `LicenseRef-Google-Docs` · **SHA-12**: `fbb0eb765b48`

### 17. Adobe-PostScript-Type1-EOL-2023 — 2023-01-31 (Global (Adobe Creative Cloud)) {#pse-p1007-adobe-type1-fonts-eol-2023}

- **Event ID**: `pse-p1007-adobe-type1-fonts-eol-2023` · **Date**: `2023-01-31` · **Country / Jurisdiction**: `US` / Global (Adobe Creative Cloud) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Adobe-PostScript-Type1-EOL-2023` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `adobe` (Adobe Inc.)
- **Summary**: Adobe ended support for legacy PostScript Type 1 fonts inside Creative Cloud applications, creating backward-compatibility and archive-reproducibility breaks for historical design files.
- **Primary Source**: [`p1007-adobe-type1-eol-2023.md`](../sources/digests/p1007-adobe-type1-eol-2023.md) (`src-p1007-adobe-type1-eol-2023`) · **License**: `LicenseRef-Adobe-Docs` · **SHA-12**: `e06d8eb179a6`

### 18. Microsoft-Xbox-8-Strike-Enforcement-2023 — 2023-08-15 (Global (Microsoft Xbox)) {#pse-p1007-xbox-enforcement-strikes-2023}

- **Event ID**: `pse-p1007-xbox-enforcement-strikes-2023` · **Date**: `2023-08-15` · **Country / Jurisdiction**: `US` / Global (Microsoft Xbox) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `mixed` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Microsoft-Xbox-8-Strike-Enforcement-2023` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `microsoft` (Microsoft Corporation)
- **Summary**: Microsoft introduced an 8-strike Xbox enforcement system improving transparency over account suspensions (6-month rolling strikes), while reserving severe permanent-ban authority under the Microsoft Services Agreement that can lock out digital libraries.
- **Primary Source**: [`p1007-xbox-strike-system-2023.md`](../sources/digests/p1007-xbox-strike-system-2023.md) (`src-p1007-xbox-strike-system-2023`) · **License**: `LicenseRef-Microsoft-News` · **SHA-12**: `78911a8e87ed`

### 19. SIE-PSN-Discovery-Removal-Notice-2023 — 2023-12-01 (Global (Sony PlayStation Store)) {#pse-p1007-sony-psn-discovery-2023}

- **Event ID**: `pse-p1007-sony-psn-discovery-2023` · **Date**: `2023-12-01` · **Country / Jurisdiction**: `JP` / Global (Sony PlayStation Store) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `mixed` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `SIE-PSN-Discovery-Removal-Notice-2023` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`2`)**: `sony-interactive` (Sony Interactive Entertainment LLC), `warner-bros-games` (Warner Bros. Games (Warner Bros. Discovery, Inc.))
- **Summary**: Sony posted a PlayStation Store legal notice that purchased Discovery video content would be removed on December 31, 2023 due to licensing expiry, highlighting third-party license fragility before a last-minute renewal extended access for at least 30 months.
- **Primary Source**: [`p1007-ps-video-discovery-2023-wb.md`](../sources/digests/p1007-ps-video-discovery-2023-wb.md) (`src-p1007-ps-video-discovery-2023-wb`) · **License**: `LicenseRef-Sony-Legal` · **SHA-12**: `bda1ded84b71`

### 20. Nintendo-3DS-WiiU-Online-Shutdown-2024 — 2024-04-08 (Global (Nintendo 3DS & Wii U)) {#pse-p1007-nintendo-3ds-wiiu-online-2024}

- **Event ID**: `pse-p1007-nintendo-3ds-wiiu-online-2024` · **Date**: `2024-04-08` · **Country / Jurisdiction**: `JP` / Global (Nintendo 3DS & Wii U) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Nintendo-3DS-WiiU-Online-Shutdown-2024` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `nintendo` (Nintendo Co., Ltd.)
- **Summary**: Nintendo discontinued online play and network features for Nintendo 3DS and Wii U software while keeping redownloads of previously purchased software and updates operational for the foreseeable future.
- **Primary Source**: [`p1007-nintendo-3ds-wiiu-online.md`](../sources/digests/p1007-nintendo-3ds-wiiu-online.md) (`src-p1007-nintendo-3ds-wiiu-online`) · **License**: `LicenseRef-Nintendo-Docs` · **SHA-12**: `9797db0bfbd4`

### 21. Ubisoft-TOU-The-Crew-License-Revocation-2024 — 2024-04-12 (Global (Ubisoft Connect / The Crew)) {#pse-p1007-ubisoft-tou-revocation-2024}

- **Event ID**: `pse-p1007-ubisoft-tou-revocation-2024` · **Date**: `2024-04-12` · **Country / Jurisdiction**: `FR` / Global (Ubisoft Connect / The Crew) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Ubisoft-TOU-The-Crew-License-Revocation-2024` · **Legal Posture**: `enforcement_or_moratorium` · **Post-W1 Linked Orgs (`1`)**: `ubisoft` (Ubisoft Entertainment SA)
- **Summary**: Ubisoft's Terms of Use reserve unilateral rights to modify, discontinue, or terminate revocable game licenses upon notice; operationalized when The Crew servers shut down and user licenses were deactivated, catalyzing Stop Killing Games.
- **Primary Source**: [`p1007-ubisoft-terms-of-use.md`](../sources/digests/p1007-ubisoft-terms-of-use.md) (`src-p1007-ubisoft-terms-of-use`) · **License**: `LicenseRef-Ubisoft-Legal` · **SHA-12**: `dcea9b5ecc64`

### 22. UK-DMCC-Act-2024-c13 — 2024-05-24 (United Kingdom) {#pse-p1007-uk-dmcc-act-2024}

- **Event ID**: `pse-p1007-uk-dmcc-act-2024` · **Date**: `2024-05-24` · **Country / Jurisdiction**: `GB` / United Kingdom · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `UK-DMCC-Act-2024-c13` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `uk-parliament` (Parliament of the United Kingdom)
- **Summary**: The UK Digital Markets, Competition and Consumers Act 2024 (c. 13) enacted direct CMA turnover-based fining powers for consumer-law breaches alongside subscription-contract cooling-off, renewal reminder, and frictionless-exit duties.
- **Primary Source**: [`p1007-uk-dmcc-act-2024.md`](../sources/digests/p1007-uk-dmcc-act-2024.md) (`src-p1007-uk-dmcc-act-2024`) · **License**: `OGL-UK-3.0` · **SHA-12**: `ae24dd829b7c`

### 23. Adobe-General-TOU-Update-2024-06 — 2024-06-10 (Global (Adobe Creative Cloud)) {#pse-p1007-adobe-tou-clarification-2024}

- **Event ID**: `pse-p1007-adobe-tou-clarification-2024` · **Date**: `2024-06-10` · **Country / Jurisdiction**: `US` / Global (Adobe Creative Cloud) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `mixed` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Adobe-General-TOU-Update-2024-06` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `adobe` (Adobe Inc.)
- **Summary**: Following widespread creator backlash over updated Terms of Use language regarding automated/manual access to user content, Adobe published a clarification stating it does not train generative AI on local or cloud customer content.
- **Primary Source**: [`p1007-adobe-tou-blog-2024.md`](../sources/digests/p1007-adobe-tou-blog-2024.md) (`src-p1007-adobe-tou-blog-2024`) · **License**: `LicenseRef-Adobe-Blog` · **SHA-12**: `2e7bb9286c2a`

### 24. Decision-EU-2024-1824-ECI-2024-000007 — 2024-06-19 (European Union) {#pse-p1007-eu-skg-eci-registered-2024}

- **Event ID**: `pse-p1007-eu-skg-eci-registered-2024` · **Date**: `2024-06-19` · **Country / Jurisdiction**: `EU` / European Union · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `accelerating` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `Decision-EU-2024-1824-ECI-2024-000007` · **Legal Posture**: `agency_inquiry_or_clearance` · **Post-W1 Linked Orgs (`1`)**: `european-commission` (European Commission)
- **Summary**: Commission Implementing Decision (EU) 2024/1824 formally registered European Citizens Initiative ECI(2024)000007 ("Stop Destroying Videogames"), opening the 1-year signature window to require publishers to leave games in a functional state post-support.
- **Primary Source**: [`p1007-eu-skg-decision-2024-1824.md`](../sources/digests/p1007-eu-skg-decision-2024-1824.md) (`src-p1007-eu-skg-decision-2024-1824`) · **License**: `CC-BY-4.0` · **SHA-12**: `1e8fde6bb7fb`

### 25. Apple-Media-Services-TOS-Revocability-2024 — 2024-09-16 (United States (Apple Media Services & EA)) {#pse-p1007-apple-ea-revocable-terms-2024}

- **Event ID**: `pse-p1007-apple-ea-revocable-terms-2024` · **Date**: `2024-09-16` · **Country / Jurisdiction**: `US` / United States (Apple Media Services & EA) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `constraining` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Apple-Media-Services-TOS-Revocability-2024` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`2`)**: `apple` (Apple Inc.), `electronic-arts` (Electronic Arts Inc.)
- **Summary**: Representative storefront and publisher terms (Apple Media Services US terms and Electronic Arts User Agreement) condition ongoing digital-media access on active accounts, regional availability, and non-revoked third-party content licenses.
- **Primary Source**: [`p1007-apple-media-terms.md`](../sources/digests/p1007-apple-media-terms.md) (`src-p1007-apple-media-terms`) · **License**: `LicenseRef-Apple-Legal` · **SHA-12**: `42a4c9682112`

### 26. CA-AB-2426-Bus-Prof-17500-6 — 2024-09-24 (California, United States) {#pse-p1007-ca-ab2426-enacted-2024}

- **Event ID**: `pse-p1007-ca-ab2426-enacted-2024` · **Date**: `2024-09-24` · **Country / Jurisdiction**: `US` / California, United States · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `mixed` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `CA-AB-2426-Bus-Prof-17500-6` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `california-legislature` (California State Legislature & Office of the Governor)
- **Summary**: California enacted AB 2426 (effective Jan 1, 2025), prohibiting misleading "buy"/"purchase" labels for revocable digital goods unless storefronts clearly disclose license limitations — exemplar of the disclosure-without-ownership statutory ceiling.
- **Primary Source**: [`p1007-ca-ab2426-statute.md`](../sources/digests/p1007-ca-ab2426-statute.md) (`src-p1007-ca-ab2426-statute`) · **License**: `Public-Domain` · **SHA-12**: `88cb37796996`

### 27. Valve-Steam-SSA-License-Disclosure-2024 — 2024-10-15 (Global / United States (Valve Steam)) {#pse-p1007-steam-ssa-license-notice-2024}

- **Event ID**: `pse-p1007-steam-ssa-license-notice-2024` · **Date**: `2024-10-15` · **Country / Jurisdiction**: `US` / Global / United States (Valve Steam) · **Regime**: `eula_lockout_or_shutdown` · **Impact**: `mixed` · **Tier**: `E1_DISCLOSED_EXACT`
- **Docket / Statute**: `Valve-Steam-SSA-License-Disclosure-2024` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `valve` (Valve Corporation)
- **Summary**: Ahead of California AB 2426 taking effect in January 2025, Valve updated Steam checkout disclosures and maintained the Steam Subscriber Agreement granting non-transferable, revocable subscription licenses rather than title ownership.
- **Primary Source**: [`p1007-steam-ssa-oct2024-wb.md`](../sources/digests/p1007-steam-ssa-oct2024-wb.md) (`src-p1007-steam-ssa-oct2024-wb`) · **License**: `LicenseRef-Valve-Docs` · **SHA-12**: `15bd9d928d89`

### 28. Cass-Civ1-23-13738-UFC-v-Valve — 2024-10-23 (France (Cour de cassation)) {#pse-p1007-fr-cass-valve-2024}

- **Event ID**: `pse-p1007-fr-cass-valve-2024` · **Date**: `2024-10-23` · **Country / Jurisdiction**: `FR` / France (Cour de cassation) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `constraining` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `Cass-Civ1-23-13738-UFC-v-Valve` · **Legal Posture**: `appellate_ruling` · **Post-W1 Linked Orgs (`2`)**: `valve` (Valve Corporation), `french-cour-de-cassation` (Cour de cassation (France))
- **Summary**: France Cour de cassation (1st Civil Chamber, No. 23-13.738) held that video games constitute complex works governed by InfoSoc Directive 2001/29/EC rather than pure software under 2009/24/EC, declining UsedSoft resale exhaustion for Steam game libraries.
- **Primary Source**: [`p1007-wp-fr-valve-cass-2024.md`](../sources/digests/p1007-wp-fr-valve-cass-2024.md) (`src-p1007-wp-fr-valve-cass-2024`) · **License**: `CC-BY-SA-4.0` · **SHA-12**: `7ed60d28b73c`

### 29. 89-FR-85437-DMCA-1201-2024 — 2024-10-28 (United States (Copyright Office)) {#pse-p1007-us-dmca-1201-2024}

- **Event ID**: `pse-p1007-us-dmca-1201-2024` · **Date**: `2024-10-28` · **Country / Jurisdiction**: `US` / United States (Copyright Office) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `constraining` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `89-FR-85437-DMCA-1201-2024` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`2`)**: `us-congress` (United States Congress), `us-copyright-office` (United States Copyright Office)
- **Summary**: In the Ninth Triennial DMCA §1201 Rulemaking (89 FR 85437), the U.S. Copyright Office rejected remote preservation-library lending access to out-of-print video games despite VGHF evidence that 87% of classic pre-2010 US titles remain unavailable.
- **Primary Source**: [`p1007-fr-dmca1201-2024.md`](../sources/digests/p1007-fr-dmca1201-2024.md) (`src-p1007-fr-dmca1201-2024`) · **License**: `Public-Domain` · **SHA-12**: `78f29bf438ba`

### 30. UK-Parliament-Petition-702074 — 2025-11-04 (United Kingdom (Parliament)) {#pse-p1007-uk-petition-702074-debate-2025}

- **Event ID**: `pse-p1007-uk-petition-702074-debate-2025` · **Date**: `2025-11-04` · **Country / Jurisdiction**: `GB` / United Kingdom (Parliament) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `mixed` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `UK-Parliament-Petition-702074` · **Legal Posture**: `agency_inquiry_or_clearance` · **Post-W1 Linked Orgs (`1`)**: `uk-parliament` (Parliament of the United Kingdom)
- **Summary**: UK Petition 702074 gathered 189,886 signatures demanding publishers not irrevocably disable sold games; following the Feb 3, 2025 DCMS written response citing CRA 2015, Commons held a Nov 4, 2025 debate without committing to new playability legislation.
- **Primary Source**: [`p1007-uk-petition-702074-json.md`](../sources/digests/p1007-uk-petition-702074-json.md) (`src-p1007-uk-petition-702074-json`) · **License**: `OGL-UK-3.0` · **SHA-12**: `147a8d419738`

### 31. C-2026-4110-IP-26-1369 — 2026-06-16 (European Union (European Commission)) {#pse-p1007-ec-skg-answer-ip26-1369}

- **Event ID**: `pse-p1007-ec-skg-answer-ip26-1369` · **Date**: `2026-06-16` · **Country / Jurisdiction**: `EU` / European Union (European Commission) · **Regime**: `statutory_or_judicial_countermovement` · **Impact**: `mixed` · **Tier**: `E3_LEGAL_REGULATORY_RECORD`
- **Docket / Statute**: `C-2026-4110-IP-26-1369` · **Legal Posture**: `statutory_rule_or_guidance` · **Post-W1 Linked Orgs (`1`)**: `european-commission` (European Commission)
- **Summary**: Answering ECI(2024)000007 (1,294,188 verified signatures across 27 Member States, submitted 2026-01-26), the European Commission issued Communication C(2026) 4110 / IP/26/1369 declining a binding perpetual-playability mandate in favor of a voluntary industry code of conduct and EU DCD 2019/770 review.
- **Primary Source**: [`p1007-ec-skg-ip-26-1369-api.md`](../sources/digests/p1007-ec-skg-ip-26-1369-api.md) (`src-p1007-ec-skg-ip-26-1369-api`) · **License**: `CC-BY-4.0` · **SHA-12**: `8e189f981a9b`

---

## 4. Navigation

- [Ring 2C Master Index](./README.md) · [P10.01 Pre-Web/Games Census](./preweb-desktop-and-games-supply-census.md) · [P10.02 OSS/App Stores Census](./oss-packages-and-app-stores-supply-census.md) · [P10.03 Desktop Cohort](./preweb-desktop-software-cohort.md) · [P10.04 Web/SaaS/AI Cohort](./web-saas-mobile-ai-cohort.md) · [P10.05 Games/DRM/OSS Cohort](./games-drm-and-local-first-cohort.md) · [P10.06 Monetization Forensics](./monetization-and-subscription-transitions.md) · [P10.07 Ownership & Law](./digital-ownership-revocation-and-law.md) · [P10.08 Release Cycles](./release-cycle-compression-1969-2026.md) · [P10.09 Survival Modeling](./software-survival-and-ownership-regimes.md) · [P10.10 Longevity Laws Capstone](./historical-laws-of-software-longevity.md)
