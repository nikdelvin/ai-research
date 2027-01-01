# Domain Dossier: Earth and Planetary Sciences (`field/earth-planetary-sciences`)

> **Parent Group**: `stem_physical_bio` · **OpenAlex Field**: `19` · **OECD FoS**: `1.5`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `3/5` · Wet-Lab / Physical Friction `4/5` · **`DCRI = 2`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`23.57B` / `37.72B` / `56.58B`** (`35.11%` open; OpenAlex prose `37.72B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `3/5`, Wet-Lab/Physical Friction `4/5` (`DCRI = 2`), and `1` linked benchmarks (`44` eval rows): Earth & Planetary Sciences combines strong physical-simulation breakthroughs (AI weather forecasting like GraphCast/GenCast/Pangu-Weather) with sparse subsurface/geological ground truth.

- **Canonical Registry Note**: Rich open satellite/weather telemetry (ERA5/NOAA) fuels strong forecasting models; field geology remains physical.
- **Primary Bottleneck**: Global satellite & reanalysis archives (`ERA5`) enable fast atmospheric forecasting, whereas seismology, subsurface geology, and long-horizon climate tipping points remain observation-limited.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 3,059,536 | 15.30B | 24.48B | 36.71B |
| `src/openalex` | `open_access_restricted` | `raw` | 1,140,551 | 5.70B | 9.12B | 13.69B |
| `src/openalex` | `open_permissive` | `raw` | 514,771 | 2.57B | 4.12B | 6.18B |

## Benchmark Coverage & Empirical Frontier (`1` Benchmarks · `44` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/geobench` (GeoBench) | `active` | 44 | 89.00 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/earth-planetary-sciences` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: AI coupled atmosphere-ocean-land models outperform classical numerical GCMs on multi-decade out-of-sample climate metrics. Bear: breakthroughs stay concentrated in 1-15 day weather nowcasting.

