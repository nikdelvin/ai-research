# Domain Dossier: Clinical Medicine (`field/medicine`)

> **Parent Group**: `medicine_health` · **OpenAlex Field**: `27` · **OECD FoS**: `3.2`  
> **Structural Scores**: Formalization `3/5` · RLVR Verifiability `2/5` · Wet-Lab / Physical Friction `5/5` · **`DCRI = 0`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`198.52B` / `317.63B` / `476.45B`** (`37.54%` open; OpenAlex prose `317.63B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `3/5`, RLVR Verifiability `2/5`, Wet-Lab/Physical Friction `5/5` (`DCRI = 0`), and `3` linked benchmarks (`83` eval rows): Clinical Medicine exemplifies the Exam-vs-Reality Split: frontier models hit `86.28%` on static USMLE-style exams (`MedQA` / `HealthBench`) while real-world clinical deployment faces HIPAA privacy walls, multi-year FDA RCT validation cycles, and irreducible diagnostic liability.

- **Canonical Registry Note**: Strong PubMed literature base, but real EHR data is HIPAA-locked and autonomous care faces strict FDA/malpractice liability ceilings.
- **Primary Bottleneck**: Static PubMed/PMC prose (`12.93M` PMC / `8.51M` OA) captures retrospective case literature rather than longitudinal EHR trajectories, physical exam findings, or causal interventional outcomes.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/openalex` | `commercial_licensed` | `raw` | 24,800,963 | 124.00B | 198.41B | 297.61B |
| `src/openalex` | `open_access_restricted` | `raw` | 10,193,499 | 50.97B | 81.55B | 122.32B |
| `src/pubmed-pmc` | `open_permissive` | `raw` | 8,514,506 | 42.57B | 68.12B | 102.17B |
| `src/openalex` | `open_permissive` | `raw` | 4,709,497 | 23.55B | 37.68B | 56.51B |

## Benchmark Coverage & Empirical Frontier (`3` Benchmarks · `83` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/medqa` (MedQA (USMLE)) | `saturated` | 73 | 86.28 | `pct` |
| `bench/mmmu` (MMMU (Massive Multi-discipline Multimodal Understanding)) | `approaching_ceiling` | 10 | 70.20 | `pct` |
| `bench/mmmu-pro` (MMMU / MMMU-Pro) | `active` | 0 | n/a | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`common-pile-v01`**: `3` mapped slice row(s), cumulative `112.74B` tokens across tracked versions.
- **`the-pile`**: `6` mapped slice row(s), cumulative `104.99B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: multi-center prospective blinded clinical RCTs confirm net mortality/morbidity improvement with autonomous AI triage/diagnosis. Bear: clinical AI stays bounded to ambient scribing and decision-support copilots.

