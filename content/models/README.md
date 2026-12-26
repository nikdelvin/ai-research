# Tier-1 Anchor Model Dossiers (`content/models/`)

> **Status**: Wave A (`P4.01`, `2017–2023`): **`10 / 10` Complete** · Wave B (`P4.02`, `2024–2026+`): Pending (`12` models)  
> **Epistemic Rule**: Every number, evaluation, FLOP estimate, pricing point, citation count, and legal citation below reconciles 1:1 to `dist/ai-research.sqlite` (`43,389` canonical rows) and cached upstream artifacts — zero fabricated specs, zero raw eval prompts, zero magnet links.

## Wave A — Foundations, Scaling Laws & Early Open/Closed Bifurcation (`2017–2023`, `P4.01`)

| Model | Release | Era | Openness / SPDX | Arch (`Total / Active B`) | Est. FLOPs (MFU) | Tokens (`tok/p`) | ECI (`2026-12`) | Data Tier | Evals / Comps / Prices | Cites (Vel/yr) |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| [`Transformer (2017)`](./google-deepmind/transformer-2017.md) | `2017-06-12` | `epoch-0` | `L4` / `Apache-2.0` | `enc-dec` (`0.213B`) | `7.42e18` (`0.33*`) | `0.83B` | — | `E1` | `1 / 0 / 0` | `137,305` (`28,563/yr`) |
| [`BERT-Large`](./google-deepmind/bert-large.md) | `2018-10-11` | `epoch-0` | `L4` / `Apache-2.0` | `enc-only` (`0.340B`) | `2.85e20` (`0.280`) | `2.65B` | — | `E1` | `2 / 0 / 0` | `162,282` (`29,195/yr`) |
| [`GPT-2 XL (1.5B)`](./openai/gpt-2-xl.md) | `2019-11-05` | `epoch-0` | `L2` / `MIT` | `dense` (`1.5B`) | `1.92e21` *(low)* | `10.7B` | — | `E1` | `8 / 4 / 0` | — *(unindexed)* |
| [`GPT-3 (175B)`](./openai/gpt-3-175b.md) | `2020-05-28` | `epoch-1` | `L0` / `Proprietary` | `dense` (`175B`†) | `3.14e23` (`0.197`) | `0.24T`‡ (`300B`) | — | `E1` | `3 / 0 / 0` | `66,931` (`18,280/yr`) |
| [`Chinchilla (70B)`](./google-deepmind/chinchilla-70b.md) | `2022-03-29` | `epoch-1` | `L0` / `Proprietary` | `dense` (`70B`) | `5.76e23` | `1.40T` (`20.0`) | — | `E1` | `2 / 0 / 0` | `8,301` (`2,920/yr`) |
| [`ChatGPT / GPT-3.5 Turbo`](./openai/gpt-3.5-turbo.md) | `2022-11-30` | `epoch-2` | `L0` / `Proprietary` | *undisclosed* | *undisclosed* | *undisclosed* | — | `E4` | `16 / 0 / 14` | `33,793` (`11,670/yr`)§ |
| [`LLaMA-1 (65B)`](./meta-ai/llama-1-65b.md) | `2023-02-24` | `epoch-2` | `L1` / `Non-Comm.` | `dense` (`65.2B`) | `5.50e23` (`0.475`) | `1.40T` (`21.5`) | `100.69` | `E1`+`E3` | `19 / 1 / 0` | `31,205` (`10,021/yr`) |
| [`GPT-4 (March 2023)`](./openai/gpt-4-0314.md) | `2023-03-14` | `epoch-2` | `L0` / `Proprietary` | *undisclosed* | `2.10e25` (`0.34*`) | `5.42T*` | `122.77` | `E3`+`E4` | `18 / 39 / 12` | `59,807` (`21,039/yr`) |
| [`Pythia-12B`](./eleutherai/pythia-12b.md) | `2023-04-03` | `epoch-2` | `L4` / `Apache-2.0` | `dense` (`12.0B`) | `2.16e22` (`0.266`) | `0.30T` (`25.0`) | — | `E1`+`E4` | `14 / 0 / 0` | `2,769` (`970/yr`) |
| [`Mixtral 8x7B`](./mistral-ai/mixtral-8x7b.md) | `2023-12-11` | `epoch-2` | `L2` / `Apache-2.0` | `moe` (`46.7 / 12.9B`) | `7.74e23` *(spec.)* | *undisclosed* | `113.41` | `E2` | `56 / 1 / 38` | `5,313` (`2,020/yr`) |

*\*Epoch assumption / conjecture · †`174.6B` exact in Brown et al. Table D.1 · ‡DB stores Epoch CSV `0.238T` vs. Brown et al. Table 2.2 `300B` tokens seen (`6×174.6B×300B = 3.14e23` FLOP exact; flagged for Wave 1 reconciliation) · §InstructGPT `arXiv:2203.02155` citation count.*

## Cross-Wave Audit Flags Surfaced by `P4.01` (Queued for Phase 4 Wave 1 Convergence)

1. **`GPT-3 175B` Token Discrepancy**: `compute.training_tokens_trillions` stores `0.238T` (Epoch CSV subset), whereas Brown et al. Table 2.2 trained on **`0.300T`** tokens (`3.143e23` FLOP exact).
2. **`bench/math [level-5]` vs. `bench/math-level-5` Duplicate ID**: Identical HF Open LLM v2 scores appear under both IDs on `GPT-2 XL` (`0.98%`), `Pythia-12B` (`1.66%`), and `Mixtral 8x7B` (`9.14%`).
3. **`GPT-3 175B` `MMLU` Attribution**: `bench/mmlu` (`43.9%`, `2020-09-07`, Hendrycks et al.) points to `src-arxiv-2005-14165` (`Brown et al.`).
4. **Google Brain Merger Labeling**: `Transformer (2017)` and `BERT-Large (2018)` originated at Google Research/Brain (US) and inherit `google-deepmind` (`GB`) from the 2023 merger.
5. **Corpus Taxonomy Coarseness**: `Transformer (2017)` WMT14 parallel corpora and `GPT-2` WebText map `100%` to `src/common-crawl`; `BERT-Large` folds BooksCorpus (`24.2%`) into the `src/wikipedia-wikidata` row.

## Wave B — Open-Science, Omni-Modal, RLVR & Computer-Use (`2024–2026+`, Pending `P4.02`)

`allenai/olmo-7b` · `google-deepmind/gemini-1.5-pro` · `openai/gpt-4o-2024-05` · `anthropic/claude-3.5-sonnet-2024-06` · `meta-ai/llama-3.1-405b` · `openai/o1-preview` · `alibaba-qwen/qwen-2.5-72b` · `deepseek/deepseek-v3` · `deepseek/deepseek-r1` · `openai/o3` · `anthropic/claude-4-sonnet` · `openai/gpt-6.1-skydive`

- **Companion Synthesis**: [Epoch 0–4 Validation](../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../corpora/training-usage-evidence-ledger.md) · [Copyright Litigation & Licensing Moats](../corpora/copyright-litigation-and-licensing-moats.md)
