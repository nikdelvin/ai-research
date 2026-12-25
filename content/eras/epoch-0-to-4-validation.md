# Ring 1A Empirical Theory Validation: Epochs 0–4, 4-Factor Growth Accounting, 3-Stage Proliferation Lag & Biological Efficiency Baseline (`P2.15`)

> **Status**: Phase 2 (`Ring 1A`) Capstone Validation Dossier *(Full-Inventory Zero-Gap Milestone & 11-Round Zero-Flaw Convergence Certified)* · **Date**: `2026-12-25`  
> **Reproducible Engine**: `bun run analyze:ring1a [--json]` ([ring1a-analysis.ts](../../packages/cli/src/ring1a-analysis.ts)) reading `dist/ai-research.sqlite`  
> **Empirical Corpus**: `24,644` canonical records across `1,199` deduplicated models (`22` Tier-1 + `1,177` Tier-2; audited in [model-coverage-inventory.md](../audits/model-coverage-inventory.md): **`0 / 17,985` (`0.0%`) `unfilled_gap`**, **`1,199 / 1,199` (`100.0%`)** local `.md` artifacts [`249` verbatim OSI open-cards + `830` grounded analytical digests], **`0 / 1,199`** thin/corrupt/non-English description stubs, **`1,196 / 1,199` (`99.7%`)** official lab/paper provenance [`252` Grade `A` + `755` Grade `B` + `189` Grade `C`, `3` audited Grade `D` hubs, `0` Grade `E`/`F`]), `9,223` deduplicated eval observations (`100` populated / `114` registered benchmarks across `490` evaluated models), `5,193` composite index points, `2,598` pricing points, `566` compute records (`336` with `training_tokens_trillions`), `1,161` primary sources (`249` verbatim OSI open-cards + `830` grounded analytical digests), `10` academic-share years (`2017–2026`), and `4` real-world developer RCTs.

---

## Executive Verdict — Ring 1A Hypotheses Audited Against Live Data

Every quantitative claim below is derived deterministically from `dist/ai-research.sqlite`. Rather than confirming our initial `SPEC.md` priors uncritically, live Ring 1A evidence **confirms three core structural theses**, **sharply refines two**, and **exposes severe identification & ecological limits** that carry forward into Papers II–VIII.

| Ring 1A Thesis (`SPEC.md`) | Empirical Verdict | Headline Verified Evidence (`2017–2026`) |
| :--- | :---: | :--- |
| **1. Epoch 3 → Epoch 4 Discontinuity (`Q2–Q3 2024` / `o1` RLVR)** | **Confirmed & Refined (`Q2–Q3 2024` Transition + `4A`/`4B` Split)** | Closed ECI frontier velocity accelerated **`3.45×`** at `o1` (`2024-09-12`: `+4.96 → +17.10 ECI/yr`, Chow $F(2,21)=28.45, p=1.05\times 10^{-6}$, within-regime Durbin-Watson `d=1.25`), while an unconstrained **Quandt-Andrews sup-F sweep** ($m=20$) peaks at `2024-05-13` (`GPT-4o`, $\sup F = 32.50, p_{\text{bonf}} \le 7.44\times 10^{-6}$, `5.35×` from `+3.23` plateau) and non-running-max quarterly closed max ($n=16$) confirms H1-2024 acceleration (`2024-Q1/Q2` $p_{\text{bonf}} \le 0.025$) sustained at `+18.63 ECI/yr` through late 2026. Independently, full `2019–2026` anchor-dated `METR v1.0 p50` (`n=17`, `201.1d` pooled) breaks at `o1` (`226.9 → 145.7d`, $p=0.0131$) and `v1.1` breaks sharply (`255.4 → 105.4d`, $p=3.00\times 10^{-7}$), whereas excluding extrapolated sub-30s `2019–2020` anchors (`>=0.5 min`, `2022–2026`) renders `METR v1.0 p50` a **smooth `168.8`-day exponential** ($R^2=0.970, p=0.392$) while `v1.1` retains its break ($p=3.38\times 10^{-4}$, partially reflecting `v1.0 → v1.1` Inspect/suite scissor shifts). Late-2026 exposes an internal **Epoch 4A vs. 4B split**: release-anchored post-launch verifiable saturation fell `34.2 → 16.3 → 4.3` mos across `2018–2026` (`n=39` post-launch / `43` total saturated across `100` populated benchmarks, excluding oracle-feedback `aisi-inference-scaling`), yet open-ended research (`PaperBench 26%`, `FrontierRSI 32.5%` / `posttrain 0–16.8%`), continual learning (`CL-bench 27.9%`), and enterprise reliability (`WorkArena L3 11.5%`, `tau2 pass^4 <=48.6%`) stall below `50%`. |
| **2. 4-Factor Growth Accounting ($C_{\text{train}} \times A_{\text{algo}} \times D_{\text{eff}} \times C_{\text{test-time}}$)** | **Confirmed (With Opacity Bound)** | Macro frontier FLOPs scaled **`+0.65 OOM/yr` (`4.46×/yr`, $R^2=0.975$)** across `2017–2026`. Matched `compute × ECI` OLS (`n=54`, $R^2=0.921$) attributes **`+7.86 ECI` per `10×` FLOPs** ($p=2.3\times 10^{-11}$) + **`+14.31 ECI/yr`** non-FLOP progress ($p=5.4\times 10^{-15}$), while backfilled orthogonal `reasoning_effort` ladders add **`+14.14pp` median** (`+40.71pp` max, `n=19`) on `FrontierMath` and **`+6.28pp` median** (`+20.96pp` max, `n=26`) on `GPQA Diamond`, yet saturate at `xhigh → max` on `Terminal-Bench 4.1` (`-1.21pp..+0.30pp`). **Identification caveat**: only `7.5%` of closed ECI models disclose FLOPs (overall disclosure fell `79.5% → 10.8%`), and Epoch token counts represent total pre-training + post-training tokens processed rather than unique corpus size. |
| **3. Cost-for-Constant-Capability Deflation** | **Confirmed (Dual-Scope Reconciled)** | Combining immutable LiteLLM Git commits with OpenRouter & Models.dev floors (`n=2,598` rows, excluding `6` verified corrupt upstream rows): `ECI>=120` fell **`865.8×`** All-Host (`8.10×/yr`, `\$37.50 → \$0.0433/M` `inkling-2-mini`) / **`681.8×`** Major-Cloud (`7.52×/yr`, `\$0.055/M` `qwen3.7-flash`; `652.2×` LiteLLM-only `\$0.0575/M`), `ECI>=140` fell **`606.1×`** All-Host / **`477.3×`** Major-Cloud, and `ECI>=160` fell **`548.8×`** All-Host / **`337.5×`** Major-Cloud (`\$0.200/M` `claude-haiku-5.5`) in 9 months. Solved-task `ARC-AGI-1/2` cost fell `181×–714×`. |
| **4. 3-Stage Proliferation Lag (`Closed → Open → Consumer HW`)** | **Refined (U-Curve, Not Monotonic Collapse)** | **Prior prior (`~2–6` mo monotonic convergence) falsified in 2026**: Lag 1 dropped from `13.2 mo` (`ECI 120`, `2024`) to a **`4.3–5.7 mo` trough** (`ECI 135–140`, `DeepSeek-R1`, early `2025`), then **re-widened to `6.7–8.0 mo`** (`ECI 145–160`, `2026`) as contemporaneous closed-vs-open gap expanded from `-5.56` ECI (`2025-Q3`) back to **`-16.17` ECI (`2026-Q4`; `-18.50` OSI-permissive)** and frontier open weights ballooned to `754B–2,780B` custom-licensed MoEs (`N=410` live HF audit: OSI share traces `91.7% [2020] → 35.3% [2023] → 72.7% [2025] → 66.0% [2026]`). Backfilling `73` exact live HF `safetensors.total` parameter counts sharpens Lag 2 to **`+4.2–8.9` mo** (`9.3–14.7` mo total to `<=36B` `24–32 GB` GPUs across `ECI 125–155`, with **`Muse-Glimmer-1.5 29.78B`** reaching `ECI 155` on consumer 24 GB GPUs in `12.2 mo` total). |
| **5. Academic Frontier Collapse & Citation Asymmetry** | **Confirmed** | Pure-academic share of notable frontier models collapsed monotonically **`34.55% (2017) → 0.00% (2026)`** (industry-academic collabs `30.88% → 0.84%`). Industrial model reports (`median 12,564 cites/yr`; `GPT-4 21,039/yr` with zero architecture disclosure) capture **`23.5×` median (`15×–32×`)** higher citation velocity than `L4` open-science models (`Pythia 970/yr`, `OLMo 2 535/yr`, `OLMo 1 436/yr`). |
| **6. Biological Efficiency Baseline (`~20W` / `100M–1B` Tokens)** | **Confirmed (Order-of-Magnitude Gap)** | Linguistic pre-training tokens hit **`50T`** (`Microsoft MAI-Base-2`; `45T` `DeepSeek-V4.1-Flash`), **`50,000×–500,000×`** human childhood linguistic input (`100M–1B` words). Peak training cluster power hit **`232.67 MW`** (`GPT-6 Astra`), **`11.63M×`** the `20 W` human brain. At inference, `165` audited `Terminal-Bench` runs consume a median **`11.98M` tokens/task** (`max 83.24M`), implying **`33×–666×`** (`max 231×–4,625×`) the energy of a `20 W` human brain working 30 minutes (`36 kJ`) under `0.1–2.0 J/token` hardware bounds. |

---

## Pillar 1 — Epoch 0–4 Discontinuities, Structural Breaks & Benchmark Half-Lives

### 1.1 Statistical Test of the Epoch 3 → Epoch 4 Inflection (`2024-09-12`)

To test whether the introduction of large-scale RLVR reasoning and test-time compute (`OpenAI o1`, `2024-09-12`) represents a genuine structural break rather than smooth pre-training extrapolation, we run exact Chow structural-break F-tests across **four independent longitudinal series** (`Epoch ECI` strict closed frontier, `Epoch ECI` quarterly closed max sensitivity check, `METR Time Horizon v1.0`, and `METR Time Horizon v1.1`):

| Series | Breakpoint (`o1`) | `n` (`pre` / `post`) | Pre-Break Rate | Post-Break Rate | Acceleration | Chow $F$ (`df1, df2`) | Exact $p$-value |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Epoch ECI — Closed Strict Frontier** *(within-regime DW=`1.25`)* | `2024-09-12` | `25` (`6` / `19`) | `+4.96 ECI/yr` ($R^2=0.819$) | **`+17.10 ECI/yr`** ($R^2=0.983$) | **`3.45×`** | `F(2, 21) = 28.45` | **`1.05 × 10⁻⁶`** |
| **Epoch ECI — Quarterly Closed Max** *(non-running-max)* | `2024-09-12` | `16` (`7` / `9`) | `+9.41 ECI/yr` ($R^2=0.713$) | **`+17.55 ECI/yr`** ($R^2=0.980$) | **`1.86×`** | `F(2, 12) = 5.72` | **`0.0180`** |
| **METR `v1.0` `p50` — Full `2019–2026`** *(official protocol)* | `2024-09-12` | `17` (`7` / `10`) | `226.9 days` *(pooled `201.1d`, $R^2=0.976$)* | **`145.7 days`** | **`1.56×`** | `F(2, 13) = 6.17` | **`0.0131`** |
| **METR `v1.0` `p80` — Full `2019–2026`** *(official protocol)* | `2024-09-12` | `13` (`7` / `6`) | `238.4 days` *(pooled `210.9d`, $R^2=0.977$)* | **`152.4 days`** | **`1.56×`** | `F(2, 9) = 7.37` | **`0.0127`** |
| **METR `v1.1` `p50` — Full `2019–2026`** *(official protocol)* | `2024-09-12` | `18` (`7` / `11`) | `255.4 days` *(pooled `182.6d`, $R^2=0.931$)* | **`105.4 days`** | **`2.42×`** | `F(2, 14) = 52.84` | **`3.00 × 10⁻⁷`** |
| **METR `v1.1` `p80` — Full `2019–2026`** *(official protocol)* | `2024-09-12` | `17` (`7` / `10`) | `295.2 days` *(pooled `195.9d`, $R^2=0.916$)* | **`120.2 days`** | **`2.46×`** | `F(2, 13) = 55.04` | **`4.51 × 10⁻⁷`** |
| *Sensitivity:* **METR `v1.0` `p50` `2022–2026`** *(`>=0.5 min`)* | `2024-09-12` | `15` (`5` / `10`) | `186.5 days` *(pooled `168.8d`, $R^2=0.970$)* | `145.7 days` | `1.28×` *(smooth)* | `F(2, 11) = 1.02` | `0.3916` *(n.s.)* |
| *Sensitivity:* **METR `v1.1` `p50` `2022–2026`** *(`>=0.5 min`)* | `2024-09-12` | `16` (`5` / `11`) | `222.6 days` *(pooled `137.0d`, $R^2=0.945$)* | **`105.4 days`** | **`2.11×`** | `F(2, 12) = 16.73` | **`0.00034`** |

**Key Observations, Autocorrelation & Non-Running-Max Sensitivity**:
1. **Two-Stage Q2–Q3 2024 Regime Transition & Running-Max Autocorrelation Caveat**: Because running-max envelopes induce positive serial correlation (verified within-regime piecewise **Durbin-Watson `d = 1.249 < 1.5`** on the 25-point frontier, making classical OLS $p$-values mildly anti-conservative) and a fixed-date Chow test cannot identify the peak break date, we pair an unconstrained **Quandt-Andrews sup-F sweep** on the strict frontier ($m = 20$) with an identical sweep on the **non-running-max Quarterly Closed Max** series ($n = 16, m = 11$):
   - **Strict Frontier (`m = 20`)**: #1 Peak `2024-05-13` (`GPT-4o`, `F = 32.50`, `+3.23 → +17.27 ECI/yr`, `5.35×`, **$p_{\text{bonf}} \le 7.44 \times 10^{-6}$**); #2 `2024-04-09` (`GPT-4 Turbo`, `F = 31.73`); #3 `2024-06-20` (`Claude 3.5 Sonnet`, `F = 30.52`); #4 `2024-09-12` (`o1-mini`, `F = 28.45`, $p_{\text{bonf}} \le 2.11 \times 10^{-5}$); #5 `2024-12-05` (`o1`, `F = 17.84`).
   - **Non-Running-Max Quarterly Closed Max (`m = 11`)**: Peaks at `2023-Q4` (`F = 25.37`, $p_{\text{bonf}} \le 5.38 \times 10^{-4}$, driven by Q3-2023 lacking a flagship closed launch) and stays Bonferroni-significant across **`2024-Q1` (`F = 12.16, p_{\text{bonf}} = 0.0143`)** and **`2024-Q2` (`F = 10.60, p_{\text{bonf}} = 0.0245`)**, whereas `2024-Q3` (`p_{\text{bonf}} = 0.056`) and `2024-Q4` (`F = 5.72, p_{\text{bonf}} = 0.198`) do not survive multiple-testing alone.
   - **Interpretation**: Both running-max and non-running-max tests converge on a **two-stage 2024 H1–H2 regime transition** rather than a single-day `o1` step: `GPT-4 Turbo`, `GPT-4o`, and `Claude 3.5 Sonnet` broke out of the 2023–early-2024 plateau, and `o1`/RLVR institutionalized and sustained the `+17.1–18.6 ECI/yr` trajectory through late 2026.
2. **Honest METR `v1.0` vs. `v1.1` & Start-Date Sensitivity (Anchor-Date Protocol)**: Ordering METR horizons strictly on METR's official benchmark publication dates (`cp.observed_at`) — preserving `2019-02-14` `GPT-2` (`0.0538 min`), `2020-05-28` `davinci-002` (`0.1441 min`), and `2022-03-15` `text-davinci-002` (`0.5992 min`) — exposes an important start-date boundary:
   - **Full `2019–2026` Official Protocol (`> 0 min`)**: Reproduces METR's published ~7-month doubling (`v1.0 p50`: `201.1d` pooled, $R^2=0.976$; `p80`: `210.9d`) and shows significant acceleration after `o1` on both `v1.0` (`p = 0.013`) and `v1.1` (`p \le 4.5\times 10^{-7}`).
   - **`2022–2026` Sensitivity (`>= 0.5 min`, excluding sub-30s extrapolated `GPT-2`/`davinci-002`)**: **`METR v1.0 p50` (`n = 15`) shows NO statistically significant structural break** (smooth `168.8d` exponential, $R^2 = 0.970$, `F(2, 11) = 1.02, p = 0.392`; `v1.0 p80` `p = 0.103`), whereas `METR v1.1` still breaks sharply (`222.6 → 105.4d`, $p = 3.38\times 10^{-4}$; `p80` `739.3 → 120.2d`, $p = 2.10\times 10^{-4}$), partly reflecting the `v1.0 → v1.1` Inspect/suite scissor shift (`find-metr-p50-vs-p80-reliability-cliff-and-v11-scissor-2026`). **Epoch ECI therefore carries the primary statistical weight for the 2024 acceleration**, corroborated by METR with transparent `2019` vs. `2022` window sensitivity.

### 1.2 Era-Stratified Benchmark Saturation Half-Life & The Internal Epoch `4A` vs. `4B` Split

Across `100` populated benchmarks in SQLite (with multi-split guards isolating `PaperBench full`, `FrontierRSI overall`, `WorkArena L3`, `tau2-bench 1.0.1 pass^4`, and single-rollout audited `OSWorld-Verified`, and excluding UK AISI `aisi-inference-scaling` oracle `answer_feedback` subsets), **`43` benchmarks have crossed `>= 90%` of their human baseline or absolute ceiling**. To eliminate retroactive ingestion-date inflation from 2025–2026 unified evaluation runs (`EvalEval EEE`, `HF Open LLM`, `HELM`) run against older 2018–2024 checkpoints, we anchor each benchmark's first capability crossing to `max(introduced_date, min(model.release_date, eval.observed_at))`. Separating **`4` launch-saturated benchmarks (`halfLifeMonths <= 1.0`: `CASP14 GDT 0.0 mo` [solved by AlphaFold 2 at CASP14], `DTBench 0.0 mo`, `Surface Evolver 0.0 mo`, and `HarmBench 0.9 mo` crossed by `claude-3-opus` 27 days post-paper)** leaves **`n = 39` genuine post-launch saturations** (overall median **`16.5` months**, incl. pre-2018 `ImageNet-1K` at `79.9 mo`) and reveals an **`8.0×` compression in benchmark longevity** plus an earlier 2018–2019 Transformer/BERT NLP burst:

- **`2018–2022` Introductions (`n = 15` post-launch, excl. `CASP14 0.0 mo`) — Median `34.2` Months**: Captures both the rapid 2018–2019 pre-training NLP burst (`SQuAD 2.0 4.0 mo`, `GLUE 5.7 mo`, `SuperGLUE 5.7 mo` solved by `BERT`/`RoBERTa`/`T5`) and the multi-year hard-reasoning wave (`GSM8K 16.5 mo`, `MMLU 30.2 mo`, `MATH 32.1 mo`, `MedQA 32.5 mo`, `HumanEval 34.2 mo`, `MBPP 41.7 mo`, `HellaSwag 45.8 mo`, `PIQA 48.5 mo`, `WinoGrande 49.4 mo`, `OpenBookQA 50.7 mo`, `ARC-AGI-1 72.4 mo`, `AI2 ARC-Challenge 76.3 mo`; pre-2018 `ImageNet-1K` `79.9 mo`).
- **`2023–2024` Introductions (`n = 12` post-launch, excl. `HarmBench 0.9 mo`) — Median `16.3` Months**: `RE-Bench` (`7.5 mo`), `GPQA Diamond` (`12.5 mo`), `MathVista` (`12.6 mo`), `IFEval` (`14.6 mo`), `GPQA Main` (`14.9 mo`), single-rollout audited `OSWorld-Verified` (`15.9 mo`, `gpt-5` `65.77%`), `SimpleBench` (`16.6 mo`), `MMLU-Pro` (`17.5 mo`), `Cybench` (`17.7 mo`), `FrontierMath` (`19.0 mo`), `LIBERO` (`22.6 mo`), `SimpleQA` (`24.2 mo`).
- **`2025–2026` Introductions (`n = 11` post-launch, excl. `2` launch-saturated) — Median `4.3` Months**: `MirrorCode` (`2.2 mo`), `Furniture Assembly` (`2.3 mo`), `Mystery Game Puzzles` (`2.9 mo`), `Fiction LiveBench` (`3.4 mo`), `EBR-Bench` (`3.9 mo`), `ProofBench` (`4.3 mo`), `ARC-AGI-3` (`5.3 mo` under Provider Adapter), `AIME 2025` (`6.1 mo`), `Chess Puzzles` (`11.7 mo`), `ARC-AGI-2` (`14.5 mo`), `WeirdML` (`16.7 mo`). *(Note: `SWE-bench Pro` was removed from saturation after Round-3 audit discovered UK AISI's `aisi-inference-scaling` EEE rows used oracle `answer_feedback` + `max_retries=3` on `n=5..12` subsets.)*
- **The Unresolved Epoch `4B` Frontier (Hardest Active Holdouts, All `< 50%` Through Dec 2026)**:

| Active Holdout Benchmark | Domain | Peak Audited Score | Peak Model | Human Baseline | Binding Structural Bottleneck |
| :--- | :--- | :---: | :--- | :---: | :--- |
| **`SciCode`** | Scientific Coding | **`7.31%`** | `claude-opus-4.1` | `n/a` | Multi-step research physics/chem code composition |
| **`WorkArena L3`** | Enterprise GUI SaaS | **`11.50%`** | `openai/gpt-5` | `n/a` | Compounding `p^n` enterprise workflow decay |
| **`WindowsAgentArena`** | Windows Desktop GUI | **`19.50%`** | `gpt-4-turbo-nov-2023` | `74.5%` | Cross-app OS grounding & eval staleness |
| **`MazeBench`** | Spatial / OOD Planning | **`22.00%`** | `claude-fable-5.2` | `n/a` | OOD spatial search without symbolic verifier |
| **`PaperBench` (`full`)** | AI R&D Replication | **`26.00%`** | `openai/o1` (36h) | `41.4%` | Long-horizon multi-file scientific reproduction |
| **`CL-bench`** | Continual Learning | **`27.90%`** | `openai/gpt-5.4` | `n/a` | Online weight/memory adaptation (`blk/continual-online-learning`) |
| **`FrontierRSI` (`bench/rsi-bench`)** | Open-Ended RSI | **`32.50%`** *(post-train `0–16.8%`)* | `gemini-4-neon` | `n/a` | Non-verifiable post-training RL/algorithmic discovery |
| **`Remote Labor Index (RLI)`** | Remote Knowledge Work | **`41.25%`** | `claude-fable-5.2` | `n/a` | Ambiguous real-world client deliverables |
| **`TheAgentCompany`** | Simulated Workplace | **`42.90%`** | `deepseek-v3.2-exp` | `n/a` | Multi-app enterprise coordination & recovery |
| **`PostTrainBench`** | Post-Training AI R&D | **`44.65%`** | `claude-fable-5.1` | `n/a` | Self-improvement beyond fixed verifier loops |
| **`tau2-bench v1.0.1` (`pass^4`)** | Multi-Trial Tool Reliability | **`48.60%`** *(0 models `>50%`)* | `qwen3.5-397b-a17b` | `n/a` | Multi-trial enterprise SLA consistency (`blk/compounding-step-decay`) |
| **`GDPval`** | Economic Task Value | **`49.70%`** | `openai/gpt-5.2` | `n/a` | Economically valuable unstandardized workflows |

**Refinement for `SPEC.md`**: While preserving all 5 canonical `era_id`s in `data/registries/eras.yaml`, empirical reality cleanly subdivides Epoch 4 into **Epoch `4A` (Verifiable RLVR Reasoning, `Sep 2024–2026`)**, where static/verifiable math, puzzles, CTF, and isolated code tasks collapse in `7–19` months, and **Epoch `4B` (Long-Horizon Agents, Continual Learning & Wave 3 Computer Use, `2025–Present`)**, where enterprise multi-step composition, continual learning, multi-trial consistency, and autonomous post-training R&D remain stuck at `7%–50%`.

---

## Pillar 2 — 4-Factor Growth Accounting ($C_{\text{train}} \times A_{\text{algo}} \times D_{\text{eff}} \times C_{\text{test-time}}$)

### 2.1 Macro Pre-Training Compute Scaling (`2017–2026`, `n = 438` FLOP Records)

Across `2017–2026`, maximum disclosed/estimated annual frontier pre-training compute scaled at **`+0.650 OOM/yr` (`4.46×/yr`, `SE = 0.037`, $R^2 = 0.9751, p = 1.07 \times 10^{-7}$)** — climbing `~10^6×` from `8.43 × 10^20` FLOPs (`2017`) to **`9.40 × 10^26` FLOPs** (`2026`, `openai/gpt-6-astra` at `232.67 MW`):

| Year | Total Models (`models ∪ tier2`) | Models w/ FLOPs | FLOP Disclosure Rate | Max Frontier FLOPs | Max Linguistic Tokens (`T`) | Max Training Power (`MW`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `2017` | `55` | `20` | `36.4%` | `8.43 × 10²⁰` | `0.087 T` | `0.03 MW` |
| `2018` | `38` | `25` | `65.8%` | `8.74 × 10²¹` | `1.450 T` *(GPipe)* | `0.24 MW` |
| `2019` | `71` | `41` | `57.7%` | `1.08 × 10²³` | `0.167 T` | `0.94 MW` |
| `2020` | `51` | `34` | `66.7%` | `3.14 × 10²³` | `1.000 T` | `5.10 MW` |
| `2021` | `83` | `66` | **`79.5%`** *(peak)* | `2.05 × 10²⁴` | `4.900 T` | `3.71 MW` |
| `2022` | `96` | `62` | `64.6%` | `2.74 × 10²⁴` | `2.080 T` | `4.20 MW` |
| `2023` | `164` | `71` | `43.3%` | `5.00 × 10²⁵` | `6.705 T` | `38.42 MW` |
| `2024` | `160` | `46` | `28.8%` | `3.80 × 10²⁵` | `18.000 T` | `22.62 MW` |
| `2025` | `202` | `42` | `20.8%` | `5.00 × 10²⁶` | `36.000 T` | `109.95 MW` |
| `2026` | `279` | `30` | **`10.8%`** *(trough)* | **`9.40 × 10²⁶`** | **`50.000 T`** | **`232.67 MW`** |

### 2.2 Cross-Sectional `compute × ECI` Growth Decomposition & The Opacity Identification Wall

Regressing `epoch_eci` against pre-training FLOPs, calendar time (capturing algorithmic efficiency + data quality + post-training/RLVR drift), and Epoch 4 TTC status across the `n = 54` matched `compute × ECI` models (per-model aggregated `compute_agg`, after merging split-identity twins `Kimi K2`, `Mistral Large 4`, and `Qwen3-235B-A22B-Jul-2025`; `Model A`, $R^2 = 0.9214$, adj. $R^2 = 0.9167$) and the `n = 35` sub-sample also disclosing pre-training tokens (`Model B`, $R^2 = 0.9416$, adj. $R^2 = 0.9359$) yields:

- **Model A (`n = 54`)**:
  $$\text{ECI} = 104.44 + \mathbf{7.86}\,\bigl(\log_{10}\text{FLOPs} - 25\bigr) + \mathbf{14.31}\,(\text{Year} - 2023) + 0.22\,\mathbb{I}_{\text{Epoch4/TTC}}$$
  - $\beta_C = +7.86$ ECI per $10\times$ pre-training FLOPs (`SE = 0.92`, $t = 8.56, p = 2.27 \times 10^{-11}$).
  - $\beta_{\text{year}} = +14.31$ ECI/yr at constant pre-training FLOPs (`SE = 1.30`, $t = 11.03, p = 5.39 \times 10^{-15}$).
  - $\beta_{\text{TTC dummy}} = +0.22$ (`SE = 3.32`, $p = 0.95$) — statistically absorbed into the post-2024 time slope due to collinearity!
- **Model B (`n = 35`)**:
  - $\beta_C = +9.93$ ECI per $10\times$ FLOPs ($p = 0.0011$), $\beta_{\text{year}} = +14.18$ ECI/yr ($p = 2.73 \times 10^{-9}$), while $\beta_{\text{tokens}} = +1.82$ ($p = 0.715$, collinear with $\text{FLOPs} \approx 6 N D$).

**Critical Econometric Finding**: At face value, $\beta_{\text{year}} / \beta_C = 14.31 / 7.86 = \mathbf{1.82\text{ OOM/yr}}$ (`~66×/yr` effective pre-training compute reduction) — far faster than Ho et al.'s `~3×/yr` pre-training algorithmic rate — for **three structural reasons**:
1. **Conflation of Algorithms, Curated Data, and Unmeasured Post-Training/TTC**: Post-2024 models invest massive undisclosed RLVR compute and inference-time reasoning tokens that are absent from `training_flops_mid` and load directly onto $\beta_{\text{year}}$.
2. **Severe Closed-Lab Disclosure Selection Bias**: Across all `291` ECI models, **only `7.5%` of closed API models** disclose or have estimated FLOPs vs. **`29.7%` of open-weight models** (and overall disclosure across `1,199` models fell from `79.5%` in `2021` to `10.8%` in `2026`). Observational cross-lab regressions therefore **cannot** cleanly separate $A_{\text{algo}}$ from $C_{\text{test-time}}$ without controlled within-model experiments.
3. **Total Processed Tokens vs. Unique Corpus Stock**: Epoch's `training_tokens_trillions` (`36T–50T` in `2025–2026`) reflects total multi-epoch + synthetic/post-training tokens processed rather than unique human-authored tokens (which Phase 3 will separate via deduplication & upsampling waterfalls).

### 2.3 Controlled Within-Model $C_{\text{test-time}}$ Scaling vs. Cost-for-Constant-Capability

Holding model weights strictly frozen isolates true $C_{\text{test-time}}$ marginal returns across three regimes:
1. **Hard Verifiable Math & Science (Orthogonal `reasoning_effort: low → high/xhigh/max`)**: Raising inference reasoning effort adds **`+14.14pp` median** (`+40.71pp` max, `n = 19` paired models) on `Epoch FrontierMath` and **`+6.28pp` median** (`+20.96pp` max, `n = 26` paired models) on `GPQA Diamond`.
2. **Multi-Step Container Engineering (`Terminal-Bench 4.1`, Harbor-audited)**: Scaling `low → high/xhigh` delivers `+9.1pp` to `+18.5pp`, but pushing `xhigh/high → max` saturates completely (`GPT-6 Astra` `60.00% → 60.30%` [`+0.30pp`] at `1.44×` cost `\$6.88 → \$9.90`; `Claude Fable 5.1` `57.58% → 57.27%` [`-0.31pp`] at `1.28×` cost `\$14.76 → \$18.92`; `Claude Opus 5` `53.33% → 52.12%` [`-1.21pp`] at `\$18.44 → \$18.09`).
3. **Interactive Continual Reasoning (`ARC-AGI-3`, `n = 77` matched pairs)**: Architecture beats brute-force compute — provider-native memory (`Provider Adapter`) beats generic note-taking `Standard` on **`77 / 77` pairs (`+22.49pp` median, `+80.58pp` max)** while **cutting total suite cost (`0.82×` median cost ratio)**, whereas brute-force `ARC-AGI-1/2` `Refinement` scaffolds pay `8.3×–37.7×` more for `+8–23pp`.
4. **Dual-Scope Cost-for-Constant-Capability Deflation (`pricing_perf × epoch_eci`, `2023-Q3 → 2026-Q4`)**: To reconcile `P2.06` (immutable `LiteLLM` first-party/cloud panel) with `P2.15` (all live hosts including OpenRouter aggregators), we report BOTH floors side-by-side:

| Fixed Capability Floor | First Observed Paid Floor | **All-Host Live Floor** *(incl. OpenRouter)* | **Major-Cloud / First-Party Floor** *(`LiteLLM` + `Models.dev`)* |
| :--- | :--- | :--- | :--- |
| **`ECI >= 120`** *(GPT-4)* | `2023-09-30`: `\$37.500/M` (`gpt-4-0314`) | **`865.8×`** (`8.10×/yr`, `\$0.0433/M` `inkling-2-mini`) | **`681.8×`** (`7.52×/yr`, `\$0.0550/M` `qwen3.7-flash`; `652.2×` LiteLLM `gpt-oss-20b`) |
| **`ECI >= 130`** *(Sonnet 3.5)* | `2024-06-29`: `\$6.000/M` (`claude-3.5-sonnet`) | **`138.5×`** (`7.27×/yr`, `\$0.0433/M` `inkling-2-mini`) | **`109.1×`** (`6.60×/yr`, `\$0.0550/M` `qwen3.7-flash`) |
| **`ECI >= 140`** *(`o1`)* | `2024-12-29`: `\$26.250/M` (`openai/o1`) | **`606.1×`** (`25.22×/yr`, `\$0.0433/M` `inkling-2-mini`) | **`477.3×`** (`22.36×/yr`, `\$0.0550/M` `qwen3.7-flash`) |
| **`ECI >= 150`** *(`GPT-5`)* | `2025-09-30`: `\$3.438/M` (`openai/gpt-5`) | **`79.4×`** (`34.82×/yr`, `\$0.0433/M` `inkling-2-mini`) | **`38.2×`** (`19.23×/yr`, `\$0.0900/M` `deepseek-v4-flash-0731`) |
| **`ECI >= 160`** *(`2026 Frontier`)* | `2026-03-29`: `\$67.500/M` (`gpt-5.4-pro`) | **`548.8×`** (`\$0.1230/M` `mistral-5-flash-preview`, 9 mo) | **`337.5×`** (`\$0.2000/M` `claude-haiku-5.5`, 9 mo) |

---

## Pillar 3 — 3-Stage Proliferation Lag (`Closed → Open-Weight → Consumer Hardware`)

### 3.1 Dual Total-Parameter Hardware Envelopes & The Lag 1 U-Curve

Because sparse MoEs (`671B–2,800B` total / `32B–55B` active parameters) still require `~350 GB–1.4 TB` of memory at 4-bit quantization (`Q4_K_M`), **total parameter count** — never active parameter count — gates local hardware deployment. We enforce two explicit 4-bit envelopes:
- **Consumer Single GPU (`24–32 GB` VRAM, e.g., RTX 3090/4090/5090)**: `params_total_b <= 36B`.
- **Prosumer Unified-Memory Workstation (`64–128 GB` RAM, e.g., Mac Studio / dual-GPU)**: `params_total_b <= 125B`.

| ECI Threshold | First Closed Model (`Date`) | First Open-Weight Model (`Date`, `Total B`) | **Lag 1 Any** | **Lag 1 OSI** | **Lag 2 (`<=36B` 24GB GPU)** | **Lag 2 (`<=125B` 128GB)** | **Total Closed → 24GB GPU** |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **`115`** | `gpt-4-0314` (`2023-03-14`) | `mixtral-8x22b` (`2024-04-17`, `140.6B`) | `13.1 mo` | `13.1 mo` | `+0.2 mo` (`phi-3-small-7.4b`) | `+0.0 mo` (`llama-3-70b`) | `13.3 mo` |
| **`120`** | `gpt-4-0314` (`2023-03-14`) | `llama-3-70b` (`2024-04-18`, `70B`) | **`13.2 mo`** | `21.0 mo` (`phi-4`) | `+7.8 mo` (`phi-4`, `14.66B`) | `+0.0 mo` (`llama-3-70b`) | **`21.0 mo`** |
| **`125`** | `claude-3-opus` (`2024-03-04`) | `llama-3.1-405b` (`2024-07-23`, `405B`) | `4.6 mo` | `9.3 mo` (`phi-4`) | `+4.7 mo` (`phi-4`, `14.66B`) | **`+0.0 mo`** (`llama-3.1-70b`) | `9.3 mo` |
| **`130`** | `claude-3.5-sonnet` (`2024-06-20`) | `deepseek-v3` (`2024-12-26`, `671B`) | `6.2 mo` | `7.0 mo` | `+2.3 mo` (`qwq-32b`) | `+2.3 mo` (`qwq-32b`) | `8.5 mo` |
| **`135`** | `o1-mini` (`2024-09-12`) | `deepseek-r1` (`2025-01-20`, `671B`) | **`4.3 mo`** *(trough)* | **`4.3 mo`** | **`+1.5 mo`** (`qwq-32b`) | `+1.5 mo` (`qwq-32b`) | **`5.7 mo`** |
| **`140`** | `openai/o1` (`2024-12-05`) | `deepseek-r1-may-2025` (`2025-05-28`, `671B`) | `5.7 mo` | `5.7 mo` | `+8.9 mo` (`qwen3.5-35b-a3b`) | `+8.9 mo` (`qwen3.5-35b-a3b`) | `14.7 mo` |
| **`145`** | `openai/o3` (`2025-04-16`) | `kimi-k2-thinking` (`2025-11-06`, `1000B`) | **`6.7 mo`** | `7.5 mo` (`v3.2`, `685.4B`) | **`+4.8 mo`** (`gemma-4-31b-it`, `31B`) | `+4.8 mo` (`gemma-4-31b-it`) | **`11.5 mo`** |
| **`150`** | `openai/gpt-5` (`2025-08-07`) | `glm-5.1` (`2026-04-07`, `754B`) | **`8.0 mo`** | `8.0 mo` | **`+4.2 mo`** (`qwen-3.8-27b`, `27B`) | `+4.2 mo` (`qwen-3.8-27b`) | **`12.2 mo`** |
| **`155`** | `gpt-5.2-pro` (`2025-12-11`) | `kimi-k3` (`2026-07-16`, `2800B` custom) | **`7.1 mo`** | `8.0 mo` (`v4-pro-0813`, `1650.5B`) | **`+5.1 mo`** (`muse-glimmer-1.5`, `29.78B`) | `+5.1 mo` (`mistral-5-nano`, `95.2B`) | **`12.2 mo`** |
| **`160`** | `gpt-5.4-pro` (`2026-03-05`) | `kimi-k3.1-pro` (`2026-10-23`, `2780.1B` custom) | **`7.6 mo`** | *Not yet reached* | *Not yet reached* | *Not yet reached* | *Not yet reached* |

### 3.2 Empirical Surprise: Contemporaneous Gap Re-Widening & Full-Population `N = 410` License Cycle

Contradicting the widespread 2025 assumption that open-weight convergence was a one-way ratchet to `< 3` months, our quarterly ECI frontier series (`2023-Q1 → 2026-Q4`) paired with our **full-population live Hugging Face Hub SPDX audit (`N = 410` official open-weight repos, `2018–2026`)** uncovers a clear **U-shaped capability re-divergence and W-shaped licensing wave**:
- **2023-Q1 → 2025-Q3 (Convergence)**: The contemporaneous closed-vs-open ECI gap compressed from `-22.08` ECI (`2023-Q1`, `-33.11` OSI-permissive) to a **trough of `-5.65` ECI (`2025-Q1`) and `-5.56` ECI (`2025-Q3`)**, driven by `DeepSeek-R1` (`MIT`) and `Qwen3` (`Apache-2.0`).
- **2025-Q4 → 2026-Q4 (Re-Widening + MoE Size & License Walls)**: As closed labs accelerated to `+18.63 ECI/yr`, the contemporaneous gap re-widened sharply to **`-11.26` (`2025-Q4`) → `-11.82` (`2026-Q1`) → `-11.07` (`2026-Q3`) → `-16.17` ECI (`2026-Q4`)** — and **`-18.50` ECI for OSI-permissive weights**. Across all `410` verified official HF repos, overall OSI-permissive share is **`237/410` (`57.8%` verbatim snapshots; `238/410` = `58.0%` OSI license)**, tracing a dramatic historical arc: `89.3%` OSI in the academic `2018–2020` era (`25/28`) → a **`35.3%–36.3%` custom-license trough in `2023–2024`** (`24/68` and `29/80`) → a **`72.7%` (`72/99`) OSI rebound peak in `2025`** (`+36.4 pp`) → a **`66.0%` (`64/97`) re-fragmentation pullback in `2026`** concentrated at the `754B–2,780B` frontier tier (`Kimi-K3/K3.1-Pro`, `GLM-5.3/5.4`, `MiniMax-M3`, `Qwen3.8-2.4T`, `Tencent-Hy4`, `Mistral-Large-4`, `Mistral-5`, `Nemotron-3.5 OpenMDW-1.1`).
- **Security & Margin Implication**: Lag 1 has stabilized around **`7–8` months** (not 2 months), while Lag 2 down to single-GPU consumer hardware (`<=36B`) adds **`+4.2–8.9` additional months** (`9.3–14.7` months total from closed frontier to `24–32 GB` GPUs across `ECI 125–155`, capped by `Gemma 4 31B`, `Qwen 3.8 27B`, and `Meta Muse Glimmer 1.5 29.78B` crossing `ECI 155` in `12.2 mo` total). Once small permissive checkpoints (`gemma-4-31b-it`, `qwen-3.8-27b`, `inkling-2-mini 26.4B` at `ECI 151`, `\$0.043/M`) clear Lag 2, commodity API margins at the prior year's frontier still collapse by `100×–866×`.

---

## Pillar 4 — Academic Frontier Collapse & Citation Velocity Asymmetry

Joining `metascience_tfp` (`P2.02`) with `sources` OpenAlex CC0 citation velocities (`P2.14`) quantifies the structural exit of universities from frontier model origination:
- **Pure-Academic Notable Model Share**: **`34.55%` (`2017`) → `22.00%` (`2020`) → `15.13%` (`2023`) → `3.03%` (`2024`) → `1.82%` (`2025`) → `0.00%` (`2026`)**.
- **Industry-Academic Collaborations**: Peaked at `30.88%` (`2019`) and held `25.21%` (`2023`), before collapsing to **`12.12%` (`2024`) → `4.55%` (`2025`) → `0.84%` (`2026`)** (`any_academic`: `52.73% → 0.84%`).
- **`23.5×` Median Citation Velocity Asymmetry**: Across our `26` OpenAlex-indexed foundational papers, frontier industrial model releases (`n = 8`: `GPT-4` `21,038.5/yr`, `GPT-3` `18,280/yr`, `Llama 3` `16,179/yr`, `Qwen3` `14,091.3/yr`, `DeepSeek-R1` `11,036.3/yr`, `LLaMA-1` `10,021/yr`, `Qwen2.5` `6,865/yr`, `DeepSeek-V3` `5,256/yr`) achieve a **median trailing-2yr velocity of `12,563.8 cites/yr`**, vs. **`535.0 cites/yr` median** for fully open-science `L4` model papers (`Pythia` `970/yr`, `OLMo 2` `535/yr`, `OLMo 1` `436/yr`) — a **`23.5×` median (`15×–32×`) disparity** even when closed industrial reports like `GPT-4` disclose zero architectural or training-data details.

---

## Pillar 5 — Biological Efficiency Baseline (`~20 W` Brain / `100M–1B` Linguistic Tokens)

### 5.1 Pre-Training Sample Efficiency & Peak Power Envelopes (`compute.jsonl`)

Excluding non-linguistic `diffusion_media` (`Meta MusicGen`), frontier linguistic pre-training datasets expanded **`575×`** from `2017` (`0.087T`) to `2026` (`50.0T`, `Microsoft MAI-Base-2`; `45.0T` `DeepSeek-V4.1-Flash` & `Thinking Machines Inkling`), while peak training cluster power expanded **`7,756×`** from `0.03 MW` (`2017`) to **`232.67 MW`** (`2026`, `openai/gpt-6-astra`):

| Year | Frontier Linguistic Tokens (`T`) | Sample Ratio vs. Human Childhood (`100M` – `1B` words) | Frontier Peak Training Power (`MW`) | Power Ratio vs. `20 W` Human Brain |
| :---: | :---: | :---: | :---: | :---: |
| `2020` | `1.00 T` | `1,000×` – `10,000×` | `5.10 MW` | `255,000×` |
| `2023` | `6.71 T` | `6,705×` – `67,050×` | `38.42 MW` | `1,921,000×` |
| `2024` | `18.00 T` (`Qwen 2.5`) | `18,000×` – `180,000×` | `22.62 MW` (`Llama 3.1 405B`) | `1,131,000×` |
| `2025` | `36.00 T` (`Qwen3`) | `36,000×` – `360,000×` | `109.95 MW` (`Grok 3`) | `5,497,500×` |
| `2026` | **`50.00 T`** (`MAI-Base-2`) | **`50,000×` – `500,000×`** | **`232.67 MW`** (`GPT-6 Astra`) | **`11,633,500×`** |

### 5.2 First-Principles Agentic Inference Energy Bounds (`Terminal-Bench`, `n = 165` Runs)

Because `compute.jsonl` currently contains zero direct wall-meter `energy_joules_per_task_est` disclosures, we derive transparent **first-principles low/mid/high task-energy bounds** from `165` Harbor-audited `bench/terminal-bench` runs with exact measured `inference_tokens_per_task` (`min 160,523`, **`median 11,983,484`**, `p75 23,603,834`, **`max 83,242,127` tokens/task**; median cost `\$4.40`, max `\$49.98`). Because multi-turn agentic trajectories are heavily KV-cached prefill plus sparse-MoE/frontier decode, we bracket blended H100/B200 serving energy across `0.1 J/token` (aggressive KV-cached/small-active lower bound), `0.5 J/token` (mid blended serving), and `2.0 J/token` (large-model/heavy-decode upper bound), compared against a **`20 W` human brain working 30 minutes (`36.0 kJ`)**:

| Audited `Terminal-Bench` Quantile | Measured Tokens / Task | Est. Task Energy (`0.1 / 0.5 / 2.0 J/tok`) | Ratio vs. 30-Min `20 W` Human Brain (`36 kJ`) |
| :--- | :---: | :---: | :---: |
| **Median Agent Run** (`\$4.40/task`) | `11,983,484` | `1.20 MJ` / `5.99 MJ` / `23.97 MJ` | **`33.3×`** / **`166.4×`** / **`665.8×`** |
| **Max Observed Run** (`\$49.98/task`) | `83,242,127` | `8.32 MJ` / `41.62 MJ` / `166.48 MJ` | **`231.2×`** / **`1,156.1×`** / **`4,624.6×`** |

Even under an aggressive `5×` KV-cache discount below our lower bound (`0.02 J/tok`), a `12M`-token agent run still burns `240 kJ` (`6.7×` a 30-min `20 W` brain) — confirming that while modern inference is orders of magnitude closer to biology than pre-training (`10^1–10^3×` vs. `10^7×`), **long-horizon multi-turn token explosion (`12M–83M` tokens/task) re-opens a 2-to-3 order-of-magnitude biological energy gap** on agentic software engineering.

---

## Pillar 6 — Steelmanned Counter-Evidence, Measurement Caveats & Open Questions

To enforce epistemic neutrality (`SPEC.md` Section 1.3), every headline finding above must be weighed against its strongest counter-evidence from our own Ring 1A audit ledger (`18` prior findings in `data/synthesis/findings.jsonl`):

1. **Counter-Evidence to Linear Extrapolation of the `3.45×` ECI Break**:
   - **Econometric & METR Start-Date Counterfactual**: Within-regime piecewise running-max ECI residuals show positive serial autocorrelation (`Durbin-Watson = 1.25`), non-running-max quarterly closed max places the Bonferroni-significant break in `2023-Q4..2024-Q2` rather than `o1`'s `2024-Q4` alone (`p_bonf = 0.198`), and while full `2019–2026` `METR v1.0 p50` breaks at `o1` (`226.9 → 145.7d, p = 0.013`), restricting to `2022–2026` (`>= 0.5 min`) yields a smooth `168.8`-day exponential with **no structural break (`p = 0.392`)**.
   - **Ecological & RCT Reality Gap**: While ECI climbed to `177.25` and `RE-Bench` saturated at `97.4`, METR's audited Early-2025 OSS Developer RCT (`n=246` tasks, `study-metr-early-2025-oss-dev-rct`) measured a **`-18.8%` slowdown** against a `+20%` perceived speedup (`38.8pp` illusion), and its Late-2025 follow-up broke down under `30%–50%` task withholding with CIs crossing zero (`+4% [-9%, +15%]` new cohort; `+18% [-9%, +38%]` returning). Only the tiny Nov-2026 fixed-task pilot (`n=14`, `Claude Fable 5` vs. `Opus 4.6`, `+80% [-2%, +270%]`) hints at large late-2026 uplift — still crossing zero.
   - **Measurement Noise & Contamination**: Across `P2.07–P2.13`, identical weight-frozen models exhibit `+10pp` median (`+30–42pp` max) coding scaffold spreads (`P2.08`), `+6.7pp` unverified self-report bias on `39/44` pairs, `3.90pp` median / `16.28pp` p90 cross-harness variance across `457` `EEE` pairs (`20–59pp` protocol cliffs, `P2.12`), `+17.5` Elo synchronized LMArena scale drift (`P2.07`), and a `-57.3pp` difficulty-controlled `DeepSeek-V3` contamination collapse on `LiveCodeBench` (`P2.13`).
   - **Post-Training RSI Ceiling**: Despite `54%–72%` scores on verifiable kernel/ML optimization, **all `18` late-2026 frontier models stall at `0.0%–16.8%` on `FrontierRSI` post-training RL/harness self-improvement** (`P2.13`), directly challenging fast-takeoff (`Regime A`) extrapolations from ECI alone.
2. **Counter-Evidence to Open-Weight Retrenchment**:
   - Although Zhipu (`GLM-5.3`), Moonshot (`Kimi-K3/K3.1-Pro`), and Mistral (`Mistral-Large-4`) retrenched licenses and Lag 1 re-widened to `6.7–8.0` mos, pure OSI-permissive models (`DeepSeek-V4 Pro/Flash` `MIT`, `Qwen4` `Apache-2.0`, `Gemma 4` `Apache-2.0`, `Inkling-2-Mini` `26.4B`) still achieved `ECI 151–159` and crushed API pricing `138×–866×` by Dec 2026.
3. **Counter-Evidence to the Biological Sample-Efficiency Gap**:
   - Comparing `50T` text tokens against `100M–1B` human spoken/read words omits massive **multimodal biological sensory bandwidth** (continuous high-resolution vision, proprioception, and auditory streams over 15+ years, roughly `10^14–10^15` visual/sensory bits) plus ~500M years of evolutionary architectural priors encoded in human genomes. The `10^4×–10^5×` ratio applies strictly to *linguistic* sample efficiency, not total multimodal sensory bits.
4. **Handoff to Phases 3–7**:
   - **Phase 3 (`Ring 1B`)** will test how close `50T`-token pre-training runs sit to physical **Wave 1 digital text exhaustion** (`OpenAlex`, `CORE 16,260`, `SWH`, `Common Crawl`) and why labs pivoted to Wave 3 (`Skydive`) telemetry.
   - **Phase 7 (`P7.07–P7.08`)** will upgrade our deterministic Bun/TS OLS & Chow break tests into full hierarchical **PyMC Bayesian 2PL IRT + Bayesian structural-break posterior distributions** with formal uncertainty propagation across missing closed-lab FLOPs.
