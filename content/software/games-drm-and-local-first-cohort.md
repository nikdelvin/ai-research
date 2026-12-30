# Curated Longitudinal Software Cohort 3 — Video Games, Digital Storefronts & Local-First/OSS Counter-Cohort (`1985–2024`)

> **Ring 2C — Paper X (`P10.05`) · Epistemic Status**: `E4` Curated Longitudinal Product Panel · **Academic Economic Research Only** — zero binaries, ROMs, installers, DRM-bypass tools, or copyrighted software snapshots, and **never investment advice** (nor trading or financial guidance).

---

## 1. Scope, Dual-Segment Stratification & Complete 4-Segment Ownership Gradient (`n = 296`)

`P10.05` completes Paper X's curated longitudinal product panel in `data/software/product-cohort.jsonl` (**`216 → 296` total rows**, squarely inside the `240–310` `ROADMAP.md` target across all `4/4` unified `SoftwareSegmentSchema` segments). Adapter `#75` (`software-cohort-games-oss`, zero-auth) adds an exact **`80`-product Cohort 3 (`1985–2024`)** split symmetrically into:

- **`games_drm_storefronts` (`n = 40`, `1985–2024`)**: Cartridge/CD classics, console/PC digital storefronts, live-service shutdowns, cloud-gaming failures, and **within-segment DRM-free counterfactuals** (`GOG.com`, `itch.io`, *Doom*, *Myst*, *RollerCoaster Tycoon*, *The Witcher 3*, *Baldur's Gate 3*).
- **`oss_local_first` (`n = 40`, `1987–2024`)**: Sovereign open-source infrastructure, local-first apps and AI runtimes (`Ollama`, `llama.cpp`), **plus** genuine OSS relicensings, acquisitions, zombies, sunsets, and commercial bankruptcies (`Redis`, `Elasticsearch`, `Docker`, `Caldera OpenLinux`, `Mandriva`, `RethinkDB`, `Apache Harmony`, `Apache OpenOffice`, `SVN`, `Mercurial`, `Pidgin`).

Canonical vendor/steward FK coverage reaches **`80/80` (`100.0%`; `296/296` across all three cohorts)** by reusing `6` existing orgs (`microsoft`, `alphabet`, `linux-foundation`, `mozilla-corp`, `red-hat`, `sun-microsystems`) and appending **`56` collision-free new orgs** to `data/registries/orgs.yaml` (step-time `503 → 559`; **live post-Wave 1: `569` canonical orgs**, preserving comments): `39` commercial `software_vendor` orgs (`9` live-verified `10`-digit `sec_cik`s → `110` total + `30` private/historical) and `17` non-profit `open_collective` foundations. Zero alias-resolver drift occurred on `epoch-models` (`834` unchanged) or `models-dev` (`288` unchanged). Every product cites `>= 2` isolated, HTTP `200`, non-bare-root (`pathname !== '/'`), SHA-256-verified `src-p1005-*` sources (step-time `metadata_only` across `3,173 → 3,271`; **post-Wave 2 `phase10-cards.ts`: `3` verbatim OSI GitHub README open-cards** [`p1005-llamacpp-github.md`](../sources/open-cards/p1005-llamacpp-github.md) `MIT`, [`p1005-ollama-github.md`](../sources/open-cards/p1005-ollama-github.md) `MIT`, [`p1005-rethinkdb-github.md`](../sources/open-cards/p1005-rethinkdb-github.md) `Apache-2.0` **+ `95` `structured_digest_only` digests = `98/98` local `.md`**, within **`3,583/3,583 = 100.0%` global coverage**, `0` new collisions preserving `dup_urls = 4` exact): `14/14` DOI-locked OpenAlex `CC0-1.0` papers (`4,808` cumulative citations), `9` sequential `SEC EDGAR` `submissions/CIK*.json` records, `66` official vendor/GitHub/foundation docs + `5` Wayback `id_` archives (zero WAF/CAPTCHA/Cloudflare bypasses; timed-out live `www.gnu.org/gnu/thegnuproject.html` substituted with its identical verified Wayback `20241201000000id_` snapshot, and `4` webpage CC licenses matched directly to HTML footers), **`2` Wave 2 lockstep `R4 D2 / R5 D1` license corrections** (`src-p1005-valkey-lf-press`: `BSD-3-Clause → All-Rights-Reserved`; `src-p1005-veracrypt-github`: `Apache-2.0 → LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2`), and `4` Wikipedia MediaWiki API `CC-BY-SA-4.0` batches verifying **`80/80` exact non-disambiguation titles (`0` missing, `0` redirects)**.

### Complete 4-Segment Ownership & Survival Gradient (`v_software_product_cohort`, `n = 296`)

| Segment | `n` | Span | `offline_perpetual` | `drm_tethered` | `cloud_revocable` | `active` | Distressed/Dead | Terminal Deaths | Median `sunset` (yr) | Shifted Mon. |
| :--- | ---: | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `desktop_creative_os_devtools` | 96 | `1957–2025` | 35 (`36.5%`) | 40 (`41.7%`) | 21 (`21.9%`) | 42 (`43.8%`) | 46 (`47.9%`) | 35 (`36.5%`) | 13.5 | 58 (`60.4%`) |
| `b2b_web_saas` | 120 | `1994–2025` | 0 (`0.0%`) | 4 (`3.3%`) | 116 (`96.7%`) | 52 (`43.3%`) | 56 (`46.7%`) | 42 (`35.0%`) | 6.0 | 58 (`48.3%`) |
| `games_drm_storefronts` | 40 | `1985–2024` | 7 (`17.5%`) | 17 (`42.5%`) | 16 (`40.0%`) | 18 (`45.0%`) | 20 (`50.0%`) | 17 (`42.5%`) | 6.0 | 9 (`22.5%`) |
| `oss_local_first` | 40 | `1987–2024` | **37 (`92.5%`)** | 3 (`7.5%`) | **0 (`0.0%`)** | 22 (`55.0%`) | 15 (`37.5%`) | 11 (`27.5%`) | 8.5 | 9 (`22.5%`) |
| **All 4 Segments Combined** | **296** | `1957–2025` | **79 (`26.7%`)** | **64 (`21.6%`)** | **153 (`51.7%`)** | **134 (`45.3%`)** | **137 (`46.3%`)** | **105 (`35.5%`)** | — | **134 (`45.3%`)** |

In upgraded SQLite View `#78 v_software_product_cohort` (`78` SQL / `79` JSON views unchanged), `is_offline_perpetual_flag = 1` marks `79/296` (`26.7%`) products and `is_sovereign_or_oss_flag = 1` marks `45/296` (`15.2%`) products (`40` `oss_local_first` + `3` `desktop_creative_os_devtools` + `2` `b2b_web_saas`). Zero cross-segment scalar scores are pooled.

### Cohort 3 Per-Segment Lifecycle & Lifespan Distributions (`n = 80`)

| Segment | Lifecycle Status | `n` | Share | Observed Lifespan Median (`min–max`, `mean` yr) |
| :--- | :--- | ---: | ---: | :---: |
| `games_drm_storefronts` | `active` | 18 | 45.0% | 21.0 (`3–41`, `20.8`) |
| `games_drm_storefronts` | `acquired` | 2 | 5.0% | 3.5 (`2–5`, `3.5`) |
| `games_drm_storefronts` | `zombie` | 3 | 7.5% | 11.0 (`8–13`, `10.7`) |
| `games_drm_storefronts` | `sunset` | 13 | 32.5% | **6.0 (`0–14`, `6.2`)** |
| `games_drm_storefronts` | `failed_bankrupt` | 4 | 10.0% | **5.0 (`0–6`, `4.0`)** |
| `oss_local_first` | `active` | 22 | 55.0% | 16.5 (`2–39`, `18.4`) |
| `oss_local_first` | `acquired` | 3 | 7.5% | 13.0 (`8–21`, `14.0`) |
| `oss_local_first` | `zombie` | 4 | 10.0% | 26.0 (`21–28`, `25.3`) |
| `oss_local_first` | `sunset` | 8 | 20.0% | **8.5 (`5–20`, `9.9`)** |
| `oss_local_first` | `failed_bankrupt` | 3 | 7.5% | **10.0 (`7–17`, `11.3`)** |

*Combined Cohort 3 (`n = 80`)*: **`40 active (50.0%)`, `5 acquired (6.3%)`, `7 zombie (8.8%)`, `21 sunset (26.3%)`, `7 failed_bankrupt (8.8%)`** — `40/80` (`50.0%`) non-active, `35/80` (`43.8%`) distressed/dead, and `28/80` (`35.0%`) strict terminal deaths.

### Release Decade & Uniform Calendar-Year `era_class` × Revocability

| Segment | Decade | Total | `active` | `acquired` | `zombie` | `sunset` | `failed_bankrupt` | `offline_perpetual` | `drm_tethered` | `cloud_revocable` |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `games_drm_storefronts` | `1980s` | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| `games_drm_storefronts` | `1990s` | 5 | 5 | 0 | 0 | 0 | 0 | 3 | 2 | 0 |
| `games_drm_storefronts` | `2000s` | 11 | 6 | 2 | 0 | 3 | 0 | 1 | 5 | 5 |
| `games_drm_storefronts` | `2010s` | 18 | 5 | 0 | 3 | 6 | 4 | 2 | 9 | 7 |
| `games_drm_storefronts` | `2020s` | 5 | 1 | 0 | 0 | 4 | 0 | 1 | 0 | 4 |
| `oss_local_first` | `1980s` | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| `oss_local_first` | `1990s` | 9 | 4 | 1 | 1 | 1 | 2 | 9 | 0 | 0 |
| `oss_local_first` | `2000s` | 17 | 6 | 1 | 3 | 6 | 1 | 16 | 1 | 0 |
| `oss_local_first` | `2010s` | 8 | 6 | 1 | 0 | 1 | 0 | 6 | 2 | 0 |
| `oss_local_first` | `2020s` | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 0 |

| Segment | `era_class` (Uniform `>= 2023`) | `offline_perpetual` | `drm_tethered` | `cloud_revocable` | Total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| `games_drm_storefronts` | `pre_ai` (`exit <= 2022`) | 0 | 5 | 4 | **9** |
| `games_drm_storefronts` | `spanning` | 6 | 12 | 9 | **27** |
| `games_drm_storefronts` | `ai_era` (`release >= 2023`) | 1 | 0 | 3 | **4** |
| `oss_local_first` | `pre_ai` (`exit <= 2022`) | 10 | 0 | 0 | **10** |
| `oss_local_first` | `spanning` | 23 | 3 | 0 | **26** |
| `oss_local_first` | `ai_era` (`release >= 2023`) | 4 | 0 | 0 | **4** |

---

## 2. Digital Storefront Closures, Always-Online Kill-Switches & DRM-Free Counterfactuals

Across `games_drm_storefronts`, **`33/40` (`82.5%`)** products are revocable (`17 drm_tethered` + `16 cloud_revocable`), while only `7/40` (`17.5%`) preserve offline perpetual ownership. Storefront closures and server shutdowns repeatedly sever consumer access even to titles initially sold at full retail price (`perpetual_owned`):

1. **Storefront & Console Marketplace Retirations**: `Games for Windows – Live` (marketplace closed `2013`, support wound down `2014`), `Desura` (`Bad Juju Games` bankruptcy `2015`), `Ouya Store` (Razer shutdown `2019`), `Nintendo 3DS & Wii U eShop` (purchases ended `Mar 2023`), `Google Stadia` (servers killed `Jan 2023` despite refunded buys), `OnLive` (insolvency `2012`, permanent shutdown `Apr 2015`), and `EA Origin` (retired `Apr 2025` forcing migration to EA app). Meanwhile, surviving console/PC storefronts (`Steam`, `Xbox Live / Game Pass`, `PlayStation Store / PS Plus`) operate under revocable license terms (`Steam Subscriber Agreement`) and expanding recurring catalog subscriptions (`Super Mario Bros.` on Switch Online `2018`, `PS Plus` tiers `2022`, `Xbox Game Pass` `2017`).
2. **Always-Online Kill-Switches & Accelerated Live-Service Mortality**: Early social/MMO closures (`Star Wars Galaxies` `2011`, `FarmVille` `2020`) gave way to rapid terminations of full-priced or F2P live services: `Overwatch (2016)` overwritten in place by `Overwatch 2` (`Oct 2022`), `Babylon's Fall` (`<12` months, `Feb 2023`), `The Crew` (mandatory servers killed `Mar 2024` with zero offline patch), `Concord` (pulled offline **two weeks** post-launch in `Sep 2024` with refunds), `MultiVersus` (`May 2025`), and `XDefiant` (`Jun 2025`). Maintenance zombies (`SimCity 2013` patched offline only after launch outrage, `Artifact` made free `2021`, `Heroes of the Storm` maintenance mode `2022`) and insolvencies (`Telltale Games` `2018`, `38 Studios` `2012`) confirm a **`42.5%` terminal death rate** and **`6.0`-year median sunset lifespan**.
3. **Within-Segment DRM-Free Counterfactuals (`n = 7` `offline_perpetual`)**: Keeping `GOG.com` (`2008`, `GOG Preservation Program`), `itch.io` (`2013`), *Doom (1993)* (GPL source release `1999`), *Myst* (`1993`), *RollerCoaster Tycoon* (`1999`, inspiring clean-room `OpenRCT2`), *The Witcher 3* (`2015`), and *Baldur's Gate 3* (`2023`) inside `games_drm_storefronts` proves DRM-free offline installers remain commercially viable even for flagship `2023` AAA releases (`Vernik, Purohit & Desai 2011`; `Sundararajan 2004`).

---

## 3. The Fork-Survival Asymmetry & Honest OSS Failure Modes

Cohort 3 refuses both corporate optimism and open-source romanticism. Open-source and local-first software still suffers real governance schisms, acquisitions, stagnation zombies, sunsets, and legal bankruptcies — **`18/40` (`45.0%`)** of `oss_local_first` rows are non-active (`11/40 = 27.5%` terminal deaths, `15/40 = 37.5%` distressed/dead). What differs structurally is **post-exit survival**:

- **Observed Fork-Survival Asymmetry**: Out of `11` terminal OSS deaths (`8 sunset` + `3 failed_bankrupt`), **`9` survived as actively maintained community/foundation forks** (`XFree86 → X.Org`, `OpenSolaris → illumos`, `TrueCrypt → VeraCrypt`, `CyanogenMod → LineageOS`, `Hudson CI → Jenkins`, `CoreOS Container Linux → Flatcar`, `CentOS Linux → Rocky Linux / AlmaLinux`, `Mandriva Linux → Mageia`, `RethinkDB → CNCF Apache-2.0`), with only `Apache Harmony` (blocked legally by Sun/Oracle's TCK license) and `Caldera OpenLinux / SCO Group` (litigation-era Ch. 11 pivot) lacking direct community continuation. Likewise, corporate acquisitions or open-core relicensing pivots triggered immediate live forks (`MySQL → MariaDB`, `Redis → Valkey`, `Terraform → OpenTofu` referenced via `opentofu-iac`), and `Blender` exited `NaN`'s `2002` bankruptcy via crowdfunded GPL liberation. By contrast, **`0/10` terminal `cloud_revocable` shutdowns** (and `0/16` total `cloud_revocable` rows) in `games_drm_storefronts` granted users source or self-hosting fork rights (`Perzanowski & Schultz 2016`; `Nyman & Lindman 2013`; `Zhou et al. 2020`).
- **Real OSS Commercial Tension & Stagnation**: Three `oss_local_first` stewards (`Redis`, `Elasticsearch`, `Docker`) are honestly coded `drm_tethered` (`7.5%`) — reflecting `2021–2024` SSPL/RSALv2 source-available pivots and Docker Desktop commercial seat gates (`Elastic` re-added `AGPLv3` in `Aug 2024`; `Redis` added `AGPLv3` in `May 2025`), while `Apache OpenOffice`, `Apache Subversion`, `Mercurial`, and `Pidgin` persist as long-lived `zombie` projects (median `26.0` yr) displaced by superior forks or walled-garden ecosystems. Local-first `ai_era` entrants (`Ollama`, `llama.cpp`, `OpenTofu`, `Valkey`, plus `Obsidian` going free-for-work in `Feb 2025`) operationalize Kleppmann et al. (`2019`) sovereignty against cloud revocability.

---

## 4. Steelmanned Counter-Evidence & Measurement Caveats

1. **Continuous Server-Ops, Anti-Cheat & Multiplayer Welfare**: Always-online games (`World of Warcraft`, `League of Legends`, `Fortnite`, `Roblox`) incur ongoing cloud compute, matchmaking, moderation, and anti-cheat engineering costs incompatible with static offline binaries; single-click patches cannot preserve massive multi-thousand-player persistent economies free of charge (`Marchand & Hennig-Thurau 2013`; `Hamari 2015`).
2. **DRM-Free Archive & Bandwidth Costs**: Even `GOG.com` and `itch.io` rely on ongoing CDN hosting and engineering maintenance to keep decades-old offline installers patched on modern OSes; offline installers protect already-downloaded bytes rather than guaranteeing indefinite re-download infrastructure.
3. **OSS Bus-Factor, Burnout & Security-Funding Fragility**: Open-source codebases avoid unilateral kill-switches only when motivated maintainers and funding exist (`O'Mahony 2003`; `Bonaccorsi & Rossi 2003`). Abrupt maintainer exits (`TrueCrypt 2014`), security-audit deficits, and tragedy-of-the-commons underinvestment leave critical OSS packages vulnerable to stagnation (`Apache OpenOffice`) or hostile cloud commoditization driving relicensing disputes (`Redis`, `Elastic`).
4. **Right-Censoring & Notability Selection Bias**: `2023–2024` `ai_era` launches (`Baldur's Gate 3`, `Concord`, `XDefiant`, `MultiVersus`, `Ollama`, `llama.cpp`, `OpenTofu`, `Valkey`) carry only `2–3` observed years (severely right-censored relative to `1985–2009` classics). Curated landmark cohorts over-index prominent successes and headline shutdowns relative to unarchived indie games or abandoned GitHub repositories. Formal Kaplan-Meier hazard estimation awaits `P10.09`.

---

## 5. Academic Notice, Handoff & Primary Sources (`src-p1005-*`)

- **Non-Investment-Advice Notice**: All game publisher, storefront, SEC CIK, and open-source/local-first analyses herein are strictly academic economic research — never investment advice.
- **Completed Ring 2C Links & Wave 3 Mechanism Status**: See [Ring 2C Master Index](./README.md) and [Entity Catalog](./product-cohort-and-ownership-events-catalog.md). `P10.06` ([monetization-and-subscription-transitions.md](./monetization-and-subscription-transitions.md)), `P10.07` ([digital-ownership-revocation-and-law.md](./digital-ownership-revocation-and-law.md), *Stop Killing Games* / `AB 2426` / `2019/770`), `P10.09` ([software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md)), and `P10.10` ([historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md)) are complete. Both linked Paper XII mechanisms were promoted strictly to **`partially_observed`** in Wave 3 (`18` `src-p10*` IDs each).
- **OpenAlex `CC0-1.0` Scholarly Corpus (`14` DOI-locked works, `4,808` cumulative citations)**: `Bonaccorsi & Rossi 2003` (`W3121915339`, `892`), `O'Mahony 2003` (`W2121424790`, `587`), `Marchand & Hennig-Thurau 2013` (`W2036412619`, `583`), `Clements & Ohashi 2005` (`W2966953171`, `460`), `Hamari 2015` (`W2093983571`, `442`), `Kleppmann et al. 2019` (`W2979846168`, `408`), `Perzanowski & Schultz 2016` (`W2399599430`, `320`), `Corts & Lederman 2008` (`W3121818261`, `282`), `Sundararajan 2004` (`W3122377642`, `260`), `Binken & Stremersch 2009` (`W2130090400`, `211`), `Nyman & Lindman 2013` (`W2155569311`, `113`), `Vernik et al. 2011` (`W3123425525`, `113`), `McDonough et al. 2010` (`W2163734762`, `77`), `Zhou et al. 2020` (`W3090035558`, `60`).
- **SEC EDGAR (`9` CIKs, `Public-Domain`), Official/GitHub/Foundation Docs (`66`), Wayback Archives (`5`) & Wikipedia MediaWiki API (`4` batches, `80` exact titles, `CC-BY-SA-4.0`)**: SHA-256 hashes and canonical URLs stored canonically in `data/observations/sources.jsonl` (`src-p1005-*`).
