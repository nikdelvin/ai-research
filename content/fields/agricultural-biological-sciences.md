# Domain Dossier: Agricultural and Biological Sciences (`field/agricultural-biological-sciences`)

> **Parent Group**: `stem_physical_bio` · **OpenAlex Field**: `11` · **OECD FoS**: `4.1`  
> **Structural Scores**: Formalization `2/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = -1`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`62.16B` / `99.45B` / `149.18B`** (`43.01%` open; OpenAlex prose `99.45B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `2/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = -1`), and `1` linked benchmarks (`1` eval rows): Agricultural & Biological Sciences spans ecology, crop genetics, and field agronomy — governed by seasonal multi-year field trials, environmental heterogeneity, and physical soil/climate coupling.

- **Canonical Registry Note**: Long seasonal biological growth cycles and environmental variability limit rapid feedback loops.
- **Primary Bottleneck**: Even where genomic sequences are open, phenotypic validation requires real growing seasons and local ecological trials that cannot be simulated cleanly at zero cost.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 7,085,248 | 35.43B | 56.68B | 85.02B |
| `src/openalex` | `open_access_restricted` | `raw` | 3,549,319 | 17.75B | 28.39B | 42.59B |
| `src/openalex` | `open_permissive` | `raw` | 1,797,272 | 8.99B | 14.38B | 21.57B |

## Benchmark Coverage & Empirical Frontier (`1` Benchmarks · `1` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/casp14-gdt` (CASP14 Protein Structure Prediction (Median GDT-TS)) | `saturated` | 1 | 92.40 | `score_0_100` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`common-pile-v01`**: `3` mapped slice row(s), cumulative `39.18B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: AI-guided breeding and precision agronomy show independently verified `>=15%` multi-season yield/input efficiency gains. Bear: field gains remain incremental.

