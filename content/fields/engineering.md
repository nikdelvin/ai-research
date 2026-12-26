# Domain Dossier: Mechanical, Electrical, and Civil Engineering (`field/engineering`)

> **Parent Group**: `engineering_applied` · **OpenAlex Field**: `22` · **OECD FoS**: `2.1`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `3/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 1`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`298.93B` / `618.29B` / `1.17T`** (`77.32%` open; OpenAlex prose `198.29B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `3/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 1`), and `6` linked benchmarks (`93` eval rows): Core Engineering (`Mechanical`, `Electrical`, `Civil`, `Aerospace`) benefits from USPTO/EPO patent full-text archives (`150M+` docs) and CAD/FEA/SPICE simulation engines, yet remains constrained by paywalled industrial standards (`ISO`, `IEEE`, `ASME`) and physical prototyping liability.

- **Canonical Registry Note**: Proprietary enterprise CAD/BIM files and paywalled standards limit open training stock; physical prototyping and certification add long latency.
- **Primary Bottleneck**: Multi-physics CAD/EDA verification loops are far slower and more tool-fragmented than software unit tests, while physical safety certifications require hardware-in-the-loop stress testing.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/uspto-epo-patents` | `open_permissive` | `fuzzy_dedup` | 52,500,000 | 175.00B | 420.00B | 875.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 17,527,598 | 87.64B | 140.22B | 210.33B |
| `src/openalex` | `open_access_restricted` | `raw` | 4,975,349 | 24.88B | 39.80B | 59.70B |
| `src/openalex` | `open_permissive` | `raw` | 2,283,079 | 11.42B | 18.26B | 27.40B |

## Benchmark Coverage & Empirical Frontier (`6` Benchmarks · `93` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/furniture-assembly` (Furniture Assembly (Spatial Reasoning)) | `saturated` | 58 | 91.67 | `pct` |
| `bench/cadeval` (CadEval) | `active` | 14 | 74.00 | `pct` |
| `bench/mmmu` (MMMU (Massive Multi-discipline Multimodal Understanding)) | `approaching_ceiling` | 10 | 70.20 | `pct` |
| `bench/screenspot-pro` (ScreenSpot-Pro) | `active` | 8 | 60.91 | `pct` |
| `bench/libero` (LIBERO (Lifelong Robot Manipulation Avg Success)) | `saturated` | 3 | 96.85 | `pct` |
| `bench/mmmu-pro` (MMMU / MMMU-Pro) | `active` | 0 | n/a | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`common-pile-v01`**: `3` mapped slice row(s), cumulative `435.7B` tokens across tracked versions.
- **`the-pile`**: `2` mapped slice row(s), cumulative `15.61B` tokens across tracked versions.
- **`txt360`**: `1` mapped slice row(s), cumulative `4.95B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: closed-loop CAD/FEA/SPICE agent suites pass independent industrial design verification benchmarks at `>=75%`. Bear: agents remain limited to script generation and boilerplate documentation.

