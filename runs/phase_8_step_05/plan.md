# Implementation Plan — `P8.05` (Formalize & Test the Evolutionary-Recency Inverse-Moravec Law)

## Goal Description
Build and execute zero-auth Adapter **#61** (`packages/pipeline/src/adapters/cognition-moravec-theory.ts`) to ingest **`32`** live-verified, non-colliding `src-p805-*` `metadata_only` OpenAlex CC0 foundational works (`31` DOI-locked + `1` DOI-less title-locked `Moravec 1998` `W2166815360`, spanning `1948-07-01` to `2022-10-12`, **`203,089` cumulative citations**, mean `6,346.5`, `0` URL collisions preserving `dup_urls = 4` exact), append SQLite **View `#69 v_cognition_inverse_moravec_panel`** (`12` rows, correlated scalar subqueries; `68 -> 69` SQL views / `69 -> 70` JSON exports incl. `summary.json`), and build the deterministic zero-dependency analyzer **`packages/cli/src/cognition-analysis.ts`** (`bun run analyze:cognition [--json]`, `packages/cli/test/cognition-analysis.test.ts`). Formally test the **Evolutionary-Recency Inverse-Moravec Law** across **`5` stratified hypotheses (`H1–H5`)** with `pooledInverseMoravecScore: null`, coupling live Ring 1A `~20W` biological baselines (`analyzeRing1a(dbPath)` from `P2.15`), Ring 2B embodied VLA/Moravec 2.0 limits (`P5.02`/`P5.03`), `v_human_ai_bandwidth` unit-pure ratios (`P8.02`), and `P8.04` cognitive-prosthetic RCTs (`9+/9-`). Enforce provenance, zero-unreferenced linkage, Finding `#93` isolation, monograph anchors, and cross-ring continuity via Validator **Pass `4bi`** (`6` guards + `8` negative unit tests), emit `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `163 -> 164`), author the 10-section SQLite-anchored monograph `content/cognition/evolutionary-recency-inverse-moravec-law.md` with explicit `P8.06` forecast handoff, and append **Paper X Finding `#93`** (`find-evolutionary-recency-inverse-moravec-three-factor-law-2026`).

**`ROADMAP.md` Completion Gate**: Build deterministic CLI analyzer (`bun run analyze:cognition [--json]`) testing whether evolutionary recency inversely predicts human-vs-silicon advantage across sensorimotor vs. symbolic domains, coupling live Ring 1A `~20W` biological baselines (`P2.15`), Ring 2B VLA/Moravec 2.0 limits (`P5.02`), and `human_ai_bandwidth` ratios with explicit falsification triggers and counter-evidence.

---

## Locked Decisions From `grill.md`
- **`P8.05-Q1` (Statistical Architecture, Anti-Pooling & Power-Cost Sign Disambiguation)**: Keep `DATASET_MANIFEST.length === 59` and all certified `data/cognition/{brain-subsystems.yaml,human-ai-bandwidth.jsonl}`, `data/robotics/`, `data/observations/real-world-rcts.jsonl`, `data/audits/forecasts.jsonl`, and `data/synthesis/mechanisms.yaml` **byte-for-byte untouched** (deferring `mech-evolutionary-recency-inverse-moravec-prosthetic` update to Phase 8 Convergence W3 to preserve `ring1b-cards` `0`-diff). Formalize a 5-hypothesis stratified model (`H1–H5`) with `pooledInverseMoravecScore: null`: primary non-parametric inference via exact `18,480`-partition permutation test (`rho = +0.7866, p_1 = 0.002219, p_2 = 0.004275`), `low/mid/high` onset bounds, and LOO jackknife; transparent 1/2/3-factor intercept OLS disclosing exact `GenomicPrior` collinearity (`p = 0.9964`) alongside orthogonal `PhysicalActuation` (`R^2: 0.7931 -> 0.8913, p = 0.0191`); classify `bw-conscious-power-watts` (`70x`) strictly as a **power-cost penalty (`0.0143x` efficiency)** and flag `bw-motor-typing-skilled-wpm` (`25x`) as a symbolic QWERTY interface.
- **`P8.05-Q2` (SQLite View `#69 v_cognition_inverse_moravec_panel` & Zero-Dep `analyze:cognition`)**: Append View `#69 v_cognition_inverse_moravec_panel` (`12` rows, correlated scalar subqueries, zero fan-out, zero synthetic grand-mean row; `68 -> 69` SQL / `69 -> 70` JSON exports, updating `packages/cli/test/pipeline.test.ts:143` `69 -> 70`). Build zero-dependency `packages/cli/src/cognition-analysis.ts` (`analyzeCognition(dbPath)` + `formatCognitionReport(report)`) calling `analyzeRing1a(dbPath)` read-only + CLI `bun run analyze:cognition [--json]` + `packages/cli/test/cognition-analysis.test.ts`.
- **`P8.05-Q3` (Zero-Auth Adapter `#61` `cognition-moravec-theory.ts`)**: Register zero-auth Adapter `#61` (`id: 'cognition-moravec-theory'`, `providerId: 'cognition-moravec-theory-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`, `HISTORICAL_DATE_FLOOR = '1900-01-01'`) in `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, and `data/registries/providers.yaml` (`65 -> 66`). Fetch `32` live-verified, non-colliding `src-p805-*` `metadata_only` OpenAlex CC0 works (`31` DOI-locked + `1` DOI-less title-locked `Moravec 1998` `W2166815360`, `1948–2022`, `203,089` cites, `dup_urls = 4` exact), emit `1` PRISMA `paper_8` log (`163 -> 164`), and verify `0`-diff offline replay in `packages/pipeline/test/cognition-moravec-theory.test.ts`.
- **`P8.05-Q4` (6-Pillar Steelmanned Counter-Evidence & Bidirectional `2027–2035` Falsification)**: Embed 6 steelmanned counter-evidence pillars (small-`n` tautology, feedforward sensory erosion, scale/sim-to-real RL, sparse MoE `bits/J` inversion, symbolic latency/RULER/QWERTY exceptions, `9+/9-` verification-rate paradox) and bidirectional `2027–2035` falsification thresholds across both `analyze:cognition` (`H1–H5`) and the monograph, handing cleanly to `P8.06`.
- **`P8.05-Q5` (Cross-Phase Zero-Diff Isolation, Pass `4bi`, Finding `#93` & 10-Section Monograph)**: Isolate Paper X Finding `#93` (`find-evolutionary-recency-inverse-moravec-three-factor-law-2026`, `step_id: 'P8.05'`, `finding_kind: 'empirical_law'`) strictly to all `32/32` `src-p805-*` IDs exclusively (`0` cross-phase bleed, `0` unlinked Wave 2 digests). Add Validator Pass `4bi` (`6` guards + `8` negative unit tests in `packages/cli/test/pipeline.test.ts`), author 10-section SQLite-anchored monograph `content/cognition/evolutionary-recency-inverse-moravec-law.md` with explicit `P8.06` handoff, and update `ATTRIBUTION.md`, `AGENTS.md`, and `ROADMAP.md` (`P8.05 [x]`).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4 & `SPEC.md` §9)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Ban pop-neuroscience clichés (`left-brain/right-brain`, `triune brain`, `reptilian brain`, `10% of the brain`, `phrenology`) across all prose, CLI output, and Finding `#93`; preserve onset uncertainty intervals (`low`/`mid`/`high`); report steelmanned counter-evidence and bidirectional falsification on every hypothesis `H1–H5`.
  - **SPDX Snapshot Allowlist & WAF Non-Bypass**: Emit `storage_mode: 'metadata_only'` (`local_path: null`) for all `32` `src-p805-*` works fetched strictly via zero-auth OpenAlex CC0 Work JSON (`api.openalex.org/works/W...`). Zero publisher HTML scraping, zero anti-bot bypass, zero synthetic SHA-256 hashes.
  - **Append-Only Immutability & Write Policy (`packages/pipeline/src/staging.ts`)**: `prisma_logs` and `synthesis_findings` are `append_only`; `sources` and `providers` are `upsert`. Zero mutation of `brain-subsystems.yaml` (`12`), `human-ai-bandwidth.jsonl` (`47`), `embodied-models.jsonl` (`27`), `platforms.yaml` (`15`), `real-world-rcts.jsonl` (`71`), `forecasts.jsonl` (`88`), or `mechanisms.yaml` (`8`).
- **Verified Upstream Quirks & Pitfalls (`2026-12-29` Read-Only Probes)**:
  1. **`fitMultipleOls` Intercept Trap (`packages/cli/src/ring1a-analysis.ts`)**: `fitMultipleOls(X, y)` does NOT automatically prepend a constant `1` column. Tick 2 MUST pass `[1, log10Onset, physAct]` and `[1, log10Onset, genomicOrd, physAct]` explicitly! Verified results: 1-factor `R^2 = 0.7931` (`slope = +0.3967, t = 6.191, p = 0.000103`); 2-factor `R^2 = 0.8913, adjR^2 = 0.8671` (`beta_onset = +0.3310, p = 0.000175`; `beta_phys = +0.5824, p = 0.0191`); 3-factor `R^2 = 0.8913, adjR^2 = 0.8505` (`beta_gen = -0.0016, p = 0.9964`).
  2. **`bw-conscious-power-watts` Sign-Inversion Trap**: `silicon_to_human_ratio = 70` (`1,400 W / 20 W`) is a **`70x` silicon power-cost penalty** (`humanOverAiEfficiency = 0.0143x`), NOT a `70x` silicon speedup.
  3. **`bw-motor-typing-skilled-wpm` Symbolic-Projection Distinction**: Linked to `sub-somatosensory-proprioception-hand` (`200 Myr`), yet `60 wpm` typing measures a ~150-yr symbolic QWERTY keyboard interface rather than closed-loop 3D tactile hand dexterity.
  4. **Verified OpenAlex Duplicate & DOI-Collision Traps Avoided**: `cisek-2019` (`W2949025125`), `lennie-2003` (`W2075187489`), `attwell-laughlin-2001`, and `lake-2017` are ALREADY present in `src-p801/803-*`; `10.2307/j.ctv1pnc1k7` is Verba et al. 1995 (NOT Moravec 1988); `10.2307/1575314` is a *Leonardo* book review; `10.48550/arxiv.2409.14496` is Gurevich 2024 (true Chollet 2019 is `W2984217758` / `10.48550/arxiv.1911.01547`).
  5. **`Moravec 1998` (`W2166815360`) DOI-Less Title Lock**: Use `expectedDoi: null` + `expectedTitleSubstring: 'computer hardware match the human brain'` (matching `Brown 1992` `P8.02` convention) and `canonical_url: 'https://openalex.org/W2166815360'`.
  6. **Pre-2017 Historical Date Floor**: Use `HISTORICAL_DATE_FLOOR = '1900-01-01'` to preserve authentic `1948–2016` dates (`Shannon 1948`, `Landauer 1961`, `Newell & Simon 1976`, `Moravec 1980`, `Fodor 1983`, `Brooks 1990/1991`, `Harnad 1990`, etc.).
  7. **Sole `viewsWritten.length` Assertion**: `packages/cli/test/pipeline.test.ts:143` asserts `expect(dbResult.viewsWritten.length).toBe(69)` -> update to **`70`**.
  8. **Cross-Phase Zero-Diff Isolation**: `ring1b-cards.ts:425` scans `synthesis_findings.source_ids` globally, while `phase4..7-cards` filter by `step_id`. Isolating Finding `#93` strictly to `src-p805-*` keeps all `60` existing adapters `0`-diff on offline replay and keeps `dup_urls = 4` exact.
- **YAML / Canonical Preservation**: Preserve YAML comments in `data/registries/providers.yaml`; zero edits to `data/cognition/*`, `data/robotics/*`, `data/observations/real-world-rcts.jsonl`, `data/audits/forecasts.jsonl`, or `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#61`, Registry & Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/cognition-moravec-theory.ts`
- Adapter metadata: `id: 'cognition-moravec-theory'`, `providerId: 'cognition-moravec-theory-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.8 (mailto:research@example.org)'`, cache key `'cognition-moravec-theory'`, `HISTORICAL_DATE_FLOOR = '1900-01-01'`.
- Export pure helpers mirroring `cognition-genomic-recycling.ts`: `COGNITION_MORAVEC_THEORY_USER_AGENT`, `COGNITION_MORAVEC_THEORY_PROVIDER_ID`, `COGNITION_MORAVEC_THEORY_CACHE_KEY`, `COGNITION_MORAVEC_THEORY_SOURCE_SPECS`, `parseOpenAlexMoravecWork` (enforces `expectedDoi` match when non-null, OR `expectedTitleSubstring` match when `expectedDoi === null` on `Moravec 1998`), `buildCognitionMoravecTheoryAdapter`, `cognitionMoravecTheoryAdapter`.
- **Complete 32-Row Live-Verified OpenAlex CC0 Specification Table** (`1948-07-01` to `2022-10-12`, **`203,089` cumulative citations**, mean `6,346.5`, `31` DOI-locked + `1` DOI-less title-locked, `0` URL collisions vs. all `2,548` canonical `sources.jsonl` rows):

| # | `source_id` | OpenAlex ID | `expectedDoi` / Title Lock | `published_at` | Cites | Authors (Venue) | Title |
| :---: | :--- | :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `src-p805-moravec-1980` | `W1639227073` | `10.1184/r1/6557033` | `1980-01-01` | `530` | Hans P. Moravec (KiltHub/CMU) | Obstacle avoidance and navigation in the real world by a seeing robot rover |
| 2 | `src-p805-moravec-1998` | `W2166815360` | `null` (`'computer hardware match the human brain'`) | `1998-01-01` | `330` | Hans P. Moravec (J. Evol. Technol.) | When will computer hardware match the human brain |
| 3 | `src-p805-brooks-1990` | `W1966089223` | `10.1016/s0921-8890(05)80025-9` | `1990-06-01` | `1,711` | Rodney Allen Brooks (Robotics and Autonomous Systems) | Elephants don't play chess |
| 4 | `src-p805-brooks-1991` | `W2397253692` | `10.1016/0004-3702(91)90053-m` | `1991-01-01` | `6,212` | Rodney Allen Brooks (Artificial Intelligence) | Intelligence without representation |
| 5 | `src-p805-anderson-2003` | `W2133196698` | `10.1016/s0004-3702(03)00054-7` | `2003-06-02` | `1,439` | Michael L. Anderson (Artificial Intelligence) | Embodied Cognition: A field guide |
| 6 | `src-p805-harnad-1990` | `W2107019937` | `10.1016/0167-2789(90)90087-6` | `1990-06-01` | `5,887` | Stevan R. Harnad (Physica D) | The symbol grounding problem |
| 7 | `src-p805-fodor-1983` | `W2888882506` | `10.7551/mitpress/4737.001.0001` | `1983-04-06` | `11,310` | Jerry A. Fodor (MIT Press) | The Modularity of Mind |
| 8 | `src-p805-marr-1982` | `W4246233237` | `10.7551/mitpress/9780262514620.001.0001` | `2010-07-09` | `1,475` | David Marr (MIT Press) | Vision: A Computational Investigation into the Human Representation and Processing of Visual Information |
| 9 | `src-p805-newell-simon-1976` | `W1968079292` | `10.1145/360018.360022` | `1976-03-01` | `3,401` | Allen Newell, Herbert A. Simon (CACM) | Computer science as empirical inquiry: symbols and search |
| 10 | `src-p805-shannon-1948` | `W1995875735` | `10.1002/j.1538-7305.1948.tb01338.x` | `1948-07-01` | `108,293` | Claude E. Shannon (Bell System Technical Journal) | A Mathematical Theory of Communication |
| 11 | `src-p805-landauer-1961` | `W4233798822` | `10.1147/rd.53.0183` | `1961-07-01` | `11,743` | Rolf W. Landauer (IBM J. Res. Dev.) | Irreversibility and Heat Generation in the Computing Process |
| 12 | `src-p805-laughlin-1998` | `W2163886718` | `10.1038/236` | `1998-05-01` | `1,405` | Simon B. Laughlin, Rob R. de Ruyter van Steveninck, John C. Anderson (Nature Neuroscience) | The metabolic cost of neural information |
| 13 | `src-p805-laughlin-2001` | `W2144588131` | `10.1016/s0959-4388(00)00237-3` | `2001-08-01` | `692` | Simon B. Laughlin (Curr. Opin. Neurobiol.) | Energy as a constraint on the coding and processing of sensory information |
| 14 | `src-p805-sterling-laughlin-2015` | `W4301042878` | `10.7551/mitpress/9780262028707.001.0001` | `2015-05-22` | `751` | Peter Sterling, Simon B. Laughlin (MIT Press) | Principles of Neural Design |
| 15 | `src-p805-balasubramanian-2021` | `W3196841063` | `10.1073/pnas.2107022118` | `2021-08-02` | `193` | Vijay Balasubramanian (PNAS) | Brain power |
| 16 | `src-p805-levy-calvert-2021` | `W3157951688` | `10.1073/pnas.2008173118` | `2021-04-27` | `159` | William B. Levy, Victoria G. Calvert (PNAS) | Communication consumes 35 times more energy than computation in the human cortex |
| 17 | `src-p805-wolpert-ghahramani-2000` | `W1779974355` | `10.1038/81497` | `2000-11-01` | `2,559` | Daniel M. Wolpert, Zoubin Ghahramani (Nature Neuroscience) | Computational principles of movement neuroscience |
| 18 | `src-p805-todorov-2004` | `W2029776687` | `10.1038/nn1309` | `2004-08-26` | `2,109` | Emanuel V. Todorov (Nature Neuroscience) | Optimality principles in sensorimotor control |
| 19 | `src-p805-franklin-wolpert-2011` | `W2120741941` | `10.1016/j.neuron.2011.10.006` | `2011-11-01` | `904` | David W. Franklin, Daniel M. Wolpert (Neuron) | Computational Mechanisms of Sensorimotor Control |
| 20 | `src-p805-evans-stanovich-2013` | `W2084335597` | `10.1177/1745691612460685` | `2013-05-07` | `6,340` | Jonathan St. B. T. Evans, Keith E. Stanovich (Perspect. Psychol. Sci.) | Dual-Process Theories of Higher Cognition: Advancing the Debate |
| 21 | `src-p805-chater-christiansen-2010` | `W2123487278` | `10.1111/j.1551-6709.2009.01049.x` | `2010-07-14` | `245` | Nick Chater, Morten H. Christiansen (Cognitive Science) | Language Acquisition Meets Language Evolution |
| 22 | `src-p805-friston-2010` | `W2148764920` | `10.1038/nrn2787` | `2010-01-13` | `16,553` | Karl J. Friston (Nature Reviews Neuroscience) | The free-energy principle: a unified brain theory? |
| 23 | `src-p805-chollet-2019` | `W2984217758` | `10.48550/arxiv.1911.01547` | `2019-11-05` | `2,159` | François Chollet (arXiv) | On the Measure of Intelligence |
| 24 | `src-p805-marcus-2018` | `W2781474777` | `10.48550/arxiv.1801.00631` | `2018-01-02` | `2,025` | Gary Marcus (arXiv) | Deep Learning: A Critical Appraisal |
| 25 | `src-p805-goyal-bengio-2022` | `W3108981297` | `10.1098/rspa.2021.0068` | `2022-10-12` | `619` | Anirudh Goyal, Yoshua Bengio (Proc. R. Soc. A) | Inductive biases for deep learning of higher-level cognition |
| 26 | `src-p805-hassabis-2017` | `W2738724892` | `10.1016/j.neuron.2017.06.011` | `2017-07-01` | `2,342` | Demis Hassabis, Dharshan Kumaran, Christopher Summerfield (Neuron) | Neuroscience-Inspired Artificial Intelligence |
| 27 | `src-p805-yamins-dicarlo-2016` | `W2274405424` | `10.1038/nn.4244` | `2016-02-23` | `2,126` | Daniel L. K. Yamins, James J. DiCarlo (Nature Neuroscience) | Using goal-driven deep learning models to understand sensory cortex |
| 28 | `src-p805-richards-2019` | `W2978368159` | `10.1038/s41593-019-0520-2` | `2019-10-28` | `1,393` | Blake A. Richards, Timothy P. Lillicrap, Philippe Beaudoin (Nature Neuroscience) | A deep learning framework for neuroscience |
| 29 | `src-p805-marblestone-2016` | `W2604020748` | `10.3389/fncom.2016.00094` | `2016-09-14` | `773` | Adam Marblestone, Greg Wayne, Konrad P. Kording (Front. Comput. Neurosci.) | Toward an Integration of Deep Learning and Neuroscience |
| 30 | `src-p805-kriegeskorte-douglas-2018` | `W2887972576` | `10.1038/s41593-018-0210-5` | `2018-08-20` | `694` | Nikolaus Kriegeskorte, Pamela K. Douglas (Nature Neuroscience) | Cognitive computational neuroscience |
| 31 | `src-p805-geirhos-2020` | `W3016970897` | `10.1038/s42256-020-00257-z` | `2020-11-10` | `5,849` | Robert Geirhos, Jörn-Henrik Jacobsen, Claudio Michaelis (Nature Machine Intelligence) | Shortcut learning in deep neural networks |
| 32 | `src-p805-silver-2021-reward` | `W3164005523` | `10.1016/j.artint.2021.103535` | `2021-05-24` | `868` | David Silver, Satinder Singh, Doina Precup (Artificial Intelligence) | Reward is enough |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `databasesQueried: ['openalex']`, `n_identified = 32`, `n_screened = 32`, `n_included = 32`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Export and register `cognitionMoravecTheoryAdapter` as Adapter **#61** in `ADAPTER_REGISTRY`.
- Add `'cognition-moravec-theory-sources': { minIntervalMs: 120, maxConcurrent: 4 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/cognition-moravec-theory.test.ts`
- Deterministic tests covering: (1) OpenAlex parser (`expectedDoi` mismatch + null-DOI rejection on DOI-locked works; title-lock acceptance/rejection on `Moravec 1998`), (2) `>= 1900-01-01` date preservation (`1948`, `1961`, `1976`, `1980`, `1983`, `1990`, `1991`, `1998`), (3) `32` unique IDs & `0` URL collisions against canonical `data/observations/sources.jsonl`, and (4) `0`-diff / `0`-conflict offline replay.

---

### Component 2 — SQLite View `#69`, Zero-Dep `analyze:cognition`, Validator Pass `4bi` & Tests (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **View `#69 v_cognition_inverse_moravec_panel`** to `ANALYTICAL_VIEWS_SQL` (`68 -> 69` SQL views / `69 -> 70` JSON exports incl. `summary.json`):
  - Exact **`12` rows** (one per `v_brain_subsystems` row; zero fan-out, zero synthetic grand-mean row) built strictly with correlated scalar subqueries over `human_ai_bandwidth`:
    - `evolutionary_class`: `'sensory_feedforward'` (`vision_object_face`, `auditory_spatial_acoustic`), `'symbolic_cultural'` (`spoken_language_production_comprehension`, `inner_speech_verbal_thought`, `written_text_recycled_vwfa`, `sub-symbolic-formal-math-reasoning`), else `'embodied_closed_loop'`.
    - `physical_actuation_flag`: `1` for `'embodied_closed_loop'`, else `0`.
    - `genomic_prior_ordinal`: `3` (`predominantly_genomic_wiring`), `2` (`genomic_scaffold_rapid_calibration`), `1` (`gene_culture_coevolution`), `0` (`cultural_neuronal_recycling`).
    - Unit-stratified `human_ai_bandwidth` aggregates: `paired_bandwidth_count`, `human_only_baseline_count`, `max_throughput_ratio_bits_or_wpm`, `min_latency_ratio_ms`, `power_penalty_ratio_watts`, `accuracy_ratio_pct`, `rct_positive_count`, `rct_negative_count`.

#### [NEW] `packages/cli/src/cognition-analysis.ts`
- Zero-dependency deterministic analyzer exporting `analyzeCognition(dbPath: string): CognitionAnalysisReport`, `formatCognitionReport(report: CognitionAnalysisReport): string`, and pure statistical helpers (`spearmanRho`, `kendallTauB`, `exactPermutationSpearmanPolarity`, `computeLeaveOneOutSpearman`).
- Reuses `fitSimpleOls`, `fitMultipleOls`, and `analyzeRing1a(dbPath)` from `./ring1a-analysis.ts` (explicit constant `1` intercept column passed to `fitMultipleOls`!).
- Sets `pooledInverseMoravecScore: null`.
- Evaluates **`5` symmetric testable hypotheses (`H1–H5`)** with verdict (`supported | mixed_conditional | partial_or_contested`), empirical evidence, steelmanned counter-evidence, and bidirectional `2027–2035` falsification criteria:
  - **`H1`**: *Evolutionary-Recency & Closed-Loop Physical Actuation Predict Moravec Advantage* (exact `18,480`-partition permutation `rho = +0.7866, p_1 = 0.002219, p_2 = 0.004275`, `low/mid/high` sensitivity, LOO jackknife `[0.7253, 0.8663]`, 1-factor `R^2 = 0.7931`, 2-factor `[1, log10, phys]` `R^2 = 0.8913 / adjR^2 = 0.8671`, 3-factor collinearity check `beta_gen = -0.0016, p = 0.9964`, `3`-class decomposition `6/2/4`).
  - **`H2`**: *Asymmetric Symbolic Throughput vs. Latency, Long-Context Retrieval & Power-Efficiency Bounds* (`bits_per_sec` `2.9502x–10,133.75x`, `wpm` `3.9706x–6,089.5399x`, `bw-motor-typing-skilled-wpm 25.0x` flagged as symbolic QWERTY interface, `ms` human wins `0.20x` / `0.0467x`, `RULER 128k` `0.4944x`, `watts` **`70.0x` power-cost penalty = `0.0143x` efficiency**, GPU-TGP-only `bits/J`: speech `1.9575`, reading `2.0000`, conscious `0.5000` vs. dense `Llama-3.1-405B 1.0021`, sparse MoE `DeepSeek-R1 13.6755`, `GPT-OSS-120B 36.9503`).
  - **`H3`**: *Biological Energy & Sample-Efficiency Gap (`P2.15` `~20W` Coupling)* (live `analyzeRing1a(dbPath).biologicalBaseline`: `20 W` vs. `232.67 MW = 11,633,500x` [2017 `0.03 MW = 1,500x`], `50T` tokens vs. `100M–1B = 50,000x–500,000x` linguistic, `Terminal-Bench` `n = 165` `33.3x–665.8x` [`166.4x` mid] 30-min brain energy; counter-evidence: `~10^{15}`-bit multimodal lifetime input denominator & MoE inference efficiency).
  - **`H4`**: *Embodied VLA Dual-System Convergence & Persistent Moravec 2.0 Actuation Wall (`P5.02`/`P5.03`)* (`27` VLAs across `4` architectures, `7/27 [25.9%]` teleop `88–10,000 h`, `1/27 [3.7%]` sim `GR00T N1: 827 h = 9.4x`, `11/27` motor Hz `3–1,000 Hz`, `3/27` paired S2/S1 dual-system loops `12x/25x/125x`, `0/27` continuous production intervention `%`, `13` humanoids `2–5 hr` battery & `2–22 DoF/hand`, `Tesla Optimus 1,040x` gap).
  - **`H5`**: *Inverse-Moravec Verification-Rate Paradox in Cognitive Prosthetics (`P8.04`/`P4.24`)* (`18` `cognitive_prosthetic_rct` rows `9+/9-` across `+4.4%..+133.3%` and `-6.0%..-38.8%`, coupled read-only to `v_ecological_ground_truth` `71` rows; scaffolded tutors vs. unguarded offloading/automation bias/metacognitive overconfidence).

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Register `analyze:cognition [--json]` (pointing to `dist/ai-research.sqlite`) and add `"analyze:cognition": "bun packages/cli/src/index.ts analyze:cognition"` to `package.json`.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bi`** immediately after Pass `4bh` (`6` mechanical guards, safely gated on `p805Findings.length > 0` for synthetic fixtures):
  1. **`src-p805-*` Provenance Lock**: `>= 32` `src-p805-*` sources, `0` global `canonical_url` duplicates, `0` bare-root URLs, lowercase 64-hex `content_sha256`, `0` synthetic JSON-metadata SHA-256 hashes, Wave 2 backward-safe `storage_mode`.
  2. **Zero-Unreferenced `src-p805-*` Linkage Lock**: `100%` of `src-p805-*` IDs appear in `synthesis_findings[step_id='P8.05'].source_ids`.
  3. **Paper X Finding `#93` Isolation & Completeness Lock**: `source_ids` strictly `src-p805-*`, `rings` contains `'3C'` + `>= 2` other distinct ring codes, `counter_evidence_and_limits.trim().length >= 120`, `falsification_trigger.trim().length >= 80`, non-empty `baseline_or_prior_refuted`, zero pop-neuroscience myths, zero bash-`$` corruption.
  4. **Monograph Existence, Size, Hygiene & Anchors**: `content/cognition/evolutionary-recency-inverse-moravec-law.md` exists, `>= 6,000` bytes, zero `file://` URIs, zero `U+FFFD`/control chars, zero bash-`$` tokens, required anchors: `Inverse-Moravec`, `Exact Permutation`, `Biological`, `VLA`, `Verification-Rate`, `Counter-Evidence`, `Falsification`.
  5. **Ring 3C & Cross-Ring Prerequisite Continuity**: `brain_subsystems >= 12`, `human_ai_bandwidth >= 47`, `embodied_models >= 27`, `robot_platforms >= 15`, `real_world_rcts >= 71`.
  6. **Non-Mutation Registry Guard**: `cross_ring_mechanisms >= 8`, `forecasts >= 88`.

#### [NEW] `packages/cli/test/cognition-analysis.test.ts` & [MODIFY] `packages/cli/test/pipeline.test.ts`
- `cognition-analysis.test.ts`: live-DB + pure helper tests asserting `pooledInverseMoravecScore === null`, exact `12`-row panel, `exactPermutationSpearmanPolarity` (`totalPerms === 18480`, `p_1 ≈ 0.002219`, `p_2 ≈ 0.004275`), `powerWattsRow.humanOverAiEfficiency ≈ 0.0143`, `5` hypotheses `H1–H5` with non-empty counter-evidence & falsification, `analyzeRing1a` live coupling, VLA `27`-row & humanoid `13`-row stats, and `formatCognitionReport()` smoke check.
- `pipeline.test.ts`: update line `143` `69 -> 70`, assert `v_cognition_inverse_moravec_panel.json` exists with `12` unique `id` rows and `6/2/4` class split, and add **`8` Pass `4bi` negative unit tests**: (1) duplicate `canonical_url` on `src-p805-*`, (2) synthetic SHA-256 on `src-p805-*`, (3) unreferenced `src-p805-*` source, (4) non-`src-p805-*` bleed in Finding `#93`, (5) pop-neuroscience myth in Finding `#93`, (6) missing monograph anchor (`Exact Permutation` or `Verification-Rate`), (7) local `file://` URI in monograph, and (8) prerequisite non-regression breach (`embodied_models < 27`).

---

### Component 3 — Canonical Data, 10-Section Monograph, Finding `#93` & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml` (`65 -> 66`), `data/observations/sources.jsonl` (`2,548 -> 2,580`), `data/audits/prisma-logs.jsonl` (`163 -> 164`)
- Preserve YAML comments in `providers.yaml` adding `cognition-moravec-theory-sources` (`ring: '3C'`).
- Merge via `bun run merge <run-id> --apply` keeping `dup_urls = 4` exact.

#### [NEW] `content/cognition/evolutionary-recency-inverse-moravec-law.md`
10-section SQLite- and `analyze:cognition`-anchored monograph:
1. **Neurobiological Precision, Anti-Pop-Science & Anti-Pooling Compliance Banner** (`pooledInverseMoravecScore: null`).
2. **Executive Synthesis & Formal Three-Factor Law** (`v_cognition_inverse_moravec_panel` `12`-row scoreboard).
3. **Exact Non-Parametric & OLS Statistical Validation (`H1`)** (`18,480`-partition permutation, `low/mid/high`, LOO, 1/2/3-factor intercept OLS, `GenomicPrior` collinearity disclosure, `6/2/4` class decomposition).
4. **Unit-Pure Human-vs-Silicon Bandwidth Atlas & Power-Cost Disambiguation (`H2`)** (`bits/s`, `wpm`, `ms`, `pct_accuracy`, `watts 70x = 0.0143x` efficiency, `typing 25x` QWERTY distinction, GPU-TGP `bits/J` table).
5. **Ring 1A `~20W` Biological Energy & Sample-Efficiency Coupling (`H3`, `P2.15`)** (`232.67 MW`, `50T`, `Terminal-Bench`, multimodal denominator caveat).
6. **Ring 2B Embodied VLA Dual-System Convergence & Moravec 2.0 Limits (`H4`, `P5.02`/`P5.03`)** (`27` VLAs, `7/27` teleop, `1/27` sim, `3/27` S2/S1 `12x–125x`, `0/27` intervention `%`, `2–5 hr` battery, `Optimus 1,040x`).
7. **Cognitive-Prosthetic Verification-Rate Paradox (`H5`, `P8.04`/`P4.24`)** (`9+/9-` RCT split, scaffolded tutor vs. unguarded crutch, `METR -38.8 pp`).
8. **Six Steelmanned Counter-Evidence Pillars** (bounding evolutionary determinism rigorously).
9. **Bidirectional `2027–2035` Falsification Matrix & `P8.06` Forecast Handoff**.
10. **Foundational Lineage & OpenAlex CC0 Provenance Audit (`32/32` `src-p805-*`, `203,089` Cumulative Citations)**.

#### [MODIFY] `data/synthesis/findings.jsonl` (`92 -> 93`), `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding `#93`**: `finding_id: "find-evolutionary-recency-inverse-moravec-three-factor-law-2026"`, `step_id: "P8.05"`, `finding_kind: "empirical_law"`, `rings: ["3C", "1A", "2B", "4"]`, `paper_ids: ["paper_8", "paper_1", "paper_6", "paper_5", "paper_10"]`, `evidence_tier: "E4_EMPIRICAL_FORENSIC"`, `confidence_level: "high"`, `linked_mechanism_ids: ["mech-evolutionary-recency-inverse-moravec-prosthetic", "mech-slopification-to-wave3-telemetry"]`, `linked_blocker_ids: ["blk/continual-online-learning", "blk/physical-wetlab-latency", "blk/verification-gap"]`, `linked_regime_ids: ["regime-b-jagged-tool-ai", "regime-c-multi-wave-scurves"]`, `source_ids`: **strictly all `32/32` `src-p805-*` IDs exclusively**.
- Update `ATTRIBUTION.md` (if any new provider domain notes apply), `AGENTS.md` (record `P8.05`, Adapter `#61`, View `#69`, `analyze:cognition`, Pass `4bi`, live counts), and mark **`P8.05` `[x]`** (`5 / 6` Phase 8) in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & Analyzer Verification Queries**:
   - `bun run analyze:cognition --json` *(verify `pooledInverseMoravecScore: null`, `5` hypotheses `H1–H5`, exact `18,480`-partition `p_1 = 0.002219`, `watts 0.0143x` efficiency, live `analyzeRing1a` coupling, `27` VLAs, `18` RCTs)*
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT id) AS uniq_id, SUM(physical_actuation_flag) AS phys_n FROM v_cognition_inverse_moravec_panel;"` *(expect `12, 12, 6`)*
   - `bun run query "SELECT COUNT(*) AS p805_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_ok FROM sources WHERE source_id LIKE 'src-p805-%';"` *(expect `32, 32`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect `4` exact legacy duplicates)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check every `src-p805-*` work against live cached OpenAlex CC0 bytes under `.cache/raw/cognition-moravec-theory/2026-12-29/`.
   - Steelman all `6` counter-evidence pillars (small-`n` label tautology, feedforward sensory erosion, `Silver 2021` / sim-to-real RL, sparse MoE `bits/J` inversion, symbolic latency/RULER/QWERTY exceptions, `9+/9-` verification-rate paradox).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Replay Tests**:
   - `bun test packages/pipeline/test/cognition-moravec-theory.test.ts packages/cli/test/cognition-analysis.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync cognition-moravec-theory --offline --dry-run && bun run sync cognition-subsystems --offline --dry-run && bun run sync cognition-bandwidth --offline --dry-run && bun run sync cognition-genomic-recycling --offline --dry-run && bun run sync cognition-prosthetics --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync embodied-vla --offline --dry-run` *(verify `0` diffs across all seven)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; confirms `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bi`, `build:db` w/ `69` SQL / `70` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P8.05): formalize and test Evolutionary-Recency Inverse-Moravec Law" --branch auto/phases-4-8 --mode implement --unit phase_8_step_05 --step P8.05 --json`
