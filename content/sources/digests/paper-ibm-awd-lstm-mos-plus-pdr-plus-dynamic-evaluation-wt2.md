# Improved Language Modeling by Decoding the Past

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-ibm-awd-lstm-mos-plus-pdr-plus-dynamic-evaluation-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | IBM Research |
| **Published** | `2018-08-14` |
| **Canonical URL** | https://arxiv.org/abs/1808.05908 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `d4f3cec05965c936d13a25e645ba919c6f182d9850b5f1c6cc00bf259727c9a0` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `ibm/awd-lstm-mos-plus-pdr-plus-dynamic-evaluation-wt2` | AWD-LSTM-MoS+PDR + dynamic evaluation (WT2) | T2 | `2018-08-14` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.035B | — | — |

## Grounded Factual Overview

- **AWD-LSTM-MoS+PDR + dynamic evaluation (WT2)** (`ibm/awd-lstm-mos-plus-pdr-plus-dynamic-evaluation-wt2`): Highly regularized LSTMs achieve impressive results on several benchmark datasets in language modeling. We propose a new regularization method based on decoding the last token in the context using the predicted distribution of the next token. This biases the model towards retaining more contextual information, in turn improving its ability to predict the next token. With negligible overhead in the number of parameters and training time, our Past Decode Regularization (PDR) method achieves a word level perplexity...

## Training Compute & Token Budgets

- **AWD-LSTM-MoS+PDR + dynamic evaluation (WT2)** (`ibm/awd-lstm-mos-plus-pdr-plus-dynamic-evaluation-wt2`): `0.000002T tokens`
