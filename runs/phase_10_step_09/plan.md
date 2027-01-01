# Implementation Plan — `P10.09` (`Model 75-Year Software Survival Curves, Hazard Rates & Ownership-Revocability Regimes`)

## Goal Description
Build the deterministic Ring 2C survival, competing-risks, and ownership-revocability analyzer (`bun run analyze:software-history [--json]`, `packages/cli/src/software-history.ts`) backed by SQLite **View `#80 v_software_survival_panel`** (`296` rows, `1:1` over `v_software_product_cohort`; `79 → 80` SQL views / `80 → 81` JSON exports incl. `summary.json`) and zero-auth **Adapter `#79`** (`packages/pipeline/src/adapters/software-survival-methodology.ts`) ingesting **`40/40`** live-verified DOI-locked OpenAlex `CC0-1.0` `metadata_only` works (`1958-06-01` to `2019-09-01`, **`207,904` cumulative live citations**, mean **`5,197.6`**, `0` URL collisions keeping `dup_urls = 4` exact). Quantify segment-stratified Kaplan-Meier survival curves, Nelson-Aalen hazards, RMST, exact Mantel-Haenszel log-rank tests, Cox PH hazard ratios, Aalen-Johansen competing-risks CIFs, dual anti-immortal-time controls (exact Mantel-Byar `1974` + Simon-Makuch + landmarks for perpetual→subscription switching; exogenous `t = 0` `initial_ownership_regime` reversing end-of-life migration bias), `3×3` ownership-revocability transition ratchet (`8.3% → 85.7%`), disjoint `supply_layer` pre-AI vs. AI-era launch deltas, and explicit left-truncation / Manski `zombie` bounds — with **`pooledSoftwareSurvivalScore: null`** (zero cross-era or cross-registry grand-mean pooling).

Register `software-survival-methodology-sources` in `data/registries/providers.yaml` (`80 → 81`, preserving YAML comments), emit **`1` `PrismaScreeningLog`** (`paper_id: 'paper_10'`, `188 → 189`), append **Validator Pass `4ca`** (`6` mechanical guards + `>= 8` negative tests in `packages/cli/test/pipeline.test.ts`), author the SQLite- and `analyze:software-history`-anchored **10-section monograph** `content/software/software-survival-and-ownership-regimes.md` (`>= 8,000` bytes), and append **Paper XII Finding `#109`** (`find-75-year-software-survival-immortal-time-collapse-and-revocability-ratchet-2026`, `finding_kind: 'empirical_law'`, `synthesis_findings: 108 → 109`, strictly citing all **`40/40` `src-p1009-oa-*` IDs** with `0` cross-phase bleed). Expected Tick 2 canonical delta: **`85,409 → 85,452`** rows across **`63/67`** populated tables (`+40` `sources` `3,503 → 3,543`, `+1` `providers` `80 → 81`, `+1` `prisma_logs` `188 → 189`, `+1` `synthesis_findings` `108 → 109`). Keep `DATASET_MANIFEST.length === 67`, `software_product_cohort` (`296`), `software_supply_series` (`1,004`), `saas_market_panel` (`0`, reserved for `P11.01`), `post_ai_archetypes` (`0`), `policy_social_events` (`216`: `185` non-Ring-2C + `31` Ring 2C), `orgs` (`559`), and `data/synthesis/mechanisms.yaml` (`10`, both Ring 2C/2D mechanisms at `structural_hypothesis`) byte-untouched.

**`ROADMAP.md` Completion Gate (`[THEORY]`)**: Build deterministic CLI analyzer (`bun run analyze:software-history [--json]`) computing segment-stratified Kaplan-Meier survival curves, hazard ratios, pre-AI vs. AI-era launch deltas, and ownership-revocability transitions with explicit left-truncation and survivorship bounds (zero cross-era grand-mean pooling).

---

## Locked Decisions From `grill.md`
- **`P10.09-Q1` (Five-Module Survival, Competing-Risks & Dual Anti-Immortal-Time Architecture + Scope Boundary)**: Keep `DATASET_MANIFEST.length === 67` (`63/67` populated), prerequisite tables, and `data/synthesis/mechanisms.yaml` (`10`, `structural_hypothesis`) byte-untouched. Implement the zero-dependency **M1–M5** survival and regime suite in `packages/cli/src/software-history.ts` with `pooledSoftwareSurvivalScore: null`: M1 (KM, Nelson-Aalen, RMST, log-rank, Cox PH w/ Breslow & Efron ties + time-split PH diagnostics; strict `S(t) = null` beyond `maxObservedT`; exogenous `release_year` launch epochs), M2 (Aalen-Johansen competing risks; exact Mantel-Byar `n=98` dated + `n=100` midpoint + Simon-Makuch + `L ∈ {5,10,15,20}` yr landmarks; exogenous `t=0` `initial_ownership_regime` KM), M3 (`3×3` ownership-revocability transition matrix, `8.3% → 85.7%` ratchet, View `#79` calendar-time policy overlay, user-utility vs. vendor-entity survival), M4 (disjoint `supply_layer` × `series_kind` `2021/2022 → 2025/2026` deltas w/ negative controls & spam/purge wedges), and M5 (`ψ ∈ {1×,2×,5×,10×}` left-truncation sweeps + Manski `zombie` bounds).
- **`P10.09-Q2` (SQLite View `#80 v_software_survival_panel` & CLI Analyzer)**: Append View `#80 v_software_survival_panel` (`296` rows `1:1` over `v_software_product_cohort`, `79 → 80` SQL / `80 → 81` JSON exports incl. `summary.json`, updating `packages/cli/test/pipeline.test.ts:146` `80 → 81`, `0` `'other'` classifications); build zero-dependency `packages/cli/src/software-history.ts` + CLI `bun run analyze:software-history [--json]` + pure-math & live-SQLite tests in `packages/cli/test/software-history.test.ts`.
- **`P10.09-Q3` (Zero-Auth Adapter `#79` `software-survival-methodology.ts` & `providers.yaml` `#81`)**: Register `providers.yaml` `#81` (`80 → 81`, preserving YAML comments) and build zero-auth Adapter `#79` (`id: 'software-survival-methodology'`, `providerId: 'software-survival-methodology-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`, `p1009-` cache slugs, `{ minIntervalMs: 150, maxConcurrent: 2 }`, reusing `parseOpenAlexHistoryWork` from `./software-cohort-desktop.ts`) fetching `40/40` direct DOI-locked OpenAlex `CC0-1.0` works (`1958–2019`, `207,904` live citations, `dup_urls = 4` exact, `local_path: null` pending Wave 2) + `1` `PrismaScreeningLog` (`188 → 189`), mechanically banning `data.sec.gov/api/xbrl/companyfacts/`, `1` wrong-paper DOI trap, `4` HTTP-`404` JSTOR DOIs, and `4` canonical overlaps; `0`-diff offline replay.
- **`P10.09-Q4` (Six-Pillar Steelmanned Counter-Evidence & Bidirectional `2027–2035` Falsification Matrix)**: Embed all `6` counter-evidence pillars (left-truncation notability bias, informative censoring / M&A competing risks / `zombie` ambiguity, small-sample short `<= 4 yr` follow-up & non-PH, legitimate cloud/subscription welfare gains, registry-level OSS abandonment vs. curated landmarks, supply-surge vs. commercial-survival separation) plus bidirectional `2027–2035` falsification thresholds with strict non-investment-advice framing.
- **`P10.09-Q5` (Cross-Phase Zero-Diff Isolation, Validator Pass `4ca`, Finding `#109` & 10-Section Monograph)**: Append Pass `4ca` (`6` mechanical guards + `>= 8` negative test assertions in `pipeline.test.ts`), author 10-section monograph `content/software/software-survival-and-ownership-regimes.md` (`>= 8,000` bytes), append Paper XII Finding `#109` (`empirical_law`, strictly `40/40` `src-p1009-oa-*` isolated, `108 → 109`), hand off cleanly to `P10.10`/`P11.03`/`P11.07`/`P12.11`, and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P10.09 [x]`) in Tick 2.

---

## Guardrails & Verified `2026-12-30` Live Upstream Quirks
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - *Metadata-Only & SPDX Allowlist*: All `40` `src-p1009-oa-*` sources emit `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null` (deferred cleanly to Phase 10 Wave 2 `phase10-cards.ts`). Zero paywall HTML scraping, zero synthetic hashes.
  - *Anti-Survivorship & Left-Truncation Discipline*: Report `S(t) = null` whenever `t > maxObservedT`, explicitly flag retrospective `era_class` as outcome-contaminated, report exogenous `t = 0` launch epochs & initial ownership regimes as primary, and include `ψ` left-truncation + Manski `zombie` bounds.
  - *Zero Cross-Era Grand-Mean Pooling*: `pooledSoftwareSurvivalScore: null` enforced mechanically in analyzer and tests.
  - *Non-Investment-Advice Rule*: Strictly academic economic/biostatistical research — ban `"investment advice"`, `"buy rating"`, `"strong buy"`, `"price target"` inside Finding `#109` and monograph prose.
  - *Cross-Phase Reservations & Zero-Diff Isolation*: Reserve `data.sec.gov/api/xbrl/companyfacts/CIK*.json` strictly for `P11.01` (`saas-edgar-panel.ts`). Keep `mechanisms.yaml` (`10`), `software_product_cohort` (`296`), `software_supply_series` (`1,004`), `policy_social_events` (`216`), `orgs` (`559`), and `dup_urls = 4` untouched so all `78` prior adapters remain `0`-diff offline-replayable.
- **Verified `2026-12-30` Live Upstream & Cohort Quirks**:
  1. **Direct Zero-Credit OpenAlex Pacing & Historical Date Floor**: Fetch strictly `/works/W...` (`{ minIntervalMs: 150, maxConcurrent: 2 }`), enforcing `HISTORICAL_DATE_FLOOR = '1900-01-01'` (preserving `1958–1999` works). Re-query live citation counts from SQLite during Tick 2 Stage 3 before finalizing monograph prose.
  2. **Four Excluded Already-Canonical OpenAlex URLs (`EXCLUDED_CANONICAL_P1009_URLS`, Prose Cross-Reference Only)**: `https://api.openalex.org/works/W2112390372` (*Bresnahan & Greenstein 1999*), `https://api.openalex.org/works/W3125061297` (*Farrell & Klemperer 2007*), `https://api.openalex.org/works/W2766195476` (*Decan et al. 2019*), and `https://api.openalex.org/works/W3090035558` (*Zhou et al. 2020*).
  3. **Five Caught DOI Traps (`BANNED_P1009_TRAP_DOIS`, Banned Mechanically in Unit Tests)**:
     - `10.1007/s10664-019-09686-w` — wrong paper (*Minku* hyperparameter tuning, NOT Avelino et al.; replaced with verified `10.1109/esem.2019.8870181` `W2981180236`).
     - `10.2307/4615704` — HTTP `404` on OpenAlex (attempted Aalen & Johansen 1978; replaced with Putter, Fiocco & Geskus 2007 `10.1002/sim.2712` `W2057847137`).
     - `10.2307/2006592` — HTTP `404` on OpenAlex (attempted Manski 1990; replaced with Manski 1997 `10.2307/2171738` `W1967638208`).
     - `10.2307/2118212` — HTTP `404` on OpenAlex (attempted Klepper 1996; replaced with Klepper 2002 `10.2307/2696374` `W2006833526` + Gort & Klepper 1982 `10.2307/2232554` `W2006484379`).
     - `10.2307/1814809` — HTTP `404` on OpenAlex (attempted Katz & Shapiro 1985; excluded cleanly).
  4. **Four Cohort Survival Edge Cases Verified in Live SQLite (`v_software_product_cohort`, `n = 296`)**:
     - `5` same-year `0`-yr exits (`38-studios-amalur`, `quibi-streaming`, `meta-galactica`, `casetext-cocounsel`, `sony-concord`) → mapped to `analysis_duration_years = 0.5` so Cox/log-rank/KM evaluate finite positive survival times.
     - `2` undated broad perpetual→recurring switchers (`google-stadia` `2019→2023 sunset`, `caldera-openlinux` `1997→2007 failed_bankrupt`, both with `pricing_shift_year: null`) → primary Mantel-Byar uses `n = 98` dated rows (`O1=0, E1=2.5098, chi²=3.1901`), plus explicit `n = 100` midpoint-imputed sensitivity (`t_sw = dur/2`: `O1=2, E1=2.6698, chi²=0.2110`).
     - `32` undated `zombie` rows (`failure_or_exit_year: null`) → primary models right-censor at `2026`, bounded in M5 by Manski worst-case (all die at `release_year + max(1, obs/2)`) vs. best-case (survive past `2026`) intervals.
     - Retrospective `era_class = 'pre_ai'` (`74` rows, `0` active / `0` zombie by construction) → never used for causal survival claims; primary era comparisons use exogenous `release_year` launch epochs (`1948–1989`, `1990–2007`, `2008–2021`, `2022–2026`).
  5. **Write Policy (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.

---

## Proposed Changes

### Component 1 — Zero-Auth OpenAlex Adapter `#79`, Rate-Limiter & Unit Tests (`packages/pipeline`, `data/registries/providers.yaml`)

#### [NEW] `packages/pipeline/src/adapters/software-survival-methodology.ts`
- Adapter metadata: `id: 'software-survival-methodology'`, `providerId: 'software-survival-methodology-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`.
- Reuse pure tested parser `parseOpenAlexHistoryWork` from `./software-cohort-desktop.ts` with `HISTORICAL_DATE_FLOOR = '1900-01-01'` (verify DOI lock, preserve `1958–1999` dates, output `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null`).
- Cache layout under `.cache/raw/software-survival-methodology/<YYYY-MM-DD>/` with `p1009-oa-w*.json` slugs (`40` files).
- Export pure testable symbols: `SOFTWARE_SURVIVAL_METHODOLOGY_PROVIDER_ID`, `SOFTWARE_SURVIVAL_WORKS` (`40` specs), `EXCLUDED_CANONICAL_P1009_URLS` (`4`), `BANNED_P1009_TRAP_DOIS` (`5`), `buildSoftwareSurvivalMethodologyAdapter`, `softwareSurvivalMethodologyAdapter`.
- Emit strictly JSONL: `sources` (`40` `src-p1009-oa-*` rows) and `prisma_logs` (`1` `paper_10` screening log: `n_identified: 49`, `n_deduplicated: 4`, `n_screened: 45`, `n_excluded_by_reason: { wrong_paper_doi_trap: 1, nonexistent_jstor_doi_404: 4 }`, `n_included: 40`).

- **Complete `40` Live-Verified Non-Colliding DOI-Locked OpenAlex `CC0-1.0` Works** (`P1 = 133,636`, `P2 = 49,889`, `P3 = 19,338`, `P4 = 5,041`; Total = **`207,904`**, Mean = **`5,197.6`**, `0` URL collisions):

| # | Pillar | `source_id` | `openAlexId` | `expectedDoi` | Published | Live Cites | Authors / Title |
| :---: | :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | P1 | `src-p1009-oa-kaplan-meier-1958` | `W3041047318` | `10.1080/01621459.1958.10501452` | `1958-06-01` | `52,956` | Edward L. Kaplan, Paul Meier — Nonparametric Estimation from Incomplete Observations |
| 2 | P1 | `src-p1009-oa-cox-1972` | `W3147894994` | `10.1111/j.2517-6161.1972.tb00899.x` | `1972-01-01` | `50,130` | David Roxbee Cox — Regression Models and Life-Tables |
| 3 | P1 | `src-p1009-oa-peto-peto-1972` | `W2187668060` | `10.2307/2344317` | `1972-01-01` | `3,946` | Richard Peto, Julian Peto — Asymptotically Efficient Rank Invariant Test Procedures |
| 4 | P1 | `src-p1009-oa-nelson-1972` | `W4233019352` | `10.1080/00401706.1972.10488991` | `1972-11-01` | `1,038` | Wayne B. Nelson — Theory and Applications of Hazard Plotting for Censored Failure Data |
| 5 | P1 | `src-p1009-oa-breslow-1974` | `W2171720857` | `10.2307/2529620` | `1974-03-01` | `2,169` | N. E. Breslow — Covariance Analysis of Censored Survival Data |
| 6 | P1 | `src-p1009-oa-efron-1977` | `W1979816698` | `10.1080/01621459.1977.10480613` | `1977-09-01` | `1,575` | Bradley Efron — The Efficiency of Cox's Likelihood Function for Censored Data |
| 7 | P1 | `src-p1009-oa-aalen-1978` | `W2085107973` | `10.1214/aos/1176344247` | `1978-07-01` | `1,894` | Odd Olai Aalen — Nonparametric Inference for a Family of Counting Processes |
| 8 | P1 | `src-p1009-oa-fine-gray-1999` | `W2038981426` | `10.1080/01621459.1999.10474144` | `1999-06-01` | `15,523` | Jason P. Fine, Robert J. Gray — A Proportional Hazards Model for the Subdistribution of a Competing Risk |
| 9 | P1 | `src-p1009-oa-putter-fiocco-geskus-2007` | `W2057847137` | `10.1002/sim.2712` | `2006-10-10` | `3,018` | Hein Putter, Marta F. Fiocco, Ronald Bertus Geskus — Tutorial in biostatistics: competing risks and multi-state models |
| 10 | P1 | `src-p1009-oa-royston-parmar-2013` | `W2072013249` | `10.1186/1471-2288-13-152` | `2013-12-07` | `1,387` | Patrick J Royston, Mahesh Parmar — Restricted mean survival time: an alternative to the hazard ratio |
| 11 | P2 | `src-p1009-oa-mantel-byar-1974` | `W2003664440` | `10.1080/01621459.1974.10480131` | `1974-03-01` | `475` | Nathan Mantel, David P. Byar — Evaluation of Response-Time Data Involving Transient States |
| 12 | P2 | `src-p1009-oa-turnbull-1976` | `W2121493622` | `10.1111/j.2517-6161.1976.tb01597.x` | `1976-07-01` | `2,155` | Bruce W. Turnbull — The Empirical Distribution Function with Arbitrarily Grouped, Censored and Truncated Data |
| 13 | P2 | `src-p1009-oa-heckman-1979` | `W2139122730` | `10.2307/1912352` | `1979-01-01` | `34,500` | James J. Heckman — Sample Selection Bias as a Specification Error |
| 14 | P2 | `src-p1009-oa-brookmeyer-crowley-1982` | `W2330814896` | `10.2307/2530286` | `1982-03-01` | `947` | Ron Brookmeyer, John J. Crowley — A Confidence Interval for the Median Survival Time |
| 15 | P2 | `src-p1009-oa-anderson-cain-gelber-1983` | `W4239330499` | `10.1200/jco.1983.1.11.710` | `1983-11-01` | `1,309` | J R Anderson, Kevin C. Cain, Richard D. Gelber — Analysis of survival by tumor response |
| 16 | P2 | `src-p1009-oa-simon-makuch-1984` | `W2110608811` | `10.1002/sim.4780030106` | `1984-01-01` | `418` | Richard M Simon, Robert W. Makuch — A non-parametric graphical representation of survival and occurrence of an event |
| 17 | P2 | `src-p1009-oa-woodroofe-1985` | `W2017906473` | `10.1214/aos/1176346584` | `1985-03-01` | `600` | Michael B. Woodroofe — Estimating a Distribution Function with Truncated Data |
| 18 | P2 | `src-p1009-oa-grambsch-therneau-1994` | `W1966714873` | `10.1093/biomet/81.3.515` | `1994-08-01` | `6,742` | Patricia M. Grambsch, Terry M. Therneau — Proportional hazards tests and diagnostics based on weighted residuals |
| 19 | P2 | `src-p1009-oa-manski-1997` | `W1967638208` | `10.2307/2171738` | `1997-11-01` | `489` | Charles F. Manski — Monotone Treatment Response |
| 20 | P2 | `src-p1009-oa-suissa-2008` | `W2111714917` | `10.1093/aje/kwm324` | `2008-01-07` | `2,254` | Samy Suissa — Immortal Time Bias in Pharmacoepidemiology |
| 21 | P3 | `src-p1009-oa-gort-klepper-1982` | `W2006484379` | `10.2307/2232554` | `1982-09-01` | `1,856` | Michael Gort, Steven Klepper — Time Paths in the Diffusion of Product Innovations |
| 22 | P3 | `src-p1009-oa-jovanovic-1982` | `W2013915050` | `10.2307/1912606` | `1982-05-01` | `5,946` | Boyan Jovanovic — Selection and the Evolution of Industry |
| 23 | P3 | `src-p1009-oa-freeman-carroll-hannan-1983` | `W2045194912` | `10.2307/2094928` | `1983-10-01` | `2,260` | John Freeman, Glenn Robert Carroll, Michael T. Hannan — The Liability of Newness: Age Dependence in Organizational Death Rates |
| 24 | P3 | `src-p1009-oa-dunne-roberts-samuelson-1988` | `W1998891651` | `10.2307/2555454` | `1988-01-01` | `2,018` | Timothy Dunne, Mark J. Roberts, Larry Samuelson — Patterns of Firm Entry and Exit in U.S. Manufacturing Industries |
| 25 | P3 | `src-p1009-oa-klepper-graddy-1990` | `W2008371481` | `10.2307/2555491` | `1990-01-01` | `912` | Steven Klepper, Elizabeth A. Graddy — The Evolution of New Industries and the Determinants of Market Structure |
| 26 | P3 | `src-p1009-oa-hopenhayn-1992` | `W2017299421` | `10.2307/2951541` | `1992-09-01` | `3,431` | Hugo A. Hopenhayn — Entry, Exit, and Firm Dynamics in Long Run Equilibrium |
| 27 | P3 | `src-p1009-oa-suarez-utterback-1995` | `W3121972476` | `10.1002/smj.4250160602` | `1995-01-01` | `1,037` | Fernando F. Suárez, James M. Utterback — Dominant designs and the survival of firms |
| 28 | P3 | `src-p1009-oa-agarwal-gort-1996` | `W2035638978` | `10.2307/2109796` | `1996-08-01` | `595` | Rajshree Agarwal, Michael Gort — The Evolution of Markets and Entry, Exit and Survival of Firms |
| 29 | P3 | `src-p1009-oa-christensen-suarez-utterback-1998` | `W2162063374` | `10.1287/mnsc.44.12.s207` | `1998-12-01` | `794` | Clayton M. Christensen, Fernando F. Suárez, James M. Utterback — Strategies for Survival in Fast-Changing Industries |
| 30 | P3 | `src-p1009-oa-klepper-2002` | `W2006833526` | `10.2307/2696374` | `2002-01-01` | `489` | Steven Klepper — Firm Survival and the Evolution of Oligopoly |
| 31 | P4 | `src-p1009-oa-greenstein-1993` | `W2073039539` | `10.2307/2555951` | `1993-01-01` | `165` | Shane M. Greenstein — Did Installed Base Give an Incumbent Any (Measurable) Advantages in Federal Computer Procurement? |
| 32 | P4 | `src-p1009-oa-comino-manenti-parisi-2007` | `W1968900889` | `10.1016/j.respol.2007.08.003` | `2007-11-19` | `163` | Stefano Comino, Fabio M. Manenti, Maria Laura Parisi — From planning to mature: On the success of open source projects |
| 33 | P4 | `src-p1009-oa-boudreau-2012` | `W3125833157` | `10.1287/orsc.1110.0678` | `2011-09-28` | `917` | Kevin J. Boudreau — Let a Thousand Flowers Bloom? An Early Look at Large Numbers of Software App Developers |
| 34 | P4 | `src-p1009-oa-ceccagnoli-2012` | `W3124204492` | `10.2307/41410417` | `2012-03-01` | `1,126` | Marco Ceccagnoli, Chris Forman, Peng Huang — Cocreation of Value in a Platform Ecosystem: The Case of Enterprise Software |
| 35 | P4 | `src-p1009-oa-cusumano-kahl-suarez-2014` | `W2110767697` | `10.1002/smj.2235` | `2014-03-03` | `689` | Michael A. Cusumano, Steven J. Kahl, Fernando F. Suárez — Services, industry evolution, and the competitive strategies of product firms |
| 36 | P4 | `src-p1009-oa-tiwana-2015` | `W1993005225` | `10.1287/isre.2015.0573` | `2015-04-24` | `584` | Amrit Tiwana — Evolutionary Competition in Platform Ecosystems |
| 37 | P4 | `src-p1009-oa-coelho-valente-2017` | `W2735173242` | `10.1145/3106237.3106246` | `2017-08-21` | `285` | Jailton Junior de Sousa Coelho, Marco Tulio Valente — Why modern open source projects fail |
| 38 | P4 | `src-p1009-oa-valiev-vasilescu-herbsleb-2018` | `W2899036005` | `10.1145/3236024.3236062` | `2018-10-26` | `210` | Marat Valiev, Bogdan Vasilescu, James D. Herbsleb — Ecosystem-level determinants of sustained activity in open-source projects (PyPI) |
| 39 | P4 | `src-p1009-oa-zhu-liu-2018` | `W3021774595` | `10.1002/smj.2932` | `2018-08-28` | `737` | Feng Zhu, Qihong Liu — Competing with complementors: An empirical look at Amazon.com |
| 40 | P4 | `src-p1009-oa-avelino-2019-abandonment` | `W2981180236` | `10.1109/esem.2019.8870181` | `2019-09-01` | `165` | Guilherme Amaral Avelino, Eleni Constantinou, Marco Túlio Valente — On the abandonment and survival of open source projects |

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `data/registries/providers.yaml`
- Export and register `softwareSurvivalMethodologyAdapter` as Adapter **`#79`** in `ADAPTER_REGISTRY`.
- Add pacing buckets `'software-survival-methodology-sources': { minIntervalMs: 150, maxConcurrent: 2 }` and `'software-survival-methodology': { minIntervalMs: 150, maxConcurrent: 2 }`.
- Append `software-survival-methodology-sources` (`#81`, `ring: "2C"`, `tier: A4`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["sources"]`) to `data/registries/providers.yaml` (`80 → 81`, preserving YAML comments).

#### [NEW] `packages/pipeline/test/software-survival-methodology.test.ts`
- Assert exact `40` unique `src-p1009-oa-*` specs (`10` each across `P1–P4`), zero `data.sec.gov/api/xbrl/companyfacts/` URLs, zero `EXCLUDED_CANONICAL_P1009_URLS` (`4`), zero `BANNED_P1009_TRAP_DOIS` (`5`), zero `canonical_url` collisions against non-`src-p1009-*` rows in `data/observations/sources.jsonl`, `parseOpenAlexHistoryWork` historical `1958–1999` date preservation & DOI-mismatch rejection, `PrimarySourceSchema` validity, and `0`-diff / `0`-conflict offline replay.

---

### Component 2 — SQLite View `#80`, Survival Engine (`software-history.ts`), CLI Dispatch & Validator Pass `4ca` (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **View `#80 v_software_survival_panel`** directly after `v_digital_ownership_revocation_events` (`79 → 80` SQL views / `80 → 81` JSON exports incl. `summary.json`), projecting exactly **`296` rows (`1:1` over `v_software_product_cohort`, zero fan-out, zero synthetic grand-mean row)**:
  - `analysis_duration_years`: `MAX(0.5, CAST(observed_lifespan_years AS REAL))`
  - `competing_event_code`: `1` (`sunset | failed_bankrupt`), `2` (`acquired`), `0` (`active | zombie`)
  - `launch_epoch`: `'1948-1989' | '1990-2007' | '2008-2021' | '2022-2026'` (`0` `'other'`)
  - `is_ai_era_launch_2022_plus`: `CASE WHEN release_year >= 2022 THEN 1 ELSE 0 END`
  - `initial_ownership_regime`: exogenous `t = 0` bucket from `initial_distribution_model` (`'init_offline_or_oss_perpetual'`, `'init_bundled_or_drm_storefront'`, `'init_cloud_mobile_or_ai_tethered'`; `0` `'other'`)
  - `revocability_ratchet_direction`: `'eroded_to_tethered_or_cloud'`, `'opened_to_offline'`, `'stable'`
  - `is_initial_perpetual`: `CASE WHEN initial_monetization_model IN ('perpetual_owned','perpetual_plus_maintenance') THEN 1 ELSE 0 END`
  - `is_broad_recurring_switcher`: `is_initial_perpetual = 1` AND `current_monetization_model IN ('seat_subscription','annual_license_key','usage_or_credit_consumption','outcome_based')`
  - `switch_age_years`: `CASE WHEN is_broad_recurring_switcher = 1 AND pricing_shift_year IS NOT NULL THEN pricing_shift_year - release_year ELSE NULL END`

#### [NEW] `packages/cli/src/software-history.ts`
- Zero external dependencies (pure TypeScript + `bun:sqlite`).
- Pure exported survival & econometric primitives:
  - `chiSquare1dfPValue(chi2)` (`erfc(sqrt(chi2 / 2))` via accurate erf approximation `< 1e-7`)
  - `computeKaplanMeier(items, horizons)` (product-limit `S(t)`, Greenwood SE, log-log 95% CI, Nelson-Aalen cumulative hazard `H(t)`, Brookmeyer-Crowley median 95% CI, strict `null` for `t > maxObservedT`)
  - `computeRmst(kmResult, tau)` (exact step-function integral `∫₀^τ S(t) dt` + Greenwood variance, `null` if `tau > maxObservedT`)
  - `computeLogRank(groupA, groupB, tau?)` (exact Mantel-Haenszel `O1`, `E1`, `V1`, `chi2`, `pValue`, optional administrative censoring at `tau`)
  - `computeAalenJohansen(items, horizons)` (non-parametric Cause 1 `terminal_death` & Cause 2 `acquired` CIFs guaranteeing `cif1 + cif2 + sFree === 1`)
  - `computeMantelByar(records)` (exact Mantel & Byar 1974 time-varying risk-set test + exposed vs. unexposed person-years & incidence rates per 100 PY)
  - `computeSimonMakuch(records, horizons)` (time-varying extended KM curves avoiding immortal-time jumps)
  - `fitCoxPh(records, covariates, tieMethod: 'breslow' | 'efron')` (Newton-Raphson partial-likelihood Cox PH with Fisher-information SEs, HRs, 95% CIs, Wald `p`-values, and time-split early/late PH check)
  - `computeLeftTruncationBounds(subset, psiMultipliers, tau)` (`ψ ∈ {1, 2, 5, 10}` sensitivity inflating unobserved infant mortality before archive horizon)
  - `computeManskiZombieBounds(subset, horizons)` (worst-case vs. best-case intervals over undated `zombie` rows)
- Export `analyzeSoftwareHistory(dbPath)` returning `SoftwareHistoryReport` (`pooledSoftwareSurvivalScore: null`, `antiPoolingPolicy`, `segmentSurvival`, `launchEpochSurvival`, `aiVsWebMobileComparison`, `exogenousOwnershipSurvival`, `endOfLifeRevocabilityArtifact`, `competingRisksBySegment`, `competingRisksByInitialRegime`, `coxModels`, `perpetualSwitchImmortalTimeAudit` [`n = 98` dated + `n = 100` midpoint + landmarks `5/10/15/20` yr], `ownershipRatchetTransitions`, `policyRevocationOverlay`, `supplySeriesEraDeltas`, `leftTruncationAndZombieBounds`, `hypotheses` [`H1–H5`], `sixCounterEvidencePillars`, `p1009ProvenanceAudit`) and `formatSoftwareHistoryReport(report)`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `"analyze:software-history": "bun packages/cli/src/index.ts analyze:software-history"` to `package.json` and single CLI dispatch + help line (`--json`) in `packages/cli/src/index.ts`.

#### [NEW] `packages/cli/test/software-history.test.ts`
- Pure math tests: hand-verified KM / Greenwood / log-log CI / `S(t)=null` beyond `maxT`, Nelson-Aalen monotonicity, RMST step-integral exactness, Aalen-Johansen `cif1 + cif2 + sFree === 1`, Mantel-Byar vs. naive immortal-time collapse on synthetic data, Simon-Makuch risk-set transitions, Cox PH Breslow/Efron convergence & HR direction, Manski/left-truncation bound monotonicity, and `chiSquare1dfPValue` accuracy (`chi² = 3.8415 → p ≈ 0.05`).
- Live SQLite tests against `dist/ai-research.sqlite`: `pooledSoftwareSurvivalScore === null`, `296` rows, `0` `'other'`, `0/126` reverse cloud→offline transitions, Mantel-Byar `chi²` collapse (`> 90%`), exogenous `t=0` ownership ranking flip vs. end-of-life artifact, `40/40` `src-p1009-oa-*` SHAs, `H1–H5`, `6` counter-evidence pillars, and formatted text output.

#### [MODIFY] `packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`
- Append **Validator Pass `4ca`** directly after Pass `4bz` (`6` mechanical guards, gated cleanly on `p4caSources.length > 0 || p4caFindings.length > 0`):
  1. **`src-p1009-oa-*` Provenance, Bare-Root, `companyfacts` & Non-Synthetic SHA Lock**: `>= 40` `src-p1009-oa-*` `CC0-1.0` OpenAlex sources matching `^https://api\.openalex\.org/works/W\d+$`, zero duplicate `canonical_url`s, zero bare-root URLs, zero `data.sec.gov/api/xbrl/companyfacts/` URLs, valid lowercase 64-hex non-repeated non-synthetic SHA-256, Wave-2-safe `storage_mode`, and `40/40` cited in Finding `#109` (`0` unreferenced).
  2. **Paper XII Finding `#109` (`step_id === 'P10.09'`) Isolation & Epistemic Hygiene**: `>= 1` row, `source_ids` strictly `src-p1009-oa-*` (`0` cross-phase bleed, covering all `40/40`), `'paper_12'` in `paper_ids`, `baseline_or_prior_refuted >= 20`, `counter_evidence_and_limits >= 120`, `falsification_trigger >= 80`, zero bash-`$` corruption, non-investment-advice hygiene (ban `"buy rating"`, `"strong buy"`, `"price target"`, `"investment advice"`).
  3. **Cross-Ring Mechanism & Blocker Link Lock**: Finding `#109` links `mech-marginal-code-collapse-saas-oversupply-loop`, `mech-digital-ownership-erosion-sovereign-software-backlash`, `blk/verification-gap`, and `blk/liability-insurability-trust`.
  4. **10-Section Monograph Lock**: `content/software/software-survival-and-ownership-regimes.md` exists, `>= 8,000` bytes, zero local `file://` URIs, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` corruption, non-investment-advice hygiene, and contains required anchors (`Kaplan-Meier`, `Mantel-Byar`, `Aalen-Johansen`, `Cox`, `Left-Truncation`, `Ratchet`, `Counter-Evidence`, `Falsification`, `P10.10`).
  5. **Prerequisite Non-Regression Lock**: `software_product_cohort >= 296`, `software_supply_series >= 1004`, `policy_social_events >= 216`, non-Ring-2C `policy_social_events === 185`, `orgs >= 559`.
  6. **`cross_ring_mechanisms` Non-Regression Lock**: both Ring 2C/2D mechanisms remain present in `cross_ring_mechanisms` (backward-safe for post-`P10.10`/W3 status upgrades).
- Update `packages/cli/test/pipeline.test.ts:146`: `expect(dbResult.viewsWritten.length).toBe(81)`, assert `v_software_survival_panel.json` exists with `296` rows and `0` `'other'` classifications, and add **`>= 8` Pass `4ca` negative assertions** (unreferenced `src-p1009-oa-*`, `companyfacts` URL, non-OpenAlex/bare-root URL, synthetic SHA, cross-phase bleed `src-p1008-*` inside Finding `#109`, missing mechanism/blocker link, short `counter_evidence_and_limits` / banned advice phrase, missing monograph anchor `"Mantel-Byar"` / `file://` URI / under-`8,000`B).

---

### Component 3 — Canonical Data, 10-Section Monograph, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Sync via `bun run sync software-survival-methodology && bun run merge <run-id> --apply` (`providers: 80 → 81`, `sources: 3,503 → 3,543` with `dup_urls = 4` exact, `prisma_logs: 188 → 189`).

#### [NEW] `content/software/software-survival-and-ownership-regimes.md`
- SQLite- and `analyze:software-history`-anchored **10-section monograph** (`>= 8,000` bytes, zero `file://` URIs, strict non-investment-advice framing):
  1. Executive Verdict, Anti-Pooling Policy (`pooledSoftwareSurvivalScore: null`) & Non-Investment-Advice Banner
  2. Cohort Construction, `era_class` Outcome-Contamination Audit & Exogenous `t = 0` Modeling Design (`View #80`)
  3. Segment-Stratified Kaplan-Meier, Nelson-Aalen, RMST & Cox PH Survival Curves (`n = 296`)
  4. Pre-AI vs. AI-Era Launch-Epoch Survival (`1948–2026+`) & Short-Horizon Censoring Bounds
  5. Competing Risks (`Aalen-Johansen`: `105` Deaths vs. `25` Acquisitions) & Dual Anti-Immortal-Time Collapse (`Mantel-Byar` `chi²: 37.14 → 3.19 / 0.21` + Exogenous Ownership Flip)
  6. The One-Way Ownership-Revocability Ratchet (`8.3% → 85.7%`, `3×3` Transitions), View `#79` Policy Overlay & User-Utility vs. Vendor-Entity Survival (`0/10` vs. `9/11`)
  7. Disjoint `supply_layer` Pre-AI vs. AI-Era Launch Deltas (`v_software_supply_series`, `1,004` rows, Negative Controls & Spam/Purge Wedges)
  8. Explicit Left-Truncation Sensitivity (`ψ ∈ {1×, 2×, 5×, 10×}`), Manski `zombie` Bounds & Six-Pillar Steelmanned Counter-Evidence
  9. Bidirectional `2027–2035` Falsification Matrix & Downstream Handoffs (`P10.10`, `P11.03`, `P11.07`, `P12.11`)
  10. References (`40/40` `src-p1009-oa-*`, `CC0-1.0`, `metadata_only`)

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#109`**: `find-75-year-software-survival-immortal-time-collapse-and-revocability-ratchet-2026` (`step_id: 'P10.09'`, `finding_kind: 'empirical_law'`, `rings: ['2C', '2D', '1A', '1B', '4']`, `paper_ids: ['paper_10', 'paper_11', 'paper_1', 'paper_2', 'paper_5', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-marginal-code-collapse-saas-oversupply-loop', 'mech-digital-ownership-erosion-sovereign-software-backlash']`, `linked_blocker_ids: ['blk/verification-gap', 'blk/liability-insurability-trust']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-d-physical-institutional-saturation']`, `synthesis_findings: 108 → 109`, strictly citing all **`40/40` `src-p1009-oa-*` IDs exclusively**).
- Update `ATTRIBUTION.md` (`software-survival-methodology-sources`), `AGENTS.md` §6 (`P10.09` quirks, View `#80`, Adapter `#79`, Pass `4ca`, `bun run analyze:software-history`, `providers: 81`, `sources: 3,543`, `prisma_logs: 189`, `synthesis_findings: 109`, `85,452` total canonical rows across `63/67` tables), and mark `P10.09` `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & CLI Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS has_sha, SUM(citation_count) AS cites FROM sources WHERE source_id LIKE 'src-p1009-oa-%'"` *(expect `40`, `40`, `>= 207904`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4` exact)*
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN launch_epoch='other' OR initial_ownership_regime='other' THEN 1 ELSE 0 END) AS other_cnt FROM v_software_survival_panel"` *(expect `296`, `0`)*
   - `bun run query "SELECT initial_ownership_regime, ownership_revocability_tier, COUNT(*) AS n FROM v_software_survival_panel GROUP BY initial_ownership_regime, ownership_revocability_tier ORDER BY initial_ownership_regime, ownership_revocability_tier"` *(expect `0` cloud→offline reverse transitions)*
   - `bun run analyze:software-history --json` *(verify `pooledSoftwareSurvivalScore === null`, Mantel-Byar `chi²` collapse `> 90%`, `S(t) = null` for `t > maxObservedT`, `H1–H5`, and `6` counter-evidence pillars)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check Kaplan-Meier / Cox / Mantel-Byar results against published software-ecosystem longevity literature (`Coelho & Valente 2017`, `Valiev et al. 2018`, `Avelino et al. 2019`, `Cusumano et al. 2014`) and industry-shakeout priors (`Gort & Klepper 1982`, `Klepper 2002`, `Freeman, Carroll & Hannan 1983`).
   - Steelman all `6` disconfirming hypotheses directly against our curated `n = 296` cohort before locking `content/software/software-survival-and-ownership-regimes.md` and Finding `#109`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/software-survival-methodology.test.ts packages/cli/test/software-history.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync software-survival-methodology --offline --dry-run` *(verify `0` diffs & `0` conflicts)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P10.09): 75-year software survival curves, View #80 & Adapter #79" --branch auto/phases-4-8 --mode implement --unit phase_10_step_09 --step P10.09 --json`
