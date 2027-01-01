# Embodied AI & VLA Foundation Models: Teleoperation Scaling, Dual-System Control & Moravec's Paradox 2.0 (`2021–2026`)

> **Academic Research & Non-Investment-Advice Notice**: Strictly reproducible academic robotics and foundation-model research anchored in primary technical papers, open-weight repositories (`Apache-2.0` verbatim cards under Pass `4a`), and OpenAlex `CC0` citation metadata. Zero synthetic hashes, zero WAF/paywall bypass, and zero imputation of undisclosed teleop, sim, or production intervention rates. Nothing in this dossier constitutes financial, securities, or investment advice.
> **Canonical Anchors**: `P5.02` (`embodied-vla` Adapter #44, `data/robotics/embodied-models.jsonl`, SQLite View `v_embodied_vla_landscape`), [Embodied Models Catalog (`27/27`)](./embodied-models-catalog.md), `P5.01` [IFR Industrial & Humanoid Deployments](./ifr-industrial-and-humanoid-deployments-2026.md), `P3.13` [Wave 3A Computer-Use Telemetry](../corpora/wave3-computer-use-telemetry.md), `mech-slopification-to-wave3-telemetry` ([mechanisms.yaml](../../data/synthesis/mechanisms.yaml)), `blk/wave3-privacy-telemetry`, `blk/compounding-step-decay`, `blk/physical-wetlab-latency`.

---

## 1. Executive Summary & Architectural Lineage (`2021–2026`, `n = 27`)

Between September 2021 (`ETH Zurich legged_gym` sim-to-real RL baseline) / December 2022 (`RT-1`) and December 2026 (`Boston Dynamics Electric Atlas Whole-Body RL`), embodied AI spanned four distinct architectural paradigms across the **`27` canonical models** cataloged in `v_embodied_vla_landscape` (`13` `vla_end_to_end`, `9` `hierarchical_vlm_policy`, `2` `world_model_action`, **`3` `sim_to_real_rl`**; openness split **`11` `L0_closed_api`**, **`7` `L1_open_weights_restricted`**, **`5` `L2_open_weights_permissive`**, **`3` `L3_open_weights_and_recipe`**, **`1` `L4_fully_open_science`**; **`27 / 27`** linked to SHA-256-verified primary sources, **`27 / 27`** populated `sim_engine_or_dataset_notes`, **`19 / 19`** `src-vla-arxiv-*` papers carrying Wave 2 OpenAlex `CC0` citations):

1. **Era 1 — Discrete Autoregressive Action Tokenization (`2022–2024`)**: `RT-1` (`35M`, `3 Hz`), `RT-2` (`55B` PaLI-X, `3 Hz`), and `OpenVLA-7B` (`7B`, `3–5 Hz`, mid `4 Hz`) proved internet-pretrained VLMs transfer semantic knowledge to robot arms — yet discrete per-step text/bin token decoding capped closed-loop throughput at `3–5 Hz`, unusable for contact-rich bimanual manipulation.
2. **Era 2 — Continuous Flow-Matching, Diffusion & Parallel Decoding (`2024–2025`)**: `Octo-Base` (`93M`), `RDT-1B` (`1.2B`), `π0` (`3.50B`, flow matching, `50 Hz`), `π0-FAST` (`3.50B`, DCT tokenization, `20–50 Hz`), `OpenVLA-OFT` (`7B`, parallel L1 chunking, `71.4 Hz` = `26×` speedup), and `SmolVLA` (`0.45B`, Apache-2.0, `72,440` HF downloads) broke the autoregressive latency wall.
3. **Era 3 — Dual-System Hierarchical VLM + Fast Visuomotor Policy (`2025`)**: `Figure Helix` (`7.08B` = `7B` S2 at `7–9 Hz` + `80M` S1 at `200 Hz`, **`25×`** ratio), `NVIDIA GR00T N1` (`2.20B`, `10 Hz` S2 + `120 Hz` DiT S1, **`12×`** ratio), `GR00T N1.5` (`2.72B`, `FLARE` objective), `GR00T N1.6` (`3.29B`, `Cosmos-2B` + 32-layer DiT), `AgiBot GO-1` (`2.82B`, `30 Hz`), and `Google Gemini Robotics` (`50 Hz` chunked, `<160 ms` backbone) decoupled slow semantic reasoning from fast motor execution.
4. **Era 4 — 1 kHz Whole-Body Neural Control, World-Model Actions & On-Robot RL (`2025–2026`)**: `Figure Helix 02` (`2026-01-27`) added a `10M`-parameter learned **System 0** executing at **`1,000 Hz` (`125×` S2)**, replacing `109,504` lines of hand-engineered C++; `π*0.6` (`RECAP`) integrated on-policy RL with expert teleoperated interventions; and `1X World Model` / `Unitree UnifoLM-WMA-0` (`Apache-2.0`) fused simulation and action prediction.

**Headline Epistemic Finding (Zero-Fabrication Disclosure Audit)**: Despite rapid architectural progress across all `4/4` canonical paradigms, **continuous real-world deployment telemetry remains severely opaque**:
- Only **`7 / 27` (`25.9%`)** models disclose an explicit real-world teleoperation/demonstration hour count (`88 h` → `10,000 h`).
- Only **`1 / 27` (`3.7%`)** quantifies synthetic/simulation video hours explicitly (`NVIDIA GR00T N1`: `827 h` vs. `88 h` real teleop = **`9.4×`**).
- Only **`11 / 27` (`40.7%`)** disclose closed-loop motor control frequency (`Hz`), and **`4 / 27` (`14.8%`)** disclose semantic-loop frequency (`5–10 Hz`).
- **`0 / 27` (`0.0%`)** publish a continuous, independently audited production **human intervention rate (`%`)** across multi-shift deployments — leaving every `human_intervention_rate_pct` cell honestly `null` in canonical SQLite (`sim_engine_or_dataset_notes` populated `27/27`, `0` nulls).

**Wave 2/4 OpenAlex `CC0` Citation Impact (`19/19` `src-vla-arxiv-*` + `RT-1`, `RT-2`, `RT-2-X`, `π0.5`) & Verbatim `Apache-2.0` Open-Cards**: Highest-cited primary papers in live SQLite are **`OpenVLA-7B` (`6,278`, `3,109.5/yr`)**, **`π0` (`4,964`, `2,477.5/yr`)**, **`RT-2` (`4,744`, `2,084.5/yr`)**, **`RT-1` (`4,025`, `1,714.5/yr`)**, **`π0.5` (`3,256`, `1,942.7/yr`)**, **`Octo` (`3,057`, `1,487.5/yr`)**, **`GR00T N1` (`2,561`, `1,279.5/yr`)**, **`DROID` (`1,964`, `961.5/yr`)**, and **`ETH legged_gym` (`1,559`, `564.5/yr`)** — alongside `4` Pass-`4a` SHA-verified verbatim `Apache-2.0` cards: [`vla-github-isaac-groot.md`](../sources/open-cards/vla-github-isaac-groot.md), [`vla-github-openpi.md`](../sources/open-cards/vla-github-openpi.md), [`vla-github-unitree-unifolm.md`](../sources/open-cards/vla-github-unitree-unifolm.md), and [`vla-hf-lerobot-smolvla-base.md`](../sources/open-cards/vla-hf-lerobot-smolvla-base.md).

---

## 2. Master 27-Model Teleop vs. Simulation & Dual-System Control Table

All values are read verbatim from SQLite View `v_embodied_vla_landscape` (`unreported` = honestly `null`, never imputed). See [Embodied Models Catalog (`27/27`)](./embodied-models-catalog.md) for 1:1 full profiles and live citation counts:

| Model ID | Release | Arch | Openness | Params (B) | Teleop Hours | Sim Hours | Sim/Real | S2 (Hz) | S1/S0 (Hz) | Motor/S2 | Action Head | Tier | Linked Platform |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: | :--- |
| `eth-isaac-gym-walk-in-minutes` | `2021-09-24` | `sim_to_real_rl` | `L3` | unreported | unreported | unreported | — | unreported | unreported | — | `end_to_end_neural_policy` | `E1` | — |
| `google-rt-1` | `2022-12-13` | `vla_end_to_end` | `L2` | `0.035` | unreported | unreported | — | unreported | `3` | — | `autoregressive_discrete` | `E1` | — |
| `google-rt-2` | `2023-07-28` | `vla_end_to_end` | `L0` | `55` | unreported | unreported | — | unreported | `3` | — | `autoregressive_discrete` | `E2` | — |
| `berkeley-octo-base` | `2024-05-20` | `vla_end_to_end` | `L2` | `0.093` | unreported | unreported | — | unreported | unreported | — | `diffusion_transformer` | `E1` | — |
| `stanford-openvla-7b` | `2024-06-13` | `vla_end_to_end` | `L3` | `7` | unreported | unreported | — | unreported | `4` | — | `autoregressive_discrete` | `E1` | — |
| `1x-world-model-neo` | `2024-09-17` | `world_model_action` | `L0` | unreported | unreported | unreported | — | unreported | unreported | — | `world_model_planner` | `E2` | `1x-neo` |
| `tsinghua-rdt-1b` | `2024-10-10` | `vla_end_to_end` | `L2` | `1.2` | unreported | unreported | — | unreported | unreported | — | `diffusion_transformer` | `E1` | — |
| `pi-pi0` | `2024-10-31` | `vla_end_to_end` | `L1` | `3.5` | `10,000` | unreported | — | unreported | `50` | — | `flow_matching` | `E1` | — |
| `pi-pi0-fast` | `2025-01-16` | `vla_end_to_end` | `L1` | `3.5` | `10,000` | unreported | — | unreported | `50` | — | `autoregressive_discrete` | `E1` | — |
| `cmu-nvidia-asap` | `2025-02-03` | `sim_to_real_rl` | `L2` | unreported | unreported | unreported | — | unreported | unreported | — | `end_to_end_neural_policy` | `E1` | `unitree-g1` |
| `figure-helix` | `2025-02-20` | `hierarchical_vlm_policy` | `L0` | `7.08` | `500` | unreported | — | `8` | `200` | **`25.0×`** | `end_to_end_neural_policy` | `E2` | `figure-02` |
| `stanford-openvla-oft` | `2025-02-27` | `vla_end_to_end` | `L3` | `7` | unreported | unreported | — | unreported | `71.4` | — | `continuous_l1_regression` | `E1` | — |
| `agibot-go-1` | `2025-03-09` | `hierarchical_vlm_policy` | `L1` | `2.82` | `2,976.4` | unreported | — | unreported | `30` | — | `latent_action_diffusion` | `E1` | `agibot-a2` |
| `nvidia-groot-n1` | `2025-03-18` | `hierarchical_vlm_policy` | `L1` | `2.2` | `88` | `827` | **`9.4×`** | `10` | `120` | **`12.0×`** | `diffusion_transformer` | `E1` | `fourier-gr1` |
| `google-gemini-robotics` | `2025-03-25` | `hierarchical_vlm_policy` | `L0` | unreported | unreported | unreported | — | unreported | `50` | — | `end_to_end_neural_policy` | `E2` | `apptronik-apollo` |
| `pi-pi0-5` | `2025-04-22` | `hierarchical_vlm_policy` | `L1` | `3.62` | unreported | unreported | — | unreported | unreported | — | `flow_matching` | `E2` | — |
| `huggingface-smolvla` | `2025-06-02` | `vla_end_to_end` | `L4` | `0.45` | unreported | unreported | — | unreported | unreported | — | `flow_matching` | `E1` | — |
| `nvidia-groot-n1-5` | `2025-06-11` | `hierarchical_vlm_policy` | `L1` | `2.72` | unreported | unreported | — | unreported | unreported | — | `diffusion_transformer` | `E2` | `fourier-gr1` |
| `google-gemini-robotics-on-device` | `2025-06-24` | `vla_end_to_end` | `L0` | unreported | unreported | unreported | — | unreported | unreported | — | `end_to_end_neural_policy` | `E2` | — |
| `tri-lbm` | `2025-07-07` | `vla_end_to_end` | `L0` | unreported | `1,700` | unreported | — | unreported | unreported | — | `diffusion_transformer` | `E1` | `boston-dynamics-atlas-electric` |
| `unitree-unifolm-wma-0` | `2025-09-09` | `world_model_action` | `L2` | unreported | unreported | unreported | — | unreported | unreported | — | `world_model_planner` | `E2` | `unitree-g1` |
| `google-gemini-robotics-1-5` | `2025-10-02` | `hierarchical_vlm_policy` | `L0` | unreported | unreported | unreported | — | `5` | unreported | — | `end_to_end_neural_policy` | `E2` | — |
| `pi-pi-star-0-6` | `2025-11-18` | `vla_end_to_end` | `L0` | unreported | unreported | unreported | — | unreported | unreported | — | `flow_matching` | `E2` | — |
| `nvidia-groot-n1-6` | `2025-12-15` | `hierarchical_vlm_policy` | `L1` | `3.29` | unreported | unreported | — | unreported | unreported | — | `diffusion_transformer` | `E2` | `agibot-a2`, `unitree-g1` |
| `figure-helix-02` | `2026-01-27` | `hierarchical_vlm_policy` | `L0` | unreported | `1,000` | unreported | — | `8` | `1,000` | **`125.0×`** | `end_to_end_neural_policy` | `E2` | `figure-02` |
| `tesla-optimus-e2e-vla` | `2026-10-21` | `vla_end_to_end` | `L0` | unreported | unreported | unreported | — | unreported | unreported | — | `end_to_end_neural_policy` | `E3` | `tesla-optimus-gen3` |
| `boston-dynamics-atlas-rl` | `2026-12-21` | `sim_to_real_rl` | `L0` | unreported | unreported | unreported | — | unreported | unreported | — | `end_to_end_neural_policy` | `E2` | `boston-dynamics-atlas-electric` |

*Notes*: `figure-helix-02`'s `1,000` hours represent joint-level retargeted human motion data (plus sim-to-real RL across `>200,000` parallel simulation environments, wall-clock sim hours unreported). `tri-lbm`'s `1,700` hours combine simulated and real demonstrations (`>500 h` internal high-dexterity real; exact split undisclosed). `human_intervention_rate_pct` is `null` across all `27/27` rows because zero audited continuous fleet-scale rates are publicly disclosed. Wave 1 added `3` `sim_to_real_rl` models (`eth-isaac-gym-walk-in-minutes`, `cmu-nvidia-asap`, `boston-dynamics-atlas-rl`) and backfilled `fourier-gr1` (`groot-n1`, `groot-n1-5`), `apptronik-apollo` (`gemini-robotics`), and `agibot-a2` (`groot-n1-6`) platform links.

---

## 3. Wave 3A Desktop Telemetry vs. Wave 3B Physical Reality (`Moravec's Paradox 2.0`)

Pairing live `P3.13` SQLite desktop-agent evaluations with `P5.02` embodied-AI telemetry reveals why physical autonomy faces a qualitatively steeper scaling wall than software agents — even as both share compounding step-horizon failure modes:

| Structural Axis | Wave 3A — Desktop / GUI Agents (`P3.13` Live SQLite) | Wave 3B — Physical Embodied VLAs (`P5.02` Live SQLite) |
| :--- | :--- | :--- |
| **Action-Labeled Data Scale** | `~10^13–10^14` web/code tokens (`P3.11`) + `~7T` Wave 3 telemetry budget | **`88–10,000` disclosed teleop hours** (~`10^2–10^4 h`; `~1M` trajectories in AgiBot World Colosseo / `2,976.4 h`) — **no internet crawl of robot joint torques exists** |
| **Environment Reset & Rollout Cost** | Milliseconds-to-seconds Docker/VM reset; parallelized across thousands of cloud GPUs | **Real-time wall-clock (`1×`)**, physical hardware wear, actuator thermal limits, battery swaps, human reset labor, and safety clearance |
| **Control Loop Latency** | `1–10 s` per GUI action acceptable; asynchronous | **`30–1,000 Hz`** hard real-time (`1 ms` budget at Helix 02 S0); network round-trips break balance & contact dynamics |
| **Compounding `p^n` Decay** | `OSWorld-Verified` **`93.50%`** (self-reported) → `OSWorld v2` **`31.43%`** (`-62.1pp`); **`WorkArena L1 90.30% → L2 69.40% → L3 11.50%`** (mean **`1.70%`**); implied effective step multiplier **`9.22×`** (`GPT-5`) / **`9.64×`** (`Claude 3.5`) | Every physical minute at `50 Hz` contains `3,000` control ticks (or `60,000` ticks at `1 kHz`). Unrecoverable slip/drop/occlusion states (cf. `1X` 50-day T-shirt folding drift from lighting/background changes) require manual human resets |
| **Privacy & Liability Firewall** | `100%` (`5/5`) regulated enterprise tiers mandate `No-Train / ZDR / HIPAA BAA / Intune MDM` (`P3.13`), blinding cloud flywheels to Fortune 500 ERP/EHR screens | Physical safety liability (human proximity, torque hazards, `ASIMOV-2.0`), factory IP nondisclosure, and domestic privacy (`1X NEO` home teleop operators seeing inside homes) |
| **Representative Ceiling Benchmark** | `WebArena 44.60%`, `TheAgentCompany 42.90%`, `Remote Labor Index 41.25%`, `ScreenSpot-Pro 60.91%`, `WindowsAgentArena 19.50%` | `LIBERO` sim **`96.85%`** max (`82.82%` avg in SQLite; `OpenVLA-OFT` `97.1%`) vs. real-world **zero-shot `TRI LBM` losing `4/16` tasks to single-task baselines** |

**Moravec's Paradox 2.0**: High-symbol software benchmarks (`ARC-AGI-3` `100%`, `OSWorld-Verified` `93.50%`) saturate faster than contact-rich, unstructured physical manipulation — **not because motor neural networks lack capacity**, but because **(a)** action-labeled physical trajectories are `~6–9` orders of magnitude scarcer than web text/code, **(b)** simulation engines cannot yet faithfully capture deformable cloth, liquids, dust, self-occlusion, and tactile slip without real-world data calibration, and **(c)** *zero* public fleets have disclosed continuous multi-shift autonomous uptime free of remote teleop babysitting.

---

## 4. Independent Evaluation Reality vs. Lab Demo Videos

Four dataset/benchmark papers ingested strictly as `PrimarySource` citations (never misclassified as model rows) plus `TRI LBM` separate rigorous physical evidence from edited marketing videos:

- **`DROID` (`arXiv:2403.12945`)**: `76k` in-the-wild trajectories (`350 hours` across `564` scenes, `84` tasks, `50` collectors over `12` months) — demonstrating how labor-intensive physically diverse data collection actually is (`~0.58 h` per collector-month-scene overhead).
- **`SIMPLER` (`arXiv:2405.05941`)**: Paired sim-and-real evaluation suites mitigating control and visual disparities without full digital twins, achieving strong rank correlation on real-world policy failures — yet remaining scoped to common rigid-body tabletop setups.
- **`BEHAVIOR-1K` (`arXiv:2403.09227`)**: `1,000` everyday human-surveyed activities across `50` scenes and `9,000+` objects inside `OmniGibson` (rigid bodies, deformables, liquids), documenting that long-horizon household tasks remain far beyond current generalist policies.
- **`RoboArena` (`arXiv:2506.18123`)**: Distributed **double-blind pairwise A/B evaluation** across `7` academic institutions on the `DROID` platform (`>600` pairwise real-robot episodes across `7` generalist policies), proving crowd-sourced blind ranking avoids single-lab cherry-picking and scene memorization.
- **`TRI LBM` (`arXiv:2507.05331`)**: The single sharpest disconfirmation of uncritical "generalist VLA solves manipulation" rhetoric — in large-`N`, blind randomized real-world trials over `~1,700 h` of pretraining, **the pretrained LBM was statistically better than single-task baselines on only `3/16` tasks and statistically *worse* on `4/16` tasks** (under distribution shift: `4/16` better, `2/16` worse). Multitask pretraining reliably improved *fine-tuning sample efficiency* on novel tasks, not universal out-of-the-box superiority.

---

## 5. Steelmanned Counter-Evidence & Emerging Bypasses

Five verified 2025–2026 technical breakthroughs genuinely attack the teleoperation bottleneck — each paired with its documented boundary:

1. **Synthetic Neural World-Model Data Expansion (`GR00T N1` / `DreamGen`)**: NVIDIA multiplied **`88 h`** of in-house Fourier GR-1 teleop nearly **`10×`** into **`827 h`** (`9.4×`) of counterfactual video trajectories (paired with `DexMG`/Isaac simulation). *Boundary*: Synthetic video still seeds from real physical teleop ("peak of the data pyramid"); visual plausibility does not guarantee accurate contact forces or friction transfer.
2. **Learned Whole-Body Neural Priors & Tactile Sensing (`Figure Helix 02`)**: System 0 (`10M` params at `1 kHz` replacing `109,504` LOC of hand-coded C++) was trained on `>1,000 h` retargeted human motion + `>200,000` parallel sim envs, demonstrating a continuous 4-minute autonomous kitchen dishwasher cycle with palm cameras and tactile sensors. *Boundary*: Single controlled lab demonstration; independent multi-shift commercial throughput, failure recovery, and human-intervention rates remain undisclosed.
3. **On-Policy Real-World RL with Expert Corrections (`π*0.6` `RECAP`)**: Incorporating autonomous rollouts plus expert teleoperated interventions via advantage conditioning **more than doubled throughput and roughly halved failure rates** on hard tasks (real-home laundry, box assembly, commercial espresso). *Boundary*: Still requires ongoing human-in-the-loop expert corrections during deployment; exact total hours and steady-state intervention `%` are undisclosed.
4. **Parallel Action Decoding & Efficient Open VLAs (`OpenVLA-OFT`, `SmolVLA`)**: `OpenVLA-OFT` achieved a **`26×`** throughput lift (`3–5 Hz → 71.4 Hz`) and jumped `LIBERO` `76.5% → 97.1%` via simple parallel L1 decoding + chunking; `SmolVLA` (`450M`, Apache-2.0) trains on a single GPU over `22.9k` community episodes (`10.6M` frames). *Boundary*: `LIBERO` saturation reflects simulation benchmark mastery, not unconstrained real-world clutter; `GR00T N1.6` authors explicitly warn that relative action chunks accumulate drift on small post-training datasets.
5. **Commercial Factory Fleet Evidence (`P5.01` Contrast)**: Meanwhile, specialized wheeled/industrial fleets (`603,307` IFR industrial installs / `5.08M` stock; Amazon `1M` AMRs) already deliver profitable scale — suggesting **structured workspaces will adopt specialized/hybrid autonomy far ahead of unconstrained general-purpose humanoids** (`~7,000` commercial humanoids >140 cm in 2025).

---

## 6. Bidirectional Falsification Triggers (`2027–2030`)

- **Bull-Autonomy (Moravec 2.0 Bypassed)**: By year-end `2028`, `>= 3` independent generalist VLA/humanoid systems achieve **`>= 90%` unassisted success** across double-blind distributed real-world benchmarks (`RoboArena` / `BEHAVIOR-1K` physical transfers) AND independently audited commercial factory/warehouse logs report **`< 1%` human intervention rates** (`>= 1:50` operator-to-robot ratio) across continuous `8`-hour shifts.
- **Bear-Ceiling (Teleop & Reliability Wall Holds)**: Through year-end `2028`, blind cross-scene real-world evaluations (`RoboArena`, `TRI LBM`-style RCTs) keep raw zero-shot generalist VLAs **`< 60%`** on novel unstructured tasks, sim-to-real synthetic scaling stalls without matching real-teleop hours, and commercial humanoid vendors continue withholding audited multi-shift intervention rates while relying on `1:1–1:5` human supervision outside tightly structured cells.
