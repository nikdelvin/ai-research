# Domain Dossier: Economics, Econometrics, and Finance (`field/economics-finance`)

> **Parent Group**: `social_econ_law` · **OpenAlex Field**: `20` · **OECD FoS**: `5.2`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `1/5` · **`DCRI = 4`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`154.27B` / `304.83B` / `582.24B`** (`89.26%` open; OpenAlex prose `54.83B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `1/5` (`DCRI = 4`), and `3` linked benchmarks (`101` eval rows): Economics & Finance enjoys abundant public textual/tabular disclosures (`SEC EDGAR`, `FRED`, `SSRN`, `Pleias OpenGovernment`) yet suffers reflexive non-stationarity: once an alpha or forecast rule is widely deployed, market behavior shifts to invalidate it.

- **Canonical Registry Note**: Abundant public filings and macro data (SEC/FRED/JST), but reflexive non-stationary markets resist simple static verification.
- **Primary Bottleneck**: Static historical backtests suffer severe look-ahead/regime-shift contamination, and macroeconomic causal inference cannot run randomized national-economy RLVR rollouts.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/sec-edgar-filings` | `open_permissive` | `exact_dedup` | 25,000,000 | 120.00B | 250.00B | 500.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 4,092,789 | 20.46B | 32.74B | 49.11B |
| `src/openalex` | `open_access_restricted` | `raw` | 2,035,632 | 10.18B | 16.29B | 24.43B |
| `src/openalex` | `open_permissive` | `raw` | 724,985 | 3.62B | 5.80B | 8.70B |

## Benchmark Coverage & Empirical Frontier (`3` Benchmarks · `101` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/apex-agents` (APEX-Agents) | `active` | 69 | 84.20 | `pct` |
| `bench/remote-labor-index` (Remote Labor Index (RLI)) | `active` | 21 | 41.25 | `pct` |
| `bench/gdpval` (GDPval) | `active` | 11 | 49.70 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/economics-finance` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: live out-of-sample pre-registered forecasting & audited financial-analysis benchmarks beat expert human medians consistently across regime shifts. Bear: non-stationary drift erodes automated alpha and macro accuracy.

