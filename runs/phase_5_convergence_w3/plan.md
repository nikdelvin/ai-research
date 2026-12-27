# Implementation Plan — Phase 5 Convergence Wave 3 (`phase_5_convergence_w3`: Complete Individual Entity Dossiers & Analytical / Cross-Ring Findings Re-Sync)

## Goal Description
Execute **Phase 5 Convergence Wave 3** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — bringing **`100%` of Phase 5 (Ring 2B — Paper VI) canonical entities, monographs, cross-ring master indexes, Paper VIII synthesis records, generated `vla-*.md` source digests, and `SPEC.md` §3.2/§4.3B calibrations** into exact 1:1 numerical and provenance alignment with post-Wave-1/Wave-2 `dist/ai-research.sqlite` (`66,965` canonical rows across `50/55` populated tables, `57` SQL views / `58` JSON exports, `ADAPTER_REGISTRY = 50`, `1,996 / 1,996 = 100.0%` local `.md` sources), with **zero retired files, zero broken relative links (`V07`), zero encoding defects (`V08`), zero modifications to Phase 2–4 historical monographs, `0`-diff / `0`-staged-file-drift offline replay across `11` adapters, and `3/3` certified inventories locked at `0` `unfilled_gap`**.

Scope summary across 4 concrete workstreams:
1. Author **`3` new flat-topology Ring 2B Markdown files** under `content/robotics/` closing `100%` of entity-level dossier coverage ahead of Wave 4's `phase5-inventory.ts`: `README.md` (Master Ring 2B Index + `10` SQL views + `3` Layer-6 SPOFs + `14` W1 milestones + `5` CLIs), `robot-platforms-catalog.md` (`15/15` `robot_platforms` 1:1 anchored profiles), and `embodied-models-catalog.md` (`27/27` `embodied_models` 1:1 anchored profiles across `4/4` architectures with `19/19` Wave 2 OpenAlex CC0 citations & `4` verbatim Apache-2.0 open-card links).
2. Surgically reconcile all **`9/9` existing `content/robotics/*.md` monographs** (`P5.01`–`P5.09`) — notably `P5.02` (`24→27` models, openness `11 L0 / 7 L1 / 5 L2 / 3 L3 / 1 L4`, `0/27` intervention, `19/19` OpenAlex citations), `P5.03` (`10→15` platforms, updated VLA link counts, `AGLT` CIK `0002074973`, `19/19` blocker link, `34` blocker sources), `P5.05` (`54/64 → 63/64` Felten AIOE crosswalk, `ρ = 0.8478` / `r = 0.8743`, `4` flagship §3 rows filled, `15-2051` honestly `null`), header/link updates on `P5.01`/`04`/`06`/`07`/`08`/`09`, and concise Academic/Non-Investment-Advice banners on the `3` omitting files (`12/12` Ring 2B coverage).
3. Eliminate stale `"3 deferred robotics nodes (P5.03)"` and blocker-count drift across **`4` cross-ring files** (`data/registries/blockers.yaml` prose only, `content/macro/README.md`, `content/audits/structural-blockers-and-regimes.md`, `content/audits/README.md`) with **zero `source_ids` edits** and full Ring 4 vs. Ring 2B isolation preserving `inventory:phase4` (`0 / 7,856`).
4. Re-sync **`data/synthesis/findings.jsonl`** (`#69` `P5.02` incl. `title` `0/24→0/27`, `#70` `P5.03`, `#72` `P5.05`; `76` rows unchanged, zero `source_ids` edits), refresh the **`21` `content/sources/digests/vla-*.md` files** via `bun run sync phase5-cards --offline && bun run merge <run-id> --apply` so `phase5-cards` stays `0`-drift replayable (`prisma_logs: 124 → 125`, `66,965 → 66,966`), minimally update **`data/synthesis/mechanisms.yaml`** (`3` mechanisms, YAML comments & `source_ids` intact), and calibrate **`SPEC.md` §3.2 & §4.3B** — while deferring FAIR `0.5.0-phase5`, `phase5-inventory.ts`, `phase5-inventory.test.ts`, and Pass `4ap` cleanly to **Wave 4**.

---

## Locked Decisions From `grill.md`
- **`P5-W3-Q1` (Dossier Granularity & Missing `content/robotics/` Index)**: Keep all `9` existing monographs (`0` retired, `0` broken links) in flat `content/robotics/` topology and author `3` new SQLite-anchored files: `README.md`, `robot-platforms-catalog.md` (`15/15`), and `embodied-models-catalog.md` (`27/27` across `4/4` architectures with Wave 2 OpenAlex citations & `4` Apache-2.0 open-card links).
- **`P5-W3-Q2` (Ring 2B Monograph Drift & Guardrail Banners)**: Surgically reconcile all `9/9` `content/robotics/*.md` files (`P5.02`, `P5.03`, `P5.05` high-drift + `P5.01`/`04`/`06`/`07`/`08`/`09` targeted sync) and add concise Academic/Non-Investment-Advice banners to the `3` omitting files (`ifr-industrial-and-humanoid-deployments-2026`, `embodied-ai-vla-and-moravec`, `onet-oews-eight-sector-exposure` → `12/12` Ring 2B coverage).
- **`P5-W3-Q3` (Cross-Ring Indexes & `blockers.yaml` Prose)**: Update `data/registries/blockers.yaml` (`blk/geopolitical-chokepoint-shock.mechanism` `16/19 → 19/19`, `source_ids` untouched), `content/macro/README.md` (`19/19` audited, `1,996` sources, link Ring 2B), `content/audits/structural-blockers-and-regimes.md` (live SQLite counts across all `13` blockers & `5` regimes), and `content/audits/README.md` (preserve isolated Ring 4 tables + add Ring 2B bridge note).
- **`P5-W3-Q4` (Synthesis, `phase5-cards` Digest Parity & `SPEC.md`)**: Sync `#69` (`0/27` title + W1/W2 stats), `#70`, `#72` (`76` rows, zero `source_ids` edits) + mandatory `phase5-cards --offline` merge refreshing the `21` `vla-*.md` digests (`0` `sources.jsonl` diffs, `0` post-merge replay drift); update `3` mechanisms minimally (YAML comments & `source_ids` intact); calibrate `SPEC.md` §3.2 & §4.3B; defer FAIR `0.5.0-phase5` / `phase5-inventory.ts` / Pass `4ap` to Wave 4.
- **`P5-W3-Q5` (Phase 2–4 Preservation & Full Gate)**: Preserve all Phase 2–4 historical monographs untouched; enforce `10` coupled analytical CLIs, `V06`/`V07`/`V08`/`V10`/bash-`$` sweeps, `11`-adapter `--offline --dry-run` `0`-diff/`0`-drift replay, `3/3` epistemic inventories (`0` gap), and `bun run format && bun run ci`.

---

## Guardrails, Locked Test Counts & Wave 3→4 Scope Boundary
- **Epistemic / Legal / Security / Non-Pooling Guardrails (`AGENTS.md` §4)**:
  - **Academic Non-Investment-Advice Framing**: `100%` (`12/12`) of `content/robotics/*.md` files carry an explicit academic research / non-investment-advice notice after Wave 3.
  - **Zero Cross-Unit Pooling**: Never pool incompatible humanoid trackers (`IFR` `>140 cm` vs. `Omdia` vs. `Counterpoint`), cross-country slack metrics (`U-6` / `SLACK` / `LU2`), `CN 25+` vs. `25–54` EPOP, causal robot-labor studies, `claim_audits` `hype_delta`, or multi-horizon forecasts into a grand mean.
  - **Honest Null Preservation**: Undisclosed OEM BOM/ASP/shipments (`booster-t1`, `apptronik-apollo`, `fourier-gr1`, `galbot-g1`, `leju-kuavo`), `0/27` VLA continuous production intervention rates, and `15-2051` Data Scientists Felten AIOE stay honestly `null` / `unreported` (zero imputation, zero synthetic SHAs, zero WAF/HF-gate bypass).
  - **YAML Comment & `source_ids` Preservation**: Edit `data/registries/blockers.yaml` and `data/synthesis/mechanisms.yaml` minimally in place without stripping comments or altering any `source_ids` array.
  - **Link & Encoding Integrity**: `0` broken relative links (`V07`), `0` `U+FFFD` / disallowed control chars (`V08`), `0` genuine bash-`$` corruptions, `0` unlinked / `<200B` digests (`V10`).
- **Exact Locked Canonical Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 55` (`50` populated tables) · `57` SQL views / `58` JSON exports · `ADAPTER_REGISTRY.length === 50`
  - Total canonical rows: `66,965` pre-W3 → **`66,966`** post-W3 (`prisma_logs: 124 → 125` from offline `phase5-cards` digest-parity refresh; all other `49` populated table counts unchanged)
  - `sources === 1,996` (`0` `null` `local_path`, `272` open-cards + `1,724` digests; `181` Phase 5 canonical sources, `19/19` `src-vla-arxiv-*` OpenAlex CC0 hits)
  - `robot_platforms === 15` (`12` `humanoid_bipedal`, `1` `humanoid_wheeled`, `1` `amr_warehouse`, `1` `industrial_arm`)
  - `embodied_models === 27` (`13` `vla_end_to_end`, `9` `hierarchical_vlm_policy`, `2` `world_model_action`, `3` `sim_to_real_rl`; openness **`11 L0 / 7 L1 / 5 L2 / 3 L3 / 1 L4`**; `7` teleop, `1` sim, `11` motor Hz, `4` sem Hz, `0` intervention, `0` null `sim_engine_or_dataset_notes`)
  - `robotics_deployments === 107` · `occupation_exposure === 64` (`63/64` Felten non-null; `15-2051` honest `null`) · `milestones === 69` (`14` Ring 2B)
  - `supply_chokepoints === 19` (`19/19` audited, `19/19` blocker-linked, `24` edges) · `blockers === 13` (`blk/macro-demand-fiscal-shock`: `34` sources; `blk/geopolitical-chokepoint-shock`: `15` SPOFs, `34` sources) · `regimes === 5`
  - `real_world_rcts === 71` (`47` P4 + `24` `physical_robotics`) · `claim_audits === 48` (`38` P4 + `10` P5) · `forecasts === 88` (`56` P4 + `32` P5; `33` in `v_robotics_forecast_scorecard`)
  - `synthesis_findings === 76` · `cross_ring_mechanisms === 6` · `orgs === 293` (`agility-robotics.sec_cik = '0002074973'`)
  - `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,312` · `inventory:phase4` `unfilled_gap === 0 / 7,856` (`1,316` entities)
- **Wave 3 → Wave 4 Handoff (`phase_5_convergence_w4`)**:
  - Wave 4 owns `packages/cli/src/phase5-inventory.ts` (`bun run inventory:phase5` reusing `computePhase5SourceIds() === 181` → `.md`/`.csv`/`.json`/standalone `.html`), `packages/cli/test/phase5-inventory.test.ts` locking `unfilled_gap === 0`, Validator Pass **`4ap`** (+ negative tests in `pipeline.test.ts`), and FAIR/doc version sync (`0.5.0-phase5` across `SPEC.md` L3, `CITATION.cff`, `dist/croissant.json`, `README.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md` Dashboard, CLI header, staging table count).

---

## Dossier Inventory Checklist (Live SQLite & Filesystem Pre-Scan)

### Table A — New Flat-Topology Ring 2B Index & Entity Catalogs (`3` New Files)
| Target Path | Canonical Entities Covered (1:1) | Anchored SQLite Views / Queries | Required Key Content |
| :--- | :--- | :--- | :--- |
| `content/robotics/README.md` | **`9` Ring 2B monographs** (`P5.01`–`P5.09`) + **`2` entity catalogs** + **`10` Ring 2B SQL views** + **`3` Layer-6 SPOFs** (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`) + **`14` W1 Ring 2B milestones** + **`5` Ring 2B CLIs** | `v_robotics_deployments_panel`, `v_robotics_platforms`, `v_embodied_vla_landscape`, `v_robotics_oem_scaling_audit`, `v_comparative_labor_and_robot_density`, `v_occupation_exposure_panel`, `v_robotics_causal_econometrics`, `v_robotics_tco_replacement_curves`, `v_dual_front_exposure_summary`, `v_robotics_forecast_scorecard`, `SELECT * FROM milestones ORDER BY date` | Academic/Non-Investment-Advice banner; full `P5.01`–`P5.09` index; `14`-row Ring 2B milestone timeline; `3`-row Layer-6 SPOF summary (`19/19` DAG complete, `19/19` blocker-linked); `10`-view SQLite & `5`-CLI reference; cross-ring links to `../macro/README.md`, `../audits/README.md`, `../models/README.md`, `../audits/structural-blockers-and-regimes.md` |
| `content/robotics/robot-platforms-catalog.md` | **`15 / 15` `robot_platforms`** (`12` `humanoid_bipedal`: `1x-neo`, `agibot-a2`, `agility-digit`, `apptronik-apollo`, `booster-t1`, `boston-dynamics-atlas-electric`, `figure-02`, `fourier-gr1`, `leju-kuavo`, `tesla-optimus-gen3`, `ubtech-walker-s`, `unitree-g1`; `1` `humanoid_wheeled`: `galbot-g1`; `2` mature controls: `amazon-proteus-amr`, `fanuc-industrial-6axis-ref`) | `SELECT * FROM v_robotics_oem_scaling_audit ORDER BY id`, `SELECT * FROM robot_platforms ORDER BY id`, `orgs`, `claim_audits`, `embodied_models`, `sources` | Academic/Non-Investment-Advice banner; master 15-row summary table; **15 dedicated `### <Name> {#<id>}` sections** showing org/country/SEC CIK (`agility-robotics: 0002074973`), form factor, status, specs (honest `unreported`/`null`), claimed vs. verified shipments & ratio, teleop/AI stack, linked `embodied_models` (`unitree-g1: 3`, `agibot-a2/boston-dynamics-atlas-electric/figure-02/fourier-gr1: 2`, `1x-neo/apptronik-apollo/tesla-optimus-gen3: 1`, rest `0`), linked `claim_audits`, and relative links to local `../sources/{open-cards,digests}/*.md` |
| `content/robotics/embodied-models-catalog.md` | **`27 / 27` `embodied_models`** grouped across **`4/4` `architecture_type` buckets** (`13` `vla_end_to_end`, `9` `hierarchical_vlm_policy`, `2` `world_model_action`, `3` `sim_to_real_rl`) | `SELECT m.*, s.citation_count, s.citation_velocity_per_yr, s.local_path, s.license_spdx FROM embodied_models m LEFT JOIN sources s ON m.source_id = s.source_id ORDER BY m.architecture_type, m.release_date, m.id`, `v_embodied_vla_landscape` | Academic/Non-Investment-Advice banner; summary distribution (`arch 13/9/2/3`, openness **`11/7/5/3/1`**, `7/27` teleop, `1/27` sim, `11/27` motor Hz, `4/27` sem Hz, `0/27` intervention, `0/27` null sim notes); **27 dedicated `### <Name> {#<id>}` sections** with live **Wave 2 OpenAlex CC0 citation counts & velocities** (`19/19` `src-vla-arxiv-*` + `RT-2` `4,744`), linked platform anchors (`./robot-platforms-catalog.md#<pid>`), and clickable relative links to all **`4` Apache-2.0 open-cards** (`vla-github-isaac-groot.md`, `vla-github-openpi.md`, `vla-github-unitree-unifolm.md`, `vla-hf-lerobot-smolvla-base.md`) and digests |

### Table B — Existing Ring 2B Monographs Reconciliation Checklist (`content/robotics/`: `9 / 9` Files)
| File | Drift Severity | Exact Wave 3 Action |
| :--- | :---: | :--- |
| `content/robotics/embodied-ai-vla-and-moravec.md` (`P5.02`) | **High** | Add Non-Investment-Advice banner; sync `n = 24 → 27` (`13` `vla_end_to_end`, `9` `hierarchical_vlm_policy`, `2` `world_model_action`, **`3` `sim_to_real_rl`**: `eth-isaac-gym-walk-in-minutes`, `cmu-nvidia-asap`, `boston-dynamics-atlas-rl`); openness **`11 L0 / 7 L1 / 5 L2 / 3 L3 / 1 L4`**; disclosure rates (`7/27` `25.9%` teleop, `1/27` `3.7%` sim, `11/27` `40.7%` motor Hz, `4/27` `14.8%` sem Hz, **`0/27` `0.0%`** intervention, `0/27` null sim notes); add `3` W1 rows & updated platform FKs (`agibot-a2`, `fourier-gr1`, `apptronik-apollo`) to §2; add live Wave 2 OpenAlex CC0 citation highlights (`19/19` `src-vla-arxiv-*`, led by `OpenVLA 6,278`, `π0 4,964`, `Octo 3,057`, `GR00T N1 2,561`, `DROID 1,964`, `ETH legged_gym 1,559`, `RT-2 4,744`) + links to `4` Apache-2.0 open-cards & `./embodied-models-catalog.md` |
| `content/robotics/humanoid-scaling-and-optimus-audit.md` (`P5.03`) | **High** | Sync `10 → 15` platforms (`13` humanoid [`12` bipedal + `1` wheeled `galbot-g1`] + `2` controls; append `galbot-g1`, `leju-kuavo`, `booster-t1`, `fourier-gr1`, `apptronik-apollo` to §2 table with honest `n/a` undisclosed BOM/ASP/shipments); update live linked-VLA counts (`boston-dynamics-atlas-electric: 1→2`, `agibot-a2: 1→2`, `unitree-g1: 2→3`, `fourier-gr1: 2`, `apptronik-apollo: 1`); note W1 `agility-robotics` SEC CIK `0002074973`, W1 `dexterous-tactile-hands` blocker link (`19/19`), W2 `+6` `blk/geopolitical-chokepoint-shock` sources (`28→34`); link `./robot-platforms-catalog.md` |
| `content/robotics/onet-oews-eight-sector-exposure.md` (`P5.05`) | **High** | Add Non-Investment-Advice banner; update §1 pre-`P5.07` null note (now `64/64` populated in `P5.07`, linking `./repetitive-workspace-replacement-curves.md`); populate `4` recovered §3 flagship Felten cells (`53-7065: -0.7893`, `31-1120: -0.6094`, `35-3023: -0.5078`, `51-2090: -0.8305`); sync §5 Felten triangulation (`54/64 ρ = 0.8649` → **`63/64` [`98.4%`], only `15-2051` Data Scientists honestly `null`; Eloundou human vs. Felten `ρ = 0.8478`, Pearson `r = 0.8743`; GPT-4 vs. Felten `ρ = 0.8215`, `r = 0.8555`**) |
| `content/robotics/ifr-industrial-and-humanoid-deployments-2026.md` (`P5.01`) | Moderate | Add Non-Investment-Advice banner; sync header/§4 (`80 → 107` `robotics_deployments`, `10 → 15` `robot_platforms`, `50 → 58` JSON exports); replace "deferred to `P5.03`" with links to `./humanoid-scaling-and-optimus-audit.md` & `./robot-platforms-catalog.md` |
| `content/robotics/comparative-labor-and-robot-density.md` (`P5.04`) | Light | Sync L3 snapshot (`66,760` / `52` / `53` → `66,966` / `57` / `58`); link completed `./empirical-robot-employment-studies.md` (`P5.06`) in §5 |
| `content/robotics/empirical-robot-employment-studies.md` (`P5.06`) | Light | Keep all verified numbers intact; add clean relative links in §8 to completed `./repetitive-workspace-replacement-curves.md` and `./dual-front-unemployment-synthesis.md` |
| `content/robotics/repetitive-workspace-replacement-curves.md` (`P5.07`) | Light | Sync L162 `0/24` VLAs → **`0/27`** embodied models; link completed `./dual-front-unemployment-synthesis.md` and `./preregistered-robotics-forecasts.md` in §8 |
| `content/robotics/dual-front-unemployment-synthesis.md` (`P5.08`) | Light | Sync `0/24 → 0/27` embodied models, `56 → 88` forecasts (linking `./preregistered-robotics-forecasts.md`), `56/57 → 57/58` views; clarify `blk/macro-demand-fiscal-shock` now holds `34` cited sources (`22` P4 + `12` W2 P5, preserving Phase 4 Domain K lock `0 / 7,856`) |
| `content/robotics/preregistered-robotics-forecasts.md` (`P5.09`) | Light | Sync post-W1/W2 anchors (`10 → 15` platforms in §3, `24 → 27` / `0/24 → 0/27` embodied models in §4 & §8, `orgs = 291 → 293`, `sources = 1,994 → 1,996` `100%` local `.md`) |

### Table C — Cross-Ring Master Indexes & Registry Reconciliation (`4` Files — Zero `source_ids` Edits)
| File | Exact Wave 3 Action | Phase 4 Lock Check |
| :--- | :--- | :--- |
| `data/registries/blockers.yaml` | Update `blk/geopolitical-chokepoint-shock.mechanism` prose (`16/19 Ring 2 audited; 3 Ring 2B robotics deferred to P5.03` → `19/19 audited (16 Ring 2 + 3 Layer-6 Ring 2B robotics completed in P5.03)`); preserve all YAML comments, `id`, `name`, `ring`, and all `source_ids` (`34` unchanged) | `phase4-cards` & `phase5-cards` `0` drift; `phase4-inventory` `0 / 7,856` |
| `content/macro/README.md` | Update `16` Ring 2 audited + `3` deferred robotics → **`19/19` audited (`16` Ring 2 + `3` Layer-6 Ring 2B robotics completed in `P5.03`)**; update `1,828 → 1,996` `PrimarySource` count; flip `dexterous-tactile-hands`, `ndfeb-rare-earth-magnets`, and `precision-robot-actuators` rows from `no (P5.03)` to `yes` linking `../robotics/humanoid-scaling-and-optimus-audit.md`; add `[Ring 2B Robotics & Labor](../robotics/README.md)` to Cross-Ring Indexes | `phase4-inventory` Domain B (`supply_chokepoints`) stays `0` gap |
| `content/audits/structural-blockers-and-regimes.md` | Sync live SQLite counts for ALL `13` blockers and `5` regimes across `76` Paper VIII findings — specifically updating `blk/macro-demand-fiscal-shock` (`22 → 34` cited sources, `+3` `P5.08` tracking indicators, linked `P5.*` findings & Ring 2B links), `blk/geopolitical-chokepoint-shock` (`16/19 → 19/19` audited, `14 → 15` linked SPOFs incl. `dexterous-tactile-hands`, `28 → 34` cited sources, linked `P5.*` findings), and any other blocker/regime whose live SQLite finding count grew from `P5.01–P5.09` | `phase4-inventory` Domain K (`blockers_regimes_tier1`) stays `40` entities / `0` gap |
| `content/audits/README.md` | Keep Phase 4's isolated Ring 4 table counts (`47` RCTs / `39` claim audits / `56` forecasts) intact; add concise cross-ring bridge note & link to `[Ring 2B Robotics & Labor](../robotics/README.md)` noting combined repo totals (`71` `real_world_rcts`, `48` `claim_audits`, `88` `forecasts` across `9` domains) | Preserves clean Ring 4 vs. Ring 2B audit isolation |

### Table D — Coupled Analytical CLI Suites (`10`), Synthesis Ledgers, `21` Digest Parity Refresh & `SPEC.md`
- **`10` Coupled Analytical CLI Suites Re-Run in Tick 2 (`--json`, exit `0`, zero `NaN`/`Infinity`, 1:1 parity)**:
  1. `bun run analyze:robotics-scaling --json` (`15` platforms [`13` humanoid + `2` controls], `10` claims, `19/19` SPOFs, `0` pooled grand mean)
  2. `bun run analyze:robot-labor --json` (`24` studies, `6` regimes, `7/8` firm vs. `4/6` local/worker wedge, `pooledGrandMean: null`)
  3. `bun run analyze:robotics-tco --json` (`64` SOCs, `H1:supported`, `H2:supported`, `H3:mixed_conditional`, `pooledGrandMean: null`)
  4. `bun run analyze:dual-front --json` (`9` non-pooled sectors, `3` dual-exposed SOCs `6,792.34k`, `904.96k/yr` SPOF cap, `H1:mixed_conditional`, `H2:supported`, `H3:supported`)
  5. `bun run score-forecasts --json` (`88` rows = `53+35`, `9` domains, `roboticsSlice`: `33` rows, exact Murphy `5.55e-17` / OEM `0.0`)
  6. `bun run analyze:spof --json` (`19` nodes / `24` edges / `0` deferred / view parity `true`)
  7. `bun run analyze:rcts --json` (Phase 4 isolated `47` studies / `6` pillars)
  8. `bun run audit-claims --json` (`48` rows, zero pooled `hype_delta` grand mean)
  9. `bun run analyze:demand --json` (`16` indicators, `0/16` collapse triggers)
  10. `bun run macro-audit --json` (`$709.807B` TTM CapEx, `$1,014.01B–$1,861.98B/yr` hurdle)
- **Canonical Synthesis, `21` Digest Parity Refresh & `SPEC.md`**:
  - **`data/synthesis/findings.jsonl`** (`76` rows unchanged, **zero `source_ids` edits**, **zero `P2.*`/`P3.*`/`P4.*` edits**):
    1. `#69` (`P5.02`, `find-embodied-vla-teleop-bottleneck-dual-system-control-and-moravec-2-0-2026`): update `title` (`0/24 → 0/27`), `headline_claim`, `quantitative_effect_summary`, and `counter_evidence_and_limits` (`27` models, `4/4` arch incl. `3` `sim_to_real_rl`, openness `11/7/5/3/1`, `7/27` teleop, `1/27` sim, `11/27` motor Hz, `0/27` intervention, `0/27` null sim notes, `19/19` OpenAlex CC0 hits).
    2. `#70` (`P5.03`, `find-humanoid-oem-scaling-hype-gap-and-robotics-hardware-spof-wall-2026`): update `quantitative_effect_summary` (`10 → 15` platforms [`13` humanoids incl. `galbot-g1` + `2` controls], `AGLT` CIK `0002074973`, `19/19` blocker linkage; `title` unchanged).
    3. `#72` (`P5.05`, `find-onet-oews-eight-sector-physical-vs-cognitive-exposure-duality-2026`): update `quantitative_effect_summary` & `counter_evidence_and_limits` (`n=63/64` Felten crosswalk: Eloundou human vs. Felten `rho=0.8478`, Pearson `r=0.8743`; GPT-4 vs. Felten `rho=0.8215`; only `15-2051` Data Scientists honestly `null`; `title` unchanged).
  - **Mandatory `phase5-cards` Offline Digest-Parity Refresh**: run `bun run sync phase5-cards --offline && bun run merge <run-id> --apply` immediately after editing `#69.title` to update strictly the `21` `content/sources/digests/vla-*.md` files embedding `#69.title` (`0` `sources.jsonl` diffs; `prisma_logs: 124 → 125`, `66,965 → 66,966` total rows). Confirm `bun run sync phase5-cards --offline --dry-run` reports `0` data diffs AND `0` staged file drift.
  - **`data/synthesis/mechanisms.yaml`** (`6` mechanisms unchanged, YAML comments & `source_ids` intact):
    - `mech-slopification-to-wave3-telemetry`: append concise Wave 3B empirical clause (`P5.02` + W1/W2: `27` models, `4/4` arch, `88–10,000 h` across `7/27`, `1/27` sim `9.4×`, `0/27` intervention, `3–1,000 Hz`, `TRI LBM` `3/16` better / `4/16` worse).
    - `mech-spof-geopolitics-vs-defense-floor`: verify 1:1 parity with `analyze:spof` & `analyze:robotics-scaling`; note `15` canonical platforms / `19/19` blocker linkage.
    - `mech-dual-front-displacement-fiscal-contraction`: verify 1:1 parity with `analyze:robot-labor`, `analyze:robotics-tco`, `analyze:dual-front`; append concise `P5.09` forecast clause (`32` Ring 2B forecasts, `-27` to `-76 pp` spread vs. OEM/crowd baselines, `0.240` OEM Brier / `-0.080` BSS).
  - **`SPEC.md`**: add `├── robotics/<topic>.md` inside §3.2 directory tree (`L260–271`), and add a concise non-destructive **Phase 5 Empirical Calibration Note (`2026-12-28`, `P5.01–P5.09`)** beneath §4.3B (`L364`). Strictly defer version/FAIR/CLI-header bumps to **Wave 4**.

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New Flat-Topology Ring 2B Index & Entity Catalogs (`3` New Files)
- #### [NEW] `content/robotics/README.md`
- #### [NEW] `content/robotics/robot-platforms-catalog.md`
- #### [NEW] `content/robotics/embodied-models-catalog.md`

### Component 2 — Ring 2B Monograph Drift, Provenance & Guardrail Sync (`9` Modified Files)
- #### [MODIFY] `content/robotics/{embodied-ai-vla-and-moravec,humanoid-scaling-and-optimus-audit,onet-oews-eight-sector-exposure,ifr-industrial-and-humanoid-deployments-2026,comparative-labor-and-robot-density,empirical-robot-employment-studies,repetitive-workspace-replacement-curves,dual-front-unemployment-synthesis,preregistered-robotics-forecasts}.md`

### Component 3 — Cross-Ring Master Indexes & Registry Prose (`4` Modified Files)
- #### [MODIFY] `data/registries/blockers.yaml` (`mechanism` prose only; YAML comments & `source_ids` intact)
- #### [MODIFY] `content/macro/README.md`
- #### [MODIFY] `content/audits/structural-blockers-and-regimes.md`
- #### [MODIFY] `content/audits/README.md`

### Component 4 — Paper VIII Synthesis, `21` Digest Parity Refresh & `SPEC.md` (`3` Direct + `21` Generated Digests + `1` PRISMA Log)
- #### [MODIFY] `data/synthesis/findings.jsonl` (`#69`, `#70`, `#72` only; `76` rows unchanged, zero `source_ids` edits)
- #### [MODIFY] `data/synthesis/mechanisms.yaml` (`3` mechanisms minimally; YAML comments & `source_ids` intact)
- #### [MODIFY] `SPEC.md` (§3.2 directory tree + §4.3B Phase 5 Empirical Calibration Note)
- #### [REFRESH VIA `phase5-cards --offline` + `merge --apply`] `21` `content/sources/digests/vla-*.md` + `data/audits/prisma-logs.jsonl` (`124 → 125`)

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite Integrity & Locked Counts (after `bun run build:db`)**:
   - `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
   - Verify exact counts: `synthesis_findings === 76`, `cross_ring_mechanisms === 6`, `sources === 1,996` (`0` `null` `local_path`), `robot_platforms === 15`, `embodied_models === 27` (`11/7/5/3/1`, `0` null sim notes), `robotics_deployments === 107`, `occupation_exposure === 64` (`63/64` Felten non-null), `milestones === 69`, `supply_chokepoints === 19` (`19/19` audited & blocker-linked), `real_world_rcts === 71`, `claim_audits === 48`, `forecasts === 88`, `blockers === 13`, `regimes === 5`, `prisma_logs === 125`.
2. **All `10` Coupled Analytical CLI Suites (`--json`)**:
   - Execute all `10` commands in Table D; assert exit `0`, valid JSON, zero `NaN`/`Infinity`, and 1:1 parity across `content/robotics/`, `content/audits/structural-blockers-and-regimes.md`, `findings.jsonl`, and `mechanisms.yaml`.
3. **Repo-Wide Document & Hygiene Sweeps (`V06`, `V07`, `V08`, `V10`, bash-`$`, Banners)**:
   - `V06`: `0` orphan / `0` missing files across `content/sources/{open-cards,digests}/` vs. `sources.jsonl`.
   - `V07`: `0` broken relative links across root docs + `content/` (incl. anchor checks for `robot-platforms-catalog.md#<id>` and `embodied-models-catalog.md#<id>`).
   - `V08`: `0` `U+FFFD` / disallowed control chars across `data/` and `content/`.
   - `V10`: `0` `<200B` or `Total Linked Rows: 0` digests across all `1,724` digests.
   - Confirm `0` genuine bash-`$` corruptions and `12/12` `content/robotics/*.md` files carry an explicit Academic/Non-Investment-Advice notice.
4. **`11`-Adapter Offline Replay (`0` Data Diffs & `0` Staged File Drift)**:
   - Run `bun run sync <adapter> --offline --dry-run` for: `phase5-cards`, `phase4-cards`, `ring1b-cards`, `model-cards`, `embodied-vla`, `onet-oews`, `robotics-tco`, `robotics-deployments`, `robotics-spof-claims`, `robotics-econometrics`, `labor-unemployment`.
5. **All `3` Certified Epistemic Inventories (`0` `unfilled_gap`)**:
   - `bun run inventory:models --json` → `0 / 17,985`
   - `bun run inventory:ring1b --json` → `0 / 1,312`
   - `bun run inventory:phase4 --json` → `0 / 7,856` (`1,316` entities)
6. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-5): convergence wave 3 — Complete Individual Entity Dossiers & Analytical / Cross-Ring Findings Re-Sync" --branch auto/phases-4-8 --mode implement --unit phase_5_convergence_w3 --json`.
   - Advance `stage` → `CONVERGENCE_W4` + `append_history` (`action: "convergence_w3"`, `step_or_round: "W3"`) via `bun run runner:set-state`.
