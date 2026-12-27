# Humanoid OEM Manufacturing Scaling Audit (`Tesla Optimus 20k/week`) & Layer-6 Robotics Hardware SPOFs (`P5.03`)

> **Academic Research & Non-Investment-Advice Notice**: This dossier is strictly academic industrial-economics, supply-chain, and measurement-validity research anchored in public filings (`SEC EDGAR`, `USGS`, `IEA`), independent robotics trackers (`IFR`, `Omdia`, `Counterpoint`), and primary engineering disclosures cached with SHA-256 verification. It is **not investment advice**, contains zero trading recommendations, and treats all `Δ_hype` audits symmetrically across Western and Chinese OEMs without ad hominem editorializing.

- **Step / Ring / Paper**: `P5.03` · Ring `2B` · *Paper VI* (coupled with *Paper III* SPOF DAG, *Paper V* Measurement Validity & *Paper VIII* Synthesis)
- **Live SQLite Views**: `v_robotics_oem_scaling_audit` (View `#51`, **`15` platforms** post-Wave 1: `12` bipedal + `1` wheeled `galbot-g1` + `2` controls), `v_claim_audits` (`10` Ring 2B rows: `1` untouched legacy `pending` + `9` new appended across `8` OEMs), `v_supply_chokepoints_dag` (**`19 / 19` audited & blocker-linked, `0` deferred**; `blk/geopolitical-chokepoint-shock` carries `34` cited sources post-Wave 2). See [Robot Platforms Catalog (`15/15`)](./robot-platforms-catalog.md) for 1:1 anchored profiles.
- **Deterministic CLI Suite**: `bun run analyze:robotics-scaling [--json]` (`packages/cli/src/robotics-audit.ts`) + `bun run analyze:spof [--json]`
- **Anti-Pooling Policy**: `pooledHypeDeltaGrandMean: null` — heterogeneous horizons, target types, and tracker taxonomies are **never** pooled into a grand mean.

---

## 1. Executive Summary

Evaluating Tesla’s **20,000 Optimus robots/week (`~1,040,000 units/year`)** scaling aspiration alongside **7 peer humanoid OEMs** (`AgiBot`, `Unitree`, `Figure AI`, `Boston Dynamics`, `Agility Robotics`, `1X Technologies`, `UBTECH`) and completing the final **3 Layer-6 robotics hardware SPOFs** (`16/19 → 19/19` DAG complete) exposes a sharp **two-regime chasm** in physical AI:

1. **The Scaling-Gap Asymmetry**: Incumbent industrial and warehouse automation controls operate near **`1.1×–1.3×`** claimed-to-verified ratios (`FANUC`: `120k/110k`; `Amazon AMRs`: `250k/200k` flow inside `1.0M` deployed fleet). Chinese humanoid volume leaders (`AgiBot`: **`1.3×`**, `5,168` in 2025 / `~12,000` 9M-2026; `Unitree`: **`2.0×`**, `4,200` in 2025 / `~10,000` 9M-2026) anchor verified positive controls — though skewed toward R&D, education, and exhibition. Western pre-scale targets span **`50×`** (`Agility`, `1X`), **`200×`** (`Figure BotQ`), **`300×`** (`Boston Dynamics Atlas`), and **`1,040×`** (`Tesla Optimus`: `1.04M/yr` vs. `~1,000` 2025 pilot baseline).
2. **Macro-Physical Collision (`1.72×` Earth’s Industrial Output)**: One single firm’s `20k/wk` run-rate equals **`1.72×`** *all* global industrial robot installations in 2025 (`603,307`, IFR World Robotics 2026) and **`27.37×`** cumulative global humanoid shipments through Q3 2026 (`~38,000`, Counterpoint, incl. R&D/entertainment). Across parametric `low/mid/high` BOM envelopes, `1.04M/yr` Optimus alone demands **`2,080–4,160 metric tons/yr` of sintered NdFeB magnets** (MP Materials’ entire Fort Worth Independence TX line targets `3,000 MTs/yr`), **`29.12M–52.00M` precision joint actuators/yr (`8.04×–14.37×` the entire global 2025 industrial robot actuator flow of `3.62M`)**, and **`45.76M` miniature hand DoFs/yr**.

---

## 2. 15-Platform Claimed-vs-Verified Scaling Gap Matrix (`v_robotics_oem_scaling_audit`)

| Platform ID | Form Factor | Status | Claimed Annual (units) | Verified Shipments | Period | Ratio (`Claim / Ver.`) | Est. BOM / Target ASP | Hand DoF / Hand | Ring 2B Claims (`Res.`) | Linked VLAs |
| :--- | :--- | :--- | ---: | ---: | :---: | ---: | :---: | ---: | :---: | ---: |
| `tesla-optimus-gen3` | `humanoid_bipedal` | `internal_pilot` | `1,040,000` | `1,000` | `2025` | **`1,040.0×`** | `$30k / $25k` | `22` | `3 (2)` | `1` |
| `boston-dynamics-atlas-electric` | `humanoid_bipedal` | `internal_pilot` | `30,000` | `100` | `2025` | **`300.0×`** | `$75k / $120k` | `13` | `1 (0)` | `2` |
| `figure-02` | `humanoid_bipedal` | `commercial_pilot` | `100,000` | `500` | `2025` | **`200.0×`** | `$45k / $50k` | `16` | `1 (1)` | `2` |
| `agility-digit` | `humanoid_bipedal` | `commercial_pilot` | `10,000` | `200` | `2025` | **`50.0×`** | `$60k / $100k` | `2` | `1 (1)` | `0` |
| `1x-neo` | `humanoid_bipedal` | `commercial_pilot` | `10,000` | `200` | `2025` | **`50.0×`** | `$25k / $30k` | `15` | `1 (1)` | `1` |
| `ubtech-walker-s` | `humanoid_bipedal` | `commercial_pilot` | `5,000` | `1,000` | `2026-H1` | **`5.0×`** | `n/a` | `6` | `1 (1)` | `0` |
| `unitree-g1` | `humanoid_bipedal` | `mass_production` | `20,000` | `10,000` | `2026-9M` | **`2.0×`** | `$9k / $16k` | `7` | `1 (1)` | `3` |
| `agibot-a2` | `humanoid_bipedal` | `commercial_pilot` | `15,000` | `12,000` | `2026-9M` | **`1.3×`** | `$22k / $35k` | `12` | `1 (1)` | `2` |
| `galbot-g1` *(W1)* | `humanoid_wheeled` | `commercial_pilot` | `n/a` | `1,100` | `2026-H1` | `n/a` | `n/a` | `n/a` | `0` | `0` |
| `leju-kuavo` *(W1)* | `humanoid_bipedal` | `commercial_pilot` | `n/a` | `650` | `2026-H1` | `n/a` | `n/a` | `n/a` | `0` | `0` |
| `booster-t1` *(W1)* | `humanoid_bipedal` | `commercial_pilot` | `n/a` | `n/a` | `n/a` | `n/a` | `n/a` | `n/a` | `0` | `0` |
| `fourier-gr1` *(W1)* | `humanoid_bipedal` | `commercial_pilot` | `n/a` | `n/a` | `n/a` | `n/a` | `n/a` | `n/a` | `0` | `2` |
| `apptronik-apollo` *(W1)* | `humanoid_bipedal` | `commercial_pilot` | `n/a` | `n/a` | `n/a` | `n/a` | `n/a` | `n/a` | `0` | `1` |
| `amazon-proteus-amr` *(ctrl)* | `amr_warehouse` | `mass_production` | `250,000` | `200,000` | `2025` | **`1.3×`** | `$15k / n/a` | `0` | `0` | `0` |
| `fanuc-industrial-6axis-ref` *(ctrl)* | `industrial_arm` | `mass_production` | `120,000` | `110,000` | `2025` | **`1.1×`** | `$25k / $55k` | `0` | `0` | `0` |

> **Wave 1–2 Sync Note**: `agility-robotics` carries verified SEC CIK **`0002074973`** (`AGLT` Nasdaq listing). `fourier-gr1`, `apptronik-apollo`, `galbot-g1`, `leju-kuavo`, and `booster-t1` preserve honest `n/a` (`null`) for undisclosed BOM/ASP/targets/shipments. Linked VLA counts reflect Wave 1 additions (`boston-dynamics-atlas-electric: 1→2`, `agibot-a2: 1→2`, `unitree-g1: 2→3`, `fourier-gr1: 2`, `apptronik-apollo: 1`). See [Robot Platforms Catalog (`15/15`)](./robot-platforms-catalog.md) for individual profiles.

> **Taxonomy Note (`P5.01` Continuity)**: `amazon-proteus-amr` (`1,000,000` operational fleet by mid-2025) and `fanuc-industrial-6axis-ref` (proxy for IFR `603,307` industrial installations / `5,079,078` stock) serve as mature automation controls. Trackers (`IFR`, `Omdia`, `Counterpoint`) remain strictly segregated: `IFR` counts commercial full-size humanoids (`>140 cm`, excl. R&D/entertainment: `~7,000` in 2025), whereas `Omdia` (`13,317`) and `Counterpoint` (`~16,000` in 2025; `>38,000` cumulative 9M-2026) include R&D/education/exhibition units (`>60%` share in H1 2026).

---

## 3. Tesla Optimus `20,000/week` (`1,040,000/yr`) Forensic Audit

### 3.1 Provenance Disaggregation: Secondary Commentary vs. Audited SEC Filings
- **Secondary Video Reference (`src-tesla-optimus-20k-week-2026`)**: YouTube oEmbed (`HTTP 200`) verifies `youtube.com/watch?v=-WLDlulHV-4` is *"How The Tesla Bot Will Take Over in 2027"* by *"The Tesla Space"* — a **secondary commentary video** (`content_sha256: null` intentionally preserved; not primary Tesla engineering guidance).
- **Primary Audited SEC Filings (`HTTP 200`, SHA-256 verified)**:
  - **Tesla Form 10-K FY2025 (`0001628280-26-003952`, filed `2026-01-29`)**: Total revenue **`$94,827M`** (vs. `$97,690M` FY2024), R&D **`$6,411M`** (`+41.2%` YoY vs. `$4,540M`), CapEx **`$8,527M`** (vs. `$11,342M`), OCF **`$14,747M`**, **`1.66M`** vehicle deliveries. Optimus is described exclusively as *"a general purpose, autonomous humanoid robot in development... a nascent industry that has yet to develop commercially"*, with **zero** disclosed unit deliveries or segment revenue.
  - **Tesla Form 10-Q Q3 2026 (`0001628280-26-066775`, signed `2026-10-21`)**: Continues pilot/development framing (`P5.02` SHA-verified).
  - **Tesla DEF 14A (`0001104659-26-116700`, filed `2026-10-19`)**: Codifies **Product Milestone #3 = `"1 million bots delivered"`** (alongside 10M active FSD subscriptions, 1M Robotaxis, and Adjusted EBITDA tiers up to `$210B`).

### 3.2 Append-Only Dual Audit (`claim_audits`: Line 1 Immutable + 2 New Entries)
- **Legacy Line 1 (`claim-tesla-optimus-20k-week`, `pending`, `target_date: 2028-12-31`)**: Kept **byte-for-byte immutable** honoring `TABLE_WRITE_POLICY.claim_audits === 'append_only'`.
- **`claim-tesla-optimus-2025-5k-target-vs-shipments` (`falsified`, `Δ = +4,000 units/yr`)**: The elapsed `2025` internal `5,000`-unit target missed against FY2025 10-K reality and Counterpoint's `~5%` share (`~800–1,000` implied pilot units).
- **`claim-tesla-optimus-20k-week-physical-feasibility-2026` (`inflated_or_cherrypicked`, `Δ = +1,039,000 units/yr`)**: Contrasts the `1.04M/yr` annualized target against current `~1,000`-unit output and near-term physical Layer-6 SPOF ceilings.

---

## 4. Symmetric Peer Humanoid OEM Audits (`10` Total Ring 2B Claims, `9/10` SHA-Verified)

| Claim ID | Issuer | Verdict | Self vs. Ind. (`units/yr`) | `Δ_hype` (`units/yr`) | Primary Audit Finding |
| :--- | :--- | :---: | :---: | ---: | :--- |
| `claim-agibot-2025-2026-volume-leadership-audit` | `agibot` | **`verified`** *(ctrl)* | `5,168` vs `5,168` | **`0`** | Corroborated verbatim across AgiBot & SCMP/Omdia 2025 (`#1` global; H1 2026 `~9.7k`, Q3 `28.8%` share), though skewed toward service/exhibition/R&D. |
| `claim-unitree-g1-bom-compression-and-shipments-2026` | `unitree-robotics` | **`verified`** *(ctrl)* | `4,200` vs `4,200` | **`0`** | Omdia 2025 (`32%`) corroborated via SCMP + H1 2026 `>7k` (`31%`) at `~$16k` base ASP (`~$9k` est. BOM); R&D/education mix. |
| `claim-figure-botq-100k-and-bmw-pilot-2025` | `figure-ai` | `partially_verified` | `100,000` vs `500` | **`+99,500`** | BotQ (`2025-03-15`) targets `12k/yr` initial / `100k` (`3M` actuators) over 4 yr; real 11-mo BMW Spartanburg pilot loaded **`90,000+` parts** (`1,250+` hrs, `30,000+` X3 cars) before retiring F.02 for F.03. |
| `claim-agility-robofab-10k-vs-gxo-commercial-2026` | `agility-robotics` | `partially_verified` | `10,000` vs `200` | **`+9,800`** | Salem OR RoboFab (`70,000 sq ft`) nameplate vs. `~200` 2025 units; real GXO RaaS (`>100,000` totes moved) & Nasdaq listing **`AGLT`** (`~$465M` gross capital, `2026-11-05`). |
| `claim-1x-neo-home-autonomy-and-expert-mode-2026` | `1x-technologies` | `partially_verified` | `10,000` vs `200` | **`+9,800`** | Unusually candid product disclosure of **Expert Mode** scheduled remote human supervision alongside tendon-driven home safety. |
| `claim-ubtech-walker-s-2026-guidance-ramp` | `ubtech-robotics` | `partially_verified` | `5,000` vs `1,000` | **`+4,000`** | Raised 2026 guidance (`2–3k → 5k`); `#3` global in Q3 2026 (`19.8%` of `>16k` = `~3,168` implied quarter) after `~1k` H1 2026. |
| `claim-boston-dynamics-atlas-30k-hyundai-scale-2026` | `boston-dynamics` | `pending` | `30,000` vs `100` | `null` | Captive Hyundai HMGMA RMAC sequencing pilot (`2026-12-21` blog); target `2028-12-31` stays `pending`. Oct 2026 blog unveils directly actuated **`13-DoF`** industrial hand. |

---

## 5. Layer-6 Robotics Hardware SPOFs (`19 / 19` DAG Complete) & `20k/week` BOM Demand Envelopes

All three Layer-6 chokepoints completed Pass `4u`-compliant forensic audits on `2026-12-27`, advancing `v_supply_chokepoints_dag` from `16/19` to **`19/19` (`100%`) audited** and **`19/19` blocker-linked** (Wave 1 added `dexterous-tactile-hands` to `blk/geopolitical-chokepoint-shock`; Wave 2 added `+6` primary citations raising `blk/geopolitical-chokepoint-shock` from `28 → 34` cited sources; `analyze:spof` reports `deferred: []`, `parity: true`, `19` nodes / `24` edges).

| SPOF Node ID | Top Concentration | Diversify Lead (`L/M/H yr`) | Global Halt (`L/M/H mo`) | Key Primary Anchors & Audited Ceilings |
| :--- | ---: | :---: | :---: | :--- |
| `ndfeb-rare-earth-magnets` | **`90%` CN** | `5 / 7 / 12` | `12 / 24 / 36` | USGS MCS 2026 (`390k t` REO; CN `270k t` / `69.2%`, US `51k t` / `13.1%`), IEA 2026 (`~90%+` magnet processing), MOFCOM Ann. 61 (`0.1%`). **MP Materials** FY2025 10-K: `$224.44M` rev (Q3 2026 `$147.66M`, `+176%` YoY), `50,692 MTs` REO, `2,599 MTs` NdPr (`+101%`), Independence TX started magnets Dec 2025 (`3,000 MTs/yr` target) + **10X Northlake TX** (`2028`, `7,000 MTs/yr` est., `$140M` DoW EBITDA floor). |
| `precision-robot-actuators` | **`65%`** | `2 / 4 / 7` | `6 / 12 / 24` | IFR 2025: `603,307` industrial robots × `6` axes = **`3.62M` implied actuators/yr**. HDS & Nabtesco static HTML IR shells are JS-rendered (zero unverified yen imputed; `maxongroup.com` `404`). Figure BotQ targets `3.0M` internal actuators / 4 yr. |
| `dexterous-tactile-hands` | **`55%`** | `2 / 4 / 7` | `6 / 12 / 18` | **Novanta Inc.** FY2025 10-K (`ATI Industrial Automation`, `$223.9M` 2021 acq.): `$980.60M` total rev (`$500.84M` Automation Enabling Tech). Shadow Dexterous Hand (`20` tendon motors), BD Atlas **`13-DoF`** directly actuated hand, Figure 03 paperclip-sensitivity tactile fingertips. |

### Parametric `1,040,000/yr` (`20k/week`) Optimus BOM Demand Envelopes (`analyze:robotics-scaling`)

| Band | NdFeB (`kg/unit`) | NdFeB (`metric tons/yr`) | Actuators (`per unit`) | Actuators (`M/yr`) | Multiple vs. IFR 2025 Industrial (`3.62M`) | Hand DoFs (`44/unit`) |
| :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **LOW** | `2.0` | **`2,080`** | `28` | **`29.12M`** | **`8.04×`** | `45.76M/yr` |
| **MID** | `3.0` | **`3,120`** | `40` | **`41.60M`** | **`11.49×`** | `45.76M/yr` |
| **HIGH** | `4.0` | **`4,160`** | `50` | **`52.00M`** | **`14.37×`** | `45.76M/yr` |

*(For scale, MP Materials’ entire Fort Worth Independence TX magnet plant targets `3,000 MTs/yr` — roughly `1.0×` Optimus’s mid-envelope `3,120 t/yr` requirement alone, before competing EV traction motors, wind turbines, and defense platforms. The `10X` Northlake TX plant adds `7,000 MTs/yr` only starting in `2028`.)*

---

## 6. Steelmanned Counter-Evidence (Why Bear Extrapolations Can Also Fail)

1. **Tesla’s Historical S-Curve Manufacturing Precedent**: Tesla repeatedly missed early guidance timelines (*"production hell"* on Model 3, delayed Cybertruck) before scaling annual automotive output past `1.66M–1.8M` vehicles/yr via vertical integration, custom casting, and battery supply control. A `1,040×` current gap refutes *near-term 2026–2027* certainty, **not** mathematical impossibility over a `2029–2035` horizon.
2. **Chinese Actuator BOM Deflation & Live Shipment Momentum**: Domestic suppliers (`Leaderdrive`, `Sanhua`) compressed planetary-roller-screw and harmonic-reducer BOM by `50–70%` (`2024–2026`), letting `AgiBot` and `Unitree` exceed **`22,000` combined 9M-2026 shipments** (`Unitree G1` `~$16k` ASP) — proving steep hardware cost curves are real.
3. **Non-China NdFeB Reshoring & Material Substitution**: MP Materials’ Independence TX (`3,000 MTs/yr`, Dec 2025 start) plus 10X Northlake TX (`7,000 MTs/yr` post-2028, backed by DoW price/EBITDA floors) together reach **`~10,000 MTs/yr`** U.S. NdFeB capacity, while grain-boundary-diffusion and heavy-REE-reduced magnets steadily lower Dy/Tb intensity.
4. **Pragmatic End-Effector Bypasses**: Agility Digit (`2-DoF` paddles, `>100,000` GXO totes, `Nasdaq: AGLT`) proves commercial warehouse RaaS revenue does **not** require fragile `22-DoF` human-mimetic hands.
5. **Active Industrial Hand Redesigns**: Boston Dynamics’ directly actuated `13-DoF` hand (`2026-10-01`) and Figure 03’s custom tactile sensors (`2025-10-09`) explicitly optimize for manufacturability, sim-to-real transfer, and rapid cartridge replacement rather than lab mimicry.

---

## 7. Bidirectional `2027–2030` Falsification Triggers

| Hypothesis | Bull Falsification Trigger (Overturns Skepticism) | Bear Confirmation Trigger (Confirms Wall) |
| :--- | :--- | :--- |
| **`H1` (`20k/wk` Feasibility)** | Audited Form 10-K confirms **`>= 250,000` commercial Optimus deliveries** in a single fiscal year with multi-shift autonomous uptime by `2029-12-31`. | Global commercial-only IFR humanoids (`>140 cm`, excl. R&D/entertainment) remain **`< 60,000/yr`** and Tesla discloses `< 10,000` external deliveries through `2028`. |
| **`H2` (CN NdFeB & Actuators)** | Non-China sintered NdFeB processing exceeds **`35%` global share** and Western OEMs hit **`<$25k` BOM** without Chinese actuator sub-tiers by `2030`. | MOFCOM heavy-REE / Ann. 61 licensing delays halt Western actuator lines `>= 6 mo`, keeping China `> 80%` magnet processing share through `2029`. |
| **`H3` (Dexterous Hands)** | `>= 16-DoF/hand` humanoids sustain **`> 1,000 hr` MTBF** per hand under 2-shift industrial loads at `> 50,000 units/yr` scale by `2029`. | Commercial factory/warehouse deployments remain dominated by `<= 3-DoF` paddles/suction/parallel grippers (`> 80%` paid hours) through `2029`. |

---

## 8. Verified Upstream Technical Quirks (`P5.03`)
- `lynasrareearths.com`: `HTTP 403` WAF (unmirrored; zero bypass).
- `iea.org/reports/global-critical-minerals-outlook-2025`: `HTTP 500` → routed to `2026` (`HTTP 200`, SHA-verified).
- `unitree.com/g1`: timeout → reused canonical SHA-verified `Counterpoint`/`Omdia`/`HF`/`GitHub` sources.
- Retired `HTTP 404` slugs (`energy.gov/eere/ammto/rare-earth-permanent-magnets`, `nabtesco.com/en/ir/`, `maxongroup.com/en-us/applications/robotics`, `ubtrobot.com/en/news`, legacy Agility GXO / BD Hyundai slugs) routed cleanly to verified `HTTP 200` equivalents.
- `hds.co.jp/english/ir/achievements/highlight/` and `nabtesco.com/en/about/ir/finance/` return JS-rendered HTML shells (zero unverified yen figures imputed).
