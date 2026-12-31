# Ring 3C Master Index — Modular Brains, Evolutionary Recency & Inverse-Moravec Cognitive Prosthetics (`Paper VIII`, `content/cognition/`)

> **Compliance Banner — Neurobiological Precision, Anti-Pop-Science & Academic Non-Investment-Advice Notice (`SPEC.md` §9.5, `AGENTS.md` §4)**
>
> - **Neurobiological Precision & Anti-Pop-Science**: Every monograph, catalog entry, and synthesis record under `content/cognition/` cites peer-reviewed neuroscience, psycholinguistics, evolutionary biology, or registered clinical trials, carries explicit onset/bandwidth uncertainty intervals (`1.12×–15.0×`), excludes popular hemispheric/evolutionary brain myths lacking empirical support, corrects outdated narratives (e.g., `FOXP2` recent-sweep claim via `Atkinson et al. 2018`; exact term *anendophasia*), and separates structural explanation from legal, fiduciary, or safety accountability.
> - **Zero Cross-Unit / Cross-Horizon Pooling**: Neither `analyze:cognition` (`pooledInverseMoravecScore: null`) nor `score-forecasts` (`ZERO_CROSS_HORIZON_GRAND_MEAN`) computes cross-unit or cross-horizon grand means.
> - **Academic Non-Investment-Advice**: All discussions of Neuralink, Synchron, Paradromics, BrainGate, Meta/CTRL-labs, and frontier AI labs are strictly reproducible academic research anchored in public registries and peer-reviewed literature. Zero investment or medical advice is implied.
> - **Live Canonical Snapshot (`2026-12-31`, Post-Wave 1–4, live repo `0.11.0-phase11`)**: `87,102` canonical rows across `65/67` populated tables · `6` Ring 3C monographs (`P8.01`–`P8.06`) + `1` dedicated catalog (`12/12` `brain_subsystems` + `12` Wave 1 `bw-w1-*` rows) · `4` SQLite views (`#67–#70`) · `3` analytical/audit CLIs (`analyze:cognition`, `score-forecasts`, `inventory:phase8` [`0 / 2,118` `unfilled_gap` — [`phase8-coverage-inventory.md`](../audits/phase8-coverage-inventory.md)]) · **`12 / 12` subsystems linked** in **`59` `human_ai_bandwidth` rows** (`16` paired + `25` `human_only_baseline` + `18` `signed_rct_effect_pct` `9+/9-`) · **`27` `cognitive_bandwidth_and_bci` forecasts** (`17` prereg + `10` ext, `5` resolved `0.600`) · **`16` Ring 3C milestones** (`2019–2026`) · **`4 / 4` BCI sponsors** in `orgs.yaml` (`586`) · **`219` Phase 8 sources** (`206/206` OpenAlex-cited scholarly papers = **`564,110`** cites, `13` non-paper records, `1` `CC0-1.0` verbatim open-card + `218` digests = **`4,177 / 4,177 = 100.0%` global local `.md`**, `1` honest WAF `null`-SHA `#4966`, `4` Pass `4bh`-quarantined works) · **`6` Paper X findings (`#89–#94`)** · **`mech-evolutionary-recency-inverse-moravec-prosthetic`** upgraded to **`empirically_observed`**.

---

## 1. Complete Ring 3C Monograph & Catalog Index (`6` Monographs + `1` Entity Catalog)

| Step | Monograph / Catalog | Primary SQLite View(s) | Core Live Scope (Post-Wave 1–4) |
| :---: | :--- | :--- | :--- |
| `P8.01` | [Modular Brain Subsystems & Evolutionary Timeline](./modular-brain-subsystems-and-evolutionary-timeline.md) | `v_brain_subsystems` (`#67`) | `12` subsystems (`11/11` modalities, `5/5` buckets, `4/4` genomic splits, `6/3/3` polarities), `5.02` OOM, `36/36` `p801` digests (`78,071` cites), Finding `#89` |
| `P8.02` | [Human Biological I/O vs. Frontier AI Bandwidth Benchmarks](./human-ai-bandwidth-benchmarks.md) | `v_human_ai_bandwidth` (`#68`) | `P8.02` `29`-row baseline (`16` paired + `13` human-only; post-W1 **`59` total**), `5.5 bits/tok` sweep, `1` `CC0-1.0` open-card + `29` `p802` digests (`119,063` cites), Finding `#90` |
| `P8.03` | [Genomic Bottleneck, Neuronal Recycling & Cortical Plasticity](./genomic-bottleneck-and-neuronal-recycling.md) | `v_brain_subsystems`, `analyze:ring1a` | `1.15×10^5×–2.60×10^7×` DNA-to-connectome compression, `FOXP2` refutation, `5` counter-evidence pillars, `40/40` `p803` digests (`37,450` cites), Finding `#91` (`falsified_myth`) |
| `P8.04` | [Cognitive Prosthetics: Extended-Mind Synergy vs. Atrophy](./cognitive-prosthetics-synergy-vs-atrophy.md) | `v_human_ai_bandwidth`, `v_ecological_ground_truth` | `18` balanced RCTs (`9+/9-`), native Hedges' `g`, `4` Pass `4bh`-quarantined works, `P7.06`/`P3.12` couplings, `48/48` `p804` digests (`107,405` cites), Finding `#92` |
| **`P8.05`** | **[Evolutionary-Recency Inverse-Moravec Law](./evolutionary-recency-inverse-moravec-law.md)** | **`v_cognition_inverse_moravec_panel` (`#69`)** | **Exact `18,480`-partition perm (`rho=+0.7866`, `p_1=0.002219`), `6/2/4` OLS `R^2=0.9369`, `59` rows (`12/12` linked), `70.0×` power penalty, `H1–H5`, `32/32` `p805` digests (`203,089` cites), Finding `#93`** |
| `P8.06` | [Pre-Registered Cognition, BCI & Offloading Forecasts (`2027–2040+`)](./preregistered-cognition-forecasts.md) | `v_cognition_forecast_scorecard` (`#70`) | `27` Ring 3C forecasts (`17` prereg + `10` ext, `5` resolved `0.600`, `meanBrier=0.304983`), `4/4` ClinicalTrials BCI studies, `31/31` `p806` digests (`17,975` cites, `#4966` honest `null` SHA), Finding `#94` |
| `W3` | [Biological Subsystems (`12/12`) & Wave 1 BCI Catalog](./brain-subsystems-and-bci-catalog.md) | `#67`, `#68`, `#69`, `milestones`, `orgs` | Dedicated 1:1 profiles for all `12/12` `brain_subsystems` + Wave 1 `6` `bw-w1-sub-*` latency rows, `6` `bw-w1-bci-*` channels, `2` `src-p8w1-*` works (`1,057` cites) & `4/4` BCI sponsors |

---

## 2. Complete `12`-Row `brain_subsystems` Quick-Reference Table (`v_cognition_inverse_moravec_panel`)

| `#` | Subsystem (`id`) | Bucket | Onset Mid (yr) | Latency (ms) | `bits/s` | Power `%` | Polarity | Linked (`P / H / R`) | Profile Anchor |
| :---: | :--- | :--- | ---: | :---: | :---: | :---: | :--- | :---: | :--- |
| 1 | `sub-chemosensory-olfaction-gustation` | `ancient_vertebrate_500myr` | `520,000,000` | `150–400` | *null* | *null* | `human_dominant` (`+1`) | `0 / 1 / 0` | [`#sub-chemosensory-olfaction-gustation`](./brain-subsystems-and-bci-catalog.md#sub-chemosensory-olfaction-gustation) |
| 2 | `sub-vestibular-balance-gyroscope` | `ancient_vertebrate_500myr` | `480,000,000` | `7–20` | *null* | *null* | `human_dominant` (`+1`) | `0 / 1 / 0` | [`#sub-vestibular-balance-gyroscope`](./brain-subsystems-and-bci-catalog.md#sub-vestibular-balance-gyroscope) |
| 3 | `sub-affective-threat-salience` | `ancient_vertebrate_500myr` | `450,000,000` | `20–80` | *null* | *null* | `human_dominant` (`+1`) | `0 / 1 / 0` | [`#sub-affective-threat-salience`](./brain-subsystems-and-bci-catalog.md#sub-affective-threat-salience) |
| 4 | `sub-auditory-spatial-acoustic` | `mammalian_200myr` | `210,000,000` | `15–50` | *null* | `5%` | `mixed_transitional` (`0`) | `0 / 1 / 0` | [`#sub-auditory-spatial-acoustic`](./brain-subsystems-and-bci-catalog.md#sub-auditory-spatial-acoustic) |
| 5 | `sub-hippocampal-spatial-map` | `mammalian_200myr` | `200,000,000` | `80–250` | *null* | `4%` | `human_dominant` (`+1`) | `0 / 1 / 0` | [`#sub-hippocampal-spatial-map`](./brain-subsystems-and-bci-catalog.md#sub-hippocampal-spatial-map) |
| 6 | `sub-somatosensory-proprioception-hand` | `mammalian_200myr` | `200,000,000` | `20–60` | `35` | `12%` | `human_dominant` (`+1`) | `1 / 3 / 0` | [`#sub-somatosensory-proprioception-hand`](./brain-subsystems-and-bci-catalog.md#sub-somatosensory-proprioception-hand) |
| 7 | `sub-vision-ventral-object-face` | `primate_60myr` | `60,000,000` | `80–150` | `15` | `18%` | `mixed_transitional` (`0`) | `0 / 6 / 4` | [`#sub-vision-ventral-object-face`](./brain-subsystems-and-bci-catalog.md#sub-vision-ventral-object-face) |
| 8 | `sub-vision-dorsal-intuitive-physics` | `primate_60myr` | `55,000,000` | `50–250` | *null* | `8%` | `human_dominant` (`+1`) | `0 / 1 / 0` | [`#sub-vision-dorsal-intuitive-physics`](./brain-subsystems-and-bci-catalog.md#sub-vision-dorsal-intuitive-physics) |
| 9 | `sub-spoken-language-perisylvian` | `hominid_2myr_300kyr` | `300,000` | `150–400` | `39.15` | `6%` | `mixed_transitional` (`0`) | `2 / 6 / 0` | [`#sub-spoken-language-perisylvian`](./brain-subsystems-and-bci-catalog.md#sub-spoken-language-perisylvian) |
| 10 | `sub-inner-speech-articulatory-loop` | `hominid_2myr_300kyr` | `200,000` | `200–600` | `10` | *null* | `silicon_dominant` (`-1`) | `1 / 1 / 2` | [`#sub-inner-speech-articulatory-loop`](./brain-subsystems-and-bci-catalog.md#sub-inner-speech-articulatory-loop) |
| 11 | `sub-written-text-vwfa-reading` | `cultural_self_evolution_lt10kyr` | `5,300` | `170–250` | `40` | *null* | `silicon_dominant` (`-1`) | `10 / 2 / 4` | [`#sub-written-text-vwfa-reading`](./brain-subsystems-and-bci-catalog.md#sub-written-text-vwfa-reading) |
| 12 | `sub-symbolic-formal-math-reasoning` | `cultural_self_evolution_lt10kyr` | `5,000` | `300–1,500` | `10` | *null* | `silicon_dominant` (`-1`) | `2 / 1 / 8` | [`#sub-symbolic-formal-math-reasoning`](./brain-subsystems-and-bci-catalog.md#sub-symbolic-formal-math-reasoning) |

---

## 3. Ring 3C SQLite Views (`#67–#70`) & Analytical CLI Suites (`2` Commands)

| View / CLI Command | Export / Engine | Live Scope |
| :--- | :--- | :--- |
| `v_brain_subsystems` (`#67`) | `dist/views/v_brain_subsystems.json` | `12` biological subsystems, `log10(onset)`, uncertainty ratios, `5/5` buckets, `11/11` modalities |
| `v_human_ai_bandwidth` (`#68`) | `dist/views/v_human_ai_bandwidth.json` | `59` rows (`16` paired + `25` human-only + `18` `signed_rct_effect_pct`; `11/11` categories, `6/6` units) |
| `v_cognition_inverse_moravec_panel` (`#69`) | `bun run analyze:cognition [--json]` ([`cognition-analysis.ts`](../../packages/cli/src/cognition-analysis.ts)) | `12`-row `1:1` panel, exact `18,480` perm, 1/2/3-factor & strict 4-row OLS, `pooledInverseMoravecScore: null` |
| `v_cognition_forecast_scorecard` (`#70`) | `bun run score-forecasts [--json]` ([`forecast-scorer.ts`](../../packages/cli/src/forecast-scorer.ts)) | `27` Ring 3C rows inside `115`-row `v3-ring3c` ledger (`10` domains, `5` resolved `0.600`, `meanBrier=0.304983`) |

---

## 4. Ring 3C Timeline Milestones (`16` Wave 1 Anchored Events, `2019–2026`)

| Date | Event ID | Epoch | Category | Title | Source Digest Card |
| :---: | :--- | :--- | :--- | :--- | :--- |
| `2019-08-09` | `ms-2019-08-brysbaert-238wpm-reading-meta` | `epoch-0-foundations` | `data_wave` | Brysbaert Meta-Analysis Establishes 238 WPM Adult Silent Reading Baseline | [`p801-brysbaert-2019.md`](../sources/digests/p801-brysbaert-2019.md) |
| `2019-08-21` | `ms-2019-08-zador-genomic-bottleneck-critique` | `epoch-0-foundations` | `architecture` | Zador Formalizes the Genomic Bottleneck Critique of Tabula Rasa AI | [`p801-zador-2019.md`](../sources/digests/p801-zador-2019.md) |
| `2019-09-04` | `ms-2019-09-coupe-39bps-universal-speech-rate` | `epoch-0-foundations` | `scaling_law` | Coupe et al. Measure ~39.15 Bits/s Universal Speech Information Rate | [`p801-coupe-2019.md`](../sources/digests/p801-coupe-2019.md) |
| `2021-05-12` | `ms-2021-05-willett-handwriting-bci-18wpm` | `epoch-1-scaling-laws` | `architecture` | BrainGate Intracortical Handwriting BCI Reaches 90 Char/Min (~18 WPM) | [`p806-willett-2021-handwriting.md`](../sources/digests/p806-willett-2021-handwriting.md) |
| `2021-07-14` | `ms-2021-07-moses-nejm-anarthria-speech-bci` | `epoch-1-scaling-laws` | `architecture` | Subdural ECoG Speech Neuroprosthesis Decodes Full Sentences in Anarthria | [`p806-moses-2021-nejm.md`](../sources/digests/p806-moses-2021-nejm.md) |
| `2023-01-09` | `ms-2023-01-synchron-switch-endovascular-bci` | `epoch-2-rlhf-chat` | `infrastructure` | Synchron SWITCH Study Reports Endovascular BCI Safety in 4 Patients | [`p806-mitchell-2023-switch.md`](../sources/digests/p806-mitchell-2023-switch.md) |
| `2023-08-23` | `ms-2023-08-metzger-78wpm-ecog-avatar-bci` | `epoch-2-rlhf-chat` | `architecture` | High-Density ECoG Speech Neuroprosthesis Hits 78 WPM & Avatar Control | [`p806-metzger-2023-avatar.md`](../sources/digests/p806-metzger-2023-avatar.md) |
| `2023-08-23` | `ms-2023-08-willett-62wpm-speech-neuroprosthesis` | `epoch-2-rlhf-chat` | `architecture` | Intracortical Speech-to-Text BCI Reaches 62 WPM (125k Vocabulary) | [`p806-willett-2023-speech.md`](../sources/digests/p806-willett-2023-speech.md) |
| `2023-12-19` | `ms-2023-12-jabbour-jama-clinical-automation-bias` | `epoch-2-rlhf-chat` | `data_wave` | JAMA Randomized Vignette Study Quantifies Clinical AI Automation Bias | [`p804-jabbour-2023.md`](../sources/digests/p804-jabbour-2023.md) |
| `2024-01-09` | `ms-2024-01-neuralink-prime-nct06429735` | `epoch-3-omni-open-convergence` | `infrastructure` | Neuralink PRIME Early Feasibility BCI Trial Registered (NCT06429735) | [`p806-ct-neuralink-prime.md`](../sources/digests/p806-ct-neuralink-prime.md) |
| `2024-06-19` | `ms-2024-06-fedorenko-nedergaard-language-vs-thought` | `epoch-3-omni-open-convergence` | `architecture` | Fedorenko et al. & Anendophasia Evidence Decouple Language From Thought | [`p801-fedorenko-2024-nat.md`](../sources/digests/p801-fedorenko-2024-nat.md) |
| `2024-08-14` | `ms-2024-08-card-nejm-32wpm-braingate2-speech-bci` | `epoch-3-omni-open-convergence` | `architecture` | BrainGate2 Speech Neuroprosthesis Sustains 97.5% Accuracy at 32 WPM (NEJM) | [`p806-card-2024-nejm.md`](../sources/digests/p806-card-2024-nejm.md) |
| `2024-12-17` | `ms-2024-12-zheng-meister-10bps-conscious-ceiling` | `epoch-4-rlvr-agents-computer-use` | `scaling_law` | Zheng & Meister Synthesize ~10 Bits/s Human Conscious Throughput Ceiling | [`p801-zheng-meister-2024.md`](../sources/digests/p801-zheng-meister-2024.md) |
| `2025-07-12` | `ms-2025-07-metr-oss-developer-slowdown-rct` | `epoch-4-rlvr-agents-computer-use` | `data_wave` | METR Open-Source Developer RCT Measures Slowdown Alongside Speedup Illusion | [`p804-becker-metr-2025.md`](../sources/digests/p804-becker-metr-2025.md) |
| `2025-07-23` | `ms-2025-07-kaifosh-nature-semg-wearable-20-9wpm` | `epoch-4-rlvr-agents-computer-use` | `architecture` | Non-Invasive Generic Wrist sEMG Wearable Reaches 20.9 WPM (Nature) | [`p806-kaifosh-2025-semg.md`](../sources/digests/p806-kaifosh-2025-semg.md) |
| `2026-03-31` | `ms-2026-03-paradromics-connect-one-nct07357428` | `epoch-4-rlvr-agents-computer-use` | `infrastructure` | Paradromics Connect-One Connexus BCI Trial Registered (NCT07357428) | [`p806-ct-paradromics-connect.md`](../sources/digests/p806-ct-paradromics-connect.md) |

---

## 5. Verbatim `CC0-1.0` Open-Card (`1`) & Phase 8 Provenance Summary (`219` Sources)

### 5.1 Verbatim Permissive Open-Card (`full_markdown_snapshot`, Pass `4a` Disk SHA-256 Parity)

- [`p802-deepseek-open-infra-2025.md`](../sources/open-cards/p802-deepseek-open-infra-2025.md) — `src-p802-deepseek-open-infra-2025` (**`CC0-1.0`**, SHA `3b145f129d4a00947eadf64f4157770ab557996a243db28185f54ff8b58b0205`): *Day 6: One More Thing, DeepSeek-V3/R1 Inference System Overview (24h Production Statistics)*.

### 5.2 Exact `219`-Source Phase 8 Breakdown (`100.0%` Local `.md`, `0` Overlap With Phases 3–7)

| Prefix | Total | OpenAlex-Cited Papers | Cumulative Citations | Open-Cards / Digests | Provenance Notes |
| :--- | :---: | :---: | ---: | :---: | :--- |
| `src-p801-*` | `36` | `36` | `78,071` | `0 / 36` | `36/36` SHA-verified (`1992–2024`) |
| `src-p802-*` | `30` | `27` | `119,063` | `1 / 29` | `30/30` SHA-verified (`3` non-paper: DeepSeek Day 6 `CC0-1.0`, `2` MLPerf `Apache-2.0`) |
| `src-p803-*` | `40` | `40` | `37,450` | `0 / 40` | `40/40` SHA-verified (`1963–2024`) |
| `src-p804-*` | `48` | `48` | `107,405` | `0 / 48` | `48/48` SHA-verified (`4` Pass `4bh`-quarantined: Gerlich EoC, Wang & Fan Retraction, Kosmyna + Stanković) |
| `src-p805-*` | `32` | `32` | `203,089` | `0 / 32` | `32/32` SHA-verified (`1948–2022`) |
| `src-p806-*` | `31` | `21` | `17,975` | `0 / 31` | `30/31` SHA-verified (`10` non-paper: `4` `ClinicalTrials.gov` `CC0-1.0`, `5` Metaculus SSR, `1` honest WAF `null`-SHA `#4966`) |
| `src-p8w1-*` | `2` | `2` | `1,057` | `0 / 2` | `2/2` SHA-verified (`Doeller 2010`: `988`, `Olofsson 2014`: `69`) |
| **Total** | **`219`** | **`206 / 206`** | **`564,110`** | **`1 / 218`** | **`218/219` SHA-verified + `1` honest `null`-SHA (`#4966`) · `0` `null` `local_path`** |

### 5.3 Top-25 OpenAlex-Cited Phase 8 Landmark Papers (out of `206 / 206` Cited Works)

| Rank | `source_id` | Title | Published | License | Citations | Velocity (`/yr`) | Digest Card |
| :---: | :--- | :--- | :---: | :--- | ---: | ---: | :--- |
| 1 | `src-p805-shannon-1948` | A Mathematical Theory of Communication | `1948-07-01` | `CC0-1.0` | `108,293` | `13,057.0` | [`p805-shannon-1948.md`](../sources/digests/p805-shannon-1948.md) |
| 2 | `src-p802-miller-1956` | The magical number seven, plus or minus two: Some limits on our capacity for processing information. | `1956-03-01` | `CC0-1.0` | `28,182` | `1,503.0` | [`p802-miller-1956.md`](../sources/digests/p802-miller-1956.md) |
| 3 | `src-p802-deepseek-r1-2025` | DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning | `2025-09-17` | `CC0-1.0` | `21,344` | `10,590.0` | [`p802-deepseek-r1-2025.md`](../sources/digests/p802-deepseek-r1-2025.md) |
| 4 | `src-p805-friston-2010` | The free-energy principle: a unified brain theory? | `2010-01-13` | `CC0-1.0` | `16,553` | `4,616.0` | [`p805-friston-2010.md`](../sources/digests/p805-friston-2010.md) |
| 5 | `src-p802-kwon-vllm-2023` | Efficient Memory Management for Large Language Model Serving with PagedAttention | `2023-10-23` | `CC0-1.0` | `13,457` | `6,277.0` | [`p802-kwon-vllm-2023.md`](../sources/digests/p802-kwon-vllm-2023.md) |
| 6 | `src-p804-endsley-1995` | Toward a Theory of Situation Awareness in Dynamic Systems | `1995-03-01` | `CC0-1.0` | `12,624` | `1,432.0` | [`p804-endsley-1995.md`](../sources/digests/p804-endsley-1995.md) |
| 7 | `src-p805-landauer-1961` | Irreversibility and Heat Generation in the Computing Process | `1961-07-01` | `CC0-1.0` | `11,743` | `2,978.5` | [`p805-landauer-1961.md`](../sources/digests/p805-landauer-1961.md) |
| 8 | `src-p805-fodor-1983` | The Modularity of Mind | `1983-04-06` | `CC0-1.0` | `11,310` | `377.5` | [`p805-fodor-1983.md`](../sources/digests/p805-fodor-1983.md) |
| 9 | `src-p804-kruger-dunning-1999` | Unskilled and unaware of it: How difficulties in recognizing one's own incompetence lead to inflated self-assessments. | `1999-12-01` | `CC0-1.0` | `10,875` | `1,341.0` | [`p804-kruger-dunning-1999.md`](../sources/digests/p804-kruger-dunning-1999.md) |
| 10 | `src-p802-deepseek-v3-2024` | DeepSeek-V3 Technical Report | `2024-12-27` | `CC0-1.0` | `10,651` | `5,295.5` | [`p802-deepseek-v3-2024.md`](../sources/digests/p802-deepseek-v3-2024.md) |
| 11 | `src-p801-ledoux-2000` | Emotion Circuits in the Brain | `2000-03-01` | `CC0-1.0` | `10,524` | `510.5` | [`p801-ledoux-2000.md`](../sources/digests/p801-ledoux-2000.md) |
| 12 | `src-p804-clark-chalmers-1998` | The Extended Mind | `1998-01-01` | `CC0-1.0` | `10,411` | `1,896.0` | [`p804-clark-chalmers-1998.md`](../sources/digests/p804-clark-chalmers-1998.md) |
| 13 | `src-p801-kanwisher-1997` | The Fusiform Face Area: A Module in Human Extrastriate Cortex Specialized for Face Perception | `1997-06-01` | `CC0-1.0` | `8,974` | `381.5` | [`p801-kanwisher-1997.md`](../sources/digests/p801-kanwisher-1997.md) |
| 14 | `src-p802-liu-lost-middle-2024` | Lost in the Middle: How Language Models Use Long Contexts | `2024-02-23` | `CC0-1.0` | `8,861` | `3,963.5` | [`p802-liu-lost-middle-2024.md`](../sources/digests/p802-liu-lost-middle-2024.md) |
| 15 | `src-p802-fitts-1954` | The information capacity of the human motor system in controlling the amplitude of movement. | `1954-01-01` | `CC0-1.0` | `8,681` | `378.5` | [`p802-fitts-1954.md`](../sources/digests/p802-fitts-1954.md) |
| 16 | `src-p801-goodale-milner-1992` | Separate visual pathways for perception and action | `1992-01-01` | `CC0-1.0` | `8,099` | `415.5` | [`p801-goodale-milner-1992.md`](../sources/digests/p801-goodale-milner-1992.md) |
| 17 | `src-p804-parasuraman-riley-1997` | Humans and Automation: Use, Misuse, Disuse, Abuse | `1997-06-01` | `CC0-1.0` | `7,487` | `1,617.5` | [`p804-parasuraman-riley-1997.md`](../sources/digests/p804-parasuraman-riley-1997.md) |
| 18 | `src-p801-saffran-1996` | Statistical Learning by 8-Month-Old Infants | `1996-12-13` | `CC0-1.0` | `6,766` | `363.0` | [`p801-saffran-1996.md`](../sources/digests/p801-saffran-1996.md) |
| 19 | `src-p801-hickok-poeppel-2007` | The cortical organization of speech processing | `2007-04-13` | `CC0-1.0` | `6,708` | `647.5` | [`p801-hickok-poeppel-2007.md`](../sources/digests/p801-hickok-poeppel-2007.md) |
| 20 | `src-p805-evans-stanovich-2013` | Dual-Process Theories of Higher Cognition: Advancing the Debate | `2013-05-07` | `CC0-1.0` | `6,340` | `1,008.0` | [`p805-evans-stanovich-2013.md`](../sources/digests/p805-evans-stanovich-2013.md) |
| 21 | `src-p805-brooks-1991` | Intelligence without representation | `1991-01-01` | `CC0-1.0` | `6,212` | `416.0` | [`p805-brooks-1991.md`](../sources/digests/p805-brooks-1991.md) |
| 22 | `src-p802-levelt-1999` | A theory of lexical access in speech production | `1999-02-01` | `CC0-1.0` | `6,064` | `266.5` | [`p802-levelt-1999.md`](../sources/digests/p802-levelt-1999.md) |
| 23 | `src-p805-harnad-1990` | The symbol grounding problem | `1990-06-01` | `CC0-1.0` | `5,887` | `535.5` | [`p805-harnad-1990.md`](../sources/digests/p805-harnad-1990.md) |
| 24 | `src-p805-geirhos-2020` | Shortcut learning in deep neural networks | `2020-11-10` | `CC0-1.0` | `5,849` | `1,977.5` | [`p805-geirhos-2020.md`](../sources/digests/p805-geirhos-2020.md) |
| 25 | `src-p801-attwell-laughlin-2001` | An Energy Budget for Signaling in the Grey Matter of the Brain | `2001-10-01` | `CC0-1.0` | `4,668` | `543.0` | [`p801-attwell-laughlin-2001.md`](../sources/digests/p801-attwell-laughlin-2001.md) |

---

## 6. Cross-Ring Navigation

- [Ring 2 & 3A Macro, SPOF & Long-Durée](../macro/README.md) · [Ring 2B Embodied AI, Robotics & Labor](../robotics/README.md) · [Rings 2C–2D Software History, Ownership & SaaS Apocalypse](../software/README.md) · [Ring 3B Figures Behind](../people/README.md) · [Ring 3D Neurochemical Drives & Power Equilibria](../evolutionary-dynamics/README.md) · [Ring 4 Audits, Security & Inventories](../audits/README.md) · [Structural Blockers (`13/13`) & Regimes (`5/5`)](../audits/structural-blockers-and-regimes.md) · [Tier-1 Model Dossiers](../models/README.md) · [`SPEC.md` §4.4C & §9.5](../../SPEC.md)
