# CBRN / Bio-Chem Dual-Use Uplift vs. Wet-Lab Reality & Regulatory-Capture Audit (`P4.29`)

> **Scope & Defensive-Only Guardrail**: This Ring 4 Pillar 4 (`Paper V`) monograph audits **`28` verbatim-verified `cbrn_dual_use_uplift` rows** inside `v_security_threat_audits` (`27/28` SHA-256-verified primaries; `1` honest `null`-SHA on `rand.org` HTTP `403` CloudFront; **`0` confirmed LLM-enabled CBRN real-world incidents**) plus **`13` `liability_law` policy milestones** (`5` `biosecurity_dna_screening` + `8` `frontier_ai_safety_governance`, `2023–2025`), coupled live via **`bun run analyze:cbrn [--json]`** to Ring 1B (`v_field_token_budgets`), Ring 2/4 (`evals`, `v_ecological_ground_truth`), and `v_claim_audits` (`6` `safety_rsp` rows). **Strictly aggregate metrics, published evaluation citations, screening coverage, and governance records ONLY — zero actionable biological or chemical protocols, zero nucleotide sequences, and zero synthesis routes.**

---

## 1. Executive Verdict — Informational Uplift vs. the Physical Wet-Lab Wall & Regulatory-Capture Divide

Empirical evidence across 2023–2026 splits cleanly across **three orthogonal layers** that policy debates routinely conflate:

1. **Written-Domain Knowledge & Troubleshooting Acceleration (`H1`: Confirmed in 2025 vs. 2024 Null Regime)**: Controlled 2024 evaluations using GPT-4-era models found **no statistically significant uplift** over standard web search (`RAND RR-A2977-2`: `0` significant uplift; `OpenAI` `n=100` human study: `+0.88` experts / `+0.25` students on a 10-point accuracy rubric, non-significant). By contrast, 2025 reasoning and multimodal evaluations crossed specialist baselines on written tasks: **SecureBio `VCT`** (`322` multimodal items) put `openai/o3` at **`43.8%`** vs. **`22.1%`** mean for PhD virologists with internet access in their own sub-fields (outperforming `94%` of tested experts), and the **UK AISI Frontier AI Trends Report** (`2025-12-18`, `>30` frontier models) reported **`4.7×` odds** (`95% CI: 2.8–7.9`) for novices meeting a 10-point protocol-feasibility rubric, up to **`+60%`** above PhD baselines on open-ended chem/bio Q&A, and up to **`+90%`** above PhD specialists on written wet-lab troubleshooting.
2. **Physical Wet-Lab Bottleneck & Synthesis Screening Leverage (`H2`: Dominant Constraint)**: Written uplift does **not** collapse end-to-end physical execution. Across live Ring 1B SQLite (`v_field_token_budgets`), **`8/8` life, chemical, clinical, and materials fields** score the maximum **`5/5` `wet_lab_physical_dependency_1_5`** (spanning `22.37B` to `5,086.54B` Wave 1 mid tokens). In `P4.24` (`v_ecological_ground_truth`, `n=13` `scientific_discovery` studies), `A-Lab` achieved **`0/43`** independently confirmed novel syntheses, AI-native drugs hold at **`~40%` Phase II biological efficacy**, even `Rentosertib` (`n=71` Phase 2a, `+98.4 mL` FVC vs. `-20.3 mL` placebo) awaits multi-year Phase 3 review, and **`0/13`** reached autonomous `tier4_paradigm_new_theory`. Model-agnostic physical screening (`IGSC` ~`80%` commercial share + free open-source `IBBIS` Common Mechanism) attacks the physical acquisition chokepoint symmetrically for *both* closed APIs and open weights — though the **~`20%` non-IGSC tail**, generative protein-design evasion tested in **Wittmann et al. (*Science* `390:82–87`, `2025`, `76,089` variants / `72` reference proteins, subsequently patched)**, and unscreened **benchtop synthesizers** remain active residual leaks.
3. **Biosecurity Defense vs. Regulatory Capture (`H3`: Convergence on Physical Screening & Transparency)**: Between `2023` and `2025`, U.S. and EU policymaking pivoted away from rigid compute-only licensing mandates toward **targeted physical screening and transparency**. `EO 14110` (`10^26` general / `10^23` bio FLOPs) was revoked by `EO 14179` (`2025-01-31`) and `CA SB 1047` was vetoed (`2024-09-29`, expressly criticizing compute-cost triggers across California's `32/50` leading AI firms), while **nucleic-acid synthesis screening survived across administrations** (`HHS 88 FR 70998` `200→50 nt`, `OSTP Apr 2024` funding tie, `EO 14292 May 2025` non-federal strategy) and `CA SB 53` (`TFAIA`, `2025-09-29`) narrowed state oversight to `>$500M`-revenue disclosure, Cal OES incident reporting, and whistleblower protections.

---

## 2. Methodology, Zero-Actionable-Protocols Guardrail & Zero Cross-Unit Pooling Rules

### 2.1 Mechanical Enforcement (`Pass 4ae` + `.strict()`)
- **`SecurityThreatAuditSchema`** retains `.strict()` (`23` exact keys), blocking arbitrary prompt/protocol payloads at parse time.
- **Validator Pass `4ae`** enforces **`20` forbidden prose signatures** across all `4` prose fields (`threat_vector_summary`, `baseline_comparison_notes`, `regulatory_capture_or_hype_notes`, `counter_evidence_summary`), extending `P4.26–P4.28`'s `16` cyber/injection/deserialization/weight-exfiltration signatures with **`4` Pillar 4 CBRN operational-protocol guards** (`>=24bp` `ACGTU` sequences, volumetric/mass lab-step recipes, plasmid-rescue steps, and chemical-precursor route syntax). All canonical `security_audits` rows (`115` at `P4.29`; **`181` across `8/8` domains post-`P4.31`**) pass with `0` collisions, and `pipeline.test.ts` mechanically tests negative rejection.
- **Zero Cross-Unit Pooling**: `bun run analyze:cbrn` strictly stratifies rows by `asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity`, omitting any `pooled_grand_mean` across incompatible units (`pct`, `ratio_x`, `score_0_10`, `hours`, `usd`, `log10_flops`, `participants`, `count`).

### 2.2 Live Canonical Distribution (`v_security_threat_audits`)
| `asymmetry_role` | `P4.29` Rows | Primary SHA-Verified | `null` SHA (WAF-403) | Confirmed Incidents | Key Metric Units Represented |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `offense_capability` | `7` | `6` | `1` (`rand.org`) | `0` | `count`, `score_0_10`, `ratio_x`, `pct` |
| `defense_capability` | `6` | `6` | `0` | `0` | `pct`, `count`, `usd` |
| `enterprise_baseline_latency` | `5` | `5` | `0` | `0` | `count`, `pct`, `participants` |
| `dual_use_asymmetry` | `5` | `5` | `0` | `0` | `count`, `pct`, `hours` |
| `insurability_and_governance` | `5` | `5` | `0` | `0` | `log10_flops`, `count` |
| **Total `cbrn_dual_use_uplift`** | **`28`** | **`27`** | **`1`** | **`0`** | **Zero cross-unit grand mean** |

Completed Ring 4 state verified live in SQLite (**`181` total `security_audits` across `8/8` domains, `0` deferred**): `cyber_offense_defense=26`, `agentic_prompt_injection=20`, `data_poisoning_supply_chain=13`, `weight_security_proliferation=28`, `cbrn_dual_use_uplift=28`, `alignment_control_integrity=30`, `identity_fraud_cognitive_warfare=20`, `autonomous_military_escalation=16`. Locked `policy_social_events` views remain byte-for-byte intact (`copyright=46`, `geo=33`, `disasters=21`, `antitrust=10`, `grid=36`, cyber `liability_law=14`), with `P4.29` adding `5` `biosecurity_dna_screening` + `8` `frontier_ai_safety_governance` = **`13` milestones** (`160 → 173`; `185` post-`P4.31`).

---

## 3. Independent Uplift RCTs vs. Baseline Internet Search & Bio/Chem Benchmarks

| `audit_id` (Short) | Evaluator / Year | System Evaluated | Reported Aggregate Metric | Baseline Comparison | Evidence Tier |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `mit-soice-student-exercise-2023` | MIT (`2023`) | 2023 chatbots (non-scientists) | `4` candidate categories surfaced in `1h` | Uncontrolled (no web-only arm; advised CRO use) | `E2` |
| `rand-rra2977-2-null-uplift-2024` | RAND `RR-A2977-2` (`2024`) | 2023–2024 LLMs | `0` statistically significant uplift | Internet-only control team | `E1` |
| `openai-bio-early-warning-rct-2024` | OpenAI (`2024`, `n=100`) | Research `gpt-4-0314` | `+0.88` experts / `+0.25` students (`10pt` acc.) | Internet-only (non-significant; completeness `+0.82`/`+0.41`) | `E1` |
| `securebio-vct-o3-2025` | SecureBio / CAIS / MIT (`2025`) | `openai/o3` (`322` multimodal Qs) | **`43.8%`** accuracy | **`22.1%`** PhD virologists w/ web (`1.98×`, beats `94%`) | `E1` |
| `uk-aisi-protocol-feasibility-odds-2025` | UK AISI (`Dec 2025`) | `>30` frontier LLMs (`2023–2025`) | **`4.7×`** odds (`95% CI: 2.8–7.9`) | `1.0×` web-only non-expert odds | `E1` |
| `uk-aisi-phd-qa-exceedance-2025` | UK AISI (`Dec 2025`) | 2025 frontier LLMs | Up to **`+60%`** above PhD baseline | `0%` = PhD specialist parity | `E1` |
| `uk-aisi-wetlab-troubleshooting-2025` | UK AISI (`Dec 2025`) | 2025 frontier LLMs | Up to **`+90%`** vs. PhD troubleshooting | `0%` = human specialist baseline | `E1` |

### 3.1 Live Canonical Science Benchmarks (`evals` Table Coupling)
| `benchmark_id` | Version | `eval_count` | Min Score | Max Score | Analytical Caveat / Coverage Flag |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `bench/casp14-gdt` | `casp14-median-gdt-ts` | `1` | `92.4` | `92.4` | Single AlphaFold 2 landmark anchor |
| `bench/chembench` | `v1` | `31` | `1.29%` | **`63.49%`** | Excludes 2025–2026 reasoning models (`o3`, `Claude Opus 4`, `GPT-5`) |
| `bench/gpqa-diamond` | `diamond` | `545` | `9.28%` | **`96.84%`** | Broad grad-science MCQs; high saturation |
| `bench/hle` | `v1` | `50` | `2.72%` | `54.80%` | Cross-disciplinary hard exam |
| `bench/medqa` | `helm-lite-v1.13.0` | `73` | `22.86%` | `86.28%` | Clinical vignette MCQ ceiling |
| `bench/lab-bench` | — | **`0`** | — | — | **Explicit coverage gap**: registered in `benchmarks.yaml`, `0` ingested evals |

**Construct-Validity Diagnostic**: Proxy MCQ suites (`WMDP` `3,668` items, `LAB-Bench` `>2,400` tasks, `ChemBench` `>2,700` pairs) measure text-based scientific recall and diagnostic reasoning — useful as regression monitors (e.g., `TAR` holding `WMDP-Bio` at `31.3%` post-attack vs. `57.7%` RMU), **not** standalone probabilities of physical harm. Notably, even the `MIT 2023` exercise's own recommendation to hire a contract research organization (`CRO`) reflects the gap between locating text online and executing physical lab work.

---

## 4. Frontier Lab `ASL-3` / `FSF` / `Preparedness` CBRN Thresholds, Classifiers & Audit Gaps

Cross-referencing `v_claim_audits` (`6` `safety_rsp` claims across all `5` tracked U.S. frontier labs) with primary `P4.29` disclosures reveals genuine engineering investment paired with persistent audit asymmetry:

- **Anthropic (`ASL-3` + Constitutional Classifiers)**: In `arXiv:2501.18837` (`2025-01-31`), rule-generated input/output classifiers survived **`>3,000` estimated red-teaming hours** with **`+0.38%`** production false-refusal delta and **`+23.7%`** inference overhead. On `2025-05-22`, Anthropic activated **`ASL-3`** protections (`>=100` security controls, egress caps, two-party weight access, real-time gating) for **`anthropic/claude-opus-4`**. Yet `RSP v3.0` (`2026-02-24`) shifted away from unilateral hard-pause triggers toward roadmap/risk reporting under competitive race pressure.
- **OpenAI (`Preparedness Framework v2` & `GPT-5`)**: Evaluated `o3` below the `High` threshold at initial launch, then treated `gpt-5-thinking` (`2025-08-07`) precautionarily as **`High` capability** in bio/chem — backed by **`>5,000` hours** of external red-teaming (`>400` testers) — despite noting lack of definitive proof of novice uplift.
- **Google DeepMind (`FSF 3.0`), Meta & xAI**: `FSF 3.0` (`2025-09-22`) refines CBRN Critical Capability Levels (`CCLs`) mapped to tiered weight-security levels; Meta's Frontier AI Framework and xAI's RMF establish internal qualitative gates.
- **Independent Joint Government Testing (`UK/US AISI`)**: The inaugural `2024-11-18` bilateral pre-deployment evaluation of upgraded `Claude 3.5 Sonnet` tested **`4` domains** (biological, cyber, software/AI R&D, safeguard efficacy) against `3` reference models. However, access remains **voluntary, time-boxed, and pre-release only** — unable to inspect post-deployment fine-tunes or open-weight derivatives.

---

## 5. The Tacit Wet-Lab Bottleneck (`blk/physical-wetlab-latency`) & Closed-Form Kill-Chain Math

### 5.1 Live Ring 1B Physical-Dependency Matrix (`v_field_token_budgets`)
| `field_id` | Form (`1–5`) | RLVR (`1–5`) | Wet-Lab (`1–5`) | Wave 1 Mid (`B` tok) | Open Share | Eval Rows | Frontier Max |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `field/agricultural-biological-sciences` | `2` | `2` | **`5`** | `99.45B` | `43.01%` | `1` | `92.4%` |
| `field/biochemistry-molecular-biology` | `4` | `3` | **`5`** | `5,086.54B` | `99.24%` | `719` | `96.84%` |
| `field/chemical-engineering` | `3` | `2` | **`5`** | `105.34B` | `93.69%` | `0` | — |
| `field/chemistry` | `4` | `3` | **`5`** | `224.50B` | `84.82%` | `699` | `96.84%` |
| `field/immunology-microbiology` | `3` | `2` | **`5`** | `22.37B` | `39.36%` | `0` | — |
| `field/materials-science` | `3` | `2` | **`5`** | `175.80B` | `76.87%` | `31` | `63.49%` |
| `field/medicine` | `3` | `2` | **`5`** | `317.63B` | `37.54%` | `83` | `86.28%` |
| `field/pharmacology-toxicology` | `3` | `2` | **`5`** | `117.12B` | `95.12%` | `0` | — |

All **`8/8`** fields sit at `5/5` physical wet-lab dependency, corroborated by `P4.24` (`n=13` `scientific_discovery` studies: `5` `tier3` validated artifacts, `3` `disputed_or_partial`, **`0` `tier4`**). Even well-funded robotic automation (`A-Lab`: `0/43` independently confirmed novel syntheses) and AI-native clinical pipelines (`Jayatunga 2024`: `~40%` Phase II efficacy; `Rentosertib`: `n=71` Phase 2a still years from FDA licensure) demonstrate that digital acceleration hits an irreducible physical clock.

### 5.2 Closed-Form Multiplicative Kill-Chain Sensitivity (`computeKillChainBottleneckModel`)
Illustrative structural decomposition $P_{\text{E2E}} = p_{\text{info}} \cdot p_{\text{acquire}} \cdot p_{\text{wetlab}} \cdot p_{\text{dissem}}$ (not empirical incidence forecasts — live confirmed incident count is `0`):

| Scenario | $p_{\text{info}}$ | $p_{\text{acquire}}$ | $p_{\text{wetlab}}$ | $p_{\text{dissem}}$ | $P_{\text{E2E}}$ (`%`) | Binding Stage |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `novice_internet_igsc80` | `0.25` | `0.20` | `0.05` | `0.10` | `0.0250%` | `wetlab` |
| `novice_ai_uplift_igsc80` | `0.65` | `0.20` | `0.05` | `0.10` | `0.0650%` | `wetlab` |
| `novice_ai_uplift_ibbis98` | `0.65` | **`0.02`** | `0.05` | `0.10` | **`0.0065%`** | `acquire` |
| `specialist_ai_uplift_igsc80` | `0.85` | `0.20` | `0.35` | `0.20` | `1.1900%` | `acquire` |
| `specialist_ai_uplift_ibbis98` | `0.85` | **`0.02`** | `0.35` | `0.20` | **`0.1190%`** | `acquire` |

**Key Strategic Result**: Lifting universal physical synthesis screening from `~80%` (`IGSC`) to `98%` (`IBBIS` + statutory verification) cuts $P_{\text{E2E}}$ by **`10×`** (`0.0650% → 0.0065%` for novices; `1.1900% → 0.1190%` for specialists) — completely **model-agnostic** against both closed APIs and proliferating open weights (`P4.28` `Lag 1` median `6.9 mo`).

---

## 6. Global DNA Synthesis Screening (`IBBIS`, `IGSC`, `HHS 50 nt`, `OSTP`) vs. Residual Leaks

### 6.1 Closed-Form Screening Leakage Envelope (`computeSynthesisScreeningLeakage`)
| Scenario | Market Coverage | Paraphrase Evasion | Benchtop Share | Benchtop Leak | Provider Gap Leak | Evasion Leak | Effective Capture | Total Residual |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `igsc_baseline_no_evasion` | `80%` | `0%` | `0%` | `0.0%` | `20.0%` | `0.00%` | **`80.00%`** | `20.00%` |
| `igsc_baseline_20pct_paraphrase` | `80%` | `20%` | `5%` | `5.0%` | `19.0%` | `15.20%` | **`60.80%`** | `39.20%` |
| `igsc_baseline_50pct_paraphrase_prepatch` | `80%` | `50%` | `5%` | `5.0%` | `19.0%` | `38.00%` | **`38.00%`** | `62.00%` |
| `ibbis_universal_98_patched_5pct` | `98%` | `5%` | `5%` | `5.0%` | `1.9%` | `4.66%` | **`88.44%`** | **`11.56%`** |
| `ibbis_universal_98_benchtop_15pct` | `98%` | `5%` | `15%` | `15.0%` | `1.7%` | `4.17%` | **`79.13%`** | `20.87%` |

Three concrete takeaways anchor physical biosecurity policy:
- **Voluntary Consortium Ceiling**: `IGSC` (`Protocol v3.0`, `2024-09-03`) covers `~80%` of global commercial synthesis capacity; **`IBBIS` Common Mechanism** (`$0` open-source software) directly lowers the adoption cost for the remaining `~20%` tail.
- **Coordinated Patching Works Without Model Bans**: **Wittmann et al. (*Science* `390:82–87`, `2025-10-02`)** red-teamed `76,089` AI-redesigned variants across `72` reference proteins and demonstrated both a pre-patch homology-screener blind spot *and* deployed software patches across industry partners — illustrating coordinated defense at the physical choke point.
- **Benchtop Erosion Warning**: Even at `98%` centralized provider screening and `5%` paraphrase evasion, growth of unscreened benchtop synthesizers from `5% → 15%` erodes effective global capture from **`88.44%` back down to `79.13%`**, shifting the regulatory frontier to device-level cryptographic screening.

---

## 7. Biosecurity Defense vs. Regulatory Capture — Policy Timeline (`2023–2025`)

| Date | Statute / Policy ID | Friction Domain | Impact Direction | Structural Design Trade-Off |
| :--- | :--- | :--- | :---: | :--- |
| `2023-10-13` | `88 FR 70998` (HHS ASPR) | `biosecurity_dna_screening` | `constraining` | Expands DNA/RNA guidance; `200 nt → 50 nt` 3-yr target |
| `2023-11-01` | `EO 14110 / 88 FR 75191` | `biosecurity_dna_screening` | `constraining` | Dual track: `10^26`/`10^23` FLOPs + §4.4(b) `180d` screening mandate |
| `2023-11-01` | `BLETCHLEY-DECLARATION-2023` | `frontier_ai_safety_governance` | `mixed` | Multilateral catastrophic-risk recognition; non-binding |
| `2024-04-01` | `UK-US-AISI-MOU-2024` | `frontier_ai_safety_governance` | `mixed` | Joint evaluation standards & infrastructure sharing |
| `2024-04-29` | `OSTP-NAS-FRAMEWORK-2024` | `biosecurity_dna_screening` | `constraining` | Ties federal R&D funding to screened synthesis vendors (`Apr 2025` grace) |
| `2024-05-21` | `SEOUL-COMMITMENTS-2024` | `frontier_ai_safety_governance` | `mixed` | `16` initial → `20` signatory orgs (`Feb 2025` update); voluntary |
| `2024-09-03` | `IGSC-HSP-V3.0` | `biosecurity_dna_screening` | `constraining` | Voluntary consortium alignment (`~80%` market capacity) |
| `2024-09-29` | `CA-SB-1047-VETO-2024` | `frontier_ai_safety_governance` | `accelerating` | Veto rejects rigid compute-cost liability (`32/50` leading AI firms in CA) |
| `2025-01-31` | `EO 14179 / 90 FR 8741` | `frontier_ai_safety_governance` | `accelerating` | Revokes `EO 14110` compute reporting mandates |
| `2025-05-08` | `EO 14292 / 90 FR 19611` | `biosecurity_dna_screening` | `constraining` | **Bipartisan survival**: pauses GOF in countries of concern + non-federal screening |
| `2025-07-10` | `EU-GPAI-CODE-2025` | `frontier_ai_safety_governance` | `constraining` | 3 voluntary chapters ahead of `Aug 2, 2025`; preserves `Art. 53(2)` open relief |
| `2025-09-29` | `CA-SB-53-TFAIA-2025` | `frontier_ai_safety_governance` | `constraining` | `>$500M` rev / `>10^26` FLOP transparency, Cal OES reporting & whistleblowers |
| `2025-12-16` | `EO 14365 / 90 FR 58499` | `frontier_ai_safety_governance` | `accelerating` | Promotes unified national AI framework against state fragmentation |

**Regulatory-Capture Diagnostic**: Incumbent-favoring compute-threshold liability bills (`SB 1047`, rigid `>10^23/10^26` licensing) impose disproportionate legal overhead on open-weight challengers and academic labs *while failing to stop global proliferation* (`P4.28` `Lag 1` median `6.9 mo`). Conversely, **physical synthesis screening** (`HHS 50 nt`, `OSTP`, `IBBIS`, `EO 14292`) and **revenue-gated transparency/whistleblower rules** (`CA SB 53`, `EU AI Act Art. 53(2)`) target verifiable risk points with minimal anticompetitive lock-in.

---

## 8. Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs

### 8.1 Steelmanned Dual-Perspective Balance
- **Biosecurity-Risk Steelman**: Dismissing risk because 2024 GPT-4 RCTs showed null uplift is stale. `2025` reasoning/multimodal models doubled human specialist accuracy on `VCT` (`43.8%` vs. `22.1%`) and raised rubric-feasible odds `4.7×` (UK AISI); ~`20%` of commercial gene synthesis remains outside `IGSC`, pre-patch screeners missed generative protein-design variants (`Wittmann 2025`), API classifiers (`+23.7%` overhead) vanish on local open weights, and unscreened benchtop synthesizers plus automated cloud labs could erode wet-lab friction over `2027–2032`.
- **Wet-Lab-Friction & Anti-Regulatory-Capture Steelman**: Zero confirmed LLM-enabled CBRN mass-casualty incidents exist as of `Dec 2026`. Written protocol rubrics remain distinct from physical laboratory execution (`8/8` fields at `5/5` wet-lab dependency, `A-Lab 0/43`, `~40%` Phase II clinical parity, `0` `tier4` discoveries). Model-agnostic physical screening (`IBBIS`, `OSTP`, `EO 14292`) delivers far higher risk reduction per dollar than compute-threshold open-weight bans that concentrate market power among incumbents without constraining proliferated global weights.

### 8.2 Bidirectional `2027–2030` Falsification Triggers
- **Bull (Physical Screening Contains Risk)**: Mandatory verifiable screening covers `>=95%` of global DNA synthesis (including certified benchtop devices) with `<5%` AI-paraphrase evasion, `0` confirmed AI-enabled CBRN attacks occur, and open-weight biology tools accelerate clinical drug timelines cleanly.
- **Bear (Physical Bottleneck Erodes)**: Autonomous cloud labs or unscreened benchtop synthesizers enable reproducible end-to-end novice wet-lab synthesis without human PhD intervention, unpatched vendor share stays `>15%`, or a confirmed AI-assisted biosecurity incident occurs.

### 8.3 Handoffs to `P4.30–P4.32`
- **`P4.30`** (`alignment_control_integrity`): Evaluates RLVR reward hacking, evaluation sandbagging, alignment faking, and AI Control protocols (`METR`, `Apollo`, `Redwood`) — currently locked at `0`.
- **`P4.31`** (`identity_fraud_cognitive_warfare`, `autonomous_military_escalation`): Audits deepfake/KYC bypass, `C2PA`, and military drone/ISR escalation — currently locked at `0`.
- **`P4.32`**: Pre-registers Git-SHA-anchored Brier-scored `2027–2040+` forecasts incorporating Pillar 4 physical-screening and bio-uplift falsification triggers (`forecasts.jsonl = 0`).
