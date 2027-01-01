# Domain Dossier: Decision Sciences and Operations Research (`field/decision-sciences`)

> **Parent Group**: `stem_formal` · **OpenAlex Field**: `18` · **OECD FoS**: `1.1`  
> **Structural Scores**: Formalization `4/5` · RLVR Verifiability `4/5` · Wet-Lab / Physical Friction `1/5` · **`DCRI = 7`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`10.26B` / `16.42B` / `24.64B`** (`40.37%` open; OpenAlex prose `16.42B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `4/5`, RLVR Verifiability `4/5`, Wet-Lab/Physical Friction `1/5` (`DCRI = 7`), and `5` linked benchmarks (`425` eval rows): Decision Sciences unites operations research, mathematical optimization, and game theory — structurally amenable to solver-verified RLVR (MILP, LP, stochastic control) yet lightly represented in mainstream LLM benchmark suites.

- **Canonical Registry Note**: Strong mathematical optimization formalization paired with verifiable simulation solvers.
- **Primary Bottleneck**: Relatively small standalone OpenAlex prose supply and sparse public enterprise optimization benchmarks hide real solver-coupled capability gains behind proprietary supply-chain deployments.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 1,224,124 | 6.12B | 9.79B | 14.69B |
| `src/openalex` | `open_access_restricted` | `raw` | 570,162 | 2.85B | 4.56B | 6.84B |
| `src/openalex` | `open_permissive` | `raw` | 258,686 | 1.29B | 2.07B | 3.10B |

## Benchmark Coverage & Empirical Frontier (`5` Benchmarks · `425` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/dtbench` (DTBench (Decision Theory Benchmark)) | `saturated` | 161 | 98.67 | `pct` |
| `bench/chess-puzzles` (Epoch Chess Puzzles) | `saturated` | 114 | 91.58 | `pct` |
| `bench/mystery-game-puzzles` (Mystery Game Puzzles) | `saturated` | 105 | 100.00 | `pct` |
| `bench/mazebench` (MazeBench) | `active` | 25 | 22.00 | `pct` |
| `bench/spireclimb` (SpireClimb) | `active` | 20 | 77.00 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- No standalone sub-component in the `23` catalogued open pretraining corpora isolates `field/decision-sciences` explicitly; domain texts are embedded inside broader scholarly (`peS2o`/`OpenScience`) and web (`Common Crawl`/`FinePDFs`) aggregates.

## Bidirectional Falsification Thresholds
- Bull: independent operations-research & stochastic-planning benchmarks exceed `85%` solver-verified optimality on real industrial instances. Bear: LLMs remain syntax front-ends to classical Gurobi/OR-Tools solvers without end-to-end modeling reliability.

