# Implementation Plan — `P11.08` (`Model Post-AI Software Equilibrium, Code-vs-Distribution Elasticity & Archetype Survival Strategy`)

## Goal Description
Build the deterministic Ring 2D post-AI software equilibrium, code-vs-distribution elasticity, and archetype survival-strategy analyzer (`bun run analyze:saas-apocalypse [--json]`, `packages/cli/src/saas-apocalypse.ts`) backed by SQLite **View `#85 v_saas_equilibrium_panel`** (`283` rows, `1:1` over `v_saas_market_panel` `period_kind = 'annual'`; `84 → 85` SQL views / `85 → 86` JSON exports incl. `summary.json`) and zero-auth **Adapter `#89`** (`packages/pipeline/src/adapters/saas-equilibrium-methodology.ts`) ingesting **`40/40`** live-verified DOI-locked OpenAlex `CC0-1.0` `metadata_only` works (`1904-01-01` to `2023-04-29`, **`280,930` cumulative live citations**, mean **`7,023.3`**, `0` URL collisions keeping `dup_urls === 4` exact). Test NDR, forward EV/NTM, GAAP-implied CAC payback, YoY growth, FCF margin, Rule of 40, `Rule of X (2×Growth + FCF)`, and `2026` quarterly bridge regime shifts across `per_seat` vs. `hybrid_seat_usage`/`usage_consumption`/`outcome_based` cohorts (explicitly isolating `PLTR` as `n = 1` public `outcome_based` outlier), solve a two-factor CES/Baumol code-vs-distribution elasticity & free-entry attention-congestion model calibrated to live SQLite anchors, and run deterministic `6`-profile + **`N = 969` strict positive simplex SMAA weight-sensitivity rankings** and exact Pareto dominance across all `9` `post_ai_archetypes` (locking `thin_ai_wrapper_crud_control` at `#9/9` across `100%` of the simplex) — with **`pooledSaasEquilibriumScore: null`** (zero scalar grand-mean pooling) and strict academic non-investment-advice framing.

Register `saas-equilibrium-methodology-sources` in `data/registries/providers.yaml` (`89 → 90`, preserving YAML comments), emit **`1` `PrismaScreeningLog`** (`paper_id: 'paper_11'`, `201 → 202`), append **Validator Pass `4ck`** (`6` mechanical guards + `>= 8` negative tests in `packages/cli/test/pipeline.test.ts`), author the SQLite- and `analyze:saas-apocalypse`-anchored **10-section monograph** `content/software/post-ai-software-equilibrium-and-strategy.md` (`>= 8,000` bytes), and append **Paper XII Finding `#118`** (`find-post-ai-saas-seat-discount-universal-cac-saturation-and-archetype-pareto-frontier-2026`, `finding_kind: 'empirical_law'`, `synthesis_findings: 117 → 118`, strictly citing all **`40/40` `src-p1108-oa-*` IDs** with `0` cross-phase bleed). Expected Tick 2 canonical delta: **`86,948 → 86,991`** rows (`+43`: `+40` `sources` `4,091 → 4,131`, `+1` `providers` `89 → 90`, `+1` `prisma_logs` `201 → 202`, `+1` `synthesis_findings` `117 → 118`) across **`65/67`** populated tables. Keep `DATASET_MANIFEST.length === 67`, `saas_market_panel` (`679`), `post_ai_archetypes` (`9`), `software_supply_series` (`1,204`), `software_product_cohort` (`296`), `orgs` (`575`), `forecasts` (`143`), and `data/synthesis/mechanisms.yaml` (`10`, both Ring `2C→2D` loops at `partially_observed`) byte-untouched.

**`ROADMAP.md` Completion Gate (`[THEORY]`)**: Build deterministic CLI analyzer (`bun run analyze:saas-apocalypse [--json]`) testing NDR/multiple/CAC regime shifts across `per_seat` vs. `hybrid`/`usage`/`outcome` cohorts and ranking `9` post-AI archetypes across sensitivity weights (zero pooled grand mean; explicit negative-control contrast and non-investment-advice notice).

---

## Locked Decisions From `grill.md`
- **`P11.08-Q1` (Five-Module Post-AI Equilibrium, Econometric & Archetype Architecture + Scope Boundary)**: Keep `DATASET_MANIFEST.length === 67` (`65/67` populated), prerequisite tables, and `data/synthesis/mechanisms.yaml` (`10`, `partially_observed`) byte-untouched. Implement the zero-dependency **M1–M5** equilibrium & archetype suite in `packages/cli/src/saas-apocalypse.ts` with `pooledSaasEquilibriumScore: null`: M1 (4-way + binary `non_seat_all`/`non_seat_ex_pltr` regime-shift tests, Mann-Whitney `U`, Welch `t`, seeded permutation `p`-values, within-issuer DiD, issuer-clustered OLS on `ln(EV/NTM)` w/ Rule-of-X ratio & conditional `per_seat` discount), M2 (two-factor CES/Baumol code-vs-distribution value-share sweep & free-entry attention-congestion CAC model calibrated to live SQLite anchors), M3 (`6` canonical profiles + `N = 969` strict positive simplex SMAA sweep at `w_i >= 0.05` / step `0.05`, exact `5/9` Pareto frontier, Spearman $\rho$ & Kendall $\tau$, `P11.07` horizon stratification, `v_software_survival_panel` analog check), M4 (`13`-pivot & control-cohort decomposition), and M5 (`H1–H5` + `6` steelmanned counter-evidence pillars).
- **`P11.08-Q2` (SQLite View `#85 v_saas_equilibrium_panel` & Zero-Dependency CLI)**: Append View `#85 v_saas_equilibrium_panel` (`283` rows `1:1` over `v_saas_market_panel` `period_kind = 'annual'`, `40` issuers, `0` fan-out, `0` `'other'`, bridging `ZI`/`GTM` on `org_id = 'zoominfo'`, `84 → 85` SQL / `85 → 86` JSON exports incl. `summary.json`, updating `packages/cli/test/pipeline.test.ts:147` `85 → 86`); build zero-dependency `packages/cli/src/saas-apocalypse.ts` + CLI `bun run analyze:saas-apocalypse [--json]` + pure-math & live-SQLite tests in `packages/cli/test/saas-apocalypse.test.ts`.
- **`P11.08-Q3` (Zero-Auth Adapter `#89` `saas-equilibrium-methodology.ts` & `providers.yaml` `#90`)**: Register `providers.yaml` `#90` (`89 → 90`, preserving YAML comments) and build zero-auth Adapter `#89` (`id: 'saas-equilibrium-methodology'`, `providerId: 'saas-equilibrium-methodology-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `ADAPTER_REGISTRY: 88 → 89`, `p1108-` cache slugs, `{ minIntervalMs: 250, maxConcurrent: 1 }`, reusing `parseOpenAlexHistoryWork` from `./software-cohort-desktop.ts`) fetching `40/40` direct DOI-locked OpenAlex `CC0-1.0` works (`1904–2023`, `280,930` live citations, `dup_urls === 4` exact, `local_path: null` pending Wave 2) + `1` `PrismaScreeningLog` (`201 → 202`), banning `15` canonical overlaps and `12` caught wrong-paper/`404` DOI traps; `0`-diff offline replay.
- **`P11.08-Q4` (Six-Pillar Steelmanned Counter-Evidence, Negative-Control Rigor & Non-Investment-Advice Compliance)**: Embed all `6` counter-evidence pillars (rate/ZIRP confounder `DFII10 -1.08% → 2.86%`, NDR disclosure attrition & `n = 4` paired sample, `per_seat` FCF resilience `+9.29 pp` & `Menlo 47% → 24%`, `PLTR` single-issuer outlier & `usage_consumption` `-35.50%` OpM / `35.18%` SBC, ordinal `1–5` rubric & hardware BOM risk, `σ >= 1` CES counter-case) + bidirectional `2027–2033` falsification triggers + explicit academic non-investment-advice banner.
- **`P11.08-Q5` (Cross-Phase Zero-Diff Isolation, Validator Pass `4ck`, Finding `#118` & 10-Section Monograph)**: Append Pass `4ck` (`6` mechanical guards + `>= 8` negative test assertions in `pipeline.test.ts`, `viewsWritten.length === 86`), author 10-section monograph `content/software/post-ai-software-equilibrium-and-strategy.md` (`>= 8,000` bytes), append Paper XII Finding `#118` (`empirical_law`, strictly `40/40` `src-p1108-oa-*` isolated, `117 → 118`), keep `mechanisms.yaml` untouched at `partially_observed`, hand off cleanly to `P11.09` & `P12.12`, and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P11.08 [x]`) in Tick 2.

---

## Guardrails & Verified `2026-12-31` Live Upstream Quirks
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - *Metadata-Only & SPDX Allowlist*: All `40` `src-p1108-oa-*` sources emit `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null` (deferred cleanly to Phase 11 Wave 2 `phase11-cards.ts`). Zero paywall HTML scraping, zero synthetic hashes.
  - *Zero Scalar Grand-Mean Pooling*: `pooledSaasEquilibriumScore: null` enforced mechanically in analyzer and tests.
  - *Anti-Survivorship & Single-Issuer Outlier Discipline*: Isolate `PLTR` (`n = 1` public `outcome_based` issuer) via parallel `non_seat_all` and `non_seat_ex_pltr` statistics; pair `9`-archetype rankings with `54` balanced `v_software_survival_panel` analogs (`31` surviving + `23` non-survivors) and explicit `thin_ai_wrapper_crud_control` negative-control contrast.
  - *Non-Investment-Advice Rule*: Strictly academic economic/statistical research — ban `"investment advice"` (unnegated), `"buy rating"`, `"strong buy"`, `"price target"`, `"sell recommendation"`, `"outperform rating"`, `"underperform rating"`, `"guaranteed return"`, `"stock pick"`, and `"portfolio recommendation"` inside analyzer prose, Finding `#118`, and monograph.
  - *Zero-Diff Isolation*: Keep `DATASET_MANIFEST === 67`, `saas_market_panel` (`679`), `post_ai_archetypes` (`9`), `software_supply_series` (`1,204`), `software_product_cohort` (`296`), `orgs` (`575`), `forecasts` (`143`), `mechanisms.yaml` (`10`, `partially_observed`), and `dup_urls === 4` untouched so all `88` prior adapters remain `0`-diff offline-replayable.
- **Verified `2026-12-31` Live OpenAlex & Ring 2D Panel Quirks**:
  1. **Direct Zero-Credit OpenAlex Pacing, Date Floor & Canonical DOI Override**: Fetch strictly `/works/W...` (`{ minIntervalMs: 250, maxConcurrent: 1 }`) — NEVER use `?search=` (returns immediate `HTTP 429` without API key). Enforce `HISTORICAL_DATE_FLOOR = '1900-01-01'` (preserving `1904–1999` works). `W3122305203` (*Edelman, Ostrovsky & Schwarz 2007*) carries OpenAlex canonical DOI override **`10.1257/000282807780323523`** (not `10.1257/aer.97.1.242`). Re-query live citation counts from SQLite during Tick 2 Stage 3 before finalizing monograph prose.
  2. **Fifteen Excluded Already-Canonical OpenAlex URLs (`EXCLUDED_CANONICAL_P1108_URLS`, Prose Cross-Reference Only)**:
     - `W2033912020` (*Bresnahan & Trajtenberg 1995*), `W3122377642` (*Sundararajan 2004*), `W2169544344` (*Armstrong 2006*), `W4252733663` (*Eisenmann, Parker & Van Alstyne 2011*), `W3123695987` (*Niculescu & Wu 2014*), `W4252846263` (*Goldfarb & Tucker 2019*), `W1821977771` (*Autor 2015*), `W2155379226` (*Karabarbounis & Neiman 2014*), `W2151169308` (*Brynjolfsson & Hitt 2000*), `W1975680228` (*Choudhary 2007*), `W3122946301` (*Bakos & Brynjolfsson 1999*), `W2017732813` (*Klemperer 1995*), `W2154047954` (*Farrell & Shapiro 1988*), `W2099749780` (*Varian 2000*), `W2109390866` (*Klemperer 1987*).
  3. **Twelve Caught DOI Traps (`BANNED_P1108_TRAP_DOIS`, Banned Mechanically in Unit Tests & Pass `4ck`)**:
     - `5` wrong-paper DOIs: `10.1287/mnsc.1070.0724` (returns *Management Insights*, not Choudhary), `10.1111/j.1468-2354.2008.00520.x` (returns Duclos/Makdissi/Wodon tax reforms, not Falkinger), `10.1016/s0377-2217(97)00169-0` (returns Miltenburg U-lines, not Lahdelma SMAA), `10.1162/0033553053970151` (mapped to `W2100850991` Glenn Ellison add-on pricing — keep `src-p1108-oa-ellison-2005` under verified `10.1093/qje/120.2.585`, ban the wrong Jones 2005 DOI), `10.1162/003465304323023651` (returns Imbens ATE review, not Antras 2004).
     - `7` HTTP-`404` DOIs: `10.2307/2937781`, `10.2307/1812111`, `10.2307/1804098`, `10.1111/j.1756-2171.2012.00171.x`, `10.1257/aer.20130041`, `10.7916/d8-g63w-2c68`, `10.1111/j.1756-2171.2012.00172.x`.
  4. **Five Live Ring 2D Panel Edge Cases Verified in SQLite (`saas_market_panel`, `n = 679`)**:
     - `ZI` (annual/quarterly) and `GTM` (benchmark) share `org_id = 'zoominfo'` → join strictly on `(org_id, period)`.
     - `PLTR` is the sole public `outcome_based` issuer (`40.25×` EV/NTM) → report BOTH `non_seat_all` and `non_seat_ex_pltr`.
     - `ev_multiple_basis = 'trailing_ltm'` rows must be excluded from primary forward NTM tests (`ev_multiple_forward_ntm`).
     - `cac_payback_method = 'survey_new_arr_median'` must stay separate from `gaap_implied_gm_adjusted`.
     - Within-issuer paired exact NDR has only `n = 4` issuers (`1` seat, `3` non-seat) due to `30` `retired_from_10k` and `35` `qualitative_or_threshold` issuer-years → report cross-sectional `ai_era` exact NDR (`n = 42`) + disclosure-attrition audit + underpowered paired caveat.
  5. **Write Policy (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.

---

## Proposed Changes

### Component 1 — Zero-Auth OpenAlex Adapter `#89`, Rate-Limiter & Unit Tests (`packages/pipeline`, `data/registries/providers.yaml`)

#### [NEW] `packages/pipeline/src/adapters/saas-equilibrium-methodology.ts`
- Adapter metadata: `id: 'saas-equilibrium-methodology'`, `providerId: 'saas-equilibrium-methodology-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`.
- Reuse pure tested parser `parseOpenAlexHistoryWork` from `./software-cohort-desktop.ts` with `HISTORICAL_DATE_FLOOR = '1900-01-01'` (verify DOI lock, preserve `1904–1999` dates, output `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null`).
- Cache layout under `.cache/raw/saas-equilibrium-methodology/<YYYY-MM-DD>/` with `p1108-oa-w*.json` slugs (`40` files).
- Export pure testable symbols: `SAAS_EQUILIBRIUM_METHODOLOGY_PROVIDER_ID`, `SAAS_EQUILIBRIUM_WORKS` (`40` specs), `EXCLUDED_CANONICAL_P1108_URLS` (`15`), `BANNED_P1108_TRAP_DOIS` (`12`), `buildSaasEquilibriumMethodologyAdapter`, `saasEquilibriumMethodologyAdapter`.
- Emit strictly JSONL: `sources` (`40` `src-p1108-oa-*` rows) and `prisma_logs` (`1` `paper_11` screening log: `n_identified: 67`, `n_deduplicated: 15`, `n_screened: 52`, `n_excluded_by_reason: { wrong_paper_doi_trap: 5, nonexistent_doi_404: 7 }`, `n_included: 40`).

- **Complete `40` Live-Verified Non-Colliding DOI-Locked OpenAlex `CC0-1.0` Works** (`P1 = 132,433`, `P2 = 25,078`, `P3 = 22,533`, `P4 = 100,886`; Total = **`280,930`**, Mean = **`7,023.3`**, `0` URL collisions):

| # | Pillar | `source_id` | `openAlexId` | `expectedDoi` | Published | Live Cites | Authors / Title |
| :---: | :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | P1 | `src-p1108-oa-wilcoxon-1945` | `W4252684946` | `10.2307/3001968` | `1945-12-01` | `22,169` | Frank Wilcoxon — Individual Comparisons by Ranking Methods |
| 2 | P1 | `src-p1108-oa-mann-whitney-1947` | `W1972978214` | `10.1214/aoms/1177730491` | `1947-03-01` | `19,872` | Henry B. Mann, Douglas R. Whitney — On a Test of Whether one of Two Random Variables is Stochastically Larger than the Other |
| 3 | P1 | `src-p1108-oa-white-1980` | `W2108818539` | `10.2307/1912934` | `1980-05-01` | `30,431` | Halbert White — A Heteroskedasticity-Consistent Covariance Matrix Estimator and a Direct Test for Heteroskedasticity |
| 4 | P1 | `src-p1108-oa-arellano-1987` | `W2118859991` | `10.1111/j.1468-0084.1987.mp49004006.x` | `1987-11-01` | `2,271` | Manuel Arellano — Computing Robust Standard Errors for Within-Groups Estimators |
| 5 | P1 | `src-p1108-oa-bertrand-duflo-mullainathan-2004` | `W2096684396` | `10.1162/003355304772839588` | `2004-02-01` | `13,434` | Marianne Bertrand, Esther Duflo, Sendhil Mullainathan — How Much Should We Trust Differences-In-Differences Estimates? |
| 6 | P1 | `src-p1108-oa-cameron-gelbach-miller-2008` | `W3122178585` | `10.1162/rest.90.3.414` | `2008-07-22` | `6,935` | A. Colin Cameron, Jonah B. Gelbach, Douglas L. Miller — Bootstrap-Based Improvements for Inference with Clustered Errors |
| 7 | P1 | `src-p1108-oa-petersen-2009` | `W3125688476` | `10.1093/rfs/hhn053` | `2008-06-03` | `12,305` | Mitchell A. Petersen — Estimating Standard Errors in Finance Panel Data Sets: Comparing Approaches |
| 8 | P1 | `src-p1108-oa-cameron-miller-2015` | `W2118836230` | `10.3368/jhr.50.2.317` | `2015-04-28` | `8,294` | A. Colin Cameron, Douglas L. Miller — A Practitioner's Guide to Cluster-Robust Inference |
| 9 | P1 | `src-p1108-oa-callaway-santanna-2021` | `W3113269512` | `10.1016/j.jeconom.2020.12.001` | `2020-12-17` | `13,305` | Brantly Callaway, Pedro H. C. Sant'Anna — Difference-in-Differences with Multiple Time Periods |
| 10 | P1 | `src-p1108-oa-roth-santanna-2023` | `W4367396771` | `10.1016/j.jeconom.2023.03.008` | `2023-04-29` | `3,417` | Jonathan Roth, Pedro H. C. Sant'Anna, Alyssa M. Bilinski — What's Trending in Difference-in-Differences? A Synthesis of the Recent Econometrics Literature |
| 11 | P2 | `src-p1108-oa-arrow-chenery-minhas-solow-1961` | `W2072312726` | `10.2307/1927286` | `1961-08-01` | `2,974` | Kenneth Joseph Arrow, Hollis Burnley Chenery, B. S. Minhas — Capital-Labor Substitution and Economic Efficiency |
| 12 | P2 | `src-p1108-oa-kremer-1993` | `W2003214452` | `10.2307/2118400` | `1993-08-01` | `2,088` | Michael R. Kremer — The O-Ring Theory of Economic Development |
| 13 | P2 | `src-p1108-oa-acemoglu-2002` | `W1989393566` | `10.1111/1467-937x.00226` | `2002-10-01` | `2,446` | Daron Acemoğlu — Directed Technical Change |
| 14 | P2 | `src-p1108-oa-autor-levy-murnane-2003` | `W2892380133` | `10.1162/003355303322552801` | `2003-11-01` | `10,557` | David H. Autor, Frank S. Levy, Richard J. Murnane — The Skill Content of Recent Technological Change: An Empirical Exploration |
| 15 | P2 | `src-p1108-oa-klump-mcadam-willman-2007` | `W2009692480` | `10.1162/rest.89.1.183` | `2007-02-01` | `500` | Rainer Klump, Peter McAdam, Alpo Willman — Factor Substitution and Factor-Augmenting Technical Progress in the United States |
| 16 | P2 | `src-p1108-oa-chirinko-2008` | `W2150617721` | `10.1016/j.jmacro.2007.10.010` | `2007-11-26` | `498` | Robert S. Chirinko — σ: The Long and Short of It |
| 17 | P2 | `src-p1108-oa-nordhaus-2008` | `W1587976660` | `10.2202/1935-1690.1382` | `2008-02-27` | `225` | William D. Nordhaus — Baumol's Diseases: A Macroeconomic Perspective |
| 18 | P2 | `src-p1108-oa-leon-ledesma-mcadam-willman-2010` | `W2165393354` | `10.1257/aer.100.4.1330` | `2010-09-01` | `483` | Miguel A. León-Ledesma, Peter McAdam, Alpo Willman — Identifying the Elasticity of Substitution with Biased Technical Change |
| 19 | P2 | `src-p1108-oa-acemoglu-restrepo-2018` | `W3125498346` | `10.1257/aer.20160696` | `2018-06-01` | `4,941` | Daron Acemoğlu, Pascual Restrepo — The Race Between Machine and Man: Implications of Technology for Growth, Factor Shares and Employment |
| 20 | P2 | `src-p1108-oa-oberfield-raval-2021` | `W3124305450` | `10.3982/ecta12807` | `2021-01-01` | `366` | Ezra Oberfield, Devesh R. Raval — Micro Data and Macro Technology |
| 21 | P3 | `src-p1108-oa-hotelling-1929` | `W4240491954` | `10.2307/2224214` | `1929-03-01` | `10,106` | Harold Hotelling — Stability in Competition |
| 22 | P3 | `src-p1108-oa-spence-1976` | `W2149622048` | `10.2307/2297319` | `1976-06-01` | `1,688` | Michael Spence — Product Selection, Fixed Costs, and Monopolistic Competition |
| 23 | P3 | `src-p1108-oa-salop-1979` | `W207308276` | `10.2307/3003323` | `1979-01-01` | `3,495` | Steven C. Salop — Monopolistic Competition with Outside Goods |
| 24 | P3 | `src-p1108-oa-mankiw-whinston-1986` | `W1974876572` | `10.2307/2555627` | `1986-01-01` | `1,502` | N. Gregory Mankiw, Michael D. Whinston — Free Entry and Social Inefficiency |
| 25 | P3 | `src-p1108-oa-ellison-2005` | `W2100850991` | `10.1093/qje/120.2.585` | `2005-05-01` | `528` | Glenn Ellison — A Model of Add-On Pricing |
| 26 | P3 | `src-p1108-oa-varian-2007` | `W4231144620` | `10.1016/j.ijindorg.2006.10.002` | `2006-11-17` | `1,230` | Hal R. Varian — Position Auctions |
| 27 | P3 | `src-p1108-oa-edelman-ostrovsky-schwarz-2007` | `W3122305203` | `10.1257/000282807780323523` | `2007-02-01` | `1,995` | Benjamin L. Edelman, Michael Ostrovsky, Michael H. Schwarz — Internet Advertising and the Generalized Second-Price Auction |
| 28 | P3 | `src-p1108-oa-falkinger-2008` | `W2003333762` | `10.1111/j.1468-0297.2008.02182.x` | `2008-09-20` | `249` | Josef Falkinger — Limited Attention as a Scarce Resource in Information-Rich Economies |
| 29 | P3 | `src-p1108-oa-ellison-ellison-2009` | `W2892331156` | `10.3982/ecta5708` | `2009-01-01` | `777` | Glenn Ellison, Sara Fisher Ellison — Search, Obfuscation, and Price Elasticities on the Internet |
| 30 | P3 | `src-p1108-oa-weyl-2010` | `W2116471306` | `10.1257/aer.100.4.1642` | `2010-09-01` | `963` | Eric Glen Weyl — A Price Theory of Multi-Sided Platforms |
| 31 | P4 | `src-p1108-oa-spearman-1904` | `W2078483536` | `10.2307/1412159` | `1904-01-01` | `11,887` | Charles Edward Spearman — The Proof and Measurement of Association between Two Things |
| 32 | P4 | `src-p1108-oa-kendall-1938` | `W1985514943` | `10.1093/biomet/30.1-2.81` | `1938-06-01` | `10,060` | Maurice G. Kendall — A New Measure of Rank Correlation |
| 33 | P4 | `src-p1108-oa-saaty-1977` | `W2020407132` | `10.1016/0022-2496(77)90033-5` | `1977-06-01` | `12,973` | Thomas L. Saaty — A Scaling Method for Priorities in Hierarchical Structures |
| 34 | P4 | `src-p1108-oa-brans-vincke-1985` | `W1748537427` | `10.1287/mnsc.31.6.647` | `1985-06-01` | `4,062` | Jean Pierre Brans, Philippe Vincke — Note: A Preference Ranking Organisation Method |
| 35 | P4 | `src-p1108-oa-young-1988` | `W2140897975` | `10.2307/1961757` | `1988-12-01` | `926` | H. Patrick Young — Condorcet's Theory of Voting |
| 36 | P4 | `src-p1108-oa-barron-barrett-1996` | `W2013727301` | `10.1287/mnsc.42.11.1515` | `1996-11-01` | `855` | F. Hutton Barron, Bruce E. Barrett — Decision Quality Using Ranked Attribute Weights |
| 37 | P4 | `src-p1108-oa-triantaphyllou-sanchez-1997` | `W2036962258` | `10.1111/j.1540-5915.1997.tb01306.x` | `1997-01-01` | `925` | Evangelos Triantaphyllou, Alfonso Sánchez — A Sensitivity Analysis Approach for Some Deterministic Multi-Criteria Decision-Making Methods |
| 38 | P4 | `src-p1108-oa-lahdelma-hokkanen-salminen-1998` | `W1966434644` | `10.1016/s0377-2217(97)00163-x` | `1998-04-01` | `903` | Risto Lahdelma, Joonas Hokkanen, Pekka Salminen — SMAA - Stochastic Multiobjective Acceptability Analysis |
| 39 | P4 | `src-p1108-oa-deb-pratap-agarwal-meyarivan-2002` | `W2126105956` | `10.1109/4235.996017` | `2002-04-01` | `57,946` | Kalyanmoy Deb, Amrit Pratap, S. Agarwal — A Fast and Elitist Multiobjective Genetic Algorithm: NSGA-II |
| 40 | P4 | `src-p1108-oa-tervonen-figueira-2008` | `W1988999326` | `10.1002/mcda.407` | `2007-11-19` | `349` | Tommi Tervonen, José Rui Figueira — A Survey on Stochastic Multicriteria Acceptability Analysis Methods |

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `data/registries/providers.yaml`
- Export and register `saasEquilibriumMethodologyAdapter` as Adapter **`#89`** in `ADAPTER_REGISTRY` (`88 → 89`).
- Add pacing buckets `'saas-equilibrium-methodology-sources': { minIntervalMs: 250, maxConcurrent: 1 }` and `'saas-equilibrium-methodology': { minIntervalMs: 250, maxConcurrent: 1 }`.
- Append `saas-equilibrium-methodology-sources` (`#90`, `ring: "2D"`, `tier: A4`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["sources"]`) to `data/registries/providers.yaml` (`89 → 90`, preserving YAML comments).

#### [NEW] `packages/pipeline/test/saas-equilibrium-methodology.test.ts`
- Assert exact `40` unique `src-p1108-oa-*` specs (`10` each across `P1–P4`), zero `EXCLUDED_CANONICAL_P1108_URLS` (`15`), zero `BANNED_P1108_TRAP_DOIS` (`12`), zero `canonical_url` collisions against non-`src-p1108-*` rows in `data/observations/sources.jsonl`, `parseOpenAlexHistoryWork` historical `1904–1999` date preservation & DOI-mismatch rejection, `PrimarySourceSchema` validity, and `0`-diff / `0`-conflict offline replay.

---

### Component 2 — SQLite View `#85`, Equilibrium Analyzer (`saas-apocalypse.ts`), CLI Dispatch & Validator Pass `4ck` (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **View `#85 v_saas_equilibrium_panel`** directly after `v_post_ai_archetypes` (`84 → 85` SQL views / `85 → 86` JSON exports incl. `summary.json`), projecting **exactly `283` rows (`1:1` over `v_saas_market_panel` `period_kind = 'annual'`, `40` unique issuers, zero fan-out, zero synthetic grand-mean row, `0` `'other'` classifications)** LEFT-JOINED `1:1` to issuer-year benchmark rows (`267/283` matched on `a.org_id = b.org_id AND a.period = b.period AND b.is_cohort_index_row = 0 AND b.is_ai_pricing_pivot_case = 0`, seamlessly bridging `ZI`/`GTM` on `org_id = 'zoominfo'`):
  - `fiscal_year_int`: `CAST(a.period AS INTEGER)`
  - `pricing_cohort_binary`: `CASE WHEN a.pricing_model_type = 'per_seat' THEN 'per_seat' ELSE 'non_seat_hybrid_usage_outcome' END`
  - `is_pltr_outcome_outlier`: `CASE WHEN a.org_id = 'palantir' THEN 1 ELSE 0 END`
  - `has_ai_pricing_pivot_flag`: `EXISTS` correlated check against `v_saas_benchmarks_and_pivots` (`is_ai_pricing_pivot_case = 1`)
  - `ev_multiple_forward_ntm`: `CASE WHEN b.ev_multiple_basis IS NOT NULL AND b.ev_multiple_basis <> 'trailing_ltm' THEN b.ev_ntm_revenue_multiple ELSE NULL END`
  - `cac_payback_gaap_implied_mo`: `CASE WHEN b.cac_payback_method = 'gaap_implied_gm_adjusted' THEN b.cac_payback_months ELSE NULL END`
  - `ndr_exact_disclosed_pct`: `CASE WHEN b.ndr_disclosure_status = 'exact_disclosed' THEN b.net_dollar_retention_pct ELSE NULL END`
  - `rule_of_x_2x`: `CASE WHEN a.yoy_growth_pct IS NOT NULL AND a.fcf_margin_pct IS NOT NULL THEN ROUND(2 * a.yoy_growth_pct + a.fcf_margin_pct, 2) ELSE NULL END`
  - `sm_to_rd_ratio`: `CASE WHEN a.sm_pct_revenue IS NOT NULL AND a.rd_pct_revenue IS NOT NULL AND a.rd_pct_revenue > 0 THEN ROUND(a.sm_pct_revenue / a.rd_pct_revenue, 4) ELSE NULL END`

#### [NEW] `packages/cli/src/saas-apocalypse.ts`
- Zero external dependencies (pure TypeScript + `bun:sqlite`).
- Pure exported econometric, elasticity & MCDA primitives:
  - `computeMannWhitneyU(groupA, groupB)` (tie-corrected normal-approx `U`, `z`, two-sided `p`)
  - `computeWelchT(groupA, groupB)` (Welch-Satterthwaite `t`, `df`, two-sided `p`)
  - `computeSeededPermutationTest(groupA, groupB, nPerm, seed)` (deterministic Mulberry32 PRNG difference-in-medians & difference-in-means permutation `p`-values)
  - `fitClusteredOls(X, y, clusters)` (Gaussian elimination normal equations, `R²`, `CR1` issuer-clustered SEs with `G/(G-1) * (n-1)/(n-p)` finite-sample correction, `t`-stats, two-sided `p`-values)
  - `computeWithinIssuerDid(rows, metricFn, excludeOrgIds)` (paired `ai_era - pre_ai` means/medians per pricing cohort)
  - `computeCesValueShare(alpha, sigma, pCodeOverPDist)` (closed-form CES distribution/code value-share ratio & share bounds)
  - `computeAttentionCongestionCac(entryCostRatio, congestionEta, zeroClickShare)` (free-entry CAC amplification factor)
  - `computeParetoFrontier(archetypes)` (exact dominance matrix over `[code_insulation, non_code_moat, ownership_resilience, distribution_cac]`)
  - `runSimplexWeightSweep(archetypes, step, minWeight)` (deterministic `N = 969` strict positive simplex grid at `step = 0.05`, `minWeight = 0.05`, competition-rank SMAA `pFirst`, `pTop3`, `pLast`, `meanRank`, `rankRange`)
  - `computeSpearmanRho(rankA, rankB)` and `computeKendallTau(rankA, rankB)` (rank correlation stability across profiles)
- Export `analyzeSaasApocalypse(dbPath)` returning `SaasApocalypseReport` (`pooledSaasEquilibriumScore: null`, `nonInvestmentAdviceNotice`, `panelOverview`, `cohortEraSummaries`, `quarterlyBridge2026`, `ndrDisclosureAttrition`, `hypothesisTests`, `clusteredOlsModels`, `withinIssuerDid`, `cesElasticitySweep`, `attentionCongestionCalibration`, `archetypeProfiles` [`6` canonical profiles], `simplexSmaaSweep` [`N = 969`], `paretoFrontier` [`5/9`], `profileRankCorrelations`, `negativeControlContrast`, `pricingPivotAudit` [`13` pivots], `controlCohorts` [`4` desktop/EDA + `5` exited/acquired], `hypotheses` [`H1–H5`], `sixCounterEvidencePillars`, `p1108ProvenanceAudit`) and `formatSaasApocalypseReport(report)`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `"analyze:saas-apocalypse": "bun packages/cli/src/index.ts analyze:saas-apocalypse"` to `package.json` and single CLI dispatch + help line (`--json`) in `packages/cli/src/index.ts`.

#### [NEW] `packages/cli/test/saas-apocalypse.test.ts`
- Pure math tests: hand-verified Mann-Whitney `U` (with ties), Welch `t`, deterministic seeded permutation reproducibility, clustered OLS coefficient + CR1 SE verification, CES Cobb-Douglas `σ = 1` constancy & `σ < 1` Baumol shift, attention-congestion monotonicity, exact Pareto dominance check, simplex grid count (`N = 969` for `step = 0.05, minWeight = 0.05`), and Spearman $\rho$ / Kendall $\tau$ exact bounds (`[-1, 1]`, identical = `1`, reversed = `-1`).
- Live SQLite tests against `dist/ai-research.sqlite`: `pooledSaasEquilibriumScore === null`, `283` rows, `0` `'other'`, `ZI`/`GTM` join intact, `β_per_seat < 0` with `p < 0.02` in AI-era clustered OLS (vs. non-significant pre-AI), universal GAAP CAC inflation across both seat & non-seat (`p < 0.001`), `5/9` Pareto-optimal archetypes, `thin_ai_wrapper_crud_control` `#9/9` across `100%` of simplex, `40/40` `src-p1108-oa-*` SHAs, `H1–H5`, `6` counter-evidence pillars, and formatted text output containing non-investment-advice notice.

#### [MODIFY] `packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`
- Append **Validator Pass `4ck`** directly after Pass `4cj` (`6` mechanical guards, gated cleanly on `p4ckSources.length > 0 || p4ckFindings.length > 0`):
  1. **`src-p1108-oa-*` Provenance, Bare-Root, Banned-DOI & Non-Synthetic SHA Lock**: `>= 40` `src-p1108-oa-*` `CC0-1.0` OpenAlex sources matching `^https://api\.openalex\.org/works/W\d+$`, zero duplicate `canonical_url`s, zero bare-root URLs, zero `12` banned DOI traps, valid lowercase 64-hex non-repeated non-synthetic SHA-256, Wave-2-safe `storage_mode`, and `40/40` cited inside Finding `#118` (`0` unreferenced).
  2. **Paper XII Finding `#118` (`step_id === 'P11.08'`) Isolation & Epistemic Hygiene**: `>= 1` row, `finding_kind === 'empirical_law'`, `evidence_tier === 'E4_EMPIRICAL_FORENSIC'`, `source_ids` strictly `src-p1108-oa-*` (`0` cross-phase bleed, covering all `40/40`), `'paper_11'` & `'paper_12'` in `paper_ids`, non-empty `baseline_or_prior_refuted` (`>= 20`), `counter_evidence_and_limits` (`>= 120`), `falsification_trigger` (`>= 80`), zero bash-`$` corruption, non-investment-advice hygiene.
  3. **Cross-Ring Mechanism & Blocker Link Lock**: Finding `#118` links `mech-marginal-code-collapse-saas-oversupply-loop`, `mech-digital-ownership-erosion-sovereign-software-backlash`, `blk/verification-gap`, `blk/liability-insurability-trust`, and `blk/static-data-exhaustion`.
  4. **10-Section Monograph Lock**: `content/software/post-ai-software-equilibrium-and-strategy.md` exists, `>= 8,000` bytes, zero local `file://` URIs, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` corruption, non-investment-advice hygiene, and contains required anchors (`pooledSaasEquilibriumScore: null`, `v_saas_equilibrium_panel`, `per_seat`, `non_seat_ex_pltr`, `Rule-of-X`, `CES`, `Pareto`, `969`, `thin_ai_wrapper_crud_control`, `Counter-Evidence`, `2027`, `P11.09`).
  5. **Ring 2D Prerequisite Non-Regression Lock**: `saas_market_panel >= 679`, `post_ai_archetypes >= 9`, `software_supply_series >= 1204`, `software_product_cohort >= 296`, `orgs >= 575`.
  6. **`cross_ring_mechanisms` Non-Regression Lock**: both Ring `2C→2D` mechanisms remain present in `cross_ring_mechanisms` (backward-safe for post-`P11.09`/Wave 3 status upgrades).
- Update `packages/cli/test/pipeline.test.ts:147`: `expect(dbResult.viewsWritten.length).toBe(86)`, assert `v_saas_equilibrium_panel.json` exists with `283` rows and `0` `'other'` classifications, and add **`>= 8` Pass `4ck` negative assertions** (unreferenced `src-p1108-oa-*`, non-OpenAlex/bare-root URL, synthetic SHA, banned wrong-paper DOI `10.1016/s0377-2217(97)00169-0`, cross-phase bleed `src-p1107-*` inside Finding `#118`, missing mechanism/blocker link, banned advice phrase / short `counter_evidence_and_limits`, missing monograph anchor `"Pareto"` / `file://` URI / under-`8,000`B).

---

### Component 3 — Canonical Data, 10-Section Monograph, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Sync via `bun run sync saas-equilibrium-methodology && bun run merge <run-id> --apply` (`providers: 89 → 90`, `sources: 4,091 → 4,131` with `dup_urls === 4` exact, `prisma_logs: 201 → 202`).

#### [NEW] `content/software/post-ai-software-equilibrium-and-strategy.md`
- SQLite- and `analyze:saas-apocalypse`-anchored **10-section monograph** (`>= 8,000` bytes, zero `file://` URIs, strict non-investment-advice framing):
  1. Executive Verdict, Anti-Pooling Policy (`pooledSaasEquilibriumScore: null`) & Non-Investment-Advice Banner
  2. Unified Annual Panel Design (`View #85 v_saas_equilibrium_panel`, `n = 283`, `ZI`/`GTM` Bridge & `PLTR` Outlier Isolation)
  3. 4-Way & Binary Pricing-Cohort Regime Shifts (`per_seat` vs. `hybrid`/`usage`/`outcome` & `2026` Quarterly Bridge)
  4. Clustered OLS, Within-Issuer DiD & Empirical Rule-of-X Shift (`R²: 0.03 → 0.52`, `2.54×`, `-25.2%` Conditional Seat Discount)
  5. Universal CAC Payback Inflation (`+63.3%` Seat / `+39.4%` Non-Seat) & NDR Disclosure-Attrition Audit (`59/30/35/92/51`)
  6. Two-Factor CES / Baumol Code-vs-Distribution Elasticity & Free-Entry Attention-Congestion Equilibrium
  7. `9`-Archetype Pareto Frontier (`5/9`), `6`-Profile & `N = 969` SMAA Simplex Sensitivity Rankings (`thin_ai_wrapper_crud_control` `#9/9` Across `100%`)
  8. Incumbent Pricing-Pivot Audit (`13` Pivots incl. `Zoom` `$0` Defense & `C3.ai` Cautionary Control) & Exited/EDA Controls
  9. Six-Pillar Steelmanned Counter-Evidence, Bidirectional `2027–2033` Falsification Matrix & Handoffs (`P11.09`, `P12.12`)
  10. References (`40/40` `src-p1108-oa-*`, `CC0-1.0`, `metadata_only`)

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#118`**: `find-post-ai-saas-seat-discount-universal-cac-saturation-and-archetype-pareto-frontier-2026` (`step_id: 'P11.08'`, `finding_kind: 'empirical_law'`, `rings: ['2D', '1A', '1B', '2C', '3C', '4']`, `paper_ids: ['paper_11', 'paper_1', 'paper_2', 'paper_5', 'paper_8', 'paper_10', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-marginal-code-collapse-saas-oversupply-loop', 'mech-digital-ownership-erosion-sovereign-software-backlash']`, `linked_blocker_ids: ['blk/verification-gap', 'blk/liability-insurability-trust', 'blk/static-data-exhaustion']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-d-physical-institutional-saturation', 'regime-e-bubble-reset-digestion']`, `synthesis_findings: 117 → 118`, strictly citing all **`40/40` `src-p1108-oa-*` IDs exclusively**).
- Update `ATTRIBUTION.md` (`saas-equilibrium-methodology-sources`), `AGENTS.md` §6 (`P11.08` quirks, View `#85`, Adapter `#89`, Pass `4ck`, `bun run analyze:saas-apocalypse`, `providers: 90`, `sources: 4,131`, `prisma_logs: 202`, `synthesis_findings: 118`, `86,991` total canonical rows across `65/67` tables), and mark `P11.08` `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & CLI Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS has_sha, SUM(citation_count) AS cites FROM sources WHERE source_id LIKE 'src-p1108-oa-%'"` *(expect `40`, `40`, `>= 280930`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4` exact)*
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT org_id) AS orgs, SUM(CASE WHEN pricing_cohort_binary NOT IN ('per_seat','non_seat_hybrid_usage_outcome') THEN 1 ELSE 0 END) AS bad_bin FROM v_saas_equilibrium_panel"` *(expect `283`, `40`, `0`)*
   - `bun run analyze:saas-apocalypse --json` *(verify `pooledSaasEquilibriumScore === null`, `β_per_seat < 0` with `p < 0.02`, `N = 969` simplex grid, `5/9` Pareto-optimal, negative control `#9/9` across `100%` of simplex, `H1–H5`, `6` counter-evidence pillars)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check econometric estimates against `BVP-EMCLOUD` two-shock timeline (`2021–2022` rate shock vs. `2024–2026` AI de-rating), `KeyBanc × Sapphire` & `Benchmarkit` private surveys (`P11.02`), `ChartMogul` & `PH Graveyard` private churn (`P11.03`), and `v_software_survival_panel` historical analogs (`P10.09`).
   - Steelman all `6` disconfirming hypotheses directly against our `n = 283` public panel and `9`-archetype ordinal matrix before locking the monograph and Finding `#118`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/saas-equilibrium-methodology.test.ts packages/cli/test/saas-apocalypse.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync saas-equilibrium-methodology --offline --dry-run` *(verify `0` diffs & `0` conflicts)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P11.08): post-AI SaaS equilibrium analyzer, View #85 & Adapter #89" --branch auto/phases-4-8 --mode implement --unit phase_11_step_08 --step P11.08 --json`
