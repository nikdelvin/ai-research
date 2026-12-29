# Formalizing & Testing the Evolutionary-Recency Inverse-Moravec Law (`P8.05`)

> **Compliance Banner — Neurobiological Precision, Anti-Pop-Science, Anti-Pooling & Academic Non-Investment-Advice Mandate (`SPEC.md` §9.5, `AGENTS.md` §4)**
>
> - **Zero Cross-Unit Composite Index**: `pooledInverseMoravecScore: null`. Ordinal polarity scores (`{-1, 0, +1}`), symbolic throughput (`bits/s`, `wpm`), latency (`ms`), retrieval accuracy (`pct_accuracy`), thermal power draw (`watts`), VLA loop frequencies (`Hz`), and signed cognitive-prosthetic RCT effects (`effect_pct`) are reported strictly in their native units.
> - **Peer-Reviewed Evolutionary Grounding & Non-Investment-Advice**: Every onset estimate preserves paleoneurobiological `low`–`high` uncertainty bounds (`1.12x–15.0x` spans). Popular simplifications lacking empirical basis are excluded; structural explanations are strictly separated from legal, fiduciary, or safety accountability. Zero investment advice is implied.
> - **Live SQLite Anchoring**: Every empirical value below is verified directly against `dist/ai-research.sqlite` (`v_cognition_inverse_moravec_panel`, `v_human_ai_bandwidth`, `v_embodied_vla_landscape`, `v_robotics_platforms`, `v_ecological_ground_truth`), `analyzeRing1a(dbPath)` (`P2.15`), and `bun run analyze:cognition [--json]`.
> - **Evidence Snapshot Date**: `2026-12-29` (Post-Wave 1/2/3) · **Paper Scope**: `paper_8` (Ring 3C Capstone Theory, linked to [README.md](./README.md), [brain-subsystems-and-bci-catalog.md](./brain-subsystems-and-bci-catalog.md), and [preregistered-cognition-forecasts.md](./preregistered-cognition-forecasts.md)).

---

## 1. Executive Synthesis & Formal Three-Factor Law

Classical formulations of Moravec's Paradox observe informally that high-level reasoning is easy for computers while low-level sensorimotor skill is hard. To convert that observation into a falsifiable empirical law linking Rings `1A`, `2B`, `3C`, and `4`, **`P8.05`** formalizes a **three-factor Inverse-Moravec specification** evaluated over **`12`** peer-reviewed biological neural subsystems (`v_cognition_inverse_moravec_panel`, SQLite View `#69`, exact `1:1` cardinality with zero fan-out and zero synthetic grand-mean row):

$$\text{MoravecAdvantage}_s \sim f\!\left(\log_{10}(\text{EvolutionaryOnsetYears}_s),\; \text{GenomicPrior}_s,\; \text{PhysicalActuation}_s\right)$$

**Core Empirical Finding**: Evolutionary onset age spans **`5.02` orders of magnitude** (`~5,000 yr` culturally recycled formal mathematics to `~520,000,000 yr` vertebrate chemosensation). Across **`18,480`** exact multinomial partitions of the `6` `human_dominant` (`+1`), `3` `mixed_transitional` (`0`), and `3` `silicon_dominant` (`-1`) subsystems, `log10(onset_mid)` predicts Moravec polarity with **Spearman `rho = +0.7866` (`p_1 = 0.002219`, `p_2 = 0.004275`)** and **Kendall `tau_b = +0.6841`**. Yet evolutionary age alone is incomplete:

1. **Class-Boundary Split (`6 / 2 / 4`)**: All `6/6` `embodied_closed_loop` subsystems remain `human_dominant`, both (`2/2`) ancient `sensory_feedforward` subsystems sit at `mixed_transitional`, and `symbolic_cultural` subsystems span `0` `human_dominant` / `1` `mixed_transitional` / `3` `silicon_dominant`.
2. **Power-Cost Sign Disambiguation**: The `bw-conscious-power-watts` ratio (`70.0x`, `1,400 W / 20 W`) is a **silicon power-cost penalty (`0.0143x` efficiency)**, not a speedup.
3. **Cross-Ring Structural Coupling**: Ring `1A` `~20 W` biological baselines (`232.67 MW` 2026 training peak = `11,633,500x`; `50T` tokens = `50,000x–500,000x` childhood words), Ring `2B` VLA limits (`0/27` continuous production intervention `%` disclosures, `2–5 hr` humanoid batteries, `1,040x` Optimus shipment gap), and Ring `3C` cognitive-prosthetic RCTs (`9+ / 9-` split) confirm a sharply asymmetric frontier — **not** uniform progress toward AGI.

### Live `v_cognition_inverse_moravec_panel` Scoreboard (`12` Subsystems)

| Subsystem ID | Class | Onset Mid (yr) | Genomic Ord | Phys | Polarity | Human-Only | Max Tput (`x`) | Min Latency (`x`) | Power Pen (`x`) | RCT (`+/-`) |
| :--- | :--- | ---: | :---: | :---: | :---: | :---: | ---: | ---: | ---: | :---: |
| `sub-chemosensory-olfaction-gustation` | `embodied_closed_loop` | `520,000,000` | `3` | `1` | `+1` | `1` | — | — | — | `0/0` |
| `sub-vestibular-balance-gyroscope` | `embodied_closed_loop` | `480,000,000` | `3` | `1` | `+1` | `1` | — | — | — | `0/0` |
| `sub-affective-threat-salience` | `embodied_closed_loop` | `450,000,000` | `3` | `1` | `+1` | `1` | — | — | — | `0/0` |
| `sub-auditory-spatial-acoustic` | `sensory_feedforward` | `210,000,000` | `2` | `0` | `0` | `1` | — | — | — | `0/0` |
| `sub-hippocampal-spatial-map` | `embodied_closed_loop` | `200,000,000` | `2` | `1` | `+1` | `1` | — | — | — | `0/0` |
| `sub-somatosensory-proprioception-hand` | `embodied_closed_loop` | `200,000,000` | `2` | `1` | `+1` | `3` | `25.0`* | — | — | `0/0` |
| `sub-vision-ventral-object-face` | `sensory_feedforward` | `60,000,000` | `2` | `0` | `0` | `6` | — | — | — | `1/3` |
| `sub-vision-dorsal-intuitive-physics` | `embodied_closed_loop` | `55,000,000` | `2` | `1` | `+1` | `1` | — | — | — | `0/0` |
| `sub-spoken-language-perisylvian` | `symbolic_cultural` | `300,000` | `1` | `0` | `0` | `6` | `6.3` | — | — | `0/0` |
| `sub-inner-speech-articulatory-loop` | `symbolic_cultural` | `200,000` | `1` | `0` | `-1` | `1` | — | `0.2000` | — | `0/2` |
| `sub-written-text-vwfa-reading` | `symbolic_cultural` | `5,300` | `0` | `0` | `-1` | `2` | `10,133.75` | `0.0467` | — | `3/1` |
| `sub-symbolic-formal-math-reasoning` | `symbolic_cultural` | `5,000` | `0` | `0` | `-1` | `1` | `36.667` | — | `70.0`** | `5/3` |

*\*`bw-motor-typing-skilled-wpm` (`25.0x`) measures a ~150-yr symbolic QWERTY keyboard interface, not closed-loop 3D hand dexterity.*
*\*\*`bw-conscious-power-watts` (`70.0x` = `1,400 W / 20 W`) is a power-cost penalty (`0.0143x` efficiency), not a speedup.*

---

## 2. Exact Non-Parametric & OLS Statistical Validation (`H1`)

Because asymptotic normal approximations are fragile at `n = 12`, primary inference uses an **Exact Permutation** test enumerating every distinct assignment of the `6` / `3` / `3` multiset polarity labels (`12! / (6! 3! 3!) = 18,480` partitions) against tie-adjusted midranks of `log10(evolutionary_onset_years_ago_mid)`:

- **Spearman Rank Correlation (Onset Bounds Sensitivity)**: `low = +0.7852`, **`mid = +0.7866`**, `high = +0.8037`
- **Kendall `tau_b` (`mid`)**: `+0.6841` · **Pearson `r` (`mid`)**: `+0.8906`
- **Exact Permutation (`18,480` partitions)**: **one-sided `p = 0.002219`**, **two-sided `p = 0.004275`**
- **Leave-One-Out Jackknife (`12` drops)**: `rho ∈ [0.7253, 0.8663]` — significance does not depend on any single extreme subsystem.
- **Genomic-Prior Ordinal vs. Polarity**: Spearman `rho = +0.8474`, Kendall `tau_b = +0.7932` (reflecting tight evolutionary-recency coupling).
- **Onset vs. Neural Latency (`log10` vs. `log10`, `n = 12`)**: Spearman `rho = -0.6316`, Pearson `r = -0.7075` (older reflex/sensory circuits operate substantially faster than culturally recycled conscious loops).

### Parametric Intercept OLS Diagnostics & Transparent Reconciliation

`fitMultipleOls(X, y)` requires an explicit constant `1` intercept column. Running live SQLite OLS across all three nested specifications yields:

| Specification | Predictors (`X`) | `R^2` | `adjR^2` | Key Coefficient (`beta`, `p`) | Diagnostic Interpretation |
| :--- | :--- | ---: | ---: | :--- | :--- |
| **1-Factor** | `[1, log10(onset)]` | `0.7931` | `0.7724` | `beta_onset = +0.3967` (`p = 0.000103`) | Strong log-age gradient alone. |
| **2-Factor (View `#69` `6/2/4`)** | `[1, log10(onset), phys_flag]` | **`0.9369`** | **`0.9229`** | `beta_onset = +0.2213` (`p = 0.002618`), `beta_phys = +0.9066` (`p = 0.001429`) | Exact `6/6` boundary separation (`embodied_closed_loop` = all `+1`). |
| **2-Factor (Strict 4-Row Motor Sensitivity)** | `[1, log10(onset), strict_motor_4]` | `0.8623` | `0.8317` | `beta_onset = +0.3368` (`p = 0.000409`), `beta_strict = +0.5198` (`p = 0.0622`) | Non-tautological check excluding chemosensory & affective rows. |
| **3-Factor Collinearity Check** | `[1, log10(onset), genomic_ord, phys_flag]` | `0.9384` | `0.9153` | `beta_gen = -0.1134` (`p = 0.6712`) | `genomic_prior_ordinal` is strongly collinear with `log10(onset)`. |

> **Reconciliation Note (Tick 1 Preliminary Probe vs. Live View `#69`)**: Tick 1's preliminary scratch probe accidentally assigned `sub-symbolic-formal-math-reasoning` to `PhysicalActuation = 1` via its shared `modality_domain = 'nonverbal_spatial_conceptual_thought'` (`7/12`, `R^2 = 0.8913`, `beta_phys = +0.5824`, `p = 0.0191`, 3-factor `beta_gen = -0.0016`, `p = 0.9964`). Live View `#69` enforces the exact `6/2/4` SQL split (`OR b.id = 'sub-symbolic-formal-math-reasoning'`), raising `2`-factor `R^2` to `0.9369` while transparently flagging `6/6` class-boundary overlap alongside the stricter `4`-row motor/navigation sensitivity (`vestibular`, `somatosensory-hand`, `dorsal intuitive physics`, `hippocampal spatial map`: `R^2 = 0.8623`, `p = 0.0622`).

---

## 3. Unit-Pure Human-vs-Silicon Bandwidth Atlas & Power-Cost Disambiguation (`H2`)

Across all **`59`** canonical rows in `v_human_ai_bandwidth` (`16` silicon-paired, **`25` `human_only_baseline`** incl. Wave 1's `6` `bw-w1-sub-*` latency baselines & `6` `bw-w1-bci-*` channels closing **`12/12` subsystem linkage**, and `18` signed cognitive-prosthetic RCT rows; zero cross-unit pooling):

- **Symbolic Throughput (`bits_per_sec`, `n = 7`)**: Silicon exceeds human rates by **`2.9502x`** (per-user DeepSeek-R1 `115.5` vs. `39.15 bits/s`) up to **`10,133.75x`** (8-H800 node prefill incl. `56.3%` KV-cache hits).
- **Symbolic Throughput (`wpm`, `n = 5`)**: **`3.9706x`** (DeepSeek-V3/R1 `945 wpm` vs. `238 wpm` silent reading) up to **`6,089.5399x`** (8-H800 uncached prefill). Crucially, `bw-motor-typing-skilled-wpm` (`25.0x`, `1,500` vs. `60 wpm`) is quarantined as a **symbolic QWERTY keyboard encoding** (`~150 yr` old) rather than 3D closed-loop tactile hand dexterity.
- **Interactive First-Token Latency (`ms`, `n = 2`, direction `human / ai`)**: Humans remain **`5.0x`** faster than DeepSeek-R1 (`300 ms` inner speech vs. `1,500 ms` SLA, ratio `0.2000x`) and **`21.4x`** faster than Llama-3.1-405B (`210 ms` VWFA vs. `4,500 ms` SLA, ratio `0.0467x`).
- **Long-Context Retrieval Accuracy (`pct_accuracy`, `n = 1`)**: `Mixtral-8x7B` on `RULER 128K` achieves `44.5%` vs. `90%` baseline (**`0.4944x`**) — illustrating sharp extrapolation decay.
- **Thermal Power Sign Disambiguation (`watts`, `n = 1`)**: `bw-conscious-power-watts` records `1,400 W` GB300 GPU TGP vs. `20 W` whole human brain (**`70.0x` silicon power-cost penalty**, i.e., **`0.0143x` efficiency**). Treating `70.0` as a silicon advantage would invert the sign of the measurement.

### Symbolic Energy Efficiency (`bits/J` — Whole Brain vs. GB300 GPU-TGP-Only Lower Bound)

| Channel / Model | Kind | `bits/s` | Power (`W`) | `bits/J` | Boundary Caveat |
| :--- | :--- | ---: | ---: | ---: | :--- |
| Human Speech Output | Biological | `39.15` | `20` | **`1.9575`** | Whole-brain resting overhead included |
| Human Silent Reading | Biological | `40.00` | `20` | **`2.0000`** | `~238 wpm` over whole-brain draw |
| Human Conscious Bottleneck | Biological | `10.00` | `20` | **`0.5000`** | Zheng & Meister conscious ceiling |
| `meta-ai/llama-3.1-405b` | Dense (GPU-TGP) | `1,402.91` | `1,400` | **`1.0021`** | GPU-TGP only; excludes host/cooling/PUE |
| `deepseek/deepseek-r1` | Sparse MoE (GPU-TGP) | `19,145.65` | `1,400` | **`13.6755`** | GPU-TGP only; excludes host/PUE/training |
| `openai/gpt-oss-120b` | Sparse MoE (GPU-TGP) | `51,730.48` | `1,400` | **`36.9503`** | GPU-TGP only; excludes host/PUE/training |

---

## 4. Ring 1A `~20 W` Biological Energy & Sample-Efficiency Coupling (`H3`, `P2.15`)

Calling `analyzeRing1a(dbPath).biologicalBaseline` live and read-only anchors the thermodynamic gap between evolutionary-prior compression and gradient-based pretraining:

- **Peak Training Power**: `20 W` human brain vs. `0.03 MW` (`1,500x`) in `2017` escalating to **`232.67 MW` (`11,633,500x`)** in `2026`.
- **Linguistic Sample Efficiency**: **`50T`** frontier tokens (`2026`) vs. `100M–1B` childhood linguistic words (`50,000x–500,000x`). *(Steelmanned caveat: text-only denominators omit `~10^15` raw multimodal sensory bits received during childhood development and `~500M yr` of evolutionary search amortized across DNA; see `P8.03`.)*
- **Agentic Inference Energy (`bench/terminal-bench`, `n = 165` runs)**: Median **`11,983,484` tokens** (`$4.40`, max `83,242,127` tokens / `$49.98`) requires **`33.3x–665.8x` (`166.4x` mid at `0.5 J/tok`)** a `30`-minute human brain energy budget (`36 kJ`), with worst-case runs hitting **`231.2x–4,624.6x`** (`1,156.1x` mid).

---

## 5. Ring 2B Embodied VLA Dual-System Convergence & Moravec 2.0 Limits (`H4`, `P5.02`/`P5.03`)

If the Inverse-Moravec gradient holds in physical hardware, **embodied VLA models** should exhibit severe data scarcity, dual-system control hierarchies mirroring fast brainstem/cerebellar reflexes, and large claimed-vs.-verified deployment gaps. Live SQLite confirms all three across `v_embodied_vla_landscape` (`27` models) and `v_robotics_platforms` (`15` platforms):

- **VLA Architecture Split (`27` total)**: `13` `vla_end_to_end`, `9` `hierarchical_vlm_policy`, `3` `sim_to_real_rl`, `2` `world_model_action`.
- **Teleoperation & Simulation Disclosure**: Only **`7/27` (`25.9%`)** disclose real-world teleop hours (`88–10,000 h`), and only **`1/27` (`3.7%`)** quantifies simulation hours (`nvidia-groot-n1`: `827 h` = **`9.4x`** its `88 h` teleop).
- **Motor Control Frequency & Dual-System Convergence**: `11/27` disclose control frequencies (`3–1,000 Hz`). All `3/27` paired semantic+motor dual-system disclosures cleanly recreate the evolutionary S2/S1 separation: `nvidia-groot-n1` (`10 → 120 Hz`, `12x`), `figure-helix` (`8 → 200 Hz`, `25x`), and `figure-helix-02` (`8 → 1,000 Hz`, `125x`).
- **Continuous Production Reliability Blind Spot**: **`0/27` (`0.0%`)** disclose continuous production human-intervention rates (`%`).
- **Humanoid Hardware & Shipment Reality (`13` humanoids = `12` bipedal + `1` wheeled)**: Battery runtimes remain **`2–5 hr`**, hands span **`2–22 DoF/hand`**, and `tesla-optimus-gen3` exhibits a **`1,040x`** claimed-to-verified annual gap (`1,040,000` claimed vs. `1,000` verified shipments).

---

## 6. Cognitive-Prosthetic Verification-Rate Paradox (`H5`, `P8.04`/`P4.24`)

High silicon symbolic throughput does **not** map monotonically to human augmentation. Across **`18`** balanced `cognitive_prosthetic_rct` rows (`9` positive / `9` negative, coupled read-only to **`71`** `v_ecological_ground_truth` rows across `7` pillars: `physical_robotics: 24`, `scientific_discovery: 13`, `developer_software: 9`, `clinical_medicine: 8`, `enterprise_knowledge_work: 7`, `cybersecurity: 5`, `legal_governance: 5`), outcomes bifurcate sharply along the **verification-rate and cognitive-effort axis**:

- **Positive Synergy (`9` rows, `+4.4%` to `+133.3%`)**: Scaffolded tutors and active-retrieval loops that force human verification (`rct-kestin-2025-harvard-physics-gain` `+133.3%`, `rct-bastani-2025-gpt-tutor-practice` `+127.0%`, `rct-kazemitabaar-2023-novice-code-score` `+80.0%`, `rct-fernandes-2025-lsat-performance-gain` `+15.0 pp`).
- **Atrophy, Bias & Miscalibration (`9` rows, `-6.0%` to `-38.8%`)**: Unguarded crutches bypass biological consolidation and erode calibration (`rct-becker-metr-2025-perception-illusion` **`-38.8 pp`**, `rct-fernandes-2025-metacognitive-overestimation` `-20.0 pp`, `rct-becker-metr-2025-oss-dev-slowdown` `-18.8%`, `rct-bastani-2025-gpt-base-unassisted-exam` `-17.0%`, `rct-shen-tamkin-2026-coding-skill-quiz` `-15.4%`, `rct-jabbour-2023-biased-ai-automation-bias` `-11.3 pp` / `-9.1 pp` with saliency explanations, `rct-doshi-hauser-2024-collective-homogenization` `-8.9%`, `rct-budzyn-2025-colonoscopy-deskilling` `-6.0 pp` observational).

---

## 7. Six Steelmanned Counter-Evidence Pillars

To uphold strict bidirectional falsification (`AGENTS.md` §4), six steelmanned challenges bound every conclusion above:

1. **Small-`n` (`12`) & Ordinal Polarity Tautology Risk (`CE1`)**: With discrete `{-1, 0, +1}` labels, `physical_actuation_flag === 1` coincides `6/6` with `human_dominant`. Mitigated via exact `18,480`-partition permutation (`p_1 = 0.002219`), LOO jackknife `[0.7253, 0.8663]`, the non-tautological `4`-row strict motor/navigation sensitivity (`R^2 = 0.8623`, `p = 0.0622`), and independent Ring `1A`/`2B`/`4` couplings.
2. **Ancient Feedforward Sensory Erosion (`CE2`)**: Both `auditory_spatial_acoustic` (`~210 Myr`) and `vision_object_face` (`~60 Myr`) already sit at `mixed_transitional`, demonstrating that passive internet-scale digitization erodes raw evolutionary age faster on feedforward perceptual tasks than on closed-loop motor actuation.
3. **Scale, *Reward-is-Enough* & Sim-to-Real RL (`CE3`)**: Silver et al. (`2021`), Sutton (`2019`), `GR00T N1` (`9.4x` sim-to-teleop), and `Helix 02` (`1,000 Hz` motor loop) present a serious engineering path toward synthesizing sensorimotor priors without biological DNA — bounded today by `0/27` continuous intervention disclosures, `2–5 hr` battery walls, and `1,040x` shipment gaps.
4. **Sparse MoE `bits/J` Energy Inversion (`CE4`)**: On a GPU-TGP-only basis, sparse MoE models (`DeepSeek-R1 13.68 bits/J`, `gpt-oss-120b 36.95 bits/J`) already outperform whole-brain human symbolic output (`1.96 bits/J` speech, `2.00 bits/J` reading), tempering naive claims that silicon is universally less energy-efficient at inference — even though dense `405B` (`1.00 bits/J`), host/PUE overhead, and `232.67 MW` training peaks still favor biology.
5. **Symbolic Latency, Long-Context Decay & QWERTY Exceptions (`CE5`)**: Recency does not grant uniform silicon dominance on symbolic channels: humans win interactive latency (`5.0x–21.4x`), `RULER 128K` retention (`Mixtral 44.5%` vs. `90%`), and `bw-motor-typing-skilled-wpm` (`25x`) reflects a QWERTY symbolic interface rather than tactile manipulation.
6. **Cognitive-Prosthetic Verification-Rate Paradox (`CE6`)**: Because identical LLM capabilities yield `+127%–+133.3%` under active scaffolding versus `-15.4%` to `-38.8 pp` unguarded, human-AI economic outcomes depend heavily on verification cost and UX friction rather than raw token velocity.

---

## 8. Bidirectional `2027–2035` Falsification Matrix & `P8.06` Forecast Handoff

| Hypothesis | Verdict | Bull Falsification Trigger (`2027–2035`) | Bear Confirmation Trigger (`2027–2035`) |
| :---: | :---: | :--- | :--- |
| **`H1`** | `supported` | Embodied VLAs hit `>= 99%` zero-shot unscripted reliability on balance, tactile manipulation & intuitive physics at `<= 100 W` before matching human symbolic science. | Symbolic/formal verification expands `>= 2` more OOM by 2030 while unscripted physical actuation stays constrained by low-power edge budgets & reliability walls. |
| **`H2`** | `mixed_conditional` | Frontier LLMs sustain `>= 100 bits/J` wall-socket (incl. host/cooling/PUE) at `< 250 ms` P99 TTFT and `>= 95%` RULER recall across `>= 1M` uncached tokens by 2030. | Wall-socket energy per effective reasoning token plateaus/worsens under TTC chains while uncached `1M+` recall remains `<= 85%`. |
| **`H3`** | `supported` | From-scratch models on `<= 1B` words + `<= 10^15` egocentric bits match adult transfer and run continuous interactive inference within `2x` of `20 W` wall-socket by 2032. | Frontier jumps through 2030 still require `>= 10^13` tokens and `>= 100 MW` clusters while humanoids remain under `2–5 hr` battery envelopes. |
| **`H4`** | `supported` | `>= 3` OEMs disclose audited `>= 10,000-hr` MTBI in unstructured environments, `>= 8 hr` batteries, and `>= 100,000` verified annual humanoid shipments by 2030. | Continuous intervention rates remain `>= 1%/hr` or undisclosed through 2029, with volume restricted to structured cages/AMRs. |
| **`H5`** | `partial_or_contested` | `>= 3` preregistered RCTs (`n >= 500` each) show default general-purpose LLMs yield `>= +5%` unassisted retention and `<= 5 pp` calibration error without forcing UX. | Unguarded adoption continues showing `>= 10%` skill loss or `>= 10 pp` automation-bias errors alongside persistent perception-reality gaps through 2030. |

**Completed `P8.06` Forecast Integration**: The final Phase 8 step ([preregistered-cognition-forecasts.md](./preregistered-cognition-forecasts.md), `cognitive_bandwidth_and_bci` domain, `27` rows) translates these five falsification axes into Git-SHA-anchored, Brier-scored `2027–2040+` probabilistic forecasts across wall-socket `bits/J` × TTFT × context retention, non-invasive/invasive BCI symbolic throughput (`bits/s`), unassisted skill-atrophy RCTs, and verified humanoid continuous intervention rates.

---

## 9. Foundational Lineage & OpenAlex CC0 Provenance Audit (`32/32` `src-p805-*`)

Zero-auth Adapter **`#61`** (`cognition-moravec-theory`, `data/registries/providers.yaml` `#66`) fetches and SHA-256-verifies **`32/32`** non-colliding `structured_digest_only` OpenAlex `CC0-1.0` foundational works (`32/32` Wave 2 local digests in `content/sources/digests/p805-*.md`) spanning **`1948-07-01` to `2022-10-12`**, totaling **`203,089` cumulative citations** (mean **`6,346.5`**), with `0` URL collisions (preserving legacy `dup_urls = 4` exact). Verified upstream traps excluded: `10.2307/j.ctv1pnc1k7` (Verba 1995), `10.2307/1575314` (*Leonardo* review), and `10.48550/arxiv.2409.14496` (Gurevich 2024; true Chollet 2019 is `W2984217758`).

- **Robotics, Embodiment & Symbol Grounding (`6`)**: Moravec (`1980`, `W1639227073`, `530` cites), Moravec (`1998`, `W2166815360`, DOI-less title-locked, `330` cites), Brooks (`1990`, `1,711`; `1991`, `6,212`), Anderson (`2003`, `1,439`), Harnad (`1990`, `5,887`).
- **Modularity, Levels & Physical Symbol Systems (`3`)**: Fodor (`1983`, `11,310`), Marr (`1982`/`2010` ed., `1,475`), Newell & Simon (`1976`, `3,401`).
- **Information Theory & Neural Energetics (`7`)**: Shannon (`1948`, `108,293`), Landauer (`1961`, `11,743`), Laughlin et al. (`1998`, `1,405`), Laughlin (`2001`, `692`), Sterling & Laughlin (`2015`, `751`), Balasubramanian (`2021`, `193`), Levy & Calvert (`2021`, `159`).
- **Sensorimotor Control, Dual-Process & Free Energy (`6`)**: Wolpert & Ghahramani (`2000`, `2,559`), Todorov (`2004`, `2,109`), Franklin & Wolpert (`2011`, `904`), Evans & Stanovich (`2013`, `6,340`), Chater & Christiansen (`2010`, `245`), Friston (`2010`, `16,553`).
- **Neuro-AI Synthesis & Counter-Theses (`10`)**: Chollet (`2019`, `2,159`), Marcus (`2018`, `2,025`), Goyal & Bengio (`2022`, `619`), Hassabis et al. (`2017`, `2,342`), Yamins & DiCarlo (`2016`, `2,126`), Richards et al. (`2019`, `1,393`), Marblestone et al. (`2016`, `773`), Kriegeskorte & Douglas (`2018`, `694`), Geirhos et al. (`2020`, `5,849`), Silver et al. (`2021`, `868`).

---

## 10. Reproduction & Verification Commands

- `bun run sync cognition-moravec-theory --offline --dry-run` — confirms `0` diffs & `0` conflicts across all `32` cached OpenAlex CC0 works.
- `bun run analyze:cognition [--json]` — reproduces every test, table, OLS reconciliation, cross-ring coupling, and `H1–H5` falsification threshold live from `dist/ai-research.sqlite`.
- `bun run query "SELECT * FROM v_cognition_inverse_moravec_panel;"` — inspects exact `12`-row SQLite View `#69`.
- `bun run ci` — enforces Validator Pass `4bi` (`6` guards + `8` negative unit tests), full TypeScript/Biome/test checks, DB rebuild (**`70` SQL / `71` JSON views**), and Parquet exports.
