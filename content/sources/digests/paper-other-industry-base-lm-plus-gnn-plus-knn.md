# GNN-LM: Language Modeling based on Global Contexts via GNN

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-base-lm-plus-gnn-plus-knn` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2021-10-17` |
| **Canonical URL** | https://arxiv.org/abs/2110.08743 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `a48b76b642c8f63568eda43a8d7740acf1bd769df74bec5facb601c867dec662` |
| **Scholarly Citations (OpenAlex CC0)** | 47 (7.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/base-lm-plus-gnn-plus-knn` | base LM+GNN+kNN | T2 | `2021-10-17` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.274B | — | — |

## Grounded Factual Overview

- **base LM+GNN+kNN** (`other-industry/base-lm-plus-gnn-plus-knn`): Inspired by the notion that ``{\it to copy is easier than to memorize}``, in this work, we introduce GNN-LM, which extends the vanilla neural language model (LM) by allowing to reference similar contexts in the entire training corpus. We build a directed heterogeneous graph between an input context and its semantically related neighbors selected from the training corpus, where nodes are tokens in the input context and retrieved neighbor contexts, and edges represent connections between nodes. Graph neural networ...

## Training Compute & Token Budgets

- **base LM+GNN+kNN** (`other-industry/base-lm-plus-gnn-plus-knn`): `5.26e+19 FLOP` · `0.000103T tokens`
