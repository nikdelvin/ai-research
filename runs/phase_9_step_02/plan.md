# Implementation Plan — `P9.02` (Formalize Recursive Environment-Shaping: Performative Niche Construction, Active Inference & Intergenerational Policy Inheritance)

## Goal Description
Build and execute zero-auth **Adapter `#65`** (`packages/pipeline/src/adapters/evolutionary-niche-framework.ts`) to ingest **`48`** live-verified, non-colliding, DOI-locked OpenAlex CC0 peer-reviewed works (`src-p902-*`, `1948-01-01` to `2023-07-03`, **`116,458` cumulative live citations**, mean **`2,426.2`**, `storage_mode: 'metadata_only'`, `local_path: null` deferred cleanly to Phase 9 Convergence Wave 2 `phase9-cards.ts`, `0` URL collisions preserving `dup_urls = 4` exact), append `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `170 → 171`), register provider `evolutionary-niche-framework-sources` (`providers: 68 → 69`), enforce **Validator Pass `4bm`** (`5` mechanical guards + `6` negative unit tests in `packages/cli/test/pipeline.test.ts`), author the SQLite-anchored 9-section Ring 3D formalization monograph `content/evolutionary-dynamics/performative-niche-construction-framework.md`, and append **Paper X Finding `#96`** (`find-performative-niche-construction-stability-and-destabilization-bounds-2026`, `finding_kind: 'cross_ring_paradox'`, `95 → 96`, citing strictly all `48/48` `src-p902-*` IDs with zero cross-phase bleed). Keep `DATASET_MANIFEST.length === 59`, `neuromodulatory_loops: 10`, `niche_construction_equilibria: 0`, `mechanisms.yaml: 8`, `blockers.yaml: 13`, and `db-builder.ts` (`71` SQL views / `72` JSON exports) byte-untouched.

**`ROADMAP.md` Completion Gate**: Rigorously formalize the core adaptive-network law (*an adaptive network with power to shape its environment reshapes it to confirm its training distribution*) unifying Laland/Odling-Smee Evolutionary Niche Construction, Friston Active Inference, Perdomo et al. Performative Prediction, and Boyd & Richerson minimum-energy intergenerational cultural imitation — including conditions where environment-shaping destabilizes rather than stabilizes equilibria.

---

## Locked Decisions From `grill.md`
- **`P9.02-Q1` (Scope Boundary & Locked 59-Table Manifest)**: Keep `DATASET_MANIFEST.length === 59`, `data/evolutionary-dynamics/neuromodulatory-loops.yaml` (`10`), `data/evolutionary-dynamics/niche-construction-equilibria.jsonl` (`0`; reserved for `P9.03`), `data/synthesis/mechanisms.yaml` (`8`; `mech-performative-niche-construction-power-ess` empirical upgrade reserved for `P9.05`/W3), `data/registries/blockers.yaml` (`13`), and `packages/cli/src/db-builder.ts` (`71` SQL / `72` JSON views; `pipeline.test.ts:144` = `72`) byte-untouched.
- **`P9.02-Q2` (Zero-Auth Adapter `#65` `evolutionary-niche-framework.ts`)**: Register zero-auth Adapter `#65` (`id: 'evolutionary-niche-framework'`, `providerId: 'evolutionary-niche-framework-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`) in `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, and `data/registries/providers.yaml` (`68 → 69`, preserving YAML comments). Fetch via direct zero-credit OpenAlex Work URLs (`https://api.openalex.org/works/W...`, `x-ratelimit-cost-usd: 0`) all `48` live-verified DOI-locked `src-p902-*` `metadata_only` OpenAlex CC0 works (`1948-01-01` to `2023-07-03`, `116,458` cumulative cites, `dup_urls = 4` exact, `Hardt 2022` `W7133193486` locked to canonical NeurIPS DOI `10.52202/068431-1669`, 3 wrong-paper DOI traps avoided, `rawDate >= '1900-01-01'` historical date floor), emit `1` PRISMA `paper_9` log (`170 → 171`), and lock `0`-diff offline replay in `packages/pipeline/test/evolutionary-niche-framework.test.ts`.
- **`P9.02-Q3` (Unified Dynamical Formalism & Five Destabilization Regimes)**: Unify Evolutionary Niche Construction, Active Inference, Performative Prediction & Power, and Minimum-Energy Intergenerational Cultural Imitation onto `SPEC.md` §9.6's coupled eco-evolutionary / performative dynamical system (`dx_i/dt = x_i * (u_i(x, E_t) - u_bar(x, E_t))`, `dE_t/dt = gamma * (E*(x) - E_t)`), bridged to `P8.03` and `P9.01` (`#2` dorsal-striatal habit caching, `#5` HPA control/uncertainty reduction, `#9`/`#10` stress-fragile dlPFC & sanction-sensitive rLPFC). Derive `5` exact regimes where environment-shaping destabilizes equilibria: (1) Performative over-sensitivity (`epsilon >= gamma_sc / beta` breaking RRM contraction & splitting `theta_PS` vs. `theta_PO`), (2) Stateful lag & Hopf-bifurcation oscillating tragedy of the commons, (3) Multiplayer & adversarial reflexivity (Narang, Hardt 2016, Lucas 1976, Campbell 1979), (4) Conformist cultural overshoot & evolutionary suicide (Rogers 1988, Whitehead & Richerson 2009, Parvinen 2005, Rankin 2005), and (5) Recursive synthetic bias/collapse & 1987 Black-Scholes tail-break (Taori & Hashimoto 2023, Ensign 2018, MacKenzie & Millo 2003; prose cross-ref to Ring 1B `src-arxiv-2305-17493` vs. `src-arxiv-2404-01413`).
- **`P9.02-Q4` (Six-Pillar Steelmanned Counter-Evidence & Non-Moralism)**: Include `6` counter-evidence pillars: (1) Extended-Phenotype redundancy critique (`Dawkins 2004`, `Scott-Phillips 2014`), (2) FEP Dark-Room & mathematical sparse-coupling limits (`Sun & Firestone 2020`, `Biehl 2021`, `Aguilera 2022`), (3) Arbitrage & 3rd-degree lock-in skepticism (`Liebowitz & Margolis 1995`, `Page 2006`), (4) Rogers' Paradox & critical-social-learning bounds (`Rogers 1988`, `Enquist 2007`, `Muthukrishna 2016`, `Mesoudi & Thornton 2018`), (5) Accumulation-vs.-replacement bounds on recursive model collapse (`Gerstgrasser 2024` prose cross-ref) & 1987 counter-performativity (`MacKenzie & Millo 2003`), and (6) Structural Explanation != Legal/Fiduciary Exoneration plus mechanical Goldwater-Rule clinical-label & pop-neuroscience cliché ban, paired with a bidirectional falsification matrix.
- **`P9.02-Q5` (Isolation, Finding `#96`, Pass `4bm` & Handoffs)**: Append Paper X Finding `#96` (`find-performative-niche-construction-stability-and-destabilization-bounds-2026`, `step_id: 'P9.02'`, `finding_kind: 'cross_ring_paradox'`, `95 → 96`) strictly citing all `48/48` `src-p902-*` IDs (`0` cross-phase bleed, `0` unlinked Wave 2 digests); append Validator **Pass `4bm`** (`5` guards + `6` negative unit tests in `packages/cli/test/pipeline.test.ts`); add handoff tables to `P9.03`, `P9.04`, and `P9.05`; update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P9.02` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Cite strictly peer-reviewed evolutionary biology, theoretical neuroscience, performative ML, cultural evolution, and institutional economics; separate empirical dynamics from metaphorical overreach (explicitly documenting `Biehl 2021` & `Aguilera 2022` FEP scope bounds); separate structural explanation from legal, fiduciary, or regulatory accountability.
  - **Goldwater Rule Guardrail**: Never attach personal clinical or psychiatric labels (`narcissist`, `sociopath`, `psychopath`, `bipolar`) to actors or organizations in affirmative prose or Finding `#96`.
  - **SPDX Snapshot Allowlist**: Emit `storage_mode: 'metadata_only'` (`local_path: null`) for all `48` `src-p902-*` OpenAlex CC0 works (Wave 2 `phase9-cards.ts` generates isolated digests).
  - **Zero WAF/Paywall Bypass & Zero Synthetic SHAs**: Fetch exclusively direct `https://api.openalex.org/works/W...` JSON responses (`CC0-1.0`); compute SHA-256 strictly over raw cached HTTP bytes.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Live OpenAlex & Repo Quirks (ALL 6)**:
  1. **OpenAlex Zero-Credit Direct Endpoint**: Direct `https://api.openalex.org/works/W...` (and `/works/https://doi.org/...`) carries `x-ratelimit-cost-usd: 0` (`x-ratelimit-credits-used: 0`), whereas `/works?search=` consumes the unauthenticated `$0.10/day` IP credit budget. Adapter `#65` fetches strictly by direct `openAlexId` (`W...`).
  2. **Three Caught Wrong-Paper DOI Traps (DO NOT REINTRODUCE)**:
     - `10.48550/arxiv.2011.01885` → `W3096794500` (Zichao Yang nuclear physics) — real Brown, Hod, & Kalemaj (2022) AISTATS is **`10.48550/arxiv.2011.03885` (`W3099382994`)**.
     - `10.1016/j.jtbi.2008.11.022` → `W2074825129` (Anna Grosberg cardiac pumping) — real Whitehead & Richerson (2009) *Evol. Hum. Behav.* is **`10.1016/j.evolhumbehav.2009.02.003` (`W2049805009`)**.
     - `10.1093/oxfordjournals.jleo.a036865` → `W1760251143` (Matthew S. R. Palmer) — real Liebowitz & Margolis (1995) *JLEO* is **`10.1093/oxfordjournals.jleo.a036867` (`W3124694287`)**.
  3. **OpenAlex Canonical Proceedings Redirect (`Hardt et al. 2022`, `W7133193486`)**: Querying `10.48550/arxiv.2203.17232` resolves to `W7133193486`, whose canonical OpenAlex DOI is NeurIPS Curran Associates **`10.52202/068431-1669`** (`2022-01-01`, `74` cites). Lock `expectedDoi: '10.52202/068431-1669'` in Adapter `#65` and document `arXiv:2203.17232` in monograph prose and `AGENTS.md` §6.
  4. **Cross-Reference Without Duplication**: Already-canonical sources (`src-p803-laland-2010`, `src-p803-richerson-2010`, `src-p803-boyd-2011`, `src-p805-friston-2010`, `src-p901-peters-2017`, `src-p901-daw-2005`, `src-p606-oa-arthur-1989-increasing-returns`, `src-p606-oa-david-1985-qwerty-aer`, `src-arxiv-2305-17493`, `src-arxiv-2404-01413`) MUST be cross-referenced strictly in monograph prose — NEVER duplicated in `sources.jsonl` and NEVER placed in Finding `#96`'s `source_ids`.
  5. **Cross-Phase Card Isolation**: `phase4-cards.ts:436` already skips `P5–P11` (`/^P(?:[5-9]|1[0-1])\./`); `ring1b-cards.ts:425` indexes `synthesis_findings.source_ids` globally, so keeping Finding `#96` strictly `src-p902-*` guarantees `0`-diff replays across all `64` existing adapters and preserves `dup_urls = 4` exact.
  6. **Historical Publication-Date Floor (`>= '1900-01-01'`)**: Preserves `Merton (1948)`, `Lucas (1976)`, `Campbell (1979)`, `DiMaggio & Powell (1983)`, and `Rogers (1988)`. Re-query live citation counts from SQLite in Tick 2 Stage 3 before writing monograph prose so zero drift occurs if OpenAlex updates counts between ticks.
- **YAML / Canonical Preservation**: Preserve YAML comments in `data/registries/providers.yaml`; zero edits to `data/evolutionary-dynamics/neuromodulatory-loops.yaml`, `data/evolutionary-dynamics/niche-construction-equilibria.jsonl`, `data/synthesis/mechanisms.yaml`, or `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#65`, Registry & Unit Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/evolutionary-niche-framework.ts`
- Adapter metadata: `id: 'evolutionary-niche-framework'`, `providerId: 'evolutionary-niche-framework-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.9 (mailto:research@example.org)'`, raw cache under `.cache/raw/evolutionary-niche-framework/<YYYY-MM-DD>/`.
- Export pure helpers matching `cognition-genomic-recycling.ts`: `EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS`, `parseOpenAlexNicheFrameworkWork`, `buildEvolutionaryNicheFrameworkAdapter`, `evolutionaryNicheFrameworkAdapter`.
- Fetch & SHA-256-cache **`48` live-verified DOI-locked OpenAlex CC0 works** (`1948-01-01` to `2023-07-03`, **`116,458` cumulative live citations**, mean **`2,426.2`**, `0` URL collisions preserving `dup_urls = 4` exact):

| # | `source_id` | OpenAlex ID | Expected DOI | `published_at` | Live Cites | Thematic Pillar |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | `src-p902-odling-smee-1996` | `W4229646408` | `10.1086/285870` | `1996-04-01` | `767` | P1: Evolutionary Niche Construction & Critics |
| 2 | `src-p902-laland-1999` | `W2089938084` | `10.1073/pnas.96.18.10242` | `1999-08-31` | `683` | P1: Evolutionary Niche Construction & Critics |
| 3 | `src-p902-laland-2000` | `W2103596824` | `10.1017/s0140525x00002417` | `2000-02-01` | `1,310` | P1: Evolutionary Niche Construction & Critics |
| 4 | `src-p902-odling-smee-2013` | `W2113602048` | `10.1086/669266` | `2013-03-01` | `575` | P1: Evolutionary Niche Construction & Critics |
| 5 | `src-p902-laland-2016` | `W2273028709` | `10.1007/s10682-016-9821-z` | `2016-02-03` | `843` | P1: Evolutionary Niche Construction & Critics |
| 6 | `src-p902-dawkins-2004` | `W2172155812` | `10.1023/b:biph.0000036180.14904.96` | `2004-06-01` | `288` | P1: Evolutionary Niche Construction & Critics |
| 7 | `src-p902-scott-phillips-2014` | `W1714942291` | `10.1111/evo.12332` | `2014-01-26` | `322` | P1: Evolutionary Niche Construction & Critics |
| 8 | `src-p902-parvinen-2005` | `W4238470676` | `10.1007/s10441-005-2531-5` | `2005-12-01` | `165` | P1: Evolutionary Niche Construction & Critics |
| 9 | `src-p902-rankin-2005` | `W2106288092` | `10.1111/j.1600-0706.2005.14541.x` | `2005-11-16` | `144` | P1: Evolutionary Niche Construction & Critics |
| 10 | `src-p902-friston-2010-action` | `W2130195834` | `10.1007/s00422-010-0364-z` | `2010-02-11` | `1,018` | P2: Active Inference & Critics |
| 11 | `src-p902-friston-2015` | `W2059320470` | `10.1080/17588928.2015.1020053` | `2015-03-13` | `1,024` | P2: Active Inference & Critics |
| 12 | `src-p902-friston-2017` | `W2552810632` | `10.1162/neco_a_00912` | `2016-11-21` | `1,778` | P2: Active Inference & Critics |
| 13 | `src-p902-constant-2018` | `W2797051230` | `10.1098/rsif.2017.0685` | `2018-04-11` | `250` | P2: Active Inference & Critics |
| 14 | `src-p902-bruineberg-2018` | `W2884852581` | `10.1016/j.jtbi.2018.07.002` | `2018-07-27` | `126` | P2: Active Inference & Critics |
| 15 | `src-p902-da-costa-2020` | `W3001808890` | `10.1016/j.jmp.2020.102447` | `2020-11-05` | `453` | P2: Active Inference & Critics |
| 16 | `src-p902-sun-firestone-2020` | `W3011152563` | `10.1016/j.tics.2020.02.006` | `2020-03-17` | `112` | P2: Active Inference & Critics |
| 17 | `src-p902-biehl-2021` | `W3135899442` | `10.3390/e23030293` | `2021-02-27` | `103` | P2: Active Inference & Critics |
| 18 | `src-p902-aguilera-2022` | `W3164054634` | `10.1016/j.plrev.2021.11.001` | `2021-11-22` | `98` | P2: Active Inference & Critics |
| 19 | `src-p902-perdomo-2020` | `W3034367601` | `10.48550/arxiv.2002.06673` | `2020-11-21` | `390` | P3: Performative Prediction & Power |
| 20 | `src-p902-mendler-dunner-2020` | `W3035048992` | `10.48550/arxiv.2006.06887` | `2020-12-06` | `201` | P3: Performative Prediction & Power |
| 21 | `src-p902-miller-2021` | `W3130512562` | `10.48550/arxiv.2102.08570` | `2021-07-01` | `176` | P3: Performative Prediction & Power |
| 22 | `src-p902-brown-2022` | `W3099382994` | `10.48550/arxiv.2011.03885` | `2022-05-03` | `123` | P3: Performative Prediction & Power |
| 23 | `src-p902-hardt-2022-power` | `W7133193486` | `10.52202/068431-1669` | `2022-01-01` | `74` | P3: Performative Prediction & Power |
| 24 | `src-p902-narang-2023` | `W4223571424` | `10.48550/arxiv.2201.03398` | `2022-05-03` | `39` | P3: Performative Prediction & Power |
| 25 | `src-p902-hardt-2016` | `W2913525780` | `10.1145/2840728.2840730` | `2016-01-14` | `632` | P3: Performative Prediction & Power |
| 26 | `src-p902-ensign-2018` | `W2726816714` | `10.48550/arxiv.1706.09847` | `2018-01-21` | `258` | P3: Performative Prediction & Power |
| 27 | `src-p902-taori-hashimoto-2023` | `W4295123801` | `10.48550/arxiv.2209.03942` | `2023-07-03` | `93` | P3: Performative Prediction & Power |
| 28 | `src-p902-rogers-1988` | `W2060442865` | `10.1525/aa.1988.90.4.02a00030` | `1988-12-01` | `729` | P4: Intergenerational Cultural Imitation |
| 29 | `src-p902-boyd-richerson-1995` | `W1994392563` | `10.1016/0162-3095(94)00073-g` | `1995-03-01` | `489` | P4: Intergenerational Cultural Imitation |
| 30 | `src-p902-henrich-boyd-1998` | `W2096334794` | `10.1016/s1090-5138(98)00018-x` | `1998-07-01` | `1,384` | P4: Intergenerational Cultural Imitation |
| 31 | `src-p902-henrich-gil-white-2001` | `W2091416687` | `10.1016/s1090-5138(00)00071-4` | `2001-05-01` | `3,046` | P4: Intergenerational Cultural Imitation |
| 32 | `src-p902-laland-2004` | `W2103702476` | `10.3758/bf03196002` | `2004-02-01` | `1,839` | P4: Intergenerational Cultural Imitation |
| 33 | `src-p902-enquist-2007` | `W2164750797` | `10.1525/aa.2007.109.4.727` | `2007-12-01` | `286` | P4: Intergenerational Cultural Imitation |
| 34 | `src-p902-whitehead-richerson-2009` | `W2049805009` | `10.1016/j.evolhumbehav.2009.02.003` | `2009-04-22` | `129` | P4: Intergenerational Cultural Imitation |
| 35 | `src-p902-rendell-2010` | `W2038900621` | `10.1126/science.1184719` | `2010-04-08` | `969` | P4: Intergenerational Cultural Imitation |
| 36 | `src-p902-muthukrishna-2016` | `W766367187` | `10.1016/j.evolhumbehav.2015.05.004` | `2015-05-30` | `246` | P4: Intergenerational Cultural Imitation |
| 37 | `src-p902-kendal-2018` | `W2797686506` | `10.1016/j.tics.2018.04.003` | `2018-05-11` | `760` | P4: Intergenerational Cultural Imitation |
| 38 | `src-p902-mesoudi-thornton-2018` | `W2808453012` | `10.1098/rspb.2018.0712` | `2018-06-13` | `516` | P4: Intergenerational Cultural Imitation |
| 39 | `src-p902-merton-1948` | `W4254006061` | `10.2307/4609267` | `1948-01-01` | `3,638` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 40 | `src-p902-lucas-1976` | `W2070720254` | `10.1016/s0167-2231(76)80003-6` | `1976-01-01` | `7,976` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 41 | `src-p902-campbell-1979` | `W2151557482` | `10.1016/0149-7189(79)90048-x` | `1979-01-01` | `1,445` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 42 | `src-p902-dimaggio-powell-1983` | `W3123282572` | `10.2307/2095101` | `1983-04-01` | `63,398` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 43 | `src-p902-liebowitz-margolis-1995` | `W3124694287` | `10.1093/oxfordjournals.jleo.a036867` | `1995-04-01` | `1,378` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 44 | `src-p902-pierson-2000` | `W2147111138` | `10.2307/2586011` | `2000-06-01` | `12,305` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 45 | `src-p902-mackenzie-millo-2003` | `W3121178381` | `10.1086/374404` | `2003-07-01` | `1,993` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 46 | `src-p902-page-2006` | `W4243557303` | `10.1561/100.00000006` | `2006-01-15` | `1,020` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 47 | `src-p902-weitz-2016` | `W2549525793` | `10.1073/pnas.1604096113` | `2016-11-08` | `445` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |
| 48 | `src-p902-tilman-2020` | `W3006462484` | `10.1038/s41467-020-14531-6` | `2020-02-14` | `422` | P5: Reflexivity, Lock-In & Eco-Evo Dynamics |

- Emit `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `databasesQueried: ['openalex', 'evolutionary-niche-framework-sources']`, `n_identified: 48`, `n_screened: 48`, `n_included: 48`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `evolutionaryNicheFrameworkAdapter` as Adapter **`#65`** in `ADAPTER_REGISTRY` (update comment `P2.02 - P9.01` → `P2.02 - P9.02`).
- Add `'evolutionary-niche-framework-sources': { minIntervalMs: 120, maxConcurrent: 4 }` and `'evolutionary-niche-framework': { minIntervalMs: 120, maxConcurrent: 4 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/evolutionary-niche-framework.test.ts`
- Deterministic tests covering: (1) OpenAlex parser `expectedDoi` mismatch rejection (incl. `Hardt 2022` `10.52202/068431-1669`), (2) `>= '1900-01-01'` historical publication-date preservation (`1948`, `1976`, `1979`, `1983`, `1988`), (3) exact `48` unique `src-p902-*` specs and DOIs (verifying none of the 3 caught trap DOIs appear), (4) `0` `canonical_url` collisions against canonical `data/observations/sources.jsonl`, and (5) `0`-diff / `0`-conflict offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validator Pass `4bm` & Negative Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Keep `packages/cli/src/db-builder.ts` untouched (`71` SQL views / `72` JSON exports).
- Append **Pass `4bm`** after Pass `4bl` (gated on `p4bmSources.length > 0 || p4bmFindings.length > 0` so minimal synthetic fixtures stay green) enforcing **`5` mechanical guards**:
  1. **`src-p902-*` Provenance & Zero-Unreferenced Lock**: `>= 48` `src-p902-*` sources; zero duplicate `canonical_url`s across `sources`; zero bare-root URLs; lowercase 64-hex non-repeated SHA-256 (zero synthetic `JSON.stringify` metadata SHA-256); `storage_mode` is `'metadata_only'`, `'structured_digest_only'`, or permissive `'full_markdown_snapshot'` (Wave-2-safe); `100%` of `src-p902-*` IDs cited in `P9.02` `synthesis_findings` (`0` unreferenced).
  2. **Paper X Finding `#96` (`P9.02`) Isolation & Epistemic Hygiene**: `>= 1` `synthesis_findings` row with `step_id === 'P9.02'`; `source_ids` strictly `src-p902-*` (`0` cross-phase bleed); `counter_evidence_and_limits.trim().length >= 120`, `falsification_trigger.trim().length >= 80`, non-null `baseline_or_prior_refuted` (`>= 20` chars); anti-pop-neuroscience & Goldwater-Rule clinical-label ban across `title`, `headline_claim`, `quantitative_effect_summary`, `baseline_or_prior_refuted`, and `counter_evidence_and_limits`; zero bash-`$` magnitude corruption.
  3. **Monograph Existence, Encoding, Hygiene & Structural Anchors**: `content/evolutionary-dynamics/performative-niche-construction-framework.md` exists, `>= 6,000` bytes, zero `file://` URIs, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` magnitude corruption, and contains required section anchors (`Performative Niche Construction`, `Active Inference`, `Destabilization`, `Counter-Evidence`, `Falsification`).
  4. **Prerequisite Non-Regression Guard**: Confirm `neuromodulatory_loops.length >= 10` and `brain_subsystems.length >= 12` remain intact.
  5. **Zero Premature Mutation Guard**: Confirm `P9.02` finding links `mech-performative-niche-construction-power-ess` while `niche_construction_equilibria` schema integrity remains valid (backward-safe once `P9.03` populates it).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(72)` unchanged.
- Add **`6` Pass `4bm` negative unit tests**: (a) unreferenced `src-p902-*` source, (b) non-`src-p902-*` bleed inside `P9.02` Finding `#96`, (c) missing/short `counter_evidence_and_limits` or null `baseline_or_prior_refuted`, (d) banned pop-neuroscience / Goldwater-Rule term in `P9.02` Finding `#96`, (e) synthetic JSON-metadata SHA on `src-p902-*`, and (f) missing/short monograph or `file://` URI / missing structural anchor in `performative-niche-construction-framework.md`.

---

### Component 3 — Canonical Data, Monograph & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `evolutionary-niche-framework-sources` (`ring: '3D'`, `tier: A4`, `auth_mode: none`, `license_spdx: 'CC0-1.0'`, `canonical_targets: ['sources']`), preserving all YAML comments (`68 → 69`).

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync evolutionary-niche-framework && bun run merge <run-id> --apply` (expected: `sources: 2,669 → 2,717` with `dup_urls = 4` exact, `prisma_logs: 170 → 171`). Leave `neuromodulatory-loops.yaml` (`10`), `niche-construction-equilibria.jsonl` (`0`), and `mechanisms.yaml` (`8`) untouched.

#### [NEW] `content/evolutionary-dynamics/performative-niche-construction-framework.md`
- SQLite-anchored 9-section Ring 3D formalization monograph:
  1. **Executive Formalization & Core Adaptive-Network Law**: Precise formal statement separating structural environment-shaping from normative claims.
  2. **Cross-Tradition Structural Isomorphism Table**: Evolutionary Niche Construction × Active Inference × Performative Prediction × Intergenerational Cultural Imitation mapped directly onto `SPEC.md` §9.6's coupled dynamical system (`dx_i/dt = x_i * (u_i(x, E_t) - u_bar(x, E_t))`, `dE_t/dt = gamma * (E*(x) - E_t)`).
  3. **Upstream Couplings From `P8.03` & `P9.01`**: Live SQLite summary of `v_neuromodulatory_loops` (`#1`, `#2`, `#5`, `#9`, `#10`) and `v_brain_subsystems` (`12` subsystems) showing why cultural niches adapt orders of magnitude faster than DNA and how dorsal-striatal habit caching, HPA control-seeking, and stress-fragile dlPFC feed environment-shaping.
  4. **Minimum-Energy Intergenerational Policy Inheritance**: `Rogers 1988`, `Boyd & Richerson 1995`, `Henrich & Boyd 1998`, `Henrich & Gil-White 2001`, `Laland 2004`, `Rendell 2010`, `DiMaggio & Powell 1983`, `Pierson 2000`.
  5. **Five Mathematical & Empirical Destabilization Regimes**: (a) Performative over-sensitivity (`epsilon >= gamma_sc / beta` breaking RRM contraction & separating `theta_PS` vs. `theta_PO`), (b) Stateful lag & Hopf-bifurcation oscillating tragedy of the commons (`Weitz 2016`, `Tilman 2020`, `Brown 2022`, `Laland 1999`), (c) Multiplayer & adversarial reflexivity (`Narang 2023`, `Hardt 2016`, `Lucas 1976`, `Campbell 1979`), (d) Conformist cultural overshoot & evolutionary suicide (`Rogers 1988`, `Whitehead & Richerson 2009`, `Parvinen 2005`, `Rankin 2005`), and (e) Recursive synthetic bias/collapse & 1987 Black-Scholes tail-break (`Taori & Hashimoto 2023`, `Ensign 2018`, `MacKenzie & Millo 2003`; prose cross-ref to Ring 1B `src-arxiv-2305-17493` vs. `src-arxiv-2404-01413`).
  6. **Six-Pillar Steelmanned Counter-Evidence**: `Dawkins 2004`/`Scott-Phillips 2014`, `Sun & Firestone 2020`/`Biehl 2021`/`Aguilera 2022`, `Liebowitz & Margolis 1995`/`Page 2006`, `Rogers 1988`/`Enquist 2007`/`Muthukrishna 2016`, `Gerstgrasser 2024` accumulation vs. replacement (prose cross-ref), and structural non-moralism != legal/fiduciary exoneration.
  7. **Bidirectional Falsification Matrix**: Concrete thresholds refuting strong Performative Lock-In vs. frictionless zero-lock-in arbitrage.
  8. **OpenAlex `48/48` Citation Triangulation Summary**: Exact live SQLite cumulative/mean/top-cited summary of `src-p902-*`, documenting the 3 caught DOI traps and `Hardt 2022` canonical NeurIPS DOI `10.52202/068431-1669`.
  9. **Downstream Phase 9 Handoffs**: Case-ledger dimensions for `P9.03`, accountability audit hooks for `P9.04`, coupled-ODE parameter definitions for `P9.05` (`bun run analyze:power-equilibria`), and forecast targets for `P9.06`.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper X Finding `#96`**: `find-performative-niche-construction-stability-and-destabilization-bounds-2026` (`step_id: 'P9.02'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['3D', '3C', '1B', '2', '3B']`, `paper_ids: ['paper_9', 'paper_8', 'paper_2', 'paper_3', 'paper_7', 'paper_10']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-performative-niche-construction-power-ess', 'mech-slopification-to-wave3-telemetry']`, `linked_blocker_ids: ['blk/static-data-exhaustion', 'blk/capex-depreciation-patience', 'blk/liability-insurability-trust']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-d-physical-institutional-saturation', 'regime-e-bubble-reset-digestion']`, citing strictly all `48/48` `src-p902-*` IDs).
- Update `ATTRIBUTION.md` with `evolutionary-niche-framework-sources` (OpenAlex CC0).
- Record `P9.02` quirks (Adapter `#65`, Pass `4bm`, 3 caught DOI traps, `Hardt 2022` canonical DOI `10.52202/068431-1669`, OpenAlex zero-credit direct endpoint) in `AGENTS.md` §6 and refresh row counts (`sources: 2,717`, `prisma_logs: 171`, `synthesis_findings: 96`, `providers: 69`).
- Mark **`P9.02`** as `[x]` with date (`2026-12-30`) and concise empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS p902_cnt, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_cnt, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS meta_cnt, SUM(citation_count) AS total_cites, ROUND(AVG(citation_count), 1) AS mean_cites, MIN(published_at) AS min_pub, MAX(published_at) AS max_pub FROM sources WHERE source_id LIKE 'src-p902-%';"` *(expect `48, 48, 48, ~116458, ~2426.2, 1948-01-01, 2023-07-03`)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT finding_kind, COUNT(*) AS cnt FROM synthesis_findings GROUP BY finding_kind ORDER BY cnt DESC;"` *(expect `cross_ring_paradox: 39`, total `96`)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM neuromodulatory_loops) AS loops, (SELECT COUNT(*) FROM niche_construction_equilibria) AS niche, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM providers) AS providers;"` *(expect `10, 0, 171, 69`)*
   - `bun run query "SELECT id, primary_neuromodulator_class, evolutionary_conservation_level, source_count FROM v_neuromodulatory_loops ORDER BY conservation_order, class_order, id;"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check OpenAlex DOIs, publication dates, and live citation counts directly from cached raw JSON bytes and report any drift vs. Tick 1 baseline (`116,458`).
   - Steelman all six counter-evidence pillars (`Dawkins 2004`, `Scott-Phillips 2014`, `Sun & Firestone 2020`, `Biehl 2021`, `Aguilera 2022`, `Liebowitz & Margolis 1995`, `Page 2006`, `Rogers 1988`, `Enquist 2007`, `Muthukrishna 2016`, `MacKenzie & Millo 2003`, `Gerstgrasser 2024` accumulation vs. replacement).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Zero-Diff Offline-Replay Tests**:
   - `bun test packages/pipeline/test/evolutionary-niche-framework.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync evolutionary-niche-framework --offline --dry-run && bun run sync evolutionary-neuromodulation --offline --dry-run && bun run sync cognition-genomic-recycling --offline --dry-run && bun run sync ring1b-cards --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync phase6-cards --offline --dry-run && bun run sync phase7-cards --offline --dry-run && bun run sync phase8-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift across all `9` adapters)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; verifies `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4bm`, `build:db` w/ `71` SQL / `72` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P9.02): formalize performative niche construction framework and 48 OpenAlex CC0 citations" --branch auto/phases-4-8 --mode implement --unit phase_9_step_02 --step P9.02 --json`
