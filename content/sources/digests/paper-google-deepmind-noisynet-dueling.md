# Noisy Networks for Exploration

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-noisynet-dueling` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2017-06-30` |
| **Canonical URL** | https://arxiv.org/abs/1706.10295 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b49d5cf463cd6633642a2e1f7619770cd5357467d0ef3125017002f8c4f47a97` |
| **Scholarly Citations (OpenAlex CC0)** | 1,083 (100.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/noisynet-dueling` | NoisyNet-Dueling | T2 | `2017-06-30` | `scientific_domain` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **NoisyNet-Dueling** (`google-deepmind/noisynet-dueling`): We introduce NoisyNet, a deep reinforcement learning agent with parametric noise added to its weights, and show that the induced stochasticity of the agent's policy can be used to aid efficient exploration. The parameters of the noise are learned with gradient descent along with the remaining network weights. NoisyNet is straightforward to implement and adds little computational overhead. We find that replacing the conventional exploration heuristics for A3C, DQN and dueling agents (entropy reward and \epsilon-g...
