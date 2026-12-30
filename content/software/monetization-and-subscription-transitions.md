# Software Monetization & Perpetual-to-Subscription Switch Forensics (`1969–2026+`)

> **Ring 2C — Paper X (`P10.06`) · Epistemic Status**: `E4` Empirical Forensic Audit & Audited GAAP Fish-Curve Study · **Non-Investment-Advice Compliance Notice**: Strictly academic economic research — zero binaries, license keys, DRM-bypass artifacts, or copyrighted snapshots, and **never investment advice** (nor trading or financial guidance, stock picks, or price targets).

---

## 1. Executive Verdict & Non-Investment-Advice Compliance

Between IBM's June 1969 unbundling of mainframe software and the 2023–2026 enterprise bundling/runtime-fee shocks, commercial software monetization shifted repeatedly from durable **capital-asset ownership** toward **recurring, vendor-revocable access contracts**. Across Paper X's live 4-segment longitudinal cohort (`v_software_product_cohort`, `n = 296`), **`38` products transitioned from perpetual licensing (`perpetual_owned` or `perpetual_plus_maintenance`) into recurring or metered billing**, and **`36/38` (`94.7%`) now sit in non-sovereign `drm_tethered` (`21`) or `cloud_revocable` (`15`) enforcement tiers** — leaving only `2/38` (`5.3%`: `Sublime Text`, `Caldera OpenLinux`) `offline_perpetual`.

Yet audited `SEC EDGAR` `10-K`/`8-K` filings and peer-reviewed economics refuse any simplistic monopoly-extraction caricature. Three structural empirical regularities coexist:

1. **Multi-Year GAAP Fish Curves & High-Margin Steady States**: Hard perpetual-to-subscription cutoffs depressed GAAP revenue and operating income sharply for `2–3` years before compounding into high-margin recurring annuities (**Adobe** OpInc `-65.0%` FY12→FY14 before reaching `$23.769B` rev / `$8.706B` OpInc in FY25 with `96.4%` subscription share; **Autodesk** shifting from `+$120.7M` OpInc in FY15 to `-$499.6M` / `-$509.1M` GAAP operating losses in FY17–FY18 before reaching `$7.206B` rev / `$1.578B` GAAP OpInc in FY26).
2. **Revocability Ratchet vs. Reputational Backlash Boundary**: Post-acquisition repricing succeeds financially where switching costs are extreme and compliance lock-in is deep (**Broadcom/VMware** Infrastructure Software OpInc `+148%` YoY in FY24, `$5.639B → $13.977B`, and `$20.765B` in FY25), yet unilateral **retroactive metering** triggers rapid coordination backlash when competing engines exist (**Unity** Runtime Fee announced Sep 12, 2023 → CEO retirement `8-K` Oct 10, 2023 → `-17.1%` FY24 revenue drop `$2.187B → $1.813B` → full cancellation Sep 12, 2024).
3. **Genuine Welfare & Cost Counter-Mechanisms**: Continuous CVE security patching, lower upfront CapEx for young/SME firms, real-time OT/CRDT collaborative sync, Coase-conjecture quality alignment, **immortal-time selection confounding** in raw survival shares, and strictly positive variable cloud/AI-inference COGS all explain why recurring pricing often expands access rather than merely extracting surplus.

**Zero Composite Scalar Policy**: Following repo-wide epistemic hygiene, this audit intentionally publishes **no** pooled extraction index (`pooledMonetizationExtractionScore: null`). Pricing transitions are evaluated strictly on disaggregate cash-flow, revocability, regulatory, and counter-evidence dimensions.

---

## 2. Live SQLite `v_software_product_cohort` Monetization & Revocability Matrix (`n = 296`)

All counts below are queried directly from canonical `dist/ai-research.sqlite` (`View #78 v_software_product_cohort`, `n = 296`, zero cross-table pooling). Out of `296` curated products across `4/4` segments (`desktop_creative_os_devtools: 96`, `b2b_web_saas: 120`, `games_drm_storefronts: 40`, `oss_local_first: 40`), exactly **`100` products began in perpetual regimes** (`perpetual_owned` or `perpetual_plus_maintenance`):

| Perpetual-Origin Trajectory | `n` | Share of `n=100` | View `#78` Narrow Flag (`perpetual_to_subscription_flag = 1`) | Key Interpretation |
| :--- | ---: | ---: | :---: | :--- |
| **Switched to recurring / metered** (`broad_p2r`) | **38** | 38.0% | **26** (`+12` `perpetual_plus_maintenance → recurring` / `perpetual_owned → usage`) | Reconciles narrow View `#78` (`26`) vs. broad perpetual-to-recurring (`38`) |
| **Stayed perpetual** (`perpetual_owned` / `perpetual_plus_maintenance`) | **50** | 50.0% | 0 | Heavily weighted toward historical boxed/desktop exits |
| **Shifted to freemium / open-core / OSS** | **12** | 12.0% | 0 | Commoditization / ecosystem-platform transitions |
| **Total perpetual-origin products** | **100** | 100.0% | **26** | Exact partition (`38 + 50 + 12 = 100`) |

### Revocability Ratchet Among Broad Switchers (`n = 38`)

| Ownership Revocability Tier | `n` | Share of Switchers | Notable Examples / Edge Cases |
| :--- | ---: | ---: | :--- |
| `drm_tethered` | **21** | 55.3% | `Adobe Photoshop`, `CorelDRAW`, `Sketch`, `Unity Engine`, `VMware vSphere`, `SolidWorks`, `Lotus Notes`, `Splunk` |
| `cloud_revocable` | **15** | 39.5% | `Atlassian Jira`, `Intuit QuickBooks Desktop`, `SAP S/4HANA`, `SketchUp`, `Google Stadia` (`sunset`) |
| `offline_perpetual` | **2** | 5.3% | `Sublime Text` (`active`, `2021` perpetual-fallback license key) and `Caldera OpenLinux` (`failed_bankrupt`) |
| **Non-sovereign subtotal** | **36** | **94.7%** | Transitioning to recurring billing almost universally couples revenue with vendor kill-switches |

### Raw Lifecycle Contrast (Flagged for Severe Immortal-Time Confounding)

| Lifecycle Status | Broad Switchers (`n = 38`) | Perpetual Stayers (`n = 50`) | Methodological Warning |
| :--- | ---: | ---: | :--- |
| `active` | **28** (`73.7%`) | **8** (`16.0%`) | **Immortal-time bias**: only products already surviving into `2011–2024` could switch |
| `acquired` | 4 (`10.5%`) | 3 (`6.0%`) | M&A exit truncates standalone pricing autonomy |
| `zombie` | 4 (`10.5%`) | 8 (`16.0%`) | Maintenance-only legacy assets |
| `sunset` | 1 (`2.6%`) | 21 (`42.0%`) | `Google Stadia` is the lone switched `sunset` row |
| `failed_bankrupt` | 1 (`2.6%`) | 10 (`20.0%`) | `Caldera OpenLinux` is the lone switched bankruptcy row |

### Dated Pricing-Shift Decade Clustering (`n = 104` total dated shifts across all `296` rows)

| Decade | `1960s` | `1990s` | `2000s` | `2010s` | `2020s` | Total Dated Shifts |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Count** | 3 | 3 | 4 | **43** | **51** | **104** |

Exactly **`94/104` (`90.4%`)** of all dated pricing-model shifts occurred in the `2010s` (`43`) or `2020s` (`51`), confirming that recurring/cloud billing migration was a concentrated institutional regime change rather than a smooth 75-year drift. Note also that `12` broad switchers have `perpetual_to_subscription_flag = 0` inside View `#78` because they began in `perpetual_plus_maintenance` (`sap-r2-s4hana`, `vmware-vsphere`, `atlassian-jira`, `splunk-enterprise`, `lotus-notes`, `dassault-solidworks`, and peers) or migrated directly to usage/outcome metering.

---

## 3. Theoretical Architecture (`32` OpenAlex `CC0-1.0` Works + `7` Canonical Cross-References)

The economic literature behind perpetual-to-subscription conversion decomposes cleanly into seven interacting theoretical mechanisms (cumulative citations from live `2026-12-30` SQLite `sources`: **`21,465` across `32/32` `src-p1006-oa-*` works, mean `670.8`**, historical publication span `1972–2025`):

1. **Software Unbundling & Assetization**: `Humphrey (2002)` (`32` cites) and `Cortada (2018)` (`28` cites) document how IBM's 1969 unbundling separated hardware leases from priced software, creating the standalone software asset class; `Cusumano (2008)` (`304` cites) charts the later product-to-services pivot, and `Birch & Muniesa (2020)` (`754` cites) formalize corporate *assetization* — converting durable artifacts into capitalized recurring revenue streams.
2. **Coase Conjecture & Durable-Goods Time-Inconsistency**: `Coase (1972)` (`1,822` cites), `Bulow (1982)` (`971` cites), `Gül, Sonnenschein & Wilson (1986)` (`771` cites), and `Waldman (2003)` (`362` cites) prove why a durable-goods vendor selling perpetual licenses competes against its own installed base and future price cuts — motivating **leasing/renting** as a commitment mechanism (`Board & Pycia 2014`, `84` cites, shows outside options can weaken the conjecture).
3. **Planned Upgrades & Damaged-Goods Versioning**: `Fudenberg & Tirole (1998)` (`340` cites) and `Ellison & Fudenberg (2000)` (`184` cites) model upgrade/trade-in cycles and "excessive upgrading" under perpetual software sales, while `Deneckere & McAfee (1996)` (`361` cites) formalize deliberate feature crippling (*damaged goods*) for price discrimination.
4. **Bundling, Tying & Switching Costs**: `Whinston (1989)` (`981` cites), `Bakos & Brynjolfsson (1999)` (`1,244` cites), and `Nalebuff (2004)` (`659` cites) prove multi-product digital bundles compress consumer valuation dispersion and raise entry barriers; `Klemperer (1995)` (`2,024` cites, top-cited paper in `P10.06`) synthesizes switching costs across enterprise data formats, workflows, and retraining.
5. **Renting, Sharing & Copying Information Goods**: `Varian (2000)` (`372` cites) and `Varian (2005)` (`317` cites) specify when renting/subscribing beats outright sale (high transaction-cost sharing, rapid depreciation, piracy deterrence).
6. **Shrouded Fees, Auto-Renewal Inertia & Dark Patterns**: `Gabaix & Laibson (2006)` (`1,862` cites) model shrouded add-on fees (analogous to early-termination penalties); `DellaVigna & Malmendier (2006)` (`1,500` cites) establish auto-renewal overpayment under naive present bias; `Einav, Klopack & Mahoney (2023)` (`13` cites) quantify passive subscription inertia; `Mathur et al. (2019)` (`1,838` cites) and `Luguri & Strahilevitz (2021)` (`966` cites) measure roach-motel and obstruction dark patterns empirically.
7. **Steelman Counter-Theory (Security, Cloud CapEx & Real-Time Collaboration)**: `August & Tunca (2006)` (`161` cites), `Arora, Krishnan, Telang & Yang (2009)` (`228` cites), and `August, Niculescu & Shin (2014)` (`117` cites) model CVE disclosure and patching incentives; `Brynjolfsson, Hofmann & Jordan (2010)` (`240` cites), `Seethamraju (2014)` (`467` cites), `Jin & McElheran (2024)` (`47` cites), and `DeStefano, Kneller & Timmis (2025)` (`130` cites) measure cloud CapEx-to-OpEx flexibility and SME/young-firm growth; `Ellis & Gibbs (1989)` (`804` cites) and `Shapiro et al. (2011)` (`1,482` cites) formalize OT and CRDT concurrency behind live multiplayer editing.

*Prose-Only Cross-References to Already-Canonical Repo Papers (Zero Duplicate `canonical_url`s)*: `Grad (2002)` (`W2168079837`, IBM unbundling recollection), `Choudhary (2007)` (`W1975680228`, SaaS vs. perpetual software quality), `Farrell & Klemperer (2007)` (`W3125061297`, lock-in & network effects), `Armbrust et al. (2010)` (`W2114296561`, Berkeley cloud computing view), `Niculescu & Wu (2014)` (`W3123695987`, freemium vs. perpetual), `Ma & Seidmann (2015)` (`W607774195`, per-transaction SaaS pricing), and `Carlton & Waldman (2002)` (`W2100920006`, strategic tying).

---

## 4. Seven-Case Historical & Audited GAAP Forensics (`1969–2026+`)

### Case 1 — IBM June 1969 Software Unbundling
Facing `U.S. v. IBM` antitrust pressure (`src-p1006-doj-antitrust-history`) and surging internal programming costs, IBM announced on June 23, 1969 (`src-p1006-chm-ibm-1969`) that application software, systems engineering, and education would be priced separately from System/360 hardware — effective January 1970. Crucially, IBM initially **leased** enterprise program products rather than selling perpetual ownership, establishing recurring software cash flow at birth (`Humphrey 2002`; `Cortada 2018`; prose cross-ref `Grad 2002`). *(Note: IBM's FY2024 Form 10-K filing wrapper `src-p1006-sec-ibm-10k-fy2024` incorporates consolidated financial tables by reference to IBM's Annual Report to Stockholders rather than embedding inline totals; we cite no unextracted segment total from that wrapper.)*

### Case 2 — Physical Boxed/CD Perpetual Keys & Coase-Conjecture Upgrade Treadmill (`1980s–2010`)
Microcomputers inverted IBM's mainframe lease into shrink-wrapped floppy/CD retail boxes carrying `perpetual_owned` keys (`WordPerfect`, `Lotus 1-2-3`, `Photoshop`, `AutoCAD`). Because durable perpetual binaries never expire, vendors faced Coase-conjecture saturation (`Coase 1972`; `Bulow 1982`): revenues became lumpy release-year spikes reliant on paid major-version upgrades (`Fudenberg & Tirole 1998`), file-format churn, and enterprise maintenance contracts (`perpetual_plus_maintenance`). Piracy, delayed security patching, and fragmented installed versions amplified the vendor push toward server-verified access (`Varian 2005`).

### Case 3 — Microsoft Office 365 (`2011`) Dual-Track Hybrid Migration
Microsoft launched **Office 365** globally on June 28, 2011 (`src-p1006-msft-o365-launch-2011`), bundling Exchange, SharePoint, Lync, and Office Web Apps on per-user monthly pricing. Unlike Adobe's hard cutoff, Microsoft avoided alienating regulated and air-gapped buyers by maintaining a **dual-track hybrid**: cloud-native Microsoft 365 alongside five-year-supported perpetual volume-licensed **Office LTSC 2024** (`src-p1006-msft-office-ltsc-2024`, `CC-BY-4.0`). Across the transition window, audited GAAP consolidated revenue rose from **`$73.723B` (OpInc `$21.763B`) in FY12** (`src-p1006-sec-msft-10k-fy2012`) to **`$85.320B` (OpInc `$20.182B`) in FY16** (`src-p1006-sec-msft-10k-fy2016`) without the violent negative earnings trough suffered by hard-cutoff peers.

### Case 4 — Adobe Creative Cloud (`2013`) Hard Perpetual Cutoff, Audited Fish Curve & FTC June 2024 ROSCA Action
In May 2013, Adobe halted new perpetual Creative Suite releases in favor of Creative Cloud subscriptions (`drm_tethered` desktop binaries with periodic license check-ins). Audited `SEC EDGAR` `10-K` filings (`src-p1006-sec-adobe-10k-fy2013`, `fy2016`, `fy2025`) quantify the textbook **GAAP fish curve**:

| Fiscal Year | Total Revenue | Subscription Revenue | Subscription Share | Product Revenue | GAAP Operating Income | Notes / Filing Basis |
| :---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `FY2012` | `$4,403.7M` | `$673.2M` | 15.3% | `$3,342.8M` | `$1,180.2M` | Pre-cutoff CS6 baseline (`FY13`/`FY16` `10-K`) |
| `FY2013` | `$4,055.2M` (`-7.9%`) | `$1,137.9M` | 28.1% | `$2,470.1M` | **`$422.7M`** (`-64.2%` vs FY12) | Initial cutoff shock |
| `FY2014` | `$4,147.1M` (`-5.8%` vs FY12) | `$2,076.6M` | 50.1% | `$1,627.8M` | **`$412.7M`** (**`-65.0%`** vs FY12) | Operating-income trough |
| `FY2015` | `$4,795.5M` | `$3,223.9M` | 67.2% | `$1,125.1M` | `$903.1M` | Inflection past FY12 revenue |
| `FY2016` | `$5,854.4M` | `$4,584.8M` | **78.3%** | `$800.5M` | `$1,493.6M` | Passes FY12 OpInc (`FY16` `10-K`) |
| `FY2023` | `$19,409M` | `$18,284M` | 94.2% | `$460M` | `$6,650M` | `FY25` `10-K` comparative |
| `FY2024` | `$21,505M` | `$20,521M` | 95.4% | `$386M` | `$6,741M` | `FY25` `10-K` comparative |
| `FY2025` | **`$23,769M`** | **`$22,904M`** | **96.4%** | `$325M` (1.4%) | **`$8,706M`** | Subscription GM **`91.1%`** (COGS `$2,027M`) |

*Regulatory Friction (Shrouded Attributes)*: On June 17, 2024, the U.S. FTC filed a complaint against Adobe and two executives (`src-p1006-ftc-adobe-rosca-2024-wb`, Wayback `id_` capture replacing WAF-`403` `ftc.gov`) alleging shrouded **early termination fees** and obstructed cancellation flows on annual-billed-monthly plans — a direct legal test of `Gabaix & Laibson (2006)` shrouded attributes and `Mathur et al. (2019)` dark patterns, followed by the FTC's October 16, 2024 final "Click-to-Cancel" rule (`src-p1006-ftc-click-to-cancel-2024-wb`).

### Case 5 — Autodesk (`2016`) Deeper Fish Curve, Atlassian Server EOL (`2024`) & Intuit QuickBooks Desktop (`2021–2024`)
Ending perpetual licenses in FY17 produced an even deeper GAAP trough at Autodesk (`src-p1006-sec-autodesk-10k-fy2016`, `fy2018`, `fy2026`, fiscal years ended Jan 31):

| Fiscal Year | Net Revenue | GAAP Operating Income (Loss) | Non-GAAP Operating Income | Filing / Notes |
| :---: | ---: | ---: | ---: | :--- |
| `FY2015` | `$2,512.2M` | `+$120.7M` | — | Pre-transition baseline (`FY16`/`FY18` `10-K`) |
| `FY2016` | `$2,504.1M` | `+$1.3M` | — | Maintenance ARR `$1,121.4M`, New Model ARR `$255.0M` |
| `FY2017` | **`$2,031.0M`** (`-19.2%` vs FY15) | **`-$499.6M`** | — | Revenue trough; sharp GAAP swing to loss |
| `FY2018` | `$2,056.6M` | **`-$509.1M`** | — | Operating-loss trough (`-$566.9M` net loss) |
| `FY2024` | `$5,497M` | `$1,128M` (`21%`) | `$1,962M` (`36%`) | `FY26` `10-K` comparative |
| `FY2025` | `$6,131M` | `$1,354M` (`22%`) | `$2,231M` (`36%`) | `FY26` `10-K` comparative |
| `FY2026` | **`$7,206M`** | **`$1,578M`** (`22%`) | **`$2,737M`** (`38%`) | Nearly `2.87×` FY15 revenue |

Parallel enterprise migrations followed the same playbook: **Atlassian** announced ending new Server perpetual license sales on Feb 2, 2021 (`src-p1006-atlassian-cloud-journey-2020`), completing end-of-support in 2024 — visible directly in `src-p1006-sec-atlassian-10k-fy2024` as **Maintenance collapsed `-55.7%` YoY (`$399.7M → $177.2M`, `11% → 4%`) while Subscription surged `+34.3%` (`$2,922.6M → $3,924.4M`, `90%` of `$4,358.6M` total revenue)**. **Intuit** similarly transitioned QuickBooks Desktop (`src-p1006-sec-intuit-10k-fy2024`, `$16,285M` total net revenue, `$3,630M` OpInc) onto annual subscription SKUs.

### Case 6 — Broadcom/VMware (`Nov–Dec 2023`) Post-Acquisition Perpetual Termination & VCF Bundling
Following conditional clearance from the European Commission (`IP/23/3777`, `src-p1006-ec-broadcom-vmware-api` JSON API, `CC-BY-4.0`) and UK CMA (`src-p1006-cma-broadcom-vmware-2023`, `OGL-UK-3.0`), Broadcom closed its VMware acquisition in November 2023 and rapidly ended perpetual vSphere license sales, consolidating SKUs into multi-year **VMware Cloud Foundation (VCF)** subscription bundles (`Bakos & Brynjolfsson 1999`; `Nalebuff 2004`). Audited segment results (`src-p1006-sec-broadcom-10k-fy2024`, `fy2025`):

- **FY2023** (pre-VMware): Infrastructure Software revenue `$7,637M`, OpInc `$5,639M` (`73.8%` margin).
- **FY2024** (VMware integrated): revenue **`$21,478M` (`+181%` YoY)**, OpInc **`$13,977M` (`+148%` YoY)**, `65.1%` margin (`$51,574M` consolidated).
- **FY2025**: revenue **`$27,029M` (`+26%` YoY)**, OpInc **`$20,765M` (`+49%` YoY)**, `76.8%` margin (`$63,887M` consolidated).
- *Cross-ref FY2026 (`src-broadcom-10k-fy2026`, prose only)*: canonical repo table `supply-chokepoints.yaml` records FY26 Infrastructure Software revenue **`$31,634M` (`+17%` YoY, `81%` OPM)** inside `$106,531M` consolidated revenue (isolated from `$74,897M` custom XPU/Ethernet Semiconductor Solutions).

Extreme migration friction across enterprise hypervisor fleets enabled Broadcom to compress SKUs and expand segment operating income without a multi-year negative fish curve — demonstrating how **M&A consolidation** compresses transition troughs when incumbents hold captive infrastructure switching costs (`Klemperer 1995`).

### Case 7 — Unity Runtime Fee Backlash (`Sep 2023 → Sep 2024`) & Hybrid Counter-Models
On September 12, 2023, Unity announced a **retroactive per-install Runtime Fee** effective Jan 1, 2024 (`src-p1006-unity-runtime-sep12-2023-wb`), shattering trust across game studios relying on Unity's prior terms. Ten days later (Sep 22, 2023), Unity issued a public apology (`src-p1006-unity-runtime-sep22-2023-wb`); on October 10, 2023, Unity filed Form `8-K` announcing CEO John Riccitiello's immediate retirement (`src-p1006-sec-unity-8k-oct2023`). Audited financials (`src-p1006-sec-unity-10k-fy2023`, `fy2024`) record total revenue contracting **`-17.1%` YoY (`$2,187.3M → $1,813.3M`)** with GAAP operating loss of **`-$755.1M`** in FY24 (following `-$832.8M` FY23 and `-$882.2M` FY22). On September 12, 2024, Unity **fully canceled the Runtime Fee** (prose cross-ref canonical `src-p1003-unity-runtime-cancel-2024`).

**Viable Hybrid Counter-Models**: Three commercial vendors actively weaponize anti-lock-in pricing as competitive differentiation:
- **JetBrains Perpetual Fallback License** (`src-p1006-jetbrains-fallback-docs`): Active annual subscribers permanently retain the major version from 12 months earlier even after canceling.
- **37signals ONCE / Campfire** (`src-p1006-37signals-once-blog-2023`, `src-p1006-once-campfire-2024`): One-time self-hosted payment ("without a subscription. And you get the code, too").
- **Canva / Affinity Pledge** (`src-p1006-canva-affinity-pledge-2024`): Public pledge preserving fairly priced perpetual desktop licenses post-acquisition (note: contractual enforceability of corporate pledges remains weaker than OSS copyleft).

---

## 5. Six-Pillar Steelmanned Cloud/Subscription Counter-Evidence

A credible scientific audit must steelman genuine welfare gains from recurring cloud/subscription models before characterizing any transition as rent extraction:

1. **Continuous CVE Security Patching**: Unpatched perpetual desktop binaries create negative network externalities (`August & Tunca 2006`; `Arora et al. 2009`; `August, Niculescu & Shin 2014`). Centralized SaaS and managed subscription updates patch zero-days across millions of tenants within hours rather than waiting years for enterprise boxed-upgrade cycles.
2. **Lower Upfront CapEx & Young/SME Firm Growth**: Converting `$1,000–$3,000+` upfront desktop licenses and server hardware into monthly OpEx unlocks adoption for capital-constrained startups and SMEs (`Brynjolfsson et al. 2010`; `Seethamraju 2014`). Empirically, `Jin & McElheran (2024)` find cloud adoption boosts survival and performance of young plants ("economies before scale"), while `DeStefano, Kneller & Timmis (2025)` document causal firm-growth gains.
3. **Real-Time OT/CRDT Multiplayer Collaboration & Sync**: Multi-user editing, instant state sync, comment threads, and mobile/browser continuity require live stateful coordination servers (`Ellis & Gibbs 1989` Operational Transformation; `Shapiro et al. 2011` CRDTs) — capabilities absent from static offline floppy/CD software.
4. **Coase-Conjecture Quality & Upgrade Alignment**: Under perpetual ownership, vendors capture revenue from *new* buyers and disruptive feature bloat; under recurring subscriptions, retention forces continuous bug-fixing, backward compatibility, and ongoing product investment (prose cross-ref `Choudhary 2007`, `W1975680228`).
5. **Immortal-Time & Survivor-Eligibility Confounding (`28/38 = 73.7%` vs. `8/50 = 16.0%`)**: Raw `v_software_product_cohort` active rates cannot be read as causal evidence that "switching to subscriptions increases survival by `+57.7` pp." Products must *already survive* past early mortality (`1980s–2000s`) to enter the `2011–2024` cloud-switching window; legacy losers (`WordStar`, `WordPerfect`, `QuarkXPress`, `OS/2`, `BeOS`) exited or stagnated before they could pivot. Formal Kaplan-Meier time-varying covariate modeling awaits `P10.09`.
6. **Strictly Positive Variable Cloud & AI-Inference COGS**: Unlike zero-marginal-cost shrink-wrap CDs, modern cloud apps and AI-native agents (`Claude Code`, `Cursor`, hosted LLMs) pay recurring GPU, storage, bandwidth, and token-inference bills on every user action — making unlimited one-time perpetual pricing mathematically insolvent for variable-compute workloads.

---

## 6. Bidirectional Falsification Matrix

| Hypothesis / Regime | Empirical Support Threshold (Extraction / Ratchet) | Falsification / Counter-Threshold (Welfare-Improving Service) |
| :--- | :--- | :--- |
| **Hard Perpetual Cutoff + Shrouded Renewal** | Subscription gross margins `>= 85%` (Adobe FY25 `91.1%`) paired with opaque ETFs / FTC enforcement actions & `>= 90%` non-sovereign revocability (`36/38 = 94.7%`) | Transparent 1-click cancellation yields voluntary renewal `>= 80%` with zero regulatory action and rising net customer surplus / SME adoption |
| **Post-Acquisition Bundling (Broadcom/VMware)** | Segment OpInc surges `>= +100%` YoY (`+148%` FY24) alongside SKU elimination & forced multi-year bundles | Open-source/competing hypervisors capture `>= 25%` of displaced workloads within `5` years, compressing Infrastructure Software OPM below `60%` |
| **Retroactive Metering Backlash (Unity)** | Negative revenue shock (`-17.1%` FY24), executive exit `8-K`, and full policy retraction within `<= 18` months | Credible usage-based metering on *new* versions with prospective notice achieves `< 5%` gross churn and positive developer NPS |
| **AI-Era Perpetual Resurgence** | `>= 20%` of new paid devtool/creative launches (`2026–2031`) adopt local-first / perpetual-fallback / BYO-key pricing | Variable inference/GPU COGS keeps `< 5%` of commercial AI-native apps perpetual, limiting one-time pricing to non-hosted utilities |

---

## 7. `63`-Source Provenance & OpenAlex Triangulation Summary

- **Total Canonical Sources (`src-p1006-*`)**: **`63/63`** HTTP `200`, SHA-256 verified, non-bare-root (`pathname !== '/'`), non-SPA-shell, zero URL collisions (`dup_urls = 4` exact repo-wide), post-Wave 2 `phase10-cards.ts`: **`63/63` `structured_digest_only` local digests under `content/sources/digests/p1006-*.md`** (within **`3,583/3,583 = 100.0%` global local `.md` coverage**).
- **OpenAlex `CC0-1.0` Scholarly Corpus (`32/32`)**: **`21,465` cumulative live citations**, mean **`670.8`**, span `1972-04-01` to `2025-11-25` (zero pre-1900 fallback truncation).
- **Immutable `SEC EDGAR` Archive Filings (`16/16`, `Public-Domain`)**: Fetched sequentially without `Range:` headers (avoiding Bun gzip `ZlibError`). **`data.sec.gov/api/xbrl/companyfacts/` count inside `src-p1006-*` = `0`** (reserved strictly for `P11.01`, mechanically enforced in Validator Pass `4bx`).
- **Primary Official, Regulatory & Wayback `id_` Docs (`15/15`)**: Replaces Angular SPA shell `ec.europa.eu/commission/presscorner/detail/en/ip_23_3777` (`38` visible chars) with Presscorner JSON API `IP/23/3777` (`11,247`B); anchors WAF-`403` `ftc.gov` and timed-out `blog.unity.com` Sep 2023 posts via verified Wayback `id_` captures (`3,899–13,232` visible chars); zero anti-bot/WAF/CAPTCHA bypasses. Excludes WAF-`403` `investors.broadcom.com` & `investors.autodesk.com`.
- **Caught Traps Banned in Unit Tests**: `7` already-canonical OpenAlex duplicates excluded (`W2168079837`, `W1975680228`, `W3125061297`, `W2114296561`, `W3123695987`, `W607774195`, `W2100920006`); `8` wrong-paper DOI traps banned (`10.1287/mnsc.1070.0743`, `10.2307/3117329`, `10.1287/mnsc.1080.0884`, `10.1016/j.jss.2009.02.011`, `10.1287/isre.1120.0446`, `10.2307/3003344`, `10.3386/w23140`, `10.1287/isre.1080.0191`).

---

## 8. Completed Ring 2C Links & Phase 11 Handoff (`P11.01–P11.02`)

- **Master Index & Entity Catalog**: [Ring 2C Master Index](./README.md) · [Product Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md)
- **`P10.07` (Complete)**: [digital-ownership-revocation-and-law.md](./digital-ownership-revocation-and-law.md) covers *Stop Killing Games* EU Citizens' Initiative, California `AB 2426`, and EU Digital Content Directive `2019/770` (`31` events, `0/31` `other-*`).
- **`P10.09` & `P10.10` (Complete)**: [software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md) models perpetual-to-subscription switching as a time-varying Mantel-Byar covariate (`χ²` collapsing `-91.17%` / `-99.30%`), and [historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md) synthesizes `L1–L6`.
- **`P11.01–P11.02` (Phase 11 Reservation)**: `https://data.sec.gov/api/xbrl/companyfacts/CIK*.json` remains completely reserved for `saas-edgar-panel.ts`. Both linked Paper XII mechanisms (`mech-digital-ownership-erosion-sovereign-software-backlash`, `mech-marginal-code-collapse-saas-oversupply-loop`) were promoted strictly to **`partially_observed`** in Wave 3 (awaiting Phase 11 for `empirically_observed`).

---

## 9. References (`63/63` `src-p1006-*`, Wave 2 `structured_digest_only` Digests)

| # | `source_id` | Kind | License | Date | Live Cites |
| ---: | :--- | :--- | :--- | :---: | ---: |
| 1 | `src-p1006-oa-humphrey-2002-unbundling` | `paper` | `CC0-1.0` | `2002-01-01` | 32 |
| 2 | `src-p1006-oa-cortada-2018-ibm` | `paper` | `CC0-1.0` | `2018-03-26` | 28 |
| 3 | `src-p1006-oa-coase-1972-durability` | `paper` | `CC0-1.0` | `1972-04-01` | 1,822 |
| 4 | `src-p1006-oa-bulow-1982-durable` | `paper` | `CC0-1.0` | `1982-04-01` | 971 |
| 5 | `src-p1006-oa-gul-sonnenschein-1986` | `paper` | `CC0-1.0` | `1986-06-01` | 771 |
| 6 | `src-p1006-oa-waldman-2003-durable` | `paper` | `CC0-1.0` | `2003-02-01` | 362 |
| 7 | `src-p1006-oa-board-pycia-2014-coase` | `paper` | `CC0-1.0` | `2014-02-01` | 84 |
| 8 | `src-p1006-oa-fudenberg-tirole-1998` | `paper` | `CC0-1.0` | `1998-01-01` | 340 |
| 9 | `src-p1006-oa-ellison-fudenberg-2000` | `paper` | `CC0-1.0` | `2000-01-01` | 184 |
| 10 | `src-p1006-oa-whinston-1989-tying` | `paper` | `CC0-1.0` | `1989-06-01` | 981 |
| 11 | `src-p1006-oa-bakos-brynjolfsson-1999` | `paper` | `CC0-1.0` | `1999-12-01` | 1,244 |
| 12 | `src-p1006-oa-nalebuff-2004-bundling` | `paper` | `CC0-1.0` | `2004-02-01` | 659 |
| 13 | `src-p1006-oa-deneckere-mcafee-1996` | `paper` | `CC0-1.0` | `1996-06-01` | 361 |
| 14 | `src-p1006-oa-klemperer-1995-switching` | `paper` | `CC0-1.0` | `1995-10-01` | 2,024 |
| 15 | `src-p1006-oa-varian-2000-renting` | `paper` | `CC0-1.0` | `2000-12-01` | 372 |
| 16 | `src-p1006-oa-varian-2005-copying` | `paper` | `CC0-1.0` | `2005-04-01` | 317 |
| 17 | `src-p1006-oa-cusumano-2008-software` | `paper` | `CC0-1.0` | `2008-01-01` | 304 |
| 18 | `src-p1006-oa-gabaix-laibson-2006` | `paper` | `CC0-1.0` | `2006-05-01` | 1,862 |
| 19 | `src-p1006-oa-dellavigna-malmendier-2006` | `paper` | `CC0-1.0` | `2006-05-01` | 1,500 |
| 20 | `src-p1006-oa-einav-klopack-2023-subs` | `paper` | `CC0-1.0` | `2023-08-01` | 13 |
| 21 | `src-p1006-oa-mathur-2019-dark-patterns` | `paper` | `CC0-1.0` | `2019-11-07` | 1,838 |
| 22 | `src-p1006-oa-luguri-strahilevitz-2021` | `paper` | `CC0-1.0` | `2021-01-01` | 966 |
| 23 | `src-p1006-oa-birch-muniesa-2020-assetization` | `paper` | `CC0-1.0` | `2020-07-14` | 754 |
| 24 | `src-p1006-oa-august-tunca-2006-patching` | `paper` | `CC0-1.0` | `2006-10-31` | 161 |
| 25 | `src-p1006-oa-arora-krishnan-2009-patching` | `paper` | `CC0-1.0` | `2009-06-12` | 228 |
| 26 | `src-p1006-oa-august-niculescu-2014-cloud-sec` | `paper` | `CC0-1.0` | `2014-07-21` | 117 |
| 27 | `src-p1006-oa-brynjolfsson-2010-cloud-elec` | `paper` | `CC0-1.0` | `2010-05-01` | 240 |
| 28 | `src-p1006-oa-jin-mcelheran-2024-cloud` | `paper` | `CC0-1.0` | `2024-12-20` | 47 |
| 29 | `src-p1006-oa-destefano-2025-cloud-growth` | `paper` | `CC0-1.0` | `2025-11-25` | 130 |
| 30 | `src-p1006-oa-seethamraju-2014-sme-saas` | `paper` | `CC0-1.0` | `2014-05-27` | 467 |
| 31 | `src-p1006-oa-ellis-gibbs-1989-groupware` | `paper` | `CC0-1.0` | `1989-01-01` | 804 |
| 32 | `src-p1006-oa-shapiro-2011-crdt` | `paper` | `CC0-1.0` | `2011-01-01` | 1,482 |
| 33 | `src-p1006-sec-adobe-10k-fy2013` | `sec_filing` | `Public-Domain` | `2014-01-21` | — |
| 34 | `src-p1006-sec-adobe-10k-fy2016` | `sec_filing` | `Public-Domain` | `2017-01-20` | — |
| 35 | `src-p1006-sec-adobe-10k-fy2025` | `sec_filing` | `Public-Domain` | `2026-01-15` | — |
| 36 | `src-p1006-sec-autodesk-10k-fy2016` | `sec_filing` | `Public-Domain` | `2016-03-23` | — |
| 37 | `src-p1006-sec-autodesk-10k-fy2018` | `sec_filing` | `Public-Domain` | `2018-03-22` | — |
| 38 | `src-p1006-sec-autodesk-10k-fy2026` | `sec_filing` | `Public-Domain` | `2026-03-03` | — |
| 39 | `src-p1006-sec-msft-10k-fy2012` | `sec_filing` | `Public-Domain` | `2012-07-26` | — |
| 40 | `src-p1006-sec-msft-10k-fy2016` | `sec_filing` | `Public-Domain` | `2016-07-28` | — |
| 41 | `src-p1006-sec-broadcom-10k-fy2024` | `sec_filing` | `Public-Domain` | `2024-12-20` | — |
| 42 | `src-p1006-sec-broadcom-10k-fy2025` | `sec_filing` | `Public-Domain` | `2025-12-18` | — |
| 43 | `src-p1006-sec-unity-8k-oct2023` | `sec_filing` | `Public-Domain` | `2023-10-10` | — |
| 44 | `src-p1006-sec-unity-10k-fy2023` | `sec_filing` | `Public-Domain` | `2024-02-29` | — |
| 45 | `src-p1006-sec-unity-10k-fy2024` | `sec_filing` | `Public-Domain` | `2025-02-21` | — |
| 46 | `src-p1006-sec-atlassian-10k-fy2024` | `sec_filing` | `Public-Domain` | `2024-08-16` | — |
| 47 | `src-p1006-sec-intuit-10k-fy2024` | `sec_filing` | `Public-Domain` | `2024-09-04` | — |
| 48 | `src-p1006-sec-ibm-10k-fy2024` | `sec_filing` | `Public-Domain` | `2025-02-25` | — |
| 49 | `src-p1006-chm-ibm-1969` | `policy_doc` | `LicenseRef-CHM-Docs` | `1969-06-23` | — |
| 50 | `src-p1006-doj-antitrust-history` | `policy_doc` | `Public-Domain` | `2024-01-01` | — |
| 51 | `src-p1006-msft-o365-launch-2011` | `lab_blog` | `LicenseRef-Microsoft-News` | `2011-06-28` | — |
| 52 | `src-p1006-msft-office-ltsc-2024` | `policy_doc` | `CC-BY-4.0` | `2024-09-16` | — |
| 53 | `src-p1006-ftc-adobe-rosca-2024-wb` | `policy_doc` | `Public-Domain` | `2024-06-17` | — |
| 54 | `src-p1006-ftc-click-to-cancel-2024-wb` | `policy_doc` | `Public-Domain` | `2024-10-16` | — |
| 55 | `src-p1006-ec-broadcom-vmware-api` | `policy_doc` | `CC-BY-4.0` | `2023-07-12` | — |
| 56 | `src-p1006-cma-broadcom-vmware-2023` | `policy_doc` | `OGL-UK-3.0` | `2023-08-21` | — |
| 57 | `src-p1006-unity-runtime-sep12-2023-wb` | `lab_blog` | `LicenseRef-Unity-Archive` | `2023-09-12` | — |
| 58 | `src-p1006-unity-runtime-sep22-2023-wb` | `lab_blog` | `LicenseRef-Unity-Archive` | `2023-09-22` | — |
| 59 | `src-p1006-jetbrains-fallback-docs` | `policy_doc` | `LicenseRef-JetBrains-Docs` | `2024-01-01` | — |
| 60 | `src-p1006-atlassian-cloud-journey-2020` | `lab_blog` | `LicenseRef-Atlassian-Blog` | `2020-10-16` | — |
| 61 | `src-p1006-37signals-once-blog-2023` | `lab_blog` | `LicenseRef-37signals-Blog` | `2023-09-06` | Wayback `once.com` |
| 62 | `src-p1006-once-campfire-2024` | `policy_doc` | `LicenseRef-37signals-Docs` | `2024-01-30` | — |
| 63 | `src-p1006-canva-affinity-pledge-2024` | `lab_blog` | `LicenseRef-Canva-Affinity` | `2024-03-27` | — |
