# Canonical Embodied AI & VLA Models Catalog (`27 / 27` — `embodied_models`)

> **Academic Research & Non-Investment-Advice Notice**: Strictly reproducible academic robotics and foundation-model research grounded in primary technical papers, open-weight repositories (`Apache-2.0` verbatim cards verified under Pass `4a`), and OpenAlex `CC0` citation metadata. Zero synthetic hashes, zero WAF/paywall bypass, and **zero imputation of undisclosed teleop, sim, or production intervention rates** (`0 / 27` disclose continuous real-world intervention rates). Nothing here is investment advice.
>
> **Live SQLite Distribution (`v_embodied_vla_landscape`, `n = 27`)**:
> - **Architectures (`4/4`)**: `13` `vla_end_to_end` · `9` `hierarchical_vlm_policy` · `2` `world_model_action` · `3` `sim_to_real_rl`
> - **Openness (`5/5` tiers)**: `11` `L0_closed_api` · `7` `L1_open_weights_restricted` · `5` `L2_open_weights_permissive` · `3` `L3_open_weights_and_recipe` · `1` `L4_fully_open_science`
> - **Disclosure Rates**: Teleop/demo hours `7/27` (`25.9%`) · Sim hours `1/27` (`3.7%`) · Motor Hz `11/27` (`40.7%`) · Semantic Hz `4/27` (`14.8%`) · Production intervention `0/27` (`0.0%`) · `sim_engine_or_dataset_notes` non-null `27/27` (`100.0%`)
> - **Wave 2 Verbatim `Apache-2.0` Open-Cards (`4`)**: [`vla-github-isaac-groot.md`](../sources/open-cards/vla-github-isaac-groot.md) · [`vla-github-openpi.md`](../sources/open-cards/vla-github-openpi.md) · [`vla-github-unitree-unifolm.md`](../sources/open-cards/vla-github-unitree-unifolm.md) · [`vla-hf-lerobot-smolvla-base.md`](../sources/open-cards/vla-hf-lerobot-smolvla-base.md)
> - **Cross-Links**: [Ring 2B Master Index](./README.md) · [Robot Platforms Catalog (`15/15`)](./robot-platforms-catalog.md) · [Embodied AI & Moravec 2.0 (`P5.02`)](./embodied-ai-vla-and-moravec.md).

---

## 1. Master Embodied Model Matrix (`27 / 27`)

| Model ID | Release | Org | Architecture | Openness | Params (B) | Teleop (h) | Sem / Motor Hz | Primary Citations (`CC0`) |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| [`google-rt-1`](#google-rt-1) | `2022-12-13` | Google DeepMind | `vla_end_to_end` | `L2` | 0.035 | — | — / 3 | 4,025 (1714.5/yr) |
| [`google-rt-2`](#google-rt-2) | `2023-07-28` | Google DeepMind | `vla_end_to_end` | `L0` | 55 | — | — / 3 | 4,744 (2084.5/yr) |
| [`berkeley-octo-base`](#berkeley-octo-base) | `2024-05-20` | University of California, Berkeley | `vla_end_to_end` | `L2` | 0.093 | — | — | 3,057 (1487.5/yr) |
| [`stanford-openvla-7b`](#stanford-openvla-7b) | `2024-06-13` | Stanford University | `vla_end_to_end` | `L3` | 7 | — | — / 4 | 6,278 (3109.5/yr) |
| [`tsinghua-rdt-1b`](#tsinghua-rdt-1b) | `2024-10-10` | Tsinghua University | `vla_end_to_end` | `L2` | 1.2 | — | — | 1,174 (585/yr) |
| [`pi-pi0`](#pi-pi0) | `2024-10-31` | Physical Intelligence (pi) | `vla_end_to_end` | `L1` | 3.5 | 10,000 | — / 50 | 4,964 (2477.5/yr) |
| [`pi-pi0-fast`](#pi-pi0-fast) | `2025-01-16` | Physical Intelligence (pi) | `vla_end_to_end` | `L1` | 3.5 | 10,000 | — / 50 | 1,334 (666.5/yr) |
| [`stanford-openvla-oft`](#stanford-openvla-oft) | `2025-02-27` | Stanford University | `vla_end_to_end` | `L3` | 7 | — | — / 71.4 | 1,189 (594.5/yr) |
| [`huggingface-smolvla`](#huggingface-smolvla) | `2025-06-02` | Hugging Face | `vla_end_to_end` | `L4` | 0.45 | — | — | 1,138 (568.5/yr) |
| [`google-gemini-robotics-on-device`](#google-gemini-robotics-on-device) | `2025-06-24` | Google DeepMind | `vla_end_to_end` | `L0` | — | — | — | — |
| [`tri-lbm`](#tri-lbm) | `2025-07-07` | Toyota Research Institute (TRI) | `vla_end_to_end` | `L0` | — | 1,700 | — | 213 (106/yr) |
| [`pi-pi-star-0-6`](#pi-pi-star-0-6) | `2025-11-18` | Physical Intelligence (pi) | `vla_end_to_end` | `L0` | — | — | — | 532 (266/yr) |
| [`tesla-optimus-e2e-vla`](#tesla-optimus-e2e-vla) | `2026-10-21` | Tesla, Inc. | `vla_end_to_end` | `L0` | — | — | — | — |
| [`figure-helix`](#figure-helix) | `2025-02-20` | Figure AI | `hierarchical_vlm_policy` | `L0` | 7.08 | 500 | 8 / 200 | — |
| [`agibot-go-1`](#agibot-go-1) | `2025-03-09` | AgiBot (Zhiyuan Robotics) | `hierarchical_vlm_policy` | `L1` | 2.82 | 2,976.4 | — / 30 | 633 (316.5/yr) |
| [`nvidia-groot-n1`](#nvidia-groot-n1) | `2025-03-18` | NVIDIA Corporation | `hierarchical_vlm_policy` | `L1` | 2.2 | 88 | 10 / 120 | 2,561 (1279.5/yr) |
| [`google-gemini-robotics`](#google-gemini-robotics) | `2025-03-25` | Google DeepMind | `hierarchical_vlm_policy` | `L0` | — | — | — / 50 | 877 (437/yr) |
| [`pi-pi0-5`](#pi-pi0-5) | `2025-04-22` | Physical Intelligence (pi) | `hierarchical_vlm_policy` | `L1` | 3.62 | — | — | 3,256 (1942.7/yr) |
| [`nvidia-groot-n1-5`](#nvidia-groot-n1-5) | `2025-06-11` | NVIDIA Corporation | `hierarchical_vlm_policy` | `L1` | 2.72 | — | — | — |
| [`google-gemini-robotics-1-5`](#google-gemini-robotics-1-5) | `2025-10-02` | Google DeepMind | `hierarchical_vlm_policy` | `L0` | — | — | 5 / — | 237 (118.5/yr) |
| [`nvidia-groot-n1-6`](#nvidia-groot-n1-6) | `2025-12-15` | NVIDIA Corporation | `hierarchical_vlm_policy` | `L1` | 3.29 | — | — | — |
| [`figure-helix-02`](#figure-helix-02) | `2026-01-27` | Figure AI | `hierarchical_vlm_policy` | `L0` | — | 1,000 | 8 / 1000 | — |
| [`1x-world-model-neo`](#1x-world-model-neo) | `2024-09-17` | 1X Technologies | `world_model_action` | `L0` | — | — | — | — |
| [`unitree-unifolm-wma-0`](#unitree-unifolm-wma-0) | `2025-09-09` | Unitree Robotics | `world_model_action` | `L2` | — | — | — | — |
| [`eth-isaac-gym-walk-in-minutes`](#eth-isaac-gym-walk-in-minutes) | `2021-09-24` | ETH Zurich | `sim_to_real_rl` | `L3` | — | — | — | 1,559 (564.5/yr) |
| [`cmu-nvidia-asap`](#cmu-nvidia-asap) | `2025-02-03` | Carnegie Mellon University (CMU) | `sim_to_real_rl` | `L2` | — | — | — | 448 (223.5/yr) |
| [`boston-dynamics-atlas-rl`](#boston-dynamics-atlas-rl) | `2026-12-21` | Boston Dynamics (Hyundai Motor Group) | `sim_to_real_rl` | `L0` | — | — | — | — |

---

## 2. End-to-End Vision-Language-Action (`vla_end_to_end`) (`13`)

<a id="google-rt-1"></a>
### RT-1 (`google-rt-1`)

- **Organization**: Google DeepMind (`google-deepmind`, `GB`) · **Release Date**: `2022-12-13` · **Architecture**: `vla_end_to_end` · **Openness**: `L2_open_weights_permissive`
- **Scale & Action Interface**: Params 0.035B · Action head `autoregressive_discrete` · Embodiment scope `mobile_manipulator`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 3 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — No standardized continuous human intervention rate reported; resets performed per trial.
- **Sim Engine / Dataset Notes**: Google internal real-world mobile manipulator demonstrations (~130k episodes); no sim pretraining reported.
- **Zero-Shot / Eval Notes**: Baseline Robotics Transformer trained on ~130k real-world Google Everyday Robot demonstrations across 700+ tasks collected over 17 months. Exact cumulative teleoperation hours not disclosed in paper.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `4,025` citations (`1714.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-paper-google-deepmind-rt-1`](../sources/digests/paper-google-deepmind-rt-1.md)

<a id="google-rt-2"></a>
### RT-2 (`google-rt-2`)

- **Organization**: Google DeepMind (`google-deepmind`, `GB`) · **Release Date**: `2023-07-28` · **Architecture**: `vla_end_to_end` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params 55B · Action head `autoregressive_discrete` · Embodiment scope `mobile_manipulator`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 3 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — 6k discrete evaluation trials reported; continuous autonomous uptime/intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: Co-fine-tuned on RT-1 / RT-X robot trajectories plus closed web VQA corpora (exact hours undisclosed).
- **Zero-Shot / Eval Notes**: Coined the Vision-Language-Action (VLA) paradigm by expressing discrete robot actions as text tokens co-fine-tuned with web VQA on PaLI-X (55B) and PaLM-E (12B); evaluated across 6k real-world trials. Low 1-3 Hz control rate motivated subsequent continuous flow/diffusion heads.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `4,744` citations (`2084.5`/yr velocity, OpenAlex `CC0`) · Secondary: `src-paper-google-deepmind-rt-2-x`: `1,449` (`608.5`/yr)
- **Primary & Secondary Sources**: Primary [`src-paper-google-deepmind-rt-2`](../sources/digests/paper-google-deepmind-rt-2.md) · Secondary (1): [`src-paper-google-deepmind-rt-2-x`](../sources/digests/paper-google-deepmind-rt-2-x.md)

<a id="berkeley-octo-base"></a>
### Octo-Base (`berkeley-octo-base`)

- **Organization**: University of California, Berkeley (`uc-berkeley`, `US`) · **Release Date**: `2024-05-20` · **Architecture**: `vla_end_to_end` · **Openness**: `L2_open_weights_permissive`
- **Scale & Action Interface**: Params 0.093B · Action head `diffusion_transformer` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Cross-embodiment academic checkpoint; no continuous factory intervention rate reported.
- **Sim Engine / Dataset Notes**: 800k curated Open X-Embodiment real-robot episodes (multi-lab aggregation; sim hours none).
- **Zero-Shot / Eval Notes**: Open-source transformer generalist policy (27M Small / 93M Base checkpoints) pretrained on 800k curated Open X-Embodiment trajectories and evaluated across 9 robotic platforms with rapid consumer-GPU fine-tuning. Exact aggregate hours unreported.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `3,057` citations (`1487.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2405-12213`](../sources/digests/vla-arxiv-2405-12213.md) · Secondary (1): [`src-hf-card-uc-berkeley-octo-base`](../sources/open-cards/uc-berkeley-octo-base.md)

<a id="stanford-openvla-7b"></a>
### OpenVLA-7B (`stanford-openvla-7b`)

- **Organization**: Stanford University (`stanford-university`, `US`) · **Release Date**: `2024-06-13` · **Architecture**: `vla_end_to_end` · **Openness**: `L3_open_weights_and_recipe`
- **Scale & Action Interface**: Params 7B · Action head `autoregressive_discrete` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 4 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Discrete episode evals across 29 tasks; no continuous intervention rate reported.
- **Sim Engine / Dataset Notes**: 970k Open X-Embodiment real-robot demonstrations (exact aggregate hours not published).
- **Zero-Shot / Eval Notes**: Open-source 7B VLA (Llama 2 + fused DINOv2/SigLIP visual encoder) trained on 970k real-world Open X-Embodiment demonstrations; outperformed closed RT-2-X (55B) by +16.5pp across 29 tasks. Single-arm autoregressive throughput is 3-5 Hz (mid 4 Hz per OpenVLA-OFT arXiv:2502.19645).
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `6,278` citations (`3109.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2406-09246`](../sources/digests/vla-arxiv-2406-09246.md) · Secondary (1): [`src-hf-card-stanford-university-openvla`](../sources/open-cards/stanford-university-openvla.md)

<a id="tsinghua-rdt-1b"></a>
### RDT-1B (`tsinghua-rdt-1b`)

- **Organization**: Tsinghua University (`tsinghua-university`, `CN`) · **Release Date**: `2024-10-10` · **Architecture**: `vla_end_to_end` · **Openness**: `L2_open_weights_permissive`
- **Scale & Action Interface**: Params 1.2B · Action head `diffusion_transformer` · Embodiment scope `bimanual_arms`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Academic bimanual manipulation evals; continuous intervention rate unreported.
- **Sim Engine / Dataset Notes**: Multi-robot real dataset aggregation + 6k+ bimanual episodes (exact hours unreported).
- **Zero-Shot / Eval Notes**: 1.2B Robotics Diffusion Transformer with Physically Interpretable Unified Action Space for bimanual manipulation; pretrained on multi-robot datasets and fine-tuned on 6k+ bimanual episodes with 1-5 shot new-skill adaptation. Exact hours unreported.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `1,174` citations (`585`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2410-07864`](../sources/digests/vla-arxiv-2410-07864.md) · Secondary (1): [`src-hf-card-tsinghua-university-rdt-1b`](../sources/open-cards/tsinghua-university-rdt-1b.md)

<a id="pi-pi0"></a>
### π0 (`pi-pi0`)

- **Organization**: Physical Intelligence (pi) (`physical-intelligence`, `US`) · **Release Date**: `2024-10-31` · **Architecture**: `vla_end_to_end` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 3.5B · Action head `flow_matching` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 50 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `10,000 h` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Task progress / completion scores reported per task; aggregate intervention rate across deployment undisclosed.
- **Sim Engine / Dataset Notes**: ~10,000 hours multi-platform real teleop demonstrations + Open X-Embodiment; no sim hours reported.
- **Zero-Shot / Eval Notes**: Flow-matching action expert atop PaliGemma-3B (3.50B total in lerobot/pi0_base safetensors), pretrained on ~10,000 hours of dexterous cross-embodiment robot data plus OXE; outputs action chunks up to 50 Hz for laundry folding, table cleaning, and box assembly. OpenPI weights under Gemma terms.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `4,964` citations (`2477.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2410-24164`](../sources/digests/vla-arxiv-2410-24164.md) · Secondary (2): [`src-vla-hf-lerobot-pi0-base`](../sources/digests/vla-hf-lerobot-pi0-base.md) · [`src-vla-github-openpi`](../sources/open-cards/vla-github-openpi.md)

<a id="pi-pi0-fast"></a>
### π0-FAST (`pi-pi0-fast`)

- **Organization**: Physical Intelligence (pi) (`physical-intelligence`, `US`) · **Release Date**: `2025-01-16` · **Architecture**: `vla_end_to_end` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 3.5B · Action head `autoregressive_discrete` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 50 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `10,000 h` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Benchmarked on multi-task rollout scores (e.g., table bussing, shirt folding); continuous intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: 10k hours cross-embodied real manipulation data + FAST+ universal tokenizer (1M real trajectories).
- **Zero-Shot / Eval Notes**: Autoregressive π0 variant using DCT-based Frequency-space Action Sequence Tokenization (FAST+ trained on 1M trajectories); matches diffusion/flow VLAs across 10k hours of robot data at 20-50 Hz (50 Hz bimanual ARX T-shirt folding, 20 Hz UR5 table bussing) with up to 5x faster training.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `1,334` citations (`666.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2501-09747`](../sources/digests/vla-arxiv-2501-09747.md) · Secondary (1): [`src-vla-github-openpi`](../sources/open-cards/vla-github-openpi.md)

<a id="stanford-openvla-oft"></a>
### OpenVLA-OFT (`stanford-openvla-oft`)

- **Organization**: Stanford University (`stanford-university`, `US`) · **Release Date**: `2025-02-27` · **Architecture**: `vla_end_to_end` · **Openness**: `L3_open_weights_and_recipe`
- **Scale & Action Interface**: Params 7B · Action head `continuous_l1_regression` · Embodiment scope `bimanual_arms`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 71.4 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Evaluated on LIBERO simulation suites and short-horizon bimanual ALOHA tasks; no continuous intervention rate reported.
- **Sim Engine / Dataset Notes**: Fine-tuned from OpenVLA-7B (970k OXE) on LIBERO simulation benchmarks & bimanual ALOHA demos; total sim hours unreported.
- **Zero-Shot / Eval Notes**: Optimized Fine-Tuning recipe adding parallel decoding, action chunking, continuous actions, and L1 regression atop OpenVLA-7B: lifts LIBERO 4-suite avg 76.5% -> 97.1% while accelerating throughput 26x (3-5 Hz -> 71.4 Hz, 0.112s chunk latency) for real-world 25 Hz bimanual ALOHA control.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `1,189` citations (`594.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2502-19645`](../sources/digests/vla-arxiv-2502-19645.md) · Secondary (1): [`src-hf-card-stanford-university-openvla`](../sources/open-cards/stanford-university-openvla.md)

<a id="huggingface-smolvla"></a>
### SmolVLA (`huggingface-smolvla`)

- **Organization**: Hugging Face (`huggingface`, `US`) · **Release Date**: `2025-06-02` · **Architecture**: `vla_end_to_end` · **Openness**: `L4_fully_open_science`
- **Scale & Action Interface**: Params 0.45B · Action head `flow_matching` · Embodiment scope `single_arm`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Open community research checkpoint; no continuous factory intervention rate reported.
- **Sim Engine / Dataset Notes**: 481 community datasets (22.9k episodes, 10.6M frames; aggregate hours not reported).
- **Zero-Shot / Eval Notes**: Compact 450M Apache-2.0 community VLA (450,046,176 safetensors params; 72,440 HF downloads) trained on a single GPU over 481 community LeRobot datasets (22.9k episodes, 10.6M frames) with an asynchronous inference stack decoupling prediction from execution; competitive with 10x larger VLAs.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `1,138` citations (`568.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2506-01844`](../sources/digests/vla-arxiv-2506-01844.md) · Secondary (1): [`src-vla-hf-lerobot-smolvla-base`](../sources/open-cards/vla-hf-lerobot-smolvla-base.md)

<a id="google-gemini-robotics-on-device"></a>
### Gemini Robotics On-Device (`google-gemini-robotics-on-device`)

- **Organization**: Google DeepMind (`google-deepmind`, `GB`) · **Release Date**: `2025-06-24` · **Architecture**: `vla_end_to_end` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `bimanual_arms`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Closed edge VLA; continuous intervention rate and adaptation failure modes undisclosed.
- **Sim Engine / Dataset Notes**: SDK evaluation harness in MuJoCo; proprietary training hours undisclosed.
- **Zero-Shot / Eval Notes**: Local/offline-capable Gemini Robotics VLA variant eliminating network round-trips for latency-sensitive industrial/intermittent environments; ships with SDK evaluation harness inside MuJoCo physics simulator. Parameter count, teleop hours, and Hz undisclosed.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-deepmind-gemini-rob-on-device`](../sources/digests/vla-deepmind-gemini-rob-on-device.md)

<a id="tri-lbm"></a>
### TRI LBM (`tri-lbm`)

- **Organization**: Toyota Research Institute (TRI) (`toyota-research-institute`, `US`) · **Release Date**: `2025-07-07` · **Architecture**: `vla_end_to_end` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `diffusion_transformer` · Embodiment scope `bimanual_arms`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `1,700 h` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Gold-standard blind randomized A/B trial protocol (large N, statistical significance); continuous multi-shift intervention rate unreported.
- **Sim Engine / Dataset Notes**: ~1,700h combined simulated + real manipulation demonstrations (>500h internal high-dexterity real; exact sim-vs-real split unreported).
- **Zero-Shot / Eval Notes**: Large Behavior Model extending Diffusion Policy across ~1,700 hours of robot demonstrations (>500h internally collected high-dexterity). Rigorous blind randomized real-world A/B trials show mixed zero-shot/seen dominance: pretrained LBM statistically beat single-task baselines on 3/16 tasks and LOST on 4/16 (under shift: 4/16 better, 2/16 worse).
- **Linked Robot Platforms (`1`)**: [`boston-dynamics-atlas-electric`](./robot-platforms-catalog.md#boston-dynamics-atlas-electric)
- **OpenAlex `CC0` Citation Impact**: Primary `213` citations (`106`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2507-05331`](../sources/digests/vla-arxiv-2507-05331.md) · Secondary (1): [`src-p503-bd-atlas-evolution`](../sources/digests/p503-bd-atlas-evolution.md)

<a id="pi-pi-star-0-6"></a>
### π*0.6 (`pi-pi-star-0-6`)

- **Organization**: Physical Intelligence (pi) (`physical-intelligence`, `US`) · **Release Date**: `2025-11-18` · **Architecture**: `vla_end_to_end` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `flow_matching` · Embodiment scope `bimanual_arms`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Explicitly uses expert teleoperated interventions inside RECAP RL loop; exact % intervention rate across multi-hour runs undisclosed.
- **Sim Engine / Dataset Notes**: Offline RL pretraining + real-robot on-policy experience and human intervention corrections (exact cumulative hours unreported).
- **Zero-Shot / Eval Notes**: Trained via RECAP (RL with Experience and Corrections via Advantage-conditioned Policies), integrating demos, on-policy rollouts, and expert teleoperated interventions during deployment. Folded real-home laundry, assembled cardboard boxes, and operated commercial espresso machines — >2x throughput & ~halved failure rate on hardest tasks.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `532` citations (`266`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2511-14759`](../sources/digests/vla-arxiv-2511-14759.md) · Secondary (1): [`src-lab-blog-other-industry-pi0-6-pi-0-6`](../sources/digests/lab-blog-other-industry-pi0-6-pi-0-6.md)

<a id="tesla-optimus-e2e-vla"></a>
### Tesla Optimus End-to-End VLA (`tesla-optimus-e2e-vla`)

- **Organization**: Tesla, Inc. (`tesla`, `US`) · **Release Date**: `2026-10-21` · **Architecture**: `vla_end_to_end` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E3_LEGAL_REGULATORY_RECORD`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Proprietary telemetry withheld; SEC filings disclose R&D investment and ramp risks without disclosing teleop ratios or intervention rates.
- **Sim Engine / Dataset Notes**: Proprietary internal Fremont pilot & Optimus Academy teleoperation/vision corpus; simulation stack, training hours, and teleop ratio undisclosed in Tesla Form 10-Q (Q3 2026).
- **Zero-Shot / Eval Notes**: Closed FSD-lineage end-to-end neural control stack for Optimus humanoid robot. SEC Q3 2026 Form 10-Q discloses rising R&D costs for Optimus/SI/silicon while noting large-scale production plans remain subject to manufacturing-ramp uncertainties; zero public benchmark or autonomous-uptime metrics.
- **Linked Robot Platforms (`1`)**: [`tesla-optimus-gen3`](./robot-platforms-catalog.md#tesla-optimus-gen3)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-tesla-10q-q3-2026`](../sources/digests/vla-tesla-10q-q3-2026.md) · Secondary (1): [`src-tesla-optimus-20k-week-2026`](../sources/digests/tesla-optimus-20k-week-2026.md)

## 3. Hierarchical Dual-System VLM + Policy (`hierarchical_vlm_policy`) (`9`)

<a id="figure-helix"></a>
### Figure Helix (`figure-helix`)

- **Organization**: Figure AI (`figure-ai`, `US`) · **Release Date**: `2025-02-20` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params 7.08B · Action head `end_to_end_neural_policy` · Embodiment scope `humanoid_upper_body`
- **Control Frequency Hierarchy**: Semantic S2 8 Hz · Motor S1/S0 200 Hz · Motor-to-Semantic Ratio: `25.0×`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `500 h` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Vendor blog shows collaborative two-robot grocery storage demo; independent continuous intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: ~500 hours high-quality supervised multi-robot/multi-operator teleop; no sim pretraining hours reported.
- **Zero-Shot / Eval Notes**: First onboard embedded-GPU dual-system humanoid upper-body VLA: System 2 (7B open-weight VLM) runs at 7-9 Hz (mid 8 Hz) passing latent vector to System 1 (80M cross-attention transformer) executing continuous full-upper-body/finger control at 200 Hz. Trained on ~500 hours multi-robot teleop.
- **Linked Robot Platforms (`1`)**: [`figure-02`](./robot-platforms-catalog.md#figure-02)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-figure-helix`](../sources/digests/vla-figure-helix.md) · Secondary (1): [`src-p503-figure-bmw-2025`](../sources/digests/p503-figure-bmw-2025.md)

<a id="agibot-go-1"></a>
### AgiBot GO-1 (`agibot-go-1`)

- **Organization**: AgiBot (Zhiyuan Robotics) (`agibot`, `CN`) · **Release Date**: `2025-03-09` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 2.82B · Action head `latent_action_diffusion` · Embodiment scope `humanoid_upper_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 30 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `2,976.4 h` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Standardized human-in-the-loop verification during data collection; autonomous test-time intervention rate unreported.
- **Sim Engine / Dataset Notes**: AgiBot World Colosseo (2,976.4h real teleop via VR + whole-body motion capture across 100 robots); sim hours none.
- **Zero-Shot / Eval Notes**: Genie Operator-1 latent-action generalist policy (2.82B safetensors params on agibot-world/GO-1) trained on AgiBot World Colosseo: 1M+ human-verified trajectories totaling 2,976.4 hours across 217 tasks, 87 skills, 106 scenes, and 100 real robots at 30 Hz. Reports >60% on complex tasks (+32% over RDT).
- **Linked Robot Platforms (`1`)**: [`agibot-a2`](./robot-platforms-catalog.md#agibot-a2)
- **OpenAlex `CC0` Citation Impact**: Primary `633` citations (`316.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2503-06669`](../sources/digests/vla-arxiv-2503-06669.md) · Secondary (1): [`src-vla-hf-agibot-go-1`](../sources/digests/vla-hf-agibot-go-1.md)

<a id="nvidia-groot-n1"></a>
### NVIDIA GR00T N1 (`nvidia-groot-n1`)

- **Organization**: NVIDIA Corporation (`nvidia`, `US`) · **Release Date**: `2025-03-18` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 2.2B · Action head `diffusion_transformer` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 10 Hz · Motor S1/S0 120 Hz · Motor-to-Semantic Ratio: `12.0×`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `88 h` · Synthetic/sim `827 h` · Sim-to-Real Ratio: `9.40×`
- **Continuous Production Intervention**: `unreported` — Evaluated on simulation benchmarks and Fourier GR-1 bimanual tasks; continuous real-world intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: 88h in-house GR-1 teleop augmented to 827h counterfactual video trajectories via neural world models + Isaac Lab / DexMG synthetic demos.
- **Zero-Shot / Eval Notes**: Open dual-system humanoid foundation model (2.2B total, 1.34B Eagle VLM): System 2 runs at 10 Hz (L40 GPU) feeding System 1 DiT at 120 Hz (63.9 ms for 16-action chunk). Expands 88h in-house GR-1 teleop ~10x into 827h synthetic neural video trajectories alongside DexMG/sim and human videos.
- **Linked Robot Platforms (`1`)**: [`fourier-gr1`](./robot-platforms-catalog.md#fourier-gr1)
- **OpenAlex `CC0` Citation Impact**: Primary `2,561` citations (`1279.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2503-14734`](../sources/digests/vla-arxiv-2503-14734.md) · Secondary (2): [`src-vla-hf-nvidia-groot-n1-2b`](../sources/digests/vla-hf-nvidia-groot-n1-2b.md) · [`src-vla-github-isaac-groot`](../sources/open-cards/vla-github-isaac-groot.md)

<a id="google-gemini-robotics"></a>
### Google Gemini Robotics (`google-gemini-robotics`)

- **Organization**: Google DeepMind (`google-deepmind`, `GB`) · **Release Date**: `2025-03-25` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 50 Hz · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Closed frontier robotics model; continuous autonomous intervention rate and total teleop corpus undisclosed.
- **Sim Engine / Dataset Notes**: Primarily ALOHA 2 + proprietary multimodal corpus; exact real/sim hours undisclosed.
- **Zero-Shot / Eval Notes**: Closed Gemini 2.0-based VLA paired with Gemini Robotics-ER spatial/temporal reasoner; <160 ms backbone latency, ~250 ms end-to-end chunk latency achieving 50 Hz effective action-chunked control on ALOHA 2, bi-arm Franka, and Apptronik Apollo. Adapts to new short-horizon tasks from ~100 demos.
- **Linked Robot Platforms (`1`)**: [`apptronik-apollo`](./robot-platforms-catalog.md#apptronik-apollo)
- **OpenAlex `CC0` Citation Impact**: Primary `877` citations (`437`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2503-20020`](../sources/digests/vla-arxiv-2503-20020.md) · Secondary (1): [`src-vla-deepmind-gemini-robotics`](../sources/digests/vla-deepmind-gemini-robotics.md)

<a id="pi-pi0-5"></a>
### π0.5 (`pi-pi0-5`)

- **Organization**: Physical Intelligence (pi) (`physical-intelligence`, `US`) · **Release Date**: `2025-04-22` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 3.62B · Action head `flow_matching` · Embodiment scope `mobile_manipulator`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Evaluated on unseen-home cleaning milestones and RoboArena blind A/B; continuous intervention rate unreported.
- **Sim Engine / Dataset Notes**: Heterogeneous co-training on mobile manipulators, multi-robot datasets, and web VLM corpora (hours undisclosed).
- **Zero-Shot / Eval Notes**: Co-trained hierarchical VLA (3.62B safetensors in lerobot/pi05_base) combining web vision-language data, multi-robot demonstrations, object detections, and semantic subtask prediction for long-horizon kitchen/bedroom cleaning in entirely unseen homes. Exact expanded teleop hours unreported.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `3,256` citations (`1942.7`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-paper-other-industry-pi0-5-pi-0-5`](../sources/digests/paper-other-industry-pi0-5-pi-0-5.md) · Secondary (2): [`src-vla-hf-lerobot-pi05-base`](../sources/digests/vla-hf-lerobot-pi05-base.md) · [`src-vla-github-openpi`](../sources/open-cards/vla-github-openpi.md)

<a id="nvidia-groot-n1-5"></a>
### NVIDIA GR00T N1.5 (`nvidia-groot-n1-5`)

- **Organization**: NVIDIA Corporation (`nvidia`, `US`) · **Release Date**: `2025-06-11` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 2.72B · Action head `diffusion_transformer` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Benchmarked on simulated suites and real GR-1 pick/place; continuous intervention rate unreported.
- **Sim Engine / Dataset Notes**: Mix of GR-1 real data, OpenXE, DexMG simulation, DreamGen neural trajectories, and AgiBot-Beta (exact total hours unreported).
- **Zero-Shot / Eval Notes**: Upgraded Eagle 2.5 VLM (2.1B VLM; 2.72B total safetensors) frozen during pre/finetuning + FLARE Future Latent Representation Alignment loss (0.2). Pretrained 250K steps on 1K H100 GPUs (batch 16,384); Language Table scratch 52.8% -> 93.2%, Sim GR-1 Language 36.4% -> 54.4%.
- **Linked Robot Platforms (`1`)**: [`fourier-gr1`](./robot-platforms-catalog.md#fourier-gr1)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-nvidia-groot-n1-5`](../sources/digests/vla-nvidia-groot-n1-5.md) · Secondary (2): [`src-vla-hf-nvidia-groot-n1-5-3b`](../sources/digests/vla-hf-nvidia-groot-n1-5-3b.md) · [`src-vla-github-isaac-groot`](../sources/open-cards/vla-github-isaac-groot.md)

<a id="google-gemini-robotics-1-5"></a>
### Gemini Robotics 1.5 (`google-gemini-robotics-1-5`)

- **Organization**: Google DeepMind (`google-deepmind`, `GB`) · **Release Date**: `2025-10-02` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 5 Hz · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — ASIMOV-2.0 safety benchmark tests knowing when to trigger interventions; production fleet intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: Heterogeneous multi-embodiment real robot data + paired sim-and-real rank-consistency suites (exact hours undisclosed).
- **Zero-Shot / Eval Notes**: Multi-embodiment VLA with Motion Transfer (MT) and interleaved natural-language internal reasoning ("think before acting") paired with Gemini Robotics-ER 1.5 (evaluated at 5 Hz for safety intervention timestamping on ASIMOV-2.0). Exact low-level motor Hz and teleop hours undisclosed.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `237` citations (`118.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2510-03342`](../sources/digests/vla-arxiv-2510-03342.md) · Secondary (1): [`src-lab-blog-google-deepmind-gemini-robotics-er-1-5`](../sources/digests/lab-blog-google-deepmind-gemini-robotics-er-1-5.md)

<a id="nvidia-groot-n1-6"></a>
### NVIDIA GR00T N1.6 (`nvidia-groot-n1-6`)

- **Organization**: NVIDIA Corporation (`nvidia`, `US`) · **Release Date**: `2025-12-15` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L1_open_weights_restricted`
- **Scale & Action Interface**: Params 3.29B · Action head `diffusion_transformer` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Demonstrated on bimanual YAM, AgiBot Genie-1, and Unitree G1; no continuous intervention rate published.
- **Sim Engine / Dataset Notes**: Adds "several thousand hours" of YAM/AgiBot/G1 teleop + simulated Galaxea R1 Pro on BEHAVIOR suite (exact numeric total undisclosed).
- **Zero-Shot / Eval Notes**: Swaps to native-aspect-ratio Cosmos-2B VLM (top 4 layers unfrozen) + 2x larger 32-layer DiT (3.29B total safetensors) predicting state-relative action chunks; pretrained 300K steps (batch 16,384). Authors warn relative actions accumulate drift on small post-training datasets.
- **Linked Robot Platforms (`2`)**: [`agibot-a2`](./robot-platforms-catalog.md#agibot-a2), [`unitree-g1`](./robot-platforms-catalog.md#unitree-g1)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-nvidia-groot-n1-6`](../sources/digests/vla-nvidia-groot-n1-6.md) · Secondary (2): [`src-vla-hf-nvidia-groot-n1-6-3b`](../sources/digests/vla-hf-nvidia-groot-n1-6-3b.md) · [`src-vla-github-isaac-groot`](../sources/open-cards/vla-github-isaac-groot.md)

<a id="figure-helix-02"></a>
### Figure Helix 02 (`figure-helix-02`)

- **Organization**: Figure AI (`figure-ai`, `US`) · **Release Date**: `2026-01-27` · **Architecture**: `hierarchical_vlm_policy` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 8 Hz · Motor S1/S0 1000 Hz · Motor-to-Semantic Ratio: `125.0×`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `1,000 h` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — 4-minute kitchen demo reports 0 resets/interventions; independent multi-shift commercial fleet intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: S0 trained on >1,000h joint-level retargeted human motion data + sim-to-real RL across >200,000 parallel simulation envs (wall-clock sim hours unreported).
- **Zero-Shot / Eval Notes**: Extends Helix to full-body loco-manipulation with learned System 0 (10M params, 1 kHz actuator control replacing 109,504 LOC C++), System 1 (200 Hz full-body joint targets), and System 2 semantic planner. Completed 4-minute autonomous dishwasher unload/reload demo with zero resets using vision, touch, and proprioception.
- **Linked Robot Platforms (`1`)**: [`figure-02`](./robot-platforms-catalog.md#figure-02)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-figure-helix-02`](../sources/digests/vla-figure-helix-02.md) · Secondary (1): [`src-vla-figure-helix`](../sources/digests/vla-figure-helix.md)

## 4. World-Model-Action (`world_model_action`) (`2`)

<a id="1x-world-model-neo"></a>
### 1X World Model / NEO (`1x-world-model-neo`)

- **Organization**: 1X Technologies (`1x-technologies`, `NO`) · **Release Date**: `2024-09-17` · **Architecture**: `world_model_action` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `world_model_planner` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — NEO Gamma pairs onboard autonomy with safe human-in-the-loop home teleoperation; autonomous-vs-teleop share undisclosed.
- **Sim Engine / Dataset Notes**: Action-conditioned learned video world model + public evaluation challenge dataset (hours undisclosed).
- **Zero-Shot / Eval Notes**: Action-conditioned video world model acting as a learned virtual simulator for home humanoid evaluation (rigid, deformable, articulated objects) plus NEO Gamma domestic testing (2025-02-21). Blog explicitly documents T-shirt folding degradation over 50 days from subtle lighting/background drift.
- **Linked Robot Platforms (`1`)**: [`1x-neo`](./robot-platforms-catalog.md#1x-neo)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-1x-world-model`](../sources/digests/vla-1x-world-model.md) · Secondary (1): [`src-vla-1x-neo-gamma`](../sources/digests/vla-1x-neo-gamma.md)

<a id="unitree-unifolm-wma-0"></a>
### Unitree UnifoLM-WMA-0 (`unitree-unifolm-wma-0`)

- **Organization**: Unitree Robotics (`unitree-robotics`, `CN`) · **Release Date**: `2025-09-09` · **Architecture**: `world_model_action` · **Openness**: `L2_open_weights_permissive`
- **Scale & Action Interface**: Params `unreported` · Action head `world_model_planner` · Embodiment scope `humanoid_upper_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Open tabletop manipulation research stack for G1/Z1; continuous intervention rate unreported.
- **Sim Engine / Dataset Notes**: Open X-Embodiment + 5 open Unitree Z1/G1 tabletop datasets (dual decision/world-model simulation mode).
- **Zero-Shot / Eval Notes**: Apache-2.0 open-source World-Model-Action framework operating in dual decision-making and simulation modes; base checkpoint fine-tuned on Open X-Embodiment and Dual checkpoint on 5 Unitree Z1/G1 datasets (action_horizon=16). Exact hours and Hz unreported.
- **Linked Robot Platforms (`1`)**: [`unitree-g1`](./robot-platforms-catalog.md#unitree-g1)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-vla-hf-unitree-unifolm-wma-0`](../sources/digests/vla-hf-unitree-unifolm-wma-0.md) · Secondary (1): [`src-vla-github-unitree-unifolm`](../sources/open-cards/vla-github-unitree-unifolm.md)

## 5. Sim-to-Real Whole-Body Reinforcement Learning (`sim_to_real_rl`) (`3`)

<a id="eth-isaac-gym-walk-in-minutes"></a>
### ETH Zurich legged_gym (Walk in Minutes) (`eth-isaac-gym-walk-in-minutes`)

- **Organization**: ETH Zurich (`eth-zurich`, `CH`) · **Release Date**: `2021-09-24` · **Architecture**: `sim_to_real_rl` · **Openness**: `L3_open_weights_and_recipe`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `cross_embodiment`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Academic legged locomotion transfer benchmark on ANYmal; continuous multi-shift commercial intervention rate not applicable/reported.
- **Sim Engine / Dataset Notes**: Open-source legged_gym massively parallel GPU simulation training thousands of robots simultaneously with game-inspired curriculum (<4 min flat, 20 min uneven on a single workstation GPU; zero teleop required).
- **Zero-Shot / Eval Notes**: CoRL 2021 foundational massively parallel sim-to-real RL setup (Rudin et al., ETH Zurich RSL) using a single workstation GPU and thousands of parallel simulated robots with a game-inspired terrain curriculum; trains ANYmal quadruped walking in <4 minutes (flat) and 20 minutes (uneven) before real-robot transfer.
- **Linked Robot Platforms (`0`)**: None directly linked in `robot_platforms`
- **OpenAlex `CC0` Citation Impact**: Primary `1,559` citations (`564.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2109-11978`](../sources/digests/vla-arxiv-2109-11978.md)

<a id="cmu-nvidia-asap"></a>
### CMU / NVIDIA ASAP (`cmu-nvidia-asap`)

- **Organization**: Carnegie Mellon University (CMU) (`cmu`, `US`) · **Release Date**: `2025-02-03` · **Architecture**: `sim_to_real_rl` · **Openness**: `L2_open_weights_permissive`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E1_DISCLOSED_EXACT`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — Agile whole-body motion-tracking transfer evaluation on Unitree G1; continuous multi-shift autonomous intervention rate unreported.
- **Sim Engine / Dataset Notes**: Retargeted human motion pre-training in IsaacGym with real-world delta (residual) action model alignment transferred to IsaacSim, Genesis, and real Unitree G1 (aggregate real/sim hours unreported in abstract).
- **Zero-Shot / Eval Notes**: RSS 2025 two-stage sim-to-real framework (He et al., CMU & NVIDIA): pre-trains motion-tracking policies in simulation on retargeted human motion, collects real-world rollouts to train a delta (residual) action model compensating dynamics mismatch, and fine-tunes across IsaacGym->IsaacSim, IsaacGym->Genesis, and IsaacGym->real-world Unitree G1 humanoid.
- **Linked Robot Platforms (`1`)**: [`unitree-g1`](./robot-platforms-catalog.md#unitree-g1)
- **OpenAlex `CC0` Citation Impact**: Primary `448` citations (`223.5`/yr velocity, OpenAlex `CC0`)
- **Primary & Secondary Sources**: Primary [`src-vla-arxiv-2502-01143`](../sources/digests/vla-arxiv-2502-01143.md)

<a id="boston-dynamics-atlas-rl"></a>
### Boston Dynamics Electric Atlas Whole-Body RL (`boston-dynamics-atlas-rl`)

- **Organization**: Boston Dynamics (Hyundai Motor Group) (`boston-dynamics`, `US`) · **Release Date**: `2026-12-21` · **Architecture**: `sim_to_real_rl` · **Openness**: `L0_closed_api`
- **Scale & Action Interface**: Params `unreported` · Action head `end_to_end_neural_policy` · Embodiment scope `humanoid_full_body`
- **Control Frequency Hierarchy**: Semantic S2 `unreported` · Motor S1/S0 `unreported` · Motor-to-Semantic Ratio: `uncomputable`
- **Training Data Scale (`E2_DISCLOSED_QUALITATIVE`)**: Real-world teleop `unreported` · Synthetic/sim `unreported` · Sim-to-Real Ratio: —
- **Continuous Production Intervention**: `unreported` — RMAC HMGMA automotive pilot training facility disclosed; continuous multi-shift autonomous intervention rate undisclosed.
- **Sim Engine / Dataset Notes**: Simulation RL with domain randomization, human-reference whole-body motion, and teleoperated demonstration mix; proprietary sim hours, physics engine, and control Hz undisclosed.
- **Zero-Shot / Eval Notes**: Closed whole-body reinforcement learning stack for Electric Atlas (paired with directly actuated 13-DoF industrial hands designed for clean simulation and sim-to-real RL with domain randomization and high-rate actuator proprioception); deployed in HMGMA RMAC automotive training facility pilots.
- **Linked Robot Platforms (`1`)**: [`boston-dynamics-atlas-electric`](./robot-platforms-catalog.md#boston-dynamics-atlas-electric)
- **OpenAlex `CC0` Citation Impact**: Primary `not indexed in OpenAlex CC0`
- **Primary & Secondary Sources**: Primary [`src-p503-bd-atlas-evolution`](../sources/digests/p503-bd-atlas-evolution.md) · Secondary (1): [`src-p503-bd-robot-hands`](../sources/digests/p503-bd-robot-hands.md)
