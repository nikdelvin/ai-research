# Implementation Plan — `P3.11` (Triangulate Per-Field Token Budgets & Validate Top-5 Scientific Capability Hypothesis)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_step_11`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_11.md`

## Goal Description
Compute deduplicated `low`/`mid`/`high` token budgets (open vs. paywalled/shadow) across all 28 scientific fields, cross-check against `Epoch AI` ~300T envelope and `Dolma`/`FineWeb` proxies, and test whether **Token Stock × Formalization × RLVR Verifiability** quantitatively explains why **Code, Math, Cybersecurity, Physics, and Biology** lead while Chemistry, Clinical Medicine, Engineering, Law, and Humanities lag.

## Locked Decisions From `grill.md`
- **Q1 (Our live SQL audit found 26/28 fields populated in)**: (Recommended) Add missing domain-specific Wave 1-3 source rows to field-token-stock.jsonl (Cybersecurity CVE/CTF, USPTO/EPO patents, CourtListener/EUR-Lex, SEC/FRED, Wave 3 GUI/IDE traces, RLVR rollouts) so 28/28 fields have explicit stock coverage, AND build a deterministic non-overlapping 28-field budget reconciler (SQL view #21 v_field_token_budgets + ring1b-field-analysis.ts) that deduplicates overlapping sources (e.g. SWH vs GitHub, WorldCat vs Google Books/IA, OpenAlex vs arXiv/PMC) and...
- **Q2 (How rigorously should P3.11 statistically test whether Token Stock)**: (Recommended) Build deterministic TS engine packages/cli/src/ring1b-field-analysis.ts (CLI bun run analyze:fields + unit tests) running: (1) Spearman rho & OLS partial variance decomposition (R^2) over log10(tokens_low/mid/high), formalization, rlvr_verifiability, wet_lab_dependency, and open_access_share predicting empirical frontier outcomes (eval density, benchmark saturation share, active-benchmark frontier score, and post-2024 RLVR jump); (2) full low/mid/high token sensitivity sweep; an...
- **Q3 (dossier granularity should we author under content/fields/ for P3.11)**: (Recommended) Author 1 master synthesis dossier (content/fields/top-5-scientific-domains-analysis.md covering all 28 fields, regression/sensitivity tables, Epoch ~300T reconciliation, and counter-evidence) PLUS 10 substantive domain dossiers: 5 dedicated Top-5 dossiers (software-engineering, mathematics, cybersecurity, physics-astronomy, biochemistry-molecular-biology) + 5 cohesive cluster dossiers covering all remaining 23 fields (chemistry-materials, clinical-medicine, engineering-hardware,...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.11`: Triangulate Per-Field Token Budgets & Validate Top-5 Scientific Capability Hypothesis

> **Atomic Step**: `P3.11` (`[THEORY]`) in [ROADMAP.md](ROADMAP.md)  
> **Dependencies Verified `[x]`**: `P2.15`, `P3.01`, `P3.02`, `P3.03`, `P3.04`, `P3.07`, `P3.08`, `P3.09`  
> **Resolved `/grill-me` Decisions**:
> 1. **28/28 Field Coverage & Non-Overlapping Budget Reconciler**: Add the missing domain-specific Wave 1–3 observations (`src/cve-ctf-security`, `src/uspto-epo-patents`, `src/courtlistener-eurlex`, `src/sec-edgar-filings`, `src/wikipedia-wikidata`, `src/reddit-forums`, `src/wave3-desktop-computer-use`, `src/wave3-ide-coding-traces`, `src/rlvr-formal-rollouts`) to `data/corpora/field-token-stock.jsonl` so **28 / 28 fields** have explicit stock rows (closing the `0`-row gaps on `field/cybersecurity` and `field/computer-use-workflows` while leaving all `78` `src/openalex` `dedup_state: 'raw'` rows completely untouched for `0`-diff Pass `4i` conservation of mass). Build SQL view #21 **`v_field_token_budgets`** + the reconciler in `ring1b-field-analysis.ts` to cleanly deduplicate overlapping multi-source observations (e.g., `SWH` vs. `GitHub`, `OpenAlex` vs. `arXiv`/`PMC`, `WorldCat` vs. `Google Books`/`IA`/`HathiTrust`, `Common Crawl` 3 slices) and cross-check global deduplicated stock against Epoch AI's `~300T` envelope and `Dolma`/`FineWeb`/`Common Pile` `E1` proxies.
> 2. **Deterministic Statistical Validation Engine (`packages/cli/src/ring1b-field-analysis.ts`)**: Mirror `P2.15`'s `ring1a-analysis.ts` pattern with a zero-dep TypeScript statistical engine wired to `bun run analyze:fields` + unit tests (`packages/cli/test/ring1b-field-analysis.test.ts`), executing Spearman rank correlations, OLS partial variance decomposition ($R^2$), `low`/`mid`/`high` token sensitivity sweeps, Top-5 vs. Non-Top-5 group contrasts, and explicit steelmanned counter-evidence audits (**Mathematics Stock Paradox**, **Exam-vs-Deployment Split**, and **Benchmark Measurement Selection Bias**).
> 3. **Dossier Suite (`11` Files in `content/fields/`)**: Author **`1` master synthesis dossier** ([content/fields/top-5-scientific-domains-analysis.md](content/fields/top-5-scientific-domains-analysis.md)) plus **`10` substantive domain dossiers** (`5` dedicated Top-5 files + `5` cohesive lagging-cluster dossiers covering all remaining `23` fields).

---

## 1. Proposed Changes

### 1.1 Domain-Specific `field-token-stock.jsonl` Completion (`data/corpora/`)
#### [MODIFY] [field-token-stock.jsonl](data/corpora/field-token-stock.jsonl)
Append **`14` carefully calibrated, non-OpenAlex Wave 1–3 domain observations** (`101 → 115` rows; **zero** edits to existing `78` `src/openalex` raw rows so Pass `4i` conservation of mass stays exact `0`-diff):
- **Cybersecurity (`field/cybersecurity`)**:
  - `src/cve-ctf-security` (`open_permissive`, `exact_dedup`: `2B / 6B / 15B` — NVD/CVE advisories, Exploit-DB, MITRE ATT&CK, public CTF writeups)
  - `src/rlvr-formal-rollouts` (`proprietary_first_party`, `quality_filtered`: `200B / 2.0T / 20T` — Wave 2 sandboxed exploit/patch CTF RLVR trajectories)
- **Computer-Use Workflows (`field/computer-use-workflows`)**:
  - `src/wave3-desktop-computer-use` (`proprietary_first_party`, `quality_filtered`: `100B / 2.0T / 50T` — Wave 3 OS screen/DOM/cursor trajectories from Operator/Skydive/Claude Computer Use)
- **Software Engineering (`field/software-engineering`)**:
  - `src/wave3-ide-coding-traces` (`proprietary_first_party`, `quality_filtered`: `500B / 5.0T / 30T` — Wave 3 IDE diff/accept/reject & agentic trajectories)
  - `src/rlvr-formal-rollouts` (`proprietary_first_party`, `quality_filtered`: `500B / 10.0T / 100T` — Wave 2 compiler/unit-test/SWE container RLVR rollouts)
- **Mathematics (`field/mathematics`)**:
  - `src/rlvr-formal-rollouts` (`proprietary_first_party`, `quality_filtered`: `300B / 8.0T / 80T` — Wave 2 Lean 4 proof trees & symbolic verifier RLVR rollouts, explaining how Math escapes its `36.5B` Wave 1 OpenAlex prose ceiling!)
- **Patents (`src/uspto-epo-patents` — `open_permissive`, `fuzzy_dedup`, calibrated to `Common Pile v0.1` `157.4B` English filtered USPTO + global EPO/WIPO `500B / 1.2T / 2.5T` allocated conservatively by IPC domain share)**:
  - `field/engineering` (`175B / 420B / 875B`, `~35%` mechanical/electrical/industrial IPC)
  - `field/computer-science` (`115B / 276B / 575B`, `~23%` computing/telecom IPC)
  - `field/chemistry` (`75B / 180B / 375B`, `~15%` organic/inorganic/polymer chemistry IPC)
  - `field/materials-science` (`50B / 120B / 250B`, `~10%` metallurgy/semiconductors/materials IPC)
  - `field/pharmacology-toxicology` (`45B / 108B / 225B`, `~9%` pharma/biotech formulations IPC)
  - `field/chemical-engineering` (`40B / 96B / 200B`, `~8%` process chemistry IPC)
- **Legal & Financial Public Archives**:
  - `field/law-governance` ← `src/courtlistener-eurlex` (`open_permissive`, `exact_dedup`: `60B / 120B / 220B` — statutory & judicial opinions)
  - `field/economics-finance` ← `src/sec-edgar-filings` (`open_permissive`, `exact_dedup`: `120B / 250B / 500B` — audited SEC 10-K/10-Q/8-K & macro releases)

*(All `14` rows cite existing verified `PrimarySource`s in `sources.jsonl` — e.g., `src-arxiv-2506-05209` / `src-hf-dataset-common-pile-comma-v01` for USPTO patents, `src-e2-wave3-computer-use-ide-disclosures-2024-2026` for Wave 3, `src-arxiv-2501-12948` for RLVR rollouts, `src-arxiv-2211-04325` for global supply baselines — zero uncited rows.)*

---

### 1.2 SQL View #21 (`v_field_token_budgets`) & Deterministic Analysis Engine (`packages/cli`)
#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
Add SQL view #21 **`v_field_token_budgets`** (`21` SQL views / `22` JSON view exports in `dist/views/`) providing a **deduplicated, overlap-free per-field token budget rollup across all 28 fields**:
- **Wave 1 Deduplication Rules (Explicitly Non-Overlapping)**:
  - *Scholarly prose*: Uses the exact 3-bucket `src/openalex` partition (`open_permissive`, `open_access_restricted`, `commercial_licensed` = `2.01T` mid total across 26 fields) — NEVER double-adding `arXiv`, `PubMed/PMC`, `bioRxiv`, `CORE`, or `Zenodo` on top of OpenAlex prose (those serve as cross-graph verification benchmarks in the engine!).
  - *Domain non-prose Wave 1 stocks*: Adds strictly orthogonal domain corpora — `src/software-heritage` (`4.83T` deduplicated code, excluding overlapping `src/github`), `src/stack-exchange` (`25.3B`), `src/bio-sequence-banks` (`5.02T` experimental DNA/protein/PDB), `src/cve-ctf-security` (`6B`), `src/uspto-epo-patents` (`1.20T` across 6 IPC fields), `src/courtlistener-eurlex` (`120B`), `src/sec-edgar-filings` (`250B`), and for `field/general-multidisciplinary`: `src/common-crawl` (`quality_filtered` `37.1T` mid; exact-dedup `162.2T` tracked separately in reconciliation) + `src/oclc-worldcat` (`18.7T` unique book ceiling, excluding overlapping `Google Books`/`IA`/`HathiTrust`/`Gutenberg`/`Anna's Archive` subsets!).
  - *Wave 2 / Wave 3 expansion*: Tracked in orthogonal `wave2_rlvr_tokens_mid` and `wave3_telemetry_tokens_mid` columns so Wave 1 static supply is NEVER conflated with synthetic RLVR or behavioral telemetry!
- Joins live benchmark metrics (`linked_benchmarks`, `eval_rows`, `saturated_benchmarks`, `frontier_max_norm_pct`, `active_frontier_max_norm_pct`, `post_2024_gain_pp`) and `scolary_tools` count per field.

#### [NEW] [ring1b-field-analysis.ts](packages/cli/src/ring1b-field-analysis.ts)
Deterministic TypeScript statistical validation engine (reusing `fitSimpleOls` and `fitMultipleOls` from [ring1a-analysis.ts](packages/cli/src/ring1a-analysis.ts)):
1. **28-Field Budget & Global Envelope Reconciliation**: Computes total non-overlapping Wave 1 stock (`low`/`mid`/`high`), open-access vs. commercial/restricted shares, and reconciles directly against **Epoch AI (`arXiv:2211.04325`: `~300T` effective text envelope, 90% CI `100T–1,000T`)** and `E1` open-corpus proxies (`FineWeb` `15T` / `4T` global MinHash, `Dolma` `3.06T`, `The Stack v2` `913B`, `peS2o` `70B`, `Common Pile v0.1` `463.5B`).
2. **Spearman Rank Correlations & Multiple OLS Partial Variance Decomposition ($R^2$)**:
   - Predictors: `log10(wave1_tokens_mid)`, `formalization_score_1_5`, `rlvr_verifiability_score_1_5`, `wet_lab_physical_dependency_1_5`, `open_share_pct`, plus composite `Domain Capability Readiness Index (DCRI)` (`formalization + rlvr_verifiability - wet_lab_dependency` and multiplicative variants).
   - Outcomes measured live from `dist/ai-research.sqlite` (`9,223` evals across `114` benchmarks):
     - `eval_coverage_density` (`log10(1 + eval_rows)` & `linked_benchmarks`),
     - `benchmark_saturation_rate` (`saturated + approaching_ceiling` share),
     - `frontier_active_capability` (top frontier normalized score on non-saturated active benchmarks),
     - `rlvr_era_gain_pp` (frontier jump from pre-`2024-09` pre-o1 models to `2025–2026` reasoning models).
   - **Full `low` / `mid` / `high` Token Sensitivity Sweep**: Re-runs regressions across `wave1_tokens_low`, `wave1_tokens_mid`, and `wave1_tokens_high` (and with/without `general-multidisciplinary`) to verify structural stability.
3. **Top-5 vs. Non-Top-5 Hypothesis Test & Steelmanned Counter-Evidence Diagnostics**:
   - Computes exact Top-5 (`software-engineering`, `mathematics`, `cybersecurity`, `physics-astronomy`, `biochemistry-molecular-biology`) vs. Remaining-23 means, medians, and separation across all metrics.
   - Runs **3 quantitative counter-evidence diagnostics**:
     1. *Mathematics Stock Paradox*: Rank of `field/mathematics` in Wave 1 scholarly tokens vs. frontier capability & RLVR jump.
     2. *Exam-vs-Reality / Wet-Lab Split*: Compares static MCQ/exam scores in `medicine` & `law-governance` against `wet_lab_physical_dependency = 5`, `WorkArena L3` (`11.5%`), and real-world RCT evidence (`real_world_rcts`).
     3. *Benchmark Measurement Selection Bias*: Quantifies the fraction of all `9,223` eval rows concentrated in the Top-5 + CS/General vs. lagging physical/social fields (`0` linked benchmarks in `5+` fields!).

#### [MODIFY] [index.ts](packages/cli/src/index.ts) & [package.json](package.json)
Wire `bun run analyze:fields [--json]` CLI command cleanly alongside `analyze:ring1a`.

#### [NEW] [ring1b-field-analysis.test.ts](packages/cli/test/ring1b-field-analysis.test.ts) & [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Unit tests verifying Spearman rank correlation, `v_field_token_budgets` conservation/non-overlap invariants, `low/mid/high` sensitivity sweep stability, and end-to-end execution of `analyzeFields()` against compiled `dist/ai-research.sqlite`.
- Update `viewsWritten.length` expectation in `pipeline.test.ts` from `21` → `22`.

---

### 1.3 Curated Field Dossiers (`11` Files in `content/fields/`) & Paper VIII Finding #33
#### [NEW] [top-5-scientific-domains-analysis.md](content/fields/top-5-scientific-domains-analysis.md)
Master `[THEORY]` validation dossier reporting live engine outputs:
- Full 28-field triangulated token budget table (`Wave 1 Open` vs. `Wave 1 Paywalled/Restricted` vs. `Wave 2 RLVR` / `Wave 3 Telemetry`, `low`/`mid`/`high`).
- Global stock reconciliation against Epoch AI (`~300T`) & `P3.07` `E1` open-corpus proxies.
- Exact Spearman $\rho$, OLS partial $R^2$ decomposition, and `low`/`mid`/`high` sensitivity tables proving **RLVR Verifiability × Formalization** (not raw Wave 1 text volume!) drives the Top-5 frontier.
- Dedicated steelmanned counter-evidence section (**Mathematics Stock Paradox**, **Exam-vs-Reality Split**, **Benchmark Measurement Selection Bias** — explicitly refining `SPEC.md` Section 7.5 where empirical data shifts priors!).

#### [NEW] `10` Focused Domain Dossiers under `content/fields/`
- **Top-5 Dedicated Dossiers (`5` files)**:
  1. `content/fields/software-engineering.md`
  2. `content/fields/mathematics.md`
  3. `content/fields/cybersecurity.md`
  4. `content/fields/physics-astronomy.md`
  5. `content/fields/biochemistry-molecular-biology.md`
- **Lagging & Applied Cluster Dossiers (`5` files covering all remaining `23` fields)**:
  6. `content/fields/chemistry-materials.md` *(Chemistry, Materials Science, Chemical Engineering)*
  7. `content/fields/clinical-medicine.md` *(Clinical Medicine, Neuroscience, Immunology/Microbiology, Pharmacology/Toxicology, Health Professions)*
  8. `content/fields/engineering-hardware.md` *(Mechanical/Electrical/Civil Engineering, Energy, Earth/Planetary, Environmental, Agriculture, Computer Science & AI Research, Decision Sciences, Computer-Use Workflows)*
  9. `content/fields/law-economics-management.md` *(Law/Governance, Economics/Finance, Business/Management)*
  10. `content/fields/humanities-social-sciences.md` *(Arts/Humanities, Social Sciences, Psychology, General/Multidisciplinary)*

#### [MODIFY] [findings.jsonl](data/synthesis/findings.jsonl), [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md), & `walkthrough.md`
Append Paper VIII Finding #33 (`find-rlvr-verifiability-dominates-token-volume-across-28-fields-2026`), update `SPEC.md` if empirical regressions warrant refining the Top-5 prior (e.g., Math Stock Paradox & Benchmark Selection Bias), update view counts (`21` SQL views / `22` JSON exports), and mark `P3.11` `[x]` (`Phase 3: 11/14`, `Total: 28/114`, `Next: P3.12`).

---

## 2. Verification Plan

1. **Automated Tests & Full CI**: Run `bun run format && bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) — must exit **`0`** with `0` Pass `4i` drift on OpenAlex raw conservation of mass, all tests passing (including `ring1b-field-analysis.test.ts`), `21` SQL views / `22` JSON view exports, and `39` Parquet files.
2. **Live Engine Verification**: Run `bun run analyze:fields --json` against freshly compiled `dist/ai-research.sqlite` and inspect every reported 28-field budget, Spearman $\rho$, OLS $R^2$, sensitivity sweep, and counter-evidence diagnostic before writing the final dossier tables so every single number in Markdown is 100% live-verified.
3. **Git Guardrail**: Do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
