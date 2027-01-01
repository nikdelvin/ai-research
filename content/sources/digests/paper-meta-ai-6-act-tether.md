# Auxiliary Tasks and Exploration Enable ObjectGoal Navigation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-6-act-tether` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2021-08-03` |
| **Canonical URL** | https://arxiv.org/abs/2104.04112 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `604f601e67df4403f6b7f2398de0fb2cbd9f55434697490ae030a570ed6992f0` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/6-act-tether` | 6-Act Tether | T2 | `2021-08-03` | `robotics_vla` | `rl_policy` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.005B | — | — |

## Grounded Factual Overview

- **6-Act Tether** (`meta-ai/6-act-tether`): ObjectGoal Navigation (ObjectNav) is an embodied task wherein agents are to navigate to an object instance in an unseen environment. Prior works have shown that end-to-end ObjectNav agents that use vanilla visual and recurrent modules, e.g. a CNN+RNN, perform poorly due to overfitting and sample inefficiency. This has motivated current state-of-the-art methods to mix analytic and learned components and operate on explicit spatial maps of the environment. We instead re-enable a generic learned agent by adding aux...
