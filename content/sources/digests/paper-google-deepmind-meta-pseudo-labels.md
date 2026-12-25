# Meta Pseudo Labels (arXiv:2003.10580)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-meta-pseudo-labels` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-03-01` |
| **Canonical URL** | https://arxiv.org/abs/2003.10580 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `5400cc102a7a6cbbcf9dc6cedeeb842cb1c28390c156e633f64f375fa9333749` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/meta-pseudo-labels` | Meta Pseudo Labels | T2 | `2021-03-01` | `scientific_domain` | `dense` | `L0_closed_api` | `Proprietary` | 0.48B | — | — |

## Grounded Factual Overview

- **Meta Pseudo Labels** (`google-deepmind/meta-pseudo-labels`): We present Meta Pseudo Labels, a semi-supervised learning method that achieves a new state-of-the-art top-1 accuracy of 90.2% on ImageNet, which is 1.6% better than the existing state-of-the-art. Like Pseudo Labels, Meta Pseudo Labels has a teacher network to generate pseudo labels on unlabeled data to teach a student network. However, unlike Pseudo Labels where the teacher is fixed, the teacher in Meta Pseudo Labels is constantly adapted by the feedback of the student's performance on the labeled dataset. As a...

## Training Compute & Token Budgets

- **Meta Pseudo Labels** (`google-deepmind/meta-pseudo-labels`): `4.79e+22 FLOP`
