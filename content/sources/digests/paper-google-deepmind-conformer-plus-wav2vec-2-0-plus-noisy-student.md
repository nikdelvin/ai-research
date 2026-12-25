# Pushing the Limits of Semi-Supervised Learning for Automatic Speech Recognition

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-conformer-plus-wav2vec-2-0-plus-noisy-student` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-10-20` |
| **Canonical URL** | https://arxiv.org/abs/2010.10504 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `d77edeeaed05379317fe03a9316533f2b8a2b2b86084f18126775df1f6b9a177` |
| **Scholarly Citations (OpenAlex CC0)** | 399 (28.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/conformer-plus-wav2vec-2.0-plus-noisy-student` | Conformer + Wav2vec 2.0 + Noisy Student | T2 | `2020-10-20` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | 1B | — | — |

## Grounded Factual Overview

- **Conformer + Wav2vec 2.0 + Noisy Student** (`google-deepmind/conformer-plus-wav2vec-2.0-plus-noisy-student`): We employ a combination of recent developments in semi-supervised learning for automatic speech recognition to obtain state-of-the-art results on LibriSpeech utilizing the unlabeled audio of the Libri-Light dataset. More precisely, we carry out noisy student training with SpecAugment using giant Conformer models pre-trained using wav2vec 2.0 pre-training. By doing so, we are able to achieve word-error-rates (WERs) 1.4%/2.6% on the LibriSpeech test/test-other sets against the current state-of-the-art WERs 1.7%/3.3%.

## Training Compute & Token Budgets

- **Conformer + Wav2vec 2.0 + Noisy Student** (`google-deepmind/conformer-plus-wav2vec-2.0-plus-noisy-student`): `7.60e+21 FLOP`
