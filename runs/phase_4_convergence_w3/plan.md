# Implementation Plan — Phase 4 Convergence Wave 3 (`phase_4_convergence_w3`: Complete Individual Entity Dossiers & Analytical / Cross-Ring Findings Re-Sync)

## Goal Description
Execute **Phase 4 Convergence Wave 3** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — bringing **`100%` of Phase 4 canonical entities, registries, monographs, cross-ring synthesis records, and `SPEC.md` calibrations** into exact 1:1 numerical and provenance alignment with post-Wave-1/Wave-2 `dist/ai-research.sqlite` (`61,407` canonical rows across `47/55` populated tables, `48` SQL views / `49` JSON exports, `1,828 / 1,828 = 100.0%` local `.md` sources), with **zero retired files, zero broken relative links (`V07`), zero encoding defects (`V08`), zero modifications to Phase 2/3 historical snapshots, and full 15-CLI + `bun run ci` verification**.

Scope summary across 4 concrete workstreams:
1. Author **`3` new flat-topology Markdown files** closing the only uncovered Phase 4 registries and missing directory indexes: `content/audits/structural-blockers-and-regimes.md` (`13/13` `blockers` + `5/5` `regimes`), `content/macro/README.md` (Ring 2 index + `19/19` `supply_chokepoints` + `8/8` `historical_bubbles` map), and `content/audits/README.md` (Ring 4 index + `9` Phase 4 monographs + `structural-blockers-and-regimes.md` + `2` Phase 2–3 epistemic inventories).
2. Reconcile **`content/models/README.md`** (`61,407` rows, live eval/compute counts, 15-flag Resolution Status Ledger) + all **`11` directly drifted Tier-1 model dossiers** + `chinchilla-70b.md` L31 (linking Wave 2 local digests and `src-arxiv-2009-03300` OpenAlex citations).
3. Eliminate all live numerical, provenance, and guardrail drifts across **Ring 4 (`content/audits/`: `6` files)** and **Ring 2 (`content/macro/`: `9` files)** — notably `P4.24` (`42→47` studies / `5→6` pillars / `45/45` SHA), `P4.28` (`3→4` confirmed incidents fixing `insurability_and_governance` `0→1`, `87→181` total header), `P4.26/27/29/30` (`181` `8/8` `0` deferred headers), `P4.05/07` Wave 2 SHA upgrades (`TRUMPF` `9/2`, `Schneider/Motivair` `25/1`), `P4.08–11` W1/W2 totals, and explicit Academic/Non-Investment-Advice banners on the `6` omitting Ring 2 dossiers.
4. Re-sync cross-ring synthesis records (`data/synthesis/findings.jsonl`: `3` `P4.*` rows, zero `P3.*` edits; `data/synthesis/mechanisms.yaml`: L546 `10.7% across 1,202 → 10.8% [30/279] across 1,199` + full 6-mechanism check) and substantive `SPEC.md` calibrations (`L727` broken path fix, `L738` live AI anchor, §8/§10 Phase 4 Empirical Calibration Notes), while keeping FAIR `0.4.0-phase4` / `phase4-inventory.ts` / Pass `4ag` cleanly deferred to **Wave 4**.

---

## Locked Decisions From `grill.md`
- **`P4-W3-Q1` (Dossier Granularity & Missing Registries)**: Keep all `52` existing Phase 4 dossiers intact (`0` retired, `0` broken links) inside `SPEC.md` §3.2's flat topology and author `3` new files: `content/audits/structural-blockers-and-regimes.md`, `content/macro/README.md`, and `content/audits/README.md`.
- **`P4-W3-Q2` (Tier-1 Model Dossier Reconciliation)**: Sync `content/models/README.md` (`61,407` rows, 15-flag Resolution Ledger) + `11` directly affected model dossiers (`gpt-2-xl`, `gpt-3-175b`, `pythia-12b`, `mixtral-8x7b`, `olmo-7b`, `llama-3.1-405b`, `o1-preview`, `qwen-2.5-72b`, `deepseek-v3`, `deepseek-r1`, `claude-4-sonnet`) + `chinchilla-70b.md` L31; leave the `10` verified-clean dossiers untouched.
- **`P4-W3-Q3` (Ring 4 & Ring 2 Drift + Guardrails)**: Fix `P4.24` (`42→47` / `5→6` pillars), `P4.28` (`3→4` confirmed incidents, `87→181`), `P4.26/27/29/30` (`181` `8/8` `0` deferred headers), `P4.05/07` W2 SHAs (`9/2`, `25/1`), `P4.08–11` W1/W2 totals, and add concise Non-Investment-Advice banners to the `6` omitting Ring 2 dossiers.
- **`P4-W3-Q4` (Cross-Ring Synthesis & `SPEC.md`)**: Update `3` `P4.*` rows in `data/synthesis/findings.jsonl` (`67` rows unchanged, zero `P3.*` edits), fix `data/synthesis/mechanisms.yaml` L546 (`10.8% [30/279]`, `1,199` models) with full 6-mechanism parity verification, repair `SPEC.md` L727 (`data/registries/` → `data/macro/`) + L738 live AI anchor + concise §8/§10 Phase 4 Empirical Calibration Notes; defer all FAIR/version/inventory/validator sync to Wave 4.
- **`P4-W3-Q5` (Phase 2/3 Snapshots & 15-CLI Gate)**: Preserve Phase 2 (`content/eras/epoch-0-to-4-validation.md`) and Phase 3 (`content/fields/top-5-scientific-domains-analysis.md`, `P3.*` `findings.jsonl`) point-in-time snapshots untouched; re-run all `15` analytical CLI suites + `V07`/`V08`/bash-`$` sweeps + `phase4-cards`/`ring1b-cards` `0`-diff offline replay + `bun run format && bun run ci`.

---

## Guardrails, Locked Test Counts & Wave 3→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Defensive-Only Security Hygiene (`Pass 4ae`)**: Preserve `6/6` Defensive-Only banners; zero exploit code, weaponized prompts, or actionable CBRN protocols.
  - **Non-Investment-Advice Framing**: `100%` of Ring 2 (`content/macro/`) dossiers carry an explicit academic economic research / non-investment-advice notice after Wave 3.
  - **Bidirectional Falsification**: Every one of the `13` blockers and `5` regimes in `structural-blockers-and-regimes.md` includes both bull-falsification and bear-confirmation triggers copied verbatim from SQLite/YAML.
  - **EEE Anti-Contamination & Copyright Metadata-Only**: Zero raw eval prompts, zero copied copyrighted prose, zero pirated/magnet links.
  - **YAML Comment Preservation**: Edit `data/synthesis/mechanisms.yaml` minimally in place without stripping comments or altering keys.
  - **Link & Encoding Integrity**: `0` broken relative links (`V07`), `0` `U+FFFD` / disallowed control chars (`V08`), `0` genuine bash-`$` corruptions.
- **Exact Locked Canonical Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 55` (`47` populated tables) · `48` SQL views / `49` JSON exports · `61,407` canonical rows
  - `sources === 1,828` (`0` `null` `local_path`, `268` open-cards + `1,560` digests, `56` honest `null`-SHA, `395` OpenAlex-cited)
  - `models + models_tier2 === 1,199` (`22` Tier-1 + `1,177` Tier-2) · `evals === 9,162` · `composites === 5,193` · `pricing_perf === 2,893` · `compute === 567` · `milestones === 55` · `orgs === 281`
  - `real_world_rcts === 47` (`6` pillars, `20` ctrl, `27` obs, `45/45` SHA, `46 E1 + 1 E4`, `0` null metadata)
  - `blockers === 13` (`13/13` cited) · `regimes === 5` · `supply_chokepoints === 19` (`16` Ring 2 audited + `3` deferred robotics `P5.03`) · `historical_bubbles === 8`
  - `claim_audits === 39` (`34` resolved, `5` pending/unverifiable, `29` SHA / `5` null) · `security_audits === 181` (`8/8` domains, `19` confirmed incidents, `0` deferred) · `forecasts === 56` (`34` preregistered + `22` external, `6` resolved, `55` SHA / `1` null)
  - `synthesis_findings === 67` · `cross_ring_mechanisms === 6`
  - `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,306`
- **Wave 3 → Wave 4 Handoff (`phase_4_convergence_w4`)**:
  - Wave 4 owns `packages/cli/src/phase4-inventory.ts` (`bun run inventory:phase4` outputting `.md`/`.csv`/`.json`/standalone `.html`), `packages/cli/test/phase4-inventory.test.ts` locking `unfilled_gap === 0`, Validator Pass `4ag` (anti-shell-`$`-corruption + Phase 4 provenance invariants), and FAIR/doc version sync (`0.4.0-phase4` across `CITATION.cff`, `dist/croissant.json`, `README.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md` Dashboard, CLI header, staging table count).

---

## Dossier Inventory Checklist (Live SQLite & Filesystem Pre-Scan)

### Table A — New Registry Dossier & Ring 2/4 Master Indexes (`3` New Flat-Topology Files)
| Target Path | Canonical Entities Covered (1:1) | Anchored SQLite Views / Queries | Required Key Content |
| :--- | :--- | :--- | :--- |
| `content/audits/structural-blockers-and-regimes.md` | **`13/13` `blockers`** (`blk/static-data-exhaustion`, `blk/wave3-privacy-telemetry`, `blk/verification-gap`, `blk/compounding-step-decay`, `blk/continual-online-learning`, `blk/ood-algorithmic-novelty`, `blk/physical-wetlab-latency`, `blk/energy-grid-zoning-ceilings`, `blk/capex-depreciation-patience`, `blk/liability-insurability-trust`, `blk/macro-demand-fiscal-shock`, `blk/geopolitical-chokepoint-shock`, `blk/adversarial-agentic-security`) + **`5/5` `regimes`** (`regime-a-fast-rsi`, `regime-b-jagged-tool-ai`, `regime-c-multi-wave-scurves`, `regime-d-physical-institutional-saturation`, `regime-e-bubble-reset-digestion`) | `SELECT * FROM blockers ORDER BY "order"`, `SELECT * FROM regimes ORDER BY id`, `v_forecast_scorecard` (`2030-12-31` & `2040-12-31` simplices), `v_spof_blast_radius`, `cross_ring_mechanisms`, `synthesis_findings` | 1:1 structured block per blocker (mechanism, severity `1–5`, source count `10/10/14/5/5/4/18/37/26/30/22/28/75`, linked chokepoints `5` & `14`, verbatim bull-falsification & bear-confirmation triggers); 1:1 block per regime with live `2030`/`2040` simplex odds (`H=2.1673` / `2.2590` bits, dominant `regime-b-jagged-tool-ai` `0.32` / `0.28`), confirming/falsifying criteria, and links to owning Ring 1A–4 monographs |
| `content/macro/README.md` | **`21` Ring 2 monographs** (`P4.03`–`P4.23`) + **`19/19` `supply_chokepoints`** (`16` Ring 2 audited + `3` deferred robotics `dexterous-tactile-hands`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators` for `P5.03`) + **`8/8` `historical_bubbles`** (`uk-railways-1840s`, `electrification-1890s`, `radio-rca-1920s`, `dotcom-telecom-1995`, `genomics-biotech-2000`, `cleantech-solar-2008`, `av-hype-2015`, `ai-cycle-2022-present`) | `v_datacenter_pipeline`, `v_chip_supply_quarterly`, `v_supply_chokepoints_dag`, `v_geopolitical_export_controls`, `v_supply_chain_disasters`, `v_spof_blast_radius`, `v_corporate_financials_panel`, `v_equity_valuation_cycles`, `v_investor_patience_thermometer`, `v_structured_financing_audit`, `v_gpu_spot_depreciation`, `v_private_credit_contagion`, `v_governance_forensics_sbc`, `v_antitrust_acquihire_rulings`, `v_grid_interconnection_queues`, `v_electricity_prices_and_dc_load`, `v_grid_land_zoning_policy`, `v_macro_capex_and_labor_share`, `v_white_collar_and_apprenticeship_cliff`, `v_macro_debt_reconsolidation`, `v_historical_bubble_cliometrics`, `v_automation_demand_signals` | Academic/Non-Investment-Advice banner; full `P4.03`–`P4.23` monograph index with relative links; 19-row SPOF DAG registry table mapping every node to concentration %, audit status, and owning dossier; 8-row historical bubbles table; Ring 2 CLI suite index (`analyze:spof`, `macro-audit`, `analyze:bubbles`, `analyze:demand`) |
| `content/audits/README.md` | **`9` Phase 4 Ring 4 monographs** (`P4.24`–`P4.32`) + `structural-blockers-and-regimes.md` + **`2` Phase 2–3 epistemic inventories** (`model-coverage-inventory.md`, `ring1b-coverage-inventory.md`) | `v_ecological_ground_truth` (`47`, `6` pillars), `v_claim_audits` (`39`), `v_security_threat_audits` (`181`, `8/8`, `19` incidents), `v_forecast_scorecard` (`56`) | Defensive-Only & Non-Investment-Advice banner; 8-domain security ledger summary (`26/20/13/28/28/30/20/16 = 181`, `19` confirmed incidents, `0` deferred); 6-pillar RCT summary; claim-audit & forecast-scorecard summary; Ring 4 CLI suite index (`analyze:rcts`, `audit-claims`, `analyze:cyber`, `analyze:agentic`, `analyze:weights`, `analyze:cbrn`, `analyze:alignment`, `analyze:identity-military`, `score-forecasts`) |

### Table B — Tier-1 Model Dossier Reconciliation (`content/models/`: `23` Files Accounted For)
| File | Live DB `(E, C, P, K)` | Exact Wave 3 Action |
| :--- | :---: | :--- |
| `content/models/README.md` | `22` Tier-1 / `1,177` Tier-2 | Update banner `43,391 → 61,407` rows (`47/55` tables); sync live table counts (`GPT-2 XL 8→7`, `Pythia-12B 14→13`, `Mixtral 8x7B 56→55`, `Qwen 2.5 72B 57→54`, `DeepSeek-R1 50→48`, `GPT-3` `0.300T` + `0.238T` dual-record, `Claude Sonnet 4`); convert all `15` flags to a **Resolution Status Ledger** (`8` W1 resolved `#1/#2/#3/#10/#11/#12/#13/#15a`, `1` W2 resolved `#6`, `7` sub-flags `#4/#5/#7/#8/#9/#14/#15b` explicitly preserved) |
| `content/models/openai/gpt-2-xl.md` | `(7, 4, 0, 1)` | Update `8→7` evals reflecting W1 removal of duplicate `bench/math-level-5`; mark Flag `#2` resolved |
| `content/models/openai/gpt-3-175b.md` | `(3, 0, 0, 2)` | Add `comp-paper-openai-gpt-3-175b` (`0.300T`) alongside preserved Epoch `0.238T` (`2` compute rows); update MMLU `source_id` → `src-arxiv-2009-03300` linking W2 digest `../../sources/digests/arxiv-2009-03300.md` + OpenAlex cites (`6,988`, `2,784.5/yr`); mark Flags `#1` & `#3` resolved |
| `content/models/eleutherai/pythia-12b.md` | `(13, 0, 0, 1)` | Update `14→13` evals reflecting W1 removal of duplicate `bench/math-level-5`; mark Flag `#2` resolved |
| `content/models/mistral-ai/mixtral-8x7b.md` | `(55, 1, 38, 1)` | Update `56→55` evals reflecting W1 removal of duplicate `bench/math-level-5`; mark Flag `#2` resolved |
| `content/models/allenai/olmo-7b.md` | `(10, 33, 0, 1)` | Update `src-arxiv-2402-00838` `local_path` link → `../../sources/digests/arxiv-2402-00838.md`; mark Flag `#6` resolved |
| `content/models/meta-ai/llama-3.1-405b.md` | `(51, 4, 2, 1)` | Update `src-arxiv-2407-21783` `local_path` link → `../../sources/digests/arxiv-2407-21783.md`; mark Flag `#6` resolved (keep Flag `#9` sparse-LMArena note preserved) |
| `content/models/openai/o1-preview.md` | `(22, 35, 6, 0)` | Update `ue-e2-openai-o1-o3-rlvr` citation → `src-system-card-openai-o1-2024`; mark Flag `#10` resolved |
| `content/models/alibaba-qwen/qwen-2.5-72b.md` | `(54, 33, 15, 1)` | Update `57→54` evals (removed duplicate `bench/math-level-5` + removed/re-attributed VLM `geobench` & `osworld-verified` rows — verify exact W1 diff before prose edit); mark Flags `#11a` & `#11b` resolved |
| `content/models/deepseek/deepseek-v3.md` | `(61, 30, 30, 1)` | Sync `src-hf-card-deepseek-deepseek-v3` `license_spdx` → `DeepSeek-Model-License`; mark Flag `#12` resolved |
| `content/models/deepseek/deepseek-r1.md` | `(48, 27, 25, 1)` | Update `50→48` evals (`ARC-AGI rev-05-28` re-pointed to `deepseek/deepseek-r1-may-2025`), `consumer_hw_runnable_date: null`; mark Flag `#13` resolved |
| `content/models/anthropic/claude-4-sonnet.md` | `(92, 35, 11, 0)` | Sync canonical display `name` → `"Claude Sonnet 4"`; mark Flag `#15a` resolved (keep Flag `#15b` missing `METR v1.1` note preserved) |
| `content/models/google-deepmind/chinchilla-70b.md` | `(2, 0, 0, 1)` | Clarify L31 cross-reference to `GPT-3` dual compute records (`comp-paper-openai-gpt-3-175b` `0.300T` added in W1 alongside preserved Epoch `0.238T`) |
| `10` verified-clean dossiers | — | **Leave untouched**: `transformer-2017`, `bert-large`, `gpt-3.5-turbo`, `llama-1-65b`, `gpt-4-0314`, `gemini-1.5-pro`, `gpt-4o-2024-05`, `claude-3.5-sonnet-2024-06`, `o3`, `gpt-6.1-skydive` *(note: verify `#4/#5/#7/#8/#14` remain transparently preserved inside their dossiers)* |

### Table C — Ring 4 (`content/audits/`, `9` Monographs) & Ring 2 (`content/macro/`, `21` Monographs) Reconciliation Checklist
| File | Category | Exact Wave 3 Sync / Verification Action |
| :--- | :--- | :--- |
| `content/audits/ecological-validity-rcts.md` | Drift (High) | Reconcile `42→47` studies, `5→6` pillars (add **`cybersecurity`**: `n=5`, `2` ctrl, `3` obs, median `+55.77%`, range `[+34.53%, +77.0%]`, `study-bono-2024` `+34.53%`, `study-bono-2025` `+77%`, `study-darpa-aixcc-2025` `n=63`, `study-pearce-2022` `E4` `n=1,689`, `study-sandoval-2023` `n=58`), `18→20` controlled, `24→27` obs/discrete, `40→45` SHA-verified sources (`0` null), `46 E1 + 1 E4`, `47/47` complete metadata (W1 backfilled `4` legacy METR rows), and note populated `claim_audits=39`/`security_audits=181`/`forecasts=56` |
| `content/audits/weight-security-distillation-proliferation.md` | Drift (High) | Fix L33–34 confirmed-incident arithmetic mismatch (`insurability_and_governance`: `0→1` for `weight-distill-cisa-aa26-251a-advisory-2026`; Total Confirmed Incidents **`3→4`**, matching `analyze:weights` & `P4.31`); sync header `87 → 181` total `v_security_threat_audits` across `8/8` domains (`0` deferred) |
| `content/audits/cybersecurity-offense-defense-asymmetry.md` | Header Sync | Sync `v_security_threat_audits` total note (`181` rows, `8/8` domains, `0` deferred) while preserving `26` cyber rows, `7` confirmed incidents, and Defensive-Only banner |
| `content/audits/agentic-prompt-injection-and-poisoning.md` | Header Sync | Replace deferred-domain note with completed `181` rows across `8/8` domains (`0` deferred); preserve `33` rows (`20+13`), `5` confirmed incidents, and Defensive-Only banner |
| `content/audits/cbrn-uplift-vs-wetlab-reality.md` | Header Sync | Sync `115 → 181` total `v_security_threat_audits` (`8/8` domains, `0` deferred); preserve `28` rows, `0` confirmed incidents, `13` policy milestones, and Defensive-Only banner |
| `content/audits/alignment-reward-hacking-ai-control.md` | Header Sync | Sync `145 → 181` total `v_security_threat_audits` (`8/8` domains, `0` deferred); replace `P4.31 populates final 2` forward note with completion link; preserve `30` rows, `0` confirmed incidents, and Defensive-Only banner |
| `content/audits/{frontier-lab-claim-audits,identity-fraud-and-autonomous-military-security,preregistered-forecasts-v1}.md` | Verified Clean | Confirm exact parity vs. `audit-claims` (`39`), `analyze:identity-military` (`36`/`181`/`19`), and `score-forecasts` (`56`/`55` SHA/`1` null); leave prose untouched unless spot check catches drift |
| `content/macro/spof-europe-euv-monopolies.md` | W2 SHA Sync | Update `src-trumpf-euv-lithography-fy2025-26` status (`8→9` SHA-verified, `3→2` honest `null`-SHA WAF-403 hosts) |
| `content/macro/spof-us-design-power-quartz.md` | W2 SHA Sync | Update `src-schneider-motivair-acquisition-2025` status (`24→25` SHA-verified, `2→1` honest `null`-SHA host) + add concise Wave 2 sync note (`1,828` total sources) |
| `content/macro/supply-chain-country-geography.md` | W1/W2 Note | Note W1/W2 repo provenance progression (`1,333` added at `P4.08`; `1,828` current `100%` local `.md`) |
| `content/macro/supply-chain-geopolitical-tensions.md` | W1/W2 + Guardrail | Add concise Academic/Non-Investment-Advice banner; note W1 USGS bash-`$` title/description repairs & `linked_org_ids` backfill + current `1,828` source count |
| `content/macro/supply-chain-disasters-and-climate.md` | W1/W2 + Guardrail | Add concise Academic/Non-Investment-Advice banner; note W1 `linked_org_ids` backfill + current `1,828` source count |
| `content/macro/ai-supply-chain-spof-fragility.md` | W1/W2 + Guardrail | Add concise Academic/Non-Investment-Advice banner; update L231 closing line (`1,388` → `1,828` current verified `100%` local `.md` sources; `forecasts.jsonl=0` → `56` pre-registered in `P4.32`; `13/13` cited blockers) |
| `content/macro/{epoch-ai-chip-sales-2026,epoch-frontier-datacenters-2026,grid-land-zoning-reality}.md` | Guardrail | Add concise one-line Academic/Non-Investment-Advice banner matching sibling Ring 2 dossiers (zero numerical changes) |
| `12` verified-clean Ring 2 dossiers | Verified Clean | **Leave untouched** (already carry Non-Investment-Advice notice where financial & verified clean in pre-scan): `automation-demand-paradox`, `equity-valuation-cycles-and-investor-patience-2026`, `forensic-spvs-circular-financing-concentration`, `fred-bls-macro-labor-and-investment-2026`, `governance-acquihires-sbc-insiders`, `gpu-depreciation-and-ai-debt`, `gpu-spot-depreciation-empirical`, `grid-queues-and-electricity-reality-2026`, `historical-tech-bubbles-cliometrics`, `private-credit-shadow-banking-contagion`, `sec-edgar-ai-capex-debt-concentration-2026`, `spof-east-asia-silicon-hbm` |

### Table D — All `15` Analytical CLI Suites & Cross-Ring Synthesis Sync Matrix
- **Analytical CLI Suites Re-Run in Tick 2 (all `15/15` must exit `0` and reconcile 1:1)**:
  1. `bun run analyze:ring1a --json` (`1,199` models, `9,162` evals, `567` compute, `1,828` sources, `47` RCTs; `2026` FLOP disclosure `30/279 = 10.75%`)
  2. `bun run analyze:fields --json` (`eval_rows` Top-5 `1,218.6` vs. `236.5`, `z=3.059`, conclusion unchanged post-W1 dedupe)
  3. `bun run analyze:spof --json` (`viewParityVerified: true`, `0` mismatches, `16/19` audited, `19` nodes / `24` edges)
  4. `bun run macro-audit --json` (`$709.807B` TTM CapEx, `$728.097B` OCF, `+$18.290B` FCF, `-$76.289B` SBC-adj FCF, `T1..T4` leverage)
  5. `bun run analyze:bubbles --json` (`1,752` Shiller months, `CAPE 41.09`, `Y034 2.844% GDP`, `n=7` completed vs. AI `16` qtrs)
  6. `bun run analyze:demand --json` (`16` indicators, `0/16` collapse triggers hit)
  7. `bun run analyze:rcts --json` (`47` studies, `6` pillars, `20` ctrl, `27` obs, `45/45` SHA)
  8. `bun run audit-claims --json` (`39` claims, `144` valid / `50` quarantined / `145` unmatched, `474` scaffold / `119` cost-mult)
  9. `bun run analyze:cyber --json` (`26` rows, `7` incidents, `26/26` SHA)
  10. `bun run analyze:agentic --json` (`33` rows = `20+13`, `5` incidents, `33/33` SHA)
  11. `bun run analyze:weights --json` (`28` rows, `4` incidents, `25/28` SHA / `3` null)
  12. `bun run analyze:cbrn --json` (`28` rows, `0` incidents, `27/28` SHA / `1` null)
  13. `bun run analyze:alignment --json` (`30` rows, `0` incidents, `30/30` SHA)
  14. `bun run analyze:identity-military --json` (`36` rows = `20+16`, `3` incidents, `34/36` SHA / `2` null, `8/8` domains, `0` deferred)
  15. `bun run score-forecasts --json` (`56` rows = `34+22`, `6` resolved, `55/56` SHA / `1` null, `2030`/`2040` valid simplices)
- **Canonical Synthesis & Spec Files**:
  - `data/synthesis/findings.jsonl` (`67` rows unchanged, **zero edits to `P3.*` `source_ids`**):
    1. `find-wave-a-scale-mfu-offset-and-transparency-cliff-2026` (`P4.01`): update `counter_evidence_and_limits` noting `0.238T` Epoch subset is now reconciled alongside `comp-paper-openai-gpt-3-175b` (`0.300T`) from Wave 1.
    2. `find-ecological-validity-chasm-jagged-rcts-perception-gap-and-discovery-novelty-ladder-2026` (`P4.24`): sync `42` studies / `5` pillars / `40` SHA → **`47` studies / `6` pillars incl. `cybersecurity` (`n=5`, `2` ctrl, median `+55.77%`) / `45/45` SHA / `20` ctrl / `27` obs / `46 E1 + 1 E4`**.
    3. `find-weight-security-sl4-gap-distillation-erosion-and-abliteration-irreversibility-2026` (`P4.28`): sync **`3 → 4`** confirmed incidents (matching `analyze:weights` & `P4.31`).
  - `data/synthesis/mechanisms.yaml` (`6` mechanisms unchanged, YAML comments intact):
    - Fix `mech-founder-concentration-governance-drift` L546: `"10.7% across all 1,202 models in 2026"` → **`"10.8% (30/279) across all 1,199 canonical models in 2026"`**.
    - Verify every headline numeric inside all `6` mechanisms against live CLI JSONs above (adjusting only if a genuine mismatch surfaces).
  - `SPEC.md`:
    - Fix L727 broken path: `data/registries/historical-bubbles.yaml` → `data/macro/historical-bubbles.yaml`.
    - Anchor L738 AI row (`AI Infrastructure Supercycle (2022–Present)`) to live Phase 4 baselines (`16` elapsed qtrs, `#2 CAPE 41.09`, `Y034 2.844% GDP`, `$709.807B` TTM 5-hyperscaler CapEx; keeping neutral framing).
    - Add concise non-destructive **Phase 4 Empirical Calibration Notes** in §8 and §10 summarizing verified refinements (e.g., `47` RCTs / `6` pillars, `181` security audits `8/8`, `13/13` cited blockers, `56` forecasts, `P4.21` leverage ladder & `P4.23` `0/16` collapse triggers). Leave version/FAIR/CLI header sync strictly for **Wave 4**.

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New Registry Dossier & Ring 2/4 Master Indexes (`3` New Files)
- #### [NEW] `content/audits/structural-blockers-and-regimes.md`
- #### [NEW] `content/macro/README.md`
- #### [NEW] `content/audits/README.md`

### Component 2 — Tier-1 Model Dossier Reconciliation (`13` Modified Files)
- #### [MODIFY] `content/models/README.md`
- #### [MODIFY] `content/models/{openai/gpt-2-xl,openai/gpt-3-175b,eleutherai/pythia-12b,mistral-ai/mixtral-8x7b,allenai/olmo-7b,meta-ai/llama-3.1-405b,openai/o1-preview,alibaba-qwen/qwen-2.5-72b,deepseek/deepseek-v3,deepseek/deepseek-r1,anthropic/claude-4-sonnet,google-deepmind/chinchilla-70b}.md`

### Component 3 — Ring 4 & Ring 2 Drift / Provenance / Guardrail Sync (`15` Modified Files)
- #### [MODIFY] `content/audits/{ecological-validity-rcts,weight-security-distillation-proliferation,cybersecurity-offense-defense-asymmetry,agentic-prompt-injection-and-poisoning,cbrn-uplift-vs-wetlab-reality,alignment-reward-hacking-ai-control}.md`
- #### [MODIFY] `content/macro/{spof-europe-euv-monopolies,spof-us-design-power-quartz,supply-chain-country-geography,supply-chain-geopolitical-tensions,supply-chain-disasters-and-climate,ai-supply-chain-spof-fragility,epoch-ai-chip-sales-2026,epoch-frontier-datacenters-2026,grid-land-zoning-reality}.md`

### Component 4 — Cross-Ring Synthesis & `SPEC.md` Calibrations (`3` Modified Files)
- #### [MODIFY] `data/synthesis/findings.jsonl` (`3` `P4.*` records only; `67` rows unchanged, zero `P3.*` edits)
- #### [MODIFY] `data/synthesis/mechanisms.yaml` (L546 fix + 6-mechanism parity verification; YAML comments intact)
- #### [MODIFY] `SPEC.md` (L727 path fix, L738 AI empirical anchor, §8 & §10 Phase 4 Empirical Calibration Notes)

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite Integrity & Locked Counts (after `bun run build:db`)**:
   - `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
   - Verify exact counts: `synthesis_findings === 67`, `cross_ring_mechanisms === 6`, `sources === 1,828` (`0` `null` `local_path`), `real_world_rcts === 47`, `security_audits === 181`, `claim_audits === 39`, `forecasts === 56`, `blockers === 13` (`13/13` cited), `regimes === 5`, `supply_chokepoints === 19`, `historical_bubbles === 8`.
2. **Full 15-CLI Analytical Suite Re-Run (`--json`)**:
   - Execute all `15` commands listed in Table D; assert exit `0`, valid JSON, and 1:1 parity with updated dossiers, `findings.jsonl`, and `mechanisms.yaml`.
3. **Repo-Wide Document & Hygiene Sweeps (`V07`, `V08`, bash-`$`)**:
   - Scan ALL `.md` files across root docs (`README.md`, `SPEC.md`, `AGENTS.md`, `ROADMAP.md`, `ATTRIBUTION.md`) and `content/` (excl. `content/sources/` or including as appropriate) → **`0` broken relative links (`V07`)**, **`0` `U+FFFD` / control chars (`V08`)**, **`0` genuine bash-`$` corruptions** (`phase-4-decisions.md:704` `.10/col 16` explicitly documented as non-corruption).
   - Confirm `100%` of `content/macro/*.md` carry an explicit Non-Investment-Advice notice and `6/6` security dossiers carry Defensive-Only banners.
4. **Epistemic Inventories & Offline Adapter Replay**:
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`** (`1,199` models).
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,306`**.
   - `bun run sync phase4-cards --offline --dry-run` & `bun run sync ring1b-cards --offline --dry-run` → **`0` diffs & `0` staged file drift**.
5. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-4): convergence wave 3 — Complete Individual Entity Dossiers & Analytical / Cross-Ring Findings Re-Sync" --branch auto/phases-4-8 --mode implement --unit phase_4_convergence_w3 --json`.
   - Advance `stage` → `CONVERGENCE_W4` + `append_history` (`action: "convergence_w3"`, `step_or_round: "W3"`) via `bun run runner:set-state`.
