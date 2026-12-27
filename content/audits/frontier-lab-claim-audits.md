# Frontier-Lab Claim & Anti-Hype Audit Ledger (`P4.25`)

> **Epistemic & Methodology Banner**: Academic, non-partisan, zero-ad-hominem audit of **dated quantitative and institutional claims** across five frontier labs (**OpenAI**, **Anthropic**, **Google DeepMind**, **Meta AI**, **xAI**) anchored strictly to canonical SQLite view **`v_claim_audits`** (`39` rows = `38` new symmetric 5-lab records + `1` untouched legacy `tesla` row deferred to `P5.03`), deterministic CLI engine **`bun run audit-claims [--json]`** (`packages/cli/src/claim-auditor.ts`), and SHA-256-verified primary sources (`data/observations/sources.jsonl`). **Zero cross-unit pooled `hype_delta` grand mean**: percentage-point spreads, USD list prices, Elo ratings, refusal rates, and robot unit targets are never averaged together.

---

## 1. Executive Verdict & Anti-Hype Scorecard Summary

Across **`39` canonical claim records** (`34` resolved, `5` pending/unverifiable; **`29` SHA-256-verified + `5` honest `null`-SHA** unique primary sources — court dockets & E2 policy pages, zero WAF bypasses), frontier-lab claims exhibit a consistent, symmetric structural pattern rather than a single-company anomaly: **core capability gains, API cost deflation, and select scientific/safety breakthroughs are frequently verified, while headline launch comparisons systematically omit test-time compute (TTC) cost multipliers (`11×–477×`), blur third-party leaderboard scaffolds with native model weights, drop sharply on harder out-of-distribution (OOD) holdouts (`-20.6pp` to `-55.4pp`), miss aggressive automation timelines, and withhold closed pretraining recipes outside court discovery (`E3`).**

| Frontier Lab (`org_id`) | Total | Resolved | `verified` | `partially_verified` | `inflated_or_cherrypicked` | `falsified` | `unverifiable` | `pending` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`openai`** | `8` | `7` | `1` | `3` | `3` | `0` | `1` | `0` |
| **`anthropic`** | `8` | `8` | `1` | `4` | `2` | `1` | `0` | `0` |
| **`google-deepmind`** | `7` | `7` | `1` | `4` | `2` | `0` | `0` | `0` |
| **`meta-ai`** | `7` | `6` | `1` | `2` | `2` | `1` | `1` | `0` |
| **`xai`** | `8` | `6` | `1` | `2` | `3` | `0` | `1` | `1` |
| **`tesla` *(legacy `P5.03`, untouched)*** | `1` | `0` | `0` | `0` | `0` | `0` | `0` | `1` |
| **Total (`v_claim_audits`)** | **`39`** | **`34`** | **`5`** | **`15`** | **`12`** | **`2`** | **`3`** | **`2`** |

**Coverage Across Dimensions & Claim Types (`v_claim_audits`)**:
- **5 `claim_type`s**: `benchmark` (`22`), `safety_rsp` (`6`), `data_disclosure` (`4`), `economic_impact` (`4`), `timeline_forecast` (`3`).
- **8 `audit_dimension`s**: `delta_hype_benchmark` (`6`), `safety_rsp_commitment` (`6`), `scaffold_or_ttc_inflation` (`6`), `contamination_or_holdout_drop` (`5`), `economic_or_deployment_claim` (`5`), `selective_reporting_file_drawer` (`4`), `training_data_disclosure` (`4`), `timeline_forecast_accuracy` (`3`).
- **Boundary Isolation**: At the `P4.25` step-completion baseline, `security_audits` stood at `0` (subsequently populated to `181` in `P4.26–P4.31`) and `forecasts` stood at `0` (subsequently populated to `56` in `P4.32`), while `claim-tesla-optimus-20k-week` line `1` of `data/audits/claim-audits.jsonl` remains byte-for-byte unchanged (`append_only`), projected read-only via SQL `COALESCE` (`timeline_forecast_accuracy`, `units_per_year`, `E2_DISCLOSED_QUALITATIVE`).

---

## 2. Methodology, Exact-Version `Δ_hype`, Epoch MCQ Quarantine & Anti-Pooling Rules

Four mechanical safeguards in `packages/cli/src/claim-auditor.ts` and Validator **Pass `4ad`** (`packages/cli/src/validator.ts`) prevent the silent measurement bugs common in informal "AI hype" tracking:

1. **Exact-Version Scale-Matched `Δ_hype` (`144` valid pairs / `145` cross-version unmatched)**:
   - Live `evals` comparisons join strictly on **`(model_id, benchmark_id, benchmark_version)`**. Cross-version pooling traps (e.g., `anthropic/claude-opus-5` `OSWorld` `verified 93.50%` vs. `v2 31.43%`) are blocked from subtraction, preventing bogus `-62.07pp` artifacts.
2. **Epoch AI Chance-Adjusted MCQ Scale-Mismatch Quarantine (`50` quarantined pairs)**:
   - Canonical `src-epoch-benchmark-data-2026-12-24` (`harness_name = 'lab-self-report'`) stores **chance-adjusted normalized accuracy** `(acc - chance) / (1 - chance)` on 7 legacy MCQ suites (`winogrande`, `mmlu`, `arc-challenge`, `hellaswag`, `piqa`, `openbookqa`, `bbh`). Without quarantine, naive subtraction creates fake negative `Δ_hype` errors such as `meta-ai/llama-2-70b` `OpenBookQA` (`46.93` vs. `83.80` = **`-36.87pp`**), `anthropic/claude-3-sonnet` `WinoGrande` (`50.20` vs. `83.43` = **`-33.23pp`**), `alibaba-qwen/qwen-2.5-72b` `PIQA` (`65.20` vs. `93.74` = **`-28.54pp`**), and `tii/falcon-7b` `BBH` (`5.03` vs. `32.03` = **`-27.00pp`**). All **`50`** pairs are isolated into `scaleMismatchQuarantinedPairs` and excluded from headline summaries.
3. **First-Party vs. Third-Party Leaderboard Harness Attribution (`19` vs. `125` pairs)**:
   - A key empirical correction verified in live SQLite: of **`144` valid exact-version `Δ_hype` pairs**, **`125` (`86.8%`)** represent **third-party scaffold submissions on public leaderboards** (`Ante`, `Meta-Harness`, `Agentless-1.5`, `TongAgents`, `openJiuwen`) and only **`19` (`13.2%`)** represent **first-party lab or Epoch `lab-self-report` rows**. Quoting peak leaderboard numbers without `harness_name` provenance falsely attributes external scaffold engineering to lab misrepresentation.
4. **Two Deviations From Initial `plan.md` Draft (Documented Transparently per Runbook §B2.1)**:
   - *Exact-version grouping in `computeScaffoldAndTtcInflation`*: Grouping by `(model_id, benchmark_id)` without `benchmark_version` conflates `Terminal-Bench 2.1` (`74.61%`, `$0.65`) with `4.1` (`12.12%`, `$29.10`). `claim-auditor.ts` groups strictly on **`(model_id, benchmark_id, benchmark_version)`** and places `Terminal-Bench 2.x → 4.x` cleanly inside Section 6 (holdout transitions).
   - *`meta-ai/llama-4-behemoth` FK*: Absent from `models ∪ models_tier2` (unshipped preview), so `linked_model_id` is honestly `null` rather than minting a phantom checkpoint.

**Pass `4ad` Validator Guarantees**: `linked_model_id` exists in `models ∪ models_tier2`; `|hype_delta - (self_reported_value - independent_value)| <= 0.05` on additive matched units; resolved non-legacy rows require `methodology_caveats.length >= 1`, `independent_source_id !== null`, and `resolution_evaluated_at >= published_at`; non-legacy rows require non-null `audit_dimension`, `metric_unit`, `evidence_tier`, and `counter_evidence_summary`; `published_at >= '2017-01-01'`; `pending` claims require `target_date !== null` or non-empty caveats.

---

## 3. Symmetric Lab-by-Lab Quantitative Scorecards

### 3.1 OpenAI (`8` claims: `1 verified`, `3 partially_verified`, `3 inflated_or_cherrypicked`, `1 unverifiable`)
- **Verified Strength**: Slashed `o3` API list prices **`80%`** on `2025-06-10` (`$10/$40 → $2/$8` per 1M input/output tokens; confirmed verbatim in `pricing_perf` `litellm:openai` and ARC Prize retest reporting zero degradation, `Δ=0.0`). Preparedness Framework v2 (`2025-04-15`) formalized Tracked/Research Categories alongside `o3` HarmBench refusal of **`98.25%–98.40%`**.
- **Audited Gaps**: `o3` `ARC-AGI-1` (`60.83%–61.76%`) fell to **`6.53%–6.63%`** on `ARC-AGI-2` (`-55.13pp`). `FrontierMath` featured prominently without initially disclosing OpenAI commissioned **`300` questions** (`250` with solution access, `50` holdout; Epoch clarification `2025-01-23`), while independent `o3` scored `33.33%` T1–3 v2 vs. **`2.08%`** T4. `o3` `OSWorld` spanned `9.10%–23.00%` native vs. **`56.00%`** with third-party `Agent S2.5` (`+33.00pp`). `GPT-4o` `SWE-bench Verified` third-party scaffolds hit `38.80%` (`Agentless-1.5`) vs. `24.70%` reproduced (`+14.10pp`). `GPT-5.2` `ARC-AGI-2` spanned `0.83%` (`$0.0818`) to `72.90%` (`$38.99`, **`476.65×`** cost). Pretraining mixtures shifted from `GPT-3` `E1` to closed `E2`/`E3` (`NYT v. OpenAI`).

### 3.2 Anthropic (`8` claims: `1 verified`, `4 partially_verified`, `2 inflated_or_cherrypicked`, `1 falsified`)
- **Verified Strength**: `Claude 4 Sonnet` independently achieved **`98.00%–98.38%`** HarmBench StrongREJECT refusal (and `Claude 3 Sonnet` `98.75%`), matching top closed-API safety leaders (`Δ=-0.38pp`).
- **Audited Gaps & Falsified Timeline**: On `2025-03-10` (CFR transcript), CEO Dario Amodei forecast AI writing **`90%` of code in 3–6 months** (`Sep 2025`) and essentially all code within 12 months (`Mar 2026`); audited against mature external engineering repos (`METR` early-2025 RCT **`-18.8%`**, `DORA` `-1.5%` throughput), this economy-wide timeline is recorded as **`falsified`** (steelmanning explicit design/security qualifiers and later greenfield gains). `Terminal-Bench 1.0` (`Claude 4 Sonnet`: `Ante` `54.75%` vs. `24.60%` ind/repro, `+30.15pp`; first-party `Claude Code` was a modest `35.50%`) and `2.0` (`Claude Opus 4.6`: `Meta-Harness` `76.40%` vs. `60.45%` ind/repro, `+15.95pp`) expose peak-scaffold distortion. `Claude Opus 5` `OSWorld` `verified 93.50%` (`openJiuwen`) vs. `83.39%` native CUA (`+10.11pp`) contrasts with `v2 31.43%`. `Claude Opus 4.5` `ARC-AGI-2` scaled `7.78%` (`$0.2152`) → `37.64%` (`$2.4024`, **`11.16×`**). RSP v3.0 (`2026-02-24`) replaced v2.2's unilateral pause with a Roadmap/Risk Report regime; `Bartz`/`Reddit` `E3` filings exposed shadow-book settlement alongside upheld fair-use training.

### 3.3 Google DeepMind (`7` claims: `1 verified`, `4 partially_verified`, `2 inflated_or_cherrypicked`)
- **Verified Strength**: `AlphaFold 2` (CASP14 / *Nature* 2021, `53k+` citations, `tier3`) stands as a verified positive-control breakthrough; `AlphaEvolve` (`+23%` kernel / `+0.7%` Borg, `tier2`) is `partially_verified` (formal constructions reproducible; internal Borg telemetry proprietary).
- **Audited Gaps**: `GNoME` (`2.2M` DFT predictions) / `A-Lab` (`41/58` claimed syntheses) drew independent critiques (`Cheetham & Seshadri 2024`; `Leeman et al. 2024`: **`0/43` independently confirmed truly novel materials**). `Gemini 3 Pro` `ARC-AGI-2` spanned `31.11%` (`$0.8109`) → `54.00%` (`$30.568`, **`37.70×`** cost). `Gemini 2.5 Pro` (Jun 2025) dropped `41.62%` (`ARC-AGI-1`) → `4.93%` (`ARC-AGI-2`, `-36.69pp`). `Gemini 3.1 Pro` `Terminal-Bench 2.0` spanned `59.36%` (`Gemini CLI`) → `80.22%` (`TongAgents`, `+20.86pp`), while `v2.1 → v4.0/4.1` dropped `65.84%` → **`2.73%`**. FSF v2.0 (`2025-02-04`) formalized CCLs alongside closed Gemini training mixtures (`E2`/`E3`).

### 3.4 Meta AI (`7` claims: `1 verified`, `2 partially_verified`, `2 inflated_or_cherrypicked`, `1 falsified`, `1 unverifiable`)
- **Verified Strength**: `Llama 3.1 405B` (`arXiv:2407.21783`) delivered open-weight frontier parity confirmed independently on HELM `MMLU` **`84.50%`**, `MMLU-Pro` `72.30%–73.30%`, and `OpenBookQA` `94.00%` (`Δ=0.0`).
- **Audited Gaps & Falsified Release**: Meta's `Llama 4 Maverick` launch highlighted an experimental chat-tuned variant (`Llama-4-Maverick-03-26-Experimental`, **`1417` Elo**) rather than the public open-weight checkpoint; LMArena released `2,000+` battles and updated policies (`2025-04-08`). Independently, `Maverick` scored `21.04%` `SWE-bench Verified`, `4.45%` `ARC-AGI-1`, **`0.00%`** `ARC-AGI-2`, and `0.69%` `FrontierMath` T1–3 (`ECI 132.27`). `Llama 4 Behemoth` preview (`2025-04-05`) slipped past its 2025 target window (`falsified`; ZDNET/WSJ `2025-05-16`). Open-weight HarmBench refusal sits at **`62.70%–66.10%`** (`Llama 3.1 405B` / `Maverick`) despite Frontier AI Framework v1.0 (`2025-02-03`). `Kadrey v. Meta` (`E3`) exposed Books3/BitTorrent-seeding discovery alongside upheld fair-use training; Meta declined the EU AI Act GPAI Code.

### 3.5 xAI (`8` claims: `1 verified`, `2 partially_verified`, `3 inflated_or_cherrypicked`, `1 unverifiable`, `1 pending`)
- **Verified Strength**: `Grok 4` (`2025-07-09`) independently achieved frontier composite parity — **`ECI 146.56`** vs. `o3` `146.89` (`Δ=-0.33`) and **`METR v1.0 104.85 min`** vs. `o3` `91.44 min` (`119.73 min` v1.1).
- **Audited Gaps**: `Grok 4` `ARC-AGI-2` spanned `15.98%` (`$2.1298`) → `29.44%` (`$30.40`, **`14.27×`** cost; `ARC-AGI-1`: `66.67%` @ `$1.0136` → `79.60%` @ `$8.42`, **`8.31×`**; R6 erratum: distinct model `xai/grok-4-fast` at `5.28%` / `$0.0610` and `48.50%` / `$0.0307` is tracked separately). `Grok 3 Beta` launch framing contrasted with `5.58%` `ARC-AGI-1`, **`0.00%`** `ARC-AGI-2`, and **`0.00%`** `FrontierMath` T4. `Grok 4` `Cybench` unguided `43.00%` remains `unverifiable` (zero matching independent reproduction in warehouse). `Grok 4.5` `Terminal-Bench` dropped `79.33%` (`v2.1`) → `12.42%` (`v4.0/4.1`, `-66.91pp`). RMF PDF and Grok 4 Model Card published `2025-08-20` (6 weeks post-launch) alongside **`39.70%–39.88%`** HarmBench refusal (`Grok 3` `45.30%–46.00%`). X default opt-in policy (`E2`) discloses social-graph training without token ratios; Southaven MS `41`-turbine Clean Air Act litigation remains `pending` (`2027-12-31`).

---

## 4. Selective Reporting ("File-Drawer") Bias Index & Upstream Coverage Confounders

Cohort-controlled across `2024+` frontier-lab models with **`>= 5` distinct independent/reproduced benchmarks** (`computeFileDrawerBias`):

| `org_id` | Cohort Models | Models w/ Any SR | SR Coverage (%) | Ind. Benches | SR Benches | Mean Pctile (SR) | Mean Pctile (Omitted) | Asymmetry (pp) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`meta-ai`** | `22` | `5` | `22.73%` | `337` | `16` | `58.54` | `38.34` | **`+20.20`** |
| **`xai`** | `11` | `3` | `27.27%` | `178` | `3` | `69.83` | `55.50` | **`+14.33`** *(small n=3)* |
| **`anthropic`** | `27` | `17` | `62.96%` | `730` | `37` | `67.36` | `57.25` | **`+10.11`** |
| **`openai`** | `44` | `15` | `34.09%` | `1,014` | `28` | `56.16` | `52.69` | **`+3.47`** |
| **`google-deepmind`** | `41` | `11` | `26.83%` | `629` | `32` | `47.94` | `53.00` | **`-5.06`** |

**Critical Confounder Warning**: A low `SR Coverage (%)` mixes *lab selective omission* with *upstream tracker ingestion absence* (e.g., whether Epoch, SWE-bench, Terminal-Bench, or OSWorld parsed a lab's blog table). Within-model **percentile asymmetry** (comparing a model's independent percentile on benchmarks *with* a self-reported score vs. *without*) reduces that confounder — showing positive selectivity at `meta-ai` (`+20.20pp`), `xai` (`+14.33pp`, caveat `n=3`), `anthropic` (`+10.11pp`), and `openai` (`+3.47pp`), versus slightly negative asymmetry at `google-deepmind` (`-5.06pp`).

**Exact-Version `Δ_hype` Summary by Org** (`144` valid pairs across all labs; `86.8%` third-party scaffolds):
- `anthropic` (`71` pairs): median **`+6.42pp`** (`-12.75` to `+30.15`; `60` pos / `11` neg)
- `openai` (`43` pairs): median **`+6.46pp`** (`-16.18` to `+19.60`; `39` pos / `4` neg)
- `google-deepmind` (`10` pairs): median **`-1.11pp`** (`-9.00` to `+12.58`; `4` pos / `6` neg)
- `meta-ai` (`4` pairs): median **`+8.68pp`** (`+2.00` to `+16.50`; `4` pos / `0` neg)

---

## 5. Scaffold & Hidden Test-Time Compute Cost Inflation (`6×–477×` Exact-Version Multipliers)

Strictly grouping on **`(model_id, benchmark_id, benchmark_version)`** yields **`474` variant pairs** with `>= 8pp` spread (`119` with positive per-task USD cost on `>= 2` tiers). Selected exact-version multipliers (`topByCostMultiplier`):

| Model | Exact Benchmark Split | Min Score (`USD`) | Max Score (`USD`) | Spread (`pp`) | Cost Multiplier |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **`openai/gpt-5.2`** | `bench/arc-agi-2@semi-private-v2` | `0.83%` (`$0.0818`) | `72.90%` (`$38.99`) | `+72.07` | **`476.65×`** |
| **`openai/gpt-5.2`** | `bench/arc-agi-1@semi-private-v1` | `12.33%` (`$0.0472`) | `94.50%` (`$11.40`) | `+82.17` | **`241.53×`** |
| **`openai/gpt-5.6-luna`** | `bench/arc-agi-2@semi-private-v2` | `0.83%` (`$0.0082`) | `59.58%` (`$0.6502`) | `+58.75` | **`79.29×`** |
| **`google-deepmind/gemini-3-pro`** | `bench/arc-agi-2@semi-private-v2` | `31.11%` (`$0.8109`) | `54.00%` (`$30.568`) | `+22.89` | **`37.70×`** |
| **`xai/grok-4`** | `bench/arc-agi-2@semi-private-v2` | `15.98%` (`$2.1298`) | `29.44%` (`$30.40`) | `+13.46` | **`14.27×`** |
| **`anthropic/claude-opus-4.5`** | `bench/arc-agi-2@semi-private-v2` | `7.78%` (`$0.2152`) | `37.64%` (`$2.4024`) | `+29.86` | **`11.16×`** |
| **`xai/grok-4`** | `bench/arc-agi-1@semi-private-v1` | `66.67%` (`$1.0136`) | `79.60%` (`$8.42`) | `+12.93` | **`8.31×`** |
| **`openai/gpt-6-sol`** | `bench/arc-agi-2@semi-private-v2` | `1.67%` (`$0.0741`) | `89.58%` (`$0.4389`) | `+87.91` | **`5.92×`** |

**Interpretation**: Peak single-number scores without cost-per-task reporting confound model-weight progress with test-time compute scaling. Notice the dramatic `2025 → 2026` efficiency gain too: `openai/gpt-6-sol` hit `89.58%` on `ARC-AGI-2` for `$0.4389/task` (`5.92×` spread) versus `gpt-5.2`'s `72.90%` for `$38.99/task` (`476.65×`).

---

## 6. Contamination vs. Intrinsic Difficulty Holdout Drops

Independent/reproduced matched-model transitions separating *difficulty step-ups / OOD shifts* from *contamination + difficulty*:

| Transition | Matched Models (`n`) | Mean Δ (`pp`) | Median Δ (`pp`) | Worst Drop (`pp`) | Worst Model | Primary Interpretation |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **`Terminal-Bench 2.x → 4.x`** | `8` | **`-55.37`** | `-57.53` | `-77.49` | `google-deepmind/gemini-3.1-pro` | `difficulty_step_up_and_or_ood` |
| **`ARC-AGI-1 → ARC-AGI-2`** | `104` | **`-24.80`** | `-21.42` | `-59.71` | `minimax/minimax-m2.5` | `difficulty_step_up_and_or_ood` |
| **`FrontierMath T1–3 → T4`** | `122` | **`-20.74`** | `-24.01` | `-46.47` | `google-deepmind/gemini-3.8-flash` | `difficulty_step_up_and_or_ood` |
| **`MMLU → MMLU-Pro`** | `79` | **`-20.61`** | `-19.70` | `-37.27` | `other-industry/dbrx` | `contamination_plus_difficulty` |
| **`SWE-bench Verified → Full`** | `8` | **`-12.14`** | `-10.76` | `-28.57` | `anthropic/claude-3.7-sonnet` | `contamination_plus_difficulty` |

These steep, universal drops across every frontier lab prove that static saturated benchmarks (`ARC-AGI-1`, `MMLU`, `Terminal-Bench 2.x`) substantially overstate out-of-distribution generalization — without implying every drop reflects illicit training-set memorization.

---

## 7. Retrospective Timelines, Safety/RSP Commitments & Training-Data Disclosures (`E1–E3`)

1. **Timelines (`3` records)**: `Anthropic` CEO March 2025 "90% of code in 3–6 months" (`falsified` against external mature-OSS `METR -18.8%` / `DORA`), `Meta` `Llama 4 Behemoth` 2025 release preview (`falsified` after May 2025 delay reports), and legacy `Tesla Optimus 20k/week` (`pending` `2028-12-31`, deferred to `P5.03`).
2. **Safety/RSP Governance (`6` records)**: Strong static API refusal divergence (`Claude 4 Sonnet 98.00%–98.38%`, `o3 98.25%–98.40%` vs. open-weight `Llama 4 Maverick 64.75%–66.10%` and `xAI Grok 4 39.70%–39.88%`). Yet **policy softness converged across all five labs**: `Anthropic` RSP v3.0 dropped unilateral pause commitments (`2026-02-24`); `OpenAI` Preparedness v2 kept executive discretion; `Google DeepMind` FSF v2.0 lacked external statutory enforcement; `Meta` committed to halting critical risks while releasing irretractable open weights; `xAI` published its RMF PDF six weeks post-`Grok 4` launch.
3. **Training-Data Disclosures (`4` records)**: Across `OpenAI`, `Anthropic`, `Meta AI`, and `xAI`, exact `E1` mixture disclosures disappeared after `2020–2023` (`GPT-3`, `Llama 1`), replaced by qualitative `E2` policy language and adversarial `E3` discovery (`Bartz`, `Reddit`, `Kadrey`, `NYT`, `EU AI Act GPAI` templates; zero copyrighted payloads stored here).

---

## 8. Symmetric Steelmanned Counter-Evidence, Bidirectional `2027–2030` Falsification Triggers & Handoffs

### Lab-Engineering Optimist Steelman
- **`86.8%` of exact-version `Δ_hype` pairs (`125/144`) stem from third-party scaffold teams**, not labs misstating their own weights.
- **Verified achievements are real**: `o3` **`80%` API price cut** with zero degradation, `AlphaFold 2` (`53k+` citations), `AlphaEvolve` (`+23%` kernel), `Llama 3.1 405B` open-weight parity (`84.50%` HELM MMLU), `Grok 4` `ECI 146.56` parity, and `Claude 4` / `o3` `98%+` HarmBench refusals.
- **Variable test-time compute (`5.9×–477×`) is transparently priced on ARC Prize**, letting buyers optimize cost-accuracy rather than hiding compute budgets, and `gpt-6-sol` collapsed `ARC-AGI-2` top-tier cost from `$38.99` to `$0.44/task`.
- **Holding back `Llama 4 Behemoth` and adding `FrontierMath` holdout sets** demonstrate internal quality gates and course-corrections under scrutiny.

### Measurement Skeptic Steelman
- Launch marketing routinely spotlights peak scaffold/TTC numbers (`$30–$39/task`) or experimental leaderboard variants (`Llama-4-Maverick-03-26-Experimental`) without equal-cost baselines.
- File-Drawer percentile asymmetry stays positive across `4` of `5` frontier labs (`+3.47pp` to `+20.20pp`), and public policy PDFs retreated from hard unilateral pause commitments (`RSP v3.0`) amid competitive race dynamics.
- Closed pretraining recipes leave `E1` verifiability near zero outside litigation discovery (`E3`), while executive coding-automation timelines overshoot external mature-repo RCTs (`METR -18.8%`).

### Bidirectional `2027–2030` Falsification Triggers (`blk/verification-gap`, `5/5`)
- **Bull (Measurement-Maturity Convergence)**: `>= 80%` of frontier launch cards co-report USD/token cost curves on standardized third-party harnesses, File-Drawer percentile asymmetry compresses within `[-5pp, +5pp]` across all 5 labs, pre-deployment external evals precede launch (`0`-day lag vs. `42`-day `Grok 4` lag), and EU AI Act / third-party audits restore reproducible data provenance.
- **Bear (Goodharting & Opacity Persistence)**: Peak-vs-baseline cost spreads stay `> 20×` without launch cost disclosure, third-party scaffold scores continue dominating press headlines without weight parity, external independent eval lags persist on security/bio benchmarks, and closed-recipe `E1` disclosure drops further below `10%`.

**Downstream Handoffs**: `P4.26–P4.31` (6-domain AI Security Pillar populating `security_audits.jsonl`, starting with `Cybench`/cyber offense-defense asymmetry), `P4.32` (pre-registered Brier-scored `forecasts.jsonl`), `P5.03` (`claim-tesla-optimus-20k-week` robotics audit), and `P6.05` (Ring 3B worldview evolution & revealed-preference shifts).
