# Domain Dossier: Pharmacology, Toxicology, and Pharmaceutics (`field/pharmacology-toxicology`)

> **Parent Group**: `medicine_health` · **OpenAlex Field**: `30` · **OECD FoS**: `3.1`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`50.70B` / `117.12B` / `238.67B`** (`95.12%` open; OpenAlex prose `9.12B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 0`), and `0` linked benchmarks (`0` eval rows): Pharmacology & Toxicology represents the ultimate physical-biology bottleneck: ADMET toxicity, off-target binding, and Phase I-III human clinical attrition (~90% failure rate) cannot be bypassed by static text scaling.

- **Canonical Registry Note**: Proprietary failed-trial datasets are scarce in public corpora; multi-year human clinical trials cap end-to-end discovery speed.
- **Primary Bottleneck**: Proprietary pharma assay failures remain locked inside corporate vaults, and in-vivo biological complexity breaks pure in-silico reward functions.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/uspto-epo-patents` | `open_permissive` | `fuzzy_dedup` | 13,500,000 | 45.00B | 108.00B | 225.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 714,939 | 3.57B | 5.72B | 8.58B |
| `src/openalex` | `open_access_restricted` | `raw` | 265,964 | 1.33B | 2.13B | 3.19B |
| `src/openalex` | `open_permissive` | `raw` | 158,622 | 793.1M | 1.27B | 1.90B |

## Benchmark Coverage & Empirical Frontier (`0` Benchmarks · `0` Eval Rows)

- **Zero-Benchmark Selection Bias Diagnostic**: `field/pharmacology-toxicology` currently has **`0` linked public frontier benchmarks** in `benchmarks.yaml` — illustrating endogenous Ring 1A evaluation concentration (`79.89%` of all eval links sit in Top-5 + CS + General Multidisciplinary).

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/pharmacology-toxicology` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: AI-designed small molecules and biologics achieve measurably higher Phase II/III clinical approval rates than historical industry baselines by 2030. Bear: clinical attrition rates remain structurally unchanged.

