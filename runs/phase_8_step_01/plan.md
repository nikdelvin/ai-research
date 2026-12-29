# Implementation Plan — `P8.01` (Register Biological Modular Neural Subsystems & Evolutionary Timeline (`brain-subsystems.yaml`))

## Goal Description
Build and execute zero-auth Adapter **#57** (`packages/pipeline/src/adapters/cognition-subsystems.ts`) to populate `data/cognition/brain-subsystems.yaml` with **`12`** peer-reviewed biological neural subsystems spanning **`11/11`** `BrainSubsystemModalitySchema` domains, **`5/5`** `EvolutionaryOriginBucketSchema` buckets, **`4/4`** `GenomicPriorSplitSchema` splits, and **`3/3`** `MoravecAdvantagePolaritySchema` polarities (`6` `human_dominant`, `3` `mixed_transitional`, `3` `silicon_dominant`), grounded in **`36`** live-verified OpenAlex CC0 primary papers (`src-p801-*`, `0` URL collisions so `dup_urls = 4` remains exact, `36/36` linked with `0` unreferenced sources). Extend `DataProviderSchema.ring` (`packages/schema/src/core.ts:61`) additively with `'3C'` and `'3D'` (keeping `DATASET_MANIFEST.length === 59` locked), append SQLite View **`#67 v_brain_subsystems`** (`66 → 67` SQL views / `67 → 68` JSON exports), enforce neurobiological precision and anti-pop-science invariants via Validator **Pass `4be`**, append `1` `PrismaScreeningLog` (`paper_id: "paper_8"`, `159 → 160`), author the SQLite-anchored monograph `content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md`, and append **Paper X Finding #89** (`find-modular-brain-evolutionary-recency-gradient-2026`).

**`ROADMAP.md` Completion Gate**: Populate ~10–14 primary-cited biological neural subsystems (visual object/face/FFA & intuitive physics, auditory spatial localization, somatosensory 3D body schema, inner-ear vestibular gyroscope, chemosensors, affective threat salience, Broca/Wernicke spoken language, Dehaene's recycled VWFA reading, inner speech vs. nonverbal/anendophonia thought) with evolutionary onset uncertainty bands (`low`/`mid`/`high`), genomic-prior vs. lifetime-learning splits, latencies (`ms`), metabolic power shares, closest AI architectural analogs, Moravec polarity, and cortical-plasticity counter-evidence.

---

## Locked Decisions From `grill.md`
- **`P8.01-Q1` (12-Subsystem Taxonomy & `DataProviderSchema.ring` Extension)**: Keep `DATASET_MANIFEST.length === 59` and `BrainSubsystemSpecSchema` `.strict()` unchanged; extend `DataProviderSchema.ring` (`packages/schema/src/core.ts:61`) additively with `'3C'` and `'3D'`; populate `12` subsystems covering `11/11` modalities, `5/5` evolutionary buckets, `4/4` genomic splits, and `3/3` Moravec polarities (`6` `human_dominant`, `3` `mixed_transitional`, `3` `silicon_dominant`), splitting `nonverbal_spatial_conceptual_thought` into `sub-hippocampal-spatial-map` (`mammalian_200myr`, `human_dominant`) vs. `sub-symbolic-formal-math-reasoning` (`cultural_self_evolution_lt10kyr`, `silicon_dominant`).
- **`P8.01-Q2` (Zero-Auth Adapter #57 `cognition-subsystems.ts`)**: Build zero-auth `cognition-subsystems.ts` (`providerId: 'cognition-subsystems-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`) replicating `robotics-econometrics.ts` over `36` live-verified OpenAlex CC0 Work JSONs (`0` collisions against existing `2,394` URLs, `dup_urls = 4` exact, real lowercase 64-hex SHA-256, `expectedDoi` check, `rawDate >= '1900-01-01'` floor, `storage_mode: 'metadata_only'`, `36/36` referenced in `brain_subsystems`, `1` PRISMA `paper_8` log `159 → 160`, `0`-diff offline replay test).
- **`P8.01-Q3` (Single-Level Bandwidth & Non-Additive Metabolic Shares)**: `effective_bandwidth_bits_per_sec_est` records strictly behavioral/functional cortical output channel capacity in `bits/s` (`<= 1,000 bits/s` cap in Pass `4be`; `6/12` populated: `15`, `35`, `39.15`, `40`, `10`, `10`; `6/12` honest `null`; peripheral nerve rates `~10^7–10^9 bits/s` documented in prose only and queued for `P8.02`). `metabolic_power_share_pct_est` records non-additive overlapping literature-grounded estimates (`6/12` populated: `18%`, `12%`, `8%`, `6%`, `5%`, `4%`; `6/12` honest `null`; never summed to `100%`).
- **`P8.01-Q4` (Neurobiological Precision, Anti-Pop-Science & Terminology)**: Enforce non-zero onset uncertainty bands (`low < mid < high`) consistent with `evolutionary_origin_bucket`; `>= 80`-char `plasticity_and_counter_evidence_notes` citing primary disconfirming/nuancing studies (`Arcaro 2017`, `Bedny 2011`, `Saffran 1996`, `Pessoa & Adolphs 2010`, `Gerkin & Castro 2015`, `Nedergaard & Lupyan 2024` *anendophasia* [noting `ROADMAP.md` spelling *anendophonia* once in prose for FTS5 discoverability], `Fedorenko 2024`); mechanical pop-neuroscience myth ban in Pass `4be`; keep `human-ai-bandwidth.jsonl` (`0` rows) untouched until `P8.02` and `mechanisms.yaml` untouched until `P8.05`/W3.
- **`P8.01-Q5` (Phase 2–7 Isolation, View `#67`, Pass `4be`, Monograph & Finding #89)**: Isolate ALL `brain_subsystems` rows and Finding #89 (`find-modular-brain-evolutionary-recency-gradient-2026`, `step_id: 'P8.01'`) strictly to `src-p801-*` `source_ids` (zero Phase 2–7 bleed); append SQLite View `#67 v_brain_subsystems` (`66 → 67` SQL views / `67 → 68` JSON exports; `pipeline.test.ts:143` `67 → 68`); append Validator **Pass `4be`** (`5` guards + negative tests); author `content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md`; update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P8.01` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Every subsystem cites peer-reviewed neuroscience via OpenAlex CC0, preserves explicit onset/latency uncertainty intervals, documents nested phylogenetic layering and cortical-plasticity counter-evidence, and excludes pop-neuroscience myths (`left-brain/right-brain`, `triune brain`, `reptilian brain`, `10% of the brain`, `phrenology`).
  - **SPDX Snapshot Allowlist**: Use `storage_mode: "metadata_only"` (`local_path: null`) for all `36` `src-p801-*` OpenAlex CC0 JSON metadata records in `P8.01` (Wave 2 `phase8-cards.ts` generates isolated digests).
  - **WAF / Paywall Non-Bypass**: Query OpenAlex CC0 Work JSONs (`https://api.openalex.org/works/W...`) instead of scraping paywalled/WAF-403 publisher HTML pages. Zero bypasses, zero synthetic SHA-256 hashes.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `brain_subsystems` is `upsert` (line `50`); `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Codebase & Upstream Quirks**:
  1. **`DataProviderSchema.ring` Gap (`packages/schema/src/core.ts:61`)**: Currently `z.enum(['1A', '1B', '2', '2B', '3', '3B', '4', 'X'])` — add `'3C'` and `'3D'` so it matches `RingCodeSchema` (`packages/schema/src/synthesis.ts:4`).
  2. **Pre-2017 Publication Date Floor**: Unlike `robotics-econometrics.ts` (`rawDate >= '2017-01-01'`), seminal neuroscience citations span `1992–2024`; validate `rawDate >= '1900-01-01' && rawDate <= res.fetchedAt.slice(0, 10)`.
  3. **Cross-Phase Card Adapter Isolation**: `ring1b-cards.ts:425` indexes `synthesis_findings.source_ids` globally without step filtering; `phase4-cards.ts:434` excludes `/^P[5-8]\./`; `phase5..7-cards.ts` filter strictly to their own phase prefixes. Isolating `brain_subsystems` and Finding #89 strictly to `src-p801-*` guarantees `0`-diff replays across all `56` existing adapters and preserves `dup_urls = 4` exact.
  4. **Exact Peer-Reviewed Terminology (`anendophasia`)**: `Nedergaard & Lupyan (2024)` defines lack of inner speech as **anendophasia** (cross-reference `ROADMAP.md`'s informal spelling *anendophonia* once in prose for FTS5 discoverability).
  5. **Native `LOG10()` in `bun:sqlite`**: Verified `SELECT ROUND(LOG10(500000000), 4), ROUND(LOG10(5300), 4)` returns `8.699` and `3.7243`.
  6. **Stale `"Paper VIII"` Validator Scope (`validator.ts:11124`)**: Applies strictly to `step_id.startsWith('P7.')` (`p4bdP7Findings`); `P8.01` genuinely belongs to **Paper VIII** (`paper_8`).
- **YAML / Canonical Preservation**: Preserve comments in `data/registries/providers.yaml`; zero edits to `data/cognition/human-ai-bandwidth.jsonl` (`0` rows), `data/synthesis/mechanisms.yaml`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Adapter #57 (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/core.ts`
- Extend `DataProviderSchema.ring` enum (`line 61`) additively: `z.enum(['1A', '1B', '2', '2B', '3', '3B', '3C', '3D', '4', 'X'])`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add `DataProviderSchema` assertions accepting `'3C'` and `'3D'` rings.
- Add `BrainSubsystemSpecSchema` positive and negative assertions (valid row passes; inverted onset `low > mid`, inverted latency `low > high`, and unknown `.strict()` key reject) and confirm `DATASET_MANIFEST.length === 59`.

#### [NEW] `packages/pipeline/src/adapters/cognition-subsystems.ts`
- Adapter metadata: `id: 'cognition-subsystems'`, `providerId: 'cognition-subsystems-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.8 (mailto:research@example.org)'`, raw cache under `.cache/raw/cognition-subsystems/<YYYY-MM-DD>/`.
- Export pure helpers for unit testing: `COGNITION_SUBSYSTEMS_SOURCE_SPECS`, `parseOpenAlexCognitionWork`, `buildBrainSubsystems`, `buildCognitionSubsystemsAdapter`.
- Fetch **`36` live-verified OpenAlex CC0 Work JSONs** (`HTTP 200`, `0` URL collisions vs. all `2,394` existing `sources.jsonl` rows; exact `expectedDoi` match; `rawDate >= '1900-01-01'`; real lowercase 64-hex SHA-256; `citation_count` & `citation_velocity_per_yr`; `storage_mode: 'metadata_only'`):

| # | `source_id` | OpenAlex ID | Expected DOI | `published_at` |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `src-p801-zador-2019` | `W2969343193` | `10.1038/s41467-019-11786-6` | `2019-08-21` |
| 2 | `src-p801-dehaene-cohen-2007` | `W2114174117` | `10.1016/j.neuron.2007.10.004` | `2007-10-01` |
| 3 | `src-p801-dehaene-2010` | `W2099857613` | `10.1126/science.1194140` | `2010-11-11` |
| 4 | `src-p801-thorpe-1996` | `W2091845343` | `10.1038/381520a0` | `1996-06-01` |
| 5 | `src-p801-kanwisher-1997` | `W2123341385` | `10.1523/JNEUROSCI.17-11-04302.1997` | `1997-06-01` |
| 6 | `src-p801-dicarlo-2012` | `W2162950292` | `10.1016/j.neuron.2012.01.010` | `2012-02-01` |
| 7 | `src-p801-fischer-2016` | `W2510159359` | `10.1073/pnas.1610344113` | `2016-08-08` |
| 8 | `src-p801-goodale-milner-1992` | `W2082627290` | `10.1016/0166-2236(92)90344-8` | `1992-01-01` |
| 9 | `src-p801-grothe-2010` | `W2109447493` | `10.1152/physrev.00026.2009` | `2010-07-01` |
| 10 | `src-p801-johansson-flanagan-2009` | `W2074936002` | `10.1038/nrn2621` | `2009-04-08` |
| 11 | `src-p801-angelaki-cullen-2008` | `W2103125163` | `10.1146/annurev.neuro.31.060407.125555` | `2008-03-13` |
| 12 | `src-p801-cullen-2012` | `W2041756956` | `10.1016/j.tins.2011.12.001` | `2012-01-13` |
| 13 | `src-p801-bushdid-2014` | `W1969133910` | `10.1126/science.1249168` | `2014-03-20` |
| 14 | `src-p801-gerkin-castro-2015` | `W2243072671` | `10.7554/eLife.08127` | `2015-07-07` |
| 15 | `src-p801-ledoux-2000` | `W2158553737` | `10.1146/annurev.neuro.23.1.155` | `2000-03-01` |
| 16 | `src-p801-pessoa-adolphs-2010` | `W2083433785` | `10.1038/nrn2920` | `2010-10-20` |
| 17 | `src-p801-hickok-poeppel-2007` | `W1965248225` | `10.1038/nrn2113` | `2007-04-13` |
| 18 | `src-p801-fedorenko-2024-nrn` | `W4394752750` | `10.1038/s41583-024-00802-4` | `2024-04-12` |
| 19 | `src-p801-fedorenko-2024-nat` | `W4399803382` | `10.1038/s41586-024-07522-w` | `2024-06-19` |
| 20 | `src-p801-coupe-2019` | `W2971775690` | `10.1126/sciadv.aaw2594` | `2019-09-04` |
| 21 | `src-p801-brysbaert-2019` | `W2966983573` | `10.1016/j.jml.2019.104047` | `2019-08-09` |
| 22 | `src-p801-alderson-day-2015` | `W2168918709` | `10.1037/bul0000021` | `2015-09-01` |
| 23 | `src-p801-nedergaard-lupyan-2024` | `W4396789929` | `10.1177/09567976241243004` | `2024-05-10` |
| 24 | `src-p801-zheng-meister-2024` | `W4405497816` | `10.1016/j.neuron.2024.11.008` | `2024-12-17` |
| 25 | `src-p801-moser-2008` | `W2123213117` | `10.1146/annurev.neuro.31.061307.090723` | `2008-02-19` |
| 26 | `src-p801-amalric-dehaene-2016` | `W2341658315` | `10.1073/pnas.1603205113` | `2016-04-11` |
| 27 | `src-p801-attwell-laughlin-2001` | `W2042422091` | `10.1097/00004647-200110000-00001` | `2001-10-01` |
| 28 | `src-p801-lennie-2003` | `W2075187489` | `10.1016/S0960-9822(03)00135-0` | `2003-03-01` |
| 29 | `src-p801-raichle-gusnard-2002` | `W2101967150` | `10.1073/pnas.172399499` | `2002-07-29` |
| 30 | `src-p801-herculano-houzel-2011` | `W1997267143` | `10.1371/journal.pone.0017514` | `2011-03-01` |
| 31 | `src-p801-bedny-2011` | `W2077487682` | `10.1073/pnas.1014818108` | `2011-02-28` |
| 32 | `src-p801-arcaro-2017` | `W2751657823` | `10.1038/nn.4635` | `2017-09-04` |
| 33 | `src-p801-saffran-1996` | `W1980862600` | `10.1126/science.274.5294.1926` | `1996-12-13` |
| 34 | `src-p801-lamb-2007` | `W1994617186` | `10.1038/nrn2283` | `2007-11-20` |
| 35 | `src-p801-cisek-2019` | `W2949025125` | `10.3758/s13414-019-01760-1` | `2019-06-03` |
| 36 | `src-p801-koch-2006` | `W2067259649` | `10.1016/j.cub.2006.05.056` | `2006-07-01` |

- Emit **`12` canonical `BrainSubsystemSpec` rows** (`36/36` `src-p801-*` linked, `0` unreferenced):

| # | `id` | `modality_domain` | `evolutionary_origin_bucket` | Onset `low / mid / high` (yr) | Genomic Split | Latency (`ms`) | `bits/s` | Power `%` | Polarity | `src-p801-*` Refs |
| :---: | :--- | :--- | :--- | :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| 1 | `sub-vestibular-balance-gyroscope` | `vestibular_balance` | `ancient_vertebrate_500myr` | `420M / 480M / 530M` | `predominantly_genomic_wiring` | `7–20` | `null` | `null` | `human_dominant` | `angelaki-cullen-2008`, `cullen-2012`, `cisek-2019`, `zador-2019` |
| 2 | `sub-chemosensory-olfaction-gustation` | `chemosensory_taste_smell` | `ancient_vertebrate_500myr` | `450M / 520M / 600M` | `predominantly_genomic_wiring` | `150–400` | `null` | `null` | `human_dominant` | `bushdid-2014`, `gerkin-castro-2015`, `cisek-2019`, `zador-2019` |
| 3 | `sub-affective-threat-salience` | `affective_threat_salience` | `ancient_vertebrate_500myr` | `350M / 450M / 520M` | `predominantly_genomic_wiring` | `20–80` | `null` | `null` | `human_dominant` | `ledoux-2000`, `pessoa-adolphs-2010`, `cisek-2019` |
| 4 | `sub-auditory-spatial-acoustic` | `auditory_spatial_acoustic` | `mammalian_200myr` | `160M / 210M / 260M` | `genomic_scaffold_rapid_calibration` | `15–50` | `null` | `5` | `mixed_transitional` | `grothe-2010`, `hickok-poeppel-2007`, `saffran-1996` |
| 5 | `sub-somatosensory-proprioception-hand` | `somatosensory_proprioception` | `mammalian_200myr` | `150M / 200M / 250M` | `genomic_scaffold_rapid_calibration` | `20–60` | `35` | `12` | `human_dominant` | `johansson-flanagan-2009`, `herculano-houzel-2011`, `zador-2019`, `zheng-meister-2024` |
| 6 | `sub-hippocampal-spatial-map` | `nonverbal_spatial_conceptual_thought` | `mammalian_200myr` | `140M / 200M / 260M` | `genomic_scaffold_rapid_calibration` | `80–250` | `null` | `4` | `human_dominant` | `moser-2008`, `cisek-2019`, `raichle-gusnard-2002` |
| 7 | `sub-vision-ventral-object-face` | `vision_object_face` | `primate_60myr` | `40M / 60M / 85M` | `genomic_scaffold_rapid_calibration` | `80–150` | `15` | `18` | `mixed_transitional` | `thorpe-1996`, `kanwisher-1997`, `dicarlo-2012`, `lamb-2007`, `koch-2006`, `arcaro-2017`, `attwell-laughlin-2001`, `lennie-2003` |
| 8 | `sub-vision-dorsal-intuitive-physics` | `vision_intuitive_physics` | `primate_60myr` | `35M / 55M / 80M` | `genomic_scaffold_rapid_calibration` | `50–250` | `null` | `8` | `human_dominant` | `goodale-milner-1992`, `fischer-2016`, `lamb-2007` |
| 9 | `sub-spoken-language-perisylvian` | `spoken_language_production_comprehension` | `hominid_2myr_300kyr` | `100k / 300k / 1.5M` | `gene_culture_coevolution` | `150–400` | `39.15` | `6` | `mixed_transitional` | `hickok-poeppel-2007`, `coupe-2019`, `fedorenko-2024-nrn`, `fedorenko-2024-nat`, `bedny-2011`, `saffran-1996` |
| 10 | `sub-inner-speech-articulatory-loop` | `inner_speech_verbal_thought` | `hominid_2myr_300kyr` | `70k / 200k / 500k` | `gene_culture_coevolution` | `200–600` | `10` | `null` | `silicon_dominant` | `alderson-day-2015`, `nedergaard-lupyan-2024`, `fedorenko-2024-nat`, `zheng-meister-2024` |
| 11 | `sub-written-text-vwfa-reading` | `written_text_recycled_vwfa` | `cultural_self_evolution_lt10kyr` | `5,000 / 5,300 / 5,600` | `cultural_neuronal_recycling` | `170–250` | `40` | `null` | `silicon_dominant` | `dehaene-cohen-2007`, `dehaene-2010`, `brysbaert-2019`, `bedny-2011` |
| 12 | `sub-symbolic-formal-math-reasoning` | `nonverbal_spatial_conceptual_thought` | `cultural_self_evolution_lt10kyr` | `3,500 / 5,000 / 5,500` | `cultural_neuronal_recycling` | `300–1,500` | `10` | `null` | `silicon_dominant` | `amalric-dehaene-2016`, `dehaene-cohen-2007`, `zheng-meister-2024`, `fedorenko-2024-nat` |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `databasesQueried: ['openalex', 'cognition-subsystems-sources']`, exact counts `n_identified = 48`, `n_screened = 48`, `n_included = 48`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `cognitionSubsystemsAdapter` as Adapter **#57** in `ADAPTER_REGISTRY`.
- Add `'cognition-subsystems-sources': { minIntervalMs: 120, maxConcurrent: 4 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/cognition-subsystems.test.ts`
- Deterministic tests covering: (1) OpenAlex parser & `expectedDoi` mismatch rejection, (2) `>= '1900-01-01'` historical publication-date preservation (`1992`, `1996`, `2001`), (3) `12` subsystems covering `11/11` modalities, `5/5` buckets, `4/4` genomic splits, `3/3` polarities, (4) `36/36` zero-orphan `src-p801-*` linkage, (5) `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and (6) `0`-diff / `0`-conflict offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#67 v_brain_subsystems`** (`66 → 67` SQL views / `67 → 68` JSON exports including `summary.json`) exposing all `17` `brain_subsystems` columns plus:
  - `ROUND(LOG10(evolutionary_onset_years_ago_low), 4) AS log10_onset_years_low`
  - `ROUND(LOG10(evolutionary_onset_years_ago_mid), 4) AS log10_onset_years_mid`
  - `ROUND(LOG10(evolutionary_onset_years_ago_high), 4) AS log10_onset_years_high`
  - `ROUND(evolutionary_onset_years_ago_high / evolutionary_onset_years_ago_low, 4) AS onset_uncertainty_ratio`
  - `CASE WHEN processing_latency_ms_low IS NOT NULL AND processing_latency_ms_high IS NOT NULL THEN ROUND((processing_latency_ms_low + processing_latency_ms_high) / 2.0, 2) ELSE NULL END AS processing_latency_ms_mid`
  - `evolutionary_bucket_order` (`1` = `ancient_vertebrate_500myr` … `5` = `cultural_self_evolution_lt10kyr`)
  - `moravec_polarity_score` (`+1` = `human_dominant`, `0` = `mixed_transitional`, `-1` = `silicon_dominant`)
  - `json_array_length(source_ids) AS source_count`
- Zero pooled metabolic sum or cross-unit grand-mean rows.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4be`** after Pass `4bd` enforcing `5` Ring 3C `P8.01` mechanical invariants (gated cleanly so minimal synthetic fixtures stay green):
  1. **Taxonomy Completeness**: `brain_subsystems.length >= 12`; all `11/11` `modality_domain`, `5/5` `evolutionary_origin_bucket`, `4/4` `genomic_prior_vs_lifetime_learning`, and `3/3` `moravec_advantage_polarity` values represented.
  2. **Onset Uncertainty & Bucket Consistency**: `evolutionary_onset_years_ago_low < evolutionary_onset_years_ago_high` (non-zero paleoneurobiological uncertainty width); `mid` strictly inside bucket envelope (`ancient_vertebrate_500myr`: `>= 3e8`, `mammalian_200myr`: `[1e8, 3e8)`, `primate_60myr`: `[2e7, 1e8)`, `hominid_2myr_300kyr`: `[1e5, 2e6)`, `cultural_self_evolution_lt10kyr`: `< 1e4`); `plasticity_and_counter_evidence_notes.trim().length >= 80`.
  3. **Neurobiological Precision, Anti-Pop-Science & Basis Separation**: Case-insensitive ban rejecting `left-brain/right-brain`, `triune brain`, `reptilian brain`, `10% of the brain`, and `phrenology` across prose fields; every non-null `effective_bandwidth_bits_per_sec_est <= 1000` (blocks peripheral `10^7–10^9` nerve-rate splicing); `>= 3` rows carry honest `metabolic_power_share_pct_est: null` (blocks fabricated 100% additive partitions).
  4. **`src-p801-*` Provenance & Zero-Unreferenced Lock**: `>= 36` `src-p801-*` sources; zero duplicate `canonical_url` across `sources`; zero bare-root URLs; lowercase 64-hex SHA-256 (or honest `null` only if non-200); zero synthetic JSON-metadata SHA-256; `100%` of `src-p801-*` IDs cited by at least one `brain_subsystems` row (`0` unreferenced).
  5. **Dossier & Paper X Finding #89 Lock**: `content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md` exists, `>= 2,000` bytes, zero `U+FFFD`/control chars/bash-`$` corruption/local `file://` URIs; Finding `P8.01` present in `synthesis_findings` citing strictly `src-p801-*` `source_ids`, non-empty `counter_evidence_and_limits` and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(67)` → **`68`** (line `143`).
- Assert `v_brain_subsystems.json` exists with `12` rows, `11` modalities, `5` buckets, and expected `log10_onset_years_mid` ordering.
- Add **Pass `4be` negative unit tests** verifying hard-fail rejection of: (a) pop-neuroscience myth phrase (`"triune brain"`), (b) zero-width onset (`low === high`), (c) bucket-onset mismatch, (d) `effective_bandwidth_bits_per_sec_est: 10000000` peripheral splicing, (e) all-non-null fabricated metabolic partition, (f) unreferenced `src-p801-*` source, and (g) non-`src-p801-*` source cited inside `P8.01` Finding #89.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `cognition-subsystems-sources` (`ring: "3C"`, `tier: A4`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["brain_subsystems", "sources"]`), preserving all YAML comments.

#### [MODIFY] `data/cognition/brain-subsystems.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync cognition-subsystems && bun run merge <run-id> --apply` (expected: `12` subsystems, `2,394 → 2,430` sources with `dup_urls = 4` exact, `159 → 160` PRISMA logs). Keep `data/cognition/human-ai-bandwidth.jsonl` at `0` rows.

#### [NEW] `content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md`
- SQLite-anchored Ring 3C monograph covering:
  1. Complete 12-subsystem evolutionary timeline table (`~520M yr` to `~5,000 yr`) queried live from `v_brain_subsystems`.
  2. Within-domain evolutionary-recency inversion (`sub-hippocampal-spatial-map` `~200M yr` `human_dominant` vs. `sub-symbolic-formal-math-reasoning` `~5,000 yr` `silicon_dominant`).
  3. Behavioral/cortical output bandwidth (`10–40 bits/s`) vs. peripheral nerve input (`~10^7–10^9 bits/s`, Koch 2006 / Zheng & Meister 2024) and non-additive metabolic power shares anchored to Ring 1A `~20 W` baseline (`P2.15`).
  4. Exact peer-reviewed terminology note (*anendophasia*, Nedergaard & Lupyan 2024; cross-referencing `ROADMAP.md`'s informal *anendophonia*).
  5. **Steelmanned Cortical-Plasticity & Developmental Counter-Evidence** (`Arcaro 2017`, `Bedny 2011`, `Saffran 1996`, `Pessoa & Adolphs 2010`, `Gerkin & Castro 2015`, `Fedorenko 2024`).
  6. Handoff notes to `P8.02` (`human-ai-bandwidth.jsonl`), `P8.03`, `P8.04`, `P8.05`, and `P8.06`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper X Finding #89**: `find-modular-brain-evolutionary-recency-gradient-2026` (`step_id: 'P8.01'`, `finding_kind: 'empirical_law'`, `rings: ['3C', '1A', '2B']`, `paper_ids: ['paper_8', 'paper_1', 'paper_6', 'paper_10']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic']`, `linked_blocker_ids: ['blk/continual-online-learning', 'blk/physical-wetlab-latency']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves']`, citing strictly `src-p801-*`).
- Update `ATTRIBUTION.md` with `cognition-subsystems-sources` (OpenAlex CC0 neuroscience works).
- Record `P8.01` quirks (`DataProviderSchema.ring` `'3C'`/`'3D'`, `>= 1900-01-01` floor, *anendophasia* terminology, View `#67`, Pass `4be`, Adapter `#57`) in `AGENTS.md` §6 and refresh row/view counts.
- Mark **`P8.01`** as `[x]` with date (`2026-12-29`) and concise empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT modality_domain) AS mods, COUNT(DISTINCT evolutionary_origin_bucket) AS buckets, COUNT(DISTINCT genomic_prior_vs_lifetime_learning) AS splits, COUNT(DISTINCT moravec_advantage_polarity) AS pols, SUM(CASE WHEN metabolic_power_share_pct_est IS NULL THEN 1 ELSE 0 END) AS met_nulls, SUM(CASE WHEN effective_bandwidth_bits_per_sec_est IS NULL THEN 1 ELSE 0 END) AS bw_nulls FROM v_brain_subsystems;"` *(expect `12, 11, 5, 4, 3, 6, 6`)*
   - `bun run query "SELECT id, evolutionary_origin_bucket, log10_onset_years_mid, onset_uncertainty_ratio, processing_latency_ms_mid, effective_bandwidth_bits_per_sec_est, metabolic_power_share_pct_est, moravec_advantage_polarity, source_count FROM v_brain_subsystems ORDER BY evolutionary_bucket_order, evolutionary_onset_years_ago_mid DESC;"`
   - `bun run query "SELECT COUNT(*) AS p801_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt FROM sources WHERE source_id LIKE 'src-p801-%';"` *(expect `36, 36, 36`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT COUNT(*) AS bw_cnt FROM human_ai_bandwidth;" && bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `0`, `89`, `160`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check OpenAlex DOI, publication date, and citation counts live against all 36 `expectedDoi` records; explicitly report any work whose citation count or title differs subtly from seed expectations.
   - Steelman **plasticity, experience-dependent wiring, and non-modular distributed coding**: Arcaro et al. (2017) face-patch necessity, Bedny et al. (2011) blind occipital language plasticity, Saffran et al. (1996) rapid infant statistical learning, Pessoa & Adolphs (2010) distributed threat evaluation, Gerkin & Castro (2015) olfactory stimulus uncertainty, and Fedorenko et al. (2024) language-vs-thought dissociation.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/cognition-subsystems.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync cognition-subsystems --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all 6 adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4be`, `build:db` w/ `67` SQL / `68` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P8.01): register 12 modular biological neural subsystems and 36 OpenAlex CC0 citations" --branch auto/phases-4-8 --mode implement --unit phase_8_step_01 --step P8.01 --json`
