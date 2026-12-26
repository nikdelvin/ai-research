# Domain Dossier #1: Software Engineering and Code (`field/software-engineering`)

> **Structural Scores**: Formalization `5/5` · RLVR Verifiability `5/5` · Wet-Lab Friction `1/5` · `DCRI = 9` (**#1 AI Frontier Domain**)  
> **Token Budget (`v_field_token_budgets`)**: Wave 1 **`4,860.6B` mid** (`99.93%` open: `4,830B` Software Heritage + `25.35B` Stack Exchange + `5.21B` OpenAlex software prose; `GitHub 4,866B` excluded as subset) · Wave 2 RLVR **`10.0T` mid** · Wave 3 IDE Traces **`5.0T` mid**.

## Empirical Capability & Saturation (`29` Benchmarks · `1,719` Eval Rows)
Software engineering is the only domain combining **all three scaling flywheels simultaneously**: massive permissive Wave 1 stock (`32.2B` unique SWH blobs, `913.2B` filtered tokens in `The Stack v2`), near-perfect Wave 2 deterministic RLVR verifiers (compilers, unit tests, containerized issue repositories), and massive Wave 3 behavioral telemetry (`Cursor`, `Claude Code`, `Copilot` diff/accept traces).
- **Saturated / Approaching Ceiling (`7` benchmarks)**: `MirrorCode` (`98.89%`, `claude-fable-5.2`), `HumanEval` (`98.78%`, `o4-mini`), `RE-Bench` (`97.44%`, `claude-opus-4.6`), `WeirdML` (`93.57%`, `gpt-6-astra`), `MBPP` (`90.74%`), `SWE-bench Verified` (`83.47%`, `claude-opus-4.7`), `SWE-bench Lite` (`58.33%`).
- **Active Frontier Resistance**: `Aider Polyglot` (`88.0%`), `Terminal-Bench` (`87.42%`, `gpt-6-astra`), `LiveCodeBench` (`87.3%`, `o4-mini`), `GSO-Bench` (`88.24%`), `MLE-bench` (`80.3%`, `gemini-3-pro`), `FrontierSWE` (`69.94%`, `claude-fable-5.2`), `KernelBench` (`72.0%`), `FrontierCode` (`54.64%`), `PostTrainBench` (`44.65%`), `TheAgentCompany` (`42.9%`), `SWE-bench Multimodal` (`35.98%`), and `SciCode` (`7.31%`).

## Structural Bottlenecks & Counter-Evidence
1. **Two-Sided Code Squeeze (`P3.04`)**: Monthly Stack Overflow human questions collapsed **`-99.32%`** (`105,740 → 714/mo`, `6.80`-month half-life) while public GitHub repo creation exploded `+187%` to `95.65M/yr` (`2026` YTD) — starving fresh human debugging explanations for post-2022 APIs while flooding public repos with AI-scaffolded code.
2. **Real-World RCT Reality Gap (`P2.11`)**: Despite `83%+` on `SWE-bench Verified`, METR's randomized controlled trial of experienced open-source maintainers on mature repositories measured a **`-19%` wall-clock slowdown** (even as developers *perceived* a `+20%` speedup) due to code-review rework and tacit codebase context gaps.
3. **Copyright Exposure (`P3.10`)**: Lowest legal friction among commercial domains after *Doe v. GitHub* dismissed core DMCA § 1202 claims (`2024-06`), reinforced by `913.2B` permissive tokens in `The Stack v2`.
