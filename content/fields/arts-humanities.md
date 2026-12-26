# Domain Dossier: Arts and Humanities (`field/arts-humanities`)

> **Parent Group**: `humanities` · **OpenAlex Field**: `12` · **OECD FoS**: `6.1`  
> **Structural Scores**: Formalization `1/5` · RLVR Verifiability `1/5` · Wet-Lab / Physical Friction `1/5` · **`DCRI = 1`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`131.36B` / `210.18B` / `315.26B`** (`31.84%` open; OpenAlex prose `210.18B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `1/5`, RLVR Verifiability `1/5`, Wet-Lab/Physical Friction `1/5` (`DCRI = 1`), and `5` linked benchmarks (`189` eval rows): Arts & Humanities sits atop the global long-form textual reserve (`18.7T` WorldCat unique books mid ceiling, plus `1.60T` Internet Archive and `0.93T` HathiTrust) — yet `98%` of global digitized books remain in-copyright, fueling the `$1.5B` *Bartz v. Anthropic* settlement and *Kadrey v. Meta* litigation.

- **Canonical Registry Note**: Aesthetic, historical, and cultural value lacks formal verifiers; acute exposure to Wave 2 synthetic homogenization.
- **Primary Bottleneck**: Aesthetic judgment, cultural originality, and historiographical interpretation lack objective RLVR verifiers, while AI-generated media floods (`>50%` daily Deezer music uploads, Amazon KDP spam) trigger Wave 1 commons slopification.

## Token Stock Breakdown (`field_token_stock`: 10 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/oclc-worldcat` | `open_access_restricted` | `exact_dedup` | 66,300,000 | 5.30T | 7.29T | 9.95T |
| `src/annas-archive-meta` | `shadow_gray_market` | `exact_dedup` | 30,000,000 | 2.40T | 3.30T | 4.50T |
| `src/internet-archive` | `open_access_restricted` | `raw` | 5,763,759 | 461.10B | 634.01B | 864.56B |
| `src/hathitrust` | `commercial_licensed` | `exact_dedup` | 5,088,000 | 407.04B | 559.68B | 763.20B |
| `src/hathitrust` | `open_permissive` | `exact_dedup` | 3,392,000 | 271.36B | 373.12B | 508.80B |
| `src/openalex` | `commercial_licensed` | `raw` | 17,907,056 | 89.54B | 143.26B | 214.88B |
| `src/openalex` | `open_access_restricted` | `raw` | 6,071,397 | 30.36B | 48.57B | 72.86B |
| `src/books3-historical` | `shadow_gray_market` | `exact_dedup` | 196,640 | 21.60B | 26.85B | 28.00B |
| `src/openalex` | `open_permissive` | `raw` | 2,293,494 | 11.47B | 18.35B | 27.52B |
| `src/project-gutenberg` | `open_permissive` | `exact_dedup` | 78,572 | 6.29B | 8.25B | 11.00B |

## Benchmark Coverage & Empirical Frontier (`5` Benchmarks · `189` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/wmt14-5pair-en` (WMT 2014 (5-Pair X->EN BLEU-4, HELM Lite)) | `approaching_ceiling` | 73 | 26.19 | `score_0_100` |
| `bench/musr` (MuSR (Multistep Soft Reasoning)) | `active` | 61 | 53.66 | `pct` |
| `bench/fiction-livebench` (Fiction.LiveBench) | `saturated` | 50 | 97.20 | `pct` |
| `bench/geneval` (GenEval (Text-to-Image Compositional Alignment)) | `approaching_ceiling` | 4 | 74.00 | `pct` |
| `bench/wmt14-en-de` (WMT 2014 English-German (BLEU)) | `saturated` | 1 | 28.40 | `score_0_100` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`pleias-common-corpus`**: `1` mapped slice row(s), cumulative `967.02B` tokens across tracked versions.
- **`common-pile-v01`**: `17` mapped slice row(s), cumulative `118.49B` tokens across tracked versions.
- **`the-pile`**: `10` mapped slice row(s), cumulative `93.88B` tokens across tracked versions.
- **`slimpajama-627b`**: `1` mapped slice row(s), cumulative `26.33B` tokens across tracked versions.
- **`redpajama-v1`**: `1` mapped slice row(s), cumulative `26B` tokens across tracked versions.
- **`dolma`**: `3` mapped slice row(s), cumulative `16.6B` tokens across tracked versions.
- **`txt360`**: `1` mapped slice row(s), cumulative `2.63B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: independent blind cultural/scholarly panels rate autonomous AI humanities monographs and creative works indistinguishable from top human scholarship. Bear: AI remains a style/drafting/translation instrument.

