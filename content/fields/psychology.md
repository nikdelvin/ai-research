# Domain Dossier: Psychology and Cognitive Science (`field/psychology`)

> **Parent Group**: `social_econ_law` · **OpenAlex Field**: `32` · **OECD FoS**: `5.1`  
> **Structural Scores**: Formalization `2/5` · RLVR Verifiability `1/5` · Wet-Lab / Physical Friction `3/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`31.53B` / `50.45B` / `75.68B`** (`39.91%` open; OpenAlex prose `50.45B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `2/5`, RLVR Verifiability `1/5`, Wet-Lab/Physical Friction `3/5` (`DCRI = 0`), and `2` linked benchmarks (`237` eval rows): Psychology combines modest open scholarly stock with acute replication-crisis noise, human-subjects IRB constraints, and subjective construct validity.

- **Canonical Registry Note**: Replication challenges and complex human behavioral ground truth limit automated verification.
- **Primary Bottleneck**: Low formalization and human experimental dependency make RLVR infeasible; synthetic LLM personas exhibit documented demographic and sycophancy bias.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 3,789,414 | 18.95B | 30.32B | 45.47B |
| `src/openalex` | `open_access_restricted` | `raw` | 1,750,749 | 8.75B | 14.01B | 21.01B |
| `src/openalex` | `open_permissive` | `raw` | 766,420 | 3.83B | 6.13B | 9.20B |

## Benchmark Coverage & Empirical Frontier (`2` Benchmarks · `237` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/lmca` (LMCA (Conceptual Analogies)) | `active` | 133 | 83.07 | `pct` |
| `bench/simplebench` (SimpleBench) | `saturated` | 104 | 93.88 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/psychology` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: preregistered longitudinal human-subjects RCTs confirm AI-derived behavioral interventions generalize out-of-sample. Bear: synthetic behavioral simulations diverge systematically from human cohorts.

