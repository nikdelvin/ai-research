# The Wave 3 Computer-Use Telemetry Flywheel: Architecture, Enterprise Privacy Walls, `p^n` Decay & Automation Timelines (`2024–2032+`)

> **Canonical Anchors**: `P2.10` Live GUI Evaluations (`OSWorld-Verified`, `WorkArena L1–L3`, `WebArena`, `ScreenSpot-Pro`, `WindowsAgentArena`, `TheAgentCompany`, `Remote Labor Index`), `P3.12` [slop-dynamics.ts](../../packages/cli/src/slop-dynamics.ts), `mech-slopification-to-wave3-telemetry` ([mechanisms.yaml](../../data/synthesis/mechanisms.yaml)), `blk/wave3-privacy-telemetry`, `blk/compounding-step-decay`, `blk/adversarial-agentic-security`.

---

## Executive Summary

Wave 3 behavioral and computer-use telemetry — capturing live desktop video, accessibility/DOM trees, audio, cursor/keystroke action streams, and human-in-the-loop takeover corrections — is **not** a cosmetic UI feature. As proved mathematically in `P3.12` (`slop-dynamics.ts`), non-stationary post-2022 "Model Graying" (`99.25` MSE at $t = 20$ vs. `0.583` with steady fresh telemetry — `170×` worse) cannot be solved by pre-2022 web archives or unverified synthetic prose.

Yet auditing the **`5` flagship Wave 3 ecosystems** (`OpenAI`, `Anthropic`, `Google`, `Microsoft`, `Cursor`, plus `Meta`'s wearable/social contrast) alongside **`346` live GUI evaluation observations** in `dist/ai-research.sqlite` exposes a severe structural paradox:

1. **The Consumer-Only Telemetry Selection Bias**: Across all `5` platforms, consumer accounts either train by default (`OpenAI` Personal opt-out, `Cursor` default off-Privacy-Mode) or lack contractual indemnification — **whereas `100%` of regulated enterprise tiers enforce `No-Train`, Zero Data Retention (`ZDR`), `HIPAA BAA`, `SOC 2 Type II`, `GDPR`, and `MDM/Intune` endpoint blocks**. Live cloud flywheels therefore saturate *consumer desktop chores* (`OSWorld-Verified` `93.5%`) while remaining legally blinded to high-value regulated enterprise workflows (`WorkArena L3` `11.5%` max / `1.70%` mean; `OSWorld v2` `31.43%`; `Remote Labor Index` `41.25%`; `TheAgentCompany` `42.9%`).
2. **Empirical Confirmation of `p^n` Compounding Decay**: Live `WorkArena L1 → L3` decay yields nearly identical implied effective step multipliers across two completely different frontier model generations (`GPT-5` `79.1% → 11.5%` ⇒ **`9.22×`**; `Claude 3.5 Sonnet` `56.4% → 0.4%` ⇒ **`9.64×`**). Without rollback, `90%` end-to-end reliability across a `50`-step workflow demands **`99.79%`** per-step accuracy (`99.98%` for `99%` reliability).
3. **Steelmanned Bypasses Have Measurable Real-World Ceilings**: Checkpointing every `k = 5` steps (`r = 2` retries) rescues `0.95^50 = 7.69% → 89.01%` (`11.57×`), and **MCP/API step compression** (`50` GUI clicks → `5` typed calls at `p = 0.98`) jumps reliability `2.48×` (`36.42% → 90.39%`) — yet checkpointing breaks on irreversible external side effects and indirect prompt injection, while real-world web **MCP server-card adoption remains just `0.80%`** (`API catalog 1.00%`, `P3.06`).

---

## 1. Why Wave 3 Directly Answers Wave 1 Exhaustion & Post-2022 Slopification

Combining `P3.04`–`P3.12` explains why every major frontier lab pivoted aggressively into desktop and IDE agent surfaces between October 2024 and December 2026:
- **Static Wave 1 Ceilings**: Open-web usable fetch yield fell `-14.25pp` (`76.43% → 62.71%`), strictly open-licensed English text caps at `463.5B` unique tokens (`Common Pile v0.1`), and public-domain books represent just `2.0%` of WorldCat (`P3.05`, `P3.07`, `P3.08`).
- **Marginal Human Commons Collapse**: Stack Overflow human Q&A plunged `-99.32%` (`P3.04`) and Google AI Overviews cut organic publisher CTR `15% → 8%` (`P3.12`), inducing quadratic non-stationary **Model Graying** on post-2022 software, enterprise interfaces, and human procedures.
- **Unforgeable Procedural Signal**: A live desktop/IDE session pairs **(state observation: pixels + DOM/accessibility tree) → (action sequence: cursor/keys/diffs) → (outcome: success, error dialog, or human takeover correction)**. Unlike SEO text or synthetic music uploads (`50%+` Deezer, `P3.12`), live human-in-the-loop problem resolution inside real operating systems is expensive to counterfeit and supplies dense **preference and error-recovery trajectories** (`Wave 3` budget estimated at `7.0T` mid across IDE + Desktop telemetry in `P3.11`).

---

## 2. Capture Architecture & Privacy/Telemetry Audit Across `5 + 1` Ecosystems

Auditing official 2025–2026 privacy policies, security whitepapers, and enterprise retention frameworks reveals a universal **Consumer-Train / Enterprise-Wall Split**:

| Ecosystem & Surface | Sensory & Action Capture Architecture | Consumer Tier Default | Regulated Enterprise Tier (`GDPR` / `HIPAA` / `SOC 2`) | Structural Telemetry Ceiling |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI** (`Operator` / `ChatGPT Agent` / `GPT-6.1 Skydive`) | Live desktop screen video + real-time audio + OS cursor/keyboard control + human takeover inside ChatGPT desktop | **Trains by default** on Free/Plus/Pro (opt-out via *"Improve the model for everyone"*; `Temporary Chat` excluded; 30d abuse logs) | **Team, Enterprise, Edu & API: `NO TRAINING` by default**; app-level allowlists & workspace admin controls | Captures consumer workflows & developer opt-ins; legally walled off from Fortune 500 ERP/EHR/banking screens |
| **Anthropic** (`Claude Computer Use` / `Claude Code`) | Pixel-coordinate GUI screenshots, bash/terminal execution, local file diffs; local plaintext transcript caching in Claude Code | Consumer `claude.ai` separate from commercial API; opt-in/controlled privacy settings | **API, Claude Code Enterprise & Enterprise plans: `NO TRAINING` by default**; sales-provisioned **Zero Data Retention (`ZDR`)**, `HIPAA BAA`, & *Enterprise Frontier Safeguards (`EFS`)* *(30d safety retention caveat on select covered frontier models)* | Highest enterprise compliance posture, which simultaneously prevents harvesting enterprise GUI trajectories into pretraining |
| **Google** (`Project Mariner` / `Gemini Computer Use`) | Browser/desktop/mobile periodic screenshots + DOM parsing + click/scroll/type execution via Chrome & Gemini API | Consumer extensions & personal accounts lack enterprise indemnification & BAA | **Workspace & Vertex AI: `NO TRAINING`** on customer data, `HIPAA BAA`, **Model Armor** prompt-injection filters, Workspace DLP & Endpoint Management | Strong cloud compliance + vast consumer Chrome/Android surface, yet enterprise DLP blocks cross-app PII screen logging |
| **Microsoft** (`Windows Recall` / `Copilot Studio Computer Use`) | OS-level local periodic screenshots (`Recall` pivoted to **local-only NPU encrypted storage** after 2024 backlash) + cloud RPA/GUI automation (`Copilot Studio`) | Opt-in local-only NPU storage for `Recall` (zero cloud training upload) | **Microsoft Intune MDM** disables unauthorized screen capture; M365 Copilot inherits tenant compliance & zero foundation-model training | Owns the OS (`Windows`) yet enterprise security & GDPR backlash forced strict local isolation (`0` cloud training flywheel from Recall) |
| **Anysphere (`Cursor`)** | Real-time IDE buffer diffs, tab autocomplete accept/reject decisions, terminal/agent coding traces | **Logs traces when Privacy Mode is OFF** to train Tab & coding agents | **Teams/Enterprise force-enable Privacy Mode globally**: `NO TRAINING`, upstream **ZDR** with OpenAI/Anthropic, **SOC 2 Type II**, ISO 27001/42001, CMEK | Proves the cleanest Wave 3 flywheel *within consumer/prosumer coding*, while locked out of regulated enterprise codebases |
| **Meta** *(Wearable / Spatial Contrast)* | Smart glasses (`Ray-Ban Meta` POV video/audio) & Quest VR spatial sensors — lacks desktop OS/enterprise suite | Consumer wearable opt-in/public media ecosystem | Minimal regulated desktop enterprise presence | Strongest consumer **Wave 3B egocentric physical/embodied** pipeline (`Ring 2B`), weakest white-collar desktop enterprise capture |

**The Enterprise Telemetry Selection Trap**: Because `100%` of regulated corporate buyers mandate `No-Train + ZDR + BAA + Intune/Jamf MDM`, **the real-world desktop trajectories that generate `$100B+` in enterprise software labor value are precisely the trajectories frontier labs are legally forbidden to train on**.

---

## 3. Live Empirical Benchmark Audit: Consumer Saturation vs. Enterprise Collapse

Querying all `computer-use-workflows` benchmarks in `dist/ai-research.sqlite` (`P2.10` + `P2.13`) quantifies the exact gap created by Consumer-Only Selection Bias and multi-step complexity:

| Benchmark / Split | Task Domain & Environment | Runs (`n`) | Frontier Max (`%`) | Mean (`%`) | Structural Signal |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **`OSWorld-Verified` (`verified`)** | Consumer Ubuntu desktop apps (Chrome, LibreOffice, GIMP, VS Code) | `75` | **`93.50%`** | `52.07%` | Near-saturated on self-reported consumer harnesses (`v1` audited `72.1%`, `claude-sonnet-4.6`) |
| **`OSWorld-Verified` (`v2` — Epoch Holdout)** | Harder contamination-resistant desktop tasks | `9` | **`31.43%`** | `14.65%` | **`-62.1pp` cliff** off `verified` ceiling — exposes scaffold/distribution overfitting |
| **`WorkArena L1`** | Single-step enterprise ServiceNow IT/CRM operations | `16` | **`90.30%`** | `51.98%` | Single enterprise UI actions are largely solved |
| **`WorkArena L2`** | Medium multi-step compositional ServiceNow workflows | `13` | **`69.40%`** | `19.90%` | Sharp mean drop (`-32.1pp`) as step horizon grows |
| **`WorkArena L3`** | Full multi-step real-world enterprise ServiceNow workflows | `7` | **`11.50%`** | **`1.70%`** | **Catastrophic enterprise `p^n` collapse** (`GPT-5` `79.1% → 11.5%`; `Claude 3.5` `56.4% → 0.4%`) |
| **`WebArena` / `VisualWebArena`** | Self-hosted multi-app web workflows (GitLab, e-commerce, CMS) | `14` | `44.60%` / `33.70%` | `30.99%` / `24.57%` | Below 50% despite clean web DOM access |
| **`TheAgentCompany` / `Remote Labor Index`** | Simulated multi-role corporate workplace & real freelance deliverables | `13` / `21` | `42.90%` / `41.25%` | `18.98%` / `11.61%` | Real economic workplace tasks remain `<45%` |
| **`ScreenSpot-Pro`** | High-resolution professional CAD / IDE / OS GUI element grounding | `8` | `60.91%` *(GUI-trained)* | `20.56%` | General VLMs (`0.8%–18.5%`) lag GUI-specialized models (`53%–85%`) by `35–67pp` (`P2.10`) |
| **`WindowsAgentArena`** | Multi-app Windows desktop automation | `6` | `19.50%` | `11.00%` | Severe Windows legacy UI / accessibility-tree fragility |

---

## 4. `p^n` Compounding Reliability Math, Security Exposure & The 3 Steelmanned Bypasses

Closed-form calculations verified by CI unit tests in [slop-dynamics.ts](../../packages/cli/src/slop-dynamics.ts):

### 4.1 Unverified `p^n` Decay & Empirical `WorkArena` Step Multiplier
| Workflow Steps (`n`) | `p = 95%` (`p^n`) | `p = 98%` (`p^n`) | `p = 99%` (`p^n`) | Required `p*` for `90%` End-to-End | Required `p*` for `99%` End-to-End |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`5` steps** *(MCP/API compressed)* | `77.38%` | `90.39%` | `95.10%` | `97.91%` | `99.80%` |
| **`10` steps** *(simple consumer task)* | `59.87%` | `81.71%` | `90.44%` | `98.95%` | `99.90%` |
| **`25` steps** *(medium desktop workflow)* | `27.74%` | `60.35%` | `77.78%` | `99.58%` | `99.96%` |
| **`50` steps** *(enterprise GUI workflow)* | **`7.69%`** | **`36.42%`** | **`60.50%`** | **`99.79%`** | **`99.98%`** |
| **`100` steps** *(long multi-app task)* | `0.59%` | `13.26%` | `36.60%` | `99.89%` | `99.99%` |

- **Empirical Confirmation**: Applying $\hat{k}_{\text{eff}} = \ln(P_{\text{L3}}) / \ln(P_{\text{L1}})$ to live `WorkArena` scores gives **`9.22×`** for `GPT-5` (`79.1% → 11.5%`) and **`9.64×`** for `Claude 3.5 Sonnet` (`56.4% → 0.4%`) — proving that L3 complexity acts as a ~`9.2–9.6×` exponential step-horizon multiplier across model generations.
- **Compounding Security Liability (`blk/adversarial-agentic-security`)**: Every untrusted webpage, email, or PDF rendered on screen exposes a GUI agent to **indirect prompt injection** (hidden text or adversarial pixels instructing exfiltration or unauthorized clicks). Even a `1%` attack success rate per page across `50` pages produces a `39.5%` session compromise probability — explaining why enterprise CISOs mandate strict human approval hooks and domain allowlists (`Google Model Armor`, `Cursor` allowlists).

### 4.2 Steelmanned Counter-Evidence: Three Engineering Bypasses & Their Limits
Could frontier labs route around BOTH the enterprise privacy wall and raw `p^n` GUI decay? **Three genuine engineering bypasses are actively deployed — each with a quantifiable real-world ceiling**:

1. **Bypass 1 — Synthetic Enterprise Docker Sandboxes + Paid Expert Contractor Farms (`Scale`/`Surge`/`Mercor`)**: Instead of scraping forbidden customer HIPAA/ERP screens, labs stand up synthetic clones of ServiceNow, Salesforce, SAP, and Jira in isolated containers, hiring domain experts to generate clean Wave 3 trajectories plus automated RLVR rollouts. *Limit*: High recurring human-labor cost (`$50–$200/hr` domain specialists) and **"sim-to-real enterprise gap"** (clean Docker clones lack messy custom corporate permissions, legacy SSO popups, undocumented macros, and proprietary cross-system schemas).
2. **Bypass 2 — Typed MCP / API Tool-Layer Step Compression**: Replacing fragile pixel clicking with structured Model Context Protocol (`MCP`) / REST API tool calls compresses a `50`-click GUI workflow into `~5` typed calls — lifting end-to-end reliability **`10.06×`** at `p = 0.95` (`7.69% → 77.38%`) and **`2.48×`** at `p = 0.98` (`36.42% → 90.39%`) while bypassing `ScreenSpot-Pro` pixel grounding errors (`0.8%–18.5%` on general VLMs). *Limit*: Requires enterprise SaaS vendors and IT teams to expose authenticated MCP/API endpoints — yet live Cloudflare Radar telemetry (`P3.06`) proves global **MCP server-card adoption is just `0.80%`** and **API catalog adoption `1.00%`** as of late 2026!
3. **Bypass 3 — Verifiable $k$-Step Checkpointing & Transactional Rollback**: Dividing a `50`-step workflow into `10` verifiable chunks (`k = 5`) with `r = 2` bounded retries lifts `p = 0.95` end-to-end success **`11.57×`** (`7.69% → 89.01%`; `97.41%` at `r = 3`) and lifts `p = 0.98` to **`99.12%`**. *Limit*: Works *strictly* for locally reversible steps with cheap deterministic verification (Git commits, unit tests, local sandboxes); **cannot roll back irreversible external actions** (sent emails, wire transfers, customer messages, regulatory filings, dropped production records).

---

## 5. Stratified Empirical Timelines for Reliable Desktop Automation (`2026–2032+`)

Integrating `OSWorld`, `WorkArena L3`, `RLI`, `TheAgentCompany`, `P2.11` METR time-horizon doubling (`~7` months pre-o1 → `~4.3` months post-o1 on verifiable software tasks), and enterprise IT adoption lag yields three distinct reliability horizons rather than a single "AGI desktop" date:

| Automation Tier | Target Reliability & Reversibility | Current Empirical Baseline (Dec 2026) | Projected Reliable Crossing Window | Binding Gatekeeper |
| :--- | :--- | :---: | :---: | :--- |
| **Tier 1: Consumer Reversible Tasks** *(travel lookup, shopping drafts, local file/browser chores)* | `>=85%` w/ human confirmation | `OSWorld-Verified` `72%–93.5%` (`v2` `31.4%`) | **`2026–2027`** *(crossing now)* | Indirect prompt injection & consumer trust |
| **Tier 2: Sandboxed Coding & Structured API/MCP Enterprise Workflows** *(PR generation, CI triage, typed CRM/ticketing)* | `>=90%` w/ Git/test rollback | `SWE-bench` `83.5%`, `Terminal-Bench` `87.4%`, `WorkArena L1` `90.3%` | **`2027–2029`** | Enterprise MCP/API rollout (`0.8% → >30%`) & review overhead (`METR -19%` RCT) |
| **Tier 3: Unstructured Regulated Multi-App Enterprise Autonomy** *(end-to-end ERP/EHR/banking/legal execution w/ irreversible actions)* | `>=95%–99%` unsupervised | `WorkArena L3` **`11.5%`** (mean `1.7%`), `RLI` `41.3%`, `TheAgentCompany` `42.9%` | **`2029–2032+`** *(uncertain)* | `p >= 99.8%` step accuracy, HIPAA/GDPR/MDM auditability, insurance liability & zero-ASR prompt-injection defense |

---

## 6. Bidirectional Falsification Triggers

- **Wave 3 Flywheel Confirmed (Bull-Autonomy)**: Frontier models exceed **`>75%`** on independent `WorkArena L3`, `OSWorld v2`, and `Remote Labor Index` before end of `2028` alongside verified `<1%` indirect prompt-injection attack success rates and `>30%` enterprise MCP adoption.
- **Wave 3 Privacy/Reliability Wall Confirmed (Bear-Ceiling)**: Independent `WorkArena L3` and multi-app regulated enterprise benchmarks remain **`<50%`** through `2028`, enterprise MDM/ZDR policies keep `>90%` of regulated corporate screens excluded from cloud training, and human-in-the-loop sign-off remains legally required for irreversible corporate actions.
