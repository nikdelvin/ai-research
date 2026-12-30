# Biological Neural Subsystems (`12/12`) & Wave 1 Empirical / BCI Channel Catalog (`Ring 3C · Paper VIII`)

> **Compliance Banner — Neurobiological Precision, Anti-Pop-Science & Academic Non-Investment-Advice Mandate (`SPEC.md` §9.5, `AGENTS.md` §4)**
>
> - **Neurobiological Precision & Anti-Pop-Science**: Every profile below derives verbatim from peer-reviewed neuroscience, psycholinguistics, evolutionary biology, and registered clinical trials (`data/cognition/brain-subsystems.yaml`, `data/cognition/human-ai-bandwidth.jsonl`). Popular hemispheric or evolutionary brain myths lacking empirical support are strictly excluded, paleoneurobiological `low`–`high` uncertainty intervals (`1.12×–15.0×`) are preserved intact, and metabolic shares are non-additive overlapping cortical estimates (never summed to `100%`).
> - **Zero Cross-Unit Scalar Pooling**: No composite cross-unit index is computed (`pooledInverseMoravecScore: null`). Behavioral output capacity (`<= 1,000 bits/s` cap) is strictly isolated from peripheral receptor flux (`~10^7–10^9 bits/s`); invasive cortical implants, subdural ECoG, evoked SSVEP flicker, and peripheral neuromuscular wrist sEMG are never conflated.
> - **Academic Non-Investment-Advice**: References to clinical BCI sponsors (`Neuralink`, `Synchron`, `Paradromics`, `BrainGate`) and AI labs are strictly reproducible academic technology-forecasting research anchored in public registries (`ClinicalTrials.gov` v2 `CC0-1.0`, OpenAlex `CC0-1.0`). Zero financial, medical, or investment advice is implied.
> - **Live Canonical Snapshot (`2026-12-29`, Post-Wave 1/2/3)**: `12 / 12` `brain_subsystems` (`12/12 = 100.0%` linked in `human_ai_bandwidth`) · `59` `human_ai_bandwidth` rows (`16` silicon-paired + `25` `human_only_baseline` [incl. `6` `bw-w1-sub-*` + `6` `bw-w1-bci-*`] + `18` `signed_rct_effect_pct` `9+/9-`) · `16` Ring 3C `milestones` · `4 / 4` ClinicalTrials.gov BCI sponsors in `orgs.yaml` (`569` total) · `219` Phase 8 sources (`3,583 / 3,583 = 100.0%` local `.md`).

---

## 1. Quick Navigation & Live View `#69` Coverage Matrix (`12 / 12` Subsystems Linked)

Queried live from SQLite View **`#69` (`v_cognition_inverse_moravec_panel`)** (`ORDER BY evolutionary_bucket_order ASC, evolutionary_onset_years_ago_mid DESC, id ASC`):

| `#` | Subsystem Anchor | Bucket | Onset Mid (yr) | Uncert. (`high/low`) | Class (`Phys`) | Polarity | Paired | Human-Only | RCT (`+/-`) | Sources |
| :---: | :--- | :--- | ---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | [`sub-chemosensory-olfaction-gustation`](#sub-chemosensory-olfaction-gustation) | `ancient_vertebrate_500myr` | `520,000,000` | `1.3333×` | `embodied_closed_loop` (`1`) | `human_dominant` (`+1`) | `0` | `1` | `0/0` | `4` |
| 2 | [`sub-vestibular-balance-gyroscope`](#sub-vestibular-balance-gyroscope) | `ancient_vertebrate_500myr` | `480,000,000` | `1.2619×` | `embodied_closed_loop` (`1`) | `human_dominant` (`+1`) | `0` | `1` | `0/0` | `4` |
| 3 | [`sub-affective-threat-salience`](#sub-affective-threat-salience) | `ancient_vertebrate_500myr` | `450,000,000` | `1.4857×` | `embodied_closed_loop` (`1`) | `human_dominant` (`+1`) | `0` | `1` | `0/0` | `3` |
| 4 | [`sub-auditory-spatial-acoustic`](#sub-auditory-spatial-acoustic) | `mammalian_200myr` | `210,000,000` | `1.6250×` | `sensory_feedforward` (`0`) | `mixed_transitional` (`0`) | `0` | `1` | `0/0` | `3` |
| 5 | [`sub-hippocampal-spatial-map`](#sub-hippocampal-spatial-map) | `mammalian_200myr` | `200,000,000` | `1.8571×` | `embodied_closed_loop` (`1`) | `human_dominant` (`+1`) | `0` | `1` | `0/0` | `3` |
| 6 | [`sub-somatosensory-proprioception-hand`](#sub-somatosensory-proprioception-hand) | `mammalian_200myr` | `200,000,000` | `1.6667×` | `embodied_closed_loop` (`1`) | `human_dominant` (`+1`) | `1` | `3` | `0/0` | `4` |
| 7 | [`sub-vision-ventral-object-face`](#sub-vision-ventral-object-face) | `primate_60myr` | `60,000,000` | `2.1250×` | `sensory_feedforward` (`0`) | `mixed_transitional` (`0`) | `0` | `6` | `1/3` | `8` |
| 8 | [`sub-vision-dorsal-intuitive-physics`](#sub-vision-dorsal-intuitive-physics) | `primate_60myr` | `55,000,000` | `2.2857×` | `embodied_closed_loop` (`1`) | `human_dominant` (`+1`) | `0` | `1` | `0/0` | `3` |
| 9 | [`sub-spoken-language-perisylvian`](#sub-spoken-language-perisylvian) | `hominid_2myr_300kyr` | `300,000` | `15.0000×` | `symbolic_cultural` (`0`) | `mixed_transitional` (`0`) | `2` | `6` | `0/0` | `6` |
| 10 | [`sub-inner-speech-articulatory-loop`](#sub-inner-speech-articulatory-loop) | `hominid_2myr_300kyr` | `200,000` | `7.1429×` | `symbolic_cultural` (`0`) | `silicon_dominant` (`-1`) | `1` | `1` | `0/2` | `4` |
| 11 | [`sub-written-text-vwfa-reading`](#sub-written-text-vwfa-reading) | `cultural_self_evolution_lt10kyr` | `5,300` | `1.1200×` | `symbolic_cultural` (`0`) | `silicon_dominant` (`-1`) | `10` | `2` | `3/1` | `4` |
| 12 | [`sub-symbolic-formal-math-reasoning`](#sub-symbolic-formal-math-reasoning) | `cultural_self_evolution_lt10kyr` | `5,000` | `1.5714×` | `symbolic_cultural` (`0`) | `silicon_dominant` (`-1`) | `2` | `1` | `5/3` | `4` |

*(Totals across `12/12` linked subsystems: `16` paired + `25` `human_only_baseline` + `18` `signed_rct_effect_pct` [`9` positive / `9` negative] = **`59` canonical `human_ai_bandwidth` rows**.)*

---

## 2. Complete 1:1 Anchored Profiles (`12 / 12` `brain_subsystems`)

### 1. Chemosensory Olfaction & Gustation {#sub-chemosensory-olfaction-gustation}

- **ID**: `sub-chemosensory-olfaction-gustation` · **Modality**: `chemosensory_taste_smell` · **Evolutionary Bucket**: `ancient_vertebrate_500myr` · **View `#69` Class**: `embodied_closed_loop` (`physical_actuation_flag = 1`)
- **Neuroanatomical Region**: Olfactory epithelium, olfactory bulb, piriform cortex, gustatory insula & orbitofrontal cortex
- **Evolutionary Onset (`low / mid / high`)**: `450,000,000 / 520,000,000 / 600,000,000` yr (`log10(mid) = 8.7160`, uncertainty ratio `1.3333×`)
- **Genomic Prior vs. Lifetime Learning**: `predominantly_genomic_wiring` (ordinal `3`) · **Moravec Polarity**: `human_dominant` (`+1`)
- **Timing, Bandwidth & Energy**: Processing latency `150–400 ms` (`mid = 275 ms`) · Behavioral output `bits/s`: *null* (honest gap) · Non-additive metabolic share: *null* (honest gap)
- **Closest AI Architectural Analog**: Cross-reactive chemical-sensor array + high-dimensional sparse associative encoder
- **Plasticity & Counter-Evidence Notes**: Receptor gene families trace back to early vertebrate/bilaterian lineage (Cisek 2019; Zador 2019), yet dimensionality estimates remain hotly contested: Gerkin & Castro (2015) refuted Bushdid et al. (2014) on statistical sensitivity, showing the discriminable olfactory space is unpinned, while piriform odor valence is strongly shaped by associative lifetime learning and sniff timing.
- **View `#69` Bandwidth Linkage (`0` paired / `1` human-only / `0+ / 0-` RCT)**: `bw-w1-sub-chemosensory-odor-ms`
- **Linked Ring 3C Milestones (`0`)**: *None*
- **Primary Source Digests (`4`)**: [`p801-bushdid-2014.md`](../sources/digests/p801-bushdid-2014.md) (`src-p801-bushdid-2014`), [`p801-gerkin-castro-2015.md`](../sources/digests/p801-gerkin-castro-2015.md) (`src-p801-gerkin-castro-2015`), [`p801-cisek-2019.md`](../sources/digests/p801-cisek-2019.md) (`src-p801-cisek-2019`), [`p801-zador-2019.md`](../sources/digests/p801-zador-2019.md) (`src-p801-zador-2019`) · *(Wave 1 baseline primary: [`p8w1-olofsson-2014.md`](../sources/digests/p8w1-olofsson-2014.md))*

### 2. Vestibular Balance & Self-Motion Gyroscope {#sub-vestibular-balance-gyroscope}

- **ID**: `sub-vestibular-balance-gyroscope` · **Modality**: `vestibular_balance` · **Evolutionary Bucket**: `ancient_vertebrate_500myr` · **View `#69` Class**: `embodied_closed_loop` (`physical_actuation_flag = 1`)
- **Neuroanatomical Region**: Inner-ear semicircular canals, otoliths, vestibular nuclei & vestibulocerebellum
- **Evolutionary Onset (`low / mid / high`)**: `420,000,000 / 480,000,000 / 530,000,000` yr (`log10(mid) = 8.6812`, uncertainty ratio `1.2619×`)
- **Genomic Prior vs. Lifetime Learning**: `predominantly_genomic_wiring` (ordinal `3`) · **Moravec Polarity**: `human_dominant` (`+1`)
- **Timing, Bandwidth & Energy**: Processing latency `7–20 ms` (`mid = 13.5 ms`) · Behavioral output `bits/s`: *null* (honest gap) · Non-additive metabolic share: *null* (honest gap)
- **Closest AI Architectural Analog**: 6-DoF MEMS IMU + predictive Kalman state estimator with efference copy
- **Plasticity & Counter-Evidence Notes**: Although labyrinthine reflexes are among the earliest vertebrate circuits (Cisek 2019), vestibular nuclei rapidly recalibrate efference-copy cancellation for self-generated vs. passive motion after injury, prism adaptation, or microgravity (Angelaki & Cullen 2008; Cullen 2012), showing genomic scaffolding remains continuously plastic rather than frozen hardwiring.
- **View `#69` Bandwidth Linkage (`0` paired / `1` human-only / `0+ / 0-` RCT)**: `bw-w1-sub-vestibular-vor-ms`
- **Linked Ring 3C Milestones (`0`)**: *None*
- **Primary Source Digests (`4`)**: [`p801-angelaki-cullen-2008.md`](../sources/digests/p801-angelaki-cullen-2008.md) (`src-p801-angelaki-cullen-2008`), [`p801-cullen-2012.md`](../sources/digests/p801-cullen-2012.md) (`src-p801-cullen-2012`), [`p801-cisek-2019.md`](../sources/digests/p801-cisek-2019.md) (`src-p801-cisek-2019`), [`p801-zador-2019.md`](../sources/digests/p801-zador-2019.md) (`src-p801-zador-2019`)

### 3. Affective Threat & Salience Valuation {#sub-affective-threat-salience}

- **ID**: `sub-affective-threat-salience` · **Modality**: `affective_threat_salience` · **Evolutionary Bucket**: `ancient_vertebrate_500myr` · **View `#69` Class**: `embodied_closed_loop` (`physical_actuation_flag = 1`)
- **Neuroanatomical Region**: Amygdala basolateral/central nuclei, pulvinar, periaqueductal gray & anterior insula
- **Evolutionary Onset (`low / mid / high`)**: `350,000,000 / 450,000,000 / 520,000,000` yr (`log10(mid) = 8.6532`, uncertainty ratio `1.4857×`)
- **Genomic Prior vs. Lifetime Learning**: `predominantly_genomic_wiring` (ordinal `3`) · **Moravec Polarity**: `human_dominant` (`+1`)
- **Timing, Bandwidth & Energy**: Processing latency `20–80 ms` (`mid = 50 ms`) · Behavioral output `bits/s`: *null* (honest gap) · Non-additive metabolic share: *null* (honest gap)
- **Closest AI Architectural Analog**: Fast out-of-distribution anomaly / interrupt gate over parallel cortical streams
- **Plasticity & Counter-Evidence Notes**: Early fear-conditioning accounts emphasized a rapid subcortical "low road" (LeDoux 2000), but Pessoa & Adolphs (2010) dismantled strict amygdala exclusivity via the "many roads" model showing broad thalamocortical-pulvinar integration and flexible context-dependent threat evaluation, cautioning against caricaturing emotion as an isolated ancient reflex module.
- **View `#69` Bandwidth Linkage (`0` paired / `1` human-only / `0+ / 0-` RCT)**: `bw-w1-sub-affective-threat-ms`
- **Linked Ring 3C Milestones (`0`)**: *None*
- **Primary Source Digests (`3`)**: [`p801-ledoux-2000.md`](../sources/digests/p801-ledoux-2000.md) (`src-p801-ledoux-2000`), [`p801-pessoa-adolphs-2010.md`](../sources/digests/p801-pessoa-adolphs-2010.md) (`src-p801-pessoa-adolphs-2010`), [`p801-cisek-2019.md`](../sources/digests/p801-cisek-2019.md) (`src-p801-cisek-2019`)

### 4. Auditory Spatial Localization & Acoustic Scene Analysis {#sub-auditory-spatial-acoustic}

- **ID**: `sub-auditory-spatial-acoustic` · **Modality**: `auditory_spatial_acoustic` · **Evolutionary Bucket**: `mammalian_200myr` · **View `#69` Class**: `sensory_feedforward` (`physical_actuation_flag = 0`)
- **Neuroanatomical Region**: Superior olivary complex, inferior colliculus, MGB & primary/non-primary auditory cortex
- **Evolutionary Onset (`low / mid / high`)**: `160,000,000 / 210,000,000 / 260,000,000` yr (`log10(mid) = 8.3222`, uncertainty ratio `1.6250×`)
- **Genomic Prior vs. Lifetime Learning**: `genomic_scaffold_rapid_calibration` (ordinal `2`) · **Moravec Polarity**: `mixed_transitional` (`0`)
- **Timing, Bandwidth & Energy**: Processing latency `15–50 ms` (`mid = 32.5 ms`) · Behavioral output `bits/s`: *null* (honest gap) · Non-additive metabolic share: `5%` (overlapping baseline)
- **Closest AI Architectural Analog**: Binaural beamforming CNN + multi-scale spectro-temporal Transformer encoder
- **Plasticity & Counter-Evidence Notes**: Mammalian brainstem binaural circuits evolved diverse interaural-time and level-difference coding strategies rather than a single universal Jeffress delay line (Grothe et al. 2010). Moreover, auditory cortex rapidly adapts to pinna geometry changes and extracts sequential statistical structure within minutes in 8-month-old infants (Saffran et al. 1996); 5% power share is non-additive and overlapping.
- **View `#69` Bandwidth Linkage (`0` paired / `1` human-only / `0+ / 0-` RCT)**: `bw-w1-sub-auditory-spatial-itd-ms`
- **Linked Ring 3C Milestones (`0`)**: *None*
- **Primary Source Digests (`3`)**: [`p801-grothe-2010.md`](../sources/digests/p801-grothe-2010.md) (`src-p801-grothe-2010`), [`p801-hickok-poeppel-2007.md`](../sources/digests/p801-hickok-poeppel-2007.md) (`src-p801-hickok-poeppel-2007`), [`p801-saffran-1996.md`](../sources/digests/p801-saffran-1996.md) (`src-p801-saffran-1996`)

### 5. Hippocampal-Entorhinal Spatial & Episodic Cognitive Map {#sub-hippocampal-spatial-map}

- **ID**: `sub-hippocampal-spatial-map` · **Modality**: `nonverbal_spatial_conceptual_thought` · **Evolutionary Bucket**: `mammalian_200myr` · **View `#69` Class**: `embodied_closed_loop` (`physical_actuation_flag = 1`)
- **Neuroanatomical Region**: Hippocampus (CA1/CA3/DG) & medial entorhinal cortex (place/grid/head-direction cells)
- **Evolutionary Onset (`low / mid / high`)**: `140,000,000 / 200,000,000 / 260,000,000` yr (`log10(mid) = 8.3010`, uncertainty ratio `1.8571×`)
- **Genomic Prior vs. Lifetime Learning**: `genomic_scaffold_rapid_calibration` (ordinal `2`) · **Moravec Polarity**: `human_dominant` (`+1`)
- **Timing, Bandwidth & Energy**: Processing latency `80–250 ms` (`mid = 165 ms`) · Behavioral output `bits/s`: *null* (honest gap) · Non-additive metabolic share: `4%` (overlapping baseline)
- **Closest AI Architectural Analog**: Continuous SLAM / graph-memory world model with relational episodic replay
- **Plasticity & Counter-Evidence Notes**: Entorhinal grid metrics and hippocampal place fields provide an ancient mammalian navigational scaffold (Moser et al. 2008; Cisek 2019), contrasting directly with culturally recycled formal mathematics inside the same broader nonverbal-thought modality. Place maps rapidly remap across novel environments via ongoing plasticity; 4% power share is a non-additive estimate within intrinsic baseline metabolism (Raichle & Gusnard 2002).
- **View `#69` Bandwidth Linkage (`0` paired / `1` human-only / `0+ / 0-` RCT)**: `bw-w1-sub-hippocampal-spatial-ms`
- **Linked Ring 3C Milestones (`0`)**: *None*
- **Primary Source Digests (`3`)**: [`p801-moser-2008.md`](../sources/digests/p801-moser-2008.md) (`src-p801-moser-2008`), [`p801-cisek-2019.md`](../sources/digests/p801-cisek-2019.md) (`src-p801-cisek-2019`), [`p801-raichle-gusnard-2002.md`](../sources/digests/p801-raichle-gusnard-2002.md) (`src-p801-raichle-gusnard-2002`) · *(Wave 1 baseline primary: [`p8w1-doeller-2010.md`](../sources/digests/p8w1-doeller-2010.md))*

### 6. Somatosensory Proprioception & Tactile 3D Body Schema {#sub-somatosensory-proprioception-hand}

- **ID**: `sub-somatosensory-proprioception-hand` · **Modality**: `somatosensory_proprioception` · **Evolutionary Bucket**: `mammalian_200myr` · **View `#69` Class**: `embodied_closed_loop` (`physical_actuation_flag = 1`)
- **Neuroanatomical Region**: Mechanoreceptor afferents, S1/S2 parietal cortex, M1 & cerebellum
- **Evolutionary Onset (`low / mid / high`)**: `150,000,000 / 200,000,000 / 250,000,000` yr (`log10(mid) = 8.3010`, uncertainty ratio `1.6667×`)
- **Genomic Prior vs. Lifetime Learning**: `genomic_scaffold_rapid_calibration` (ordinal `2`) · **Moravec Polarity**: `human_dominant` (`+1`)
- **Timing, Bandwidth & Energy**: Processing latency `20–60 ms` (`mid = 40 ms`) · Behavioral output `bits/s`: `35` · Non-additive metabolic share: `12%` (overlapping baseline)
- **Closest AI Architectural Analog**: Closed-loop visuotactile force-control VLA policy with contact-event phase switches
- **Plasticity & Counter-Evidence Notes**: Fingertip mechanoreceptors transmit rich peripheral contact cues (Johansson & Flanagan 2009), yet behavioral skilled manual output (e.g., typing) bottlenecks near ~35 bits/s (Zheng & Meister 2024) — distinct from peripheral nerve flux. Somatosensory maps also reorganize substantially across tool use, amputation, and rehabilitation; 12% metabolic share reflects overlapping sensorimotor baseline signaling (Herculano-Houzel 2011).
- **View `#69` Bandwidth Linkage (`1` paired / `3` human-only / `0+ / 0-` RCT)**: `bw-motor-typing-skilled-wpm` (`25.0×` max ratio — flagged QWERTY symbolic interface, not 3D dexterity), `bw-motor-fitts-manual-bits`, `bw-w1-bci-kaifosh-2025-semg-handwriting-wpm`, `bw-w1-bci-willett-2021-handwriting-wpm`
- **Linked Ring 3C Milestones (`5`)**: `ms-2019-08-zador-genomic-bottleneck-critique` (`2019-08-21`), `ms-2021-05-willett-handwriting-bci-18wpm` (`2021-05-12`), `ms-2023-01-synchron-switch-endovascular-bci` (`2023-01-09`), `ms-2024-01-neuralink-prime-nct06429735` (`2024-01-09`), `ms-2025-07-kaifosh-nature-semg-wearable-20-9wpm` (`2025-07-23`)
- **Primary Source Digests (`4`)**: [`p801-johansson-flanagan-2009.md`](../sources/digests/p801-johansson-flanagan-2009.md) (`src-p801-johansson-flanagan-2009`), [`p801-herculano-houzel-2011.md`](../sources/digests/p801-herculano-houzel-2011.md) (`src-p801-herculano-houzel-2011`), [`p801-zador-2019.md`](../sources/digests/p801-zador-2019.md) (`src-p801-zador-2019`), [`p801-zheng-meister-2024.md`](../sources/digests/p801-zheng-meister-2024.md) (`src-p801-zheng-meister-2024`)

### 7. Ventral Visual Object & Face Recognition (IT / FFA) {#sub-vision-ventral-object-face}

- **ID**: `sub-vision-ventral-object-face` · **Modality**: `vision_object_face` · **Evolutionary Bucket**: `primate_60myr` · **View `#69` Class**: `sensory_feedforward` (`physical_actuation_flag = 0`)
- **Neuroanatomical Region**: Retina, LGN, V1-V4 & inferior temporal cortex incl. fusiform face area (FFA)
- **Evolutionary Onset (`low / mid / high`)**: `40,000,000 / 60,000,000 / 85,000,000` yr (`log10(mid) = 7.7782`, uncertainty ratio `2.1250×`)
- **Genomic Prior vs. Lifetime Learning**: `genomic_scaffold_rapid_calibration` (ordinal `2`) · **Moravec Polarity**: `mixed_transitional` (`0`)
- **Timing, Bandwidth & Energy**: Processing latency `80–150 ms` (`mid = 115 ms`) · Behavioral output `bits/s`: `15` · Non-additive metabolic share: `18%` (overlapping baseline)
- **Closest AI Architectural Analog**: Hierarchical deep CNN / ViT vision encoder trained on naturalistic object views
- **Plasticity & Counter-Evidence Notes**: Nested phylogenetic layering: primate IT/FFA (~60M yr) sits atop the ~500M yr vertebrate eye (Lamb et al. 2007). Crucially, Arcaro et al. (2017) proved face-domain formation requires early visual experience (face-deprived macaques failed to form face patches), refuting purely innate FFA determinism. Behavioral rapid-categorization readout (~15 bits/s, Thorpe et al. 1996) sits 6 orders below ~10^7 bits/s optic-nerve input (Koch et al. 2006).
- **View `#69` Bandwidth Linkage (`0` paired / `6` human-only / `1+ / 3-` RCT)**: `bw-raw-optic-nerve-bits`, `bw-raw-sensory-total-bits`, `bw-visual-it-object-decode-ms`, `bw-visual-rsvp-gist-ms`, `bw-visual-saccade-face-ms`, `bw-w1-bci-chen-2015-noninvasive-ssvep-bits`, `rct-budzyn-2025-colonoscopy-deskilling`, `rct-jabbour-2023-biased-ai-automation-bias`, `rct-jabbour-2023-biased-ai-with-explain`, `rct-jabbour-2023-standard-ai-explain`
- **Linked Ring 3C Milestones (`1`)**: `ms-2024-12-zheng-meister-10bps-conscious-ceiling` (`2024-12-17`)
- **Primary Source Digests (`8`)**: [`p801-thorpe-1996.md`](../sources/digests/p801-thorpe-1996.md) (`src-p801-thorpe-1996`), [`p801-kanwisher-1997.md`](../sources/digests/p801-kanwisher-1997.md) (`src-p801-kanwisher-1997`), [`p801-dicarlo-2012.md`](../sources/digests/p801-dicarlo-2012.md) (`src-p801-dicarlo-2012`), [`p801-lamb-2007.md`](../sources/digests/p801-lamb-2007.md) (`src-p801-lamb-2007`), [`p801-koch-2006.md`](../sources/digests/p801-koch-2006.md) (`src-p801-koch-2006`), [`p801-arcaro-2017.md`](../sources/digests/p801-arcaro-2017.md) (`src-p801-arcaro-2017`), [`p801-attwell-laughlin-2001.md`](../sources/digests/p801-attwell-laughlin-2001.md) (`src-p801-attwell-laughlin-2001`), [`p801-lennie-2003.md`](../sources/digests/p801-lennie-2003.md) (`src-p801-lennie-2003`)

### 8. Dorsal Visual Action & Intuitive Physics Network {#sub-vision-dorsal-intuitive-physics}

- **ID**: `sub-vision-dorsal-intuitive-physics` · **Modality**: `vision_intuitive_physics` · **Evolutionary Bucket**: `primate_60myr` · **View `#69` Class**: `embodied_closed_loop` (`physical_actuation_flag = 1`)
- **Neuroanatomical Region**: MT/V5, posterior parietal cortex, premotor & frontoparietal physics network
- **Evolutionary Onset (`low / mid / high`)**: `35,000,000 / 55,000,000 / 80,000,000` yr (`log10(mid) = 7.7404`, uncertainty ratio `2.2857×`)
- **Genomic Prior vs. Lifetime Learning**: `genomic_scaffold_rapid_calibration` (ordinal `2`) · **Moravec Polarity**: `human_dominant` (`+1`)
- **Timing, Bandwidth & Energy**: Processing latency `50–250 ms` (`mid = 150 ms`) · Behavioral output `bits/s`: *null* (honest gap) · Non-additive metabolic share: `8%` (overlapping baseline)
- **Closest AI Architectural Analog**: Latent predictive video/3D physics world model coupled to online visuomotor policy
- **Plasticity & Counter-Evidence Notes**: Dorsal vision-for-action diverges anatomically from ventral recognition (Goodale & Milner 1992) and overlaps frontoparietal intuitive-physics circuits (Fischer et al. 2016), layered atop ~500M yr vertebrate optics (Lamb et al. 2007). However, experience with unfamiliar objects, tools, and fluid/elastic dynamics continuously refines forward predictions; 8% metabolic share is non-additive and overlaps broader visual processing.
- **View `#69` Bandwidth Linkage (`0` paired / `1` human-only / `0+ / 0-` RCT)**: `bw-w1-sub-dorsal-visuomotor-ms`
- **Linked Ring 3C Milestones (`1`)**: `ms-2019-08-zador-genomic-bottleneck-critique` (`2019-08-21`)
- **Primary Source Digests (`3`)**: [`p801-goodale-milner-1992.md`](../sources/digests/p801-goodale-milner-1992.md) (`src-p801-goodale-milner-1992`), [`p801-fischer-2016.md`](../sources/digests/p801-fischer-2016.md) (`src-p801-fischer-2016`), [`p801-lamb-2007.md`](../sources/digests/p801-lamb-2007.md) (`src-p801-lamb-2007`)

### 9. Perisylvian Spoken Language (Production & Comprehension) {#sub-spoken-language-perisylvian}

- **ID**: `sub-spoken-language-perisylvian` · **Modality**: `spoken_language_production_comprehension` · **Evolutionary Bucket**: `hominid_2myr_300kyr` · **View `#69` Class**: `symbolic_cultural` (`physical_actuation_flag = 0`)
- **Neuroanatomical Region**: Left-lateralized IFG (Broca), pSTG/MTG (Wernicke), arcuate fasciculus & dual streams
- **Evolutionary Onset (`low / mid / high`)**: `100,000 / 300,000 / 1,500,000` yr (`log10(mid) = 5.4771`, uncertainty ratio `15.0000×`)
- **Genomic Prior vs. Lifetime Learning**: `gene_culture_coevolution` (ordinal `1`) · **Moravec Polarity**: `mixed_transitional` (`0`)
- **Timing, Bandwidth & Energy**: Processing latency `150–400 ms` (`mid = 275 ms`) · Behavioral output `bits/s`: `39.15` · Non-additive metabolic share: `6%` (overlapping baseline)
- **Closest AI Architectural Analog**: Full-duplex speech-to-speech multimodal Transformer (ASR + LLM + neural TTS)
- **Plasticity & Counter-Evidence Notes**: Across 17 diverse spoken languages, communicative transmission converges near ~39.15 bits/s (Coupé et al. 2019). Yet strict nativist modularity is refuted by rapid infant statistical learning (Saffran et al. 1996), congenitally blind occipital language recruitment (Bedny et al. 2011), and Fedorenko et al. (2024 Nature/NRN) showing language is a specialized communication tool dissociable from reasoning.
- **View `#69` Bandwidth Linkage (`2` paired / `6` human-only / `0+ / 0-` RCT)**: `bw-speech-production-rate-wpm` (`6.30×` max ratio), `bw-speech-universal-rate-bits` (`2.9502×`), `bw-auditory-accelerated-ceiling-wpm`, `bw-auditory-conversation-listen-wpm`, `bw-speech-crosslang-syllable-bits`, `bw-w1-bci-card-2024-nejm-speech-wpm`, `bw-w1-bci-metzger-2023-ecog-speech-wpm`, `bw-w1-bci-willett-2023-speech-wpm`
- **Linked Ring 3C Milestones (`7`)**: `ms-2019-09-coupe-39bps-universal-speech-rate` (`2019-09-04`), `ms-2021-07-moses-nejm-anarthria-speech-bci` (`2021-07-14`), `ms-2023-08-metzger-78wpm-ecog-avatar-bci` (`2023-08-23`), `ms-2023-08-willett-62wpm-speech-neuroprosthesis` (`2023-08-23`), `ms-2024-06-fedorenko-nedergaard-language-vs-thought` (`2024-06-19`), `ms-2024-08-card-nejm-32wpm-braingate2-speech-bci` (`2024-08-14`), `ms-2026-03-paradromics-connect-one-nct07357428` (`2026-03-31`)
- **Primary Source Digests (`6`)**: [`p801-hickok-poeppel-2007.md`](../sources/digests/p801-hickok-poeppel-2007.md) (`src-p801-hickok-poeppel-2007`), [`p801-coupe-2019.md`](../sources/digests/p801-coupe-2019.md) (`src-p801-coupe-2019`), [`p801-fedorenko-2024-nrn.md`](../sources/digests/p801-fedorenko-2024-nrn.md) (`src-p801-fedorenko-2024-nrn`), [`p801-fedorenko-2024-nat.md`](../sources/digests/p801-fedorenko-2024-nat.md) (`src-p801-fedorenko-2024-nat`), [`p801-bedny-2011.md`](../sources/digests/p801-bedny-2011.md) (`src-p801-bedny-2011`), [`p801-saffran-1996.md`](../sources/digests/p801-saffran-1996.md) (`src-p801-saffran-1996`)

### 10. Inner Speech & Subvocal Articulatory Loop {#sub-inner-speech-articulatory-loop}

- **ID**: `sub-inner-speech-articulatory-loop` · **Modality**: `inner_speech_verbal_thought` · **Evolutionary Bucket**: `hominid_2myr_300kyr` · **View `#69` Class**: `symbolic_cultural` (`physical_actuation_flag = 0`)
- **Neuroanatomical Region**: Left IFG, supplementary motor area, temporoparietal junction & auditory feedback loop
- **Evolutionary Onset (`low / mid / high`)**: `70,000 / 200,000 / 500,000` yr (`log10(mid) = 5.3010`, uncertainty ratio `7.1429×`)
- **Genomic Prior vs. Lifetime Learning**: `gene_culture_coevolution` (ordinal `1`) · **Moravec Polarity**: `silicon_dominant` (`-1`)
- **Timing, Bandwidth & Energy**: Processing latency `200–600 ms` (`mid = 400 ms`) · Behavioral output `bits/s`: `10` · Non-additive metabolic share: *null* (honest gap)
- **Closest AI Architectural Analog**: Autoregressive chain-of-thought scratchpad / latent-token self-prompting loop
- **Plasticity & Counter-Evidence Notes**: Inner speech is neither universal nor synonymous with conscious thought (Alderson-Day & Fernyhough 2015; Fedorenko et al. 2024). Nedergaard & Lupyan (2024) document anendophasia (also informally spelled anendophonia in some summaries) — individuals lacking an inner voice who perform normally on most non-verbal tasks while showing selective deficits in verbal working memory and rhyme judgments; conscious throughput bottlenecks near ~10 bits/s (Zheng & Meister 2024).
- **View `#69` Bandwidth Linkage (`1` paired / `1` human-only / `0+ / 2-` RCT)**: `bw-inner-speech-articulatory-latency-ms` (`0.2000×` human/ai — human `5.0×` faster), `bw-inner-speech-anendophasia-bits`, `rct-becker-metr-2025-perception-illusion`, `rct-fernandes-2025-metacognitive-overestimation`
- **Linked Ring 3C Milestones (`1`)**: `ms-2024-06-fedorenko-nedergaard-language-vs-thought` (`2024-06-19`)
- **Primary Source Digests (`4`)**: [`p801-alderson-day-2015.md`](../sources/digests/p801-alderson-day-2015.md) (`src-p801-alderson-day-2015`), [`p801-nedergaard-lupyan-2024.md`](../sources/digests/p801-nedergaard-lupyan-2024.md) (`src-p801-nedergaard-lupyan-2024`), [`p801-fedorenko-2024-nat.md`](../sources/digests/p801-fedorenko-2024-nat.md) (`src-p801-fedorenko-2024-nat`), [`p801-zheng-meister-2024.md`](../sources/digests/p801-zheng-meister-2024.md) (`src-p801-zheng-meister-2024`)

### 11. Visual Word Form Area & Silent Reading (VWFA) {#sub-written-text-vwfa-reading}

- **ID**: `sub-written-text-vwfa-reading` · **Modality**: `written_text_recycled_vwfa` · **Evolutionary Bucket**: `cultural_self_evolution_lt10kyr` · **View `#69` Class**: `symbolic_cultural` (`physical_actuation_flag = 0`)
- **Neuroanatomical Region**: Left ventral occipitotemporal cortex (recycled fusiform/object-recognition gyrus)
- **Evolutionary Onset (`low / mid / high`)**: `5,000 / 5,300 / 5,600` yr (`log10(mid) = 3.7243`, uncertainty ratio `1.1200×`)
- **Genomic Prior vs. Lifetime Learning**: `cultural_neuronal_recycling` (ordinal `0`) · **Moravec Polarity**: `silicon_dominant` (`-1`)
- **Timing, Bandwidth & Energy**: Processing latency `170–250 ms` (`mid = 210 ms`) · Behavioral output `bits/s`: `40` · Non-additive metabolic share: *null* (honest gap)
- **Closest AI Architectural Analog**: Subword BPE tokenizer + autoregressive Transformer text ingestion/generation
- **Plasticity & Counter-Evidence Notes**: Writing (~5,300 yr) is far too recent for dedicated genomic evolution; literacy repurposes pre-existing primate ventral visual-edge junctions while competing with face territory (Dehaene & Cohen 2007; Dehaene et al. 2010). Congenitally blind adults recycle occipital cortex for Braille/language (Bedny et al. 2011), confirming functional flexibility. Adult silent reading averages ~238 wpm (~40 bits/s behavioral estimate, Brysbaert 2019).
- **View `#69` Bandwidth Linkage (`10` paired / `2` human-only / `3+ / 1-` RCT)**: `bw-llm-gen-dsr1-gb300-gpu-bits`, `bw-llm-gen-dsr1-user-wpm`, `bw-llm-gen-dsv3-node-decode-bits`, `bw-llm-gen-gptoss120b-gb300-gpu-bits`, `bw-llm-gen-llama405b-gb300-gpu-bits`, `bw-llm-gen-llama405b-ttft-ms` (`0.0467×` human/ai — human `21.4×` faster), `bw-llm-ingest-dsv3-total-kvcache-bits` (`10,133.75×` max ratio incl. `56.3%` KV-cache hits), `bw-llm-ingest-dsv3-uncached-wpm`, `bw-llm-ingest-mixtral-ruler-128k-pct` (`0.4944×` accuracy), `bw-reading-silent-nonfiction-wpm`, `bw-reading-comprehension-ceiling-wpm`, `bw-reading-silent-fiction-wpm`, `rct-doshi-hauser-2024-collective-homogenization`, `rct-doshi-hauser-2024-individual-novelty`, `rct-kazemitabaar-2023-novice-code-completion`, `rct-kazemitabaar-2023-novice-code-score`
- **Linked Ring 3C Milestones (`1`)**: `ms-2019-08-brysbaert-238wpm-reading-meta` (`2019-08-09`)
- **Primary Source Digests (`4`)**: [`p801-dehaene-cohen-2007.md`](../sources/digests/p801-dehaene-cohen-2007.md) (`src-p801-dehaene-cohen-2007`), [`p801-dehaene-2010.md`](../sources/digests/p801-dehaene-2010.md) (`src-p801-dehaene-2010`), [`p801-brysbaert-2019.md`](../sources/digests/p801-brysbaert-2019.md) (`src-p801-brysbaert-2019`), [`p801-bedny-2011.md`](../sources/digests/p801-bedny-2011.md) (`src-p801-bedny-2011`)

### 12. Culturally Recycled Formal Mathematics & Symbolic Reasoning {#sub-symbolic-formal-math-reasoning}

- **ID**: `sub-symbolic-formal-math-reasoning` · **Modality**: `nonverbal_spatial_conceptual_thought` · **Evolutionary Bucket**: `cultural_self_evolution_lt10kyr` · **View `#69` Class**: `symbolic_cultural` (`physical_actuation_flag = 0`)
- **Neuroanatomical Region**: Bilateral intraparietal sulcus, inferior temporal & prefrontal non-linguistic dorsal network
- **Evolutionary Onset (`low / mid / high`)**: `3,500 / 5,000 / 5,500` yr (`log10(mid) = 3.6990`, uncertainty ratio `1.5714×`)
- **Genomic Prior vs. Lifetime Learning**: `cultural_neuronal_recycling` (ordinal `0`) · **Moravec Polarity**: `silicon_dominant` (`-1`)
- **Timing, Bandwidth & Energy**: Processing latency `300–1,500 ms` (`mid = 900 ms`) · Behavioral output `bits/s`: `10` · Non-additive metabolic share: *null* (honest gap)
- **Closest AI Architectural Analog**: RLVR test-time search + formal proof assistant (Lean 4) & code-execution verifier
- **Plasticity & Counter-Evidence Notes**: Contrasts directly with ancient mammalian hippocampal mapping inside the same nonverbal-thought modality: expert mathematicians recruit ancient intraparietal/number-space circuits largely outside the perisylvian language network (Amalric & Dehaene 2016; Fedorenko et al. 2024). Formal notation itself is ~5,000 yr old (Dehaene & Cohen 2007), while explicit serial deliberation operates near ~10 bits/s (Zheng & Meister 2024).
- **View `#69` Bandwidth Linkage (`2` paired / `1` human-only / `5+ / 3-` RCT)**: `bw-conscious-throughput-zheng-bits` (`36.667×` max ratio), `bw-conscious-power-watts` (`70.0×` silicon power-cost penalty = `0.0143×` efficiency, NOT speedup), `bw-conscious-hick-choice-bits`, `rct-bastani-2025-gpt-base-practice`, `rct-bastani-2025-gpt-base-unassisted-exam`, `rct-bastani-2025-gpt-tutor-practice`, `rct-becker-metr-2025-oss-dev-slowdown`, `rct-fernandes-2025-lsat-performance-gain`, `rct-kestin-2025-harvard-physics-gain`, `rct-kestin-2025-harvard-physics-time`, `rct-shen-tamkin-2026-coding-skill-quiz`
- **Linked Ring 3C Milestones (`3`)**: `ms-2023-12-jabbour-jama-clinical-automation-bias` (`2023-12-19`), `ms-2024-12-zheng-meister-10bps-conscious-ceiling` (`2024-12-17`), `ms-2025-07-metr-oss-developer-slowdown-rct` (`2025-07-12`)
- **Primary Source Digests (`4`)**: [`p801-amalric-dehaene-2016.md`](../sources/digests/p801-amalric-dehaene-2016.md) (`src-p801-amalric-dehaene-2016`), [`p801-dehaene-cohen-2007.md`](../sources/digests/p801-dehaene-cohen-2007.md) (`src-p801-dehaene-cohen-2007`), [`p801-zheng-meister-2024.md`](../sources/digests/p801-zheng-meister-2024.md) (`src-p801-zheng-meister-2024`), [`p801-fedorenko-2024-nat.md`](../sources/digests/p801-fedorenko-2024-nat.md) (`src-p801-fedorenko-2024-nat`)

---

## 3. Wave 1 Empirical Subsystem Latency (`6` `bw-w1-sub-*`) & BCI Channel (`6` `bw-w1-bci-*`) Annex

Wave 1 expanded `data/cognition/human-ai-bandwidth.jsonl` from **`47 → 59` rows**, preserving all `16` silicon-paired rows and `18` `signed_rct_effect_pct` rows unchanged while adding **`12` honest `human_only_baseline` rows** (`ai_comparator_model_id = null`, `ai_metric_value = null`, `silicon_to_human_ratio = null`): `6` physiological latency baselines closing **`6/12 → 12/12` subsystem linkage**, and `6` empirical BCI / HCI channel benchmarks separated strictly by biophysical construct.

### 3.1 Six Wave 1 Physiological Subsystem Latency Baselines (`bw-w1-sub-*`, `E4_EMPIRICAL_FORENSIC`)

| `obs_id` | Subsystem Anchor | Category | Value (`[low, high]`) | Primary Source | Independent Source | Key Construct Scope & Limit |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| `bw-w1-sub-vestibular-vor-ms` | [`sub-vestibular-balance-gyroscope`](#sub-vestibular-balance-gyroscope) | `proprioceptive_motor_control` | **`10 ms`** (`[7, 20]`) | [`p801-angelaki-cullen-2008.md`](../sources/digests/p801-angelaki-cullen-2008.md) | [`p801-cullen-2012.md`](../sources/digests/p801-cullen-2012.md) | Three-neuron VOR stabilization reflex (not conscious awareness or volitional balance recovery, `80–200 ms`). |
| `bw-w1-sub-auditory-spatial-itd-ms` | [`sub-auditory-spatial-acoustic`](#sub-auditory-spatial-acoustic) | `auditory_comprehension` | **`30 ms`** (`[15, 50]`) | [`p801-grothe-2010.md`](../sources/digests/p801-grothe-2010.md) | [`p801-hickok-poeppel-2007.md`](../sources/digests/p801-hickok-poeppel-2007.md) | Brainstem-to-cortical ITD/ILD localization (subcortical phase precision <1 ms; reverberant scene segregation >`100–250 ms`). |
| `bw-w1-sub-affective-threat-ms` | [`sub-affective-threat-salience`](#sub-affective-threat-salience) | `raw_sensory_input` | **`50 ms`** (`[20, 80]`) | [`p801-pessoa-adolphs-2010.md`](../sources/digests/p801-pessoa-adolphs-2010.md) | [`p801-ledoux-2000.md`](../sources/digests/p801-ledoux-2000.md) | Distributed amygdala-pulvinar-cortical salience screening (not simplistic "low-road-only" emotional appraisal). |
| `bw-w1-sub-dorsal-visuomotor-ms` | [`sub-vision-dorsal-intuitive-physics`](#sub-vision-dorsal-intuitive-physics) | `proprioceptive_motor_control` | **`100 ms`** (`[50, 150]`) | [`p801-goodale-milner-1992.md`](../sources/digests/p801-goodale-milner-1992.md) | [`p801-fischer-2016.md`](../sources/digests/p801-fischer-2016.md) | Automatic dorsal online reach/affordance correction (deliberate multi-object physics prediction takes `150–250+ ms`). |
| `bw-w1-sub-hippocampal-spatial-ms` | [`sub-hippocampal-spatial-map`](#sub-hippocampal-spatial-map) | `conscious_throughput` | **`150 ms`** (`[80, 250]`) | [`p801-moser-2008.md`](../sources/digests/p801-moser-2008.md) | [`p8w1-doeller-2010.md`](../sources/digests/p8w1-doeller-2010.md) | Theta-cycle spatial/episodic retrieval onset; human grid evidence relies on macroscopic fMRI / epilepsy cohorts. |
| `bw-w1-sub-chemosensory-odor-ms` | [`sub-chemosensory-olfaction-gustation`](#sub-chemosensory-olfaction-gustation) | `raw_sensory_input` | **`250 ms`** (`[150, 400]`) | [`p8w1-olofsson-2014.md`](../sources/digests/p8w1-olofsson-2014.md) | [`p801-gerkin-castro-2015.md`](../sources/digests/p801-gerkin-castro-2015.md) | Stage-1 sniff-onset detection (full valence/edibility ~`1 s`); confounded by sniff flow, volatility & sorption kinetics. |

### 3.2 Six Wave 1 Clinical & Non-Invasive BCI / HCI Channels (`bw-w1-bci-*`, `E1_DISCLOSED_EXACT` — Construct-Separated)

| `obs_id` | Biophysical Modality | Subsystem Anchor | Rate (`[low, high]`) | Primary Source | Independent Source | Explicit Construct Boundary & Clinical Caveat |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| `bw-w1-bci-willett-2021-handwriting-wpm` | **Intracortical microelectrodes** (`2 × 96` ch, BrainGate) | [`sub-somatosensory-proprioception-hand`](#sub-somatosensory-proprioception-hand) | **`18 wpm`** (`[15, 20]`) | [`p806-willett-2021-handwriting.md`](../sources/digests/p806-willett-2021-handwriting.md) | [`p806-pandarinath-2017.md`](../sources/digests/p806-pandarinath-2017.md) | Attempted handwriting (`90 char/min`, `94.1%` raw / `>99%` w/ autocorrect); `n=1` invasive craniotomy case. |
| `bw-w1-bci-card-2024-nejm-speech-wpm` | **Intracortical microelectrodes** (`256` ch, BrainGate2) | [`sub-spoken-language-perisylvian`](#sub-spoken-language-perisylvian) | **`32 wpm`** (`[25, 40]`) | [`p806-card-2024-nejm.md`](../sources/digests/p806-card-2024-nejm.md) | [`p806-willett-2023-speech.md`](../sources/digests/p806-willett-2023-speech.md) | Self-paced conversational speech (`97.5%` accuracy, `248+` h, `30-min` day-1 cal., `NCT06094205`); `n=1` ALS, ~`5×` below `160 wpm` speech. |
| `bw-w1-bci-willett-2023-speech-wpm` | **Intracortical microelectrodes** (Utah arrays) | [`sub-spoken-language-perisylvian`](#sub-spoken-language-perisylvian) | **`62 wpm`** (`[50, 75]`) | [`p806-willett-2023-speech.md`](../sources/digests/p806-willett-2023-speech.md) | [`p806-moses-2021-nejm.md`](../sources/digests/p806-moses-2021-nejm.md) | Prompted speech (`9.1%` WER on `50` words; `23.8%` WER on `125k` vocab); `n=1` ALS + LM prior, ~`2.6×` below natural speech. |
| `bw-w1-bci-metzger-2023-ecog-speech-wpm` | **Subdural high-density ECoG** (surface grid) | [`sub-spoken-language-perisylvian`](#sub-spoken-language-perisylvian) | **`78 wpm`** (`[60, 90]`) | [`p806-metzger-2023-avatar.md`](../sources/digests/p806-metzger-2023-avatar.md) | [`p806-willett-2023-speech.md`](../sources/digests/p806-willett-2023-speech.md) | Gross decoded WPM (`25%` median WER) + avatar/voice synthesis; `n=1` open neurosurgery; gross WPM != error-corrected ITR. |
| `bw-w1-bci-chen-2015-noninvasive-ssvep-bits` | **Non-invasive evoked EEG (`SSVEP`)** | [`sub-vision-ventral-object-face`](#sub-vision-ventral-object-face) | **`4.45 bits/s`** (`[3.5, 5.32]`) | [`p806-chen-2015-ssvep.md`](../sources/digests/p806-chen-2015-ssvep.md) | [`p806-edelman-2024-review.md`](../sources/digests/p806-edelman-2024-review.md) | `40`-target flickering speller (`267 bits/min`, `n=12` healthy); gaze-locked *evoked* response, NOT endogenous thought decoding. |
| `bw-w1-bci-kaifosh-2025-semg-handwriting-wpm` | **Non-invasive peripheral wrist `sEMG`** | [`sub-somatosensory-proprioception-hand`](#sub-somatosensory-proprioception-hand) | **`20.9 wpm`** (`[17, 25]`) | [`p806-kaifosh-2025-semg.md`](../sources/digests/p806-kaifosh-2025-semg.md) | [`p806-edelman-2024-review.md`](../sources/digests/p806-edelman-2024-review.md) | Calibration-free wristband (`+16%` personalized); *peripheral neuromuscular* signal — cannot serve completely locked-in paralysis. |

### 3.3 Wave 1 OpenAlex `CC0-1.0` Primaries (`2`) & ClinicalTrials.gov BCI Sponsors (`4 / 4` in `orgs.yaml`)

- **Wave 1 OpenAlex Primaries (`1,057` cumulative citations, `2/2` SHA-256 verified)**:
  1. [`p8w1-doeller-2010.md`](../sources/digests/p8w1-doeller-2010.md) — `src-p8w1-doeller-2010`: *Evidence for grid cells in a human memory network* (`2010-01-20`, `CC0-1.0`, **`988` citations**, `92.5/yr`, SHA `0f92a1f9f87b...`).
  2. [`p8w1-olofsson-2014.md`](../sources/digests/p8w1-olofsson-2014.md) — `src-p8w1-olofsson-2014`: *Time to smell: a cascade model of human olfactory perception based on response-time (RT) measurement* (`2014-01-01`, `CC0-1.0`, **`69` citations**, `6.5/yr`, SHA `c3deb551c1f6...`).
- **ClinicalTrials.gov BCI Sponsors in `orgs.yaml` (`350` total; `+2` added in Wave 1)**:
  - `neuralink` (`Neuralink Corp.`, `frontier_lab`, `US`, founded `2016`, `NCT06429735` PRIME `n=15`)
  - `synchron` (`Synchron, Inc.`, `frontier_lab`, `US`, founded `2012`, `NCT05035823` COMMAND `n=6`)
  - `paradromics` (`Paradromics, Inc.`, `frontier_lab`, `US`, founded `2015`, `NCT07357428` Connect-One `n=2`, *added W1*)
  - `braingate` (`BrainGate Consortium`, `academic`, `US`, founded `2004`, `NCT06094205` BG-Speech-02 `n=2`, *added W1*)

---

## 4. Cross-Ring Navigation

- [Ring 3C Master Index (`content/cognition/README.md`)](./README.md) · [`P8.01` Modular Subsystems](./modular-brain-subsystems-and-evolutionary-timeline.md) · [`P8.02` Bandwidth Benchmarks](./human-ai-bandwidth-benchmarks.md) · [`P8.03` Genomic Bottleneck](./genomic-bottleneck-and-neuronal-recycling.md) · [`P8.04` Cognitive Prosthetics](./cognitive-prosthetics-synergy-vs-atrophy.md) · [`P8.05` Inverse-Moravec Law](./evolutionary-recency-inverse-moravec-law.md) · [`P8.06` Pre-Registered Forecasts](./preregistered-cognition-forecasts.md) · [`SPEC.md` §4.4C & §9.5](../../SPEC.md)
