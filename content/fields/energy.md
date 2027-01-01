# Domain Dossier: Energy and Power Systems (`field/energy`)

> **Parent Group**: `engineering_applied` · **OpenAlex Field**: `21` · **OECD FoS**: `2.1`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `3/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 1`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`12.36B` / `19.77B` / `29.66B`** (`34.38%` open; OpenAlex prose `19.77B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `3/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 1`), and `0` linked benchmarks (`0` eval rows): Energy Systems spans power-grid dispatch, nuclear/thermal engineering, and battery electrochemistry — simultaneously AI primary Ring 2 physical bottleneck and a blind spot in Ring 1A evaluation suites.

- **Canonical Registry Note**: Grid simulation tools exist, but physical hardware, permitting, and multi-decade infrastructure deployment govern impact.
- **Primary Bottleneck**: Grid interconnection queues, regulatory compliance (`NERC`/`FERC`), and real-time SCADA/EMS safety constraints prohibit unverified stochastic control; training corpora lack proprietary utility telemetry.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 1,621,769 | 8.11B | 12.97B | 19.46B |
| `src/openalex` | `open_access_restricted` | `raw` | 574,381 | 2.87B | 4.60B | 6.89B |
| `src/openalex` | `open_permissive` | `raw` | 275,320 | 1.38B | 2.20B | 3.30B |

## Benchmark Coverage & Empirical Frontier (`0` Benchmarks · `0` Eval Rows)

- **Zero-Benchmark Selection Bias Diagnostic**: `field/energy` currently has **`0` linked public frontier benchmarks** in `benchmarks.yaml` — illustrating endogenous Ring 1A evaluation concentration (`79.89%` of all eval links sit in Top-5 + CS + General Multidisciplinary).

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/energy` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: verified grid-optimization and battery-electrolyte discovery benchmarks emerge and cross `>=70%` expert parity. Bear: AI impact stays limited to load forecasting and document drafting.

