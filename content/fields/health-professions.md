# Domain Dossier: Health Professions, Nursing, Dentistry, and Veterinary (`field/health-professions`)

> **Parent Group**: `medicine_health` · **OpenAlex Field**: `36` · **OECD FoS**: `3.3`  
> **Structural Scores**: Formalization `2/5` · RLVR Verifiability `1/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = -2`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`31.68B` / `50.69B` / `76.04B`** (`39%` open; OpenAlex prose `50.69B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `2/5`, RLVR Verifiability `1/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = -2`), and `0` linked benchmarks (`0` eval rows): Health Professions (`Nursing`, `Dentistry`, `Veterinary`, `Allied Health`) aggregates four OpenAlex clinical care fields (`29/34/35/36`) dominated by tactile patient care, bedside coordination, and regulated clinical workflows.

- **Canonical Registry Note**: High embodied physical care, interpersonal trust, and regulatory licensing requirements.
- **Primary Bottleneck**: Embodied physical dexterity, unstructured clinical settings, HIPAA firewalls, and `0` public frontier benchmarks leave pure cognitive LLMs unable to substitute physical care delivery.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 3,865,561 | 19.33B | 30.92B | 46.39B |
| `src/openalex` | `open_access_restricted` | `raw` | 1,660,972 | 8.30B | 13.29B | 19.93B |
| `src/openalex` | `open_permissive` | `raw` | 810,224 | 4.05B | 6.48B | 9.72B |

## Benchmark Coverage & Empirical Frontier (`0` Benchmarks · `0` Eval Rows)

- **Zero-Benchmark Selection Bias Diagnostic**: `field/health-professions` currently has **`0` linked public frontier benchmarks** in `benchmarks.yaml` — illustrating endogenous Ring 1A evaluation concentration (`79.89%` of all eval links sit in Top-5 + CS + General Multidisciplinary).

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/health-professions` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: verified multimodal clinical workflow benchmarks demonstrate safe autonomous care-plan execution. Bear: impact remains administrative documentation and scheduling.

