# Domain Dossier: Neuroscience (`field/neuroscience`)

> **Parent Group**: `medicine_health` · **OpenAlex Field**: `28` · **OECD FoS**: `3.1`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`15.27B` / `24.44B` / `36.66B`** (`38.54%` open; OpenAlex prose `24.44B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 0`), and `0` linked benchmarks (`0` eval rows): Neuroscience bridges high-dimensional electrophysiology/imaging data with poorly formalized multi-scale causal mechanisms from synapses to cognition, remaining completely unbenchmarked on frontier LLM suites.

- **Canonical Registry Note**: Provides the biological energy (~20W) and sample-efficiency reference baseline; experimental neuro-recording remains slow and invasive.
- **Primary Bottleneck**: Severe measurement noise, invasive animal/human experimental constraints, and lack of formal mathematical unifying theories block reliable RLVR self-play.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 1,877,634 | 9.39B | 15.02B | 22.53B |
| `src/openalex` | `open_access_restricted` | `raw` | 804,131 | 4.02B | 6.43B | 9.65B |
| `src/openalex` | `open_permissive` | `raw` | 373,141 | 1.87B | 2.99B | 4.48B |

## Benchmark Coverage & Empirical Frontier (`0` Benchmarks · `0` Eval Rows)

- **Zero-Benchmark Selection Bias Diagnostic**: `field/neuroscience` currently has **`0` linked public frontier benchmarks** in `benchmarks.yaml` — illustrating endogenous Ring 1A evaluation concentration (`79.89%` of all eval links sit in Top-5 + CS + General Multidisciplinary).

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/neuroscience` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: foundation models trained on multi-modal neural recordings achieve verified causal prediction across independent labs. Bear: domain remains predominantly literature-assisted.

