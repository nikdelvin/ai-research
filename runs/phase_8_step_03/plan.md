# Implementation Plan — `P8.03` (Audit Genomic Bottleneck Pre-Training vs. Cultural Self-Evolution, Neuronal Recycling & Cortical Plasticity)

## Goal Description
Build and execute zero-auth **Adapter `#59`** (`packages/pipeline/src/adapters/cognition-genomic-recycling.ts`) to ingest **`40`** live-verified, non-colliding, DOI-locked OpenAlex CC0 peer-reviewed works (`src-p803-*`, `1963-10-01` to `2024-12-06`, **`37,450` cumulative citations**, mean `936.3`, `storage_mode: 'metadata_only'`, `local_path: null` deferred cleanly to Phase 8 Convergence Wave 2 `phase8-cards.ts`, `0` URL collisions preserving `dup_urls = 4` exact), append `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `161 → 162`), register provider `cognition-genomic-recycling-sources` (`providers: 63 → 64`), enforce **Validator Pass `4bg`** (`5` mechanical guards + `6` negative unit tests in `packages/cli/test/pipeline.test.ts`), author the SQLite-anchored Ring 3C audit monograph `content/cognition/genomic-bottleneck-and-neuronal-recycling.md`, and append **Paper X Finding `#91`** (`find-genomic-bottleneck-neuronal-recycling-and-plasticity-bounds-2026`, the repository's **first `falsified_myth` entry** among `91` findings, citing strictly all `40/40` `src-p803-*` IDs with zero cross-phase bleed).

**`ROADMAP.md` Completion Gate**: Rigorously test the "evolutionary pre-training passed through genetics" thesis against Zador's Genomic Bottleneck (`~750 MB` DNA wiring priors vs. `~10^14` synapses), evolutionary timelines (`~500M yr` vertebrate vision vs. `~100k–300k yr` speech vs. `~5,300 yr` Sumerian/Egyptian writing), and Dehaene's Neuronal Recycling hypothesis — steelmanning developmental wiring, infant statistical learning, and cross-modal cortical plasticity counter-evidence.

---

## Locked Decisions From `grill.md`
- **`P8.03-Q1` (Scope Boundary & Locked 59-Table Manifest)**: Keep `DATASET_MANIFEST.length === 59`, `data/cognition/brain-subsystems.yaml` (`12`), `data/cognition/human-ai-bandwidth.jsonl` (`29`; `cognitive_prosthetic_rct` + `effect_pct` reserved for `P8.04`), `data/synthesis/mechanisms.yaml` (`8`; `mech-evolutionary-recency-inverse-moravec-prosthetic` reserved for `P8.05`), `data/registries/blockers.yaml` (`13`), and `packages/cli/src/db-builder.ts` (`68` SQL / `69` JSON views; `pipeline.test.ts:143` = `69`) byte-untouched.
- **`P8.03-Q2` (Zero-Auth Adapter `#59` `cognition-genomic-recycling.ts`)**: Register Adapter `#59` (`id: 'cognition-genomic-recycling'`, `providerId: 'cognition-genomic-recycling-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`) in `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, and `data/registries/providers.yaml` (`63 → 64`, preserving YAML comments). Fetch & SHA-256-cache `40` DOI-verified non-colliding `src-p803-*` OpenAlex CC0 works (`>= '1900-01-01'` historical date floor, `dup_urls = 4` exact), append `1` PRISMA `paper_8` log (`161 → 162`), and lock `0`-diff offline replay in `packages/pipeline/test/cognition-genomic-recycling.test.ts`.
- **`P8.03-Q3` (Information-Theoretic Genomic Bottleneck & 3-Timescale Audit)**: Quantify `Nurk 2022` raw DNA (`763.8 MB` decimal / `728.4 MiB`), `Rands 2014` (`62.6 MB`), `Christmas 2023` Zoonomia (`25.2–81.7 MB`), and exons (`11.5 MB`) vs. mature connectome (`Pakkenberg 2003` `1.5×10^14` / `Tang 2001` `1.64×10^14` synapses × `Bartol 2015` `4.7 bits/synapse` = `88.1–96.3 TB` weights, `656.3 TB` incl. `~35 bits/synapse` sparse graph addressing) → `1.15×10^5×–8.59×10^5×` vs. raw DNA and `1.08×10^6×–2.60×10^7×` vs. Zoonomia; contrast live silicon checkpoints (`Llama-3.1-405B` `405–810 GB` = `530×–1,061×` raw / `4,956×–32,138×` Zoonomia; `DeepSeek-V3/R1` `671 GB` FP8 = `879×` raw) and `analyze:ring1a` (`2026` `50T` tokens = `500,000×` vs. `100M` childhood words at `232.67 MW` = `11,633,500×` brain `20 W`); decompose `v_brain_subsystems` into 3 timescales (Ancient Genomic Scaffolds `8/12`, Gene–Culture Coevolution `2/12`, Cultural Neuronal Recycling `2/12`); correct the linguistic denominator via `Gilkerson 2017` LENA + `~10^15` raw multimodal sensory bits (`Frank 2023`).
- **`P8.03-Q4` (Five-Pillar Steelmanned Counter-Evidence & Falsification)**: Cover (1) developmental wiring & spontaneous prenatal retinal waves (`Sperry 1963`, `Hubel & Wiesel 1970`, `Meister 1991`, `Ackman 2012`, `Arcaro 2017`), (2) pluripotent cross-modal cortical plasticity vs. pre-reading white-matter connectivity (`von Melchner 2000`, `Sadato 1996`, `Bedny 2011/2017`, `Merabet 2008` vs. `Saygin 2016`), (3) Core Knowledge vs. infant statistical learning & developmental ML (`Spelke & Kinzler 2007`, `Lake 2017` vs. `Saffran 1996`, `Frank 2023`, `Orhan 2020`, `BabyLM 2023/2024`, `Vong 2024` `SAYCam` `61` h headcam), (4) Holocene single-locus sweeps (`Laland 2010`, `Richerson 2010`, `Boyd 2011`, `Tishkoff 2007` `LCT`) + **explicit `FOXP2` recent-sweep refutation (`Atkinson et al. 2018` *Cell*)**, and (5) bidirectional falsification criteria.
- **`P8.03-Q5` (Isolation, Finding `#91` `falsified_myth`, Pass `4bg` & Handoffs)**: Append Paper X Finding `#91` (`find-genomic-bottleneck-neuronal-recycling-and-plasticity-bounds-2026`, `step_id: 'P8.03'`, `finding_kind: 'falsified_myth'`, `90 → 91`) isolated strictly to all `40/40` `src-p803-*` IDs (`0` cross-phase bleed, `0` unlinked Wave 2 digests); enforce Pass `4bg` (`5` guards + `6` negative unit tests); include explicit `P8.05` and `P9.02` handoff sections; update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P8.03` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Cite strictly peer-reviewed neuroscience, genomics, connectomics, archaeology, evolutionary biology, and developmental ML; carry explicit `low / mid / high` uncertainty bounds; ban pop-neuroscience myths (`left-brain/right-brain`, `triune brain`, `reptilian brain`, `10% of the brain`, `phrenology`) and explicitly correct the outdated `FOXP2` recent-selection sweep myth via `Atkinson et al. (2018)`.
  - **SPDX Snapshot Allowlist**: Emit `storage_mode: 'metadata_only'` (`local_path: null`) for all `40` `src-p803-*` OpenAlex CC0 works (Wave 2 `phase8-cards.ts` generates isolated digests/open-cards).
  - **Zero WAF/Paywall Bypass & Zero Synthetic SHAs**: Fetch exclusively `https://api.openalex.org/works/W...` JSON responses (`CC0-1.0`); compute SHA-256 strictly over raw cached HTTP bytes.
  - **Write Policy (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Live OpenAlex & Repo Quirks**:
  1. **Two Verified DOI-Collision Traps (Caught During Tick 1 Pre-Scan — DO NOT REINTRODUCE)**:
     - `10.1038/s41467-024-50828-6` resolves to an unrelated *cyanobacterial research survey* — real Shuvaev, Lachi, Koulakov & Zador (2024) *PNAS* paper is **`10.1073/pnas.2409160121` (`W4402478613`)**.
     - `10.1038/s41467-020-16944-9` resolves to a *lupus biomarker erratum* — real Barabási & Barabási (2020) *Neuron* paper is **`10.1016/j.neuron.2019.10.031` (`W2991351351`)**.
  2. **Zero Collisions Across All `40` Candidates**: Live pre-scan verified `0` ID, `canonical_url`, and DOI/semantic collisions against all `2,460` canonical `sources.jsonl` rows (`dup_urls = 4` exact unchanged).
  3. **Reuse Without Redundancy**: `P8.01` already owns `src-p801-zador-2019`, `src-p801-dehaene-cohen-2007`, `src-p801-dehaene-2010`, `src-p801-amalric-dehaene-2016`, `src-p801-lamb-2007`, `src-p801-cisek-2019`, `src-p801-arcaro-2017`, `src-p801-bedny-2011`, `src-p801-saffran-1996`, `src-p801-zheng-meister-2024`, `src-p801-koch-2006`, `src-p801-coupe-2019`, `src-p801-brysbaert-2019`, and `src-p801-fedorenko-2024-nat`. Cross-reference them in monograph prose **without duplicating their URLs in `sources.jsonl` or placing them in Finding `#91`'s `source_ids`**.
  4. **Cross-Phase Card Adapter Isolation**: `ring1b-cards.ts:425` indexes `synthesis_findings.source_ids` globally — restricting Finding `#91`'s `source_ids` strictly to `src-p803-*` guarantees exact `0`-diff offline replay across all `58` existing adapters.
  5. **Historical Pre-2017 Publication-Date Floor**: Validate `rawDate >= '1900-01-01' && rawDate <= fetchedAt.slice(0, 10)` to preserve `Sperry (1963)`, `Hubel & Wiesel (1970)`, `Schmandt-Besserat (1978)`, `Meister (1991)`, and `Sadato (1996)`.
  6. **OpenAlex Exact `40`-Work Arithmetic**: Sum of live pre-scan `cited_by_count` = **`37,450`** (mean `936.3`). Re-query exact live values from SQLite in Tick 2 Stage 3 before writing final monograph prose so zero drift occurs if OpenAlex updates counts between ticks.
- **YAML / Canonical Preservation**: Preserve YAML comments in `data/registries/providers.yaml`; zero edits to `data/cognition/brain-subsystems.yaml`, `data/cognition/human-ai-bandwidth.jsonl`, `data/observations/pricing-perf.jsonl`, `data/synthesis/mechanisms.yaml`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#59`, Registry & Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/cognition-genomic-recycling.ts`
- Adapter metadata: `id: 'cognition-genomic-recycling'`, `providerId: 'cognition-genomic-recycling-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.8 (mailto:research@example.org)'`, raw cache under `.cache/raw/cognition-genomic-recycling/<YYYY-MM-DD>/`.
- Export pure helpers matching `cognition-subsystems.ts`: `COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS`, `parseOpenAlexGenomicWork`, `buildCognitionGenomicRecyclingAdapter`, `cognitionGenomicRecyclingAdapter`.
- Fetch & SHA-256-cache **`40` live-verified DOI-locked OpenAlex CC0 works** (`1963–2024`, **`37,450` cumulative cites**):

| # | `source_id` | OpenAlex ID | Expected DOI | `published_at` | Cites | Thematic Pillar |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | `src-p803-nurk-2022` | `W4220999759` | `10.1126/science.abj6987` | `2022-03-31` | `3,745` | Genomic Bottleneck & Connectome |
| 2 | `src-p803-rands-2014` | `W2074998721` | `10.1371/journal.pgen.1004525` | `2014-07-24` | `299` | Genomic Bottleneck & Connectome |
| 3 | `src-p803-christmas-2023` | `W4367173653` | `10.1126/science.abn3943` | `2023-04-27` | `324` | Genomic Bottleneck & Connectome |
| 4 | `src-p803-azevedo-2009` | `W2147270524` | `10.1002/cne.21974` | `2009-02-18` | `3,432` | Genomic Bottleneck & Connectome |
| 5 | `src-p803-tang-2001` | `W2104073505` | `10.1002/syn.1083` | `2001-06-14` | `250` | Genomic Bottleneck & Connectome |
| 6 | `src-p803-pakkenberg-2003` | `W2003837387` | `10.1016/s0531-5565(02)00151-1` | `2003-01-01` | `611` | Genomic Bottleneck & Connectome |
| 7 | `src-p803-bartol-2015` | `W2195210638` | `10.7554/elife.10778` | `2015-11-30` | `398` | Genomic Bottleneck & Connectome |
| 8 | `src-p803-shuvaev-2024` | `W4402478613` | `10.1073/pnas.2409160121` | `2024-09-12` | `101` | Genomic Bottleneck & Connectome |
| 9 | `src-p803-barabasi-2020` | `W2991351351` | `10.1016/j.neuron.2019.10.031` | `2019-12-02` | `84` | Genomic Bottleneck & Connectome |
| 10 | `src-p803-siletti-2023` | `W4387568450` | `10.1126/science.add7046` | `2023-10-12` | `1,039` | Genomic Bottleneck & Connectome |
| 11 | `src-p803-dehaene-cohen-2011` | `W2097076392` | `10.1016/j.tics.2011.04.003` | `2011-05-22` | `1,708` | Writing Origins & Neuronal Recycling |
| 12 | `src-p803-dehaene-2015` | `W2026573083` | `10.1038/nrn3924` | `2015-03-18` | `899` | Writing Origins & Neuronal Recycling |
| 13 | `src-p803-changizi-2006` | `W2109688704` | `10.1086/502806` | `2006-04-19` | `225` | Writing Origins & Neuronal Recycling |
| 14 | `src-p803-saygin-2016` | `W2509365953` | `10.1038/nn.4354` | `2016-08-08` | `440` | Writing Origins & Neuronal Recycling |
| 15 | `src-p803-schmandt-besserat-1978` | `W2022777327` | `10.1038/scientificamerican0678-50` | `1978-06-01` | `223` | Writing Origins & Neuronal Recycling |
| 16 | `src-p803-overmann-2016` | `W2333603216` | `10.1017/s0959774316000019` | `2016-04-06` | `120` | Writing Origins & Neuronal Recycling |
| 17 | `src-p803-regulski-2016` | `W2483605053` | `10.1093/oxfordhb/9780199935413.013.61` | `2016-05-02` | `32` | Writing Origins & Neuronal Recycling |
| 18 | `src-p803-morin-2023` | `W4306691037` | `10.1017/s0140525x22002801` | `2022-10-18` | `26` | Writing Origins & Neuronal Recycling |
| 19 | `src-p803-dediu-levinson-2013` | `W2115969311` | `10.3389/fpsyg.2013.00397` | `2013-01-01` | `472` | Gene–Culture Coevolution & `FOXP2` |
| 20 | `src-p803-laland-2010` | `W2061672417` | `10.1038/nrg2734` | `2010-01-18` | `1,075` | Gene–Culture Coevolution & `FOXP2` |
| 21 | `src-p803-richerson-2010` | `W2012878790` | `10.1073/pnas.0914631107` | `2010-05-05` | `458` | Gene–Culture Coevolution & `FOXP2` |
| 22 | `src-p803-boyd-2011` | `W2074028900` | `10.1073/pnas.1100290108` | `2011-06-20` | `1,626` | Gene–Culture Coevolution & `FOXP2` |
| 23 | `src-p803-tishkoff-2007` | `W2156918287` | `10.1038/ng1946` | `2006-12-10` | `1,792` | Gene–Culture Coevolution & `FOXP2` |
| 24 | `src-p803-atkinson-2018` | `W2887556343` | `10.1016/j.cell.2018.06.048` | `2018-08-02` | `171` | Gene–Culture Coevolution & `FOXP2` |
| 25 | `src-p803-sperry-1963` | `W1980094138` | `10.1073/pnas.50.4.703` | `1963-10-01` | `2,235` | Developmental Wiring & Plasticity |
| 26 | `src-p803-hubel-wiesel-1970` | `W2104220712` | `10.1113/jphysiol.1970.sp009022` | `1970-02-01` | `3,434` | Developmental Wiring & Plasticity |
| 27 | `src-p803-meister-1991` | `W2069306062` | `10.1126/science.2035024` | `1991-05-17` | `1,226` | Developmental Wiring & Plasticity |
| 28 | `src-p803-ackman-2012` | `W2050215536` | `10.1038/nature11529` | `2012-10-10` | `582` | Developmental Wiring & Plasticity |
| 29 | `src-p803-von-melchner-2000` | `W2028133852` | `10.1038/35009102` | `2000-04-01` | `444` | Developmental Wiring & Plasticity |
| 30 | `src-p803-sadato-1996` | `W2046254084` | `10.1038/380526a0` | `1996-04-01` | `1,528` | Developmental Wiring & Plasticity |
| 31 | `src-p803-bedny-2017` | `W2747363612` | `10.1016/j.tics.2017.06.003` | `2017-08-16` | `227` | Developmental Wiring & Plasticity |
| 32 | `src-p803-merabet-2008` | `W2091475867` | `10.1371/journal.pone.0003046` | `2008-08-27` | `339` | Developmental Wiring & Plasticity |
| 33 | `src-p803-spelke-2007` | `W4251009746` | `10.1111/j.1467-7687.2007.00569.x` | `2006-12-20` | `1,927` | Core Knowledge, LENA & Dev ML |
| 34 | `src-p803-lake-2017` | `W2328078142` | `10.1017/s0140525x16001837` | `2016-11-24` | `4,266` | Core Knowledge, LENA & Dev ML |
| 35 | `src-p803-gilkerson-2017` | `W2605959375` | `10.1044/2016_ajslp-15-0169` | `2017-04-18` | `663` | Core Knowledge, LENA & Dev ML |
| 36 | `src-p803-orhan-2020` | `W3106515038` | `10.48550/arxiv.2007.16189` | `2020-07-31` | `146` | Core Knowledge, LENA & Dev ML |
| 37 | `src-p803-frank-2023` | `W4386333952` | `10.1016/j.tics.2023.08.007` | `2023-08-31` | `171` | Core Knowledge, LENA & Dev ML |
| 38 | `src-p803-warstadt-2023` | `W4389519222` | `10.18653/v1/2023.conll-babylm.1` | `2023-01-01` | `406` | Core Knowledge, LENA & Dev ML |
| 39 | `src-p803-vong-2024` | `W4391428296` | `10.1126/science.adi1374` | `2024-02-01` | `193` | Core Knowledge, LENA & Dev ML |
| 40 | `src-p803-hu-2024-babylm2` | `W4405174095` | `10.48550/arxiv.2412.05149` | `2024-12-06` | `113` | Core Knowledge, LENA & Dev ML |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `databasesQueried: ['openalex', 'cognition-genomic-recycling-sources']`, `n_identified = 40`, `n_screened = 40`, `n_included = 40`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `cognitionGenomicRecyclingAdapter` as Adapter **`#59`** in `ADAPTER_REGISTRY`.
- Add `'cognition-genomic-recycling-sources': { minIntervalMs: 120, maxConcurrent: 4 }` and `'cognition-genomic-recycling': { minIntervalMs: 120, maxConcurrent: 4 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/cognition-genomic-recycling.test.ts`
- Deterministic tests covering: (1) OpenAlex parser `expectedDoi` mismatch rejection, (2) `>= '1900-01-01'` historical publication-date preservation (`1963`, `1970`, `1978`, `1991`, `1996`), (3) exact `40` unique `src-p803-*` specs and DOIs (verifying neither trap DOI appears), (4) `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and (5) `0`-diff / `0`-conflict offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validator Pass `4bg` & Negative Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bg`** after Pass `4bf` (`5` mechanical guards gated on `p4bgSources.length > 0 || p4bgFindings.length > 0`):
  1. **`src-p803-*` Provenance & Uniqueness Lock**: `>= 40` `src-p803-*` sources; zero duplicate `canonical_url`s across `sources`; zero bare-root URLs; lowercase 64-hex SHA-256; zero repeated-char or synthetic `JSON.stringify` metadata SHA-256; `100%` of `src-p803-*` IDs cited in `P8.03` `synthesis_findings` (`0` unreferenced).
  2. **Paper X Finding `#91` (`P8.03`) Isolation & `falsified_myth` Completeness**: At least `1` `synthesis_findings` row with `step_id === 'P8.03'`; `source_ids` contain strictly `src-p803-*` (`0` cross-phase bleed); non-null `baseline_or_prior_refuted` (`>= 20` chars), `counter_evidence_and_limits` (`>= 120` chars), `falsification_trigger` (`>= 80` chars); anti-pop-science myth regex ban across `title`, `headline_claim`, `quantitative_effect_summary`, `baseline_or_prior_refuted`, and `counter_evidence_and_limits`.
  3. **Monograph Dossier Existence, Encoding, Hygiene & Structural Anchors**: `content/cognition/genomic-bottleneck-and-neuronal-recycling.md` exists, `>= 6,000` bytes, zero `file://` URIs, zero `U+FFFD`, zero disallowed control chars, zero bash-`$`-corrupted magnitude tokens, and contains required section anchors (`Genomic Bottleneck`, `Neuronal Recycling`, `Counter-Evidence`, `Falsification`).
  4. **Prerequisite Non-Regression Guard**: Confirm `brain_subsystems.length >= 12` and `human_ai_bandwidth.length >= 29` remain populated and untouched.
  5. **Zero Unreported Synthetic Drift**: Confirm `p4bgSources` use `storage_mode: 'metadata_only'` (or valid `full_markdown_snapshot` SPDX allowlist in Wave 2+ so Pass `4bg` stays backward-safe after `phase8-cards.ts` runs).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(69)` unchanged (`db-builder.ts` untouched).
- Add **`6` Pass `4bg` negative unit tests**: (a) unreferenced `src-p803-*` source (`0` citations in `P8.03` finding), (b) non-`src-p803-*` bleed inside `P8.03` Finding `#91`, (c) missing/null `baseline_or_prior_refuted` on `P8.03` finding, (d) banned pop-neuroscience myth phrase in `P8.03` finding, (e) short `counter_evidence_and_limits` (`< 120` chars), and (f) missing/short dossier or `file://` URI inside `content/cognition/genomic-bottleneck-and-neuronal-recycling.md`.

---

### Component 3 — Canonical Data, Monograph & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `cognition-genomic-recycling-sources` (`ring: '3C'`, `tier: A4`, `auth_mode: none`, `license_spdx: 'CC0-1.0'`, `canonical_targets: ['sources']`), preserving all YAML comments (`63 → 64`).

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync cognition-genomic-recycling && bun run merge <run-id> --apply` (expected: `sources: 2,460 → 2,500` with `dup_urls = 4` exact, `prisma_logs: 161 → 162`). Leave `brain-subsystems.yaml` (`12`), `human-ai-bandwidth.jsonl` (`29`), and `pricing-perf.jsonl` (`2,893`) untouched.

#### [NEW] `content/cognition/genomic-bottleneck-and-neuronal-recycling.md`
- SQLite-anchored Ring 3C audit monograph (`8` structured sections):
  1. **Executive Audit Verdict**: Exact `falsified_myth` verdict distinguishing the false "DNA = pretrained synaptic weight table / recent `FOXP2` language sweep" caricature from the supported "low-Kolmogorov-complexity generative wiring program + activity-dependent calibration + cultural neuronal recycling" framework.
  2. **Information-Theoretic Genomic Bottleneck Accounting Table**: `Nurk 2022` raw haploid genome (`763.8 MB` decimal / `728.4 MiB`), `Rands 2014` (`62.6 MB`), `Christmas 2023` Zoonomia (`25.2–81.7 MB`), exons (`11.5 MB`) vs. mature connectome (`Azevedo 2009`, `Pakkenberg 2003`, `Tang 2001`, `Bartol 2015`: `88.1–96.3 TB` weights, `656.3 TB` incl. sparse graph addressing) → `1.15×10^5×–8.59×10^5×` (raw) / `1.08×10^6×–2.60×10^7×` (Zoonomia), paired live against SQLite model checkpoints (`Llama-3.1-405B`, `DeepSeek-V3/R1`) and `analyze:ring1a` `biologicalBaseline` (`50T` tokens = `500,000×` vs. `100M`, `232.67 MW` = `11,633,500×` brain `20 W`).
  3. **Three-Timescale Evolutionary Regime Table**: Live join summary of `v_brain_subsystems` (`12` subsystems, `5.02` orders) and `v_human_ai_bandwidth` (`29` rows) across Ancient Genomic Scaffolds (`520M–55M yr`, `8/12`), Gene–Culture Coevolution (`100k–1.5M yr`, `2/12`), and Cultural Neuronal Recycling (`~5,300 yr`, `~210` gen, `<150 yr` mass literacy `~6` gen, `2/12`).
  4. **Cultural Neuronal Recycling & Script Selection Audit**: Uruk IV cuneiform (`Schmandt-Besserat 1978`, `Overmann 2016`), Abydos Tomb U-j Egyptian (`Regulski 2016`), `Dehaene & Cohen (2007/2011)`, `Dehaene (2010/2015)`, `Changizi (2006)`, `Morin (2023)`, and `Saygin (2016)` pre-reading VWFA connectivity; explicit LENA (`Gilkerson 2017`) + `~10^15`-bit multimodal exposure denominator correction (`Frank 2023`).
  5. **Five-Pillar Steelmanned Counter-Evidence**: (a) Developmental wiring & prenatal retinal waves (`Sperry 1963`, `Hubel & Wiesel 1970`, `Meister 1991`, `Ackman 2012`, `Arcaro 2017`); (b) Pluripotent cross-modal cortical plasticity (`von Melchner 2000`, `Sadato 1996`, `Bedny 2011/2017`, `Merabet 2008`) vs. structural white-matter constraints (`Saygin 2016`); (c) Core Knowledge (`Spelke & Kinzler 2007`, `Lake 2017`) vs. infant statistical learning (`Saffran 1996`) & `BabyLM` (`Warstadt 2023`, `Hu 2024`) / `SAYCam` (`Orhan 2020`, `Vong 2024` `61` h headcam); (d) Holocene single-locus sweeps (`Laland 2010`, `Richerson 2010`, `Boyd 2011`, `Tishkoff 2007` `LCT`) vs. polygenic cortical constraints & **`FOXP2` recent-sweep refutation (`Atkinson 2018` *Cell*)**; (e) Methodological limits & nested phylogenetic layering (`Lamb 2007`).
  6. **Bidirectional Falsification Matrix**: Concrete thresholds capable of refuting both the Genomic-Bottleneck / Neuronal-Recycling thesis and the Pluripotent / Pure-Learning counter-thesis.
  7. **OpenAlex `40/40` Citation Triangulation Summary**: Exact live SQLite cumulative/mean/top-cited summary of `src-p803-*` (noting the two avoided DOI traps).
  8. **Downstream Phase 8 & Phase 9 Handoffs**: Direct inputs to `P8.04` (prosthetic RCTs), **`P8.05`** (Inverse-Moravec Law & `mech-evolutionary-recency-inverse-moravec-prosthetic`), and **`P9.02`** (Performative Niche Construction & Intergenerational Policy Inheritance, whose `Depends On` requires `P8.03`).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper X Finding `#91`**: `find-genomic-bottleneck-neuronal-recycling-and-plasticity-bounds-2026` (`step_id: 'P8.03'`, **`finding_kind: 'falsified_myth'`**, `rings: ['3C', '1A', '2B', '3D']`, `paper_ids: ['paper_8', 'paper_1', 'paper_6', 'paper_9', 'paper_10']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic', 'mech-performative-niche-construction-power-ess']`, `linked_blocker_ids: ['blk/continual-online-learning', 'blk/physical-wetlab-latency']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves']`, citing strictly all `40/40` `src-p803-*`).
- Update `ATTRIBUTION.md` with `cognition-genomic-recycling-sources` (OpenAlex CC0).
- Record `P8.03` quirks (Adapter `#59`, Pass `4bg`, two avoided DOI traps, first `falsified_myth` finding `#91`, `FOXP2` refutation) in `AGENTS.md` §6 and refresh row counts (`sources: 2,500`, `prisma_logs: 162`, `synthesis_findings: 91`, `providers: 64`).
- Mark **`P8.03`** as `[x]` with date (`2026-12-29`) and concise empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS p803_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt, SUM(citation_count) AS total_cites, ROUND(AVG(citation_count), 1) AS mean_cites, MIN(published_at) AS min_pub, MAX(published_at) AS max_pub FROM sources WHERE source_id LIKE 'src-p803-%';"` *(expect `40, 40, 40`, `~37,450`, `1963-10-01..2024-12-06`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT finding_kind, COUNT(*) AS cnt FROM synthesis_findings GROUP BY finding_kind;"` *(expect `falsified_myth: 1`, total `91`)*
   - `bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `162`)*
   - `bun run query "SELECT id, name, params_total_b FROM models WHERE id IN ('meta-ai/llama-3.1-405b','deepseek/deepseek-v3','deepseek/deepseek-r1') ORDER BY id;"` *(anchor live silicon checkpoint byte sizes in monograph)*
   - `bun run query "SELECT evolutionary_origin_bucket, COUNT(*) AS n, SUM(CASE WHEN moravec_advantage_polarity='human_dominant' THEN 1 ELSE 0 END) AS hum, SUM(CASE WHEN moravec_advantage_polarity='mixed_transitional' THEN 1 ELSE 0 END) AS mix, SUM(CASE WHEN moravec_advantage_polarity='silicon_dominant' THEN 1 ELSE 0 END) AS sil FROM v_brain_subsystems GROUP BY evolutionary_origin_bucket ORDER BY MIN(evolutionary_bucket_order);"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-verify every OpenAlex DOI, publication date, and citation count directly from cached raw JSON bytes and inspect the live `FOXP2` / `BabyLM` / `SAYCam` / `Zoonomia` / `T2T` findings against monograph claims.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/pipeline/test/cognition-genomic-recycling.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync cognition-genomic-recycling --offline --dry-run && bun run sync cognition-subsystems --offline --dry-run && bun run sync cognition-bandwidth --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all `8` adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bg`, `build:db` w/ `68` SQL / `69` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P8.03): audit genomic bottleneck, neuronal recycling, and 40 CC0 primaries" --branch auto/phases-4-8 --mode implement --unit phase_8_step_03 --step P8.03 --json`
