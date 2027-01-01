# Domain Dossier: Law, Regulation, and Governance (`field/law-governance`)

> **Parent Group**: `social_econ_law` · **OpenAlex Field**: `33` · **OECD FoS**: `5.5`  
> **Structural Scores**: Formalization `2/5` · RLVR Verifiability `1/5` · Wet-Lab / Physical Friction `2/5` · **`DCRI = 1`**  
> **Non-Overlapping Token Budget (`v_field_token_budgets`)**: Wave 1 **`87.76B` / `164.42B` / `286.63B`** (`83.16%` open; OpenAlex prose `44.42B`) · Wave 2 RLVR `0` · Wave 3 Telemetry `0`

## Structural Diagnosis
With Formalization `2/5`, RLVR Verifiability `1/5`, Wet-Lab/Physical Friction `2/5` (`DCRI = 1`), and `4` linked benchmarks (`284` eval rows): Law & Governance showcases the sharpest exam-vs-practice divide (`LegalBench` / bar exams saturated vs. hallucination liability and adversarial statutory interpretation) while driving the copyright litigation (`P3.10`) shaping AI training-data supply.

- **Canonical Registry Note**: Large statutory/case-law corpora (CourtListener/EUR-Lex), but adversarial interpretation, private negotiations, and legal liability constrain autonomy.
- **Primary Bottleneck**: High-value commercial legal databases (`Westlaw`, `LexisNexis`) won federal appellate copyright protection in *Thomson Reuters v. ROSS* (3rd Cir. Sep 2026), and adversarial courtroom judgment lacks objective RLVR verifiers.

## Token Stock Breakdown (`field_token_stock`: 4 rows)

| Source | Access Bucket | Dedup State | Docs | Low | Mid | High |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `src/courtlistener-eurlex` | `open_permissive` | `exact_dedup` | 15,000,000 | 60.00B | 120.00B | 220.00B |
| `src/openalex` | `commercial_licensed` | `raw` | 3,460,332 | 17.30B | 27.68B | 41.52B |
| `src/openalex` | `open_access_restricted` | `raw` | 1,514,541 | 7.57B | 12.12B | 18.17B |
| `src/openalex` | `open_permissive` | `raw` | 577,492 | 2.89B | 4.62B | 6.93B |

## Benchmark Coverage & Empirical Frontier (`4` Benchmarks · `284` Eval Rows)

| Benchmark | Status | Eval Rows | Frontier Max | Unit |
| :--- | :--- | ---: | ---: | :--- |
| `bench/harmbench-strongreject` (HarmBench / StrongREJECT) | `saturated` | 131 | 100.00 | `pct` |
| `bench/legalbench` (LegalBench) | `approaching_ceiling` | 73 | 75.72 | `pct` |
| `bench/apex-agents` (APEX-Agents) | `active` | 69 | 84.20 | `pct` |
| `bench/gdpval` (GDPval) | `active` | 11 | 49.70 | `pct` |

## Open Reference Corpus Presence (`open_corpus_mixes`)

- **`pleias-common-corpus`**: `1` mapped slice row(s), cumulative `579.15B` tokens across tracked versions.
- **`common-pile-v01`**: `12` mapped slice row(s), cumulative `118.49B` tokens across tracked versions.
- **`the-pile`**: `4` mapped slice row(s), cumulative `41.73B` tokens across tracked versions.
- **`txt360`**: `2` mapped slice row(s), cumulative `18.66B` tokens across tracked versions.

## Bidirectional Falsification Thresholds
- Bull: blinded judicial/partner audits verify autonomous multi-document brief drafting with `<0.5%` citation/authority error rates. Bear: legal AI remains human-supervised retrieval and contract review.

