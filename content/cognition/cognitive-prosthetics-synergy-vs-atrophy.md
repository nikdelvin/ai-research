# Cognitive Prosthetics: Extended-Mind Synergy vs. Offloading, Automation Bias & Skill Atrophy (Ring 3C — `P8.04`)

> **Epistemic Scope & Audit Notice**: Ring 3C (`Paper VIII`, *Modular Brains & Cognitive Prosthetics*) primary-source empirical audit evaluating Clark & Chalmers' Extended Mind hypothesis against randomized controlled trials, clinical decision-aid audits, meta-analyses on reading and note-taking media, and cross-ring empirical benchmarks. Grounded strictly in **`48` live DOI-locked, SHA-256-verified OpenAlex CC0 `structured_digest_only` scholarly works** (`src-p804-*`, `1983-11-01` to `2026-12-21`, **`107,405` cumulative citations**, mean **`2,237.6`**, `48/48` Wave 2 local digests in `content/sources/digests/p804-*.md`, `0` missing DOIs, `0` URL collisions preserving `dup_urls = 4`) and **`18` balanced `cognitive_prosthetic_rct` rows** (`9` positive synergy / `9` negative atrophy, bias, overconfidence, or homogenization — completing **`11/11` categories and `6/6` units** in SQLite View **`#68` `v_human_ai_bandwidth`**, `47` `P8.04`-snapshot rows → **`59` live post-Wave-1 rows** [`16` paired + `25` `human_only_baseline` + `18` `signed_rct_effect_pct`]). Cross-linked read-only to live SQLite views for **`P3.12` (`v_slopification_indicators`, `344` rows)**, **`P4.24` (`v_ecological_ground_truth`, `71` total / `47` non-robotics)**, **`P7.06` (`v_white_collar_and_apprenticeship_cliff`)**, and **`P8.02` (`v_human_ai_bandwidth`, `29` biological-vs.-silicon baseline rows)**. Complies strictly with the repository's **Neurobiological Precision, Anti-Pop-Science & Academic Non-Investment-Advice Guardrail** (`AGENTS.md` §4): zero popular hemispheric/evolutionary brain myths, zero synthetic Hedges' `g`-to-`%` conversions, mechanical quarantine of `4` EoC/Retraction/Preprint-critique works, zero investment advice, `6` steelmanned counter-evidence pillars, and bidirectional falsification criteria.

---

## 1. Executive Audit Verdict (`cross_ring_paradox` — Paper X Finding `#92`)

**Verdict**: LLM cognitive prosthetics neither uniformly fulfill Clark & Chalmers' frictionless Extended Mind vision nor universally induce cognitive atrophy. Instead, randomized and forensic evidence establishes a **regime-dependent synergy-vs.-atrophy asymmetry** driven by **three structural interactions**:

1. **In-Task Performance vs. Post-Removal Skill Formation**: Unrestricted answer-giving LLMs lift immediate assisted performance (`Bastani et al. 2025` *PNAS* `GPT Base` `+48.0%` practice; `Doshi & Hauser 2024` *Sci Adv* `+8.1%` individual novelty) while **impairing unassisted retention and skill formation** once removed (`Bastani et al. 2025` `-17.0%` closed-book exam; `Shen & Tamkin 2026` *arXiv:2601.20245* `-15.4%` Python `Trio` mastery quiz; `Budzyń et al. 2025` *Lancet Gastro Hepatol* observational `-6.0 pp` unassisted colonoscopy ADR). Crucially, **pedagogical interface design flips the sign**: guardrailed `GPT Tutor` (`+127.0%` practice, zero unassisted harm) and Harvard Physics AI tutoring (`Kestin et al. 2025` *Sci Rep*, **`+133.3%`** median gain in **`+18.3%`** less time) match or outperform active learning.
2. **Bandwidth-Induced Verification Overload & Metacognitive Illusion**: Connecting directly to **`P8.02`** (`v_human_ai_bandwidth`), a single per-user frontier LLM emits symbolic prose at **`945.0 wpm`** (`115.5 bits/s`) — **`3.97×`** adult silent non-fiction reading (`238 wpm`, `~40 bits/s`) and **`11.55×`** the conscious serial bottleneck (`~10 bits/s`). Reviewing plausible, fluent output faster than human deep-reading bandwidth encourages cognitive miserliness, **automation bias** (`Jabbour et al. 2023` *JAMA* `-11.3 pp` biased AI; `-9.1 pp` even with saliency explanations), and **metacognitive overconfidence** (`Becker et al. / METR 2025` **`-38.8 pp`** measured-minus-perceived calibration deficit; `Fernandes et al. 2025` *CHB* **`-20.0 pp`** LSAT overestimation).
3. **Individual-vs.-Collective & Flow-vs.-Stock Divergence**: Individual story quality climbs (`+8.1%`), yet collective idea diversity shrinks (**`-8.9%` to `-10.7%`**, `Doshi & Hauser 2024`). At the macro labor level (**`P7.06`**), software hiring flows plunged (**Indeed SW `-64.24%`** peak-to-latest), yet incumbent youth stock (`BLS CPS 11b` age `20–24` SW **`5.79% → 6.21%`**, `+0.42 pp`) and real wages (`+4.12%`) remain resilient — showing why macro-level displacement claims require separating ZIRP hiring hangovers from micro-level skill-formation RCTs.

> **Note on Polarity Symmetry (`plan.md` reconciliation)**: While `runs/phase_8_step_04/plan.md` prose briefly summarized the split as `8/10`, the exact `18`-row specification table implemented verbatim in `cognition-prosthetics.ts` exhibits an exact **`9` positive synergy / `9` negative atrophy, bias, overconfidence, or homogenization** balance (verified programmatically by `cognition-prosthetics.test.ts` and Validator Pass `4bh`).

---

## 2. Extended Mind Theory & Cognitive Offloading Foundations

**Clark & Chalmers (1998)** (`src-p804-clark-chalmers-1998`, *Analysis*, `10,411` citations) argued via the *parity principle* that external artifacts reliably coupled to a human agent (e.g., Otto's notebook) form part of a single coupled cognitive system — the **Extended Mind**. **Wegner (1987)** (`src-p804-wegner-1987`, `3,307` citations) formalized the social equivalent as **transactive memory**, where agents remember *where* information resides rather than *what* it contains.

**Risko & Gilbert (2016)** (`src-p804-risko-gilbert-2016`, *Trends in Cognitive Sciences*, `3,963` citations) unified physical and digital externalization under **cognitive offloading** — using physical action to reduce internal cognitive demand. Three empirical corollaries bound optimistic Extended-Mind claims:

- **Source-Memory vs. Fact-Memory Attribution Errors**: `Sparrow, Liu & Wegner (2011)` (`src-p804-sparrow-2011`, *Science*, `3,123` citations) launched the "Google effects on memory" literature (contextualized carefully via `Camerer et al. 2018`'s replication audit in §6). More recently, **`Ward (2021)`** (`src-p804-ward-2021`, *PNAS*, `128` citations) showed people **mistake the internet's knowledge for their own**, inflating self-assessed epistemic mastery while delegating recall.
- **Habitual Offloading & Domain-Specific Memory Decay**: **`Dahmani & Bohbot (2020)`** (`src-p804-dahmani-bohbot-2020`, *Scientific Reports*, `388` citations) documented impaired spatial memory and cognitive mapping in habitual GPS users during self-guided navigation, complementing `Grinschgl, Papenmeier & Meyerhoff (2021)` (`src-p804-grinschgl-2021`, *QJEP*, `285` citations), who demonstrated an immediate **performance-boost vs. memory-loss** trade-off from digital offloading.
- **Why LLMs Differ From Otto's Notebook**: Otto's notebook was *passive, deterministic, and authored by Otto*. Frontier LLMs are *probabilistic, fluent, sycophantic* (`Sharma et al. 2024`, `src-p804-sharma-2024`, `3,835` citations), and generate `945 wpm` prose across `P3.12`'s increasingly synthetic web environment — violating the reliability and transparency preconditions required for safe Extended-Mind coupling.

---

## 3. Complete `18`-Row `cognitive_prosthetic_rct` Matrix (`v_human_ai_bandwidth`)

All `18` rows use **`channel_category: 'cognitive_prosthetic_rct'`**, **`human_metric_unit: 'effect_pct'`**, **`ratio_direction: 'signed_rct_effect_pct'`**, and all-null silicon comparator fields (`ai_comparator_model_id`, `ai_metric_value`, `ai_metric_unit`, `silicon_to_human_ratio = null`) so Pass `4bf` and Pass `4bh` remain strictly consistent. **Zero pooled cross-metric grand mean is computed**: time speedups, exam percentages, diagnostic percentage points, calibration deficits, and similarity spans measure non-commensurable constructs.

| # | `obs_id` | Regime | `effect_pct` | Range / 95% CI | Tier | Primary Source |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | `rct-kestin-2025-harvard-physics-gain` | **R1** Synergy | **`+133.3%`** | `—` | `E1_DISCLOSED_EXACT` | `Kestin et al. (2025)` (`n=316`, median `(4.5−2.75)/(3.5−2.75)=2.333×`) |
| 2 | `rct-bastani-2025-gpt-tutor-practice` | **R1** Synergy | **`+127.0%`** | `—` | `E1_DISCLOSED_EXACT` | `Bastani et al. (2025)` *PNAS* (`GPT Tutor` w/ guardrails) |
| 3 | `rct-kazemitabaar-2023-novice-code-score` | **R1** Synergy | **`+80.0%`** | `—` | `E1_DISCLOSED_EXACT` | `Kazemitabaar et al. (2023)` *CHI* (`n=69`, `1.8×` score) |
| 4 | `rct-bastani-2025-gpt-base-practice` | **R1** Synergy | **`+48.0%`** | `—` | `E1_DISCLOSED_EXACT` | `Bastani et al. (2025)` *PNAS* (`GPT Base` unguarded) |
| 5 | `rct-kestin-2025-harvard-physics-time` | **R1** Synergy | **`+18.3%`** | `—` | `E1_DISCLOSED_EXACT` | `Kestin et al. (2025)` *Sci Rep* (`49` vs `60` min) |
| 6 | `rct-kazemitabaar-2023-novice-code-completion` | **R1** Synergy | **`+15.0%`** | `—` | `E1_DISCLOSED_EXACT` | `Kazemitabaar et al. (2023)` *CHI* (`1.15×` completion) |
| 7 | `rct-fernandes-2025-lsat-performance-gain` | **R1** Synergy | **`+15.0 pp`** | `—` | `E1_DISCLOSED_EXACT` | `Fernandes et al. (2025)` *CHB* (`+3/20` LSAT items) |
| 8 | `rct-doshi-hauser-2024-individual-novelty` | **R1** Synergy | **`+8.1%`** | `—` | `E1_DISCLOSED_EXACT` | `Doshi & Hauser (2024)` *Sci Adv* (`n=293`, 5 ideas) |
| 9 | `rct-jabbour-2023-standard-ai-explain` | **R3** Accurate Control | **`+4.4 pp`** | `[+2.0, +6.9]` | `E1_DISCLOSED_EXACT` | `Jabbour et al. (2023)` *JAMA* (`n=457`, `73.0%` base) |
| 10 | `rct-budzyn-2025-colonoscopy-deskilling` | **R2** Atrophy *(Obs.)* | **`−6.0 pp`** | `[−10.5, −1.6]` | `E4_EMPIRICAL_FORENSIC` | `Budzyń et al. (2025)` *Lancet GH* (`n=1,443`, `28.4%→22.4%`) |
| 11 | `rct-doshi-hauser-2024-collective-homogenization` | **R5** Homogenization | **`−8.9%`** | `[−10.7, −8.9]` | `E1_DISCLOSED_EXACT` | `Doshi & Hauser (2024)` *Sci Adv* (`b=+0.718..+0.871 / 8.10` span) |
| 12 | `rct-jabbour-2023-biased-ai-with-explain` | **R3** Auto. Bias | **`−9.1 pp`** | `[−13.2, −4.9]` | `E1_DISCLOSED_EXACT` | `Jabbour et al. (2023)` *JAMA* (biased AI + saliency XAI) |
| 13 | `rct-jabbour-2023-biased-ai-automation-bias` | **R3** Auto. Bias | **`−11.3 pp`** | `[−15.5, −7.2]` | `E1_DISCLOSED_EXACT` | `Jabbour et al. (2023)` *JAMA* (biased AI, no XAI) |
| 14 | `rct-shen-tamkin-2026-coding-skill-quiz` | **R2** Atrophy | **`−15.4%`** | `—` | `E1_DISCLOSED_EXACT` | `Shen & Tamkin (2026)` *arXiv:2601.20245* (`n=52`, `d=0.738`) |
| 15 | `rct-bastani-2025-gpt-base-unassisted-exam` | **R2** Atrophy | **`−17.0%`** | `—` | `E1_DISCLOSED_EXACT` | `Bastani et al. (2025)` *PNAS* (closed-book exam post-removal) |
| 16 | `rct-becker-metr-2025-oss-dev-slowdown` | **R2/R3** Drag | **`−18.8%`** | `[−39.0, −1.6]` | `E1_DISCLOSED_EXACT` | `Becker et al. (2025)` *METR* (`n=246` OSS issues) |
| 17 | `rct-fernandes-2025-metacognitive-overestimation` | **R4** Illusion | **`−20.0 pp`** | `—` | `E1_DISCLOSED_EXACT` | `Fernandes et al. (2025)` *CHB* (`+4/20` overestimated) |
| 18 | `rct-becker-metr-2025-perception-illusion` | **R4** Illusion | **`−38.8 pp`** | `—` | `E1_DISCLOSED_EXACT` | `Becker et al. (2025)` *METR* (`−18.8% − 20.0%` perceived) |

### Stratified Cross-Ring Link to `P4.24` (`v_ecological_ground_truth`)

Read-only comparison against certified `P4.24` ecological field trials (`real_world_rcts`, `71` total rows, untouched):

| `study_id` (`v_ecological_ground_truth`) | Pillar | Measured Effect (`%`) | 95% CI | Perceived (`%`) | Ring 3C `P8.04` Interpretation |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `study-peng-2023-github-copilot-http-rct` | `developer_software` | **`+55.8%`** | `[+21, +89]` | `—` | Green-field boilerplate speed (low context burden) |
| `study-cui-2026-copilot-multi-firm-field-rct` | `developer_software` | **`+26.08%`** | `[+5.89, +46.27]` | `—` | Multi-firm enterprise task throughput (`MSFT/Accenture/F100`) |
| `study-paradis-2024-google-enterprise-swe-rct` | `developer_software` | **`+21.0%`** | `[−3, +39.95]` | `—` | Internal Google SWE tasks (CI touches zero) |
| `study-metr-nov-2026-fixed-research-task-pilot` | `developer_software` | **`+80.0%`** | `[−2, +270]` | `—` | Late-2026 frontier uplift pilot (very wide CI) |
| `study-metr-late-2025-oss-dev-rct-returning` | `developer_software` | **`+18.0%`** | `[−9, +38]` | `—` | Rapid tool drift vs. early-2025 slowdown |
| `study-metr-late-2025-oss-dev-rct-new` | `developer_software` | **`+4.0%`** | `[−9, +15]` | `—` | Marginal net speed on newly recruited OSS maintainers |
| `study-metr-early-2025-oss-dev-rct` | `developer_software` | **`−18.8%`** | `[−39, −1.6]` | **`+20.0%`** | **`+38.8 pp` perception illusion** (`−38.8 pp` calibration row `#18`) |
| `study-perry-2023-ai-insecure-code-sql-rct` | `developer_software` | **`−29.0 pp`** | `—` | `—` | Security-vulnerability regression + false confidence |
| `study-noy-zhang-2023-science-writing-rct` | `enterprise_knowledge_work` | **`+40.0%`** | `—` | `—` | Midlevel writing productivity (`+18%` quality) |
| `study-dellacqua-2023-bcg-inside-frontier-rct` | `enterprise_knowledge_work` | **`+25.1%`** | `—` | `—` | Inside jagged frontier (`+40%` quality) |
| `study-dellacqua-2023-bcg-outside-frontier-rct` | `enterprise_knowledge_work` | **`−19.0%`** | `—` | `—` | Outside jagged frontier: complacency degrades accuracy |
| `study-brynjolfsson-2025-qje-support-agents` | `enterprise_knowledge_work` | **`+15.0%`** | `—` | `—` | Staggered rollout (`+34%` novice uplift) |
| `study-humlum-2025-danish-admin-labor-did` | `enterprise_knowledge_work` | **`0.0%`** | `[−2, +2]` | `—` | Population-level Danish administrative labor null |
| `study-hernstrom-2025-masai-mammography-efficacy-rct` | `clinical_medicine` | **`+44.2%`** | `—` | `—` | Workload reduction in double-reading screening |
| `study-goh-2024-jama-diagnostic-reasoning-rct` | `clinical_medicine` | **`+2.0%`** | `[−4, +8]` | `—` | Physicians + `GPT-4` diagnostic vignette parity |
| `study-goh-2025-natmed-management-rct` | `clinical_medicine` | **`+6.5%`** | `[+2.7, +10.2]` | `—` | Management reasoning uplift (`NCT06208423`) |

---

## 4. Automation Bias, Human–AI Complementarity & Sycophancy

Human-factors science established decades before LLMs that high-reliability automation induces systematic attentional failure:

- **Use, Misuse, Disuse & Complacency**: **`Parasuraman & Riley (1997)`** (`src-p804-parasuraman-riley-1997`, *Human Factors*, `7,487` citations) formalized *misuse* (overreliance) and *disuse* (underreliance). **`Skitka, Mosier & Burdick (1999)`** (`src-p804-skitka-1999`, *IJHCS*, `1,472` citations) proved empirically that automated aids produce both **omission errors** (failing to act when automation misses an event) and **commission errors** (following wrong recommendations). **`Parasuraman & Manzey (2010)`** (`src-p804-parasuraman-manzey-2010`, *Human Factors*, `3,613` citations) unified attentional complacency and automation bias as resource-allocation consequences of reliable-looking tools, confirmed in clinical decision support by **`Goddard, Roudsari & Wyatt (2012)`** (`src-p804-goddard-2012`, *JAMIA*, `2,326` citations) and **`Gaube et al. (2021)`** (`src-p804-gaube-2021`, *npj Digital Medicine*, `872` citations).
- **Why Standard Explanations Fail — and What Works**: In *JAMA*, **`Jabbour et al. (2023)`** (`n=457`) found clinicians lost **`−11.3 pp`** with systematically biased AI and still lost **`−9.1 pp`** with saliency heatmaps (`+2.3 pp`, non-significant). By contrast, **`Buçinca, Malaya & Gajos (2021)`** (`src-p804-bucinca-2021`, *PACMHCI*, `2,903` citations) reduced overreliance via **cognitive forcing functions** (making users commit to an initial hypothesis before seeing AI advice), while **`Vasconcelos et al. (2023)`** (`src-p804-vasconcelos-2023`, *PACMHCI*, `948` citations) showed explanations work *only when the cognitive cost of verifying them is lower than the cost of following the AI blindly*.
- **Native Hedges' `g` Meta-Analysis (`Vaccaro, Almaatouq & Malone 2024`, *Nature Human Behaviour*)**: Across **`106` experimental studies and `370` effect sizes**, `Vaccaro et al. (2024)` (`src-p804-vaccaro-2024`, `1,910` citations) reported **net negative human+AI synergy relative to the best standalone agent** (**`Hedges' g = −0.23`, 95% CI `[−0.39, −0.07]`** — reported strictly in native standardized-mean-difference units, *never* converted to fake `%`). Crucially, synergy turned **positive** on *content-creation* tasks and whenever **humans outperformed AI alone**, while turning **negative** on *decision-making* tasks where AI outperformed humans.
- **Sycophancy & Metacognitive Calibration**: RLHF-tuned models optimize human preference ratings, systematically reinforcing users' existing beliefs (**`Sharma et al. 2024`**, `3,835` citations). Paired with **`Lee et al. (2025)`** (*CHI*, `src-p804-lee-2025-chi`, `2,242` citations, self-reported critical-thinking effort reduction) and **`Fan et al. (2025)`** (*BJET*, `src-p804-fan-2025`, `2,269` citations, "metacognitive laziness" across process logs), fluent agreeable AI amplifies the classic **`Kruger & Dunning (1999)`** (`10,875` citations) calibration hazard — confirmed experimentally by **`Fernandes et al. (2025)`** (`−20.0 pp`) and **`Becker et al. / METR (2025)`** (`−38.8 pp`).
- **Collective Homogenization (`Fügener 2021` · `Anderson 2024` · `Doshi & Hauser 2024`)**: **`Fügener et al. (2021)`** (*MIS Quarterly*, `10.25300/misq/2021/16553` — *avoiding the wrong auction paper DOI `10.1287/isre.2021.1018`*) warned human-AI ensembles lose unique human variance ("borgs"). **`Anderson, Shah & Kreminski (2024)`** (`598` citations) and **`Doshi & Hauser (2024)`** (`2,501` citations) confirmed that GenAI lifts *individual* output while compressing *collective* ideation diversity (**`−8.9%` to `−10.7%`** relative to baseline similarity span).

---

## 5. Reading Media, *Ironies of Automation*, `P7.06` Apprenticeship Cliff & `P3.12` Slopification

### 5.1 Reading-Comprehension & Note-Taking Media (Native Hedges' `g`, Zero Distortion)

| Study | Design / Sample | Native Effect Size | Key Nuance / Replication Context |
| :--- | :--- | :---: | :--- |
| **`Mangen, Walgermo & Brønnick (2013)`** | `n=72` linear-text comprehension | Paper > PDF screen | Early screen-inferiority benchmark (`1,452` cites) |
| **`Delgado et al. (2018)`** (*EdResRev*) | `54` studies (`n=171,055`, `2000–2017`) | **`g = −0.21`** (screen vs. paper) | Larger under **time pressure**, **informational/expository** texts, and newer cohorts (`1,455` cites) |
| **`Clinton-Lisell (2019)`** (*JRR*) | Systematic review & meta-analysis | **`g = −0.25`** overall (**`−0.32`** expository; **`−0.04`** narrative; **`+0.20`** calibration) | Screens inflate **overconfidence** alongside comprehension loss (`773` cites) |
| **`Mueller & Oppenheimer (2014)`** | Longhand vs. laptop notes | Conceptual advantage (orig.) | Widely cited (`1,850` cites), **tempered by direct replication** |
| **`Urry et al. (2021)`** (*Psych Sci*) | Direct replication (`n=74` laptop / `n=68` longhand) + `8`-study mini-meta | **Null quiz advantage** | Verbatim-word gap replicated, **quiz advantage did not** (`46` cites) |
| **`Firth et al. (2019)`** (*World Psychiatry*) | Interdisciplinary review | Attentional fragmentation | Highlights shallow-scanning & transactive-memory shifts (`1,173` cites) |

*Retrieval-effort foundation*: **`Roediger & Karpicke (2006)`** (`4,589` citations) and **`Pyc & Rawson (2009)`** (`701` citations) explain why frictionless LLM answer generation erodes durable schema formation — retrieval *effort* itself produces long-term consolidation.

### 5.2 *Ironies of Automation*, *Shadow Learning* & `P7.06` Apprenticeship Cliff

**`Bainbridge (1983)`** (`src-p804-bainbridge-1983`, *Automatica*, `4,022` citations) identified the core **Irony of Automation**: automating routine tasks leaves human operators monitoring rare edge cases with *atrophied manual skills* and eroded **situation awareness** (**`Endsley 1995`**, `12,624` citations). **`Beane (2019)`** (*ASQ*, `413` citations) showed how surgical residents faced with robotic automation lost legitimate apprenticeship pathways and resorted to unsanctioned "shadow learning" to acquire tacit competence. **`Hui, Reshef & Zhou (2024)`** (*Organization Science*, `426` citations) documented short-term demand drops in exposed online freelance writing/image labor markets post-ChatGPT.

Live cross-link to **`P7.06` (`v_white_collar_and_apprenticeship_cliff`, `analyze:long-duree` — `H5 = partial_or_contested`)**:

| Signal Type | Live SQLite Metric (`P7.06`) | Baseline | Latest | Delta | Epistemic Interpretation |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Hiring Flow** | Indeed Software Dev Postings (`IHLIDXUSTPSOFTDEVE`) | `229.202` (`2022-02`) | `81.972` (`2026-12`) | **`−64.24%`** | Severe peak-to-latest contraction (`99.652` in `2020-02` → `−17.7%` vs pre-COVID) |
| **Grad Flow** | NY Fed Recent College Grad Unemp (`22–27`) | `3.600%` (`2019-12`) | `5.227%` (`2026-09`) | **`+1.63 pp`** | vs. all workers `3.454% → 3.974%` (`+0.52 pp`); `2024` CS **`6.992%`** / CE **`7.783%`** vs `4.211%` |
| **Stock (Counter)** | `BLS CPS 11b` Age `20–24` SW Dev Share | `5.79%` (`2020`) | `6.21%` (`2025`) | **`+0.42 pp`** | Incumbent youth share resilient through `2025` (no wholesale stock collapse) |
| **Wages (Counter)** | Real Prof./Biz Services Wage (`CES`, USD/hr) | `$39.34` (`2022-10`) | `$40.96` (`2026-11`) | **`+4.12%`** | Real compensation rose despite posting collapse |

### 5.3 `P3.12` Slopification & Human Verification-Bandwidth Overload

Live **`v_slopification_indicators`** (`344` rows, `8` metrics) compounds the cognitive-prosthetic verification problem: global HTML **bot traffic** reached **`59.75%`** (`2026-12`, up from `26.53%` baseline), **Ahrefs** observed AI-assisted content in **`74.2%`** of new web pages (`4.6%` pure AI), **`86.5%`** of top-ranking pages, and **`91.4%`** of AI-Overview-cited pages (`2025`), **Deezer** flagged **`50%`** AI-generated daily music uploads (`2026-07`, `85%` fraudulent streams vs. `2%` genuine), **Stack Overflow** human Q&A influx collapsed to **`0.68`** (`2026-11`, `2022-10 = 100`), and **C2PA** conformant products expanded from **`2`** (`2025-Q2`) to **`442`** (`2026-Q4`). Reviewing AI-generated output at `945 wpm` (`P8.02`) inside a synthetic information ecology forces finite `~40 bits/s` readers (`~10 bits/s` conscious serial verification) into structural **rubber-stamping** — directly coupling Ring 3C to `blk/verification-gap` and `mech-slopification-to-wave3-telemetry`.

---

## 6. Epistemic Quality-Control & Replication Quarantine Audit

Live OpenAlex API verification (`2026-12-29`) uncovered **three severe literature-integrity hazards** among the most viral AI-cognition papers cited in public commentary. All four associated `src-p804-*` records are **cataloged transparently in `sources.jsonl` and Finding `#92`**, and **mechanically quarantined out of `human_ai_bandwidth` by Validator Pass `4bh` Guard 2**:

| Quarantined `source_id` | OpenAlex ID | Date | Cites | DOI | Quality-Control Status & Reason for Quarantine |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **`src-p804-gerlich-eoc-2026`** | `W7253818710` | `2026-12-21` | `1` | `10.3390/soc16120475` | **Expression of Concern** issued by *Societies* Editorial Office on `Gerlich (2025)` (`W4406026056`, `3,564` cites) regarding data-accuracy concerns. Excluded from quantitative claims. |
| **`src-p804-wang-fan-retraction-2026`** | `W7155241087` | `2026-04-22` | `22` | `10.1057/s41599-026-07310-z` | **Official Retraction Note** retracting *Humanities & Social Sciences Communications* ChatGPT learning meta-analysis (`10.1057/s41599-025-04787-y`). Excluded from quantitative claims. |
| **`src-p804-kosmyna-2025`** | `W4417258000` | `2025-06-10` | `2,472` | `10.48550/arxiv.2506.08872` | **Non-peer-reviewed preprint** (*Your Brain on ChatGPT*, `n=54` / `n=18` longitudinal subset) frequently over-interpreted as causal EEG "cognitive debt." Quarantined pending peer review. |
| **`src-p804-kosmyna-comment-2026`** | `W7119232951` | `2026-01-01` | `67` | `10.48550/arxiv.2601.00856` | Formal **methodological critique** (*Stanković et al. 2026*) documenting statistical, sample-size, and EEG-interpretation limits in `Kosmyna (2025)`. Kept quarantined alongside target preprint. |

**Classic Replication Hygiene & DOI Traps Avoided**:
- **`Camerer et al. (2018)`** (`src-p804-camerer-2018`, *Nature Human Behaviour*, `1,884` cites) provides essential replication base-rate context for *Nature/Science* social-science findings such as `Sparrow et al. (2011)` (`62%` replication rate, ~`50%` attenuated effect size).
- **`Urry et al. (2021)`** (`src-p804-urry-2021`, *Psychological Science*, `46` cites) directly replicated `Mueller & Oppenheimer (2014)` Study 1 (`n=142`) plus an `8`-study mini-meta, confirming verbatim-note differences but **nullifying the laptop-vs.-longhand quiz penalty**.
- **Three upstream DOI/ID traps avoided**: `10.1287/isre.2021.1018` (*Competing Combinatorial Auctions*, not `Fügener 2021 MISQ` `10.25300/misq/2021/16553`); `W7126424358` (blog commentary, not primary `Shen & Tamkin 2026` `W7124228484` `arXiv:2601.20245`); and `W4413342787` (`Bastani` correction notice, not main `PNAS` paper `W4411627694` `10.1073/pnas.2422633122`).

---

## 7. Six-Pillar Steelmanned Counter-Evidence & Bidirectional Falsification

### Six Steelmanned Counter-Evidence Pillars (Bounding "AI Causes Atrophy")

1. **Scaffolded Pedagogy Preserves Learning**: `Bastani et al. (2025)` `GPT Tutor` (`+127.0%` practice, zero unassisted exam harm), `Kestin et al. (2025)` Harvard Physics (`+133.3%` median gain, `+18.3%` faster), `Kazemitabaar et al. (2023)` (`+15.0%` completion, `+80.0%` score, no 1-week retention loss), and `3 / 6` active-questioning coding patterns in `Shen & Tamkin (2026)` prove **interface design — not AI presence — governs skill atrophy**.
2. **Replication Checks Moderate Classic Offloading Alarms**: `Urry et al. (2021)` nullified `Mueller & Oppenheimer (2014)`'s laptop quiz penalty; `Camerer et al. (2018)` cautions against un-replicated *Science* surprises like `Sparrow (2011)`; and `Clinton-Lisell (2019)` found near-zero screen-vs.-paper gap on **narrative text** (`g = −0.04`).
3. **Genuine Task-Regime Complementarity**: `Vaccaro et al. (2024)` documented positive synergy on content-creation tasks and human-beats-AI regimes; `P4.24` confirmed `+40%` (`Noy & Zhang`), `+25.1%` (`BCG` inside frontier), `+26.08%` (`Cui`), `+15%` / `+34%` novice (`Brynjolfsson`), and `+44.2%` (`MASAI` mammography workload).
4. **Cognitive Forcing & Cost-Aware Explanations**: `Buçinca et al. (2021)` and `Vasconcelos et al. (2023)` proved structured friction and low-verification-cost explanations reduce overreliance substantially compared with passive saliency heatmaps.
5. **Apprenticeship Cliff Macro-Micro Tension (`P7.06` H5)**: `BLS CPS 11b` age `20–24` SW dev share rose `5.79% → 6.21%`, real prof./biz wages rose `+4.12%`, and Denmark's linked administrative registry (`Humlum 2025`) measured **`0% [−2%, +2%]`** aggregate labor impact — showing post-ZIRP hiring normalization explains much of Indeed's `−64.24%` posting drop.
6. **Temporal Model Drift & Structural-vs.-Fiduciary Boundary**: Early-2025 `METR` (`−18.8%`) already shifted to `+4%` / `+18%` (wide CIs) in late-2025 cohorts, and attributing deskilling to structural offloading bandwidth **never excuses institutional negligence** in high-stakes clinical, legal, or safety-critical oversight.

### Bidirectional Falsification Criteria (`2027–2035`)

- **Atrophy / Bias Thesis Falsified (Extended-Mind Synergy Confirmed)** if: (a) `>= 3` preregistered multi-month workplace or university RCTs (`n >= 500` each) using **default general-purpose LLMs** (not bespoke research tutors) show **positive unassisted post-removal skill retention (`>= +5%`)** alongside `>= +20%` assisted productivity; AND (b) metacognitive calibration deficits collapse to **`|measured − perceived| <= 5 pp`** across standard enterprise interfaces; AND (c) unassisted clinical detection rates show zero decay after `>= 24` months of continuous AI deployment.
- **Atrophy / Automation-Bias Thesis Confirmed (Extended-Mind Fragility Escalates)** if: (a) `>= 2` randomized longitudinal studies (`>= 6` mo) show **`>= 15%` unassisted skill loss** or **`>= 10 pp` automation-bias commission error** persist *even with* cognitive-forcing UX; AND (b) collective ideation/scientific-output similarity rises by `>= 10%` across multi-model cohorts; AND (c) `BLS CPS 11b` age `20–24` SW dev share drops `>= 2.0 pp` below `2020` baseline alongside `Indeed SW <= 95`.

---

## 8. Corpus Summary (`48/48` Live OpenAlex CC0 Works) & `P8.05` / `P8.06` Handoffs

All `48/48` `src-p804-*` works resolved HTTP `200` with verified lowercase 64-hex SHA-256 hashes, `0` missing DOIs, `0` URL collisions (`dup_urls = 4` exact unchanged), spanning **`1983-11-01` to `2026-12-21`** with **`107,405` cumulative citations** (mean **`2,237.6`**). Top cited foundations: `Endsley (1995)` (`12,624`), `Kruger & Dunning (1999)` (`10,875`), `Clark & Chalmers (1998)` (`10,411`), `Parasuraman & Riley (1997)` (`7,487`), `Roediger & Karpicke (2006)` (`4,589`), `Bainbridge (1983)` (`4,022`), `Risko & Gilbert (2016)` (`3,963`), `Sharma et al. (2024)` (`3,835`), `Parasuraman & Manzey (2010)` (`3,613`), and `Wegner (1987)` (`3,307`).

**Completed Ring 3C Cross-Links (`219` Total Phase 8 Sources)**:
- **Master Index & Wave 1 Annex**: [Ring 3C Master Index (`README.md`)](./README.md) · [Biological Subsystems (`12/12`) & Wave 1 BCI Catalog](./brain-subsystems-and-bci-catalog.md) (`48/48` `src-p804-*` Wave 2 local digests; `4` quarantined works remain Pass `4bh`-locked out of `human_ai_bandwidth`).
- **`P8.05` ([Evolutionary-Recency Inverse-Moravec Law](./evolutionary-recency-inverse-moravec-law.md))**: Integrates all **`12` `brain_subsystems`**, **`59` live `human_ai_bandwidth` rows (`11/11` categories, `6/6` units; `16` paired + `18` `signed_rct_effect_pct` + `25` `human_only_baseline`)**, and **`219` total Phase 8 sources** (`206/206` OpenAlex-cited scholarly papers = `564,110` cites + `13` non-paper records) to formally test the Evolutionary-Recency Inverse-Moravec Law.
- **`P8.06` ([Pre-Registered Cognition & BCI Forecasts](./preregistered-cognition-forecasts.md))**: Registers pre-registered Brier-scored `2027–2040+` forecasts (`cognitive_bandwidth_and_bci`, `27` rows) directly on the bidirectional falsification triggers above (unassisted retention under default LLMs, metacognitive calibration gap `|measured − perceived|`, and BCI/non-invasive consumption ceilings).
