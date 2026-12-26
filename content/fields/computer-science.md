# Domain Dossier: Computer Science and AI Research (`field/computer-science`)

> **Parent Group**: `stem_formal` · **OpenAlex Field**: `17` · **OECD FoS**: `1.2`  
> **Structural Scores**: Formalization `5/5` · RLVR Verifiability `4/5` · Wet-Lab / Physical Friction `1/5` · **`DCRI = 8`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`170.91B` / `365.45B` / `709.17B`** (`84.83%` open; OpenAlex prose `89.45B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `5/5`, RLVR Verifiability `4/5`, Wet-Lab/Physical Friction `1/5` (`DCRI = 8`), and `26` linked benchmarks (`2,039` eval rows): Academic computer science sits immediately adjacent to Software Engineering on formalizability and benchmark density, yet diverges sharply on open-ended theoretical algorithms, distributed-systems design, and research-frontier AI R&D (`FrontierRSI`, `PaperBench`, `MLE-bench`).

- **Canonical Registry Note**: High open preprint saturation (arXiv cs.*) and executable ML experiments; core substrate for RSI proxy benchmarks.
- **Primary Bottleneck**: Automated theorem/code execution handles benchmarked subproblems cleanly, whereas novel algorithmic discovery and multi-month systems engineering remain bottlenecked by problem formulation, long-horizon experimental credit assignment, and non-stationary evaluation suites.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/uspto-epo-patents` | `open_permissive` | `fuzzy_dedup` | 34,500,000 | 115.00B | 276.00B | 575.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 6,931,527 | 34.66B | 55.45B | 83.18B |
| `src/openalex` | `open_access_restricted` | `raw` | 2,843,754 | 14.22B | 22.75B | 34.13B |
| `src/openalex` | `open_permissive` | `raw` | 1,405,959 | 7.03B | 11.25B | 16.87B |

## Benchmark Coverage & Empirical Frontier (`26` Benchmarks · `2,039` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/arc-agi-1` (ARC-AGI-1 (Public & Semi-Private)) | `saturated` | 433 | 100.00 | `pct` |
| `bench/arc-agi-2` (ARC-AGI-2) | `saturated` | 431 | 97.29 | `pct` |
| `bench/arc-agi-3` (ARC-AGI-3) | `saturated` | 187 | 100.00 | `pct` |
| `bench/weirdml` (WeirdML (v1 / v3)) | `saturated` | 144 | 93.57 | `pct` |
| `bench/chess-puzzles` (Epoch Chess Puzzles) | `saturated` | 114 | 91.58 | `pct` |
| `bench/mle-bench` (MLE-bench) | `active` | 96 | 80.30 | `pct` |
| `bench/rsi-bench` (RSI-Bench / RSI-Exam) | `active` | 90 | 53.99 | `pct` |
| `bench/wmt14-5pair-en` (WMT 2014 (5-Pair X->EN BLEU-4, HELM Lite)) | `approaching_ceiling` | 73 | 26.19 | `score_0_100` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`the-stack-v2`**: `1` mapped slice row(s), cumulative `30.26B` tokens across tracked versions.
- **`starcoderdata`**: `1` mapped slice row(s), cumulative `4.02B` tokens across tracked versions.
- **`the-pile`**: `2` mapped slice row(s), cumulative `3.3B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: sustained `>=60%` independent pass rates on `PaperBench` and `FrontierRSI` post-training research tasks. Bear: frontier models remain `<25%` on novel ML/systems R&D replication despite saturating Olympiad-style coding.

