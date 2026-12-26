# Domain Dossier: Chemistry (`field/chemistry`)

> **Parent Group**: `stem_physical_bio` · **OpenAlex Field**: `16` · **OECD FoS**: `1.4`  
> **Structural Scores**: Formalization `4/5` · RLVR Verifiability `3/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 2`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`102.82B` / `224.50B` / `441.76B`** (`84.82%` open; OpenAlex prose `44.50B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `4/5`, RLVR Verifiability `3/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 2`), and `4` linked benchmarks (`699` eval rows): Chemistry exposes the core wet-lab bottleneck: although LLMs score strongly on static chemistry knowledge exams (`GPQA Diamond` chemistry subset, `ChemBench`), closed-loop synthesis validation requires physical bench reactions, spectroscopy, and negative-result datasets largely absent from published literature.

- **Canonical Registry Note**: High commercial publisher paywall concentration (ACS/Elsevier) plus irreversible physical synthesis and assay latency.
- **Primary Bottleneck**: Publication bias omits failed reaction conditions, paywalled proprietary databases (`Reaxys`, `SciFinder`) restrict Wave 1 open stock, and physical synthesis cycle times prevent high-throughput RLVR.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/uspto-epo-patents` | `open_permissive` | `fuzzy_dedup` | 22,500,000 | 75.00B | 180.00B | 375.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 4,260,817 | 21.30B | 34.09B | 51.13B |
| `src/openalex` | `open_access_restricted` | `raw` | 858,114 | 4.29B | 6.86B | 10.30B |
| `src/openalex` | `open_permissive` | `raw` | 444,103 | 2.22B | 3.55B | 5.33B |

## Benchmark Coverage & Empirical Frontier (`4` Benchmarks · `699` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/gpqa-diamond` (GPQA Diamond) | `saturated` | 545 | 96.84 | `pct` |
| `bench/gpqa-main` (GPQA Main (448Q)) | `saturated` | 112 | 79.15 | `pct` |
| `bench/chembench` (ChemBench) | `active` | 31 | 63.49 | `pct` |
| `bench/scicode` (SciCode) | `active` | 11 | 7.31 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/chemistry` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: autonomous self-driving labs demonstrate `>=3x` independently verified novel-compound synthesis throughput across multi-step organic routes. Bear: LLM chemistry gains stay confined to in-silico property screening and literature retrieval.

