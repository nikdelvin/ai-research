# 28-Field Token Budgets & Empirical Validation of the Top-5 Scientific Capability Hypothesis

> **Reproducible Engine**: `bun run analyze:fields` ([ring1b-field-analysis.ts](../../packages/cli/src/ring1b-field-analysis.ts)) · **SQL View**: `v_field_token_budgets` (`dist/views/v_field_token_budgets.json`) · **Canonical Data**: [data/corpora/field-token-stock.jsonl](../../data/corpora/field-token-stock.jsonl) (`115` rows covering `28/28` fields), `9,223` live evaluations across `114` benchmarks, `335` Scolary tools.

---

## Executive Summary & Hypothesis Refinement

Testing `SPEC.md` Section 7.5's **Top-5 Scientific Capability Hypothesis** (*Software Engineering, Mathematics, Cybersecurity, Physics, and Computational Biology lead frontier AI capability because of Token Stock × Formalization × RLVR Verifiability*) against live canonical data **partially validates the hypothesis while forcing a major empirical refinement**:

1. **Verifiability & Physical Friction Dominate Raw Wave 1 Text Volume (`R² = 0.59–0.62` vs. `0.02–0.06`)**: Across `n = 27` domain-specific fields (excluding `general-multidisciplinary`), **raw Wave 1 static token volume (`log10(wave1_tokens)`) alone explains almost zero variance** (`R² = 0.020` for eval density, `0.033` for linked benchmarks, `0.055` for saturated benchmarks; Spearman $\rho = 0.20–0.28$, all $p > 0.15$). In contrast, **Formalization + RLVR Verifiability** (`unique ΔR² = 0.189–0.237`, $p = 0.0014–0.0024$) minus **Wet-Lab / Physical Friction** (`unique ΔR² = 0.158–0.365`, $p = 0.00013–0.0068$, Spearman $\rho = -0.638$) explains **`59.0%–62.4%`** of cross-domain variance (`adj R² = 0.536–0.575`) — and holds identically across `low`, `mid`, and `high` token sensitivity sweeps.
2. **Composite Readiness (`DCRI = Formalization + RLVR - Wet-Lab`) Tracks Frontier Saturation Tightly**: `DCRI` reaches **Spearman $\rho = 0.8307$ ($p < 10^{-6}$, $R² = 0.499$)** on eval density, **$\rho = 0.7873$ ($p = 10^{-6}$, $R² = 0.573$)** on linked benchmarks, and **$\rho = 0.6363$ ($p = 0.00036$, $R² = 0.529$)** on saturated benchmarks. Adding **Wave 2 RLVR rollouts (`20T`)** to Wave 1 static tokens lifts token-stock correlation from non-significant ($\rho = 0.20–0.28$) to statistically significant ($\rho = 0.457–0.466$, $p = 0.014–0.017$).
3. **Global Envelope Convergence Within `+9.1%` of Epoch AI (`~300T`)**: Eliminating all cross-source double-counting (`SWH` vs. `GitHub`, `OpenAlex` vs. `arXiv`/`PMC`, `WorldCat` vs. `Google Books`/`IA`/`HathiTrust`) yields **`34.75T / 69.29T / 126.08T`** non-overlapping Wave 1 public/published tokens (`44.57%` open). Adding first-party platform silos (`258.0T`: Google/YouTube `200T`, Meta `50T`, X `8T`) reaches **`327.29T` mid**, converging within **`+9.1%`** of Epoch AI's independent `300T` (`100T–1,000T`) envelope (`arXiv:2211.04325`).
4. **Three Steelmanned Counter-Evidence Discoveries**:
   - **Mathematics Stock Paradox**: Mathematics ranks **19th of 26** in OpenAlex prose (`36.46B` — `7.8×` smaller than Social Sciences and `139.5×` smaller than Biochemistry) and **22nd of 28** in Wave 1 stock, yet saturates `10 / 15` benchmarks (`FrontierMath 100%`, `AIME 2025 100%`, `ProofBench 100%`) via formal RLVR self-play.
   - **Exam-vs-Reality Split**: Low-RLVR / high-wet-lab fields still ace static multiple-choice exams (`Law` `100%` HarmBench / `75.7%` LegalBench; `Medicine` `86.3%` MedQA) while failing real-world enterprise & physical execution (`WorkArena L3` `11.5%` vs. `OSWorld` `93.5%`; `Remote Labor Index` `41.3%`; `TheAgentCompany` `42.9%`; `SciCode` `7.3%`).
   - **Endogenous Benchmark Measurement Selection Bias**: **`39.11%`** of all field-eval links concentrate in the Top-5 alone and **`79.89%`** in `Top-5 + CS + General`, while **`6 / 28` (`21.4%`) scientific fields have `0` linked benchmarks** (`energy`, `pharmacology-toxicology`, `chemical-engineering`, `environmental-science`, `neuroscience`, `health-professions`) and `12 / 28` have `<= 2`. Evaluators preferentially build automated benchmarks in domains where automated verifiers already exist.

---

## 1. Global Wave 1–3 Stock Reconciliation vs. Epoch AI & `E1` Open-Corpus Proxies

`v_field_token_budgets` enforces **strict non-overlapping conservation of mass** across all 28 fields (retaining all `78` `src/openalex` raw rows untouched for `0`-diff Pass `4i` compliance):

| Stock Layer (Non-Overlapping Canonical Accounting) | Low (`T`) | Mid (`T`) | High (`T`) | Primary Anchor / Excluded Overlap |
| :--- | :---: | :---: | :---: | :--- |
| **Open Web (`Common Crawl` quality-filtered)** | `15.91` | **`37.13`** | `74.25` | `P3.05` FineWeb-calibrated (`exact_dedup` = `162.24T` excluded from mid sum) |
| **Published Books (`WorldCat` unique ceiling)** | `13.60` | **`18.70`** | `25.50` | `P3.08` `~170M` books (`Google Books`, `IA`, `HathiTrust`, `Gutenberg`, `Anna's` excluded as subsets) |
| **Experimental Bio-Sequence Banks** | `1.67` | **`5.02`** | `10.05` | `P3.03` GenBank Rel 275 + UniProtKB + PDB (excludes synthetic AlphaFold DB) |
| **Public Source Code & Q&A (`SWH` + `Stack Exchange`)** | `1.63` | **`4.86`** | `10.02` | `P3.04` Software Heritage `32.2B` blobs + SO (`GitHub 4.87T` excluded as subset) |
| **Scholarly Prose (`OpenAlex` 26 fields + unclass.)** | `1.01` | **`2.01`** | `4.03` | `P3.01` `251.64M` prose works (`arXiv`, `PMC`, `bioRxiv`, `CORE`, `Zenodo` excluded as subsets) |
| **Global Patents (`USPTO`/`EPO` across 6 IPC fields)** | `0.50` | **`1.20`** | `2.50` | Calibrated to `Common Pile v0.1` (`157.4B` EN USPTO) across 6 engineering/chem/CS IPC classes |
| **Public Legal & Financial (`CourtListener` + `SEC`)** | `0.18` | **`0.37`** | `0.72` | `120B` statutory/judicial + `250B` audited SEC filings |
| **Security Advisories & CTFs (`CVE`/`NVD`/`ATT&CK`)** | `0.002` | **`0.006`** | `0.015` | `src/cve-ctf-security` exact deduplicated |
| **Non-Overlapping Wave 1 Public/Published Total** | **`34.75`** | **`69.29`** | **`126.08`** | **Open Share: `30.88T` (`44.57%`) vs. Non-Open/Scraped/Closed: `38.41T` (`55.43%`)** |
| **+ First-Party Platform Silos (`Google`/`Meta`/`X`)** | — | `+258.00` | — | `src/google-search-youtube-books` (`200T`), `src/meta-fb-ig-public` (`50T`), `src/x-twitter-stream` (`8T`) |
| **Combined Wave 1 + Silos vs. Epoch AI (`arXiv:2211.04325`)** | — | **`327.29`** | — | **Epoch AI Envelope: `300T` (90% CI `100T–1,000T`) → `+9.1%` convergence** |
| **Orthogonal Wave 2 RLVR Rollouts (Dynamic)** | `1.00` | **`20.00`** | `200.00` | Code (`10T`), Math (`8T`), Cybersecurity (`2T`) — escapes Wave 1 ceiling |
| **Orthogonal Wave 3 Behavioral Telemetry (Dynamic)** | `0.60` | **`7.00`** | `80.00` | IDE Coding Traces (`5T`), Desktop Computer-Use (`2T`) — gated by enterprise privacy |

**Cross-Check Against `P3.07` `E1` Open-Corpus Proxies**: Our `37.13T` filtered multilingual web ceiling reconciles tightly with `FineWeb v1.0` (`15.0T` English released / `4.0T` global MinHash), `Nemotron-CC` (`6.25T` incl. `30%` synthetic), `DCLM-Baseline` (`3.80T` English), and `Dolma v1.6` (`3.06T`); our `4.83T` SWH code ceiling sits `5.3×` above `The Stack v2` (`0.913T` aggressively quality-filtered 15B mix); our `2.01T` global scholarly prose ceiling (`0.72T` OA) reconciles with `peS2o v2` (`0.042T` words / `~0.070T` tokens strictly CC-BY/OA subset); and `Common Pile v0.1` (`0.464T` strictly open-licensed filtered English) underscores how severely licensing strips `69.29T` raw/published stock down to `<1%` strictly open-licensed text.

---

## 2. Complete 28-Field Triangulated Budget & Empirical Capability Matrix

| Field (`*` = Hypothesized Top-5) | `F` | `R` | `W` | `DCRI` | Wave 1 Mid (`B`) | Open `%` | OpenAlex (`B`) | Wave 2 RLVR (`B`) | Wave 3 (`B`) | Benches (`Sat`) | Eval Rows | Max `%` | Dossier |
| :--- | :-: | :-: | :-: | :-: | --: | --: | --: | --: | --: | :-: | --: | --: | :--- |
| **`software-engineering` `*`** | 5 | 5 | 1 | **9** | `4,860.6` | `99.9%` | `5.2` | `10,000` | `5,000` | `29 (7)` | `1,719` | `98.9` | [software-engineering.md](./software-engineering.md) |
| **`mathematics` `*`** | 5 | 5 | 1 | **9** | `36.5` | `42.0%` | `36.5` | `8,000` | `0` | `15 (10)` | `2,103` | `100.0` | [mathematics.md](./mathematics.md) |
| **`cybersecurity` `*`** | 5 | 5 | 1 | **9** | `6.0` | `100.0%` | `0.0` | `2,000` | `0` | `5 (1)` | `448` | `93.0` | [cybersecurity.md](./cybersecurity.md) |
| **`physics-astronomy` `*`** | 5 | 3 | 3 | **5** | `63.3` | `38.7%` | `63.3` | `0` | `0` | `10 (6)` | `1,165` | `97.0` | [physics-astronomy.md](./physics-astronomy.md) |
| **`biochemistry-molecular-biology` `*`** | 4 | 3 | 5 | **2** | `5,086.5` | `99.2%` | `67.1` | `0` | `0` | `6 (3)` | `719` | `96.8` | [biochemistry-molecular-biology.md](./biochemistry-molecular-biology.md) |
| `computer-science` | 5 | 4 | 1 | **8** | `365.5` | `84.8%` | `89.5` | `0` | `0` | `26 (11)` | `2,039` | `100.0` | [computer-science.md](./computer-science.md) |
| `decision-sciences` | 4 | 4 | 1 | **7** | `16.4` | `40.4%` | `16.4` | `0` | `0` | `5 (3)` | `425` | `100.0` | [decision-sciences.md](./decision-sciences.md) |
| `economics-finance` | 3 | 2 | 1 | **4** | `304.8` | `89.3%` | `54.8` | `0` | `0` | `3 (0)` | `101` | `84.2` | [economics-finance.md](./economics-finance.md) |
| `computer-use-workflows` | 2 | 2 | 1 | **3** | `0.0` | — | `0.0` | `0` | `2,000` | `14 (2)` | `669` | `100.0` | [computer-use-workflows.md](./computer-use-workflows.md) |
| `general-multidisciplinary` | 2 | 2 | 2 | **2** | `55,881.1` | `33.5%` | `55.4` | `0` | `0` | `45 (29)` | `4,377` | `100.0` | [general-multidisciplinary.md](./general-multidisciplinary.md) |
| `chemistry` | 4 | 3 | 5 | **2** | `224.5` | `84.8%` | `44.5` | `0` | `0` | `4 (2)` | `699` | `96.8` | [chemistry.md](./chemistry.md) |
| `earth-planetary-sciences` | 3 | 3 | 4 | **2** | `37.7` | `35.1%` | `37.7` | `0` | `0` | `1 (0)` | `44` | `89.0` | [earth-planetary-sciences.md](./earth-planetary-sciences.md) |
| `engineering` | 3 | 3 | 5 | **1** | `618.3` | `77.3%` | `198.3` | `0` | `0` | `6 (3)` | `93` | `96.9` | [engineering.md](./engineering.md) |
| `arts-humanities` | 1 | 1 | 1 | **1** | `210.2` | `31.8%` | `210.2` | `0` | `0` | `5 (4)` | `189` | `97.2` | [arts-humanities.md](./arts-humanities.md) |
| `law-governance` | 2 | 1 | 2 | **1** | `164.4` | `83.2%` | `44.4` | `0` | `0` | `4 (2)` | `284` | `100.0` | [law-governance.md](./law-governance.md) |
| `business-management` | 2 | 1 | 2 | **1** | `79.5` | `40.5%` | `79.5` | `0` | `0` | `6 (0)` | `284` | `98.3` | [business-management.md](./business-management.md) |
| `energy` | 3 | 3 | 5 | **1** | `19.8` | `34.4%` | `19.8` | `0` | `0` | `0 (0)` | `0` | — | [energy.md](./energy.md) |
| `medicine` | 3 | 2 | 5 | **0** | `317.6` | `37.5%` | `317.6` | `0` | `0` | `3 (2)` | `83` | `86.3` | [medicine.md](./medicine.md) |
| `social-sciences` | 1 | 1 | 2 | **0** | `285.4` | `38.6%` | `285.4` | `0` | `0` | `1 (0)` | `24` | `55.3` | [social-sciences.md](./social-sciences.md) |
| `materials-science` | 3 | 2 | 5 | **0** | `175.8` | `76.9%` | `55.8` | `0` | `0` | `1 (0)` | `31` | `63.5` | [materials-science.md](./materials-science.md) |
| `pharmacology-toxicology` | 3 | 2 | 5 | **0** | `117.1` | `95.1%` | `9.1` | `0` | `0` | `0 (0)` | `0` | — | [pharmacology-toxicology.md](./pharmacology-toxicology.md) |
| `chemical-engineering` | 3 | 2 | 5 | **0** | `105.3` | `93.7%` | `9.3` | `0` | `0` | `0 (0)` | `0` | — | [chemical-engineering.md](./chemical-engineering.md) |
| `environmental-science` | 2 | 2 | 4 | **0** | `66.0` | `41.3%` | `66.0` | `0` | `0` | `0 (0)` | `0` | — | [environmental-science.md](./environmental-science.md) |
| `psychology` | 2 | 1 | 3 | **0** | `50.5` | `39.9%` | `50.5` | `0` | `0` | `2 (1)` | `237` | `93.9` | [psychology.md](./psychology.md) |
| `neuroscience` | 3 | 2 | 5 | **0** | `24.4` | `38.5%` | `24.4` | `0` | `0` | `0 (0)` | `0` | — | [neuroscience.md](./neuroscience.md) |
| `immunology-microbiology` | 3 | 2 | 5 | **0** | `22.4` | `39.4%` | `22.4` | `0` | `0` | `1 (0)` | `0` | — | [immunology-microbiology.md](./immunology-microbiology.md) |
| `agricultural-biological-sciences` | 2 | 2 | 5 | **-1** | `99.5` | `43.0%` | `99.5` | `0` | `0` | `1 (1)` | `1` | `92.4` | [agricultural-biological-sciences.md](./agricultural-biological-sciences.md) |
| `health-professions` | 2 | 1 | 5 | **-2** | `50.7` | `39.0%` | `50.7` | `0` | `0` | `0 (0)` | `0` | — | [health-professions.md](./health-professions.md) |

---

## 3. Statistical Variance Decomposition & `low`/`mid`/`high` Sensitivity Sweep

Running multiple OLS (`y ~ log10(Wave1Tokens) + (Formalization + RLVR) + WetLab`) across `n = 27` domain-specific fields proves **complete robustness across all three token estimation bounds (`low`, `mid`, `high`)**:

| Outcome (`n = 27` Domain Fields) | Token Bound | Full `R²` (`Adj R²`) | `R²` Tokens Only | `R²` Form+RLVR Only | `R²` Wet-Lab Only | Unique `ΔR²` Tokens (`p`) | Unique `ΔR²` Form+RLVR (`p`) | Unique `ΔR²` Wet-Lab (`p`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`log10(eval_rows)`** | `low` | `0.6048` (`0.5533`) | `0.0171` | `0.2269` | `0.4521` | `0.0481` (`0.108`) | **`0.0908` (`0.031`)** | **`0.3663` (`0.00012`)** |
| **`log10(eval_rows)`** | **`mid`** | **`0.6008` (`0.5487`)** | `0.0202` | `0.2269` | `0.4521` | `0.0441` (`0.125`) | **`0.0828` (`0.039`)** | **`0.3653` (`0.00013`)** |
| **`log10(eval_rows)`** | `high` | `0.5967` (`0.5441`) | `0.0208` | `0.2269` | `0.4521` | `0.0400` (`0.144`) | **`0.0788` (`0.045`)** | **`0.3636` (`0.00014`)** |
| **`linked_benchmarks`** | **`mid`** | **`0.6244` (`0.5754`)** | `0.0325` | `0.3636` | `0.3554` | `0.0454` (`0.109`) | **`0.1893` (`0.0024`)** | **`0.2470` (`0.00074`)** |
| **`saturated_benchmarks`** | **`mid`** | **`0.5897` (`0.5361`)** | `0.0553` | `0.4031` | `0.2492` | `0.0596` (`0.081`) | **`0.2369` (`0.0014`)** | **`0.1579` (`0.0068`)** |

**Top-5 vs. Remaining-22 Domain Fields (`Mann-Whitney U`)**:
- `Formalization`: `4.80` vs. `2.68` (`1.79×`, $z = +3.18$) · `RLVR Verifiability`: `4.20` vs. `2.09` (`2.01×`, $z = +2.93$) · `DCRI`: `6.80` vs. `1.27` (`5.34×`, $z = +3.00$)
- `Eval Rows`: `1,230.8` vs. `236.5` (`5.20×`, $z = +3.06$) · `Linked Benchmarks`: `13.0` vs. `3.77` (`3.45×`, $z = +2.75$) · `Saturated Benchmarks`: `5.40` vs. `1.41` (`3.83×`, $z = +2.50$)
- **Raw Wave 1 Token Stock**: `2,010.6B` mean vs. `152.5B`, **YET Mann-Whitney $z = +0.187$ (NO SIGNIFICANT RANK SEPARATION!)** because the Top-5 splits sharply into two token-rich domains (`Biochemistry 5,087B`, `Software Eng 4,861B`) and two Wave-1-scarce domains (`Mathematics 36.5B`, `Cybersecurity 6.0B`) that leapfrog via **Wave 2 RLVR (`4,000B` Top-5 mean vs. `0B`, $z = +2.06$)**.

---

## 4. Steelmanned Counter-Evidence & Revised Scientific Prior

1. **The Mathematics & Cybersecurity Stock Paradox (Refutes Pure Data-Volume Determinism)**: Mathematics (`36.46B` Wave 1, rank `22/28`) and Cybersecurity (`6.0B` Wave 1, rank `27/28`) sit near the bottom of static human text volume — smaller than `Social Sciences` (`285.4B`, `7.8×` Math) and `Arts & Humanities` (`210.2B`, `5.8×` Math) — yet occupy the `#2` and `#3` frontier slots (`10/15` saturated math benchmarks; `Cybench 93.0%`). **Conclusion**: Once a minimal seed corpus enables syntax/semantics, **automated RLVR verifiers substitute for terabytes of static human text**.
2. **The Exam-vs-Deployment Mirage (Refutes Benchmark-Score Triumphalism)**: `Clinical Medicine` (`86.3%` `MedQA`) and `Law & Governance` (`75.7%` `LegalBench`, `100%` `HarmBench`) look near-saturated on static exams, yet real-world multi-step enterprise execution collapses (`WorkArena L3` `11.5%` vs. consumer `OSWorld` `93.5%`; `Remote Labor Index` `41.3%`; `TheAgentCompany` `42.9%`; `SciCode` `7.3%`; METR OSS Dev RCT `-19%` wall-clock slowdown).
3. **Endogenous Benchmark Measurement Selection Bias (Self-Critique of Our Own Regression)**: Because **`79.89%`** of all benchmark-field evaluation links fall in `Top-5 + CS + General` while **`6` physical/medical fields have `0` linked benchmarks**, part of the strong `DCRI → eval_rows` correlation ($\rho = 0.831$) measures **where AI labs can cheaply construct automated evaluators**, not solely underlying real-world capability. Closing those `6` dark-field blind spots requires physical/clinical randomized trials (`Ring 4`), not more multiple-choice benchmarks.
