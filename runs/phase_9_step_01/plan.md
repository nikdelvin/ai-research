# Implementation Plan — `P9.01` (Register Conserved Neuromodulatory Drive Systems & Problem-Solving / Possession Feedback Loops (`neuromodulatory-loops.yaml`))

## Goal Description
Build and execute zero-auth Adapter **#64** (`packages/pipeline/src/adapters/evolutionary-neuromodulation.ts`) to populate `data/evolutionary-dynamics/neuromodulatory-loops.yaml` with **`10`** peer-reviewed biological neuromodulatory drive circuits spanning **`7/7`** `NeuromodulatorClassSchema` classes and **`4/4`** `EvolutionaryConservationSchema` tiers (`2` `pan_bilaterian`, `5` `vertebrate_conserved`, `1` `mammalian_conserved`, `2` `primate_expanded`), grounded in **`56`** live-verified OpenAlex CC0 primary papers (`src-p901-*`, `1974-03-01` to `2023-06-16`, `130,678` cumulative live citations, mean `2,333.5`, `0` URL collisions preserving `dup_urls = 4` exact, `56/56` linked with `0` unreferenced sources). Keep `DATASET_MANIFEST.length === 59` and `NeuromodulatoryDriveSchema` (`.strict()`) unchanged, proactively widen `packages/pipeline/src/adapters/phase4-cards.ts:436` from `/^P[5-8]\./` to `/^P(?:[5-9]|1[0-1])\./`, append SQLite View **`#71 v_neuromodulatory_loops`** (`70 → 71` SQL views / `71 → 72` JSON exports), enforce anti-pop-neuroscience, Goldwater-Rule, replication-critique, and provenance invariants via Validator **Pass `4bl`**, append `1` `PrismaScreeningLog` (`paper_id: "paper_9"`, `169 → 170`), author the SQLite-anchored monograph `content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md`, and append **Paper X Finding #95** (`find-conserved-neuromodulatory-drives-wanting-liking-and-control-loops-2026`).

**`ROADMAP.md` Completion Gate**: Populate primary-cited neuromodulatory drive circuits (dopamine RPE/SEEKING, serotonin status/patience calibration, HPA/cortisol stress & control/uncertainty reduction, noradrenaline vigilance, oxytocin/vasopressin prosocial bonding, endogenous opioid hedonic consummation, prefrontal executive override) explicitly documenting popular-neuroscience myths corrected, problem-solving/possession incentive mappings, and prosocial counter-mechanisms.

---

## Locked Decisions From `grill.md`
- **`P9.01-Q1` (10-Circuit Functional Taxonomy Across `7/7` Classes & `4/4` Conservation Levels)**: Keep `DATASET_MANIFEST.length === 59`, `NeuromodulatoryDriveSchema` (`.strict()`), and `DataProviderSchema.ring` (already containing `'3D'`) unchanged; add unit tests for `NeuromodulatoryDriveSchema` and `NicheConstructionEquilibriumSchema` in `packages/schema/test/schema.test.ts`. Populate `10` circuits covering `7/7` neuromodulator classes and `4/4` conservation tiers (`2` `pan_bilaterian`, `5` `vertebrate_conserved`, `1` `mammalian_conserved`, `2` `primate_expanded`) by splitting dopamine (mesolimbic RPE/seeking vs. nigrostriatal habit lock-in), serotonin (patience/aversion vs. social-rank calibration), and prefrontal override (dlPFC/dACC EVC metacontrol vs. vmPFC/rLPFC sanction-backed norm valuation). Leave `niche-construction-equilibria.jsonl` (`0` rows) untouched until `P9.03` and `mechanisms.yaml` untouched until `P9.05`/W3.
- **`P9.01-Q2` (Zero-Auth Adapter #64 `evolutionary-neuromodulation.ts`)**: Build zero-auth `evolutionary-neuromodulation.ts` (`providerId: 'evolutionary-neuromodulation-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`) replicating `cognition-subsystems.ts` over `56` live-verified OpenAlex CC0 Work JSONs (`130,678` cumulative cites, `1974-03-01` to `2023-06-16`, `0` URL collisions keeping `dup_urls = 4` exact, real lowercase 64-hex SHA-256, `expectedDoi` check incl. `Moncrieff 2022` `W4285891880` *FOCUS* reprint `10.1176/appi.focus.26024112`, `rawDate >= '1900-01-01'` floor, `storage_mode: 'metadata_only'`, `56/56` referenced in `neuromodulatory_loops`, `1` PRISMA `paper_9` log `169 → 170`, `0`-diff offline replay test).
- **`P9.01-Q3` (Anti-Pop-Neuroscience Guardrails, Replication-Crisis Counter-Evidence & Accountability Boundary)**: Require `popular_myth_corrected` (`>= 80` chars) with explicit refutation framing; ban pop-neuroscience clichés (`triune brain`, `reptilian brain`, `lizard brain`, `dopamine detox`, `chemical imbalance`, `cuddle hormone`, `love hormone`, `pleasure molecule`, `happy hormone`, `left-brain/right-brain`, `10% of the brain`, `phrenology`) and Goldwater-Rule personal clinical labels (`narcissist`, `sociopath`, `psychopath`, `bipolar`) across all five affirmative prose fields; pair seminal papers symmetrically with replication/context critiques (`Moncrieff 2022` + `Jauhar 2023`; `Kosfeld 2005` + `De Dreu 2010` + `Bartz 2011` + `Nave 2015` + `Walum 2016`; `Sapolsky 2005`; `Arnsten 2009`; `Spitzer 2007` + `Ruff 2013`); require `prosocial_or_balancing_counter_mechanism` (`>= 80` chars) separating structural explanation from legal/fiduciary accountability.
- **`P9.01-Q4` (Cross-Phase Card Isolation, View `#71` & Zero Scalar Pooling)**: Widen `packages/pipeline/src/adapters/phase4-cards.ts:436` from `/^P[5-8]\./` to `/^P(?:[5-9]|1[0-1])\./`; isolate ALL `neuromodulatory_loops` rows and Paper X Finding #95 (`step_id: 'P9.01'`) strictly to `src-p901-*` `source_ids` (zero Phase 2–8 bleed, `0`-diff replay on `ring1b-cards` and `phase4..8-cards`); append SQLite View `#71 v_neuromodulatory_loops` (`70 → 71` SQL views / `71 → 72` JSON exports; `pipeline.test.ts:144` `71 → 72`) with zero composite "drive intensity" scores.
- **`P9.01-Q5` (Validator Pass `4bl`, Monograph & Paper X Finding #95)**: Append Validator **Pass `4bl`** after Pass `4bk` (`5` mechanical guards + negative tests in `packages/cli/test/pipeline.test.ts`); author `content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md` (`>= 2,000` bytes); append Paper X Finding #95 (`find-conserved-neuromodulatory-drives-wanting-liking-and-control-loops-2026`, `step_id: 'P9.01'`, `src-p901-*` isolated); update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P9.01` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Cite peer-reviewed neuroscience/neuroeconomics via OpenAlex CC0, require explicit `popular_myth_corrected` refutation on every row, pair seminal studies with replication critiques, and separate structural explanation from legal or fiduciary accountability.
  - **Goldwater Rule Guardrail**: Never attach personal clinical or psychiatric diagnoses (`narcissist`, `sociopath`, `psychopath`, `bipolar`) to actors or organizations in affirmative fields.
  - **SPDX Snapshot Allowlist**: Use `storage_mode: "metadata_only"` (`local_path: null`) for all `56` `src-p901-*` OpenAlex CC0 Work JSON records in `P9.01` (Phase 9 Wave 2 `phase9-cards.ts` generates isolated digests).
  - **WAF / Paywall Non-Bypass**: Query OpenAlex CC0 Work JSONs (`https://api.openalex.org/works/W...`) instead of scraping paywalled/WAF-403 publisher HTML pages. Zero bypasses, zero synthetic SHA-256 hashes.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `neuromodulatory_loops` is `upsert` (line `51`); `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Codebase & Upstream Quirks**:
  1. **Already-Ready Ring 3D Infrastructure**: `DataProviderSchema.ring` (`packages/schema/src/core.ts:61`) ALREADY includes `'3D'`; `PrismaScreeningLogSchema.paper_id` (`packages/schema/src/audits.ts:153`) and `PaperIdSchema` (`packages/schema/src/synthesis.ts:15`) ALREADY include `'paper_9'`; `neuromodulatory_loops` is ALREADY table #52 in `DATASET_MANIFEST` (`59` tables, `packages/schema/src/manifest.ts:941`).
  2. **`phase4-cards.ts:436` Regex Cap**: Currently `if (table === 'synthesis_findings' && typeof row.step_id === 'string' && /^P[5-8]\./.test(row.step_id))` — widen to `/^P(?:[5-9]|1[0-1])\./` so Phase 4 digests stay insulated from Phases 9–11.
  3. **Historical Publication-Date Floor (`>= '1900-01-01'`)**: Target papers span `1974-03-01` (`Solomon & Corbit 1974`) to `2023-06-16` (`Jauhar 2023`). Validate `rawDate >= '1900-01-01' && rawDate <= fetchedAt.slice(0, 10)`.
  4. **OpenAlex Canonical Reprint Quirk (`W4285891880` / `Moncrieff et al. 2022`)**: Querying DOI `10.1038/s41380-022-01661-0` redirects to `W4285891880`, whose canonical `work.doi` in OpenAlex is the *FOCUS* reprint `10.1176/appi.focus.26024112` (`published_at: 2022-07-20`, `1,241` cites). Lock `expectedDoi: '10.1176/appi.focus.26024112'` in the adapter and document the original *Molecular Psychiatry* DOI `10.1038/s41380-022-01661-0` in prose and `AGENTS.md` §6.
  5. **Four Avoided Upstream DOI Traps**: `10.1038/sj.npp.1301577` (wrong paper: cocaine gene expression), `10.1016/0006-8993(91)90425-u` (wrong paper: methylxanthines), `10.1016/j.tins.2010.04.006` (HTTP `404`), and `10.1073/pnas.1523544113` (wrong paper: Cu isotopes).
  6. **Cross-Phase Card Adapter Isolation**: `ring1b-cards.ts:425` indexes `synthesis_findings.source_ids` globally without step filtering; `phase5..8-cards.ts` filter strictly to their own phase prefixes. Isolating `neuromodulatory_loops` and Finding #95 strictly to `src-p901-*` guarantees `0`-diff replays across all `63` existing adapters and preserves `dup_urls = 4` exact.
- **YAML / Canonical Preservation**: Preserve comments in `data/registries/providers.yaml`; zero edits to `data/evolutionary-dynamics/niche-construction-equilibria.jsonl` (`0` rows), `data/synthesis/mechanisms.yaml`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Schema Tests, Adapter #64 & Pipeline Registrations (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add `NeuromodulatoryDriveSchema` positive and negative assertions (valid row passes; `<15`-char `popular_myth_corrected`, empty `source_ids`, invalid `primary_neuromodulator_class` / `evolutionary_conservation_level`, and `.strict()` unknown key reject).
- Add `NicheConstructionEquilibriumSchema` smoke assertions (valid row passes; empty `linked_ring_codes` and `.strict()` unknown key reject) and confirm `DATASET_MANIFEST.length === 59`.

#### [NEW] `packages/pipeline/src/adapters/evolutionary-neuromodulation.ts`
- Adapter metadata: `id: 'evolutionary-neuromodulation'`, `providerId: 'evolutionary-neuromodulation-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.9 (mailto:research@example.org)'`, raw cache under `.cache/raw/evolutionary-neuromodulation/<YYYY-MM-DD>/`.
- Export pure helpers for unit testing: `EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS`, `parseOpenAlexEvolutionaryWork`, `buildNeuromodulatoryLoops`, `buildEvolutionaryNeuromodulationAdapter`, `evolutionaryNeuromodulationAdapter`.
- Fetch **`56` live-verified OpenAlex CC0 Work JSONs** (`HTTP 200`, `130,678` cumulative live citations, mean `2,333.5`, `0` URL collisions vs. all `2,613` existing `sources.jsonl` rows; exact `expectedDoi` match; `rawDate >= '1900-01-01'`; real lowercase 64-hex SHA-256; `citation_count` & `citation_velocity_per_yr`; `storage_mode: 'metadata_only'`):

| # | `source_id` | OpenAlex ID | Expected DOI | `published_at` | Live Cites |
| :---: | :--- | :--- | :--- | :---: | :---: |
| 1 | `src-p901-schultz-1997` | `W2117726420` | `10.1126/science.275.5306.1593` | `1997-03-14` | `11,412` |
| 2 | `src-p901-berridge-robinson-1998` | `W2114207481` | `10.1016/s0165-0173(98)00019-8` | `1998-12-01` | `5,248` |
| 3 | `src-p901-hills-2006` | `W2165998850` | `10.1207/s15516709cog0000_50` | `2006-01-01` | `382` |
| 4 | `src-p901-bromberg-martin-2010` | `W2076457657` | `10.1016/j.neuron.2010.11.022` | `2010-12-01` | `2,932` |
| 5 | `src-p901-alcaro-panksepp-2011` | `W1980505353` | `10.1016/j.neubiorev.2011.03.002` | `2011-03-16` | `265` |
| 6 | `src-p901-salamone-correa-2012` | `W2114520249` | `10.1016/j.neuron.2012.10.021` | `2012-11-01` | `1,777` |
| 7 | `src-p901-yin-knowlton-2006` | `W2103768739` | `10.1038/nrn1919` | `2006-05-19` | `2,877` |
| 8 | `src-p901-niv-2007` | `W2156952192` | `10.1007/s00213-006-0502-4` | `2006-10-10` | `1,316` |
| 9 | `src-p901-graybiel-2008` | `W2118691301` | `10.1146/annurev.neuro.29.051605.112851` | `2008-06-17` | `2,125` |
| 10 | `src-p901-balleine-odoherty-2010` | `W2057001461` | `10.1038/npp.2009.131` | `2009-09-23` | `2,165` |
| 11 | `src-p901-yamamoto-vernier-2011` | `W2065122532` | `10.3389/fnana.2011.00021` | `2011-01-01` | `290` |
| 12 | `src-p901-cools-2008` | `W2008663231` | `10.1016/j.tics.2007.10.011` | `2007-12-21` | `786` |
| 13 | `src-p901-dayan-huys-2009` | `W2156423826` | `10.1146/annurev.neuro.051508.135607` | `2009-06-01` | `450` |
| 14 | `src-p901-crockett-2009` | `W1989848448` | `10.1523/jneurosci.2513-09.2009` | `2009-09-23` | `324` |
| 15 | `src-p901-miyazaki-2014` | `W1993312244` | `10.1016/j.cub.2014.07.041` | `2014-08-21` | `323` |
| 16 | `src-p901-moncrieff-2022` | `W4285891880` | `10.1176/appi.focus.26024112` | `2022-07-20` | `1,241` |
| 17 | `src-p901-jauhar-2023` | `W4380853678` | `10.1038/s41380-023-02095-y` | `2023-06-16` | `102` |
| 18 | `src-p901-raleigh-1991` | `W2070656240` | `10.1016/0006-8993(91)90001-c` | `1991-09-01` | `496` |
| 19 | `src-p901-edwards-kravitz-1997` | `W1997793201` | `10.1016/s0959-4388(97)80140-7` | `1997-12-01` | `325` |
| 20 | `src-p901-crockett-2010` | `W2122307809` | `10.1073/pnas.1009396107` | `2010-09-27` | `636` |
| 21 | `src-p901-watanabe-yamamoto-2015` | `W2112236144` | `10.3389/fnins.2015.00154` | `2015-06-17` | `151` |
| 22 | `src-p901-mcewen-1998` | `W2334787351` | `10.1056/nejm199801153380307` | `1998-01-15` | `8,796` |
| 23 | `src-p901-sapolsky-2000` | `W2132539548` | `10.1210/edrv.21.1.0389` | `2000-02-01` | `9,682` |
| 24 | `src-p901-dickerson-kemeny-2004` | `W2091413411` | `10.1037/0033-2909.130.3.355` | `2004-05-01` | `7,176` |
| 25 | `src-p901-maier-watkins-2005` | `W2116777802` | `10.1016/j.neubiorev.2005.03.021` | `2005-01-01` | `871` |
| 26 | `src-p901-sapolsky-2005` | `W2165558339` | `10.1126/science.1106477` | `2005-04-28` | `2,455` |
| 27 | `src-p901-sherman-2012` | `W2002248799` | `10.1073/pnas.1207042109` | `2012-09-24` | `301` |
| 28 | `src-p901-peters-2017` | `W2618517468` | `10.1016/j.pneurobio.2017.05.004` | `2017-05-31` | `818` |
| 29 | `src-p901-aston-jones-cohen-2005` | `W2115095583` | `10.1146/annurev.neuro.28.061604.135709` | `2005-07-20` | `5,509` |
| 30 | `src-p901-yu-dayan-2005` | `W2154562678` | `10.1016/j.neuron.2005.04.026` | `2005-05-01` | `2,090` |
| 31 | `src-p901-bouret-sara-2005` | `W2111968444` | `10.1016/j.tins.2005.09.002` | `2005-09-15` | `940` |
| 32 | `src-p901-jepma-nieuwenhuis-2011` | `W2129882844` | `10.1162/jocn.2010.21548` | `2011-07-01` | `548` |
| 33 | `src-p901-kosfeld-2005` | `W2138559331` | `10.1038/nature03701` | `2005-06-01` | `4,377` |
| 34 | `src-p901-donaldson-young-2008` | `W2006327345` | `10.1126/science.1158668` | `2008-11-06` | `1,882` |
| 35 | `src-p901-de-dreu-2010` | `W2122682494` | `10.1126/science.1189047` | `2010-06-10` | `1,282` |
| 36 | `src-p901-bartz-2011` | `W2061226698` | `10.1016/j.tics.2011.05.002` | `2011-06-01` | `1,781` |
| 37 | `src-p901-garrison-2012` | `W1983009028` | `10.1126/science.1226201` | `2012-10-25` | `295` |
| 38 | `src-p901-shamay-tsoory-2016` | `W1067107096` | `10.1016/j.biopsych.2015.07.020` | `2015-08-05` | `1,018` |
| 39 | `src-p901-nave-2015` | `W2189156543` | `10.1177/1745691615600138` | `2015-11-17` | `355` |
| 40 | `src-p901-walum-2016` | `W983974319` | `10.1016/j.biopsych.2015.06.016` | `2015-06-24` | `371` |
| 41 | `src-p901-solomon-corbit-1974` | `W1996108093` | `10.1037/h0036128` | `1974-03-01` | `2,100` |
| 42 | `src-p901-koob-le-moal-2001` | `W1989416066` | `10.1016/s0893-133x(00)00195-0` | `2001-02-01` | `3,515` |
| 43 | `src-p901-leknes-tracey-2008` | `W2050134288` | `10.1038/nrn2333` | `2008-03-20` | `964` |
| 44 | `src-p901-machin-dunbar-2011` | `W2118701421` | `10.1163/000579511x596624` | `2011-01-01` | `398` |
| 45 | `src-p901-berridge-kringelbach-2015` | `W1603857261` | `10.1016/j.neuron.2015.02.018` | `2015-05-01` | `2,205` |
| 46 | `src-p901-miller-cohen-2001` | `W2151137320` | `10.1146/annurev.neuro.24.1.167` | `2001-03-01` | `16,014` |
| 47 | `src-p901-daw-2005` | `W2167362547` | `10.1038/nn1560` | `2005-11-06` | `2,967` |
| 48 | `src-p901-arnsten-2009` | `W2071256705` | `10.1038/nrn2648` | `2009-05-20` | `4,613` |
| 49 | `src-p901-hare-2009` | `W2105501219` | `10.1126/science.1168450` | `2009-04-30` | `2,249` |
| 50 | `src-p901-shenhav-2013` | `W2143594200` | `10.1016/j.neuron.2013.07.007` | `2013-07-01` | `2,849` |
| 51 | `src-p901-preuss-wise-2022` | `W3189386448` | `10.1038/s41386-021-01076-5` | `2021-08-06` | `281` |
| 52 | `src-p901-sanfey-2003` | `W2107544549` | `10.1126/science.1082976` | `2003-06-12` | `3,987` |
| 53 | `src-p901-fehr-camerer-2007` | `W2036927438` | `10.1016/j.tics.2007.09.002` | `2007-10-01` | `933` |
| 54 | `src-p901-spitzer-2007` | `W2169233494` | `10.1016/j.neuron.2007.09.011` | `2007-10-01` | `659` |
| 55 | `src-p901-buckholtz-marois-2012` | `W1978745469` | `10.1038/nn.3087` | `2012-04-15` | `412` |
| 56 | `src-p901-ruff-2013` | `W1979099335` | `10.1126/science.1241399` | `2013-10-04` | `362` |

- Emit **`10` canonical `NeuromodulatoryDrive` rows** (`56/56` `src-p901-*` linked, `0` unreferenced, `7/7` classes, `4/4` conservation levels):

| # | `id` | `primary_neuromodulator_class` | `evolutionary_conservation_level` | Core Myth Refuted | Balancing Counter-Mechanism | `src-p901-*` Refs |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `loop-dopamine-mesolimbic-rpe-seeking` | `dopamine_rpe_seeking` | `pan_bilaterian` | Dopamine ≠ "pleasure molecule" / "dopamine detox"; it encodes TD-RPE & incentive salience ("wanting") | Opioid hedonic liking separation, aversive RPE resets & curiosity-directed scientific/open-source exploration | `schultz-1997`, `berridge-robinson-1998`, `hills-2006`, `bromberg-martin-2010`, `alcaro-panksepp-2011`, `salamone-correa-2012`, `berridge-kringelbach-2015` |
| 2 | `loop-dopamine-nigrostriatal-habit-control` | `dopamine_rpe_seeking` | `vertebrate_conserved` | Habits ≠ mindless reflex failure; dorsal striatum amortizes compute/energy via model-free caching | Prefrontal model-based override & institutional sunset clauses forcing periodic re-evaluation of cached policies | `yin-knowlton-2006`, `niv-2007`, `graybiel-2008`, `balleine-odoherty-2010`, `yamamoto-vernier-2011`, `daw-2005` |
| 3 | `loop-serotonin-patience-aversion` | `serotonin_status_calibration` | `pan_bilaterian` | Refutes simplistic "chemical imbalance" / "happy hormone" myth (`Moncrieff 2022` paired w/ `Jauhar 2023`) | DRN patience enables long-horizon investment, scientific verification & delayed-payoff cooperation | `cools-2008`, `dayan-huys-2009`, `crockett-2009`, `miyazaki-2014`, `moncrieff-2022`, `jauhar-2023` |
| 4 | `loop-serotonin-social-rank-calibration` | `serotonin_status_calibration` | `vertebrate_conserved` | Dominance ≠ fixed linear hormone determinism; serotonin effects reverse by context, coalition & framing | Harm aversion, egalitarian prestige norms & distributed peer-review institutions buffering raw alpha contests | `raleigh-1991`, `edwards-kravitz-1997`, `crockett-2010`, `watanabe-yamamoto-2015` |
| 5 | `loop-hpa-cortisol-uncertainty-control` | `hpa_cortisol_stress_control` | `vertebrate_conserved` | Cortisol ≠ merely "toxic stress hormone"; it mobilizes energy under uncontrollable social-evaluative threat | Perceived control, stable transparent governance & institutional safety nets down-regulate HPA threat capture | `mcewen-1998`, `sapolsky-2000`, `dickerson-kemeny-2004`, `maier-watkins-2005`, `sapolsky-2005`, `sherman-2012`, `peters-2017`, `arnsten-2009` |
| 6 | `loop-noradrenaline-lc-explore-exploit` | `noradrenaline_arousal_vigilance` | `vertebrate_conserved` | Arousal ≠ linear "more focus is better"; LC-NE follows inverted-U adaptive gain switching exploit vs. explore | Phasic-mode focus resets, uncertainty disclosures & structured exploration budgets (basic research grants) | `aston-jones-cohen-2005`, `yu-dayan-2005`, `bouret-sara-2005`, `jepma-nieuwenhuis-2011`, `arnsten-2009` |
| 7 | `loop-oxytocin-vasopressin-parochial-bonding` | `oxytocin_vasopressin_prosocial` | `mammalian_conserved` | Refutes "cuddle/love hormone" universal-trust myth (`De Dreu 2010` parochialism, `Bartz 2011`, `Nave 2015`, `Walum 2016`) | Cross-group institutions, open-standards treaties & transparent verification scale trust beyond parochial in-groups | `kosfeld-2005`, `donaldson-young-2008`, `de-dreu-2010`, `bartz-2011`, `garrison-2012`, `shamay-tsoory-2016`, `nave-2015`, `walum-2016` |
| 8 | `loop-opioid-hedonic-consummation-buffering` | `endogenous_opioid_hedonic` | `vertebrate_conserved` | Hedonic liking ≠ dopaminergic craving; opponent-process down-regulation erodes static consumption satisfaction | Social attachment buffering, non-rivalrous commons enjoyment & craft mastery decouple well-being from endless accumulation | `solomon-corbit-1974`, `koob-le-moal-2001`, `leknes-tracey-2008`, `machin-dunbar-2011`, `berridge-kringelbach-2015` |
| 9 | `loop-pfc-cognitive-control-metacontrol` | `prefrontal_executive_override` | `primate_expanded` | PFC ≠ infallible "rational CEO" above a "triune/reptilian brain"; dlPFC degrades sharply under acute stress (`Arnsten 2009`) | Externalized pre-commitments, cooling-off periods, adversarial boards & audit trails compensate for stress-impaired EVC | `miller-cohen-2001`, `daw-2005`, `arnsten-2009`, `hare-2009`, `shenhav-2013`, `preuss-wise-2022` |
| 10 | `loop-pfc-vmpfc-norm-prosocial-valuation` | `prefrontal_executive_override` | `primate_expanded` | Fairness norms ≠ purely altruistic intuition; rLPFC compliance collapses sharply when credible third-party sanctions vanish (`Spitzer 2007`, `Ruff 2013`) | Credible antitrust, fiduciary law, independent oversight & third-party sanctions sustain cooperation — structural explanation never excuses accountability | `sanfey-2003`, `fehr-camerer-2007`, `spitzer-2007`, `buckholtz-marois-2012`, `ruff-2013` |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `databasesQueried: ['openalex', 'evolutionary-neuromodulation-sources']`, `n_identified = 66`, `n_screened = 66`, `n_included = 66` [`56` sources + `10` circuits]).

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `packages/pipeline/src/adapters/phase4-cards.ts`
- Register and export `evolutionaryNeuromodulationAdapter` as Adapter **#64** in `ADAPTER_REGISTRY` (update comment `P2.02 - P8.06` → `P2.02 - P9.01`).
- Add `'evolutionary-neuromodulation-sources': { minIntervalMs: 120, maxConcurrent: 4 }` and `'evolutionary-neuromodulation': { minIntervalMs: 120, maxConcurrent: 4 }` to `DEFAULT_PROVIDER_LIMITS`.
- Widen `packages/pipeline/src/adapters/phase4-cards.ts:436` regex from `/^P[5-8]\./` to `/^P(?:[5-9]|1[0-1])\./`.

#### [NEW] `packages/pipeline/test/evolutionary-neuromodulation.test.ts`
- Deterministic tests covering: (1) OpenAlex parser & `expectedDoi` mismatch rejection (incl. `Moncrieff 2022` `10.1176/appi.focus.26024112`), (2) `>= '1900-01-01'` historical publication-date preservation (`1974`, `1991`, `1997`, `1998`), (3) `10` circuits covering `7/7` classes and `4/4` conservation levels, (4) `56/56` zero-orphan `src-p901-*` linkage, (5) `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and (6) `0`-diff / `0`-conflict offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validation, SQLite View `#71` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#71 v_neuromodulatory_loops`** (`70 → 71` SQL views / `71 → 72` JSON exports including `summary.json`) exposing all `10` `neuromodulatory_loops` columns plus:
  - `conservation_order` (`1` = `pan_bilaterian`, `2` = `vertebrate_conserved`, `3` = `mammalian_conserved`, `4` = `primate_expanded`)
  - `class_order` (`1` = `dopamine_rpe_seeking`, `2` = `serotonin_status_calibration`, `3` = `hpa_cortisol_stress_control`, `4` = `noradrenaline_arousal_vigilance`, `5` = `oxytocin_vasopressin_prosocial`, `6` = `endogenous_opioid_hedonic`, `7` = `prefrontal_executive_override`)
  - `json_array_length(source_ids) AS source_count`
  - `LENGTH(popular_myth_corrected) AS myth_correction_chars`
  - `LENGTH(prosocial_or_balancing_counter_mechanism) AS counter_mechanism_chars`
- Ordered by `conservation_order ASC, class_order ASC, id ASC`. Zero pooled scalar "drive intensity" index.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4bl`** after Pass `4bk` enforcing `5` Ring 3D `P9.01` mechanical invariants (gated cleanly on `neuromodulatory_loops.length > 0` / `src-p901-*` / `step_id === 'P9.01'` so minimal synthetic fixtures stay green):
  1. **Taxonomy Completeness**: `neuromodulatory_loops.length >= 10`; all `7/7` `primary_neuromodulator_class` and `4/4` `evolutionary_conservation_level` values represented.
  2. **Mandatory Myth Refutation & Balancing Counter-Mechanism Depth**: Every row requires `popular_myth_corrected.trim().length >= 80` containing an explicit refutation cue (`/\b(not|myth|refute[sd]?|falsif|reductiv|oversimplif|mischaract|rather than|≠|contrast|fail(?:s|ed)? to replicate|limited|parochial)\b/i`) and `prosocial_or_balancing_counter_mechanism.trim().length >= 80`.
  3. **Affirmative-Field Anti-Pop-Neuroscience & Goldwater-Rule Ban**: Across `system_name`, `core_computational_role`, `problem_solving_and_possession_loop_role`, `economic_and_tech_incentive_mapping`, and `prosocial_or_balancing_counter_mechanism`, reject pop-neuroscience clichés (`/\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i`) AND Goldwater-Rule clinical labels (`/\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i`).
  4. **`src-p901-*` Provenance & Zero-Unreferenced Lock**: `>= 56` `src-p901-*` sources; zero duplicate `canonical_url` across `sources`; zero bare-root URLs (`pathname === '/'`); lowercase 64-hex non-repeated SHA-256 (zero synthetic JSON-metadata SHA-256); `100%` of `src-p901-*` IDs cited by at least one `neuromodulatory_loops` row (`0` unreferenced).
  5. **Monograph & Paper X Finding #95 Lock**: `content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md` exists, `>= 2,000` bytes, zero `U+FFFD`/control chars/bash-`$` corruption/local `file://` URIs; Finding `P9.01` present in `synthesis_findings` citing strictly `src-p901-*` `source_ids` with non-empty `counter_evidence_and_limits` and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(71)` → **`72`** (line `144`).
- Assert `v_neuromodulatory_loops.json` exists with `10` rows, `7` classes, and `4` conservation tiers.
- Add **Pass `4bl` negative unit tests** verifying hard-fail rejection of: (a) missing neuromodulator class / `< 10` rows, (b) `popular_myth_corrected` missing refutation cue or `< 80` chars, (c) affirmative-field pop-science cliché (`"cuddle hormone"`) and Goldwater-Rule label (`"narcissist"`), (d) unreferenced `src-p901-*` source & synthetic JSON-metadata SHA, and (e) non-`src-p901-*` source cited inside `P9.01` Finding #95.

---

### Component 3 — Canonical Data, Monograph & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `evolutionary-neuromodulation-sources` (`ring: "3D"`, `tier: A4`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["neuromodulatory_loops", "sources"]`), preserving all YAML comments.

#### [MODIFY] `data/evolutionary-dynamics/neuromodulatory-loops.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync evolutionary-neuromodulation && bun run merge <run-id> --apply` (expected: `10` circuits, `2,613 → 2,669` sources with `dup_urls = 4` exact, `169 → 170` PRISMA logs). Keep `data/evolutionary-dynamics/niche-construction-equilibria.jsonl` at `0` rows.

#### [NEW] `content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md`
- SQLite-anchored Ring 3D monograph covering:
  1. Complete 10-circuit taxonomy table (`pan_bilaterian` → `primate_expanded`) queried live from `v_neuromodulatory_loops`.
  2. Computational roles mapped to problem-solving, exploration, habit lock-in, and resource/tool possession — separating dopamine "wanting"/TD-RPE from opioid hedonic "liking" & opponent-process erosion.
  3. HPA uncertainty/control-seeking & LC-NE inverted-U adaptive gain vs. prefrontal stress impairment (`Arnsten 2009`).
  4. **Explicit Pop-Neuroscience Myths Corrected & Replication-Crisis Counter-Evidence** (`Moncrieff 2022` *FOCUS* reprint / *Mol. Psych.* vs. `Jauhar 2023`; `Kosfeld 2005` vs. `De Dreu 2010` parochial altruism, `Bartz 2011` context dependence, `Nave 2015` & `Walum 2016` replication/power critiques; `Sapolsky 2005` hierarchy-stability mediation; `Spitzer 2007` & `Ruff 2013` sanction-dependent compliance).
  5. **Structural Explanation vs. Legal, Fiduciary & Institutional Accountability** boundary (Goldwater-Rule compliant; zero armchair diagnosis).
  6. Handoff notes to `P9.02` (Performative Niche Construction), `P9.03` (`niche-construction-equilibria.jsonl`), `P9.04`, `P9.05`, and `P9.06`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper X Finding #95**: `find-conserved-neuromodulatory-drives-wanting-liking-and-control-loops-2026` (`step_id: 'P9.01'`, `finding_kind: 'empirical_law'`, `rings: ['3D', '3B', '2']`, `paper_ids: ['paper_9', 'paper_7', 'paper_3', 'paper_10']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-performative-niche-construction-power-ess']`, `linked_blocker_ids: ['blk/capex-depreciation-patience', 'blk/liability-insurability-trust']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-e-bubble-reset-digestion']`, citing strictly `src-p901-*`).
- Update `ATTRIBUTION.md` with `evolutionary-neuromodulation-sources` (OpenAlex CC0 neuroscience & neuroeconomics corpus).
- Record `P9.01` quirks (Adapter `#64`, `Moncrieff 2022` `W4285891880` *FOCUS* reprint DOI, `4` avoided DOI traps, `>= 1900-01-01` date floor, `phase4-cards.ts:436` `P5–P11` regex widening, View `#71`, Pass `4bl`) in `AGENTS.md` §6 and refresh row/view counts.
- Mark **`P9.01`** as `[x]` with date (`2026-12-30`) and concise empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT primary_neuromodulator_class) AS classes, COUNT(DISTINCT evolutionary_conservation_level) AS tiers, MIN(source_count) AS min_src, MAX(source_count) AS max_src FROM v_neuromodulatory_loops;"` *(expect `10, 7, 4`)*
   - `bun run query "SELECT id, primary_neuromodulator_class, evolutionary_conservation_level, source_count, myth_correction_chars, counter_mechanism_chars FROM v_neuromodulatory_loops ORDER BY conservation_order, class_order, id;"`
   - `bun run query "SELECT COUNT(*) AS p901_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt, MIN(published_at) AS min_dt, MAX(published_at) AS max_dt, SUM(citation_count) AS cite_sum FROM sources WHERE source_id LIKE 'src-p901-%';"` *(expect `56, 56, 56, 1974-03-01, 2023-06-16, ~130678`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT COUNT(*) AS niche_cnt FROM niche_construction_equilibria;" && bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `0`, `95`, `170`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check OpenAlex DOIs, publication dates, and live citation counts across all `56` `expectedDoi` records; explicitly note any drift in citation counts vs. Tick 1 baseline (`130,678`).
   - Steelman replication and context critiques: `Moncrieff 2022` vs. `Jauhar 2023`, `Kosfeld 2005` vs. `De Dreu 2010` / `Bartz 2011` / `Nave 2015` / `Walum 2016`, `Sapolsky 2005` hierarchy-stability moderation, `Arnsten 2009` stress impairment of dlPFC, and `Spitzer 2007` / `Ruff 2013` sanction dependence of social-norm compliance.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/evolutionary-neuromodulation.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync evolutionary-neuromodulation --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run && bun run sync phase8-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all 7 adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bl`, `build:db` w/ `71` SQL / `72` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P9.01): register 10 conserved neuromodulatory drive circuits and 56 OpenAlex CC0 citations" --branch auto/phases-4-8 --mode implement --unit phase_9_step_01 --step P9.01 --json`
