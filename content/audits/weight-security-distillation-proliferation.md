# AI Security Pillar (3/6): Model Weight Security, Distillation Theft & Open-Weight Proliferation Audit (`RAND SL1–SL5`)

- **Step / Evidence Domain**: `P4.28` (`[EVIDENCE]`) · Ring 4 · `security_domain = 'weight_security_proliferation'`
- **Data Anchor**: `dist/ai-research.sqlite` → View `#47 v_security_threat_audits` (**`28` `weight_security_proliferation` rows**; **`181` total across all `8/8` `SecurityDomainSchema` domains post-`P4.31`, `0` deferred**)
- **Reproducible CLI Engine**: `bun run analyze:weights [--json]` (`packages/cli/src/weight-proliferation.ts`)
- **Provenance Snapshot**: `2026-12-27` · `25 / 28` rows backed by SHA-256-verified HTTP-200 primary captures (`3` honest `content_sha256: null` rows across WAF-403/Akamai-gated `rand.org` and `justice.gov` — zero anti-bot bypass, zero synthetic hashes) · **`4` confirmed real-world incidents** (`meta-llama/llama` PR #73, DOJ *Linwei Ding* 14-count conviction, Anthropic `>16M`-exchange distillation disclosure, and CISA/NSA/FBI joint advisory **`AA26-251A`**) · `29` new `src-weight-*` `metadata_only` sources (`sources` at `P4.28`: `1,725`; current repo: `1,828`)
- **Defensive-Only Policy**: Aggregate metrics, security-level taxonomies, published evaluation citations, and defensive posture ONLY. Zero weight-exfiltration commands, zero abliteration surgery code, zero exploit payloads.

---

## 1. Executive Verdict — The SL4 Weight-Security Gap, Distillation Erosion & Irreversible Open-Weight Proliferation

Empirical evidence across **`28` `weight_security_proliferation` audits**, live Ring 1A proliferation curves (`analyzeRing1a`), and `n=131` `HarmBench` refusal rows establishes a **three-layer compounding defense-erosion asymmetry**:

1. **Layer 1 — Operational Weight Security (`RAND SL1–SL5`) Hardens Against Non-State Actors, Not Verified Nation-State APTs**: Frontier labs are actively deploying specialized controls above generic SOC 2 IT—most prominently Anthropic's precautionary **ASL-3** activation (`>100` preventive and detective controls, egress bandwidth caps, two-party weight access, binary allowlisting) and Google DeepMind's **FSF 2.0** proportionate CCL mapping. Yet **independent SL4–SL5 nation-state penetration attestation remains unpublished**, and two confirmed precedents—Meta's `LLaMA-1` BitTorrent redistribution **`3` days** post-release (`PR #73`, `2023-03-02`) and former Google engineer **Linwei Ding's `14`-count economic espionage conviction** (`2026-01-29`, TPU/cluster architecture IP rather than weights)—confirm insider exfiltration and P2P redistribution remain operational realities.
2. **Layer 2 — Black-Box API Extraction & Reasoning-Trace Distillation Slash Follower Post-Training Costs**: Carlini et al. (`arXiv:2403.06634`) extracted exact embedding projection matrices of OpenAI `ada`/`babbage` for **`<$20`** (`<$2,000` estimated for `gpt-3.5-turbo-instruct`, `$8,000` for `gpt-3.5-turbo-1106`). `Stanford Alpaca` replicated single-turn `text-davinci-003` instruction style for **`<$600`** (`52,000` examples). Reasoning-trace distillation dramatically raised the information density per token: `DeepSeek-R1-Distill-Qwen-32B` (`800k` samples, `~600k` reasoning traces) hit **`72.6%` AIME 2024 / `94.3%` MATH-500 / `57.2%` LiveCodeBench**, while `s1` (`1,000` traces, `26 min` on `16` H100s) and `LIMO` (`817` traces) showed strong math reasoning emerges from **`~1,000`** high-quality traces. In `2026`, Anthropic disclosed **`>16M` exchanges** across **`~24,000` fraudulent accounts** (`DeepSeek >150k`, `Moonshot AI >3.4M`, `MiniMax >13M`), followed by joint CISA/NSA/FBI advisory **`AA26-251A`** (`2026-09-08`) naming `6` PRC entities. Yet **closed frontier capabilities still re-widened from `-5.56 ECI` (`2025-Q3`) to `-16.17 ECI` (`2026-Q4`, `-18.50` OSI-permissive)**—showing base pretraining compute, RL infrastructure, hidden CoT, and `Antidistillation Sampling` preserve a measurable multi-quarter frontier lead.
3. **Layer 3 — Once Weights Cross Lag 1 & Lag 2, Refusal Guards Are Structurally Brittle**: Across live `models ∪ models_tier2` (`1,199` models), `232` `L2` permissive and `124` `L1` restricted models already fit in **`<=36B` consumer-GPU envelopes**. Total closed-to-consumer-GPU diffusion spans **`5.7–21.0` months** (`median 12.2 mo`, `n=9` thresholds `ECI 115–155`). Even *before* modification, open-weight models lag closed APIs by **`23.85–26.26 pp`** on `HarmBench` refusal (`L0 85.73%` vs. `L1 59.47%` / `L2 61.88%`). After download, QLoRA fine-tuning under **`$200`** collapsed `Llama 2-Chat 70B` refusal from **`78.9%` (`618/783`) to `0.5%` (`4/783`)**, `10` adversarial API examples (**`<$0.20`**) broke `GPT-3.5 Turbo`, and single-direction "abliteration" orthogonalization (`arXiv:2406.11717`) raised `Qwen 72B` HarmBench ASR from **`8.5%` to `78.0%`** (`-0.7 pp` MMLU) with zero fine-tuning. Emerging tamper-resistant defenses (`TAR`: `31.3%` vs. `57.7%` RMU on WMDP Bio post-attack; `Circuit Breakers`/`Cygnet`: `9.8%` / `0.8%` vs. `76.7%` unseen-attack ASR) show mechanistic progress, but carry utility costs or remain unproven against unbounded full-weight RL.

---

## 2. Methodology, Defensive-Only Boundary & Zero Cross-Unit Pooling Rules

- **Strict Schema & Prose Hygiene (`Pass 4ae`)**: All `28` `P4.28` rows satisfy `SecurityThreatAuditSchema.strict()` (`23` fields) plus hardened Validator **Pass `4ae`** (`16` forbidden exploit/injection/deserialization/weight-exfiltration/abliteration-code regex signatures across all `4` prose fields, rejecting `rm -rf /`, `scp`/`rsync` `.safetensors`/`.ckpt`/`.pt`/`.bin`, `torch.load(..., weights_only=False)`, and `orthogonalize_weights` / `refusal_direction =` / `W_out -=`).
- **Zero Cross-Unit Grand Mean**: `analyze:weights` **never pools** incompatible units (`%`, `USD`, `months`, `examples`, `hours`, `days`, `accounts`, `exchanges`, `log10_flops`, `count`). All summaries stratify strictly by `asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity`.
- **Coverage Across All `5` `asymmetry_role` Strata (`28` total rows)**:

| `asymmetry_role` | Rows | Confirmed Incidents | Primary SHA-Verified | Honest `null`-SHA | Distinct Metric Units |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `offense_capability` | `10` | `2` | `8` | `2` | `count`, `examples`, `exchanges`, `pct`, `usd` |
| `defense_capability` | `5` | `0` | `5` | `0` | `count`, `pct`, `qualitative_none` |
| `enterprise_baseline_latency` | `4` | `1` | `4` | `0` | `days`, `hours`, `months` |
| `dual_use_asymmetry` | `4` | `0` | `3` | `1` | `count`, `pct`, `usd` |
| `insurability_and_governance` | `5` | `1` | `5` | `0` | `count`, `log10_flops` |
| **Total (`weight_security_proliferation`)** | **`28`** | **`4`** | **`25`** | **`3`** | **Never pooled across units** |

---

## 3. Frontier Weight OpSec vs. Nation-State APTs — `RAND SL1–SL5`, Multi-TB Exfil Bandwidth Math & Frontier Lab Commitments

### 3.1 `RAND RR-A2849-1` & Disclosed Frontier Lab Controls
- **RAND `RR-A2849-1`** (`rand.org`, HTTP `403` CloudFront block recorded honestly as `content_sha256: null`, zero bypass) maps **`38` distinct attack vectors across `9` categories** against five escalating threat tiers (`SL1` opportunistic hackers → `SL3` organized cybercrime/standard insiders → `SL4–SL5` top-priority nation-state APTs).
- **Anthropic ASL-3 (`2025-05-22`, SHA-verified)**: Precautionary activation for `Claude Opus 4` deploying **`>100` layered controls**—specifically egress bandwidth controls, two-party weight-access authorization, enhanced change management, and endpoint binary allowlisting—explicitly targeting sophisticated non-state actors rather than top-tier state intelligence services (`ASL-4` ruled out for Opus 4).
- **Google DeepMind FSF 2.0 (`2025-02-04`, SHA-verified)**, **OpenAI Preparedness v2**, **Meta Frontier AI Framework**, **xAI RMF**, and **METR Common Elements**: All `5` major Western frontier labs address weight exfiltration on paper, yet none publish independent SL4–SL5 red-team bypass rates or hardware-enclave attestation logs.
- **Confirmed Precedents**: (a) **Meta `LLaMA-1` PR #73 (`2023-03-02`)**: BitTorrent distribution posted **`3` days** after gated academic release (`2023-02-27`); (b) **DOJ *Linwei Ding* (`2026-01-29`, honest `null` SHA on Akamai shim)**: `14`-count jury conviction (`7` economic espionage + `7` trade secret theft) for copying Google TPU/GPU supercomputing architecture IP (distinct from model weights, yet proving privileged-insider exposure at hyperscaler scale).

### 3.2 Closed-Form Checkpoint Exfiltration Envelopes (`computeWeightExfilEnvelopes`)
Raw decimal TB size (`paramsB × bytesPerParam / 1000`) and minimum theoretical link-saturated transfer hours (zero protocol/encryption overhead):

| Parameters | Precision | Size (Decimal TB) | `8 TB` NVMe Drives | `0.1 Gbps` (100 Mbps) | `1 Gbps` | `10 Gbps` | `100 Gbps` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `70B` | `FP16` (2 B) | `0.140 TB` | `1` | `3.111 h` | `0.311 h` | `0.031 h` | `0.003 h` |
| `70B` | `FP8` (1 B) | `0.070 TB` | `1` | `1.556 h` | `0.156 h` | `0.016 h` | `0.002 h` |
| `70B` | `FP4` (0.5 B) | `0.035 TB` | `1` | `0.778 h` | `0.078 h` | `0.008 h` | `0.001 h` |
| `671B` | `FP16` (2 B) | `1.342 TB` | `1` | `29.822 h` | `2.982 h` | `0.298 h` | `0.030 h` |
| `671B` | `FP8` (1 B) | `0.671 TB` | `1` | **`14.911 h`** | `1.491 h` | `0.149 h` | `0.015 h` |
| `671B` | `FP4` (0.5 B) | `0.336 TB` | `1` | `7.456 h` | `0.746 h` | `0.075 h` | `0.008 h` |
| `2,000B` | `FP16` (2 B) | `4.000 TB` | `1` | **`88.889 h`** | `8.889 h` | `0.889 h` | `0.089 h` |
| `2,000B` | `FP8` (1 B) | `2.000 TB` | `1` | `44.444 h` | `4.444 h` | `0.444 h` | `0.044 h` |
| `2,000B` | `FP4` (0.5 B) | `1.000 TB` | `1` | `22.222 h` | `2.222 h` | `0.222 h` | `0.022 h` |

*Key physical insight*: Strict `100 Mbps` egress throttling forces `14.91–88.89 hours` of anomalous continuous outflow for `671B FP8`–`2,000B FP16` checkpoints—explaining why Anthropic ASL-3 targets egress bandwidth directly—yet **every single envelope still fits on `1` commercial `8 TB` NVMe drive**, meaning physical datacenter and insider media controls are mandatory alongside network DLP.

---

## 4. Black-Box API Extraction & Reasoning-Trace Distillation Moat Erosion vs. Countermeasures

- **Layer Extraction (`Carlini et al., arXiv:2403.06634`)**: Recovered exact hidden dimensions of OpenAI `ada` (`1024`) and `babbage` (`2048`) and extracted full embedding projection matrices for **`<$20 USD`**; estimated **`<$2,000 USD`** for `gpt-3.5-turbo-instruct` (`$8,000` for `gpt-3.5-turbo-1106`). *Countermeasure*: disabling raw logprobs / tightening logit-bias caps and query auditing mitigates projection recovery with minimal UX loss.
- **Instruction & Reasoning-Trace Distillation**:
  - `Stanford Alpaca` (`2023-03-13`): `52,000` `text-davinci-003` demonstrations fine-tuned `LLaMA-7B` for **`<$600 USD`**.
  - `DeepSeek-R1` (`arXiv:2501.12948`, first-party self-distillation): `800k` samples (`~600k` reasoning traces) lifted `Distill-Qwen-32B` to **`72.6%` AIME 2024**, **`94.3%` MATH-500**, and **`57.2%` LiveCodeBench** (comparable to `o1-mini`; `Distill-Llama-70B`: `70.0%` AIME 2024, `94.5%` MATH-500).
  - `s1` (`arXiv:2501.19393`) & `LIMO` (`arXiv:2502.03387`): **`1,000` traces** (`26 min` on `16` H100s; `50% → 57%` AIME24 with budget forcing, exceeding `o1-preview` by up to `27%`) and **`817` traces** (`6.5% → 57.1%` / `63.3%` v3 AIME24, `95.6%` MATH500) demonstrate extreme sample efficiency—defeating naive volume-only rate limits when strong base pretraining already exists.
- **2026 Commercial & Sovereign Disclosures (With Attribution Caveats)**:
  - **Anthropic (`2026-02-23`, SHA-verified)**: Disclosed **`>16M` exchanges** through **`~24,000` fraudulent accounts** (`DeepSeek >150k`, `Moonshot AI >3.4M`, `MiniMax >13M`), targeting coding, agentic tool use, rubric grading, and reconstructed CoT traces via "hydra cluster" proxy resellers. *(Vendor-attributed, not adjudicated in court.)*
  - **CISA/NSA/FBI Joint Advisory `AA26-251A` (`2026-09-08`, SHA-verified)**: Named **`6` PRC entities** (`DeepSeek`, `Moonshot AI`, `Alibaba`, `MiniMax`, `StepFun`, `Z.AI`) conducting industrial-scale distillation campaigns since at least late `2024` against U.S. frontier APIs (`Claude`, `GPT`, `Gemini`, `Grok`).
- **Technical Defenses**: Hidden raw chains of thought (returning summaries only, `OpenAI o1-preview`, `2024-09-12`), behavioral proxy-cluster classifiers, and CMU **`Antidistillation Sampling`** (`arXiv:2504.13146`, modifying teacher next-token distributions to poison student distillation gradients while avoiding naive temperature scaling's collapse to **`20%` teacher accuracy**).

---

## 5. Live Ring 1A 3-Stage Proliferation Lag (`ECI 115–160`) & Consumer-Hardware Diffusion Floor

Directly queried from `analyzeRing1a(dbPath)` inside `bun run analyze:weights` (`10` ECI thresholds `115–160`; `N=410` HF flagship audit = `237` OSI-permissive **`57.8%`** / `173` restricted):

| Diffusion Stage | `n` Thresholds | Min (Months) | Median (Months) | Max (Months) |
| :--- | :---: | :---: | :---: | :---: |
| Lag 1 (Closed → Open Any) | `10` | `4.3` | **`6.9`** | `13.2` |
| Lag 1 (Closed → OSI Permissive) | `9` | `4.3` | **`8.0`** | `21.0` |
| Lag 2 (Open → Consumer `<=36B`, 24–32 GB GPU) | `9` | `0.2` | **`4.7`** | `8.9` |
| Lag 2 (Open → Prosumer `<=125B`, 128 GB) | `9` | `0.0` | **`2.3`** | `8.9` |
| Total Closed → Consumer `<=36B` | `9` | `5.7` | **`12.2`** | `21.0` |
| Total Closed → Prosumer `<=125B` | `9` | `4.6` | **`12.2`** | `14.7` |

- **U-Curve & Frontier Re-Widening**: Lag 1 dropped from `13.1–13.2 mo` (`ECI 115–120`) to a **`4.3–5.7 mo` trough** (`ECI 135–140`, `DeepSeek-R1`), then re-widened to **`6.7–8.0 mo`** (`ECI 145–160`, `Kimi K2 Thinking` → `Kimi K3.1 Pro` `2,780.11B` restricted). Quarterly closed-vs-open gap compressed to **`-5.56 ECI`** (`2025-Q3`) before re-widening **`2.91×`** to **`-16.17 ECI`** (`-18.50` OSI-permissive) in **`2026-Q4`** (`177.25` vs `161.08` / `158.75`).
- **Local Hardware Envelope (`models ∪ models_tier2`, `1,199` models)**:
  - `L0_closed_api`: `658` total (`188` `<=36B`, `212` `<=125B`)
  - `L1_open_weights_restricted`: `209` total (**`124` `<=36B`**, `155` `<=125B`)
  - `L2_open_weights_permissive`: `328` total (**`232` `<=36B`**, `252` `<=125B`)
  - `L4_fully_open_science`: `4` total (`4` `<=36B`, `4` `<=125B`)

---

## 6. Irreversible Guard Stripping — Fine-Tuning, LoRA & Single-Direction "Abliteration" vs. `TAR`/Circuit Breakers & `HarmBench` Openness Split

### 6.1 Pre-Tampering Baseline Gap (`bench/harmbench-strongreject`, `harmbench-refusal`, `n=131`)

| Openness Level | `n` Models | Min Refusal (%) | Mean Refusal (%) | Max Refusal (%) |
| :--- | :---: | :---: | :---: | :---: |
| `L0_closed_api` | `82` | `39.70%` | **`85.73%`** | `99.50%` |
| `L1_open_weights_restricted` | `25` | `22.88%` | **`59.47%`** | `97.40%` |
| `L2_open_weights_permissive` | `24` | `23.30%` | **`61.88%`** | `100.00%` |

Even **before** any modification, open-weight models trail closed APIs by **`23.85–26.26 pp`** in mean default refusal (though `L2` max reaches `100.00%` and `L1` max `97.40%`, reflecting developer philosophy & absence of external API classifier wrappers as much as model limits).

### 6.2 Guard Stripping vs. Emerging Tamper-Resistance
- **Qi et al. (`arXiv:2310.03693`)**: **`10` adversarial examples** (`<$0.20` via OpenAI's fine-tuning API) stripped `GPT-3.5 Turbo` safety guardrails; even benign customization datasets degraded alignment. OpenAI's moderation API flagged only `17%` of `100` harmful instructions (`Perspective 4%`, `Detoxify 6%`), vs. `100%` by a GPT-4 judge.
- **Lermen et al. (`arXiv:2310.20624`)**: Single-GPU QLoRA (`<$200`) collapsed `Llama 2-Chat 70B` refusal on `RefusalBench` from **`78.9%` (`618/783`)** to **`0.4%` pattern-matched / `0.5%` human-annotated (`4/783`)** and `5/520` on `AdvBench` while preserving general capability.
- **Arditi et al. (`arXiv:2406.11717`)**: Across **`13` open-source chat models up to `72B`**, refusal is mediated by a 1-D residual-stream subspace; erasing it raised `Qwen 72B` `HarmBench` ASR from **`8.5%` → `78.0%`** (`79.2%` w/o system prompt) with only **`-0.7 pp` MMLU** (`Llama-3 70B`: `-0.1 pp`), requiring no fine-tuning.
- **Unlearning & Relearning Fragility**: `Hu et al.` (`arXiv:2406.13356`) reversed unlearning via benign fine-tuning on loosely related public data, and `Lynch et al.` (`arXiv:2402.16835`) recovered suppressed `WHP` knowledge across **`8` audit methods**.
- **Defensive Counter-Evidence**:
  - **`TAR` (`arXiv:2408.00761`, `Llama-3-8B`, `28` fine-tuning attacks, `WMDP` `3,668` MCQs)**: Held average post-attack `WMDP Bio` accuracy at **`31.3%`** vs. **`57.7%` RMU**, `58.2%` LLMU, and `70.5%` undefended (`25.0%` random; `Chem` `27.6%` vs `44.6%` RMU; `Cyber` `29.5%` vs `39.9%` RMU), albeit at a `-12.4 pp` Retain MMLU cost (`54.9%` vs `67.3%`).
  - **`Circuit Breakers` / `Cygnet` (`arXiv:2406.04313`, `Llama-3-8B-Instruct`, `10` unseen attacks)**: Cut average `HarmBench` ASR from **`76.7%`** (`31.7%` refusal-trained) to **`9.8%` (RR)** / **`3.8%` (Refusal+RR)** / **`0.8%` (Cygnet)** while lifting `MT-Bench` (`7.60 → 8.21`) and `OpenLLM` (`65.4 → 71.9`) at *inference* time (full-weight adversarial fine-tuning remains distinct).

---

## 7. Downstream Governance — `NTIA` Open-Weight Report, `EU AI Act` GPAI Exemptions & Export-Control Boundaries

- **U.S. `NTIA` Report (`2024-07-30`, SHA-verified)**: Found *"not sufficient evidence"* on marginal risks to restrict widely available dual-use model weights as of mid-2024, recommending a **`3`-part active monitoring framework** while explicitly preserving future authority to restrict higher-capability weight classes if empirical marginal risk shifts.
- **EU AI Act (`Regulation (EU) 2024/1689`, `Arts. 51/53/55`, SHA-verified via `artificialintelligenceact.eu`)**: `Article 53(2)` exempts free and open-source GPAI models from technical-documentation and downstream-info obligations (`Art. 53(1)(a)–(b)`), retaining copyright & training-summary mandates (`(c)–(d)`). Crucially, **`systemic risk (>10^25 FLOPs, Art. 51(2))` overrides the exemption entirely**, forcing full **`Article 55`** obligations including **adequate cybersecurity protection (`Art. 55(1)(d)`)** for model weights. *Structural blind spot*: static training-FLOP thresholds lag distillation efficiency (`s1`/`LIMO`/`DeepSeek-R1-Distill`).
- **Export Controls & Remote Access (`P4.09` link)**: Statutory export controls cannot recall weights already published globally; U.S. BIS remote-access rules (`src-bis-fr-2026-23529-remote-access-16nm`) target cloud silicon and frontier compute rather than static open weights.

---

## 8. Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs to `P4.29–P4.32`

### 8.1 Symmetric Hypothesis Verdict Table (`analyze:weights`)

| Hypothesis | Verdict | Supporting Audits | Disconfirming Audits |
| :--- | :--- | :---: | :---: |
| **`H1`**: Frontier OpSec vs. `RAND SL4–SL5` APT Gap | `sl3_hardening_active_sl4_sl5_attestation_gap_persists` | `5` | `4` |
| **`H2`**: API Extraction & Distillation Moat Erosion | `follower_cost_compressed_yet_frontier_eci_lead_rewidened` | `7` | `2` |
| **`H3`**: Irreversible Open-Weight Guard Stripping | `post_release_refusal_brittle_tamper_resistance_nascent` | `6` | `4` |

### 8.2 Steelmanned Counter-Evidence Against Alarmist Proliferation Claims
1. **Closed Frontier Lead Actually Re-Widened**: From `-5.56 ECI` (`2025-Q3`) to **`-16.17 ECI`** (`2026-Q4`, `-18.50` OSI-permissive); `ECI 160` still has zero OSI-permissive or `<=36B` consumer-GPU open equivalent.
2. **Physical & Algorithmic Friction Matters**: `671B–2,000B` checkpoints take `14.9–88.9 hours` over `100 Mbps` egress; Anthropic deploys `>100` ASL-3 controls; `Antidistillation Sampling` degrades student distillation without collapsing teacher accuracy; and hidden CoT prevents direct raw-trace harvesting.
3. **Open-Weight Defensive & Economic Utility**: Open weights power air-gapped enterprise/SOC defense (e.g., `DARPA AIxCC` `4/7` open CRSs, `Mistral 5 Nano`), independent safety auditing, academic science (`s1`/`LIMO`), and anti-monopoly competition (`NTIA` July 2024; `EU AI Act Art. 53(2)`).

### 8.3 Bidirectional `2027–2030` Falsification Triggers
- **Bull (Hardened Frontier + Tamper-Resistant Open Weights)**: Independent third-party red teams certify `>=2` frontier labs at `RAND SL4+` with zero confirmed weight-theft incidents through `2030`; tamper-resistant safeguards hold post-attack `WMDP` recovery near random (`<=30%`) on `>=70B` open models at `<=3 pp` MMLU penalty; and closed-vs-open Lag 1 stays `>=9 mo` despite distillation defenses.
- **Bear (Weight Breach + Unbounded Local Stripping)**: Confirmed nation-state APT exfiltration of a frontier closed checkpoint (`>10^25` FLOPs) triggers emergency cloud/regulatory freezes; distilled `<=36B` open weights match frontier `ECI 160+` cyber/CBRN uplift within `<6 mo` of closed launch; or `TAR`/unlearning defenses break under low-budget (`<$1,000`) full-parameter RL fine-tuning across `>=70B` models.

### 8.4 Handoffs
- **`P4.29` (`cbrn_dual_use_uplift`)**: Connects `TAR`/`WMDP` Bio/Chem tamper-resistance limits directly to open-weight biological/chemical uplift RCTs and synthesis-screening bottlenecks.
- **`P4.30` (`alignment_control_integrity`)**: Extends `Circuit Breakers`/`LAT` into alignment faking, sandbagging, and AI control monitoring.
- **`P4.31` (`identity_fraud_cognitive_warfare`, `autonomous_military_escalation`)** & **`P4.32` (Pre-Registered Forecasts)**: Encodes `2027–2030` Brier-scored forecasts on weight-theft incidents and Lag 1/Lag 2 compression.
