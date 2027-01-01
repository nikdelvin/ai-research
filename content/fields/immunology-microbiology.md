# Domain Dossier: Immunology and Microbiology (`field/immunology-microbiology`)

> **Parent Group**: `medicine_health` · **OpenAlex Field**: `24` · **OECD FoS**: `3.1`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`13.98B` / `22.37B` / `33.55B`** (`39.36%` open; OpenAlex prose `22.37B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 0`), and `1` linked benchmarks (`0` eval rows): Immunology & Microbiology benefits from massive open genomic/sequence databases (`GenBank`, `UniProt`, `PDB`) yet requires physical BSL wet-lab assay validation and intersects Ring 4 defensive biosecurity guardrails.

- **Canonical Registry Note**: High PubMed/sequence availability; major focus of frontier biosecurity/CBRN safety evaluations alongside wet-lab bottlenecks.
- **Primary Bottleneck**: Immune-repertoire dynamics, host-pathogen co-evolution, and wet-lab culture replication impose irreducible physical time constants despite abundant sequence data.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 1,695,642 | 8.48B | 13.57B | 20.35B |
| `src/openalex` | `open_access_restricted` | `raw` | 738,242 | 3.69B | 5.91B | 8.86B |
| `src/openalex` | `open_permissive` | `raw` | 362,308 | 1.81B | 2.90B | 4.35B |

## Benchmark Coverage & Empirical Frontier (`1` Benchmarks · `0` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/lab-bench` (LAB-Bench) | `active` | 0 | n/a | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/immunology-microbiology` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: independent wet-lab benchmarks validate de novo antibody/antigen binding design at `>50%` first-pass hit rates. Bear: sequence models stay auxiliary screens requiring heavy wet-lab iteration.

