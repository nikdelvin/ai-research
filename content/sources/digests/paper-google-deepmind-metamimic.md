# One-Shot High-Fidelity Imitation: Training Large-Scale Deep Nets with RL

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-metamimic` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2018-10-11` |
| **Canonical URL** | https://arxiv.org/abs/1810.05017 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `cde96079144daee35d9fe641421a57edf32d88844ba861a225e5999552bdf171` |
| **Scholarly Citations (OpenAlex CC0)** | 28 (2.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/metamimic` | MetaMimic | T2 | `2018-10-11` | `robotics_vla` | `dense` | `L0_closed_api` | `Proprietary` | 0.022B | — | — |

## Grounded Factual Overview

- **MetaMimic** (`google-deepmind/metamimic`): Humans are experts at high-fidelity imitation -- closely mimicking a demonstration, often in one attempt. Humans use this ability to quickly solve a task instance, and to bootstrap learning of new tasks. Achieving these abilities in autonomous agents is an open problem. In this paper, we introduce an off-policy RL algorithm (MetaMimic) to narrow this gap. MetaMimic can learn both (i) policies for high-fidelity one-shot imitation of diverse novel skills, and (ii) policies that enable the agent to solve tasks more...
