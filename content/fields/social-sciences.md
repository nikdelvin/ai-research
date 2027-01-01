# Domain Dossier: Social Sciences and Education (`field/social-sciences`)

> **Parent Group**: `social_econ_law` · **OpenAlex Field**: `33` · **OECD FoS**: `5.4`  
> **Structural Scores**: Formalization `1/5` · RLVR Verifiability `1/5` · Wet-Lab / Physical Friction `2/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`178.36B` / `285.37B` / `428.06B`** (`38.64%` open; OpenAlex prose `285.37B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `1/5`, RLVR Verifiability `1/5`, Wet-Lab/Physical Friction `2/5` (`DCRI = 0`), and `1` linked benchmarks (`24` eval rows): Social Sciences holds one of the largest OpenAlex scholarly prose stocks (`285.4B` mid tokens — **`7.8x` larger than Mathematics!**) yet exhibits minimal benchmark saturation, directly falsifying naive Wave 1 text-volume determinism.

- **Canonical Registry Note**: Low formalization and no automated ground-truth verifier; highly vulnerable to post-2022 synthetic web slop.
- **Primary Bottleneck**: Historical contingency, reflexive human institutions, normative value pluralism, and non-reproducible natural experiments prevent high-throughput RLVR verification.

## Token Stock Breakdown (`field_token_stock`: 3 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 21,888,387 | 109.44B | 175.11B | 262.66B |
| `src/openalex` | `open_access_restricted` | `raw` | 9,790,043 | 48.95B | 78.32B | 117.48B |
| `src/openalex` | `open_permissive` | `raw` | 3,993,077 | 19.97B | 31.94B | 47.92B |

## Benchmark Coverage & Empirical Frontier (`1` Benchmarks · `24` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/deepresearch-bench` (DeepResearch Bench) | `active` | 24 | 55.30 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`dolma`**: `3` mapped slice row(s), cumulative `248.8B` tokens across tracked versions.
- **`common-pile-v01`**: `16` mapped slice row(s), cumulative `3.41B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: verified social-forecasting & causal-policy benchmarks demonstrate reliable out-of-sample generalization across countries/decades. Bear: abundant prose translates into fluent synthesis without causal mastery.

