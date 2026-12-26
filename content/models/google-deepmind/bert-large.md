# Model Dossier: BERT-Large (2018)

> **Canonical ID**: `google-deepmind/bert-large` · **Tier**: `1` · **Era**: `epoch-0-foundations` (2017–2019)  
> **Organization**: `google-deepmind` *(historically Google AI Language / Google Research, US — consolidated into Google DeepMind in 2023; `orgs.yaml` lists HQ `GB`)*  
> **Release Date**: `2018-10-11` · **Openness**: `L4_fully_open_science` (`Apache-2.0`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`BERT-Large` (`arXiv:1810.04805`) established the **pre-train once, fine-tune everywhere** paradigm in NLP by replacing left-to-right language modeling with bidirectional **Masked Language Modeling (MLM, 15% masking)** plus **Next Sentence Prediction (NSP)** on an encoder-only Transformer. Released under permissive `Apache-2.0` (`L4_fully_open_science`), it remains the **single most-cited foundational AI paper** audited in this repository (`162,282` OpenAlex citations; `29,195/yr`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `bert` | Direct descendant of `google-deepmind/transformer-2017` |
| **Architecture Type** | `encoder_only` | 24 layers, `1024` hidden dim, `16` attention heads (`open-card`) |
| **Total / Active Parameters** | `0.340B` / `0.340B` | Paper reports `340M`; HF card reports `336M` exact (`bert-large-uncased`) |
| **Context Window** | `512` tokens | Fixed learned positional embeddings (`max_position_embeddings: 512`) |
| **Modalities (In → Out)** | `text` → `embeddings` | `modality_class: llm_text`; discriminative / extraction backbone |
| **Post-Training Tags** | `pretrain_base` | Intended for supervised task fine-tuning (not generative chat) |
| **Consumer HW Runnable** | `2018-10-11` | Runs trivially on CPU/commodity GPU |
| **License / Openness** | `Apache-2.0` / `L4_fully_open_science` | GitHub (`google-research/bert`) + HF weights (`google-bert/bert-large-uncased`) |
| **Canonical Aliases** | `epoch-models:BERT-Large`, `huggingface-hub:google-bert/bert-large-uncased` | Milestone: `ms-2018-10-bert-pretrain-finetune` |

**Direct Tier-2 Descendants (`models_tier2`, `3` children)**: `other-academic/theseus-6-768` (`2020-02-07`), `meta-ai/contriever` (`2021-12-16`), `other-industry/omnivec` (`2023-11-07`). *(Note: BERT's real industrial lineage also spans `RoBERTa`, `DeBERTa`, and embedding/reranker models used in modern RAG pipelines.)*

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-google-deepmind-bert-large`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `2.85e+20` (`low`/`high`: `null`) | `hardware_x_time`, `confidence: high` (`38.4×` `Transformer 2017`) |
| **Independent FLOP Cross-Check** | `2.50e+20` | *AI and Memory Wall* (`250,000 PFLOPS`, noted in Epoch CSV; `-12.3%` vs Epoch) |
| **Training Tokens** | `0.00265T` (`2.6499B` tokens) | Epoch AI CSV (`3.3B` words = Wikipedia + BooksCorpus) |
| **Hardware & Quantity** | `64 × Google TPU v2` | `16` Cloud TPU pods (`Appendix A.2`) |
| **Training Time** | `96` hours (`4` days) | Exact Appendix A.2 disclosure |
| **Estimated MFU** | `0.2801` | Epoch CSV derived utilization |
| **Training Power Draw** | `0.03705 MW` (`37.05 kW`) | `8.86×` `Transformer 2017` |
| **Est. Cost (2023 USD)** | `$1,751` | Cloud TPU v2 equivalent (`4.0×` `Transformer 2017`) |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E1_DISCLOSED_EXACT` | `src/wikipedia-wikidata` | `pretrain` | `75.8–75.8%` | `disclosed_open` | `src-arxiv-1810-04805` — Devlin et al. Sec. 3.1: English Wikipedia (`2,500M` words, `75.8%`) + BooksCorpus (`800M` words, `24.2%`) totaling `3.3B` words (`2,500 / 3,300 = 75.76%`). |

**Provenance / Legal Note**: Unlike post-2023 closed frontier models, BERT's `E1` disclosure is exact down to word counts. However, **BooksCorpus** (`Zhu et al., 2015`, scraped from Smashwords self-published eBooks) represents an early precursor to the Wave 1 book-copyright controversies later adjudicated in *Kadrey v. Meta* and *Bartz v. Anthropic* (note that BooksCorpus was tracked as a single note inside the `src/wikipedia-wikidata` `usage_evidence` row rather than split into a separate `books` row — flagged for Wave 1 granularity review).

## 5. Release-Day vs. Independent Evaluations

| Benchmark | Version | Score | Human Baseline | Unit | Provenance | Harness | Observed |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| `bench/glue` | `glue-test` | **80.5** | `87.1` | `pct` | `self_reported` | `primary-paper-devlin-2018` | `2018-10-11` |
| `bench/squad-2` | `squad-v2.0-f1` | **83.1** | `89.5` | `pct` | `self_reported` | `primary-paper-devlin-2018` | `2018-10-11` |

- **Independent / Composite Coverage**: `0` independent `evals`, `0` `composites`, `0` `pricing_perf`. Both `GLUE` (`87.1` human) and `SQuAD 2.0` (`89.5` human) were saturated within ~14–20 months post-BERT by `RoBERTa`, `T5`, and `DeBERTa`.
- **Modality Boundary**: As an encoder-only masked LM outputting token/sentence embeddings, BERT is evaluated via task-specific fine-tuning heads rather than zero-shot generative prompting.

## 6. Cross-Ring Epistemic Significance & Counter-Evidence

- **Peak Foundational Citation Velocity**: `162,282` cumulative citations (**`29,195.0/yr`**) — highest among all 26 audited OpenAlex papers, reflecting a decade of ubiquity across search ranking, embeddings, NER, biomedical NLP, and classification pipelines.
- **Architectural Fork Counter-Narrative**: Although decoder-only causal LMs (`GPT-2` → `GPT-4` → `o3`) captured general-purpose frontier scaling after 2020, encoder-only derivatives **never died economically**: compact BERT-family embeddings and cross-encoders remain orders of magnitude cheaper per document for retrieval-augmented generation (RAG), semantic search, and content moderation than frontier decoder inference.
- **Data Caveat**: Note `orgs.yaml` maps `google-deepmind` to `GB`, whereas BERT originated at Google (US) prior to the 2023 DeepMind merger; also note the HF model card was authored by the Hugging Face team rather than Google directly (explicit disclaimer inside `open-cards/google-deepmind-bert-large.md`).

## 7. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-1810-04805` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `162,282` (`29,195.0/yr`) | [arxiv-1810-04805.md](../../sources/digests/arxiv-1810-04805.md) |
| `src-hf-card-google-deepmind-bert-large` | `model_card` | `Apache-2.0` | `full_markdown_snapshot` | — | [google-deepmind-bert-large.md](../../sources/open-cards/google-deepmind-bert-large.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV (`sha256: 0f6f82dbd88f…`) |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
