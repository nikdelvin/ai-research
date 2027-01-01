# Implementation Plan — Phase 5 Convergence Wave 1 (`phase_5_convergence_w1`: Forensic Gap Scan & Deep Data / Entity Expansion)

## Goal Description
Execute **Phase 5 Convergence Wave 1** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — closing every genuine timeline, cross-ring linkage, taxonomy, crosswalk, platform, and org gap surfaced by our live read-only forensic pre-scan of all Ring 2B tables (`66,936` canonical records across `49/55` populated tables, `57` SQL views / `58` JSON exports, `0` bash-`$` / encoding corruptions, `0` broken relative links across `content/robotics/*.md`), **with zero fabricated numbers, zero synthetic SHAs, zero WAF/CAPTCHA bypass, and exact `0`-diff offline adapter replay**.

Scope covers:
1. Appending **`14` primary-source-grounded Ring 2B milestones** (`55 → 69`, strictly citing existing Phase 5 `source_id`s), linking **`dexterous-tactile-hands`** into `blk/geopolitical-chokepoint-shock` (`14 → 15`, achieving `19/19 = 100%` SPOF-to-blocker linkage while leaving `blockers.yaml` `source_ids` untouched until Wave 2), and populating empty `linked_mechanism_ids`/`linked_blocker_ids` on Paper VIII Findings `#68`, `#71`, and `#72`.
2. Expanding **`embodied_models` (`24 → 27`)** identically in both `embodied-vla.ts` and `data/robotics/embodied-models.jsonl`: populating `tesla-optimus-e2e-vla` `sim_engine_or_dataset_notes`, wiring missing `linked_platform_ids` (`agibot-a2`, `fourier-gr1`, `apptronik-apollo`) and `secondary_source_ids` (`tri-lbm`, `figure-helix`), and adding `3` verified `sim_to_real_rl` models (`VLA_ARXIV_IDS` `17 → 19`, closing the `0/24` architecture bucket).
3. Adding an auditable **`FELTEN_SOC2018_TO_SOC2010_CROSSWALK`** in `onet-oews.ts` recovering **`9 / 10`** missing `felten_aioe_score` values (`54/64 → 63/64 = 98.4%`) from the already-cached Excel appendix while leaving `15-2051` (Data Scientists) honestly `null` and preserving all `17` `P5.07` TCO/S-curve columns byte-for-byte.
4. Registering **`fourier-intelligence`** and **`apptronik`** in `data/registries/orgs.yaml` (`291 → 293`), live-verifying `agility-robotics` (`AGLT`) CIK against `data.sec.gov`, and expanding **`data/robotics/platforms.yaml` (`10 → 15`)** with `galbot-g1` (`humanoid_wheeled` — closing the `0/10` form-factor gap), `leju-kuavo`, `booster-t1`, `fourier-gr1`, and `apptronik-apollo`.
5. Locking the **Honest Upstream-Null Ledger** and handing off cleanly to Waves 2–4.

---

## Locked Decisions From `grill.md`
- **`P5-W1-Q1` (Milestones, SPOF Blocker Link & Findings `#68/#71/#72`)**: Append `+14` Ring 2B milestones (`55 → 69`, existing Phase 5 `source_id`s only — zero Phase 4 IDs), append `'dexterous-tactile-hands'` to `blk/geopolitical-chokepoint-shock.linked_chokepoint_ids` (`19/19`; `source_ids` untouched until Wave 2), and populate `linked_mechanism_ids`/`linked_blocker_ids` on Findings `#68`, `#71`, and `#72` (`source_ids` untouched).
- **`P5-W1-Q2` (`embodied_models` `24 → 27`, `sim_to_real_rl` & FKs)**: Update both `packages/pipeline/src/adapters/embodied-vla.ts` and `data/robotics/embodied-models.jsonl` (`0`-diff replay): fill `tesla-optimus-e2e-vla` `sim_engine_or_dataset_notes`, add `agibot-a2`/`fourier-gr1`/`apptronik-apollo` platform FKs & `tri-lbm`/`figure-helix` secondary source FKs, add `3` `sim_to_real_rl` models (`eth-isaac-gym-walk-in-minutes`, `cmu-nvidia-asap`, `boston-dynamics-atlas-rl`), and expand `VLA_ARXIV_IDS` (`17 → 19`).
- **`P5-W1-Q3` (Felten AIOE BLS SOC-2010 Crosswalk)**: Add `FELTEN_SOC2018_TO_SOC2010_CROSSWALK` in `packages/pipeline/src/adapters/onet-oews.ts` recovering `9/10` missing scores (`54/64 → 63/64`, `15-2051` Data Scientists honestly `null`), preserving all `17` `P5.07` columns (`0`-diff replay on both `onet-oews` and `robotics-tco`).
- **`P5-W1-Q4` (`platforms.yaml` `10 → 15`, `humanoid_wheeled` & `orgs.yaml`)**: Add `fourier-intelligence` and `apptronik` to `orgs.yaml` (`291 → 293`), live-check `AGLT` / Churchill Capital Corp XI CIK on `data.sec.gov` (set only if EDGAR-verified), add `galbot-g1` (`humanoid_wheeled`), `leju-kuavo`, `booster-t1`, `fourier-gr1`, and `apptronik-apollo` to `platforms.yaml` (`10 → 15`, undisclosed BOM/ASP/shipments honestly `null`), and update platform-count assertions in `robotics-audit.test.ts` and `forecast-scorer.test.ts`.
- **`P5-W1-Q5` (Anti-Fabrication & W1–W4 Split)**: Preserve all genuinely absent upstream values honestly as `null` (zero imputation, zero WAF bypass) and enforce clean Wave 1 → Wave 2 → Wave 3 → Wave 4 separation.

---

## Guardrails, Locked Test Counts & Wave 1→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: Metadata-only for closed/proprietary sources; permissive SPDX allowlist for open-cards; EEE anti-contamination; defensive-only security prose hygiene; append-only temporal immutability; zero synthetic SHAs; zero CAPTCHA/WAF/403 bypass; non-investment-advice.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 55` · `57` SQL views / `58` JSON exports
  - `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,312`
  - `inventory:phase4` `unfilled_gap === 0 / 7,856` (`1,316` entities: `sources=652`, `supply_chokepoints=19`, `data_centers=101`, `corporate_financials=121`, `structured_financing_deals=52`, `historical_bubbles=8`, `real_world_rcts=47`, `claim_audits=39`, `security_audits=181`, `forecasts=56`, `blockers_regimes_tier1=40`)
  - `phase4-cards --offline --dry-run`: **`0` diffs & `0` staged file drift** (NEW Ring 2B milestones MUST cite ONLY Phase 5 `source_id`s, NOT Phase 4 `source_id`s; `blockers.yaml` `source_ids` MUST remain untouched until Wave 2!)
  - `claim_audits === 48` (line `1` `claim-tesla-optimus-20k-week` byte-immutable; `10` Ring 2B claims)
  - `real_world_rcts === 71` (`47` Phase 4 immutable + `24` `physical_robotics`)
  - `forecasts === 88` (`56` Phase 4 immutable + `32` `P5.09`; `v_robotics_forecast_scorecard === 33`)
  - `supply_chokepoints === 19` (`19/19` audited, `24` edges) · `robotics_deployments === 107` · `macro_labor_series === 18,915` · `blockers === 13` · `regimes === 5` · `cross_ring_mechanisms === 6` · `dup_urls === 4` (**`0` new duplicate canonical URLs!**)
- **Wave 1 → Wave 2/3/4 Handoffs**:
  - **Wave 2 (`phase_5_convergence_w2`)**: Build `phase5-cards.ts` covering all `166` existing `local_path: null` Phase 5 sources + new Wave 1 `src-vla-arxiv-{2109-11978,2502-01143}` (+ any live-cached official OEM pages for the 5 new platforms), `78+` permissive open-cards with Pass `4a` disk-SHA parity, grounded `>= 200B` non-zero-linked digests, OpenAlex CC0 citations for `17+` arXiv papers missing `citation_count`, `100.0%` local `.md` coverage, `preserveCanonicalSourceEnrichments()`, `0`-diff & `0`-file-drift offline replay — **then** link verified local-`.md`-backed Phase 5 `source_ids` into `blockers.yaml` without breaking Domain K.
  - **Wave 3 (`phase_5_convergence_w3`)**: Author `content/robotics/README.md` index + dedicated individual dossiers for robot platforms & VLA families, sync all `9` Phase 5 dossiers with Wave 1–2 updates (`63/64` Felten Spearman `ρ`, `27` embodied models, `15` platforms), re-run all `5` Ring 2B analytical CLIs, and synchronize `mechanisms.yaml`/`findings.jsonl`.
  - **Wave 4 (`phase_5_convergence_w4`)**: Build `packages/cli/src/phase5-inventory.ts` (`bun run inventory:phase5` → `.md`/`.csv`/`.json`/standalone `.html`), `phase5-inventory.test.ts` locking `unfilled_gap === 0`, add `validator.ts` Pass **`4ap`** (+ negative tests), and sync all docs & FAIR version **`0.5.0-phase5`** (`CITATION.cff`, `Croissant`, `README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md` Dashboard `72 / 114`).

---

## Forensic Gap Matrix (Live SQLite & Filesystem Pre-Scan)

| ID | Entity / Table | Live Gap Found | Primary Source / Cache Anchor | Exact Target Fix & Offline-Replay Guarantee |
| :--- | :--- | :--- | :--- | :--- |
| `W1-01` | `milestones.jsonl` (`55 → 69`) | `0` Ring 2B / Phase 5 robotics or embodied-AI milestones | `14` verified existing Phase 5 `source_id`s: `src-rob-amzn-520k-2022`, `src-p503-agility-robofab-2023`, `src-vla-arxiv-2406-09246`, `src-vla-arxiv-2410-24164`, `src-vla-figure-helix`, `src-vla-arxiv-2503-14734`, `src-vla-arxiv-2503-20020`, `src-rob-amzn-1m-2025`, `src-vla-arxiv-2507-05331`, `src-vla-figure-helix-02`, `src-rob-ifr-wr2026-global`, `src-rob-cp-humanoid-q3-2026`, `src-p503-agility-aglt-nasdaq`, `src-p509-goldman-sachs-humanoid-2035` (all `inP4=false`) | Append `14` Ring 2B turning points using valid `MilestoneEventSchema.category` & `eras.yaml` `epoch_id`s and non-empty `linked_entity_ids` (`0`-diff `phase4-cards` replay) |
| `W1-02` | `blockers.yaml` (`blk/geopolitical-chokepoint-shock`) | `dexterous-tactile-hands` is the only `1/19` SPOF node unlinked by any blocker | Live SQLite cross-join `supply_chokepoints` vs. `blockers.linked_chokepoint_ids` | Append `'dexterous-tactile-hands'` to `linked_chokepoint_ids` (`14 → 15`, **`19/19 = 100%`**); keep `source_ids` untouched until Wave 2 (Domain K lock preserved) |
| `W1-03` | `findings.jsonl` (`#68` `P5.01`, `#71` `P5.04`, `#72` `P5.05`) | Empty `linked_mechanism_ids` (`#68`, `#71`, `#72`) and empty `linked_blocker_ids` (`#71`, `#72`) | Live SQLite `synthesis_findings` scan + `mechanisms.yaml`/`blockers.yaml` | Populate valid cross-ring IDs (`#68`: `mech-dual-front-displacement-fiscal-contraction`; `#71`: `mech-dual-front-displacement-fiscal-contraction` + `blk/macro-demand-fiscal-shock`; `#72`: `mech-dual-front-displacement-fiscal-contraction` + `blk/macro-demand-fiscal-shock`, `blk/physical-wetlab-latency`); leave `source_ids` untouched |
| `W1-04` | `embodied_models` + `embodied-vla.ts` (`tesla-optimus-e2e-vla`) | Only `1/24` row with `sim_engine_or_dataset_notes: null` | Existing `src-vla-tesla-10q-q3-2026` + `src-tesla-optimus-20k-week-2026` | Populate honest SEC-grounded note (proprietary Fremont teleop/Optimus Academy data; simulation stack undisclosed) identically in adapter & JSONL (`0`-diff replay) |
| `W1-05` | `embodied_models` + `embodied-vla.ts` (`nvidia-groot-n1-6`) | Notes cite `AgiBot Genie-1` and `Unitree G1` yet `linked_platform_ids: ["unitree-g1"]` omits `agibot-a2` | Existing `src-vla-nvidia-groot-n1-6` + `platforms.yaml` | Update `linked_platform_ids` to `['agibot-a2', 'unitree-g1']` identically in adapter & JSONL (`0`-diff replay) |
| `W1-06` | `embodied_models` + `embodied-vla.ts` (`tri-lbm`, `figure-helix`) | `secondary_source_ids: []` despite existing verified canonical sources | Existing `src-p503-bd-atlas-evolution` (`tri-lbm`) & `src-p503-figure-bmw-2025` (`figure-helix`) | Backfill both `secondary_source_ids` identically in adapter & JSONL (`0`-diff replay) |
| `W1-07` | `embodied_models` + `embodied-vla.ts` (`sim_to_real_rl` taxonomy) | **`0/24`** rows carry `architecture_type: 'sim_to_real_rl'` | Live-fetch `arXiv:2109.11978` (ETH Zurich Isaac Gym) & `arXiv:2502.01143` (CMU/NVIDIA ASAP) via `VLA_ARXIV_IDS` (`17 → 19`, `3.1s` pacing) + reuse `src-p503-bd-atlas-evolution`/`src-p503-bd-robot-hands` | Append `eth-isaac-gym-walk-in-minutes`, `cmu-nvidia-asap` (linked to `unitree-g1`), and `boston-dynamics-atlas-rl` (linked to `boston-dynamics-atlas-electric`) (`24 → 27`, **`4/4` architectures**, `0`-diff replay, `0` new duplicate URLs) |
| `W1-08` | `embodied_models` + `embodied-vla.ts` (`nvidia-groot-n1`, `nvidia-groot-n1-5`, `google-gemini-robotics`) | Empty `linked_platform_ids: []` for evaluated Fourier GR-1 & Apptronik Apollo platforms | Paired with `W1-16` (`fourier-gr1`, `apptronik-apollo`) | Link `nvidia-groot-n1` & `nvidia-groot-n1-5` → `['fourier-gr1']` and `google-gemini-robotics` → `['apptronik-apollo']` identically in adapter & JSONL (`0`-diff replay) |
| `W1-09` | `occupation_exposure` + `onet-oews.ts` (`6` exact 1:1/child SOC-2010 crosswalks) | `51-2090`, `51-2028`, `51-9161`, `53-7065`, `31-1131`, `31-1132` have `felten_aioe_score: null` | Cached `.cache/raw/onet-oews/2026-12-27/felten-aioe-appendix-6b077608.xlsx` (`51-2092: -0.8305`, `51-2022/51-2023: -0.5613`, `51-4011: -0.6737`, `43-5081: -0.7893`, `31-1014: -0.9040`, `31-1015: -1.6792`) | Add auditable `FELTEN_SOC2018_TO_SOC2010_CROSSWALK` map in `onet-oews.ts`, tag `notes`, append `SRC_FELTEN_2021`; preserve all `17` `P5.07` columns (`0`-diff dual replay on `onet-oews` & `robotics-tco`) |
| `W1-10` | `occupation_exposure` + `onet-oews.ts` (`3` exact 2→1 SOC-2010 merge crosswalks) | `35-3023`, `31-1120`, `15-1252` have `felten_aioe_score: null` | Cached `felten-aioe-appendix-6b077608.xlsx` (`35-3021/35-3022: -0.5078`, `31-1011/39-9021: -0.6094`, `15-1132/15-1133: 1.2421`) | Compute unweighted mean identically to `entry.onetCodes` (**`54/64 → 63/64 = 98.4%`**; leave `15-2051` Data Scientists honestly `null`; `0`-diff dual replay) |
| `W1-11` | `orgs.yaml` (`fourier-intelligence`, `apptronik`) | Absent from canonical org registry (`291` rows) despite Omdia #6 & GR00T/Gemini Robotics evaluation platforms | Official domains (`https://www.fftai.com`, `https://apptronik.com`) + `src-rob-scmp-omdia-2025` / `src-vla-arxiv-2503-20020` | Append `fourier-intelligence` (`CN`, `robotics_oem`) and `apptronik` (`US`, `robotics_oem`) preserving all YAML comments (`291 → 293`) |
| `W1-12` | `orgs.yaml` (`agility-robotics` `sec_cik`) | Nasdaq `AGLT` listing (`2026-11-05` via Churchill Capital Corp XI) still has `sec_cik: null` | Live read-only `data.sec.gov` ticker/CIK query in Tick 2 (`src-p503-agility-aglt-nasdaq`) | Populate `sec_cik` **only if EDGAR-verified** for `AGLT` / Agility Robotics / Churchill Capital Corp XI (else leave `null` honestly) |
| `W1-13` | `platforms.yaml` (`galbot-g1`) | Counterpoint H1 2026 `#3` (`1,100` units) / Q3 2026 `#5` (`5.0%`) absent from `robot_platforms` AND **`humanoid_wheeled` = `0/10`** | Existing `src-rob-cp-humanoid-h1-2026`, `src-rob-cp-humanoid-q3-2026` (+ optional cached official product page) | Add `galbot-g1` (`galbot`, `humanoid_wheeled`, `commercial_pilot`, `1,100` `2026-H1`, honest `null` undisclosed BOM/ASP) |
| `W1-14` | `platforms.yaml` (`leju-kuavo`) | Counterpoint 2025 (`5%`) / H1 2026 `#5` (`650` units) absent from `robot_platforms` | Existing `src-rob-cp-humanoid-2025`, `src-rob-cp-humanoid-h1-2026`, `src-rob-scmp-omdia-2025` | Add `leju-kuavo` (`leju-robotics`, `humanoid_bipedal`, `commercial_pilot`, `650` `2026-H1`, honest `null` undisclosed BOM/ASP) |
| `W1-15` | `platforms.yaml` (`booster-t1`) | Counterpoint Q3 2026 `#4` (`5.3%` share) absent from `robot_platforms` | Existing `src-rob-cp-humanoid-q3-2026` | Add `booster-t1` (`booster-robotics`, `humanoid_bipedal`, `commercial_pilot`, `verified_annual_shipments_units: null` since share only disclosed) |
| `W1-16` | `platforms.yaml` (`fourier-gr1`, `apptronik-apollo`) | Omdia 2025 `#6` shipper & primary GR00T/Gemini Robotics evaluation platforms absent | Existing `src-rob-scmp-omdia-2025`, `src-vla-arxiv-2503-14734`, `src-vla-arxiv-2503-20020` (+ optional verified official pages) | Add `fourier-gr1` & `apptronik-apollo` (`10 → 15`, honest `null` undisclosed BOM/ASP/shipments); update `robotics-audit.test.ts` (`10→15`, `8→13` humanoid) & `forecast-scorer.test.ts` (`oemPlatformCount: 10→15`) |
| `W1-17` | **Honest Upstream-Null Ledger** (`8` tables) | `real_world_rcts` (`23/24` `n`, `20/24` `eff`, `24/24` `ci`), `embodied_models` (`100%` intervention `%`), `platforms.yaml` (`amazon` ASP / `fanuc` battery / private BOMs), `deployments.jsonl` (`3` Amazon headcount-only, IFR pre-2019), `macro_labor_series` (CN NBS `403`, ILOSTAT lag), `occupation_exposure` (`15-2051`), `forecasts` (`fcst-mc-43263` CDF IQR, future outcomes, `#39129` `403`), `claim_audits` line `1` | Confirmed genuinely absent in raw cache / EDGAR / OpenAlex abstracts / BLS / Metaculus | **DO NOT IMPUTE / BYPASS**. Preserve honestly as `null` for Wave 4 5-state `phase5-inventory.ts` |
| `W1-18` | **Wave 2–4 Handoffs** | `166` existing `local_path: null` Phase 5 sources (+`2` new W1 arXiv papers; `78+` permissive SPDX open-cards; `17+` arXiv OpenAlex citations), `content/robotics/README.md` + individual dossiers, `phase5-inventory.ts` + Pass `4ap` + FAIR `0.5.0-phase5` | Live SQLite pre-scan | Cleanly deferred to Waves 2 (`phase5-cards.ts` + `blockers.yaml` Phase 5 `source_ids`), 3 (dossiers & CLI sync), and 4 (`phase5-inventory.ts`, Pass `4ap`, FAIR sync) |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — Pipeline Adapters & Unit Tests (`packages/pipeline`)
- **`packages/pipeline/src/adapters/embodied-vla.ts`**:
  - Extend `VLA_ARXIV_IDS` (`17 → 19`) with `'2109.11978'` (ETH Zurich *Learning to Walk in Minutes Using Massively Parallel Deep Reinforcement Learning*) and `'2502.01143'` (CMU/NVIDIA *ASAP: Aligning Simulation and Real-World Physics for Learning Agile Humanoid Whole-Body Skills*), plus entries in `ARXIV_SOURCE_META`.
  - Populate `sim_engine_or_dataset_notes` on `tesla-optimus-e2e-vla`.
  - Update `linked_platform_ids`: `nvidia-groot-n1-6` → `['agibot-a2', 'unitree-g1']`; `nvidia-groot-n1` & `nvidia-groot-n1-5` → `['fourier-gr1']`; `google-gemini-robotics` → `['apptronik-apollo']`.
  - Update `secondary_source_ids`: `tri-lbm` → `['src-p503-bd-atlas-evolution']`; `figure-helix` → `['src-p503-figure-bmw-2025']`.
  - Append `3` `sim_to_real_rl` models (`eth-isaac-gym-walk-in-minutes`, `cmu-nvidia-asap`, `boston-dynamics-atlas-rl`) in `buildEmbodiedModelsCatalog()` (`24 → 27`), updating PRISMA counts accurately.
- **`packages/pipeline/src/adapters/onet-oews.ts`**:
  - Export `FELTEN_SOC2018_TO_SOC2010_CROSSWALK` covering the `9` exact BLS SOC-2010 predecessor mappings (`51-2090`, `51-2028`, `51-9161`, `53-7065`, `31-1131`, `31-1132`, `35-3023`, `31-1120`, `15-1252`).
  - Resolve `feltenScore` via direct lookup first, then unweighted mean of crosswalked SOC-2010 codes (leaving `15-2051` honestly `null`); document crosswalk provenance in `notes` and append `SRC_FELTEN_2021` to `secondary_source_ids`.
- **Tests**:
  - `packages/pipeline/test/embodied-vla.test.ts`: Update `24 → 27` count, assert `sim_to_real_rl` `=== 3` (`4/4` architectures covered), `0` null `sim_engine_or_dataset_notes`, and `0`-diff offline replay.
  - `packages/pipeline/test/onet-oews.test.ts`: Add unit test verifying `FELTEN_SOC2018_TO_SOC2010_CROSSWALK` direct + multi-code averaging and `15-2051` honest `null`, plus `0`-diff offline replay.

### Component 2 — Registries & Platforms (`data/` — Preserve All YAML Comments!)
- **`data/registries/orgs.yaml`**: Append `fourier-intelligence` and `apptronik` (`291 → 293`); populate `agility-robotics.sec_cik` only if live-verified on `data.sec.gov` for `AGLT` / Churchill Capital Corp XI.
- **`data/registries/blockers.yaml`**: Append `'dexterous-tactile-hands'` to `blk/geopolitical-chokepoint-shock.linked_chokepoint_ids` (`14 → 15`, leaving `source_ids` untouched until Wave 2).
- **`data/robotics/platforms.yaml`**: Append `galbot-g1` (`humanoid_wheeled`), `leju-kuavo`, `booster-t1`, `fourier-gr1`, and `apptronik-apollo` (`10 → 15`, honest `null` undisclosed specs; note: check Pass `4ah`/`4aj` compliance on every field).

### Component 3 — Canonical Observations, Robotics & Synthesis (`data/`)
- **`data/observations/sources.jsonl`**: Merge `2` newly cached arXiv Atom API sources (`src-vla-arxiv-2109-11978`, `src-vla-arxiv-2502-01143`) via `embodied-vla` adapter + merge flow (`dup_urls === 4` unchanged).
- **`data/robotics/embodied-models.jsonl`**: Merge `24 → 27` rows (updating `tesla-optimus-e2e-vla`, `nvidia-groot-n1`, `nvidia-groot-n1-5`, `nvidia-groot-n1-6`, `google-gemini-robotics`, `tri-lbm`, `figure-helix`, and adding the `3` `sim_to_real_rl` rows).
- **`data/robotics/occupation-exposure.jsonl`**: Merge `64` rows with `63/64` non-null `felten_aioe_score` while verifying all `17` `P5.07` TCO/S-curve columns stay byte-for-byte identical.
- **`data/observations/milestones.jsonl`**: Append `14` Ring 2B milestones (`55 → 69`), strictly citing existing Phase 5 `source_id`s (`inP4=false`).
- **`data/synthesis/findings.jsonl`**: Update `linked_mechanism_ids` / `linked_blocker_ids` on Findings `#68` (`P5.01`), `#71` (`P5.04`), and `#72` (`P5.05`), leaving `source_ids` untouched.

### Component 4 — CLI Unit Test Updates (`packages/cli/test/`)
- **`packages/cli/test/robotics-audit.test.ts`**: Update `platformSummary` assertions (`totalPlatforms: 10 → 15`, `humanoidPlatforms: 8 → 13`, `industrialOrAmrControls: 2` unchanged).
- **`packages/cli/test/forecast-scorer.test.ts`**: Update `rs.liveRing2bAnchors.oemPlatformCount` (`10 → 15`).

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite Verification Queries (after `bun run build:db`)**:
   - `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
   - Milestones: `SELECT COUNT(*) AS total, SUM(CASE WHEN linked_entity_ids = '[]' THEN 1 ELSE 0 END) AS empty_links FROM milestones;` → **`69 | 0`**.
   - SPOF-to-blocker linkage: verify `0 / 19` chokepoints unlinked in `blockers.linked_chokepoint_ids` (`dexterous-tactile-hands` linked to `blk/geopolitical-chokepoint-shock`).
   - Phase 5 Findings: verify `9 / 9` `P5.*` findings have non-empty `linked_mechanism_ids`, `linked_blocker_ids`, and `linked_regime_ids`.
   - Embodied models: `SELECT architecture_type, COUNT(*) AS n FROM embodied_models GROUP BY architecture_type;` → **4/4** buckets populated (`sim_to_real_rl = 3`, total `27`); `SUM(CASE WHEN sim_engine_or_dataset_notes IS NULL THEN 1 ELSE 0 END) = 0`.
   - Occupation exposure: `SELECT COUNT(*) AS total, SUM(CASE WHEN felten_aioe_score IS NULL THEN 1 ELSE 0 END) AS null_felten FROM occupation_exposure;` → **`64 | 1`** (only `15-2051`).
   - Robot platforms: `SELECT form_factor, COUNT(*) AS n FROM robot_platforms GROUP BY form_factor;` → `humanoid_wheeled = 1`, total **`15`**.
   - Duplicate URLs & bash-`$` sweep: `dup_urls === 4` unchanged; `0` encoding/shell-`$` corruption hits across all `data/`.
2. **Offline Adapter Replay (`0` Diffs & `0` Staged File Drift)**:
   - Run `bun run sync <adapter> --offline --dry-run` for all `7` Phase 5 adapters (`robotics-deployments`, `embodied-vla`, `robotics-spof-claims`, `labor-unemployment`, `onet-oews`, `robotics-econometrics`, `robotics-tco`) plus `phase4-cards` and `ring1b-cards`.
3. **Certified Inventory Regression & All `5` Ring 2B Analytical CLIs**:
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`**.
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,312`**.
   - `bun run inventory:phase4 --json` → **`unfilled_gap === 0 / 7,856`** (`1,316` entities).
   - Re-run `bun run analyze:robotics-scaling`, `bun run analyze:robot-labor`, `bun run analyze:robotics-tco`, `bun run analyze:dual-front`, and `bun run score-forecasts` (`0` errors / `NaN` / `Infinity`).
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-5): convergence wave 1 — Forensic Gap Scan & Deep Data / Entity Expansion" --branch auto/phases-4-8 --mode implement --unit phase_5_convergence_w1 --json`.
   - Advance `stage` → `CONVERGENCE_W2` + `append_history` (`action: "convergence_w1"`, `step_or_round: "W1"`) via `bun run runner:set-state`.
