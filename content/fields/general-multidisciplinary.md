# Domain Dossier: General Knowledge and Multidisciplinary Reasoning (`field/general-multidisciplinary`)

> **Parent Group**: `social_econ_law` · **OpenAlex Field**: `non-OpenAlex / synthetic` · **OECD FoS**: `n/a`  
> **Structural Scores**: Formalization `2/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `2/5` · **`DCRI = 2`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`29.55T` / `55.88T` / `99.83T`** (`33.49%` open; OpenAlex prose `55.39B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `2/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `2/5` (`DCRI = 2`), and `45` linked benchmarks (`4,377` eval rows): General & Multidisciplinary serves as the cross-domain web/encyclopedic/multi-subject aggregation bucket (`Common Crawl` `37.1T` quality-filtered mid, `WorldCat` global denominator, `Wikipedia`, `18.34M` unclassified OpenAlex works, and multi-domain suites like `MMLU`, `MMLU-Pro`, `HLE`, `ARC-AGI`).

- **Canonical Registry Note**: Cross-domain factual calibration, commonsense reasoning, and composite indices (ECI, LMArena, HLE, SimpleQA).
- **Primary Bottleneck**: Excluded from the `n=27` domain-specific OLS regressions to prevent mechanical web-volume leverage; simultaneously exposed to maximum post-2022 web enclosure (`Common Crawl` `76.4% -> 62.7%` fetch success) and `74.2%` hybrid AI web content.

## Token Stock Breakdown (`field_token_stock`: 12 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/common-crawl` | `public_web_scraped` | `exact_dedup` | 324,473,262,148 | 64.89T | 162.24T | 324.47T |
| `src/common-crawl` | `public_web_scraped` | `exact_dedup` | 223,169,646,311 | 44.63T | 111.58T | 223.17T |
| `src/common-crawl` | `public_web_scraped` | `quality_filtered` | 106,073,418,452 | 15.91T | 37.13T | 74.25T |
| `src/oclc-worldcat` | `open_access_restricted` | `exact_dedup` | 170,000,000 | 13.60T | 18.70T | 25.50T |
| `src/google-search-youtube-books` | `proprietary_first_party` | `exact_dedup` | 40,000,000 | 3.20T | 4.40T | 6.00T |
| `src/core-ac-uk` | `open_access_restricted` | `raw` | 226,000,000 | 1.13T | 1.81T | 2.71T |
| `src/internet-archive` | `open_access_restricted` | `raw` | 48,176,545 | 481.77B | 963.53B | 1.93T |
| `src/annas-archive-meta` | `shadow_gray_market` | `exact_dedup` | 95,000,000 | 475.00B | 760.00B | 1.14T |
| `src/zenodo-hal-openaire` | `open_permissive` | `raw` | 28,147,707 | 84.44B | 168.89B | 281.48B |
| `src/openalex` | `commercial_licensed` | `raw` | 5,394,895 | 26.97B | 43.16B | 64.74B |
| `src/openalex` | `open_access_restricted` | `raw` | 1,233,875 | 6.17B | 9.87B | 14.81B |
| `src/openalex` | `open_permissive` | `raw` | 295,160 | 1.48B | 2.36B | 3.54B |

## Benchmark Coverage & Empirical Frontier (`45` Benchmarks · `4,377` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/mmlu-pro` (MMLU-Pro) | `saturated` | 489 | 92.38 | `pct` |
| `bench/arc-agi-1` (ARC-AGI-1 (Public & Semi-Private)) | `saturated` | 433 | 100.00 | `pct` |
| `bench/arc-agi-2` (ARC-AGI-2) | `saturated` | 431 | 97.29 | `pct` |
| `bench/livebench` (LiveBench (1.0 / 2.0)) | `active` | 372 | 87.00 | `score_0_100` |
| `bench/mmlu` (MMLU (Massive Multitask Language Understanding)) | `saturated` | 322 | 89.08 | `pct` |
| `bench/ifeval` (IFEval (Instruction-Following Eval)) | `saturated` | 250 | 97.81 | `pct` |
| `bench/arc-agi-3` (ARC-AGI-3) | `saturated` | 187 | 100.00 | `pct` |
| `bench/openbookqa` (OpenBookQA) | `saturated` | 150 | 97.00 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`dclm-baseline`**: `3` mapped slice row(s), cumulative `244800B` tokens across tracked versions.
- **`redpajama-v2`**: `15` mapped slice row(s), cumulative `204600B` tokens across tracked versions.
- **`fineweb`**: `4` mapped slice row(s), cumulative `75000B` tokens across tracked versions.
- **`fineweb-edu`**: `4` mapped slice row(s), cumulative `8000B` tokens across tracked versions.
- **`nemotron-cc`**: `13` mapped slice row(s), cumulative `7349.1B` tokens across tracked versions.
- **`dolma`**: `19` mapped slice row(s), cumulative `5663.25B` tokens across tracked versions.
- **`txt360`**: `3` mapped slice row(s), cumulative `5020.94B` tokens across tracked versions.
- **`olmo2-dolmino`**: `11` mapped slice row(s), cumulative `4865.98B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: contamination-resistant fluid reasoning suites (`ARC-AGI-2/3`, `HLE`, `LiveBench`) saturate above `85%` at low inference cost (`<$1/task`). Bear: fluid generalization continues lagging memorized multi-domain trivia.

