# 55-Year Software Development, Deployment & Release-Cycle Compression (`1969–2026+`)

> **Ring 2C — Paper X (`P10.08`) · Epistemic Status**: `E4` Empirical Forensic Synthesis & Cross-Ring Prerequisite Audit · **Non-Investment-Advice Compliance Notice**: Strictly academic software-engineering and economic research — zero binaries, raw repo archives, copyrighted full-text snapshots, or WAF/Cloudflare bypasses, and **never investment advice** (zero trading or asset-allocation guidance).

---

## 1. Executive Verdict, Four-Construct Separation & Non-Investment-Advice Scope

Between the 1968–1970 formalization of the "software crisis" (`NATO`, Conway, Royce) and the 2022–2026+ wave of AI-assisted coding and *"vibe coding"*, software engineering compressed **accidental distribution, build, integration, and syntax-emission overhead** by three to four orders of magnitude — from multi-year boxed/CD release trains to continuous same-day web deployments and seconds-scale code generation. Yet cross-linking Paper X's longitudinal supply and cohort records (`P10.01`, `P10.02`, `v_software_product_cohort` `n = 296`) with **API pricing deflation (`P2.05`/`P2.06`)**, **code-supply and Q&A divergence (`P3.04`)**, and **randomized developer field experiments (`P4.24`)** exposes a sharp **Prototype-vs.-Production Bifurcation Paradox**:

- **Code Emission & Package Supply Exploded**: `P2.06` constant-capability inference costs fell **`681.8×–865.8×`** at `ECI >= 120` (`P2.05` `4.81×–13.13×` multi-host spreads), while GitHub public repos created rose **`2.87×–2.91×`** (`+187.2%` to `+191.2%`, `2022 → 2026`), Software Heritage blobs surged **`7.78×`** (`4.14B → 32.24B`, `2018 → 2026`), Cargo grew **`4.29×`**, Steam annual releases climbed **`3.05×`**, and Stack Overflow monthly questions collapsed **`-99.32%`** (`105,740 → 714`, `2022-10 → 2026-11`).
- **Verified Production Engineering Did Not Compress Uniformly**: Across `9` `developer_software` ecological studies (`P4.24`), `4/7` controlled confidence intervals cross zero; greenfield/enterprise autocomplete RCTs show gains (`Peng +55.8%`, `Cui +26.08%`, `n = 4,867`), whereas experienced OSS maintainers working in mature `>1M` LOC repositories suffered a **`-18.8%` slowdown** (`METR early-2025`, `95% CI [-39%, -1.6%]`) alongside a **`+38.8 pp` perception-vs.-reality gap**. SQL security accuracy dropped **`-29.0 pp`** (`Perry 2022`), `DORA 2024` observed **`-1.5%` delivery throughput / `-7.2%` stability** per `+25%` AI adoption, `GitClear 2025` Wayback git-churn telemetry flagged **`4×` growth in code clones**, and Stack Overflow's own survey saw AI trust fall from **`43.0%` (`2024`) to `33%` (`2025`)** while distrust jumped from **`30.4%` to `46%`** even as usage climbed `76% → 84%`.
- **Mature & Safety-Critical Infrastructure Deliberately Throttles Cadence**: Linux mainline stayed locked at **`4–6` releases/year** across every year `2005–2026`, Debian stable maintains a **`~2`-year release / `5`-year support lifecycle**, Apple rejects **`24.85%–27.53%`** of annual App Store submissions (`2022–2024`), and `NIST SP 800-218/218A`, `FDA` SI/AI-enabled medical devices, and `FAA AC 20-115D` (`DO-178C`) bind verification gates to human accountability.

### Strict Four-Construct Separation (`pooledReleaseCompressionScore: null`)

Popular narratives collapse unrelated measurements into a single "software is 100× faster" figure. This synthesis enforces a strict non-pooled separation across **four non-interchangeable constructs** (`pooledReleaseCompressionScore: null`):

| Construct Layer | Unit & Measurement Scope | Representative Evidence Base | Pooling Rule |
| :--- | :--- | :--- | :--- |
| **1. Distribution & Release Cadence** | Wall-clock interval between stable user-facing releases (`yr → wk → day`) | Royce/NATO/Windows boxes, Linux `9–10 wk` train, Chrome/Firefox `6 wk → 4 wk`, K8s, WaaS | Descriptive epoch bands only |
| **2. Code-Emission & Package-Supply Flow** | Gross repos, blobs, packages, extensions, apps & Q&A postings | `P3.04` GitHub/SWH/SO, `P10.01` Steam, `P10.02` Cargo/PyPI/npm/Chrome/Play | Disjoint `supply_layer` & `series_kind`; never equated to reliability |
| **3. Randomized Developer RCTs** | Controlled task completion time, throughput, or security rate (`%` / `pp`) | `P4.24` `v_ecological_ground_truth` (`n = 9`, `8` controlled arms) | Never averaged with vendor git analytics or package counts |
| **4. Observational Vendor & Survey Telemetry** | Self-reported adoption/trust, cross-sectional DORA regressions, repo churn/clones | `DORA 2024/2025`, `GitClear 2024/2025` (Wayback `id_`), `SO 2024/2025`, `Pearce 2022` | Flagged explicitly as non-RCT observational evidence |

---

## 2. 55-Year Four-Epoch Release-Cycle Compression Matrix (`1968–2026+`)

Across four distinct engineering epochs, each technological wave primarily compressed the dominant *accidental* bottleneck of the prior era — physical replication, branch integration, manual ops provisioning, and boilerplate syntax — exposing a deeper *essential* bottleneck behind it.

| Epoch | Years | Dominant Methodology & Tooling | Typical Stable Release Cadence | Primary Bottleneck Compressed | Newly Exposed Bottleneck | Anchor `src-p1008-*` Sources |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **Epoch 1 — Software Crisis, Waterfall & Physical Media** | `1968–1994` | NATO conference, Conway's Law, Waterfall/Spiral, Parnas modularity, boxed floppy/CD-ROM distribution | `1–5 yr` major boxed releases; costly field patches | Ad-hoc spaghetti code & unmodularized assembly | Requirements drift, physical duplication cost, late integration failure (`Brooks 1987`) | `conway-1968`, `royce-1970`, `parnas-1972`, `lehman-1980`, `boehm-1986`, `brooks-1987`, `cunningham-1992`, `chm-1968`, `mw-version-history-batch` |
| **Epoch 2 — Agile, Open Source, Git & CI** | `1995–2008` | Daily-build Microsoft, XP, Agile Manifesto (`2001`), OSS Bazaar, Git (`2005`), Fowler CI (`2006`) | `2–12 wk` internal sprints; `9–10 wk` Linux train; `~2 yr` Debian stable; `6 mo` Ubuntu | Big-bang integration freezes & centralized VCS contention | Release-engineering toil, manual server provisioning, branch-merge regressions | `cusumano-selby-1997`, `raymond-1998`, `beck-1999`, `agile-manifesto-*`, `highsmith-cockburn-2001`, `maccormack-2001`, `mockus-2002`, `boehm-turner-2003`, `dyba-dingsyr-2008`, `git-short-history`, `fowler-ci`, `linux-kernel-process`, `debian-releases`, `ubuntu-release-cycle` |
| **Epoch 3 — Cloud, Rapid Browsers, Containers & Continuous Delivery** | `2009–2021` | AWS EC2 (`2006`), Chrome/Firefox rapid trains (`2010–2021`), Docker `v0.1.0` (`2013`), CD (`2013`), Borg/K8s (`2016`), Google monorepo/SRE, WaaS, GitHub Actions, DORA Four Keys, SPACE (`2021`) | `4–6 wk` browser milestones; `3`/yr K8s; continuous web deploys (`10+` to thousands/day) | Ops/environment drift & manual QA/release handoffs | Rapid-release test-soak compression, alert fatigue, CI cost, developer review bandwidth | `aws-ec2-beta-2006`, `chrome-6week-2010`, `chrome-4week-2021`, `mozilla-rapid-2011`, `mozilla-4week-2019`, `mozilla-release-process`, `docker-0-1-0-2013`, `fowler-cd`, `burns-2016`, `savor-2016`, `potvin-levenberg-2016`, `shahin-2017`, `sadowski-2018`, `msft-waas`, `google-sre-releng`, `github-actions`, `dora-four-keys`, `forsgren-2021` |
| **Epoch 4 — AI-Assisted Coding & Vibe-Coding Cycles** | `2022–2026+` | LLM autocomplete, agentic coding tools, SWE-bench harnesses, *"vibe coding"* prototyping (`2025`) | Seconds–minutes for code/prototype emission; hours–weeks for reviewed production changes | Boilerplate syntax, API lookup, greenfield `0→1` scaffolding | Code review, security assurance, clone/churn tech debt, brownfield context & accountability (`blk/verification-gap`) | `vaithilingam-2022`, `bird-2022`, `barke-2023`, `yetistiren-2023`, `dakhel-2023`, `sandoval-2023`, `liang-2024`, `ziegler-2024`, `jimenez-2024`, `del-rio-chanona-2024`, `dora-2024/2025`, `wb-gitclear-2024/2025`, `willison-2025`, `so-survey-2024/2025`, `ge-2025-vibe-survey` |

Key primary-source milestones verified inside cached payloads:
- **1968–1970 Foundations**: Melvin Conway's April 1968 *Datamation* essay (`22,858` visible chars) established the organizational-communication isomorphism. Winston Royce's August 1970 IEEE WESCON PDF (`%PDF-`, `439 KB`) — routinely mischaracterized as endorsing pure rigid linear execution — explicitly warned that a single-pass sequence *"is risky and invites failure"* and called for *"do it twice"* prototypes and customer feedback loops. Note: `chm-1968` (`8,568` visible chars) anchors Dijkstra's *GO TO considered harmful*, CICS, Apollo AGC, IBM's 8-inch floppy, and Douglas Engelbart's *Mother of All Demos*; the 1968 NATO Garmisch conference is anchored directly via MediaWiki `NATO_Software_Engineering_Conferences` (`pageid=51726020`).
- **2010–2021 Browser Rapid-Release Shift**: Google Chrome announced cutting its stable cycle in half to **6 weeks** on July 22, 2010, then shortened further to **4 weeks** starting Chrome 94 in Q3 2021 (explicitly adding an *Extended Stable* enterprise option at 8 weeks because enterprises need slower churn). Mozilla shifted Firefox to rapid releases on April 13, 2011 and to a **4-week cycle** on September 17, 2019.
- **Deliberate Infrastructure & Regulated Ceilings**: The Linux kernel maintains a disciplined two-week merge window followed by release candidates (`4–6` mainline releases/year across `2005–2026`); Debian `13 (trixie)` shipped `2025-08-09` with a `5`-year lifecycle (`3` years full support + `2` years LTS, extending to `2035-06-30` ELTS); Kubernetes maintains `3` concurrent minor branches (`1.36–1.38`) with ~`1` year of patch support per minor release.

---

## 3. Cross-Ring Prerequisite Integration (`P2.05`/`P2.06`, `P3.04`, `P10.02`, `P10.01`)

All metrics below are queried directly from canonical `dist/ai-research.sqlite` (zero cross-ring scalar pooling; `P2.05`, `P2.06`, `P3.04`, `P10.01`, and `P10.02` tables remain byte-untouched):

### A. Inference Cost Collapse (`P2.05` & `P2.06` — `pricing_perf`, `n = 2,893`, `2,598` `llm_api_token`)

| Prerequisite | Metric / Window | Live SQLite Value | Implication for Release/Code Cost |
| :--- | :--- | :--- | :--- |
| **`P2.06`** (`find-cost-constant-capability-deflation-2023-2026`) | Fixed capability `ECI >= 120` blended 3:1 paid API cost | `$37.50 → $0.055/M` major clouds (**`681.8×`**); `$0.0433/M` all-host (**`865.8×`**) | Drives marginal token emission toward near-zero unit cost |
| **`P2.06`** | Fixed capability `ECI >= 140` / `>= 160` | `477.3×` (`606.1×` all-host) at `>= 140`; `337.5×` (`548.8×` in `9` mos) at `>= 160` | Enables multi-turn agentic retry loops economically |
| **`P2.05`** (`find-open-weight-multi-host-price-dispersion-2026`) | Identical open-weight checkpoint host price spread (`2026-12-24`) | `4.81×–13.13×` (`deepseek-v4.1-flash-1214`: `$0.04–$0.525/M`; `gpt-oss-120b`: `6.41×`; `glm-5.3`: `4.81×`) | Open-weight commoditization sustains floor pressure |
| **`pricing_perf` raw floor** (`> 0`, non-sentinel) | Minimum observed `blended_3to1_usd` by year | `2023`: `$1.25/M` (`n=15`; `2023-09-30` `gpt-3.5-turbo` `$1.625/M`) → `2024`: `$0.08/M` → `2025`: `$0.015/M` → `2026`: `$0.02/M` (`n=1,855`) | Raw floor (non-capability-adjusted) fell `~62.5×–83×` |

### B. Two-Sided Code Squeeze & Registry Supply Explosion (`P3.04`, `P10.02`, `P10.01`)

| Registry / Channel | Metric & Exact Span | Start Value | End Value | Ratio / Delta | Caveat / Wedge |
| :--- | :--- | ---: | ---: | ---: | :--- |
| **GitHub (`P3.04` `sociology_indicators`)** | `public_code_repos_created` (`2022 → 2026`) | `33,305,328` | `95,654,970` | **`2.87×` (`+187.2%`)** | `Q4 2026` alone = `28.05M` |
| **GitHub (`P10.02` `supply_series`)** | `github_public_repos_created_annual` (`2022 → 2026`) | `33,291,381` | `96,943,074` | **`2.91×` (`+191.2%`)** | Quarter-split avoiding `incomplete_results` |
| **Software Heritage (`P10.02`)** | `swh_archived_origins_stock` (`2018 → 2026`) | `81,655,813` | `469,350,266` | **`5.75×`** | `2022` CDX snapshot honestly absent |
| **Software Heritage (`P10.02`)** | `swh_archived_unique_source_files_stock` (`2018 → 2026`) | `4,142,962,990` | `32,244,505,708` | **`7.78×`** | Unique content-addressed Merkle blobs |
| **Cargo (`P10.02`)** | `cargo_active_crates_stock` (`2022 → 2026`) | `100,623` | `431,564` | **`4.29×`** | `+216,925` net-new in `2026`; `ecosyste.ms` `-3.64%` lag |
| **PyPI (`P10.02`)** | `pypi_active_projects_stock` (`2022 → 2026`) | `425,139` | `956,933` | **`2.25×`** | `10.38M` releases; `ecosyste.ms` `+6.52%` wedge |
| **npm (`P10.02`)** | `npm_active_packages_stock` (`2022 → 2026`) | `2,229,074` | `4,793,766` | **`2.15×`** | `ecosyste.ms` `6,291,517` = **`+31.24%` unpublished/spam wedge** |
| **Stack Overflow (`P3.04`)** | `human_qa_questions_count` (`2022-10 → 2026-11`) | `105,740` | `714` | **`-99.32%`** | `2022` `1,334,537` vs `2026` `11`-mo `20,157` (`P3.04` YTD `20,826`); GH/SO ratio shifted **`24.96 → 4,745.50` (`190.2×`)** |
| **Steam (`P10.01`)** | `steam_gamalytic_games_released_annual` (`2006 → 2022 → 2026`) | `54` (`2006`; `3` in `2004`) | `34,858` (`11,427` in `2022`) | **`3.05×`** (`2022→2026`) | `2026` median lifetime rev **`$642`**; `54.86% < $1k`, `30.53% < 100` copies |
| **Chrome Web Store (`P10.02`)** | `chrome_web_store_extensions_stock` (`2024 → 2026`) | `138,186` | `333,263` | **`2.41×`** | `80% < 100` users; `58%` unrated |
| **Debian Stable (`P10.02`, control)** | `debian_stable_binary_packages_stock` (`1995 → 2025`) | `256` | `69,830` | `~2`-yr cadence | Human-curated packaging |
| **Linux Kernel (`P10.02`, control)** | `linux_kernel_mainline_releases_annual` (`2005–2026`) | `4` (`2005`) | `4` (`2026`) | **`4–6`/yr** every yr | Mean `4.55`/yr (`1991–2026`, `n = 31` yrs) |
| **Apple App Store (`P10.02`, gate)** | Reviewed vs. rejected (`2022–2024` E1 PDFs) | `6.10M / 1.68M` (`27.53%`) | `7.77M / 1.93M` (`24.85%`) | **`24.85%–27.53%`** | Human+automated gatekeeping slows unfiltered inflow |

*(Note: `P10.01` Steam early baseline reconciliation — `2003: 1`, `2004: 3`, `2005: 2`, `2006: 54`, `2007: 70`, `2008: 120`.)*

---

## 4. `P4.24` Developer RCTs, DORA Instability, GitClear Churn & Vibe-Coding Boundary

### A. Complete `v_ecological_ground_truth` `developer_software` Pillar (`n = 9`, `P4.24`)

Sign convention in canonical SQLite: `+` = speedup / throughput gain; `-` = slowdown / security degradation. Never pool across designs, greenfield vs. brownfield repos, or model-vs.-no-AI vs. model-vs.-model controls.

| `study_id` | Published | Design | `n` | Control | Effect (`%` / `pp`) | 95% CI | Crosses `0`? | Context / Caveat |
| :--- | :---: | :--- | ---: | :--- | ---: | :---: | :---: | :--- |
| `study-perry-2023-ai-insecure-code-sql-rct` | `2022-11-07` | `rct_lab_controlled` | `47` | Human std | **`-29.0 pp`** | — | — | SQL task insecure rate `36%` vs `7%`; higher self-confidence |
| `study-peng-2023-github-copilot-http-rct` | `2023-02-13` | `rct_lab_controlled` | `95` | Human std | **`+55.8%`** | `[21%, 89%]` | No | Greenfield JS HTTP server (Upwork working paper) |
| `study-paradis-2024-google-enterprise-swe-rct` | `2024-10-16` | `rct_lab_controlled` | `96` | Human std | `+21.0%` | `[-3%, +39.95%]` | **Yes** | Google SWEs; Model 2 covariate-adjusted `p >= 0.05` |
| `study-dora-2024-genai-delivery-audit` | `2024-10-23` | `observational_enterprise_audit` | — | None | `null` (`-1.5% / -7.2%` note) | — | — | Per `+25%` AI adoption: `-1.5%` throughput, `-7.2%` stability |
| `study-metr-early-2025-oss-dev-rct` | `2025-07-10` | `rct_field_experiment` | `246` | Human std | **`-18.8%`** | `[-39%, -1.6%]` | No | Mature `>1M` LOC OSS; **`+38.8 pp` perception gap** (`+20%` believed) |
| `study-metr-late-2025-oss-dev-rct-returning` | `2026-02-24` | `rct_field_experiment` | `10` | Human std | `+18.0%` | `[-9%, +38%]` | **Yes** | Returning maintainers; `30–50%` task withholding, design retired |
| `study-metr-late-2025-oss-dev-rct-new` | `2026-02-24` | `rct_field_experiment` | `47` | Human std | `+4.0%` | `[-9%, +15%]` | **Yes** | Newly recruited devs, `143` repos; selection bias caveat |
| `study-cui-2026-copilot-multi-firm-field-rct` | `2026-02-27` | `rct_field_experiment` | `4,867` | Human std | **`+26.08%`** | `[5.89%, 46.27%]` | No | *Management Science* (Microsoft/Accenture/F100); larger junior gains |
| `study-metr-nov-2026-fixed-research-task-pilot` | `2026-11-30` | `rct_lab_controlled` | `14` | Prior AI | `+80.0%` | `[-2%, +270%]` | **Yes** | Fable 5 vs. Opus 4.6 head-to-head pilot (not AI vs. no-AI) |

*(Prose cross-reference to `P4.24`/`P4.26` security audit: `Pearce et al. 2022`, `arXiv:2108.09293`, `E4`, `n = 1,689` Copilot-generated programs, `~40%` containing raw CWE-class vulnerabilities.)*

### B. Observational Vendor, Churn & Developer-Trust Telemetry (Strictly Non-RCT)

- **DORA `2024` & `2025` (`CC-BY-4.0`, cached primary pages)**: `DORA 2024` reported that a `+25%` increase in AI adoption correlated with a **`-1.5%` dip in delivery throughput** and **`-7.2%` decline in delivery stability**, attributing the drag to larger batch sizes slowing code review. `DORA 2025` (*State of AI-Assisted Software Development*) reframed AI explicitly as an **"amplifier, magnifying an organization's existing strengths and weaknesses"** — meaning deployment acceleration pays off only where automated testing, small batches, and platform guardrails already exist.
- **GitClear `2024` & `2025` (Cloudflare-`403` live → grounded via Wayback `id_`, zero bypass)**: Strictly observational vendor git-analytics — *not* randomized experiments. `GitClear 2024` (`>150M` changed LOC, 4 yrs) reported rising short-term churn and declining code reuse; `GitClear 2025` (`211M` changed LOC, `2020–2024`, repos owned by Google, Microsoft, Meta, and enterprise C-Corps) reported **`4×` growth in code clones** and *"copy/paste" exceeding "moved" (refactored/reused) code for the first time in the dataset*.
- **Stack Overflow Developer Surveys (`ODbL-1.0`, cached `2024` vs. `2025` HTML)**:

| Metric (All Respondents) | SO `2024` (`2024-07-24`) | SO `2025` (`2025-07-29`) | YoY Shift |
| :--- | ---: | ---: | ---: |
| Using or planning to use AI tools | `76%` (`63%` prof. using) | **`84%`** (`51%` prof. daily) | **`+8 pp`** |
| Favorable / Very favorable stance | `71.9%` (`48.3% + 23.6%`) | `59.7%` (`36.8% + 22.9%`) | **`-12.2 pp`** |
| Trust accuracy (highly + somewhat) | `43.0%` (`2.7% + 40.3%`) | **`33%`** (`3%` highly) | **`-10.0 pp`** |
| Distrust accuracy (somewhat + highly) | `30.4%` (`22.5% + 7.9%`) | **`46%`** (exp. devs `20%` highly distrust vs `2.6%` highly trust) | **`+15.6 pp`** |

### C. Separating *"Vibe Coding"* from Verified Production Engineering

As Simon Willison documented on March 19, 2025 (analyzing Andrej Karpathy's February 6, 2025 framing; the `x.com` Wayback capture itself is a `vis=0` SPA shell and is intentionally excluded) and Ge, Mei, & Duan (`2025`, OpenAlex `W4415270339`) surveyed systematically: **vibe coding** (accepting LLM-generated code without inspecting or owning the implementation) compresses **`0 → 1` personal prototypes, scripts, and throwaway demos** dramatically, but is *categorically distinct* from reviewed, tested, auditable production software engineering (`Bacchelli & Bird 2013`, `Sadowski et al. 2018`, `Rigby & Bird 2013`). Collapsing prototype emission with production reliability mistakes the removal of *typing friction* for the removal of *verification complexity*.

---

## 5. Live `v_software_product_cohort` (`n = 296`) Distribution-Era Succession & Right-Censoring Control

Raw mean dead lifespans (`failure_or_exit_year - release_year` across `n = 105` `failed_bankrupt` + `sunset` products) fall monotonically across successive distribution eras — **but must NOT be interpreted as causal compression without hazard/right-censoring adjustment (`P10.09`)**:

| Initial Distribution Model | `n` | Active | Acquired | Zombie | Dead (`failed_bankrupt`/`sunset`) | Raw Avg Dead Lifespan (yr) | Right-Censoring Risk |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `mainframe_bundled` | `19` | `10` | `0` | `2` | `7` | **`14.86`** | Low (pre-1985 launches) |
| `physical_media_floppy_cd` | `70` | `30` | `4` | `9` | `27` | **`12.81`** | Low |
| `digital_download_perpetual` | `20` | `9` | `5` | `0` | `6` | **`12.17`** | Low–Moderate |
| `local_first_sovereign` | `7` | `5` | `1` | `0` | `1` | `10.00` | Small `n=1` dead |
| `open_source_package` | `35` | `18` | `3` | `4` | `10` | `9.10` | Moderate |
| `web_saas` | `66` | `25` | `5` | `8` | `28` | `8.82` | Moderate |
| `digital_game_storefront` | `19` | `8` | `0` | `2` | `9` | `5.78` | Moderate–High |
| `mobile_app_store` | `25` | `7` | `3` | `3` | `12` | `5.67` | Moderate–High |
| `ai_native_agent` | `31` | `20` | `4` | `2` | `5` | **`1.80`** | **Extreme** (`2022–2025` max obs `<= 4 yr`) |
| `desktop_subscription` | `4` | `2` | `0` | `2` | `0` | `null` | `0` terminal deaths |

**`is_ai_native_2022_plus_flag = 1` Breakdown (`n = 32`: `20` active, `6` dead [`5` sunset + `1` failed_bankrupt], `4` acquired, `2` zombie)**:
- `2022` (`n = 9`): `4` active, `2` sunset, `1` failed_bankrupt, `1` acquired, `1` zombie.
- `2023` (`n = 11`): `8` active, `1` sunset, `2` acquired.
- `2024` (`n = 10`): `6` active, `2` sunset, `1` acquired, `1` zombie.
- `2025` (`n = 2`): `2` active.

Because a product launched in `2023` that dies by `2026` can *only* register a dead lifespan `<= 3` years, comparing `1.80 yr` directly against `12.81 yr` mixes true fast-fail churn with mathematical **right-censoring truncation**. Formal segment- and era-stratified Kaplan-Meier survival curves and Cox hazard ratios are deferred cleanly to **`P10.09`**.

---

## 6. Six-Pillar Steelmanned Counter-Evidence

1. **Brooks's Essential Complexity & Verification Wall (`blk/verification-gap`)**: Frederick Brooks (`1987`) separated *accidental* complexity (build tooling, syntax, distribution) from *essential* complexity (specification, invariant design, conceptual integrity). Every compression wave (`Agile`, `CI/CD`, `LLMs`) attacked accidental friction while `METR early-2025` (`-18.8%` mature OSS), `DORA 2024` (`-7.2%` stability), and `SO 2025` (`46%` distrust) demonstrate that verification and comprehension remain binding constraints.
2. **Rapid-Release Defect, Soak & Integration-Delay Trade-Offs**: Empirical browser studies (`Khomh et al. 2012/2014`, `Mäntylä et al. 2014`, `da Costa et al. 2017`) show that compressing Firefox from multi-year releases to `6`-week trains shifted defect discovery timing, compressed testing soak windows, and did *not* uniformly eliminate post-release regressions or integration delays for addressed issues.
3. **Safety-Critical & Mature-Infrastructure Deliberate Cadence Throttling**: Faster is not strictly dominant. Mature foundational software and regulated domains deliberately *throttle* release cadence to protect uptime, auditability, and human safety: Linux (`4–6`/yr across `2005–2026`), Debian (`~2` yr stable / `5` yr LTS), Apple App Store (`24.85%–27.53%` rejections), `NIST SP 800-218` (`SSDF 1.1`) & `SP 800-218A` (GenAI profile), `FDA` SI/AI-enabled medical devices (`PCCP` & lifecycle controls; live 2026 FDA page rebrands terminology to *"super intelligence (SI, formerly known as artificial intelligence or AI)"*), and `FAA AC 20-115D` (`DO-178C` airborne software assurance PDF, `511 KB`).
4. **Genuine Welfare & Experimental-Option Gains of Lower Launch Friction**: Lower build/deploy cost is *not* purely slop or churn. Prose cross-references to canonical economics (`Kerr, Nanda, & Rhodes-Kropf 2014`, OpenAlex `W2400126264`; `Ewens, Nanda, & Rhodes-Kropf 2018`, `W3121236930`) show how falling experimentation costs expand option value for early ventures; `Savor et al. (2016)` documented viable continuous deployment at Facebook and OANDA without runaway failure rates; `Peng et al. (2023)` (`+55.8%`) and `Cui et al. (2026)` (`+26.08%`, `n = 4,867`, larger junior uplift) document real task-throughput gains under well-specified or scaffolded workflows.
5. **Observational Telemetry, Spam-Repo & Right-Censoring Confounders**: Mining raw GitHub/registry counts suffers severe construct noise (`Kalliamvakou et al. 2014`, `Munaiah et al. 2017`): toy/homework/bot/fork repositories and `npm`'s **`+31.24%` unpublished/spam wedge** inflate gross emission dramatically. `GitClear 2024/2025` and `DORA 2024/2025` lack randomized controls, `METR late-2025` faced `30–50%` task withholding, and `v_software_product_cohort`'s `1.80 yr` `ai_native_agent` dead lifespan suffers acute right-censoring.
6. **`0 → 1` Greenfield Prototype vs. Brownfield Production Bifurcation**: Qualitative/HCI studies (`Barke et al. 2023`, `Liang et al. 2024`, `Vaithilingam et al. 2022`, `Dakhel et al. 2023`, `Willison 2025`) distinguish *acceleration mode* (fast prototyping/scaffolding where errors are cheap and immediately visible) from *exploration/maintenance mode* (subtle invariants across legacy systems where plausible-but-wrong output increases cognitive review load and technical debt — `Cunningham 1992`, `Kruchten et al. 2012`).

---

## 7. Bidirectional Falsification Matrix

| Hypothesis Direction | Quantitative Threshold / Observable Trigger | Window | Data Instrument |
| :--- | :--- | :---: | :--- |
| **Confirms Genuine End-to-End Production Compression (Bull Case)** | `>= 3` independent pre-registered field RCTs on mature `>500k` LOC production repos show `>= +30%` task speedup (`95% CI` strictly `> 0`) **with** non-increasing post-merge defect/CVE escape rates and `>= 10 pp` narrowing of developer trust deficit (`SO` trust `> 43%`) | `2027–2030` | Pre-registered RCTs + `DORA` + `SO` + CVE telemetry |
| **Confirms Prototype-vs.-Production Bifurcation / Verification Wall (Bear / Null Case)** | `>= 50%` of mature-repo field RCTs show CI crossing `0` or net slowdown, `npm`/GitHub spam wedges remain `>= 25%`, `DORA` stability penalties persist without platform guardrails, and safety-critical/kernel cadences stay `<= 6` major releases/yr | `2027–2030` | `P4.24` / `P10.02` updates + `NIST`/`FDA`/`FAA` rules |
| **Falsifies Cohort Dead-Lifespan Compression Reading** | Kaplan-Meier / Mantel-Byar hazard adjustment (`P10.09`) shows `2022–2025` `ai_native_agent` `3`-year survival matches or exceeds `2010–2019` `mobile_app_store` / `web_saas` cohorts once right-censoring is controlled | `P10.09` | `bun run analyze:software-history` |

---

## 8. `90`-Source Provenance Summary, Deviations & Downstream Handoffs

- **Canonical `src-p1008-*` Provenance (`Adapter #78`, `providers.yaml` `#80`)**: **`90/90` HTTP `200`, SHA-256 verified, non-colliding (`dup_urls = 4` exact), non-bare-root (`pathname !== '/'`), non-SPA sources** — post-Wave 2 `phase10-cards.ts`: **`90/90` `structured_digest_only` local digests under `content/sources/digests/p1008-*.md`** (within **`3,583/3,583 = 100.0%` global local `.md` coverage**):
  - **`52 / 54`** scholarly papers OpenAlex `CC0-1.0` cited (`1972-12-01` to `2025-10-14`; exact live SQLite sum **`58,920`** citations, mean **`1,133.1`**; Conway 1968 & Royce 1970 honestly `null`).
  - **`2`** direct official PDFs (`%PDF-` verified): Royce `1970` WESCON (`royce1970.pdf`) and **FAA `AC 20-115D`** (`AC_20-115D.pdf`, `511,369`B).
  - **`2`** Wayback `id_` captures for Cloudflare-`403` `gitclear.com` (`2024`/`2025`; live `gitclear.com` banned by Pass `4bz`).
  - **`2`** MediaWiki API `CC-BY-SA-4.0` batches (`12/12` full non-redirect articles; `Google_Chrome` and `Adobe_Photoshop` replace missing/redirect version-history titles).
  - **`32`** primary engineering, release-cadence, `DORA`, `Stack Overflow`, `NIST`, and `FDA` documents.
- **Transparent Tick 2 Content-Audit Deviations From Tick 1 `plan.md`** (caught by reading cached payload bodies directly):
  1. `src-p1008-doc-docker-0-1-0-2013`: `docker.com/blog/docker-0-1-0-released/` silently `301`-redirected to generic `/blog/` index → replaced with official `https://github.com/moby/moby/releases/tag/v0.1.0` (`Apache-2.0`, `HTTP 200`).
  2. `src-p1008-pdf-faa-ac20-115d-do178c`: FAA `documentID/1021863` returned HTTP `200` soft-404 (*"Document information is not available"*) → replaced with official direct PDF `https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_20-115D.pdf` (`Public-Domain`, `%PDF-1.5`).
  3. All `4` `dora.dev` pages declare **`CC BY 4.0`** (`CC-BY-4.0`) in their live footer (updated from `CC-BY-NC-SA-4.0`).
  4. `src-p1008-doc-chm-1968-software-crisis` title updated to accurately reflect page contents (*Dijkstra GO TO, CICS, Apollo AGC, Floppy & NLS Demo*); NATO 1968 is anchored in MediaWiki Batch 2.
- **Excluded Already-Canonical URLs (`13`, prose cross-reference only)** and **Banned Wrong-Paper DOI Traps (`4`)**: Enforced mechanically in `packages/pipeline/test/software-release-cycles.test.ts` (`data.sec.gov/api/xbrl/companyfacts/` reserved for `P11.01`, `x.com` `vis=0` Wayback SPA shell excluded, expired-TLS `homepages.cs.ncl.ac.uk` excluded).
- **Completed Ring 2C Links & Downstream Handoffs**:
  - **Master Index & Entity Catalog**: [Ring 2C Master Index](./README.md) · [Product Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md)
  - **`P10.09` (Complete)**: [software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md) (`software-history.ts`) stratifies Kaplan-Meier survival & hazard ratios across `launch_epoch`, `initial_ownership_regime`, and `is_ai_native_2022_plus_flag`.
  - **`P10.10` (Complete)**: [historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md) calibrates `L5`; Wave 3 promoted both `mech-marginal-code-collapse-saas-oversupply-loop` and `mech-digital-ownership-erosion-sovereign-software-backlash` strictly to **`partially_observed`** (`18` `src-p10*` IDs each).
  - **`P11.04`**: Test enterprise *build-vs.-buy* substitution claims against the prototype-vs.-production verification wall documented here.
  - **`P12.11`**: Generate Paper X statistical figures directly from SQLite Views `#77–#80` and `pricing_perf`/`sociology_indicators`/`v_ecological_ground_truth`.

---

## 9. References (`src-p1008-*`, Wave 2 `structured_digest_only` Digests, `n = 90`)

| # | `source_id` | Kind | License | Published | Cites | Title | URL |
| :---: | :--- | :--- | :--- | :---: | ---: | :--- | :--- |
| 1 | `src-p1008-oa-parnas-1972-modules` | `paper` | `CC0-1.0` | `1972-12-01` | 5,952 | On the criteria to be used in decomposing systems into modules | [link](https://api.openalex.org/works/W2134119432) |
| 2 | `src-p1008-oa-lehman-1980-evolution` | `paper` | `CC0-1.0` | `1980-01-01` | 1,763 | Programs, life cycles, and laws of software evolution | [link](https://api.openalex.org/works/W2045749853) |
| 3 | `src-p1008-oa-boehm-1986-spiral` | `paper` | `CC0-1.0` | `1986-08-01` | 4,498 | A spiral model of software development and enhancement | [link](https://api.openalex.org/works/W1690037246) |
| 4 | `src-p1008-oa-brooks-1987-silver-bullet` | `paper` | `CC0-1.0` | `1987-04-01` | 4,238 | No Silver Bullet Essence and Accidents of Software Engineering | [link](https://api.openalex.org/works/W2154774499) |
| 5 | `src-p1008-oa-cunningham-1992-techdebt` | `paper` | `CC0-1.0` | `1992-12-01` | 945 | The WyCash portfolio management system | [link](https://api.openalex.org/works/W2998678832) |
| 6 | `src-p1008-oa-cusumano-selby-1997-msft` | `paper` | `CC0-1.0` | `1997-06-01` | 254 | How Microsoft builds software | [link](https://api.openalex.org/works/W2000688144) |
| 7 | `src-p1008-oa-raymond-1998-bazaar` | `paper` | `CC0-1.0` | `1998-03-02` | 2,624 | The cathedral and the bazaar | [link](https://api.openalex.org/works/W2041114254) |
| 8 | `src-p1008-oa-beck-1999-xp` | `paper` | `CC0-1.0` | `1999-01-01` | 1,385 | Embracing change with extreme programming | [link](https://api.openalex.org/works/W2113848838) |
| 9 | `src-p1008-oa-highsmith-cockburn-2001-agile` | `paper` | `CC0-1.0` | `2001-01-01` | 1,871 | Agile software development: the business of innovation | [link](https://api.openalex.org/works/W2143322095) |
| 10 | `src-p1008-oa-maccormack-2001-internet-time` | `paper` | `CC0-1.0` | `2001-01-01` | 741 | Developing Products on “Internet Time”: The Anatomy of a Flexible Development Process | [link](https://api.openalex.org/works/W2095581280) |
| 11 | `src-p1008-oa-mockus-2002-apache-mozilla` | `paper` | `CC0-1.0` | `2002-07-01` | 2,054 | Two case studies of open source software development: Apache and Mozilla | [link](https://api.openalex.org/works/W2107294940) |
| 12 | `src-p1008-oa-mockus-weiss-2000-change-risk` | `paper` | `CC0-1.0` | `2002-08-28` | 520 | Predicting risk of software changes | [link](https://api.openalex.org/works/W2007705030) |
| 13 | `src-p1008-oa-larman-basili-2003-iterative` | `paper` | `CC0-1.0` | `2003-06-01` | 1,851 | Iterative and incremental developments. a brief history | [link](https://api.openalex.org/works/W2131399871) |
| 14 | `src-p1008-oa-boehm-turner-2003-balance` | `paper` | `CC0-1.0` | `2003-06-01` | 569 | Using risk to balance agile and plan- driven methods | [link](https://api.openalex.org/works/W2121394299) |
| 15 | `src-p1008-oa-nagappan-ball-2005-churn` | `paper` | `CC0-1.0` | `2005-01-01` | 879 | Use of relative code churn measures to predict system defect density | [link](https://api.openalex.org/works/W2100945416) |
| 16 | `src-p1008-oa-begel-nagappan-2007-agile` | `paper` | `CC0-1.0` | `2007-09-01` | 320 | Usage and Perceptions of Agile Software Development in an Industrial Context: An Exploratory Study | [link](https://api.openalex.org/works/W2119786457) |
| 17 | `src-p1008-oa-dyba-dingsyr-2008-agile-sr` | `paper` | `CC0-1.0` | `2008-03-18` | 3,911 | Empirical studies of agile software development: A systematic review | [link](https://api.openalex.org/works/W2168811232) |
| 18 | `src-p1008-oa-petersen-2009-waterfall` | `paper` | `CC0-1.0` | `2009-01-01` | 441 | The Waterfall Model in Large-Scale Development | [link](https://api.openalex.org/works/W2166394932) |
| 19 | `src-p1008-oa-khomh-2012-rapid-firefox` | `paper` | `CC0-1.0` | `2012-06-01` | 196 | Do faster releases improve software quality? An empirical case study of Mozilla Firefox | [link](https://api.openalex.org/works/W3146101397) |
| 20 | `src-p1008-oa-kruchten-2012-techdebt` | `paper` | `CC0-1.0` | `2012-10-22` | 1,192 | Technical Debt: From Metaphor to Theory and Practice | [link](https://api.openalex.org/works/W1965658570) |
| 21 | `src-p1008-oa-bacchelli-bird-2013-review` | `paper` | `CC0-1.0` | `2013-05-01` | 1,223 | Expectations, outcomes, and challenges of modern code review | [link](https://api.openalex.org/works/W4235786747) |
| 22 | `src-p1008-oa-rigby-bird-2013-peer-review` | `paper` | `CC0-1.0` | `2013-08-18` | 491 | Convergent contemporary software peer review practices | [link](https://api.openalex.org/works/W2148854374) |
| 23 | `src-p1008-oa-kalliamvakou-2014-gh-perils` | `paper` | `CC0-1.0` | `2014-05-31` | 1,155 | The promises and perils of mining GitHub | [link](https://api.openalex.org/works/W2140952846) |
| 24 | `src-p1008-oa-khomh-2014-rapid-emse` | `paper` | `CC0-1.0` | `2014-05-31` | 86 | Understanding the impact of rapid releases on software quality: The case of firefox | [link](https://api.openalex.org/works/W1493296086) |
| 25 | `src-p1008-oa-mantyla-2014-rapid-testing` | `paper` | `CC0-1.0` | `2014-10-29` | 154 | On rapid releases and software testing: a case study and a semi-systematic literature review | [link](https://api.openalex.org/works/W2026170849) |
| 26 | `src-p1008-oa-rahman-rigby-2015-linux-chrome` | `paper` | `CC0-1.0` | `2015-01-12` | 32 | Release Stabilization on Linux and Chrome | [link](https://api.openalex.org/works/W2089372337) |
| 27 | `src-p1008-oa-serrador-pinto-2015-agile` | `paper` | `CC0-1.0` | `2015-03-12` | 1,713 | Does Agile work? — A quantitative analysis of agile project success | [link](https://api.openalex.org/works/W2051526268) |
| 28 | `src-p1008-oa-fitzgerald-stol-2015-cse` | `paper` | `CC0-1.0` | `2015-07-05` | 1,172 | Continuous software engineering: A roadmap and agenda | [link](https://api.openalex.org/works/W806202468) |
| 29 | `src-p1008-oa-vasilescu-2015-ci-github` | `paper` | `CC0-1.0` | `2015-08-30` | 603 | Quality and productivity outcomes relating to continuous integration in GitHub | [link](https://api.openalex.org/works/W2040915209) |
| 30 | `src-p1008-oa-adams-mcintosh-2016-releng` | `paper` | `CC0-1.0` | `2016-03-01` | 153 | Modern Release Engineering in a Nutshell -- Why Researchers Should Care | [link](https://api.openalex.org/works/W2408634597) |
| 31 | `src-p1008-oa-burns-2016-borg-omega-k8s` | `paper` | `CC0-1.0` | `2016-04-26` | 1,353 | Borg, Omega, and Kubernetes | [link](https://api.openalex.org/works/W2290712622) |
| 32 | `src-p1008-oa-savor-2016-fb-oanda-cd` | `paper` | `CC0-1.0` | `2016-05-14` | 222 | Continuous deployment at Facebook and OANDA | [link](https://api.openalex.org/works/W2406372219) |
| 33 | `src-p1008-oa-potvin-levenberg-2016-monorepo` | `paper` | `CC0-1.0` | `2016-06-24` | 250 | Why Google stores billions of lines of code in a single repository | [link](https://api.openalex.org/works/W2469513535) |
| 34 | `src-p1008-oa-hilton-2016-ci-oss` | `paper` | `CC0-1.0` | `2016-08-25` | 627 | Usage, costs, and benefits of continuous integration in open-source projects | [link](https://api.openalex.org/works/W2347053969) |
| 35 | `src-p1008-oa-shahin-2017-cicd-sr` | `paper` | `CC0-1.0` | `2017-01-01` | 1,408 | Continuous Integration, Delivery and Deployment: A Systematic Review on Approaches, Tools, Challenges and Practices | [link](https://api.openalex.org/works/W2603119212) |
| 36 | `src-p1008-oa-munaiah-2017-curating-gh` | `paper` | `CC0-1.0` | `2017-04-18` | 536 | Curating GitHub for engineered software projects | [link](https://api.openalex.org/works/W2559885217) |
| 37 | `src-p1008-oa-dacosta-2017-rapid-delay` | `paper` | `CC0-1.0` | `2017-11-04` | 37 | The impact of rapid release cycles on the integration delay of fixed issues | [link](https://api.openalex.org/works/W2765995407) |
| 38 | `src-p1008-oa-sadowski-2018-google-review` | `paper` | `CC0-1.0` | `2018-05-27` | 603 | Modern code review: a case study at google | [link](https://api.openalex.org/works/W2808429234) |
| 39 | `src-p1008-oa-leite-2019-devops-survey` | `paper` | `CC0-1.0` | `2019-11-14` | 821 | A Survey of DevOps Concepts and Challenges | [link](https://api.openalex.org/works/W2986642681) |
| 40 | `src-p1008-oa-forsgren-2021-space` | `paper` | `CC0-1.0` | `2021-02-28` | 396 | The SPACE of Developer Productivity: There's more to it than you think. | [link](https://api.openalex.org/works/W3135708166) |
| 41 | `src-p1008-oa-vaithilingam-2022-copilot` | `paper` | `CC0-1.0` | `2022-04-27` | 1,495 | Expectation vs. Experience: Evaluating the Usability of Code Generation Tools Powered by Large Language Models | [link](https://api.openalex.org/works/W4225108562) |
| 42 | `src-p1008-oa-wermke-2022-oss-trust` | `paper` | `CC0-1.0` | `2022-05-01` | 97 | Committed to Trust: A Qualitative Study on Security & Trust in Open Source Software Projects | [link](https://api.openalex.org/works/W4288057810) |
| 43 | `src-p1008-oa-bird-2022-taking-flight` | `paper` | `CC0-1.0` | `2022-12-31` | 304 | Taking Flight with Copilot: Early insights and opportunities of AI-powered pair-programming tools | [link](https://api.openalex.org/works/W4318159335) |
| 44 | `src-p1008-oa-barke-2023-grounded-copilot` | `paper` | `CC0-1.0` | `2023-04-06` | 1,085 | Grounded Copilot: How Programmers Interact with Code-Generating Models | [link](https://api.openalex.org/works/W4362659486) |
| 45 | `src-p1008-oa-yetistiren-2023-code-quality` | `paper` | `CC0-1.0` | `2023-04-21` | 409 | Evaluating the Code Quality of AI-Assisted Code Generation Tools: An Empirical Study on GitHub Copilot, Amazon CodeWhisperer, and ChatGPT | [link](https://api.openalex.org/works/W4366851162) |
| 46 | `src-p1008-oa-dakhel-2023-asset-liability` | `paper` | `CC0-1.0` | `2023-05-02` | 829 | GitHub Copilot AI pair programmer: Asset or Liability? | [link](https://api.openalex.org/works/W4367672983) |
| 47 | `src-p1008-oa-sandoval-2023-lost-at-c` | `paper` | `CC0-1.0` | `2023-08-09` | 294 | Lost at C: A User Study on the Security Implications of Large Language Model Code Assistants | [link](https://api.openalex.org/works/W4292956935) |
| 48 | `src-p1008-oa-liang-2024-ai-usability` | `paper` | `CC0-1.0` | `2024-02-06` | 626 | A Large-Scale Survey on the Usability of AI Programming Assistants: Successes and Challenges | [link](https://api.openalex.org/works/W4391558520) |
| 49 | `src-p1008-oa-ziegler-2024-copilot-cacm` | `paper` | `CC0-1.0` | `2024-02-22` | 342 | Measuring GitHub Copilot's Impact on Productivity | [link](https://api.openalex.org/works/W4392023437) |
| 50 | `src-p1008-oa-jimenez-2024-swebench` | `paper` | `CC0-1.0` | `2024-05-31` | 3,862 | SWE-bench: Can Language Models Resolve Real-World GitHub Issues? | [link](https://api.openalex.org/works/W4387561453) |
| 51 | `src-p1008-oa-del-rio-chanona-2024-so` | `paper` | `CC0-1.0` | `2024-09-02` | 227 | Large language models reduce public knowledge sharing on online Q&A platforms | [link](https://api.openalex.org/works/W4402462263) |
| 52 | `src-p1008-oa-ge-2025-vibe-survey` | `paper` | `CC0-1.0` | `2025-10-14` | 111 | A Survey of Vibe Coding with Large Language Models | [link](https://api.openalex.org/works/W4415270339) |
| 53 | `src-p1008-doc-chm-1968-software-crisis` | `policy_doc` | `LicenseRef-CHM-Docs` | `1968-10-07` | — | Timeline of Computer History — 1968 (Dijkstra GO TO, CICS, Apollo AGC, Floppy & NLS Demo) | [link](https://www.computerhistory.org/timeline/1968/) |
| 54 | `src-p1008-doc-conway-1968-committees` | `paper` | `LicenseRef-MelConway-Archive` | `1968-04-01` | — | How Do Committees Invent? (Conway’s Law, Datamation 1968) | [link](https://www.melconway.com/Home/Committees_Paper.html) |
| 55 | `src-p1008-pdf-royce-1970-waterfall` | `paper` | `LicenseRef-Praxis-Royce1970` | `1970-08-01` | — | Managing the Development of Large Software Systems (IEEE WESCON 1970 PDF) | [link](https://www.praxisframework.org/files/royce1970.pdf) |
| 56 | `src-p1008-doc-agile-manifesto-principles` | `policy_doc` | `LicenseRef-AgileManifesto` | `2001-02-13` | — | Principles Behind the Agile Manifesto | [link](https://agilemanifesto.org/principles.html) |
| 57 | `src-p1008-doc-agile-manifesto-history` | `policy_doc` | `LicenseRef-AgileManifesto` | `2001-02-13` | — | History: The Agile Manifesto | [link](https://agilemanifesto.org/history.html) |
| 58 | `src-p1008-doc-fowler-continuous-integration` | `lab_blog` | `LicenseRef-MartinFowler` | `2006-05-01` | — | Continuous Integration | [link](https://martinfowler.com/articles/continuousIntegration.html) |
| 59 | `src-p1008-doc-fowler-continuous-delivery` | `lab_blog` | `LicenseRef-MartinFowler` | `2013-05-30` | — | Continuous Delivery | [link](https://martinfowler.com/bliki/ContinuousDelivery.html) |
| 60 | `src-p1008-doc-fowler-technical-debt` | `lab_blog` | `LicenseRef-MartinFowler` | `2019-05-21` | — | Technical Debt | [link](https://martinfowler.com/bliki/TechnicalDebt.html) |
| 61 | `src-p1008-doc-git-short-history` | `policy_doc` | `CC-BY-NC-SA-3.0` | `2014-11-01` | — | Pro Git — Getting Started: A Short History of Git | [link](https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git) |
| 62 | `src-p1008-doc-linux-kernel-process` | `policy_doc` | `GPL-2.0-only` | `2026-01-01` | — | How the Development Process Works — Linux Kernel Documentation | [link](https://www.kernel.org/doc/html/latest/process/2.Process.html) |
| 63 | `src-p1008-doc-debian-releases-index` | `policy_doc` | `LicenseRef-Debian-Web` | `2025-08-09` | — | Debian Releases | [link](https://www.debian.org/releases/index.en.html) |
| 64 | `src-p1008-doc-ubuntu-release-cycle` | `policy_doc` | `LicenseRef-Canonical-Docs` | `2026-01-01` | — | Ubuntu Release Cycle | [link](https://ubuntu.com/about/release-cycle) |
| 65 | `src-p1008-doc-aws-ec2-beta-2006` | `lab_blog` | `LicenseRef-AWS-Blog` | `2006-08-25` | — | Amazon EC2 Beta | [link](https://aws.amazon.com/blogs/aws/amazon_ec2_beta/) |
| 66 | `src-p1008-doc-chrome-6week-2010` | `lab_blog` | `CC-BY-2.5` | `2010-07-22` | — | Release Early, Release Often (Chrome 6-Week Release Cycle) | [link](https://blog.chromium.org/2010/07/release-early-release-often.html) |
| 67 | `src-p1008-doc-chrome-4week-2021` | `lab_blog` | `CC-BY-2.5` | `2021-03-04` | — | Speeding Up Chrome’s Release Cycle (4-Week Cadence) | [link](https://blog.chromium.org/2021/03/speeding-up-release-cycle.html) |
| 68 | `src-p1008-doc-mozilla-rapid-2011` | `lab_blog` | `CC-BY-SA-3.0` | `2011-04-13` | — | New Channels for Firefox Rapid Releases | [link](https://blog.mozilla.org/en/mozilla/new-channels-for-firefox-rapid-releases/) |
| 69 | `src-p1008-doc-mozilla-4week-2019` | `lab_blog` | `CC-BY-SA-3.0` | `2019-09-17` | — | Moving Firefox to a Faster 4-Week Release Cycle | [link](https://hacks.mozilla.org/2019/09/moving-firefox-to-a-faster-4-week-release-cycle/) |
| 70 | `src-p1008-doc-mozilla-release-process` | `policy_doc` | `CC-BY-SA-3.0` | `2026-01-01` | — | Mozilla Release Management — Release Process | [link](https://wiki.mozilla.org/Release_Management/Release_Process) |
| 71 | `src-p1008-doc-docker-0-1-0-2013` | `lab_blog` | `Apache-2.0` | `2013-03-20` | — | Docker / Moby v0.1.0 Initial Public Release Tag (GitHub) | [link](https://github.com/moby/moby/releases/tag/v0.1.0) |
| 72 | `src-p1008-doc-k8s-releases-cadence` | `policy_doc` | `CC-BY-4.0` | `2026-01-01` | — | Kubernetes Releases and Release Cadence | [link](https://kubernetes.io/releases/) |
| 73 | `src-p1008-doc-msft-waas-overview` | `policy_doc` | `CC-BY-4.0` | `2025-01-01` | — | Overview of Windows as a Service | [link](https://learn.microsoft.com/en-us/windows/deployment/update/waas-overview) |
| 74 | `src-p1008-doc-google-sre-releng` | `policy_doc` | `CC-BY-NC-ND-4.0` | `2016-03-23` | — | Site Reliability Engineering — Chapter 8: Release Engineering | [link](https://sre.google/sre-book/release-engineering/) |
| 75 | `src-p1008-doc-github-actions-overview` | `policy_doc` | `CC-BY-4.0` | `2026-01-01` | — | Understanding GitHub Actions | [link](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions) |
| 76 | `src-p1008-doc-dora-four-keys` | `policy_doc` | `CC-BY-4.0` | `2024-01-01` | — | DORA’s Software Delivery Metrics: The Four Keys | [link](https://dora.dev/guides/dora-metrics-four-keys/) |
| 77 | `src-p1008-doc-dora-2024-report` | `policy_doc` | `CC-BY-4.0` | `2024-10-23` | — | 2024 Accelerate State of DevOps Report | [link](https://dora.dev/research/2024/dora-report/) |
| 78 | `src-p1008-doc-dora-2025-report` | `policy_doc` | `CC-BY-4.0` | `2025-09-23` | — | 2025 State of AI-Assisted Software Development Report | [link](https://dora.dev/research/2025/dora-report/) |
| 79 | `src-p1008-doc-dora-ai-hub` | `policy_doc` | `CC-BY-4.0` | `2025-09-23` | — | DORA Artificial Intelligence Research Overview | [link](https://dora.dev/research/ai/) |
| 80 | `src-p1008-wb-gitclear-2024-churn` | `dataset` | `LicenseRef-GitClear-Archive` | `2024-01-25` | — | Coding on Copilot: 2023 Data Suggests Downward Pressure on Code Quality (Wayback Snapshot) | [link](https://web.archive.org/web/20240601000000id_/https://www.gitclear.com/coding_on_copilot_data_shows_ais_downward_pressure_on_code_quality) |
| 81 | `src-p1008-wb-gitclear-2025-clones` | `dataset` | `LicenseRef-GitClear-Archive` | `2025-01-28` | — | AI Copilot Code Quality: 2025 Data Suggests 4x Growth in Code Clones (Wayback Snapshot) | [link](https://web.archive.org/web/20250301000000id_/https://www.gitclear.com/ai_assistant_code_quality_2025_research) |
| 82 | `src-p1008-doc-willison-2025-vibe-coding` | `lab_blog` | `LicenseRef-SimonWillison` | `2025-03-19` | — | Not All AI-Assisted Programming Is Vibe Coding (But Vibe Coding Rocks) | [link](https://simonwillison.net/2025/Mar/19/vibe-coding/) |
| 83 | `src-p1008-doc-so-survey-2024-ai` | `dataset` | `ODbL-1.0` | `2024-07-24` | — | 2024 Stack Overflow Developer Survey — AI | [link](https://survey.stackoverflow.co/2024/ai) |
| 84 | `src-p1008-doc-so-survey-2025-ai` | `dataset` | `ODbL-1.0` | `2025-07-29` | — | 2025 Stack Overflow Developer Survey — AI | [link](https://survey.stackoverflow.co/2025/ai) |
| 85 | `src-p1008-doc-nist-ssdf-sp800-218` | `policy_doc` | `Public-Domain` | `2022-02-03` | — | NIST SP 800-218: Secure Software Development Framework (SSDF) Version 1.1 | [link](https://csrc.nist.gov/pubs/sp/800/218/final) |
| 86 | `src-p1008-doc-nist-ssdf-ai-218a` | `policy_doc` | `Public-Domain` | `2024-07-26` | — | NIST SP 800-218A: Secure Software Development Practices for Generative AI and Dual-Use Foundation Models | [link](https://csrc.nist.gov/pubs/sp/800/218/a/final) |
| 87 | `src-p1008-doc-fda-samd-ai-devices` | `policy_doc` | `Public-Domain` | `2025-01-01` | — | Artificial Intelligence-Enabled Medical Devices (SaMD Lifecycle Regulation) | [link](https://www.fda.gov/medical-devices/software-medical-device-samd/artificial-intelligence-enabled-medical-devices) |
| 88 | `src-p1008-pdf-faa-ac20-115d-do178c` | `policy_doc` | `Public-Domain` | `2017-07-21` | — | FAA Advisory Circular AC 20-115D: Airborne Software Development Assurance (DO-178C PDF) | [link](https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_20-115D.pdf) |
| 89 | `src-p1008-mw-release-methodology-batch` | `dataset` | `CC-BY-SA-4.0` | `2026-12-30` | — | Wikipedia Release Methodology Batch (6 Full Non-Redirect Articles) | [link](https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=timestamp%7Csize&titles=Waterfall_model%7CAgile_software_development%7CContinuous_integration%7CContinuous_delivery%7CDevOps%7CVibe_coding&format=json&formatversion=2) |
| 90 | `src-p1008-mw-version-history-batch` | `dataset` | `CC-BY-SA-4.0` | `2026-12-30` | — | Wikipedia Software Version History & NATO Batch (6 Full Non-Redirect Articles) | [link](https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=timestamp%7Csize&titles=List_of_Microsoft_Windows_versions%7CFirefox_version_history%7CLinux_kernel_version_history%7CGoogle_Chrome%7CAdobe_Photoshop%7CNATO_Software_Engineering_Conferences&format=json&formatversion=2) |
