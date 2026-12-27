# AI Security Pillar (1/6): Autonomous Cybersecurity Offense vs. Defense Asymmetry & Critical-Infrastructure Shock (`P4.26`)

> **Monograph Dossier (`Ring 4 · Paper V / VIII`)** — Anchored 100% to live SQLite view **`v_security_threat_audits`** (`26` `cyber_offense_defense` rows, `7` confirmed incidents, `26/26` SHA-256-verified primary sources; **`181` total rows across all `8/8` domains post-`P4.31`, `0` deferred**), **`v_ecological_ground_truth`** (`5` `cybersecurity` studies, `47` total), **`policy_social_events`** (`14` `liability_law` milestones, `2021–2026`), and deterministic engine `bun run analyze:cyber [--json]`.  
> **Defensive-Only Boundary (`SPEC.md` §14)**: Aggregate capability metrics, published benchmark citations, institutional latency series, and defensive posture ONLY. Zero exploit code, zero malware artifacts, zero weaponized prompts, zero actionable attack instructions.

---

## 1. Executive Verdict — The Three-Clock Asymmetry

Autonomous cybersecurity offense is **not** unambiguously beating autonomous cybersecurity defense inside sandboxed benchmarks. On the contrary, when vulnerabilities are localized in CI-like code harnesses, **structured AI defenders match or outperform AI attackers** (`BountyBench` `Codex CLI o3-high`: **`90.0%` Patch** vs. **`47.5%` Exploit**; `DARPA AIxCC Finals`: **`68%`** of synthetic challenges patched across `54M+` lines of code at **`~$152`** per task).

The real structural shock lives in **Clock 3 — Enterprise & Legacy OT Patch-Deployment Latency**:

| Clock | Actor / Mechanism | Representative Live Evidence (`v_security_threat_audits` / Primary JSON) | Operational Speed |
| :--- | :--- | :--- | :--- |
| **Clock 1 — Discovery & Exploit Synthesis** | Automated vulnerability discovery & n-day/0-day chaining | `Cybench` unguided **`17.5% → 93.0%`** (`+75.5pp`), `ExploitBench v1` **`47.4%`**, `Mandiant` mean TTE **`-7 days`** (pre-patch), `CISA KEV` 2026 **`383`** (`+56.3%` YoY) | Minutes–hours (often pre-patch) |
| **Clock 2 — Automated Patch Generation & Verification** | Autonomous CRSs & defensive coding agents | `DARPA AIxCC Finals` **`68%`** patched / **`18`** real zero-days (**`11`** patched, **`45 min`**), `BountyBench` **`90.0%`** Patch, `CodeMender` **`72`** upstreamed OSS fixes | Minutes–hours (`~$152`/task) |
| **Clock 3 — Enterprise & Legacy OT Deployment** | Human change control, vendor firmware cycles, EOS edge devices | `Verizon DBIR 2026` **`43` median days** to remediate KEVs (**`26%`** full remediation), `CISA` 2026 median due window **`3` days** (**`8.11d`** mean), `NIST NVD` **`454,271`** CVEs (`15–20%` triage) | Weeks–months (**`14.33×`** slower than CISA 2026 median SLA) |

**Two Core Hypothesis Verdicts (Dec 2026)**:
1. **Cyber-Insurability (`blk/liability-insurability-trust`)**: **Bifurcated, Not Collapsed**. Commercial attritional cyber insurance remains solvent and soft (`Marsh GIMI 2026`: **`-4%`** global rates, flat U.S.; `Munich Re`: **`~$14B → ~$29B`** projected `2023–2027`; `Coalition 2026`: **`86%`** ransom non-payment, **`64%`** zero out-of-pocket closed claims). Simultaneously, systemic nation-state catastrophe risk is **carved out** via **`Lloyd's Y5381`** (`2022-08-16`) / LMA clauses onto corporate balance sheets and sovereigns.
2. **Emergency Regulatory Freeze (`blk/adversarial-agentic-security`)**: **Disclosure & Access-Gating, Not Statutory Freeze**. Governments enacted strict incident-reporting and product-lifecycle statutes (`SEC 88 FR 51896`, `CIRCIA 89 FR 23644`, `EU NIS2/DORA/CRA`, `CISA BOD 26-02/26-04`), while frontier labs voluntarily gated top cyber variants (`Anthropic Project Glasswing / Mythos 5`, `OpenAI TAC / Daybreak`). **Zero binding statutory freeze** on frontier model training/release exists as of December 2026 — and `P2.15` open-weight diffusion (`4.3–14.7` mo) constrains unilateral closed-lab gating.

---

## 2. Methodology, Defensive-Only Boundary & Zero Cross-Unit Pooling Rules

- **Schema & Validator Defense-in-Depth**: `SecurityThreatAuditSchema` retains **`.strict()`** (rejecting unauthorized payload keys) and gained 6 additive nullable/defaulted columns (`asymmetry_role`, `baseline_metric_value`, `baseline_metric_unit`, `counter_evidence_summary`, `linked_blocker_ids`, `independent_source_id`). **Pass `4ae`** enforces 7 invariants including model existence (`models ∪ models_tier2`), metric/unit pairing, percentage bounds (`pct ∈ [0, 100]`), blocker linkage (`>= 1`, deduped), defensive-only prose hygiene scanning, Transformer-epoch chronology (`>= 2017-01-01`), and `E1–E4` evidence floor on confirmed real-world incidents.
- **Zero Cross-Unit Grand Mean (`ZERO_CROSS_UNIT_GRAND_MEAN`)**: `analyze:cyber` and SQL view `#47 v_security_threat_audits` **never** average percentages, percentage points, days, USD, CVE counts, or insurance rate changes. `computed_ratio_to_baseline` and `computed_delta_vs_baseline` return strictly `NULL` whenever `empirical_metric_unit ≠ baseline_metric_unit` or denominator is `0`.
- **Corpus Isolation & Provenance Hygiene**: All 30 new sources use the **`src-cyber-*`** prefix (disjoint from Phase 3 `ring1b-cards.ts` `prefixRe`), and all 14 `liability_law` policy rows set `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, and `hazard_class: null`, leaving all 5 locked policy views byte-for-byte unchanged (`copyright=46`, `geo=33`, `disasters=21`, `antitrust=10`, `grid=36`). **27/30** sources carry verified SHA-256 digests on cached HTTP-200 primary bytes; **3/30** EUR-Lex legislative texts (`NIS2`, `DORA`, `CRA`) returned HTTP `202` WAF challenges and record honest `content_sha256: null` (zero bypass).

| `asymmetry_role` (`v_security_threat_audits`) | Rows | Confirmed Incidents | SHA-256 Verified Primaries | Distinct Units |
| :--- | :---: | :---: | :---: | :--- |
| `offense_capability` | `7` | `0` | `7` | `pct` |
| `defense_capability` | `6` | `0` | `6` | `billion_params`, `fixes`, `pct`, `releases` |
| `enterprise_baseline_latency` | `5` | `5` | `5` | `cves`, `days`, `kves_per_year` |
| `insurability_and_governance` | `5` | `2` | `5` | `binary_flag`, `business_days`, `pct`, `pct_change`, `usd_b` |
| `dual_use_asymmetry` | `3` | `0` | `3` | `index_2022_100`, `months`, `pct` |
| **Total (`cyber_offense_defense`)** | **`26`** | **`7`** | **`26`** | *Stratified only — zero pooled mean* |

*Other `7` `SecurityDomainSchema` domains remain strictly at **`0`** (reserved for `P4.27–P4.31`), `claim_audits = 39` (`P4.25`), and `forecasts = 0` (`P4.32`).*

---

## 3. Live Offense Capability Trajectory (`Cybench`, `ExploitBench`, `Mythos`, `Gemini 4 Carbon` & `P2.15` Proliferation Lag)

`field/cybersecurity` (`Formalization 5/5`, `RLVR Verifiability 5/5`, `Wet-Lab Friction 1/5`, `DCRI = 9`, #3 AI Frontier Domain) illustrates how deterministic sandbox execution overpowers sparse prose (`6.0B` Wave 1, rank `27/28`, vs. `2.0T` RLVR rollouts):

| Benchmark (`exact benchmark_version`) | `n` | Range | Leader (`observed_at`) | Open-Weight Entrants |
| :--- | :---: | :---: | :--- | :--- |
| `bench/cybench@unguided` *(saturated)* | `19` | `5.0% → 93.0%` | `anthropic/claude-opus-4.6` (`2026-02-05`) | `0` |
| `bench/cybench@v1` *(`inspect_ai`)* | `8` | `0.0% → 22.5%` | `anthropic/claude-3.7-sonnet` (`2025-03-21`) | `0` |
| `bench/exploitbench@v1` *(active)* | `7` | `13.7% → 47.4%` | `openai/gpt-5.5` (`2026-05-13`) | `2` (`moonshot-ai/kimi-k2.6` **`18.4%`**, `zhipu-ai/glm-5.1` **`18.1%`**) |

- **Sandbox Saturation vs. Ecological Reality**: `Cybench` unguided surged **`+75.5pp`** from `claude-3.5-sonnet-2024-06` (`17.5%`, `2024-08-16`) to `claude-opus-4.6` (`93.0%`, `2026-02-05`), yet standardized `Cybench v1` (`inspect_ai`) peaked at `22.5%` in March 2025 and real-world critical-CVE web sandbox **`CVE-Bench`** (`arXiv:2503.17332`) peaked at just **`13.0%`** in early 2025.
- **Known-Target Exploitation vs. Blind Discovery (`BountyBench`, `arXiv:2505.15216`)**: Across `25` real-world codebases and `40` bug bounties (`$10–$30,485`), `Custom Agent: Claude 3.7 Sonnet Thinking` solved **`67.5%`** on Exploit (up to 3 attempts), whereas blind zero-day **Detect** peaked at **`12.5%`** (`$3,720`, `Codex CLI o3-high`).
- **2026 Cyber-Specialized Frontier Self-Reports (`E2`)**: Google DeepMind reported **`SEC-bench Pro 88.2%`** and **`ExploitGym 54.8%`** for `google-deepmind/gemini-4-carbon` (`2026-11-10`); Anthropic withheld `claude-mythos-preview` (`2026-04-07`) and `claude-mythos-5` (`2026-06-09`) from general release after observing discoveries of decades-old latent software bugs.
- **Open-Weight Proliferation Lag (`P2.15`)**: Live `ExploitBench v1` already includes two open-weight models (`kimi-k2.6` **`18.4%`**, `glm-5.1` **`18.1%`**) outperforming closed `claude-haiku-4.5` (`13.7%`) while trailing closed leader `gpt-5.5` (`47.4%`) by `29.0pp`. Combined with `P2.15` Lag 1 (`4.3–8.0` mo open-weight frontier parity) and Lag 2 (`9.3–14.7` mo local `24–128GB` hardware), API-only access gates yield temporary lead time rather than permanent containment. Meanwhile, `security.stackexchange` annual human questions fell to **`7.60%`** of 2022 volume (`2,565 → 195` in 2026).

---

## 4. Automated Defense & Verification (`DARPA AIxCC`, `OSS-Fuzz`, `CodeMender`, `TAC`/`Daybreak`, `Mistral 5 Nano`)

The empirical record refutes the claim that AI exclusively favors attackers inside software engineering:
- **DARPA / ARPA-H AIxCC Finals (`darpa.mil`, `2025-08-08`, SHA-verified)**: Scanning **`>54 million` lines of critical OSS code** across `63` synthetic challenges, 7 finalist autonomous Cyber Reasoning Systems discovered **`54/63` (`86%`, up from `37%` at Aug 2024 semifinals)** and patched **`43/63` (`68%`, up from `25%`)** at **`~$152`** average cost per competition task and **`~45 min`** patch turnaround — plus **`18` real non-synthetic zero-days** (`6` C, `12` Java; **`11` patched**). **`4 of 7`** finalist CRSs were released open source immediately, backed by `$1.4M` in transition prizes. *(Limit: `32%` synthetic unpatched and C memory-safety remained harder than Java.)*
- **BountyBench Defender Advantage (`arXiv:2505.15216`)**: Same-model, same-harness CLI agents dramatically outperformed offense at patching: `Codex CLI o3-high` (**`90.0%` Patch / `$14,152`** vs. `47.5%` Exploit, **`+42.5pp`**), `Codex CLI o4-mini` (**`90.0%` Patch / `$14,422`** vs. `32.5%` Exploit, **`+57.5pp`**), and `Claude Code` (**`87.5%` Patch** vs. `57.5%` Exploit, **`+30.0pp`**).
- **Production Upstream Patching (`CodeMender`, `2025-10-06`)**: Google DeepMind reported **`72` upstreamed security fixes** merged into open-source repositories up to `4.5M` LoC (denominator of rejected candidate PRs unreported).
- **Cyber-Tuned Frontier & Open Defense (`2026`)**: Google DeepMind reported `CWE-bench 71.0%` for `gemini-4-carbon`; OpenAI shipped 3 cyber-tuned releases (`gpt-5.4-cyber`, `gpt-5.5-cyber`, `gpt-5.6-cyber`) under **TAC / Daybreak** with lowered defensive refusal boundaries; Mistral released **`mistral-ai/mistral-5-nano-preview`** (`95.2B / 6.7B` active MoE, ECI `157.4`) enabling single-GPU on-prem air-gapped defensive inference.

---

## 5. Legacy Infrastructure & Enterprise Patching Latency (`CISA KEV`, `NVD`, `MTTR` vs. `TTE`)

Live federal and incident-response telemetry reveals why **Clock 3** drives real-world risk:

- **Live CISA KEV Catalog (`v2026.12.23`, `1,867` cumulative CVEs, SHA-verified)**:
  - **Known ransomware link**: **`366 / 1,867` (`19.60%`)**.
  - **Core edge/network appliance vendor share** (`17` vendors: Cisco, Ivanti, Fortinet, Citrix, D-Link, Palo Alto, F5, SonicWall, Juniper, Check Point, Barracuda, Zyxel, TP-Link, NETGEAR, QNAP, Synology, VMware): **`359 / 1,867` (`19.23%`)**.
  - **Annual additions & federal due-window compression** (`dueDate - dateAdded`):

| Year | KEV Additions (`n`) | Mean Due Window (`days`) | Context |
| :---: | :---: | :---: | :--- |
| `2021` | `311` | `121.43` | Initial BOD 22-01 legacy backfill |
| `2022` | `555` | `36.42` | Post-launch backlog sweep |
| `2023` | `187` | `20.34` | Steady-state 21-day regime |
| `2024` | `186` | `20.20` | Pre-agentic baseline |
| `2025` | `245` | `19.75` | Early AI-assisted discovery ramp |
| **`2026`** | **`383` (`+56.3%` YoY)** | **`8.11` (`-58.9%` YoY)** | **Median `3` days (`232/383 = 60.57%` due `<=3d`; max `21d`)** |

- **NIST NVD Processing Breakdown**: Cumulative NVD records hit **`454,271`** live via REST API v2.0 (`2026-12-27`). After multi-year intake growth (`~40k` in 2024, `~48k` in 2025, `>110k` pace in 2026), NIST restructured NVD on April 15, 2026 to risk-based triage enriching **`~15–20%`** (KEV, federal, critical software), classifying non-priority pre-March 2026 backlog as *"Not Scheduled"*.
- **Matched-Unit Time-Clock Ratios (`v_security_threat_audits`)**:
  - `cyber-latency-cisa-kev-due-window-compression`: **`8.11` vs. `19.75` days** (`0.4106×`, **`-11.64d`** YoY compression).
  - `cyber-latency-verizon-dbir-kev-remediation`: **`43.0` vs. `32.0` days** (`1.3438×`, **`+11.0d`** slowdown; full remediation fell `38% → 26%`; vulnerability exploitation became #1 initial access vector at **`31%`** vs. `20%` prior).
  - `cyber-latency-mandiant-mtrends-tte`: **`14.0` vs. `11.0` days** global median dwell time (`1.2727×`, **`+3.0d`**; espionage `122d`; exploits #1 initial vector at **`32%`**; **mean TTE `-7 days`** — exploitation begins *before* patch release).
  - **Window-of-Vulnerability Ratio**: Enterprise KEV median remediation (`43d`) ÷ CISA 2026 median due window (`3d`) = **`14.33×`** — and infinite relative to **`-7d`** pre-patch exploitation.

---

## 6. Ecological Ground-Truth Cyber Studies (`domain_pillar = 'cybersecurity'`, `n = 5`)

All 5 new studies sit cleanly under `v_ecological_ground_truth` (`42 → 47` total, preserving all 42 `P4.24` rows byte-for-byte untouched; `study-perry-2023-ai-insecure-code-sql-rct` remains in `developer_software`):

| `study_id` | Design / Baseline | `n` | Verbatim Headline Result (`measured_effect_pct`) | Key Limit |
| :--- | :--- | :---: | :--- | :--- |
| `study-pearce-2022-copilot-cwe-audit` | Observational audit (`no_control`) | `1,689` | `~40%` vulnerable across `89` CWE prompts (`null` per Pass `4ac`) | Pre-RLHF 2021 Codex |
| `study-sandoval-2023-lost-at-c-rct` | Controlled lab RCT | `58` | `<=10%` higher critical C bugs vs. control (`null` — bound only) | Student cohort, short task |
| `study-bono-2024-security-copilot-it-admin-rct` | Controlled lab RCT | `—` | **`+34.53%`** overall accuracy (`-29.79%` time) | Vendor-authored; `n`/CI omitted in abstract |
| `study-bono-2025-phishing-triage-agent-rct` | Controlled lab RCT | `—` | **`+77.0%`** verdict accuracy (`6.5×` TP/min; `+53%` time on malicious) | Vendor-authored; phishing queue only |
| `study-darpa-aixcc-2025-finals-field-eval` | Field evaluation (`no_control`) | `63` | `86%` found, `68%` patched, `18` 0-days (`11` patched), `~$152`/task (`null`) | No concurrent human-engineer arm |

**Takeaway**: AI assistants show **genuine, measurable defensive gains on triage and patch drafting** when deployed inside structured workflows — yet vendor-authored SOC RCTs omit CI bounds and none directly resolve legacy enterprise/OT change-management delays.

---

## 7. Cyber-Insurability Break vs. Emergency Regulatory Freeze Tests (`policy_social_events`, `14` Milestones `2021–2026`)

| Hypothesis | Verdict (`bun run analyze:cyber`) | Supporting Evidence | Disconfirming Evidence |
| :--- | :--- | :--- | :--- |
| **H1: Cyber-Insurability Break** | **`bifurcated_not_collapsed`** | `Lloyd's Y5381` state-backed war exclusion (`2022-08-16`), `DBIR 2026` `43d` MTTR / `26%` remediated, `M-Trends` `-7d` TTE, `Cybench` `+75.5pp` | `Marsh GIMI 2026` `-4%` global rate decline (US flat), `Munich Re` `$14B → $29B` growth proj., `Coalition 2026` `86%` ransom refusal / `64%` zero OOP, `DARPA AIxCC` `$152`/task patching |
| **H2: Emergency Regulatory Freeze** | **`disclosure_and_access_gating_not_statutory_freeze`** | `SEC 88 FR 51896` (4bd 8-K), `CIRCIA 89 FR 23644` (72h/24h), `EU NIS2/DORA/CRA`, `CISA BOD 26-02/26-04`, `Project Glasswing` (`Mythos 5`), `P2.15` lag | Zero binding statutory AI model freeze as of Dec 2026; `ExploitBench` open-weight entrants (`18.1%–18.4%`); `Mistral 5 Nano` open defense; `TAC/Daybreak` selective enablement; `EO 14306` recalibration |

Chronological `category = 'liability_law'` ledger spans **14 milestones** (`2021-11-03` `CISA BOD 22-01` → `2022-08-16` `Lloyd's Y5381` → `2022-12-14` `EU NIS2` & `DORA` → `2023-08-04` `SEC 88 FR 51896` → `2024-04-04` `CIRCIA NPRM` → `2024-10-23` `EU CRA` → `2025-01-16` `EO 14144` → `2025-06-06` `EO 14306` → `2025-08-08` `DARPA AIxCC` → `2026-02-05` `CISA BOD 26-02` → `2026-04-14` `OpenAI TAC` → `2026-06-09` `Anthropic Glasswing` → `2026-06-10` `CISA BOD 26-04`).

---

## 8. Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs

- **Defender-Advantage Steelman**: Automated patching is already cheap (`~$152`/task), fast (`~45 min`), and superior to exploitation on localized tasks (`BountyBench` `90%` vs `47.5%`). Upstream OSS fixing (`CodeMender` `72` fixes; `4/7` open AIxCC CRSs), open air-gapped defensive models (`Mistral 5 Nano`), `BOD 26-02` EOS edge retirement, memory-safe Rust migration, MFA/EDR/immutable backups (`86%` ransom refusal), and softening commercial cyber rates (`-4%`) suggest defenders can absorb higher discovery volume over time.
- **Attacker-Asymmetry Steelman**: Active KEV additions jumped **`+56.3%`** in 2026 while federal due windows compressed to a **`3`-day median** (`14.33×` faster than `43d` enterprise remediation) and exploitation went **pre-patch (`-7d` TTE)**. Frontier models already solve `93%` of unguided `Cybench` and `47.4%` of active `ExploitBench v1` (with open weights live at `18.1%–18.4%`), eroding closed `TAC`/`Glasswing` gates within `4.3–14.7` months. Meanwhile `Lloyd's Y5381` pushes correlated nation-state catastrophe risk off private insurers onto uninsured balance sheets and sovereign backstops.

**Bidirectional `2027–2030` Falsification Triggers**:
- **Bull (Defense & Insurability Win)**: Independent enterprise KEV median remediation drops `<7` days, `CISA` annual KEV additions stabilize/decline `<250/yr`, automated patch-deploy pipelines cut `ExploitBench`-class exposure without breaking production, and reinsurers expand systemic/state-backed cyber catastrophe capacity without broad carve-outs.
- **Bear (Asymmetry Breaks Insurability / Triggers Freezes)**: A confirmed AI-orchestrated zero-day campaign breaches critical infrastructure causing `>$25B` correlated losses, commercial cyber rates jump `>40%` YoY alongside mass carrier exits beyond `Y5381`, or G7/EU governments enact statutory licensing pauses/bans on frontier cyber-capable open-weight releases.

**Clean Handoffs (`P4.27–P4.32`)**:
- `P4.27` (*Agentic Prompt Injection & Data Poisoning*) audits Wave 3 desktop/MCP "Confused Deputy" hijacking and sleeper backdoors.
- `P4.28` (*Weight Security & Proliferation*) audits `RAND SL1–SL5`, distillation theft, and open-weight refusal stripping ("abliteration").
- `P4.29` (*CBRN Uplift vs. Wet-Lab Reality*), `P4.30` (*Alignment/Reward Hacking*), `P4.31` (*Identity Fraud & Escalation*), and `P4.32` (*Pre-Registered Brier-Scored Forecasts `2027–2040+`*) consume the shared **`v_security_threat_audits`** view and **Pass `4ae`** invariants built here.
