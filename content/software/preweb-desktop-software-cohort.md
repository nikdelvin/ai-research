# Curated Longitudinal Software Cohort 1 — Mainframe, Desktop OS, Creative & DevTools (`1957–2025`)

> **Ring 2C — Paper X (`P10.03`) · Epistemic Status**: `E1`/`E4` Curated Longitudinal Product Panel · **Academic Economic Research Only** — zero binaries, installers, ROMs, license keys, or copyrighted software snapshots, and **never investment advice** (nor trading or financial guidance).

---

## 1. Scope, Segment Purity & Anti-Survivorship Design

`P10.03` populates Cohort 1 of `data/software/product-cohort.jsonl` (`0 → 96` rows) strictly inside `segment: 'desktop_creative_os_devtools'`, leaving B2B web SaaS (`b2b_web_saas`) for `P10.04` and games/storefronts/OSS commons (`games_drm_storefronts`, `oss_local_first`) for `P10.05`. Data ingestion executes deterministically through zero-auth Adapter `#73` (`software-cohort-desktop`), linked `100.0%` (`96/96`) to canonical vendor entities in `data/registries/orgs.yaml` (step-time `357 → 409`; **live post-Wave 1: `569` canonical orgs**, adding the additive `org_type: 'software_vendor'` enum across `52` new software publishers and reusing `11` existing product-vendor orgs, including `7` live-verified `10`-digit `sec_cik` identifiers).

Every product cites `>= 2` isolated, non-bare-root (`pathname !== '/'`), HTTP `200`, SHA-256-verified `src-p1003-*` sources (step-time `metadata_only` across `3,007 → 3,065`; **post-Wave 2 `phase10-cards.ts`: `1` verbatim `MIT` open-card [`p1003-adobe-brackets-eol.md`](../sources/open-cards/p1003-adobe-brackets-eol.md) + `57` `structured_digest_only` digests = `58/58` local `.md`**, within **`3,583/3,583 = 100.0%` global coverage**, `0` new URL collisions preserving `dup_urls = 4` exact): `12/12` DOI-locked OpenAlex `CC0-1.0` software-history and platform-economics papers (`14,802` cumulative citations), `13` sequentially fetched SEC EDGAR `submissions/CIK*.json` records, `27` official vendor/regulator/Wayback Machine primary notices (zero TLS/WAF bypasses), and `6` Wikimedia-UA-paced Wikipedia MediaWiki API `CC-BY-SA-4.0` verification batches confirming `91` unique non-disambiguation titles (`0` missing, `0` redirects).

### Live SQLite Cohort Summary (`v_software_product_cohort`, `n = 96`, `1957–2025`)

| Lifecycle Status | Count | Share | Observed Lifespan Median (`min–max`, `mean` yr) | Coding Rule Applied (Terminal State as of `2026-12-30`) |
| :--- | ---: | ---: | :---: | :--- |
| `active` | 42 | 43.8% | 35.0 (`1–62`, `32.2`) | Actively developed/shipped; `failure_or_exit_year = null` (right-censored at `2026`) |
| `sunset` | 26 | 27.1% | 13.5 (`1–30`, `14.6`) | Discontinued/EOL/archived without corporate bankruptcy (e.g., `Kite` `2022`, `Atom` `2022`, `InVision Studio` `2024`) |
| `zombie` | 11 | 11.5% | 39.0 (`9–69`, `39.1`) | Legacy maintenance / PE-harvest / negligible share (e.g., `WordPerfect`, `dBASE`, `QuarkXPress`, `Adobe XD`) |
| `failed_bankrupt` | 9 | 9.4% | 9.0 (`3–18`, `9.8`) | Strictly documented corporate insolvency, liquidation, or asset-sale dissolution (`Wang`, `Symbolics`, `SGI`, `Commodore`, `Atari`, `GO`, `General Magic`, `BeOS`, `VisiCorp`) |
| `acquired` | 8 | 8.3% | 13.5 (`1–47`, `17.9`) | Acquired; `2` pre-2023 absorbed/retired (`NeXTSTEP` `1997`, `CodeWarrior` `1999`) coded `pre_ai`; `6` still shipped coded `spanning`/`ai_era` |
| **Non-Active Total** | **54** | **56.3%** | — | `46` (`47.9%`) distressed/dead (`sunset + failed_bankrupt + zombie`); `35` (`36.5%`) strict terminal deaths (`sunset + failed_bankrupt`) |

*(Evidence-tier split: `51` `E1_DISCLOSED_EXACT` backed by SEC EDGAR or direct official vendor/regulator/Wayback EOL notices; `45` `E4_EMPIRICAL_FORENSIC` triangulated across Wikipedia and OpenAlex scholarly history.)*

### Stratified Composition by Sub-Domain, Release Decade & Era × Revocability

| Sub-Domain Batch | Products | Release Span | Key Landmarks Included |
| :--- | ---: | :---: | :--- |
| B1: Mainframe / Minicomputer / Enterprise | 15 | `1957–1992` | `IBM FORTRAN`, `OS/360 → z/OS`, `CICS`, `SAS`, `Oracle DB`, `SAP`, `Db2`, `NetWare`, `Wang VS`, `Symbolics Genera`, `SGI IRIX` |
| B2: Desktop / Workstation / Handheld OS | 15 | `1974–2002` | `CP/M`, `MS-DOS`, `Xerox Star`, `macOS`, `Windows`, `AmigaOS`, `Atari TOS`, `OS/2`, `NeXTSTEP`, `PenPoint`, `Magic Cap`, `BeOS`, `Palm OS`, `RHEL` |
| B3: Office / Productivity / DB / Browsers | 15 | `1978–1995` | `WordStar`, `VisiCalc`, `dBASE`, `WordPerfect`, `Lotus 1-2-3`, `Paradox`, `FileMaker`, `PowerPoint`, `Quattro Pro`, `Notes`, `MS Office/365`, `QuickBooks`, `Netscape`, `IE` |
| B4: Creative / DTP / Photo / UI Design | 15 | `1985–2018` | `PageMaker`, `Illustrator`, `QuarkXPress`, `FreeHand`, `CorelDRAW`, `Photoshop`, `Acrobat`, `Flash`, `InDesign`, `Aperture`, `Sketch`, `Affinity`, `Figma`, `Adobe XD`, `InVision` |
| B5: CAD / 3D / Audio / Video / EDA / Sci | 15 | `1977–2004` | `CATIA`, `AutoCAD`, `MATLAB`, `Softimage`, `Synopsys`, `Mathematica`, `Cadence`, `Pro Tools`, `Premiere Pro`, `After Effects`, `Logic Pro`, `SolidWorks`, `Maya`, `SketchUp`, `DaVinci Resolve` |
| B6: DevTools / IDEs / Infra / Engines / AI | 21 | `1983–2025` | `Turbo Pascal`, `CodeWarrior`, `Delphi`, `Visual Café`, `Visual Studio`, `JBuilder`, `VMware vSphere`, `IntelliJ IDEA`, `Unity`, `Sublime Text`, `PyCharm`, `Brackets`, `Atom`, `VS Code`, `VS for Mac`, `Kite`, `Cursor`, `Zed`, `Copilot Workspace`, `Windsurf`, `Claude Code` |

| Release Decade | Total | `active` | `acquired` | `zombie` | `sunset` | `failed_bankrupt` | `offline_perpetual` | `drm_tethered` | `cloud_revocable` |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `1950s` | 1 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 |
| `1960s` | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| `1970s` | 10 | 4 | 1 | 1 | 2 | 2 | 4 | 5 | 1 |
| `1980s` | 33 | 11 | 2 | 5 | 11 | 4 | 17 | 13 | 3 |
| `1990s` | 27 | 13 | 2 | 3 | 6 | 3 | 8 | 11 | 8 |
| `2000s` | 7 | 5 | 1 | 0 | 1 | 0 | 2 | 4 | 1 |
| `2010s` | 11 | 4 | 1 | 1 | 5 | 0 | 2 | 5 | 4 |
| `2020s` | 5 | 3 | 1 | 0 | 1 | 0 | 1 | 0 | 4 |

| `era_class` | `offline_perpetual` | `drm_tethered` | `cloud_revocable` | Total |
| :--- | ---: | ---: | ---: | ---: |
| `pre_ai` | 29 | 4 | 1 | **34** |
| `spanning` | 5 | 36 | 16 | **57** |
| `ai_era` | 1 | 0 | 4 | **5** |
| **All Cohort 1** | **35 (36.5%)** | **40 (41.7%)** | **21 (21.9%)** | **96** |

*Note on zero grand-mean pooling*: raw decade means above are unadjusted right-censored snapshots (a `2024` launch can only observe `0–2` years of mortality, whereas a `1980s` launch observes `37–46` years). Proper Kaplan-Meier hazard estimation across all `296` products is implemented in [`P10.09`](./software-survival-and-ownership-regimes.md) (`v_software_survival_panel`, View `#80`).

---

## 2. Six Platform-Shift Extinction & Consolidation Waves

1. **Minicomputer, Lisp Machine & Proprietary Workstation Collapse (`1988–2006`)**: `Wang VS OS` (`1992`), `Symbolics Genera` (`1993`), and `SGI IRIX` (`2006`) all ended in documented Chapter 11 restructurings, while `DEC Ultrix` (`1995`) was sunset and `DEC VMS/OpenVMS` and `Sun Solaris` decayed into maintenance zombies. Standardized x86/Linux hardware severed the bundled hardware-software margin rent that had sustained vertical systems (`Bresnahan & Greenstein 1999`).
2. **DOS-to-Windows Suite Bundling (`1984–2013`)**: Category pioneers dominated single-app DOS markets yet lost rapidly when platform switches coincided with suite bundling (`Liebowitz & Margolis 1994`; `Katz & Shapiro 1994`). `VisiCalc` (`1985` bankruptcy/asset sale amid the Software Arts copyright dispute), `WordStar` (`1999`), `Lotus 1-2-3` (`2013`), and `HyperCard` (`2004`) were sunset; `dBASE`, `WordPerfect`, `Paradox`, and `Quattro Pro` entered multi-decade zombie maintenance.
3. **First Browser War & OS Bundling (`1994–2022`)**: `Netscape Navigator` moved from commercial perpetual licensing to free open-source (`1998`) and EOL (`2008`) under zero-price Windows bundling (`Bresnahan & Yin 2006`); remarkably, the victor (`Internet Explorer`) was itself sunset in June `2022` once Chromium/Chrome won the cross-OS rendering standards race.
4. **Desktop-to-Browser Multiplayer Design Disruption (`2010–2024`)**: Cloud-native collaboration reversed incumbent creative lock-in in UI design even while Adobe retained Creative Cloud dominance in raster/vector/video. `Figma` (`2016`, remaining independent after the UK CMA inquiry and December `2023` termination of Adobe's USD 20B merger) pushed `InVision Studio` to a `2024` shutdown and relegated `Adobe XD` (`2017`) to maintenance-only zombie status.
5. **VS Code Extension-Ecosystem Consolidation (`2014–2024`)**: Free Electron/extensibility standardization compressed standalone paid and OSS code editors. Under shared post-2018 Microsoft ownership, `Atom` (`2014–2022`) was archived alongside `Adobe Brackets` (`2014–2021`) and `Visual Studio for Mac` (`2017–2024` alongside Xamarin EOL).
6. **Early AI-Era Coding-Tool Turbulence (`2019–2025`)**: Pre-LLM deep-learning autocomplete (`Kite`, `2019–2022`) voluntarily shut down before LLM inflection (coded `sunset`, not bankruptcy). Among `5` `ai_era` launches (`2023–2025`), `4/5` (`80.0%`) ship `cloud_revocable`: `GitHub Copilot Workspace` was sunset within `1` year (`2024–2025`), `Windsurf` (`2024–2025`) experienced a rapid ownership split into Cognition AI (`July 2025`), `Cursor` shifted to tiered usage-pool seats (`2025`), and `Claude Code` launched directly on `usage_or_credit_consumption` (`2025`), leaving `Zed` (`2024`, Rust open-source core) as the sole `offline_perpetual` AI-era entry.

---

## 3. The Perpetual-to-Subscription & Revocability Ratchet

Across the `96`-product panel, **`53` (`55.2%`) changed distribution model** and **`58` (`60.4%`) changed monetization model**, with `54` (`56.3%`) recording a dated `pricing_shift_year`. Most decisively, initial `perpetual_owned` collapsed from **`66/96` (`68.8%`)** at launch to **`28/96` (`29.2%`)** currently (`-39.6` pp), while `seat_subscription` expanded from **`1/96` (`1.0%`)** to **`28/96` (`29.2%`)** and `annual_license_key` expanded from **`6/96` (`6.3%`)** to **`14/96` (`14.6%`)**:

- **Direct `perpetual_owned → seat_subscription | annual_license_key` Pivots (`n = 23`, `24.0%` of cohort)**: Anchored historically by IBM's June `1969` software unbundling (`Grad 2002`; `Haigh 2002`) — `OS/360 → z/OS` — and accelerated sharply in `2011–2023` by `Office / Microsoft 365` (`2011`), `PowerPoint` (`2011`), `Adobe Photoshop / Illustrator / InDesign / Premiere Pro / After Effects` (`2013`), `FileMaker` (`2014`), `Acrobat` (`2015`), `Pro Tools` (`2015`), `IntelliJ IDEA` (`2015`), `AutoCAD` (`2016`), `Delphi` (`2016`), `Mathematica` (`2017`), `Micro Focus COBOL` (`2017`), `QuarkXPress` (`2018`), `CorelDRAW` (`2019`), `SketchUp` (`2020`), `Sketch` (`2021`), `QuickBooks Desktop` (`2021`), `Sublime Text` (`2021`), and `Unity Engine` (`2023`). An additional `9` `perpetual_plus_maintenance` lines (incl. `SAP RISE` `2021`, `Broadcom/VMware vSphere` `2023`, `SolidWorks` `2023`, `Autodesk Maya` `2016`, `CATIA` `2014`, `HCL Notes` `2019`) converted to subscriptions or term keys, while `8` `perpetual_owned` products moved toward `free_oss_commons` or `freemium_or_open_core`.
- **Ownership-Revocability Stratification Across Eras**: **`85.3%` (`29/34`) of `pre_ai` exited products were `offline_perpetual`**, vs. only **`8.8%` (`5/57`) of `spanning` survivors** (`63.2%` `drm_tethered`, `28.1%` `cloud_revocable`) and **`20.0%` (`1/5`) of `ai_era` DevTools** (`80.0%` `cloud_revocable`). Because software that survived past `2011` migrated onto online activation and cloud validation, surviving desktop/creative incumbents occupy a sharply higher revocability tier than historical boxed software.
- **Backlash Constraints & Counter-Models**: Unilateral rent extraction is not unconstrained. `JetBrains` (`Sep 2015`) added a **perpetual fallback license** granting permanent offline use of the paid version after 12 months of subscription; `Unity` (`Sep 12, 2024`) **fully canceled** its retroactive per-install Runtime Fee after developer revolt; `Avid Pro Tools` restored perpetual options in `2023` alongside subscriptions; `Sublime Text 4` (`2021`) pairs 3-year update keys with offline fallback; `Sketch` preserves a Mac-only perpetual tier; `Blackmagic DaVinci Resolve` (`2011`) offers a free tier plus one-time Studio purchase; and `Zed` (`2024`) open-sourced its core Rust editor.

---

## 4. Steelmanned Counter-Evidence & Measurement Caveats

1. **Landmark Selection & Notability Bias**: Curated historical cohorts over-sample famous successes and dramatic bankruptcies relative to thousands of unarchived regional vertical-market packages from the `1970s–1990s`. Survival shares here (`43.8%` active) are **not** population base rates of software startups; they exist specifically to preserve non-survivor variation and compare transitions inside comparable landmark tiers.
2. **Right-Censoring & Era-Age Confounding**: Comparing `2023–2025` `ai_era` launches (`0–3` observed years) directly to `1980s` cohorts (`37–46` observed years) mixes mortality hazard with exposure time. Notably, `2` of the `5` `ai_era` tools (`Copilot Workspace`, `Windsurf`) already exited or were acquired within `1` year, suggesting rapid early-era churn, yet `n = 5` is too small for inferential generalization before `P10.04` adds `~100–130` SaaS/mobile/AI apps.
3. **Genuine Consumer & Developer Benefits of Cloud/Subscription Models (`Choudhary 2007`; `Zhang & Seidmann 2009`)**: Empirical theory and industry practice do not support reducing subscription migration to pure rent extraction. Subscriptions genuinely fund continuous CVE security patching, cross-device/OS compatibility, cloud sync, multiplayer real-time collaboration (`Figma`), lower upfront CapEx (reducing USD `699–3,995` barriers to USD `10–60`/month), and — for `ai_era` coding agents — variable frontier-LLM inference compute whose marginal cost is strictly positive per session.
4. **Legal Coding Caution**: Coding `failed_bankrupt` strictly to corporate insolvencies/liquidations (`9`) avoids inflating bankruptcy rates with voluntary shutdowns (`Kite`) or profitable product consolidations (`FreeHand`, `Softimage`, `Atom`), while retaining active post-acquisition lines (`RHEL`, `HCL Notes`) under `acquired` + `spanning`.

---

## 5. Completed Ring 2C Links & Wave 3 Mechanism Status

- **Master Index & Entity Catalog**: [Ring 2C Master Index](./README.md) · [Product Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md)
- **`P10.04` (Complete)**: [web-saas-mobile-ai-cohort.md](./web-saas-mobile-ai-cohort.md) (`120` `b2b_web_saas` rows, zero overlap).
- **`P10.05` (Complete)**: [games-drm-and-local-first-cohort.md](./games-drm-and-local-first-cohort.md) (`40` `games_drm_storefronts` + `40` `oss_local_first` rows).
- **`P10.06` & `P10.07` (Complete)**: [monetization-and-subscription-transitions.md](./monetization-and-subscription-transitions.md) and [digital-ownership-revocation-and-law.md](./digital-ownership-revocation-and-law.md) (`31` events, `0/31` `other-*`).
- **`P10.09` & `P10.10` (Complete)**: [software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md) and [historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md).
- **Wave 3 Mechanism Status**: Both linked Paper XII mechanisms (`mech-digital-ownership-erosion-sovereign-software-backlash` and `mech-marginal-code-collapse-saas-oversupply-loop`) were promoted strictly to **`partially_observed`** in Phase 10 Convergence Wave 3 (`18` verified `src-p10*` IDs each), awaiting Phase 11 (`saas_market_panel` & `post_ai_archetypes`) before `empirically_observed`.

---

## 6. Key Primary Sources (`src-p1003-*`, Wave 2: `1` Open-Card + `57` Digests)

- **OpenAlex `CC0-1.0` History & Platform Economics (`12` works, `14,802` cites)**: `Bresnahan & Greenstein 1999` (`W2112390372`), `Grad 2002` (`W2168079837`), `Haigh 2002` (`W2152040673`), `Liebowitz & Margolis 1994` (`W2031698600`), `Gawer & Cusumano 2013` (`W1900470919`), `Evans, Hagiu & Schmalensee 2006` (`W4232853886`), `Rochet & Tirole 2006` (`W2129998937`), `Katz & Shapiro 1994` (`W2172169275`), `Bresnahan & Yin 2006` (`W1007572407`), `Zhang & Seidmann 2009` (`W2169798741`), `Choudhary 2007` (`W1975680228`), `Schilling 2002` (`W2027039996`).
- **SEC EDGAR `submissions/CIK*.json` (`13` issuers, `Public-Domain`)**: IBM, Microsoft, Apple, Oracle, Broadcom, Synopsys, Cadence, Adobe, Autodesk, Intuit, Unity, SAP, and Figma.
- **Official Vendor / Regulator / Wayback Notices (`27`) & Wikipedia MediaWiki API (`6` batches, `91` canonical titles, `CC-BY-SA-4.0`)**: full SHA-256 hashes and canonical URLs stored in `data/observations/sources.jsonl` (`src-p1003-*`).
