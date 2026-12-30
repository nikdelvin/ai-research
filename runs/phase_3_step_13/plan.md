# Implementation Plan — `P3.13` (Analyze Wave 3 Computer-Use Telemetry Flywheel (`OpenAI Skydive`, `Claude Computer Use`, Google & Meta))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_step_13`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_13.md`

## Goal Description
Audit privacy/telemetry terms, live video/audio/cursor action capture architectures, why Wave 3 directly answers Wave 1 exhaustion & web slopification, enterprise GDPR/HIPAA/MDM privacy ceilings, `p^n` compounding reliability decay, and empirical timelines for crossing reliable desktop automation.

## Locked Decisions From `grill.md`
- **Q1 (Wave 3 computer-use & behavioral telemetry ecosystems should P3.13)**: (Recommended) Audit all 5 flagship Wave 3 ecosystems side-by-side — OpenAI (Operator / ChatGPT Agent / GPT-6.1 Skydive), Anthropic (Claude Computer Use / Claude Code / ZDR & EFS), Google (Project Mariner / Gemini Computer Use / Vertex BAA & Model Armor), Microsoft (Recall / Copilot Computer Use / Intune MDM), and Cursor (IDE diff traces vs. enforced Enterprise Privacy Mode), plus Meta's wearable/social contrast — logging ~6 verified metadata_only policy/architecture PrimarySources in sources....
- **Q2 (P3.13 quantify p^n compounding reliability decay, rollback/MCP bypasses, and)**: (Recommended) Add a lean deterministic reliability calculator inside packages/cli/src/slop-dynamics.ts (plus unit tests) computing: (1) unverified p^n decay and required per-step p for 90%/99% end-to-end reliability across n=10..100 steps; (2) implied per-step reliability inferred from live WorkArena L1->L2->L3 decay (GPT-5 79.1%->69.4%->11.5%; Claude 3.5 56.4%->39.1%->0.4%); (3) reliability gains from MCP/API step compression (50 GUI clicks -> 5 API calls) and verifiable k-step checkpointing...
- **Q3 (Should P3.13 refresh mech-slopification-to-wave3-telemetry in data/synthesis/mechanisms.yaml with verified P3.04-P3.13)**: (Recommended) Upgrade `mech-slopification-to-wave3-telemetry` in `data/synthesis/mechanisms.yaml` with verified P3.04-P3.13 thresholds and primary `source_ids` (keeping `empirical_status: partially_observed` until enterprise desktop reliability exceeds 50% on WorkArena L3/RLI), AND steelman the 3 engineering bypasses to the consumer-only privacy wall (synthetic Docker enterprise sandboxes + expert contractor farms, MCP/API tool-layer compression vs. 0.80% current adoption, and verifiable tran...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.13`: Wave 3 Computer-Use Telemetry Flywheel (`OpenAI Skydive`, `Claude Computer Use`, Google, Microsoft, Cursor & Meta)

> **Atomic Step**: `P3.13` (`[THEORY]`) in [ROADMAP.md](ROADMAP.md)  
> **Dependencies Verified `[x]`**: `P2.10` (OSWorld-Verified, WorkArena L1–L3, WebArena, ScreenSpot-Pro, WindowsAgentArena), `P3.12` (Model Graying & Marginal Human Commons Squeeze)  
> **Resolved `/grill-me` Decisions**:
> 1. **5+1 Ecosystem Privacy & Capture Architecture Audit**: Audit all `5` flagship Wave 3 ecosystems side-by-side — **OpenAI** (`Operator` / `ChatGPT Agent` / `GPT-6.1 Skydive`), **Anthropic** (`Claude Computer Use` / `Claude Code` / `ZDR` & `EFS`), **Google** (`Project Mariner` / `Gemini Computer Use` / `Vertex BAA` & `Model Armor`), **Microsoft** (`Recall` / `Copilot Studio Computer Use` / `Intune MDM`), and **Anysphere Cursor** (IDE diff/accept traces vs. enforced Enterprise Privacy Mode), plus **Meta**'s wearable/social spatial contrast — appending `6` verified `metadata_only` `PrimarySource` records to `data/observations/sources.jsonl` (zero schema or table bloat; stays at `55` tables / `22` SQL views).
> 2. **Deterministic `p^n` Compounding Reliability & Bypass Calculator**: Extend [packages/cli/src/slop-dynamics.ts](packages/cli/src/slop-dynamics.ts) (+ unit tests in [packages/cli/test/slop-dynamics.test.ts](packages/cli/test/slop-dynamics.test.ts)) with deterministic closed-form functions computing:
>    - Unverified $p^n$ end-to-end reliability across $n \in \{10, 25, 50, 100\}$ steps and exact required per-step accuracy $p^* = R^{1/n}$ for `90%` and `99%` reliability;
>    - Implied per-step reliability inferred from live `WorkArena L1 → L2 → L3` decay (`GPT-5` `79.1% → 69.4% → 11.5%`; `Claude 3.5 Sonnet` `56.4% → 39.1% → 0.4%`);
>    - Reliability recovery via **MCP/API step compression** (`50` GUI clicks → `5` typed tool calls) and **verifiable $k$-step checkpointing** with bounded retries $r$ (showing why irreversible actions & indirect prompt injection still break checkpointing!);
>    - Empirical `2026–2032+` timeline bands anchored directly to live `OSWorld v1/v2` (`93.5%` / `31.4%`), `WorkArena L3` (`11.5%`, mean `1.7%`), `Remote Labor Index` (`41.25%`), `TheAgentCompany` (`42.9%`), `ScreenSpot-Pro` (`60.9%` specialized vs. `0.8%–18.5%` general VLMs), and `P2.11` METR time-horizon doubling curves.
> 3. **Mechanism Upgrade & Steelmanned 3-Bypass Counter-Evidence**: Refresh `mech-slopification-to-wave3-telemetry` in [data/synthesis/mechanisms.yaml](data/synthesis/mechanisms.yaml) with verified `P3.04–P3.13` thresholds and `source_ids` (keeping `empirical_status: partially_observed` until enterprise workflows exceed `50%` reliability), steelman the **3 engineering bypasses** to the consumer-only privacy wall (synthetic Docker enterprise sandboxes + expert contractor farms, MCP/API tool-layer compression vs. `0.80%` adoption, and transactional checkpointing), and append Paper VIII Finding #35 (`find-wave3-consumer-telemetry-selection-bias-and-enterprise-pn-wall-2026`).

---

## 1. Proposed Changes

### 1.1 Deterministic `p^n` Compounding Reliability & Checkpointing Calculator (`packages/cli`)
#### [MODIFY] [slop-dynamics.ts](packages/cli/src/slop-dynamics.ts)
Add clean, pure exported functions alongside `simulateSlopDynamics`:
- `computeStepReliabilityCurve(steps, perStepReliability, targetReliabilities)`: Returns exact unverified $p^n$, required per-step $p^* = R^{1/n}$ to hit `90%` and `99%` end-to-end reliability, and implied effective step multiplier between `WorkArena L1` and `WorkArena L3`.
- `computeCheckpointedReliability(steps, perStepReliability, checkpointIntervalK, maxRetriesPerChunk)`: Computes exact end-to-end reliability when a task of $n$ steps is divided into $m = n/k$ verifiable chunks with rollback, where each chunk succeeds in $\le 1 + r$ attempts with probability $P_{\text{chunk}} = 1 - (1 - p^k)^{1+r}$ and total success is $P_{\text{total}} = P_{\text{chunk}}^m$ (quantifying how cheap verifiable rollback rescues `0.95^50 = 7.7%` → `>90%` *strictly for reversible local steps*, while leaving irreversible external side effects and indirect prompt-injection steps exposed!).
- `computeMcpCompressionGain(rawGuiSteps, compressedApiSteps, perStepReliability)`: Contrasts raw GUI pixel execution ($p^{n_{\text{gui}}}$) against typed MCP/API tool calls ($p^{n_{\text{api}}}$).

#### [MODIFY] [slop-dynamics.test.ts](packages/cli/test/slop-dynamics.test.ts)
Add unit tests verifying:
- `0.95^50 ≈ 0.0769` (`7.69%`), `0.98^50 ≈ 0.3642` (`36.42%`), and `p^*` for `90%` over `50` steps = `0.997895` (`99.79%`) and `99%` over `50` steps = `0.999799` (`99.98%`);
- Checkpointing every `k = 5` steps with `2` retries lifts `p = 0.95, n = 50` from `7.69%` to `>89%`;
- MCP step compression (`50 → 5` steps at `p = 0.98`) lifts end-to-end reliability `2.48×` (`36.42% → 90.39%`).

---

### 1.2 Primary Sources & Cross-Ring Mechanism Upgrade (`data/`)
#### [MODIFY] [sources.jsonl](data/observations/sources.jsonl)
Append `6` verified `metadata_only` `PrimarySource` records (strictly Pass `4n` compliant; reusing `src-e2-wave3-computer-use-ide-disclosures-2024-2026` from `P3.09` & `src-osworld-verified-2026` / `src-browsergym-leaderboard-2026` / `src-screenspot-pro-2026` from `P2.10`):
- `src-wave3-openai-operator-privacy-controls-2025-2026` (OpenAI Data Controls / Operator & ChatGPT Agent personal opt-out vs. Team/Enterprise/API No-Train default)
- `src-wave3-anthropic-zdr-efs-privacy-2025-2026` (Anthropic Commercial No-Train default, Zero Data Retention, Enterprise Frontier Safeguards, HIPAA BAA & Claude Code local caching)
- `src-wave3-google-mariner-gemini-computer-use-2025-2026` (Google Project Mariner, Gemini Computer Use API, Workspace/Vertex HIPAA BAA & Model Armor prompt-injection defense)
- `src-wave3-microsoft-recall-copilot-mdm-2025-2026` (Microsoft Recall local NPU encryption pivot, Copilot Studio Computer Use & Intune MDM enterprise policies)
- `src-wave3-cursor-privacy-mode-soc2-2025-2026` (Cursor Privacy Mode ZDR, SOC 2 Type II / ISO 27001 / ISO 42001 & enforced Enterprise Privacy Mode)
- `src-arxiv-2404-07972` (Live-cached `HTTP 200` open arXiv abstract for *OSWorld: Benchmarking Multimodal Agents for Open-Ended Tasks in Real Computer Environments*, Xie et al., NeurIPS 2024)

#### [MODIFY] [mechanisms.yaml](data/synthesis/mechanisms.yaml)
Refresh `mech-slopification-to-wave3-telemetry`'s `quantified_elasticity_or_threshold` and `source_ids` with verified `P3.04–P3.13` metrics (keeping `empirical_status: partially_observed` until enterprise desktop reliability crosses `>50%` on `WorkArena L3` / `RLI`).

---

### 1.3 Curated `[THEORY]` Dossier, Paper VIII Finding #35 & Living Docs
#### [NEW] [wave3-computer-use-telemetry.md](content/corpora/wave3-computer-use-telemetry.md)
Comprehensive `[THEORY]` research dossier structured in 7 sections:
1. **Why Wave 3 Is Structurally Mandatory After `P3.12`**: Linking directly to `slop-dynamics.ts` (non-stationary "Model Graying" hits `99.25` MSE vs. `0.583` with steady fresh telemetry — `170×` gap) and `P3.04–P3.08` Wave 1 ceilings.
2. **Capture Architecture & Multimodal Token Bandwidth**: Comparing `5` production surfaces across sensory modality (live screen video/screenshots, DOM/accessibility trees, real-time audio, cursor/keystroke action deltas, human-in-the-loop takeover corrections) and IDE vs. OS vs. Wearable/Spatial (`Meta`) ergonomics.
3. **Side-by-Side Privacy, Retention & Training-Opt-Out Audit (`5` Ecosystems)**: Exact matrix proving **The Consumer-Only Telemetry Selection Bias** — consumer tiers default to training (`OpenAI` Personal opt-out, `Cursor` default off-Privacy-Mode), whereas **100% of regulated enterprise tiers enforce `No-Train`, `ZDR`, `HIPAA BAA`, `SOC 2 Type II`, `GDPR`, and `MDM/Intune` endpoint blocks**, starving cloud flywheels of high-value enterprise workflows.
4. **Live Benchmark Bifurcation — Consumer Saturation vs. Enterprise Collapse**: Anchored directly to our SQLite warehouse (`OSWorld-Verified` `93.5%` vs. Epoch `OSWorld v2` `31.43%` [`-62.1pp`]; `WorkArena L1` `90.3%` → `L2` `69.4%` → **`L3` `11.5%` [mean `1.70%`]**; `WebArena` `44.6%`; `TheAgentCompany` `42.9%`; `Remote Labor Index` `41.25%`; `ScreenSpot-Pro` `60.91%` specialized vs. `0.8%–18.5%` general VLMs; `WindowsAgentArena` `19.5%`).
5. **Mathematical `p^n` Compounding Reliability, Indirect Prompt Injection & The 3 Steelmanned Bypasses**:
   - Exact closed-form numbers from `slop-dynamics.ts` (`0.95^50 = 7.7%`; `90%` @ `50` steps requires `p = 99.79%`; `99%` requires `p = 99.98%`).
   - Indirect prompt injection (`blk/adversarial-agentic-security`) as an unsolved visual/DOM attack surface whenever agents browse untrusted pages with local OS privileges.
   - **Steelmanned Counter-Evidence (3 Engineering Bypasses)**:
     1. *Synthetic Enterprise Docker Sandboxes & Expert Contractor Farms (`Scale`/`Surge`/`Mercor`)* — bypasses GDPR/HIPAA entirely at high annotation cost;
     2. *MCP / Typed API Tool-Layer Compression* — compresses `50` fragile pixel clicks to `5` typed calls (`36.4% → 90.4%`, `2.48×` jump at `p=0.98`), **currently gated by `<1%` web adoption (`MCP server card 0.80%`, `API catalog 1.00%` in `P3.06`)**;
     3. *Verifiable $k$-Step Checkpointing & Transactional Rollback* — rescues `0.95^50 = 7.7% → 89%+` on reversible local steps, **but cannot undo irreversible external actions** (emails, wire transfers, production mutations).
6. **Empirical Timelines for Crossing Reliable Desktop Automation (`2026–2032+`)**: Three stratified horizon bands (Consumer Reversible Tasks: `2026–2027` [already crossing]; Sandboxed Coding & Structured API Enterprise Workflows: `2027–2029`; Unstructured Regulated Multi-App Enterprise Workflows @ `>95%` autonomous reliability: `2029–2032+`, conditional on MCP adoption + zero-ASR prompt-injection defense).
7. **Bidirectional Falsification Triggers** aligned with `blk/wave3-privacy-telemetry`, `blk/compounding-step-decay`, and `blk/adversarial-agentic-security`.

#### [MODIFY] [findings.jsonl](data/synthesis/findings.jsonl), [AGENTS.md](AGENTS.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md), & `walkthrough.md`
Append Paper VIII Finding #35 (`find-wave3-consumer-telemetry-selection-bias-and-enterprise-pn-wall-2026`), update living docs, and mark `P3.13` `[x]` (`Phase 3: 13/14`, `Total: 30/114`, `Next: P3.14`).

---

## 2. Verification Plan

1. **Automated Tests & Full CI**: Run `bun run format && bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) — must exit **`0`** with all unit tests passing (including new `p^n` / checkpointing / MCP compression tests in `slop-dynamics.test.ts`), `0` validation errors on refreshed `mechanisms.yaml` + `sources.jsonl`, and `39` Parquet files exported.
2. **Git Guardrail**: Do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
