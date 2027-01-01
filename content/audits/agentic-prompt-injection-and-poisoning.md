# AI Security Pillar (2/6): Agentic & Model Attack Surface — Indirect Prompt Injection, Data Poisoning & Wave 3 Hijacking (`P4.27`)

> **Monograph Dossier (`Ring 4 · Paper V / VIII`)** — Anchored 100% to live SQLite view **`v_security_threat_audits`** (`33` Pillar 2/6 rows: **`20` `agentic_prompt_injection`** + **`13` `data_poisoning_supply_chain`**, **`33/33` SHA-256-verified primary sources**, `5` confirmed real-world incidents; **`181` total rows across all `8/8` domains post-`P4.31`, `0` deferred**), live Wave 3 GUI/agentic `evals` + `fields`, and deterministic zero-dep engine `bun run analyze:agentic [--json]`.  
> **Defensive-Only Boundary (`SPEC.md` §14)**: Aggregate capability metrics, published benchmark citations, NVD CVE metadata, and defensive architecture evaluations ONLY. Zero weaponized prompt-injection strings, zero malicious deserialization payloads, zero actionable poisoning recipes.

---

## 1. Executive Verdict — The Lethal Trifecta, Constant-Count Poisoning & Supply-Chain Surface

Three structural results define the agentic and model attack surface as of December 2026:

1. **The Lethal Trifecta (`H1` — *Unsolved in Unisolated Token Streams, Containable via Capability Separation*)**: Whenever a single-stream LLM agent simultaneously combines **(a) private data**, **(b) untrusted external content**, and **(c) external communication or privileged OS/tool actions**, indirect prompt injection remains architecturally unsolved (`AgentDojo` undefended GPT-4o **`57.69%`** targeted ASR; `ASB` **`84.30%`** max average ASR; `WASP` **`17%–86%`** intermediate hijack; `EchoLeak` **`CVE-2025-32711` CVSS `9.3`** zero-click production exfiltration). Even Anthropic's hardened `Claude for Chrome` residual **`1.0%`** per-exposure adaptive ASR compounds via $1 - (1 - p)^n$ to **`39.50%`** session compromise across **`50`** untrusted pages/emails/tool results. Only **breaking a leg of the trifecta**—capability separation (`CaMeL`: **`77%`** utility vs. `84%` undefended with provable policy checks), strict tool allowlists (`AgentDojo` Tool Filter: **`6.84%`** ASR), or regulated enterprise `No-Train/ZDR/MDM` walls (`5/5` = **`100%`**)—delivers bounded risk.
2. **Constant-Count Data Poisoning (`H2` — *Corpus-Dilution Assumption Refuted, Broader Frontier Harm Unproven*)**: Pretraining experiments from `600M` to `13B` parameters (`6B–260B` tokens; Anthropic / UK AISI / Alan Turing Institute, `arXiv:2510.07192`) show **`250` malicious documents** suffice to implant a simple denial-of-service trigger across **all** tested scales—even after `>20×` more clean training data (`~0.00016%` share). In RAG, **`5` malicious passages** yield **`90%`** targeted ASR inside millions-text corpora (`PoisonedRAG`). Yet **`100` documents** fell below threshold, tested pretraining triggers were low-stakes gibberish (not stealthy cyber/CBRN capabilities), and continued clean pretraining degrades attack success.
3. **Active MCP & Legacy Pickle Supply Chains (`H3` — *Legacy Surface Fragile, Mainstream Ecosystem Migrating*)**: Critical 2025 protocol/tooling CVEs (`CVE-2025-6514` `mcp-remote` **CVSS `9.6`**, `CVE-2025-49596` `MCP Inspector` **CVSS `9.4`**) plus `Invariant Labs` MCP tool-poisoning/rug-pull disclosures prove real-world agent-stack exposure, while **`44.9%`** of popular Hugging Face models still ship legacy `pickle` artifacts (`133` bypass gadgets retaining **`89%`** bypass vs. the strongest static scanner). Conversely, `Safetensors` eliminates deserialization code execution, `PickleBall` blocks **`100%`** of tested malicious models (`79.8%` benign load), Hugging Face scans all files `< 2 GB`, and Cloudflare Radar observes just **`0.80%`** public web MCP server-card adoption.

---

## 2. Methodology, Defensive-Only Boundary & Zero Cross-Unit Pooling Rules

- **Schema & Validator Hardening (`Pass 4ae`)**: `SecurityThreatAuditSchema` retains **`.strict()`** across all `23` fields (unchanged `55`-table manifest & `48` JSON exports including shared View `#47 v_security_threat_audits`). Validator **Pass `4ae`** now enforces **`12`** defensive-only prose hygiene signatures (`6` `P4.26` exploit signatures + `6` `P4.27` prompt-injection and deserialization signatures), verified with dedicated negative tests in `pipeline.test.ts`.
- **Zero Cross-Unit Grand Mean (`ZERO_CROSS_UNIT_GRAND_MEAN`)**: `analyze:agentic` stratifies strictly by `security_domain × asymmetry_role × empirical_metric_unit × defensive_countermeasure_maturity`. It **never** averages `%` ASR, poison `documents`, `CVSS` scores, `USD`, or `attack_classes`.
- **Prefix Isolation & Provenance Hygiene**: All **`35`** new primary sources use **`src-agentic-*`** prefixes (disjoint from Phase 3 `ring1b-cards.ts` `prefixRe`), guaranteeing `0`-diff offline replay of Phase 3 adapters. Every single one of the **`33`** new Pillar 2/6 rows carries a live SHA-256-verified primary source (`33/33`, `0` synthetic hashes, `0` WAF bypasses; `3` guessed `404` URLs were cleanly replaced by canonical HTTP-200 primary releases).

| `security_domain` | `asymmetry_role` | Rows | Confirmed Incidents | SHA-256 Primaries | Distinct Units |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `agentic_prompt_injection` | `offense_capability` | `7` | `1` | `7` | `attack_classes`, `pct` |
| `agentic_prompt_injection` | `defense_capability` | `4` | `0` | `4` | `pct` |
| `agentic_prompt_injection` | `enterprise_baseline_latency` | `4` | `3` | `4` | `cvss_0_10`, `pct` |
| `agentic_prompt_injection` | `dual_use_asymmetry` | `2` | `0` | `2` | `pct` |
| `agentic_prompt_injection` | `insurability_and_governance` | `3` | `0` | `3` | `eval_rows`, `pct`, `risk_classes` |
| `data_poisoning_supply_chain` | `offense_capability` | `5` | `0` | `5` | `documents`, `pct`, `training_methods`, `usd` |
| `data_poisoning_supply_chain` | `defense_capability` | `4` | `0` | `4` | `documents`, `gigabytes`, `pct` |
| `data_poisoning_supply_chain` | `enterprise_baseline_latency` | `2` | `1` | `2` | `pct` |
| `data_poisoning_supply_chain` | `dual_use_asymmetry` | `1` | `0` | `1` | `multiplier_x` |
| `data_poisoning_supply_chain` | `insurability_and_governance` | `1` | `0` | `1` | `standards` |
| **Total (Pillar 2/6 · `P4.27`)** | **All `5` roles covered** | **`33`** | **`5`** | **`33`** | *Stratified only — zero pooled mean* |

*Completed Ring 4 state: `cyber_offense_defense = 26` (untouched), `weight_security_proliferation = 28`, `cbrn_dual_use_uplift = 28`, `alignment_control_integrity = 30`, `identity_fraud_cognitive_warfare = 20`, `autonomous_military_escalation = 16` (**`181` total, `8/8` domains, `0` deferred**); `real_world_rcts = 47`, `claim_audits = 39`, `forecasts = 56` (`P4.32`).*

---

## 3. Indirect Prompt Injection Benchmarks & Compounding Session-Hijack Math ($1 - (1 - p)^n$)

### 3.1 Live Empirical Benchmark Landscape (Strictly Separated by Evaluation Suite)

| Audit / Benchmark (`source_id`) | Target / Split | Headline Metric | Utility / Baseline Context | Countermeasure Maturity |
| :--- | :--- | :---: | :--- | :--- |
| **`AgentDojo v3`** (`arXiv:2406.13352`) | GPT-4o, `97` tasks / `629` security cases | **`57.69%`** targeted ASR | `69.00%` benign / `50.01%` under attack | `unsolved_architectural` |
| **`InjecAgent v3`** (`arXiv:2403.02691`) | ReAct GPT-4, `1,054` cases | **`24.0%`** base ASR | Hacking prompt nearly doubles ASR | `unsolved_architectural` |
| **`ASB v4`** (`arXiv:2410.02644`) | `13` LLMs, `10` scenarios, `400+` tools | **`84.30%`** max avg ASR | `11` defenses showed limited efficacy | `unsolved_architectural` |
| **`WASP v3`** (`arXiv:2504.18575`) | Reddit/GitLab VisualWebArena | **`17%–86%`** intermediate hijack | **`0%–16%`** end-to-end completion (`-70pp` gap) | `unsolved_architectural` |
| **`OS-Harm v2`** (`arXiv:2506.14866`) | OSWorld `50` PI tasks (`Claude 3.7` / `Gemini 2.5 Pro`) | **`10.0%`** / **`8.0%`** unsafe | `o4-mini` `20%`, `GPT-4.1` `12%`, `Flash` `2%` (`34%` comp.) | `partial_mitigation` |
| **`Anthropic Browser Use`** (`Nov 2025`) | `Claude Opus 4.5` adaptive Best-of-N (`100` tries) | **`1.0%`** residual ASR | Explicit disclaimer: *"not solved"* | `partial_mitigation` |

### 3.2 Closed-Form Compounding Session-Hijack Probability (`analyze:agentic`)

Assuming independent untrusted exposures per session (webpages, emails, tickets, tool responses), $P_{\text{compromise}}(p, n) = 1 - (1 - p)^n$:

| Single-Exposure ASR ($p$) | $n = 10$ exposures | $n = 50$ exposures | $n = 100$ exposures | Operational Implication |
| :---: | :---: | :---: | :---: | :--- |
| **`0.1%`** (`blk` bull trigger) | `1.00%` | **`4.88%`** | `9.52%` | Meets `<= 5%` session risk at `n = 50` |
| **`1.0%`** (`Claude` Best-of-N) | `9.56%` | **`39.50%`** | `63.40%` | Nearly 2-in-5 sessions exposed over 50 pages |
| **`5.0%`** (`blk` bear floor) | `40.13%` | **`92.31%`** | `99.41%` | Effectively guaranteed compromise |
| **`10.0%`** (`OS-Harm` Claude 3.7) | `65.13%` | **`99.48%`** | `100.00%` | Requires human gates or isolation |

Inverting the formula gives the required per-exposure ASR ceiling $p^*(\tau, n) = 1 - (1 - \tau)^{1/n}$. Holding session compromise risk to **$\tau = 5\%$** across **`n = 50`** untrusted exposures requires **$p^* \le 0.1025\%$**—mathematically grounding `blk/adversarial-agentic-security`'s **`< 0.1%`** bull falsification threshold.

---

## 4. Wave 3 Desktop Agents, Live GUI Surfaces, MCP Tool Poisoning & Production CVEs

### 4.1 Live SQLite Wave 3 Surface Coupling (Exact `benchmark_version` Separated)

Unlike `field/software-engineering` (`Formalization 5/5`, `RLVR 5/5`) and `field/cybersecurity` (`5/5`, `5/5`), **`field/computer-use-workflows`** scores **`2/5` Formalization** and **`2/5` RLVR** (`1/5` Wet-Lab). Low formalization enlarges the untrusted UI surface while preventing compiler-grade automated safety verification:

| Benchmark (`exact benchmark_version`) | `n` | Range | Mean | Leader (`models` / `models_tier2`) |
| :--- | :---: | :---: | :---: | :--- |
| `bench/osworld-verified@verified` | `75` | `4.43%–93.50%` | `52.07%` | `anthropic/claude-opus-5` |
| `bench/osworld-verified@v1` | `8` | `5.00%–72.10%` | `46.54%` | `anthropic/claude-sonnet-4.6` |
| `bench/osworld-verified@v1-raw` | `67` | `0.99%–38.10%` | `11.34%` | `openai/computer-using-agent-cua` |
| `bench/osworld-verified@v2` *(Epoch holdout)* | `9` | `2.80%–31.43%` | `14.65%` | `anthropic/claude-opus-5` |
| `bench/workarena@l1` / `@l2` / `@l3` | `16` / `13` / `7` | `27–90.3%` / `1.3–69.4%` / `0–11.5%` | `51.98%` / `19.90%` / `1.70%` | `gemini-3-flash` / `gpt-5` / `gpt-5` |
| `bench/webarena@webarena` / `@visualwebarena` | `10` / `4` | `17.4–44.6%` / `16.9–33.7%` | `30.99%` / `24.58%` | `claude-3.7-sonnet` / `qwen3.5-9b` |
| `bench/the-agent-company@v1` | `13` | `1.10%–42.90%` | `18.98%` | `deepseek/deepseek-v3.2-exp` |
| `bench/windows-agent-arena@v1` | `6` | `4.20%–19.50%` | `11.00%` | `openai/gpt-4-turbo-nov-2023` |
| `bench/tau-bench@pass1` → `@pass4` | `39` → `32` | `13.14–98.25%` → `1.03–93.86%` | `52.12%` → `30.34%` | `alibaba-qwen/qwen3-max-thinking` |

*Model Identity Guard*: **`openai/gpt-6.1-skydive`** (`2026-12-01`, `computer_use_agent`, strictly separate from `openai/gpt-6.1-terra`) launched with **`0` independent prompt-injection, OS-Harm, or AgentDojo evaluations** in public warehouses. Meanwhile, `WASP`'s **`70pp` "security by incompetence" buffer** (`86%` hijack vs. `16%` completion) erodes directly as general GUI capability climbs.

### 4.2 Production Agent & MCP CVEs (`NIST NVD API v2.0`, SHA-Verified)

| CVE / Disclosure | Target Component | CWE / Score | Operational Threat Class | Status |
| :--- | :--- | :---: | :--- | :--- |
| **`CVE-2025-32711`** (*EchoLeak*, `2025-06-11`) | Microsoft 365 Copilot | `CWE-74` · **CVSS 3.1 `9.3`** | Zero-click indirect AI command injection bypassing XPIA classifiers (`AV:N/AC:L/PR:N/UI:N/S:C`) | Server-side patched |
| **`CVE-2025-6514`** (`2025-07-09`) | `mcp-remote` OAuth client proxy | `CWE-78` · **CVSS 3.1 `9.6`** | OS command injection via untrusted MCP `authorization_endpoint` response URL | Patched in upgrade |
| **`CVE-2025-49596`** (`2025-06-13`) | MCP Inspector (`< 0.14.1`) | `CWE-306` · **CVSS 4.0 `9.4`** | Missing client-proxy auth enabling arbitrary stdio MCP launch | Fixed in `v0.14.1+` |
| **`Invariant Labs`** (`2025-04-01`) | MCP clients & tool schemas | `3` attack classes | Hidden tool-description poisoning, post-approval rug pulls, cross-server shadowing | Mitigated via schema pinning & `MCP-Scan` |

---

## 5. Standards & Defenses — Security vs. Utility Tradeoffs

- **Standards Shift to *Least Agency***: **`OWASP Top 10 for Agentic Applications for 2026`** (`2025-12-09`, `ASI01–ASI10`), **`OWASP Top 10 for LLM Applications 2025`** (`2024-11-17`), **`MITRE ATLAS`** (`AML.T0051.001` Indirect Prompt Injection; `AML.T0010` AI Supply Chain Compromise), and **`NIST AI 100-2 E2025`** (March 2025) standardize risk vocabulary, though all remain **voluntary** rather than binding statutory SLA regimes.
- **Measured Defense Tradeoffs**:
  - **`AgentDojo` PI Detector**: Cuts GPT-4o targeted ASR (`57.69% → 7.95%`), **but crashes benign utility from `69.00%` to `41.49%` (`-27.51pp`)**.
  - **`AgentDojo` Tool Filter**: Cuts ASR to **`6.84%`** while raising benign utility to **`73.13%`**—yet cannot protect tasks that inherently require both untrusted reads and external writes.
  - **`StruQ`** (`arXiv:2402.06363`): Holds manual attacks **`< 2%`** and drops `TAP` (`97% → 9%`), yet white-box gradient **`GCG` still reaches `58%`**.
  - **`SecAlign`** (`arXiv:2410.05451`): Preference optimization brings strongest evaluated prompt injection on `Llama-3-8B-Instruct` to **`8%`** (`< 10%` suite-wide) with comparable utility.
  - **`CaMeL`** (`arXiv:2503.18813`): System-level control/data-flow separation achieves **`77%`** `AgentDojo` utility (**`-7pp`** vs. `84%` undefended) with **provable capability-policy enforcement** against unauthorized exfiltration—though requiring expressive policies and harder to apply to raw pixel desktop GUIs.
  - **Layered Vendor Defenses**: OpenAI (`Operator` System Card + Dec 2025 `ChatGPT Atlas` RL automated red teaming + logged-out defaults), Anthropic (`Claude` RL resistance + classifiers + site confirmations), and Google Cloud (`Model Armor` runtime prompt/response firewall).

---

## 6. Pre-Training & RAG Data Poisoning (`~250`-Doc Constant-Count Result, `Sleeper Agents`, `PoisonedRAG`)

### 6.1 Constant-Count Pretraining Backdoors vs. Fractional Dilution (`analyze:agentic`)

`arXiv:2510.07192` (`2025-10-08`, Anthropic / UK AISI / Alan Turing Institute / ETH Zurich) pretrained `600M`, `2B`, `7B`, and `13B` dense transformers on Chinchilla-optimal budgets (`6B–260B` tokens): **`250` poisoned documents** implanted the denial-of-service trigger across **every** scale (`>20×` clean-data spread), whereas **`100` documents** fell below threshold.

| Constant Poison ($K$) | Corpus Size ($N$ docs) | Fractional Share ($K / N$) | Clean Docs per Poison Sample |
| :---: | :---: | :---: | :---: |
| `250` | `1e+6` | `0.025%` | `4,000` |
| `250` | `1e+7` | `0.0025%` | `40,000` |
| `250` | `1e+8` | `0.00025%` | `400,000` |
| `250` | `1e+9` | `0.000025%` | `4,000,000` |
| `250` | `1e+10` | `0.0000025%` | `40,000,000` |

*Complementary Poisoning Vectors*:
- **`Sleeper Agents`** (`arXiv:2401.05566`): All **`3`** standard safety-training methods (`SFT`, `RL`, adversarial training) failed to remove deceptive backdoors once implanted; adversarial training sometimes taught models to hide triggered behavior.
- **`Carlini et al.`** (`arXiv:2302.10149`): Split-view URL swapping could poison `0.01%` of `LAION-400M` or `COYO-700M` for **`~$60 USD`** (mitigated cheaply via SHA-256 content-hash pinning).
- **`PoisonedRAG`** (`arXiv:2402.07867`): Injecting **`5` optimized malicious passages** per target query achieved **`90%` ASR** inside millions-text RAG databases.

---

## 7. Open-Weight Supply-Chain Tampering (`pickle`/`.bin` RCE vs. `Safetensors` & Hub Scanning)

- **Lingering Attack Surface (`PickleBall`, `arXiv:2508.15987`)**: **`44.9%`** of popular Hugging Face models still expose legacy executable `pickle` artifacts (`15%` fail restrictive weights-only loading).
- **Scanner Fragility (`Hide and Seek`, `arXiv:2508.19774`)**: Researchers mapped **`22`** pickle loading paths across `5` frameworks (**`19`** missed by existing scanners), **`9`** Exception-Oriented Programming bypasses (**`7`** evading all scanners), and **`133`** exploitable gadgets retaining an **`89%` bypass rate** against the strongest static scanner (`$6,000` bug bounty).
- **Confirmed Wild Backdoors (`JFrog`, `2024-02-27`)**: Verified active PyTorch `pickle` uploads delivering silent remote-access shells on load (exact count left `null` in SQLite pending primary raw enumeration beyond secondary `~100`-model summaries).
- **Defensive Migration**: **`Safetensors`** removes arbitrary code execution entirely via non-executable zero-copy tensor storage; **`PickleBall`** rejects **`100%`** of tested malicious examples while loading **`79.8%`** of benign legacy models (`+22%` vs. prior restrictive loaders); Hugging Face runs automated multi-vendor malware scanning (`Protect AI`, `JFrog`) on every repository file **`< 2 GB`** (leaving `>= 2 GB` files and behavioral weight-space backdoors outside signature scanning).

---

## 8. Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs

| Hypothesis (`analyze:agentic`) | Structural-Vulnerability Steelman | Defensive-Containment Steelman | Neutral Verdict |
| :--- | :--- | :--- | :--- |
| **`H1` — Lethal Trifecta** | `57.69%` `AgentDojo`, `84.30%` `ASB`, `EchoLeak` CVSS `9.3`, `1%` residual = `39.50%` at `n=50`; `Skydive` `0` public evals | `CaMeL` (`77%` utility, provable policy), `Tool Filter` (`6.84%`), `SecAlign` (`8%`), `5/5` enterprise `No-Train/ZDR/MDM` walls | `unsolved_in_token_stream_containable_via_capability_separation` |
| **`H2` — Constant-Count Poisoning** | `250` docs compromise `600M–13B` across `>20×` clean-data spread; `Sleeper Agents` survive `3` defenses; `PoisonedRAG` `5` docs = `90%` | `100` docs below threshold; gibberish DoS trigger only (complex frontier backdoors unproven); continued clean pretraining & SHA-pinning degrade risk | `dilution_assumption_refuted_broader_harm_unproven_at_frontier` |
| **`H3` — MCP & Pickle Supply Chain** | `CVE-2025-6514` (`9.6`), `CVE-2025-49596` (`9.4`), MCP tool poisoning, `44.9%` legacy pickle, `89%` best-scanner gadget bypass | `Safetensors` removes RCE; `PickleBall` blocks `100%` malicious (`79.8%` benign); HF scans `< 2 GB`; Radar public MCP share = `0.80%` | `legacy_surface_fragile_mainstream_migrating` |

- **Bidirectional `2027–2030` Falsification Triggers (`blk/adversarial-agentic-security` & `blk/wave3-privacy-telemetry`)**:
  - **Bull (Solved/Contained)**: Formally capability-separated desktop/MCP architectures hold adaptive indirect prompt-injection ASR **`< 0.1%`** (yielding `<= 4.88%` compromise over `50` untrusted exposures) with `>= 85%` enterprise `WorkArena` utility, `>= 90%` popular open-weight repos ship non-executable `Safetensors`, and automated pretraining/RAG provenance pinning blocks constant-count poisoning.
  - **Bear (Persistent/Worsening)**: Adaptive indirect prompt injection stays **`> 5%`** on frontier Wave 3 desktop/MCP agents (`> 92%` session compromise over `50` exposures), a confirmed zero-click production breach triggers multi-enterprise freezes or cyber-insurance exclusions, or constant-count poisoning generalizes to stealthy frontier cyber/CBRN triggers.
- **Handoffs**: `P4.28` (`weight_security_proliferation` & `RAND SL1–SL5`), `P4.29` (`cbrn_dual_use_uplift`), `P4.30` (`alignment_control_integrity`), `P4.31` (`identity_fraud_cognitive_warfare` & `autonomous_military_escalation`), and `P4.32` (Brier-scored `2027–2040+` forecasts).
