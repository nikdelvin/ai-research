# Scaling Agents via Continual Pre-training

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-alibaba-qwen-agentfounder-30b` |
| **Kind** | `paper` |
| **Authors / Organization** | Alibaba Cloud (Qwen) |
| **Published** | `2025-09-16` |
| **Canonical URL** | https://arxiv.org/abs/2509.13310 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `89498b7c76304b1ec74a560dbfdc3b1e62389afd3db86a236e00900d649f5bce` |
| **Scholarly Citations (OpenAlex CC0)** | 62 (48.7/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/agentfounder-30b` | AgentFounder-30B | T2 | `2025-09-16` | `llm_text` | `moe` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 30B / 3B | 128k | — |

## Grounded Factual Overview

- **AgentFounder-30B** (`alibaba-qwen/agentfounder-30b`): Large language models (LLMs) have evolved into agentic systems capable of autonomous tool use and multi-step reasoning for complex problem-solving. However, post-training approaches building upon general-purpose foundation models consistently underperform in agentic tasks, particularly in open-source implementations. We identify the root cause: the absence of robust agentic foundation models forces models during post-training to simultaneously learn diverse agentic behaviors while aligning them to expert demonst...

## Training Compute & Token Budgets

- **AgentFounder-30B** (`alibaba-qwen/agentfounder-30b`): `6.54e+23 FLOP` · `0.315T tokens`
