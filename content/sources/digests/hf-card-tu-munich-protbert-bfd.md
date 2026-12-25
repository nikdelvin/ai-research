# ProtBERT-BFD — Hugging Face Model Card Metadata Digest (Rostlab/prot_bert_bfd)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-tu-munich-protbert-bfd` |
| **Kind** | `model_card` |
| **Authors / Organization** | Rostlab |
| **Published** | `2021-05-04` |
| **Canonical URL** | https://huggingface.co/Rostlab/prot_bert_bfd |
| **License / Terms** | `Custom-Open-Weights` |
| **Provenance SHA-256** | `b08551d074b70947bc59b5124ebea9920e30f29721108004f703257a89262af3` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tu-munich/protbert-bfd` | ProtBERT-BFD | T2 | `2021-05-04` | `scientific_domain` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.42B | — | — |

## Grounded Factual Overview

- **ProtBERT-BFD** (`tu-munich/protbert-bfd`): Computational biology and bioinformatics provide vast data gold-mines from protein sequences, ideal for Language Models taken from NLP. These LMs reach for new prediction frontiers at low inference costs. Here, we trained two auto-regressive models (Transformer-XL, XLNet) and four auto-encoder models (BERT, Albert, Electra, T5) on data from UniRef and BFD containing up to 393 billion amino acids. The LMs were trained on the Summit supercomputer using 5616 GPUs and TPU Pod up-to 1024 cores. Dimensionality reducti...

## Training Compute & Token Budgets

- **ProtBERT-BFD** (`tu-munich/protbert-bfd`): `3.90e+22 FLOP` · `0.05895T tokens`
