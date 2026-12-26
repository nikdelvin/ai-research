# Domain Dossier: Materials Science (`field/materials-science`)

> **Parent Group**: `engineering_applied` · **OpenAlex Field**: `25` · **OECD FoS**: `2.5`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`84.88B` / `175.80B` / `333.71B`** (`76.87%` open; OpenAlex prose `55.80B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 0`), and `1` linked benchmarks (`31` eval rows): Materials Science pairs high computational physics tractability (DFT crystal-structure prediction like GNoME/MatterGen) with extreme physical synthesis, phase-stability, and manufacturing scale-up friction.

- **Canonical Registry Note**: In-silico crystal/DFT screening accelerates candidate generation, while real-world synthesizability and stability require physical lab loops.
- **Primary Bottleneck**: Predicting thermodynamically metastable crystal candidates in silico is orders of magnitude faster than proving synthesizability, purity, grain-boundary durability, and industrial process yield in physical furnaces.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/uspto-epo-patents` | `open_permissive` | `fuzzy_dedup` | 15,000,000 | 50.00B | 120.00B | 250.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 5,082,875 | 25.41B | 40.66B | 60.99B |
| `src/openalex` | `open_access_restricted` | `raw` | 1,288,422 | 6.44B | 10.31B | 15.46B |
| `src/openalex` | `open_permissive` | `raw` | 604,168 | 3.02B | 4.83B | 7.25B |

## Benchmark Coverage & Empirical Frontier (`1` Benchmarks · `31` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/chembench` (ChemBench) | `active` | 31 | 63.49 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/materials-science` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: `>=10` AI-discovered novel functional materials enter independent commercial manufacturing validation by 2030. Bear: >90% of in-silico candidates fail real-world synthesis or stability reproduction.

