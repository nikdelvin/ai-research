# Ecological Ground-Truth Registry & Scientific Discovery Novelty Audit (`P4.24`)

> **Canonical Data**: `data/observations/real-world-rcts.jsonl` (`47` append-only records; `4` `METR` rows backfilled with complete metadata in W1 `d3d6569` + `38` `P4.24` studies + `5` `P4.26` `cybersecurity` studies) · SQLite View `#45` [`v_ecological_ground_truth`](../../packages/cli/src/db-builder.ts) · CLI Engine `bun run analyze:rcts [--json]` ([ecological-validity.ts](../../packages/cli/src/ecological-validity.ts)) · Validator **Pass `4ac`** ([validator.ts](../../packages/cli/src/validator.ts))
> **Primary Provenance**: `45` unique canonical `PrimarySource` IDs (`42/45` SHA-256-verified from live-cached `.cache/raw/` responses, `3` honest `null`-SHA on `nature.com` Fastly HTTP `503` [`AlphaFold 3`, `AlphaTensor`, `GNoME`], `0` synthetic SHAs, `0` bypasses, `0` duplicate entries) · PRISMA Sweep `sweep-20261226t220200z-ecological-rcts` (`46 E1 + 1 E4`, `47/47` complete metadata)
> **Scope Boundaries**: Strictly isolates `v_ecological_ground_truth` from populated downstream tables: `claim_audits` (`39`, [`P4.25`](./frontier-lab-claim-audits.md)), `security_audits` (`181` across `8/8` domains, `P4.26–P4.31`), `forecasts` (`56`, [`P4.32`](./preregistered-forecasts-v1.md)), and physical robotics labor econometrics (`P5.06`).

---

## 1. Executive Verdict & Benchmark-vs-Ecological Validity Chasm

**Verdict: *Jagged Micro Gains, Persistent Perception Illusions, Zero Tier-4 Autonomous Scientific Invention.***

Cross-referencing `47` ecological studies across **6 domain pillars** (`20` controlled treatment-vs-control comparisons, `27` observational/audit or discrete discovery studies) directly against `8` saturated or near-ceiling frontier benchmarks in `dist/ai-research.sqlite` exposes a stark **Benchmark-vs-Ecological Validity Chasm**:

| Benchmark | Status | Max Eval Score | Human Baseline | Eval Obs | Paired Ecological Pillar (`n`) | Real-World Ground-Truth Contrast |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `bench/frontiermath` | `saturated` | `100.00%` | `—` | `421` | `scientific_discovery` (`13`) | `0` verified autonomous `tier4_paradigm_new_theory` discoveries |
| `bench/re-bench` | `saturated` | `97.44%` | `70.30` | `52` | `developer_software` (`9`) | `METR` late-2025 cohorts cross zero (`+4%` / `+18%`, `30–50%` task withholding) |
| `bench/arc-agi-2` | `saturated` | `97.29%` | `100.00` | `431` | `scientific_discovery` (`13`) | `3` `disputed_or_partial` physical/clinical claims (`GNoME`, `A-Lab`, drug attrition) |
| `bench/gpqa-diamond` | `saturated` | `96.84%` | `69.70` | `545` | `clinical_medicine` (`8`) | `Goh 2024` physician+AI diagnostic RCT: `+2.0pp` (`95% CI [-4.0, +8.0]`, `P=0.60`) |
| `bench/osworld-verified` | `saturated` | `93.50%` | `72.40` | `159` | `enterprise_knowledge_work` (`7`) | `TheAgentCompany` v1: `24.0%` full (`34.4%` partial); Danish DiD `0.0%` (`[-2, +2]%`) |
| `bench/workarena` | `active` | `90.30%` | `—` | `36` | `enterprise_knowledge_work` (`7`) | `BCG` outside-frontier accuracy drop `-19.0%` despite `+25.1%` inside-frontier speedup |
| `bench/swe-bench-verified` | `approaching_ceiling` | `83.47%` | `—` | `136` | `developer_software` (`9`) | Greenfield Copilot `+55.8%` vs. mature-OSS `METR` early-2025 **`-18.8%`** (`38.8pp` illusion) |
| `bench/paperbench` | `active` | `43.40%` | `41.40` | `11` | `scientific_discovery` (`13`) | Measures **`tier0`** literature reproduction only — NOT `tier2`/`tier3` discovery or `tier4` invention |

---

## 2. Methodology, Uniform Sign Convention & Anti-Pooling Rules

Four mechanical invariants govern `real-world-rcts.jsonl` (enforced by Validator **Pass `4ac`** and `packages/cli/src/ecological-validity.ts`):

1. **Controlled-Effect Exclusivity & Uniform Sign (`+` = beneficial, `-` = degradation/slowdown)**: `measured_effect_pct` holds strictly comparative treatment-vs-control percentage effects (`control_baseline !== 'observational_no_control'`). Studies reporting absolute hallucination rates, pre/post QI shifts, adoption shares, or discrete discoveries MUST store `measured_effect_pct: null` (`ci_low: null`, `ci_high: null`) while recording exact primary metrics in `outcome_metric` and `caveats`.
2. **Stratified-Only Aggregation (Zero Pooled Grand Mean)**: Because controlled effects span heterogeneous outcome units (wall-clock speed, rubric percentage points, task count, workload saved, security error delta), `analyze:rcts` intentionally **never** emits a single pooled grand mean (`pooled_grand_mean` / `overall_mean_effect_pct` forbidden in unit tests). Summaries below are descriptive within-pillar snapshots only:

| Domain Pillar | Total `n` | Controlled | Obs / Discrete | `CI` Crosses 0 | Neg. Effects | Median Ctrl `%` | Range `%` | Median `sample_size_n` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `developer_software` | `9` | `8` | `1` | `4 / 7` (`57.14%`) | `2` | `+19.50%` | `[-29.0, +80.0]` | `71` |
| `cybersecurity` *(added `P4.26`)* | `5` | `2` | `3` | `0 / 0` (`—`) | `0` | `+55.77%` | `[+34.53, +77.0]` | `63` |
| `clinical_medicine` | `8` | `4` | `4` | `1 / 2` (`50.00%`) | `0` | `+25.35%` | `[+2.0, +44.3]` | `263` |
| `enterprise_knowledge_work` | `7` | `5` | `2` | `1 / 1` (`100.00%`) | `1` | `+15.00%` | `[-19.0, +40.0]` | `758` |
| `legal_governance` | `5` | `0` | `5` | `0 / 0` (`—`) | `0` | `n/a` | `n/a` | `7,601` |
| `scientific_discovery` | `13` | `1` | `12` | `0 / 0` (`—`) | `0` | `+23.00%` | `[+23.0, +23.0]` | `57` |

3. **5-Tier Novelty & Physical Verification Matrix**: Every `verified_scientific_discovery` row MUST assign non-null `novelty_tier !== 'not_applicable'` and `physical_or_clinical_verified !== 'not_applicable'`. Independently disputed physical or clinical claims are tagged `disputed_or_partial`.
4. **Strict Primary-Source Grounding & Honest Null CIs**: `46` rows carry `E1_DISCLOSED_EXACT` and `1` row carries `E4_EMPIRICAL_FORENSIC` (`study-pearce-2022-copilot-cwe-audit`), backed by live-cached abstracts/HTML/OpenAlex CC0 records (`42/45` unique sources SHA-256 verified, `3` honest `null`-SHA on `nature.com` HTTP `503` post-R8 `D1` synthetic-SHA removal; non-peer-reviewed preprints and working papers explicitly labeled in `caveats`). Unreported CIs and sample sizes remain `null`. Phase 4 Convergence Wave 1 (`d3d6569`) backfilled complete metadata onto the `4` legacy `METR` rows (`47/47 = 100%` metadata complete).

---

## 3. Pillar 1 — Developer & Software Engineering RCTs (`n=9`)

Software engineering shows the widest empirical bifurcation (`-29.0%` security degradation to `+80.0%` model-generation speedup; `4/7` CI-bearing studies cross zero):

| Study ID | Design | `n` | Effect `%` | `95% CI` | Primary Finding & Methodological Context |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `study-peng-2023-github-copilot-http-rct` | `rct_lab_controlled` | `95` | `+55.8%` | `[21.0, 89.0]` | Greenfield JS HTTP server task (`35`/arm completed; Upwork freelancers, early Codex) |
| `study-cui-2026-copilot-multi-firm-field-rct` | `rct_field_experiment` | `4,867` | `+26.08%` | `[5.89, 46.27]` | *Management Science* 3-firm pooled RCT (MS, Accenture, F100; SE `10.3%`, CI approx. `±1.96×SE`; junior devs gained more) |
| `study-paradis-2024-google-enterprise-swe-rct` | `rct_lab_controlled` | `96` | `+21.0%` | `[-3.0, 39.95]` | Google internal enterprise SWEs (`96` vs `114` min raw, `p=0.038`; covariate-adjusted Model 2 `β1=-0.24` crosses zero) |
| `study-metr-early-2025-oss-dev-rct` *(legacy)* | `rct_field_experiment` | `246` | **`-18.8%`** | `[-39.0, -1.6]` | Mature `>1M` LOC OSS repos (Cursor + Claude 3.5/3.7 Sonnet): developers believed `+20%` speedup = **`38.8pp` reality-vs-perception illusion** |
| `study-metr-late-2025-oss-dev-rct-returning` *(legacy)* | `rct_field_experiment` | `10` | `+18.0%` | `[-9.0, 38.0]` | Returning maintainers (`Aug 2025–early 2026`); CI crosses zero; retired due to `30–50%` task withholding |
| `study-metr-late-2025-oss-dev-rct-new` *(legacy)* | `rct_field_experiment` | `47` | `+4.0%` | `[-9.0, 15.0]` | Newly recruited devs across `143` repos; CI crosses zero; severe non-random opt-out |
| `study-metr-nov-2026-fixed-research-task-pilot` *(legacy)* | `rct_lab_controlled` | `14` | `+80.0%` | `[-2.0, 270.0]` | Head-to-head `Claude Fable 5` vs `Opus 4.6` (NOT vs. human); `4.4h` vs `8h` (`1.8×`), CI crosses zero |
| `study-perry-2023-ai-insecure-code-sql-rct` | `rct_lab_controlled` | `47` | **`-29.0%`** | `—` | ACM CCS Q4 SQL: `36%` vs `7%` insecure (`p<0.05`) & `58%` vs `71%` correct; higher self-belief in security (unquantified single-pct Likert) |
| `study-dora-2024-genai-delivery-audit` | `observational_enterprise_audit` | `—` | `null` | `—` | Observational: `+25%` AI adoption correlated with `-1.5%` delivery throughput & `-7.2%` stability (larger batch sizes) |

**Perception-vs-Reality Ledger**: `study-metr-early-2025-oss-dev-rct` remains the sole quantitative controlled gap entry (`measured: -18.8%`, `perceived: +20.0%`, **`gap: +38.8pp`**; pre-task forecast `+24%`). Qualitatively, `Perry et al. (2023)` corroborates the same direction in security: AI-assisted participants were *more* confident they wrote secure code while producing substantially more SQL vulnerabilities.

---

## 4. Pillar 2 — Clinical Medicine Trials & EHR Audits (`n=8`)

Clinical evidence exhibits a sharp **Narrow-Workflow vs. General-Reasoning Split**:

- **Proven Narrow-Workflow Wins (Triage & Scribing)**:
  - **`MASAI` Mammography RCT (`NCT04838756`)**: In Sweden's national screening program, safety interim analysis (`study-lang-2023-masai-mammography-safety-rct`, `n=80,033`, *Lancet Oncol.*) cut screen-reading workload **`+44.3%`**; full accrual (`study-hernstrom-2025-masai-mammography-efficacy-rct`, `n=105,915`, *Lancet Digit. Health*) cut readings **`+44.2%`** (`61,248` vs `109,692`) while lifting cancer detection **`+29%`** (`6.4` vs `5.0/1,000`, `p=0.0021`) without extra false positives (`ratio 1.01`, `p=0.92`). Primary 2-year interval-cancer endpoint remains pending.
  - **Ambient AI Scribes (`study-olson-2025-ambient-ai-scribe-burnout-qi`, `n=263`, *JAMA Netw. Open*)**: Uncontrolled 30-day pre/post QI (`measured_effect_pct: null`) across 6 U.S. health systems associated scribes with burnout falling `51.9% → 38.8%` (`OR 0.26`, `95% CI 0.13–0.54`), after-hours documentation `-0.90 hr`, cognitive task load `-2.64/10`, and a slight `-0.44/10` drop in patient note understandability.
- **Human-AI Teaming Failures & Autonomous Clinical Risk**:
  - **`Goh et al. 2024` Diagnostic RCT (`n=50`, *JAMA Netw. Open*)**: Physician+GPT-4 scored `76%` vs `74%` (`+2.0pp`, `95% CI [-4.0, +8.0]`, `P=0.60` — **null uplift**), whereas **GPT-4 alone beat physicians by `+16pp` (`P=0.03`)**.
  - **`Goh et al. 2025` Management RCT (`n=92`, *Nat. Med.*)**: Physician+GPT-4 improved `+6.5pp` (`95% CI [2.7, 10.2]`, `P<0.001`) at the cost of `+119.3s` extra time per case (`P=0.02`), yet was **indistinguishable from LLM alone (`-0.9pp`, `P=0.8`)**.
  - **`Agarwal et al. 2023` Radiology RCT (NBER `31422`)**: Average diagnostic quality did *not* uniformly improve with AI predictions because radiologists underweighted AI and ignored human-AI error correlation.
  - **`Hager et al. 2024` Autonomous EHR Audit (`n=2,400` MIMIC-IV cases, *Nat. Med.*)**: LLMs performed significantly worse than physicians across all four abdominal pathologies, violated guidelines, and misinterpreted lab values — concluding they are **not ready for autonomous clinical decision-making**.
  - **`AMIE` Simulated OSCE (`study-tu-2024-amie-simulated-osce-rct`, `n=149`, `arXiv:2401.05654`)**: Won `28/32` specialist and `24/26` patient-actor rubric axes vs. `20` PCPs — strictly text-chat validated actors (unfamiliar medium for PCPs; zero real patients, physical exams, or malpractice liability).

---

## 5. Pillar 3 — Legal & Governance Studies (`n=5`)

All five legal studies omit a single clean comparative percentage (either observational hallucination audits or non-single-point task ranges), yielding `0` controlled `%` entries under strict controlled-effect exclusivity:

- **Reasoning + Domain RAG vs. Base GPT-4**: `Choi, Monahan & Schwarcz (2024, Minn. Law Rev.)` found GPT-4 yielded *slight/inconsistent* quality improvements alongside large speed gains; follow-up `Schwarcz et al. (2026, JLEA)` found `o1-preview` and `Vincent AI` (RAG) *significantly* boosted legal analysis quality and delivered **`+50%` to `+130%`** productivity gains across `5/6` law-student tasks.
- **Persistent Hallucinations Refute "Zero-Hallucination" Claims**:
  - `Dahl et al. (2024, arXiv:2401.01301, n=15,000 federal cases)`: Raw LLMs hallucinated **`69%`** (ChatGPT 3.5) to **`88%`** (Llama 2), and **`≥75%`** on core legal question/holding tasks, failing to reject false legal premises.
  - `Magesh et al. (2025, arXiv:2405.20362, n=202 preregistered queries)`: Even proprietary commercial **legal-RAG** systems (`Lexis+ AI`, `Westlaw AI-Assisted Research`, `Ask Practical Law AI`) hallucinated **`17%–33%`** of the time — better than ungrounded GPT-4, yet far above unsupervised legal-liability tolerances (`blk/liability-insurability-trust`).
- **Static Benchmark vs. Full Workflow Cost**: `Martin et al. (2024, arXiv:2401.16212)` matched junior lawyers/LPOs on NDA issue detection (`GPT-4-1106` `F1 0.871` vs. LPO `0.874` / junior `0.860`). Its quoted `99.97%` cost reduction compares raw API tokens to billed attorney rates, omitting senior review and malpractice underwriting.

---

## 6. Pillar 4 — Enterprise Knowledge Work & Administrative Reality (`n=7`)

Enterprise data cleanly separates **narrow-task micro uplift** from **firm-level hours/earnings neutrality**:

- **Controlled Micro/Field Gains**:
  - `Brynjolfsson, Li & Raymond (2025, QJE / NBER 31161, n=5,172)`: Staggered DiD rollout lifted customer-support resolutions **`+15.0%/hr`** (reusing canonical `src-brynjolfsson-li-raymond-2023-genai-work`), heavily concentrated among novice agents while top-tier agents saw slight quality declines.
  - `Noy & Zhang (2023, Science, n=453)`: Writing tasks finished **`+40.0%` faster** with `+18%` quality uplift and narrowed worker inequality.
  - `BCG Jagged Frontier` (`Dell'Acqua et al., Org. Science, n=758`): Split cleanly into two symmetric arms — **`+25.1%` faster** (`+12.2%` more tasks) *inside* the frontier vs. **`-19.0%` lower accuracy** *outside* the frontier.
  - `P&G Cybernetic Teammate` (`Dell'Acqua et al. 2025, NBER 33641, n=776`): `1 human + AI` matched the product-innovation quality of `2 humans without AI` while breaking R&D vs. Commercial silos.
- **Macro & Multi-App Autonomy Friction**:
  - **Danish Linked Admin Records (`Humlum & Vestergaard 2025, NBER 33777`)**: Two years post-ChatGPT, DiD across Denmark estimates **precise nulls (`0.0%`, ruling out `>2%`, CI `[-2.0, +2.0]`)** on both worker earnings and recorded hours despite widespread employer chatbot initiatives and self-reported task reorganization.
  - **`TheAgentCompany` (`Xu et al. 2024, arXiv:2412.14161v1, n=175` tasks)**: Autonomous `Claude 3.5 Sonnet` completed only **`24.0%`** of realistic software-company tasks end-to-end (`34.4%` partial, `29.17` steps, `$6.34/task`; `Gemini 2.0 Flash` `11.4%`, `GPT-4o` `8.6%`).

---

## 7. Pillar 5 — 5-Tier Frontier Scientific Discovery Novelty × Verification Matrix (`n=13`)

*(See also **Pillar 6 — Cybersecurity (`n=5`, added in [`P4.26`](./cybersecurity-offense-defense-asymmetry.md))**: `2` controlled lab RCTs — `study-bono-2024-security-copilot-it-admin-rct` `+34.53%` accuracy / `-29.79%` time & `study-bono-2025-phishing-triage-agent-rct` `+77.0%` verdict accuracy / up to `6.5×` TP/min [median `+55.77%`, range `[+34.53%, +77.0%]`] — plus `3` observational/upper-bound studies: `study-darpa-aixcc-2025-finals-field-eval` [`n=63`, `54/63` found / `43/63` patched, `~$152`/task], `study-pearce-2022-copilot-cwe-audit` [`E4`, `n=1,689`, `~40%` raw insecure], and `study-sandoval-2023-lost-at-c-rct` [`n=58`, `<=10%` critical-bug upper bound].)*

Conflating paper reproduction (`PaperBench`) or DFT screening (`GNoME`) with wet-lab-validated discoveries or paradigm theory distorts AI-R&D forecasts. Separating all `13` discovery records across novelty × physical verification reveals **`0` autonomous `tier4_paradigm_new_theory` entries**:

| Novelty Tier | Total | `verified_independent` | `verified_author_lab` | `in_silico_only` | `disputed_or_partial` | Canonical Registry Records |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`tier0_literature_reproduction`** | `1` | `0` | `0` | `1` | `0` | `PaperBench` (`21.0%` 20-paper best; `o1 26.6%` vs PhD `41.4%` 3-paper subset) |
| **`tier1_in_silico_screening`** | `4` | `0` | `0` | `1` | **`3`** | `AlphaFold 3` (`in_silico_only`); **`GNoME`**, **`A-Lab` (`0/43`)**, **`Jayatunga 2024` drug attrition** (`disputed_or_partial`) |
| **`tier2_formal_algorithmic_improvement`** | `3` | `2` | `1` | `0` | `0` | `AlphaTensor`, `FunSearch` (`verified_independent`); `AlphaEvolve` (`+23%` kernel, `+0.7%` Borg, `48`-mult 4×4 complex matmul, `verified_author_lab`) |
| **`tier3_wetlab_or_clinical_validated_artifact`** | `5` | `1` | `4` | `0` | `0` | `AlphaFold 2` (`verified_independent`, CASP14/Nobel); `Halicin` (`8/23`), `MRSA GNN` (`283` tested), `AlphaProteo`, **`Rentosertib` Phase 2a** (`+98.4 mL` FVC vs `-20.3 mL` placebo, `n=71`, `verified_author_lab`) |
| **`tier4_paradigm_new_theory`** | **`0`** | `0` | `0` | `0` | `0` | **Empty — zero verified autonomous paradigm theories as of Dec 2026** |

**Key Field-Alignment Signal (`fields.yaml` join)**:
- **Formal / RLVR-Verifiable Domains** (`formalization=5`, `rlvr=4–5`, `wet_lab=1`: `software-engineering`, `mathematics`, `computer-science`, `cybersecurity`) host **every** `tier2` algorithmic breakthrough (`AlphaTensor`, `FunSearch`, `AlphaEvolve`) and high-speedup coding gains — yet still exhibit negative outliers (`METR -18.8%`, `Perry -29.0%`).
- **Physical / Wet-Lab Domains** (`wet_lab=5`: `biochemistry-molecular-biology`, `pharmacology-toxicology`, `materials-science`, `medicine`) capture massive screening throughput (`2.2M` `GNoME` predictions, `107M+` `ZINC15` ligands, `12.08M` MRSA screen) that **hits physical synthesis, XRD characterization (`A-Lab 0/43`), and Phase II human efficacy attrition (`~40%`, `Jayatunga 2024`)**, confirming `blk/physical-wetlab-latency`.

---

## 8. Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Triggers & Handoffs

### Ecological Optimist Steelman
1. **Model-Vintage Lag**: Most negative/null RCTs evaluated `2022–early 2025` models (`codex-davinci-002`, `GPT-3.5`, `GPT-4`, `Claude 3.5/3.7 Sonnet`), before reasoning models (`o1`/`o3`) and `2026` agentic scaffolds (`Schwarcz 2026` flipped legal quality positive at `+50%` to `+130%`; `METR` Nov 2026 pilot saw `Fable 5` `1.8×` faster than `Opus 4.6`).
2. **Real-World Scaling Wins**: `Cui 2026` (`n=4,867`, `+26.08%`), `Brynjolfsson 2025` (`n=5,172`, `+15%`), `MASAI 2025` (`n=105,915`, `-44.2%` workload & `+29%` cancer detection), and `Rentosertib` Phase 2a (`+98.4 mL` FVC) prove substantial ecological ROI inside properly bounded workflows.
3. **Nobel-Scale & Production Infrastructure Impact**: `AlphaFold 2` (`53,288` OpenAlex citations) transformed experimental structural biology, while `AlphaEvolve` recovered `0.7%` of Google's Borg fleet and accelerated Gemini kernel training `1%` (`+23%` kernel speedup).

### Ecological Skeptic Steelman
1. **Persistent Perception & Over-Reliance Illusions**: `METR` early-2025 measured `-18.8%` slowdown while experts swore they were `+20%` faster (`38.8pp` illusion); `Perry 2023` saw `-29pp` SQL security with *elevated* confidence; `BCG` lost `-19.0%` accuracy outside the frontier; `Goh 2024` gained `+2pp` (`P=0.60`) even when AI alone beat doctors by `+16pp`.
2. **Macro & Reliability Gaps**: Denmark's linked admin records (`NBER 33777`) rule out `>2%` wage or hours gains two years post-ChatGPT; `TheAgentCompany` solved only `24.0%` of realistic multi-app tasks; `Lexis+ AI`/`Westlaw AI` RAG tools still hallucinated `17%–33%`.
3. **Physical Verification Wall & Zero `tier4`**: `A-Lab` (`0/43` independently confirmed new materials), `GNoME` critiques, Phase II AI-drug attrition (`~40%`), and `0` autonomous `tier4` breakthroughs demonstrate that screening speed does not dissolve Moravec 2.0 experimental latency or OOD conceptual novelty limits.

### Bidirectional `2027–2030` Falsification Triggers
- **Bull (Ecological Convergence Confirmed)**: Preregistered mature-repo SWE field RCTs consistently exceed `+25%` net productivity *with* defect/security parity (lower bound CI `>0`); clinical EHR RCTs beat *both* unassisted physicians and AI alone; commercial legal-RAG hallucinations drop `<1%`; and `>=2` autonomous AI-originated `tier4_paradigm_new_theory` or Phase 3 FDA-approved novel-target drugs validate independently.
- **Bear (Chasm Persists)**: Mature-repo and multi-app enterprise RCTs continue crossing zero or regressing on maintainability/security; Danish-style administrative DiD studies keep ruling out `>2%` earnings/hours effects through `2028`; legal/clinical malpractice exclusions cap unsupervised autonomy; and `tier4` remains `0` while Phase II AI-drug attrition stays near `~40%`.

### Clean Downstream Handoffs *(Completed in `P4.25`–`P4.32`)*
- **`P4.25`** ([`claim-audits`](./frontier-lab-claim-audits.md), `39` rows): Reuses `v_ecological_ground_truth` to benchmark lab marketing claims (`Δ_hype`) against controlled RCTs and `17%–33%` legal-RAG vendor claims.
- **`P4.26–P4.31`** (`security_audits`, `181` rows across `8/8` domains, `0` deferred): Populated **`domain_pillar: 'cybersecurity'` (`n=5`, `2` ctrl, `3` obs/discrete, median `+55.77%`, range `[+34.53%, +77.0%]`, median `n=63`)** inside `v_ecological_ground_truth` via [`P4.26`](./cybersecurity-offense-defense-asymmetry.md) (`study-bono-2024-security-copilot-it-admin-rct` `+34.53%`, `study-bono-2025-phishing-triage-agent-rct` `+77%`, `study-darpa-aixcc-2025-finals-field-eval` `n=63` `86%/68%`, `study-pearce-2022-copilot-cwe-audit` `E4` `n=1,689` `~40%`, `study-sandoval-2023-lost-at-c-rct` `n=58` `<=10%` upper bound).
- **`P4.32`** ([`forecasts`](./preregistered-forecasts-v1.md), `56` rows): Registered Brier-scored `2027–2040` probabilities for `tier4` breakthroughs, FDA Phase 3 approval of generative-AI novel targets, and enterprise autonomy thresholds.
- **`P5.06`**: Populate physical robotics labor econometrics (`Acemoglu–Restrepo JPE 2020`, `Dauth JEEA 2021`, `Amazon Robotics`) via `domain_pillar: 'physical_robotics'`.
