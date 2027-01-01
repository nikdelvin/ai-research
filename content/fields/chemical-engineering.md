# Domain Dossier: Chemical Engineering (`field/chemical-engineering`)

> **Parent Group**: `engineering_applied` · **OpenAlex Field**: `15` · **OECD FoS**: `2.4`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`45.84B` / `105.34B` / `214.02B`** (`93.69%` open; OpenAlex prose `9.34B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 0`), and `0` linked benchmarks (`0` eval rows): Chemical Engineering sits at the intersection of process thermodynamics, reactor kinetics, and industrial plant safety — completely unmeasured by mainstream LLM leaderboards despite high patent volume.

- **Canonical Registry Note**: Industrial process control data is predominantly proprietary with high safety and physical plant constraints.
- **Primary Bottleneck**: Proprietary process-simulation logs (`Aspen Plus`, DCS telemetry), strict HAZOP safety liability, and zero standardized public RLVR suites block autonomous process design.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/uspto-epo-patents` | `open_permissive` | `fuzzy_dedup` | 12,000,000 | 40.00B | 96.00B | 200.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 831,482 | 4.16B | 6.65B | 9.98B |
| `src/openalex` | `open_access_restricted` | `raw` | 238,918 | 1.19B | 1.91B | 2.87B |
| `src/openalex` | `open_permissive` | `raw` | 97,604 | 488.0M | 780.8M | 1.17B |

## Benchmark Coverage & Empirical Frontier (`0` Benchmarks · `0` Eval Rows)

- **Zero-Benchmark Selection Bias Diagnostic**: `field/chemical-engineering` currently has **`0` linked public frontier benchmarks** in `benchmarks.yaml` — illustrating endogenous Ring 1A evaluation concentration (`79.89%` of all eval links sit in Top-5 + CS + General Multidisciplinary).

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/chemical-engineering` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: public process-engineering simulator benchmarks (`Aspen`/`DWSIM`) show autonomous flowsheet synthesis matching senior PEs. Bear: domain remains at `0` independent agentic benchmarks through 2028.

