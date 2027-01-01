# Genomic Bottleneck, Cultural Neuronal Recycling & Cortical Plasticity (Ring 3C — `P8.03`)

> **Epistemic Scope & Audit Notice**: Ring 3C (`Paper VIII`, *Modular Brains & Cognitive Prosthetics*) primary-source audit testing the claim that human evolution "pre-trained a neural network and serialized the weights into DNA." Grounded strictly in **`40` live DOI-locked, SHA-256-verified OpenAlex CC0 `structured_digest_only` scholarly works** (`src-p803-*`, `1963-10-01` to `2024-12-06`, **`37,450` cumulative citations**, mean **`936.3`**, `40/40` local digests in `content/sources/digests/p803-*.md`, `0` URL collisions preserving `dup_urls = 4`), cross-linked read-only to live SQLite Views **`#67` (`v_brain_subsystems`, `12` subsystems)**, **`#68` (`v_human_ai_bandwidth`, `59` live rows; `29` `P8.02` baseline)**, **`models`**, and **`analyze:ring1a` (`biologicalBaseline`)**. Complies strictly with the repository's **Neurobiological Precision, Anti-Pop-Science & Academic Non-Investment-Advice Guardrail** (`AGENTS.md` §4): explicit uncertainty bounds, five pillars of steelmanned counter-evidence, explicit correction of the outdated `FOXP2` recent-selection narrative (`Atkinson et al. 2018`), zero investment advice, and bidirectional falsification criteria.

---

## 1. Executive Audit Verdict (`falsified_myth` — Paper X Finding `#91`)

**Verdict**: The strong claim that *"biological evolution pre-trained human intelligence and stored explicit synaptic weights inside the genome — and recent language-era sweeps like `FOXP2` explain human symbolic mastery"* is **empirically falsified** and logged as **`falsified_myth`** in Paper X Finding **`#91`** (`find-genomic-bottleneck-neuronal-recycling-and-plasticity-bounds-2026`, the repository's first `falsified_myth` ledger entry).

What survives rigorous information-theoretic, connectomic, archaeological, genetic, and developmental-ML auditing is a sharper, two-layer model:

1. **DNA Is a Compressed Generative Wiring Program, Not a Weight Table**: A mature human neocortical connectome (`88.1–96.4 TB` of synaptic weight entropy alone; `~656.3 TB` including `~35 bits/synapse` sparse graph addressing) exceeds the entire raw haploid human genome (`763.8 MB` decimal / `728.4 MiB`) by **`1.15 × 10^5×` to `8.59 × 10^5×`** and exceeds evolutionarily constrained mammalian DNA (`25.2–81.7 MB`, Zoonomia `Christmas et al. 2023`) by **`1.08 × 10^6×` to `2.60 × 10^7×`**. The genome therefore acts as a low-Kolmogorov-complexity **developmental algorithm and inductive-bias regularizer** (`Barabási & Barabási 2020`, `Siletti et al. 2023`, `Shuvaev et al. 2024`), not an explicit synaptic checkpoint.
2. **Cultural Tools Recycle Pre-Existing Cortical Maps — Within Plastic Bounds**: Human writing (`~5,300 yr`, `~210` generations at `25 yr/gen`) and universal mass literacy (`<150 yr`, `~6` generations) are orders of magnitude too recent to evolve dedicated polygenic cortical modules. Reading and formal notation repurpose ancient ventral visual and intraparietal circuits via **neuronal recycling** (`Dehaene & Cohen 2007`, `2011`; `Dehaene et al. 2015`). Crucially, however, neither nativist determinism nor blank-slate pure learning holds: spontaneous prenatal retinal waves (`Meister et al. 1991`, `Ackman et al. 2012`), cross-modal cortical pluripotency (`Bedny 2017`), grounded child-scale ML (`BabyLM`, `SAYCam` `Vong et al. 2024`), and genuine single-locus Holocene metabolic sweeps (`Tishkoff et al. 2007` `LCT`) all constrain how strongly "genomic priors" explain silicon-vs.-human capability gaps.

---

## 2. Information-Theoretic Genomic Bottleneck Accounting

To prevent conflating decimal megabytes (`10^6 B`) with binary mebibytes (`2^20 B`), raw genome length with evolutionarily constrained sequence, or synaptic weight bits with sparse wiring-graph topology, every denominator and numerator is separated explicitly below (decimal base `1 MB = 10^6 B`, `1 TB = 10^{12} B`; `MiB` noted for parity):

| Quantity | Primary Source | Base Calculation | Size (Decimal) | Ratio vs. Raw DNA (`763.8 MB`) | Ratio vs. Zoonomia (`25.2–81.7 MB`) |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Raw haploid human genome (T2T-CHM13)** | `Nurk et al. (2022)` (`src-p803-nurk-2022`) | `3.055 × 10^9 bp × 2 bits/bp = 6.11 × 10^9 bits` | **`763.8 MB`** (`728.4 MiB`) | `1.0×` | — |
| **Mammalian constrained fraction (estimate 1)** | `Rands et al. (2014)` (`src-p803-rands-2014`) | `8.2% × 763.75 MB` | **`62.6 MB`** | `0.082×` | — |
| **Zoonomia constrained DNA (240 mammals)** | `Christmas et al. (2023)` (`src-p803-christmas-2023`) | `3.3%–10.7% × 763.75 MB` | **`25.2–81.7 MB`** | `0.033×–0.107×` | `1.0×` |
| **Protein-coding exons (upper structural bound)** | Canonical human annotation | `~1.5% × 763.75 MB` | **`11.5 MB`** | `0.015×` | — |
| **Neocortical synaptic weights (`Pakkenberg 2003`)** | `Pakkenberg et al. (2003)` + `Bartol et al. (2015)` | `1.5 × 10^{14} synapses × 4.7 bits/syn` | **`88.1 TB`** | **`1.15 × 10^5×`** | **`1.08 × 10^6×–3.50 × 10^6×`** |
| **Neocortical synaptic weights (`Tang 2001`)** | `Tang et al. (2001)` + `Bartol et al. (2015)` | `1.64 × 10^{14} synapses × 4.7 bits/syn` | **`96.4 TB`** (`96.35`) | **`1.26 × 10^5×`** | **`1.18 × 10^6×–3.82 × 10^6×`** |
| **Connectome + sparse graph addressing** | `Pakkenberg (2003)` + `log2(16.3B)` targeting | `1.5 × 10^{14} × ~35 bits/syn` | **`656.3 TB`** | **`8.59 × 10^5×`** | **`8.03 × 10^6×–2.60 × 10^7×`** |
| **Live silicon: `meta-ai/llama-3.1-405b` (FP8–BF16)** | SQLite `models` (`405B` params) | `405B × 1–2 B/param` | **`405–810 GB`** | **`530×–1,061×`** | **`4,956×–32,143×`** |
| **Live silicon: `deepseek/deepseek-v3` & `r1` (FP8)** | SQLite `models` (`671B` total / `37B` active) | `671B × 1 B/param` | **`671 GB`** | **`879×`** | **`8,211×–26,627×`** |

**Cellular Reference & Algorithmic Resolution**:
- **Neuronal Census (`Azevedo et al. 2009`, `src-p803-azevedo-2009`)**: Isotropic fractionator measurements anchor the adult human brain at **`86.1B` neurons** (`~16.3B` cerebral cortical neurons) alongside roughly equal non-neuronal cells — establishing the `~1.5–1.64 × 10^{14}` neocortical synapse pool (`Pakkenberg et al. 2003`, `Tang et al. 2001`).
- **Synaptic Precision (`Bartol et al. 2015`, `src-p803-bartol-2015`)**: Hippocampal EM reconstruction distinguishes **`26`** discrete dendritic-spine volume states (`log2(26) ≈ 4.7 bits/synapse`), bounding weight-only entropy well above 1-bit binary wiring yet far below uncompressed 32-bit floats.
- **How DNA Bridges a `10^5×–10^7×` Gap**:
  1. **Transcriptomic Cell-Type Basis (`Siletti et al. 2023`, `src-p803-siletti-2023`)**: Single-nucleus RNA sequencing identifies **`>3,000` distinct adult human brain cell types** — modular building blocks reused across cortical columns rather than specified synapse by synapse.
  2. **O(N) Genetic Connectome Rule (`Barabási & Barabási 2020`, `src-p803-barabasi-2020`)**: Demonstrates that wiring matrices generated by compact transcription-factor rules scale linearly in genetic cost rather than quadratically in neuron count (`N × N`).
  3. **Genomic Bottleneck Regularizer (`Shuvaev, Lachi, Koulakov & Zador 2024`, `src-p803-shuvaev-2024`, *PNAS*)**: Formally shows compressing a weight matrix through a low-capacity developmental network acts as an implicit regularizer that yields innate task performance and superior transfer compared with unconstrained random initialization. *(Provenance note: resolves to `10.1073/pnas.2409160121`, avoiding the mismatched DOI trap `10.1038/s41467-024-50828-6`; `Barabási & Barabási 2020` resolves to `10.1016/j.neuron.2019.10.031`, avoiding `10.1038/s41467-020-16944-9`.)*

### Live Ring 1A `biologicalBaseline` Contrast (`bun run analyze:ring1a`)

| Metric | Human Reference (`analyze:ring1a`) | `2026` Frontier AI Peak (`analyze:ring1a`) | Multiple (AI ÷ Human) | Methodological Caveat |
| :--- | :---: | :---: | :---: | :--- |
| **Power envelope** | **`20 W`** whole brain | **`232.67 MW`** peak training power | **`11,633,500×`** | Compares peak training cluster power to continuous adult brain homeostasis (excludes embodied metabolism) |
| **Linguistic training tokens** | **`100M–1B`** childhood words | **`50T`** frontier pre-training tokens | **`500,000×`** (`100M`) / **`50,000×`** (`1B`) | **Incomplete denominator**: excludes continuous `~10^9 bits/s` childhood embodied sensory stream (`Frank 2023`; §4) |
| **Checkpoint vs. genome** | `763.8 MB` raw / `25.2–81.7 MB` Zoonomia | `405–810 GB` (`Llama-3.1-405B`) / `671 GB` (`DeepSeek-V3/R1`) | **`530×–1,061×`** raw / **`4,956×–32,143×`** Zoonomia | DNA is a generative program producing `88.1–656.3 TB` after development, not a frozen inference checkpoint |

---

## 3. Three-Timescale Evolutionary Regime Table (`v_brain_subsystems` × `v_human_ai_bandwidth`)

Cross-referencing live SQLite View **`#67` (`v_brain_subsystems`, `12` subsystems spanning `5.02` orders of magnitude)** — see [modular-brain-subsystems-and-evolutionary-timeline.md](./modular-brain-subsystems-and-evolutionary-timeline.md) and [human-ai-bandwidth-benchmarks.md](./human-ai-bandwidth-benchmarks.md) — cleanly partitions biological circuits into three evolutionary timescales rather than a single monolithic "evolved brain":

| Evolutionary Regime | `v_brain_subsystems` Buckets | Onset Span (Midpoints) | Subsystems (`n = 12`) | `human_dominant` | `mixed_transitional` | `silicon_dominant` | Approx. Generations (`25 yr/gen`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Ancient Genomic Scaffolds** | `ancient_vertebrate_500myr` (`3`), `mammalian_200myr` (`3`), `primate_60myr` (`2`) | `520M–55M yr` | **`8 / 12`** (`66.7%`) | **`6`** | **`2`** | **`0`** | `2.2M – 20.8M` gen |
| **2. Gene–Culture Coevolution** | `hominid_2myr_300kyr` (`2`) | `300k–200k yr` *(bounds `100k–1.5M yr`, `15×` span)* | **`2 / 12`** (`16.7%`) | **`0`** | **`1`** | **`1`** | `4k – 60k` gen |
| **3. Cultural Neuronal Recycling** | `cultural_self_evolution_lt10kyr` (`2`) | `5.3k–5.0k yr` *(mass literacy `<150 yr`)* | **`2 / 12`** (`16.7%`) | **`0`** | **`0`** | **`2`** | **`~210` gen** *(literacy `~6` gen)* |

Every ancient vertebrate subsystem (`3/3`: chemosensation, vestibular balance, affective threat salience) remains **`human_dominant`**, and **zero** ancient scaffold subsystems (`0/8`) are `silicon_dominant`. Conversely, **both** culturally recycled subsystems (`2/2`: VWFA silent reading and formal symbolic mathematics) are **`silicon_dominant`** — matching the live View `#68` symbolic throughput advantage (`2.95×–6.30×` per-user streaming, `35.07×–1,293.26×` per `GB300`, `2,035.00×–10,133.75×` per `8-H800` node; `P8.02`). Notice also **Dediu & Levinson (2013)** (`src-p803-dediu-levinson-2013`), arguing Neanderthal/hominid linguistic continuity pushes speech antiquity across a `15×` uncertainty span (`100k–1.5M yr`), warning against treating `300k yr` as a sharp mutational step change.

*(Cross-reference note: `P8.01` already owns `src-p801-zador-2019`, `src-p801-dehaene-cohen-2007`, `src-p801-dehaene-2010`, `src-p801-amalric-dehaene-2016`, `src-p801-lamb-2007`, `src-p801-cisek-2019`, `src-p801-arcaro-2017`, `src-p801-bedny-2011`, `src-p801-saffran-1996`, and `src-p801-zheng-meister-2024`; they are cross-referenced conceptually here without duplicating URLs in `sources.jsonl` or citing them inside Finding `#91`.)*

---

## 4. Cultural Neuronal Recycling, Script Selection & Multimodal Exposure Correction

### Archaeological Anchors of Writing (`~5,300 yr`, `~210` Generations)
- **Mesopotamian Accounting → Proto-Cuneiform**: **Schmandt-Besserat (1978)** (`src-p803-schmandt-besserat-1978`) and **Overmann (2016)** (`src-p803-overmann-2016`) trace Uruk IV script (~`3200 BCE`, `~5,200 yr ago`) out of Neolithic clay accounting tokens — an external memory prosthesis that evolved into phonographic literacy in well under a millennium.
- **Early Egyptian Scripts**: **Regulski (2016)** (`src-p803-regulski-2016`) dates Abydos Tomb U-j inscribed bone and ivory tags to roughly `3320–3150 BCE` (`~5,300 yr ago`), confirming independent near-contemporaneous script emergence.
- **Mass Literacy Compression**: Until `~1850 CE`, global literacy remained a small minority privilege. Widespread population-level silent reading spans **`<150 yr` (`~6` human generations)** — far shorter than the timescale required for polygenic human brain selection.

### Neuronal Recycling & Cultural Selection of Scripts
- **VWFA Recycling (`Dehaene & Cohen 2011`, `Dehaene et al. 2015`)**: Literacy systematically invades the left ventral occipitotemporal cortex (`src-p803-dehaene-cohen-2011`, `src-p803-dehaene-2015`), trading off against neighboring face/object cortical territory (corroborating `P8.01` `src-p801-dehaene-2010`) and inducing top-down restructuring of early visual cortex and phonemic awareness in newly literate adults.
- **Scripts Adapt to the Brain, Not Vice Versa (`Changizi et al. 2006`, `Morin 2023`)**: Across `115` historical writing systems, **Changizi et al. (2006)** (`src-p803-changizi-2006`) showed letter-stroke junctions (`T`, `L`, `Y`, `X` contour intersections) mirror the statistical distribution of natural-scene occlusion junctions — proving *scripts evolved under primate ventral-stream selection pressure*. **Morin (2023)** (`src-p803-morin-2023`) highlights the inverse cultural puzzle: why persistent, self-contained ideographic scripts fail to stabilize outside specialized domains, reinforcing tight communicative/motor constraints on cultural symbol evolution.
- **Anatomical Connectivity Precedes Function (`Saygin et al. 2016`)**: Longitudinal DTI scans tracking pre-reading `5`-year-olds through age `8` (`src-p803-saygin-2016`) proved **pre-existing structural white-matter connectivity** to left perisylvian language cortex predicts *exactly* where the child's VWFA will later emerge once reading instruction begins. Cortical recycling is therefore neither fully hardwired for reading nor anatomically arbitrary.

### Multimodal Exposure Denominator Correction (`Gilkerson 2017` + `Frank 2023`)
A frequent error in AI-vs.-human comparisons (including naive readings of `100M` childhood words vs. `50T` web tokens) is equating *words heard* with *total bits of training signal*:
- **All-Day Home Audio Reality (`Gilkerson et al. 2017`, `src-p803-gilkerson-2017`)**: Automated LENA recordings across `329` families measure **`~11k–13k` adult words/day** in typical environments (wide socioeconomic variance). Integrated linearly, a child hears roughly **`~20M–50M` words by age `5`** and **`~60M–100M` words by age `13`** — anchoring the lower end of `analyze:ring1a`'s `100M–1B` linguistic range.
- **Continuous Embodied Multimodal Signal (`Frank 2023`, `src-p803-frank-2023`)**: Those `20M–100M` words arrive embedded inside continuous high-resolution egocentric vision, binaural audio, proprioception, touch, and active causal intervention. At `~10^9 bits/s` peripheral receptor flux (order-of-magnitude benchmark in `P8.02`), `5` waking years (`~16–20k` waking hours) deliver on the order of **`~10^{15}` raw sensory bits** (even after retinal compression `~10^7 bits/s`, `~10^{13}` optic-nerve bits) — making text-only token ratios (`500,000×`) a *linguistic* ratio, **not** a total information-exposure ratio.

---

## 5. Five-Pillar Steelmanned Counter-Evidence

Strong scientific hygiene requires steelmanning the strongest peer-reviewed evidence *against* overly strong genomic-bottleneck or hardwired-modularity claims:

### Pillar A — Developmental Wiring & Spontaneous Internal Training Signals
- **Chemoaffinity Scaffolds (`Sperry 1963`, `src-p803-sperry-1963`)**: Molecular gradients establish coarse topographic axon guidance (e.g., retinotectal maps) — confirming genetically guided *scaffolding*.
- **Critical-Period Calibration (`Hubel & Wiesel 1970`, `src-p803-hubel-wiesel-1970`)**: Monocular deprivation in kittens collapses ocular-dominance columns permanently inside a narrow developmental window, demonstrating activity-dependent competition finishes what genes initiate.
- **Prenatal Spontaneous Retinal Waves (`Meister et al. 1991`, `Ackman et al. 2012`)**: Before eye opening or any external pixel input, the developing retina generates correlated traveling waves (`src-p803-meister-1991`, `src-p803-ackman-2012`) that instruct topographic wiring across thalamus and visual cortex — functioning as an **endogenous self-generated pre-training curriculum** synthesized from low-dimensional chemical dynamics rather than stored synaptic weights. (Pairs directly with `P8.01` `Arcaro et al. 2017` showing face-deprived macaques fail to form FFA face patches.)

### Pillar B — Cross-Modal Cortical Plasticity vs. Structural Connectivity Bounds
- **Surgical Cross-Modal Rewiring (`von Melchner, Pallas & Sur 2000`, `src-p803-von-melchner-2000`)**: Rerouting retinal axons into ferret auditory thalamus rewires auditory cortex to support orientation tuning and visually guided behavior — proving early neocortical microcircuitry is astonishingly generic.
- **Congenital & Late Blindness Recruitment (`Sadato et al. 1996`, `Bedny 2017`)**: Tactile Braille activates primary visual cortex (`V1`) in blind readers (`src-p803-sadato-1996`), and **Bedny (2017)** (`src-p803-bedny-2017`, *Cognitively Pluripotent Cortex*, building on `P8.01` `Bedny et al. 2011`) demonstrates congenitally blind visual cortex supports high-level syntax and language, challenging rigid sensory-region specialization.
- **Rapid Reversible Adult Recruitment (`Merabet et al. 2008`, `src-p803-merabet-2008`)**: Just **`5` days** of complete blindfolding in sighted adults triggers reversible tactile recruitment of early visual cortex (disrupted causally by TMS), confirming latent cross-modal pathways persist throughout adulthood.
- **Synthesis Constraint**: Yet **Saygin et al. (2016)** shows *which* patch gets recycled is still heavily constrained by long-range white-matter tract topology present before reading begins.

### Pillar C — Infant Core Knowledge vs. Statistical Learning & Developmental ML
- **The Innate-Priors Case (`Spelke & Kinzler 2007`, `Lake et al. 2017`)**: Infant violation-of-expectation experiments identify early object, agent, number, and geometry priors (`src-p803-spelke-2007`), and **Lake et al. (2017)** (`src-p803-lake-2017`) argue machines lacking causal intuitive-physics/psychology priors fall short of human compositional sample efficiency.
- **The Developmental-ML Counter-Attack (`Orhan 2020`, `BabyLM 2023/2024`, `Vong 2024`)**:
  - **Self-Supervised Egocentric Vision (`Orhan, Gupta & Lake 2020`, `src-p803-orhan-2020`)**: Generic SSL models trained from scratch on longitudinal infant headcam video (`SAYCam`) learn usable visual representations without specialized biological object priors.
  - **Child-Scale Language Pre-Training (`Warstadt et al. 2023`, `Hu et al. 2024`)**: The First and Second **BabyLM Challenges** (`src-p803-warstadt-2023`, `src-p803-hu-2024-babylm2`) constrain pre-training strictly to **`10M` and `100M` words** — directly matching `Gilkerson et al. (2017)` childhood linguistic exposure — showing compact transformers acquire substantial syntactic and grammatical structure from child-scale text alone, substantially narrowing strong poverty-of-the-stimulus claims (even while lagging humans on grounded pragmatic reasoning and real-world compositionality).
  - **Single-Child Grounded Word Learning (`Vong, Wang, Orhan & Lake 2024`, `src-p803-vong-2024`, *Science*)**: A generic multimodal contrastive model trained *from scratch* on just **`61` hours** of synchronized headcam video and caregiver speech from a single child (`SAYCam-S`) learns grounded word-referent mappings and zero-shot cross-context generalization — demonstrating strong learning signals live in paired egocentric perception without hardcoded word-object dictionaries.

### Pillar D — Holocene Single-Locus Sweeps vs. Polygenic Constraints & **`FOXP2` Refutation**
- **Genuine Rapid Gene–Culture Evolution**: **Laland, Odling-Smee & Myles (2010)** (`src-p803-laland-2010`), **Richerson, Boyd & Henrich (2010)** (`src-p803-richerson-2010`), and **Boyd, Richerson & Henrich (2011)** (`src-p803-boyd-2011`) steelman that human cultural niches actively redirect natural selection — exemplified by **Tishkoff et al. (2007)** (`src-p803-tishkoff-2007`), documenting **independent convergent `LCT` lactase-persistence sweeps** rising rapidly in African and European pastoralist populations over **`<7,000–9,000 yr`**. It is therefore factually *false* to claim "human genetic evolution stopped during the Holocene."
- **Critical Correction — Refuting the Pop-Science `FOXP2` Recent-Sweep Myth (`Atkinson et al. 2018`, *Cell*)**: Popular accounts routinely cite the `2002` `FOXP2` claim as proof of a recent selective sweep driving modern human language (`<200k yr`). Re-analyzing global high-coverage human genomes with larger multi-ancestry cohorts, **Atkinson et al. (2018)** (`src-p803-atkinson-2018`, *No Evidence for Recent Selection at `FOXP2` among Diverse Human Populations*) **found zero statistically significant signature of a recent selective sweep at `FOXP2`** — showing the earlier signal was largely an artifact of European-biased demographic history and unmodeled population structure.
- **Why Single-Locus Sweeps Do Not Rescue "Literacy Genes"**: Metabolic adaptations like `LCT` involve single cis-regulatory point mutations with massive caloric survival payoff across `~300` pastoralist generations. By contrast, global universal literacy (`<150 yr`, `~6` generations) lacks both generational depth and a simple Mendelian target for global cortical rewiring.

### Pillar E — Methodological Limits & Nested Phylogenetic Layering
- **Nested Hardware Layering**: Even "primate" ventral vision (`~60M yr`) rests on the `~500M yr` vertebrate opsin/retinal stack (`P8.01` `Lamb et al. 2007`, `Cisek 2019`). Single onset dates summarize *novel cortical elaboration*, not independent invention from scratch.
- **Connectomic & Entropy Measurement Limits**: Synaptic counts (`Pakkenberg 2003`, `Tang 2001`) carry ~20–30% stereological uncertainty; `Bartol et al. (2015)` derives `4.7 bits/synapse` from rat hippocampal CA1 neuropil and extrapolates to human neocortex; `Zoonomia` conservation (`3.3%–10.7%`) captures sequence-level constraint across placental mammals rather than human-specific non-conserved regulatory innovation.

---

## 6. Bidirectional Falsification Matrix

Following `AGENTS.md` §4, both the **Genomic-Bottleneck / Neuronal-Recycling ceiling thesis** and the **Pluripotent / Pure-Learning counter-thesis** carry concrete disconfirming thresholds handing directly to `P8.05` and `P9.02`:

| Hypothesis Under Test | Threshold That **Falsifies** Genomic-Bottleneck / Recycling Ceiling | Threshold That **Falsifies** Pluripotent / Pure-Learning Counter-Thesis |
| :--- | :--- | :--- |
| **Sample Efficiency & Inductive Priors** | Generic isotropic models trained strictly from scratch on `<=100M` words + `~10^{15}` raw egocentric sensory bits (zero synthetic web data, zero hand-tuned priors) match human child `5`-year open-world causal/sensorimotor generalization across unseen environments. | Even at `100×` greater compute and embodied video data (`>=10^{17}` bits) through `2032`, isotropic architectures fail to match infant/toddler intuitive physics, robust social-intention parsing, or rapid one-shot tool adaptation without structured developmental/genomic-like bottlenecks. |
| **Anatomical Recycling Constraints** | Longitudinal human neuroimaging reveals pre-reading structural white-matter tractography accounts for **`<25%`** of variance in post-literacy VWFA/formal-math localization, OR whole-population literacy drives reproducible polygenic sweeps (`p < 5 × 10^{-8}`) across **`<10` generations**. | Pre-reading tractography (`Saygin 2016` class) explains **`>=80%`** of individual functional localization variance across both sighted and congenitally blind cohorts, showing even cross-modal plasticity stays confined to genetically wired long-range connectivity highways. |
| **Inverse-Moravec Silicon Ordering (`P8.05`)** | Embodied VLA robots match human `20 W` robustness and zero-shot generalization across ancient vertebrate/mammalian sensorimotor domains (`vestibular`, `tactile`, `chemosensory`) *before* attaining parity on culturally recycled formal math/reading benchmarks. | After `>=2` additional scaling generations (`2027–2032`), silicon remains `>=10×` less reliable/efficient in unscripted physical manipulation than humans while exceeding `99th`-percentile human performance on culturally recycled symbolic/coding exams. |

---

## 7. OpenAlex `40/40` Citation Triangulation Summary

All **`40` `src-p803-*` primaries** were fetched live from `https://api.openalex.org/works/W...` (`CC0-1.0`, `structured_digest_only`, `40/40` HTTP `200`, `40/40` exact `expectedDoi` match, `40/40` SHA-256 verified, `40/40` Wave 2 local digests in `content/sources/digests/p803-*.md`, `0` URL collisions preserving `dup_urls = 4`):

- **Aggregate Live Metrics**: `n = 40` works · Date range **`1963-10-01` to `2024-12-06`** (`61.2` yr span) · Cumulative citations: **`37,450`** · Mean citations: **`936.3`**.
- **Two Upstream DOI-Collision Traps Caught & Excluded**:
  - `10.1038/s41467-024-50828-6` (unrelated cyanobacterial survey) — replaced by verified **`10.1073/pnas.2409160121` (`W4402478613`, `Shuvaev et al. 2024`, `101` cites)**.
  - `10.1038/s41467-020-16944-9` (unrelated lupus erratum) — replaced by verified **`10.1016/j.neuron.2019.10.031` (`W2991351351`, `Barabási & Barabási 2020`, `84` cites)**.
- **Top-10 Most-Cited Works in `P8.03` (Live SQLite Snapshot)**:

| Rank | `source_id` | Published | Live Cites | Velocity (`/yr`) | `sha12` | Title |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | `src-p803-lake-2017` | `2016-11-24` | `4,266` | `806.0` | `2e07c3606bd4` | Building machines that learn and think like people |
| 2 | `src-p803-nurk-2022` | `2022-03-31` | `3,745` | `891.5` | `87f882f29fc4` | The complete sequence of a human genome |
| 3 | `src-p803-hubel-wiesel-1970` | `1970-02-01` | `3,434` | `88.5` | `b42d4188c220` | The period of susceptibility to unilateral eye closure in kittens |
| 4 | `src-p803-azevedo-2009` | `2009-02-18` | `3,432` | `313.0` | `a78f78af85f7` | Equal numbers of neuronal and nonneuronal cells... |
| 5 | `src-p803-sperry-1963` | `1963-10-01` | `2,235` | `21.0` | `2d6d154bf0c8` | Chemoaffinity in the orderly growth of nerve fiber patterns... |
| 6 | `src-p803-spelke-2007` | `2006-12-20` | `1,927` | `198.0` | `e494ae10fd22` | Core knowledge |
| 7 | `src-p803-tishkoff-2007` | `2006-12-10` | `1,792` | `73.0` | `de367fdd8bc0` | Convergent adaptation of human lactase persistence... |
| 8 | `src-p803-dehaene-cohen-2011` | `2011-05-22` | `1,708` | `152.5` | `ab875300f2c0` | The unique role of the visual word form area in reading |
| 9 | `src-p803-boyd-2011` | `2011-06-20` | `1,626` | `158.5` | `e7791c9a5197` | The cultural niche: Why social learning is essential... |
| 10 | `src-p803-sadato-1996` | `1996-04-01` | `1,528` | `69.0` | `e5f21bb2ad3a` | Activation of primary visual cortex by Braille reading... |

- **Additional Thematic Pillar Counts**: All remaining `30` works span `26–1,226` citations (`Meister 1991`: `1,226`; `Laland 2010`: `1,075`; `Siletti 2023`: `1,039`; `Dehaene 2015`: `899`; `Gilkerson 2017`: `663`; `Pakkenberg 2003`: `611`; `Ackman 2012`: `582`; `Dediu & Levinson 2013`: `472`; `Richerson 2010`: `458`; `von Melchner 2000`: `444`; `Saygin 2016`: `440`; `Warstadt 2023`: `406`; `Bartol 2015`: `398`; `Merabet 2008`: `339`; `Christmas 2023`: `324`; `Rands 2014`: `299`; `Tang 2001`: `250`; `Bedny 2017`: `227`; `Changizi 2006`: `225`; `Schmandt-Besserat 1978`: `223`; `Vong 2024`: `193`; `Atkinson 2018`: `171`; `Frank 2023`: `171`; `Orhan 2020`: `146`; `Overmann 2016`: `120`; `Hu 2024`: `113`; `Shuvaev 2024`: `101`; `Barabási 2020`: `84`; `Regulski 2016`: `32`; `Morin 2023`: `26`). All `40/40` IDs link directly to Paper X Finding `#91` with grounded local digests generated by Wave 2 `phase8-cards` (`40/40` in `content/sources/digests/p803-*.md`, `0` unlinked).

---

## 8. Completed Cross-Ring Links & Phase 9 Handoff

1. **`P8.04` ([Cognitive Prosthetics: Synergy vs. Atrophy](./cognitive-prosthetics-synergy-vs-atrophy.md))**: Tests whether generative LLMs produce Extended-Mind amplification or offloading atrophy inside recycled cortical circuits (`18` balanced `9+/9-` RCTs cross-linked to `P4.24` and `P7.06`).
2. **`P8.05` ([Evolutionary-Recency Inverse-Moravec Law](./evolutionary-recency-inverse-moravec-law.md)) & [Master Index](./README.md)**: Formally tests the `10^5×–10^7×` genomic-compression bound, three-timescale `v_brain_subsystems` map, `~10^{15}`-bit multimodal denominator correction, and bidirectional falsification matrix (`mech-evolutionary-recency-inverse-moravec-prosthetic` upgraded to `empirically_observed`).
3. **To `P9.02` (*Performative Niche Construction & Intergenerational Policy Inheritance* — `Depends On: P8.03`, forward handoff)**: Hands off three core foundations directly: (a) cultural tools (scripts, notations, institutions) adapt to primate biological bottlenecks faster than DNA adapts to culture (`Changizi 2006`, `Dehaene & Cohen 2011`); (b) cumulative cultural niches genuinely alter selection pressures on slow evolutionary timescales (`Laland 2010`, `Richerson 2010`, `Boyd 2011`, `Tishkoff 2007`); and (c) compressed generative developmental programs outperform raw weight memorization (`Shuvaev et al. 2024`) — framing how intergenerational cultural policy inheritance acts as an external low-energy training distribution shaping future adaptive networks.
