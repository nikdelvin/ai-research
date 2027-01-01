# Modular Biological Neural Subsystems & Evolutionary Timeline (Ring 3C — `P8.01`)

> **Scope & Epistemic Notice**: Ring 3C (`Paper VIII`, *Modular Brains & Cognitive Prosthetics*) baseline registry grounded strictly in live SQLite View **`#67` (`v_brain_subsystems`)**, `data/cognition/brain-subsystems.yaml`, and **`36` DOI-verified OpenAlex CC0 peer-reviewed neuroscience records** (`src-p801-*`, `1992-01-01` to `2024-12-17`, `78,071` cumulative citations, mean `2,168.6`, `36/36` SHA-256 verified, `36/36` Wave 2 `structured_digest_only` local digests in `content/sources/digests/p801-*.md`, `0` URL collisions preserving `dup_urls = 4`). Complies with Neurobiological Precision, Anti-Pop-Science (excluding popular hemispheric/evolutionary brain myths), and Academic Non-Investment-Advice rules (`SPEC.md` §9.5, `AGENTS.md` §4): strict single-level measurement semantics, non-zero paleoneurobiological uncertainty intervals, non-additive metabolic shares, and peer-reviewed cortical-plasticity counter-evidence.

---

## 1. Executive Summary

- **Dataset Anchor**: **`12`** canonical biological neural subsystems spanning **`11/11`** `modality_domain`s, **`5/5`** `evolutionary_origin_bucket`s, **`4/4`** `genomic_prior_vs_lifetime_learning` splits, and **`3/3`** `moravec_advantage_polarity` values (**`6`** `human_dominant`, **`3`** `mixed_transitional`, **`3`** `silicon_dominant`).
- **Span of Evolutionary Recency**: **`5.02` orders of magnitude** — from early vertebrate chemosensation (`520M` yr midpoint, `log10 = 8.7160`) to culturally recycled formal mathematics (`5,000` yr midpoint, `log10 = 3.6990`) and silent reading via the Visual Word Form Area (`5,300` yr midpoint, `log10 = 3.7243`).
- **Empirical Gradient**: Every `ancient_vertebrate_500myr` subsystem (`3/3`) remains `human_dominant`, `mammalian_200myr` spans `2` `human_dominant` + `1` `mixed_transitional`, `primate_60myr` spans `1` `human_dominant` + `1` `mixed_transitional`, `hominid_2myr_300kyr` shifts to `1` `mixed_transitional` + `1` `silicon_dominant`, and every `cultural_self_evolution_lt10kyr` subsystem (`2/2`) is `silicon_dominant`.
- **Single-Level Basis Isolation**: `effective_bandwidth_bits_per_sec_est` strictly records **behavioral / functional cortical output throughput** (`<= 1,000 bits/s` cap enforced by Validator Pass `4be`; `6/12` populated at `10–40 bits/s`, `6/12` honest `null`). `metabolic_power_share_pct_est` records **non-additive overlapping cortical estimates** (`6/12` populated at `4%–18%`, `6/12` honest `null`; never summed to `100%`).
- **Paper X Coupling**: Logged as **Paper X Finding `#89`** (`find-modular-brain-evolutionary-recency-gradient-2026`), isolated strictly to `src-p801-*` citations so certified Phase 2–7 offline card replays remain zero-diff.

---

## 2. Live 12-Subsystem Evolutionary Timeline (`v_brain_subsystems`)

Queried live from `dist/ai-research.sqlite` (`ORDER BY evolutionary_bucket_order ASC, evolutionary_onset_years_ago_mid DESC, id ASC`):

| Subsystem ID | Evolutionary Bucket | Onset `low / mid / high` (yr) | `log10(mid)` | Uncert. Ratio (`high/low`) | Latency `low–high` (`mid` ms) | Output `bits/s` | Power `%` (non-add.) | Moravec Polarity (`score`) | Sources |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: |
| `sub-chemosensory-olfaction-gustation` | `ancient_vertebrate_500myr` | `450M / 520M / 600M` | `8.7160` | `1.3333×` | `150–400` (`275.0`) | *null* | *null* | `human_dominant` (`+1`) | `4` |
| `sub-vestibular-balance-gyroscope` | `ancient_vertebrate_500myr` | `420M / 480M / 530M` | `8.6812` | `1.2619×` | `7–20` (`13.5`) | *null* | *null* | `human_dominant` (`+1`) | `4` |
| `sub-affective-threat-salience` | `ancient_vertebrate_500myr` | `350M / 450M / 520M` | `8.6532` | `1.4857×` | `20–80` (`50.0`) | *null* | *null* | `human_dominant` (`+1`) | `3` |
| `sub-auditory-spatial-acoustic` | `mammalian_200myr` | `160M / 210M / 260M` | `8.3222` | `1.6250×` | `15–50` (`32.5`) | *null* | `5%` | `mixed_transitional` (`0`) | `3` |
| `sub-hippocampal-spatial-map` | `mammalian_200myr` | `140M / 200M / 260M` | `8.3010` | `1.8571×` | `80–250` (`165.0`) | *null* | `4%` | `human_dominant` (`+1`) | `3` |
| `sub-somatosensory-proprioception-hand` | `mammalian_200myr` | `150M / 200M / 250M` | `8.3010` | `1.6667×` | `20–60` (`40.0`) | `35` | `12%` | `human_dominant` (`+1`) | `4` |
| `sub-vision-ventral-object-face` | `primate_60myr` | `40M / 60M / 85M` | `7.7782` | `2.1250×` | `80–150` (`115.0`) | `15` | `18%` | `mixed_transitional` (`0`) | `8` |
| `sub-vision-dorsal-intuitive-physics` | `primate_60myr` | `35M / 55M / 80M` | `7.7404` | `2.2857×` | `50–250` (`150.0`) | *null* | `8%` | `human_dominant` (`+1`) | `3` |
| `sub-spoken-language-perisylvian` | `hominid_2myr_300kyr` | `100k / 300k / 1.5M` | `5.4771` | `15.0000×` | `150–400` (`275.0`) | `39.15` | `6%` | `mixed_transitional` (`0`) | `6` |
| `sub-inner-speech-articulatory-loop` | `hominid_2myr_300kyr` | `70k / 200k / 500k` | `5.3010` | `7.1429×` | `200–600` (`400.0`) | `10` | *null* | `silicon_dominant` (`-1`) | `4` |
| `sub-written-text-vwfa-reading` | `cultural_self_evolution_lt10kyr` | `5,000 / 5,300 / 5,600` | `3.7243` | `1.1200×` | `170–250` (`210.0`) | `40` | *null* | `silicon_dominant` (`-1`) | `4` |
| `sub-symbolic-formal-math-reasoning` | `cultural_self_evolution_lt10kyr` | `3,500 / 5,000 / 5,500` | `3.6990` | `1.5714×` | `300–1,500` (`900.0`) | `10` | *null* | `silicon_dominant` (`-1`) | `4` |

Note the wide paleoneurobiological uncertainty on hominid language circuits (`15.0×` ratio on spoken language, `100k–1.5M` yr; `7.1429×` on inner speech, `70k–500k` yr) versus relatively tight archaeologically bounded cultural systems (`1.12×` on writing, `5,000–5,600` yr).

---

## 3. Within-Domain Evolutionary-Recency Inversion

Splitting `nonverbal_spatial_conceptual_thought` into two distinct biological entries provides an internal control holding the broad cognitive category constant while varying evolutionary age by **`40,000×`** (`4.6020` `log10` units):

1. **`sub-hippocampal-spatial-map`** (`mammalian_200myr`, `200M` yr midpoint, `log10 = 8.3010`): Entorhinal grid cells and hippocampal place fields (Moser et al. 2008) anchor continuous, sample-efficient 3D spatial navigation and episodic mapping — still **`human_dominant` (`+1`)** in unscripted, low-data physical environments.
2. **`sub-symbolic-formal-math-reasoning`** (`cultural_self_evolution_lt10kyr`, `5,000` yr midpoint, `log10 = 3.6990`): Expert mathematical reasoning recruits non-linguistic bilateral intraparietal and inferior temporal circuits (Amalric & Dehaene 2016; Fedorenko et al. 2024), yet formal symbolic notation itself is only `~5,000` years old and serial deliberation bottlenecks near `~10 bits/s` (Zheng & Meister 2024). When paired with formal proof verifiers and RLVR test-time search, silicon achieves **`silicon_dominant` (`-1`)** throughput.

---

## 4. Bandwidth Basis Separation & Non-Additive Metabolic Power

A pervasive error in popular AI-vs.-brain comparisons is splicing **peripheral receptor/nerve input rates** (`~10^7–10^9 bits/s`, e.g., optic nerve transmission in Koch et al. 2006 and total sensory input reviewed by Zheng & Meister 2024) directly onto **cortical/behavioral output channel capacities** (`~10–40 bits/s`). Pass `4be` mechanically prevents that `6–8` order-of-magnitude splice by capping `effective_bandwidth_bits_per_sec_est <= 1,000 bits/s`:

- **Populated Behavioral / Cortical Output Channels (`6/12`)**: `10 bits/s` (inner speech & formal symbolic deliberation; Zheng & Meister 2024), `15 bits/s` (rapid visual categorization readout; Thorpe et al. 1996), `35 bits/s` (skilled manual/typing output; Zheng & Meister 2024), `39.15 bits/s` (universal cross-linguistic speech rate across 17 languages; Coupé et al. 2019), and `40 bits/s` (silent reading at `~238 wpm`; Brysbaert 2019).
- **Honest `null` Subsystems (`6/12`) & Live Bandwidth Linkage (`12/12`)**: Vestibular balance, chemosensation, affective salience, auditory spatial localization, hippocampal spatial mapping, and dorsal intuitive physics lack an uncontested scalar behavioral `bits/s` output capacity and remain honestly `null`. Post-Wave 1/2, `data/cognition/human-ai-bandwidth.jsonl` holds **`59` canonical rows** across **`11/11` categories and `6/6` units** (`16` silicon-paired + `25` `human_only_baseline` + `18` `signed_rct_effect_pct`), linking **`12/12` (`100.0%`)** subsystems via `6` Wave 1 physiological latency baselines (`bw-w1-sub-*`) and `2` OpenAlex `CC0-1.0` works (`src-p8w1-doeller-2010`, `src-p8w1-olofsson-2014`) — cataloged 1:1 in [brain-subsystems-and-bci-catalog.md](./brain-subsystems-and-bci-catalog.md).
- **Non-Additive Energy Budget (`~20 W` Baseline, Ring 1A `P2.15`)**: Peer-reviewed cortical energetics (Attwell & Laughlin 2001; Raichle & Gusnard 2002; Lennie 2003; Herculano-Houzel 2011) show `60%–80%` of total brain metabolism maintains overlapping intrinsic baseline signaling and housekeeping activity. Accordingly, `6/12` regional/network shares (`18%` ventral vision, `12%` somatosensory/hand, `8%` dorsal vision/physics, `6%` spoken language, `5%` auditory, `4%` hippocampal) are recorded as **non-additive overlapping estimates**, and `6/12` non-partitionable micro-circuits remain honestly `null` — never scaled to sum to `100%`.

---

## 5. Exact Terminology Note: *Anendophasia*

Primary psychological research defines the absence of an inner voice as **`anendophasia`** (Nedergaard & Lupyan 2024, *Psychological Science*, `DOI 10.1177/09567976241243004`, `118` citations as of `2026-12-29`), rather than the informal spelling *anendophonia* used in `ROADMAP.md` `P8.01`. This dossier and `data/cognition/brain-subsystems.yaml` use exact peer-reviewed *anendophasia* throughout while retaining a single parenthetical cross-reference to *anendophonia* on `sub-inner-speech-articulatory-loop` for FTS5 discoverability.

---

## 6. Steelmanned Cortical-Plasticity & Developmental Counter-Evidence

Framing deep evolutionary priors as rigid, fixed genetic modules would violate primary neuroscience evidence. Six core counterweights bound strict nativism across the registry:

1. **Experience-Dependent Face Patch Formation (`Arcaro et al. 2017`, `326` citations)**: Face-deprived macaques failed to develop normal face-selective IT patches despite intact primate visual anatomy, proving even canonical primate modules require patterned early visual experience rather than pure genomic wiring.
2. **Cross-Modal Occipital Plasticity (`Bedny et al. 2011`, `502` citations)**: Congenitally blind adults recruit left occipital cortex during spoken language and tactile Braille processing, demonstrating large-scale functional flexibility beyond classical modality borders.
3. **Rapid Infant Statistical Learning (`Saffran et al. 1996`, `6,766` citations)**: Eight-month-old infants segment continuous speech streams using transitional probabilities within minutes, showing domain-general statistical acquisition cooperates with evolutionary scaffolds.
4. **Critique of Amygdala "Low Road" Exclusivity (`Pessoa & Adolphs 2010`, `2,166` citations)**: Challenges LeDoux (2000)'s subcortical-reflex shorthand with a distributed "many roads" pulvinar-thalamocortical model of context-dependent biological significance evaluation.
5. **Olfactory Dimensionality Uncertainty (`Gerkin & Castro 2015`, `152` citations)**: Refutes the statistical sensitivity behind Bushdid et al. (2014)'s (`1,276` citations) "more than 1 trillion odors" claim, demonstrating that human olfactory perceptual dimensionality remains mathematically unresolved.
6. **Language vs. Thought Dissociation & Nested Layering (`Fedorenko et al. 2024`, `514` NRN / `435` Nature citations; `Lamb et al. 2007`, `654` citations)**: Establishes that the perisylvian language network is primarily a communication interface separable from core reasoning, while vertebrate optics (`~500M` yr) form deep nested layers beneath primate IT/FFA (`~60M` yr) — prohibiting simplistic single-date origin stories.

---

## 7. OpenAlex Citation Triangulation Summary (`36/36` Verified)

All `36` `src-p801-*` OpenAlex CC0 works (`https://api.openalex.org/works/W...`) returned `HTTP 200`, matched exact `expectedDoi`, retained authentic `1992–2024` publication dates, and yielded `36/36` non-null SHA-256 hashes and citation counts (`78,071` cumulative citations; mean `2,168.6`).

- **Highest Cumulative Citations**: LeDoux (`2000`, `10,524`, `510.5/yr`), Kanwisher et al. (`1997`, `8,974`, `381.5/yr`), Goodale & Milner (`1992`, `8,099`, `415.5/yr`), Saffran et al. (`1996`, `6,766`, `363.0/yr`), Hickok & Poeppel (`2007`, `6,708`, `647.5/yr`), Attwell & Laughlin (`2001`, `4,668`, `543.0/yr`).
- **Newest High-Velocity Anchors (`2024`)**: Fedorenko et al. NRN (`514`, `230.0/yr`), Fedorenko et al. Nature (`435`, `191.0/yr`), Zheng & Meister (`222`, `106.5/yr`), Nedergaard & Lupyan (`118`, `53.5/yr`).
- **Most Cited Recent Synthesis**: Brysbaert (`2019`, `898`, `217.0/yr`), Zador (`2019`, `823`, `147.0/yr`), Cisek (`2019`, `381`, `64.5/yr`), Coupé et al. (`2019`, `348`, `76.5/yr`).

---

## 8. Completed Cross-Ring Links (`P8.02`–`P8.06` & Catalog)

- **Master Index & Entity Catalog**: [Ring 3C Master Index (`README.md`)](./README.md) · [Biological Subsystems (`12/12`) & Wave 1 BCI Catalog](./brain-subsystems-and-bci-catalog.md).
- **`P8.02` ([Human–AI Bandwidth Benchmarks](./human-ai-bandwidth-benchmarks.md))**: Pairs these `12` subsystem IDs and behavioral ceilings (`10–40 bits/s`, plus peripheral `~10^7–10^9 bits/s` labeled distinctly) against frontier LLM token/bit generation & ingestion throughput (`29` baseline rows → `59` post-W1 rows).
- **`P8.03` ([Genomic Bottleneck & Neuronal Recycling](./genomic-bottleneck-and-neuronal-recycling.md))**: Audits Zador's Genomic Bottleneck vs. Dehaene's cultural neuronal recycling and cortical plasticity across development and AI pretraining priors.
- **`P8.04` ([Cognitive Prosthetics: Synergy vs. Atrophy](./cognitive-prosthetics-synergy-vs-atrophy.md))**: Couples cognitive offloading & junior-skill atrophy RCTs (`9+/9-`) back to Ring 3A's Apprenticeship Cliff (`P7.02`/`P7.06`).
- **`P8.05` ([Evolutionary-Recency Inverse-Moravec Law](./evolutionary-recency-inverse-moravec-law.md))**: Upgrades `mech-evolutionary-recency-inverse-moravec-prosthetic` to `empirically_observed` in `data/synthesis/mechanisms.yaml` (Wave 3) and tests the `5.02`-OOM gradient (`rho=+0.7866`, `p_1=0.002219`).
- **`P8.06` ([Pre-Registered Cognition & BCI Forecasts](./preregistered-cognition-forecasts.md))**: Locks `27` `cognitive_bandwidth_and_bci` forecasts (`2027–2040+`) anchored to `ClinicalTrials.gov` v2 and `Metaculus` SSR snapshots.
