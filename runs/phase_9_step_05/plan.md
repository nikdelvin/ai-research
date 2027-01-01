# Implementation Plan — `P9.05` (`Model Power-vs-Altruism Replicator Dynamics & Performative Niche Lock-In`)

## Goal Description
Build the deterministic Ring 3D mathematical analyzer (`bun run analyze:power-equilibria [--json]`, `packages/cli/src/power-equilibria.ts`) solving `SPEC.md` §9.6's closed-form replicator-dynamics equations coupled to Gaussian population trait distributions, endogenous performative payoff drift, Weitz–Tilman eco-evolutionary Hopf oscillations, and `P9.04`'s Becker–Stigler–Bowles sanction formula — quantifying exact mathematical threshold conditions separating Power-ESS lock-in from cooperative, commons, open-weight, and statutory escape regimes, calibrated read-only against live Ring 2, Ring 3A, Ring 3B, and Ring 3D SQLite ground truth, with bidirectional `2027–2035` falsification triggers handing cleanly to `P9.06`.

Exact `ROADMAP.md` `P9.05` gate (`[THEORY]`):
- Depends On: `P9.02`, `P9.03`, `P9.04` (all confirmed `[x]`).
- Target Files: `packages/cli/src/power-equilibria.ts`, `content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md`, `data/synthesis/findings.jsonl` (plus additive View `#73`, Adapter `#68`, Pass `4bp`, unit tests, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`).
- Completion Standard: `0`-diff offline adapter replay, `0` cross-phase bleed, `pooledPowerEquilibriumScore: null`, `bun run format && bun run ci` exiting `0`, and `P9.05` marked `[x]`.

## Locked Decisions From `grill.md`
- **P9.05-Q1 (`Closed-Form Replicator + Gaussian Trait Math & Scope Boundary`)**: Keep `DATASET_MANIFEST` (`63` tables, `59/63` populated), `data/synthesis/mechanisms.yaml` (`10` rows — deferring `mech-performative-niche-construction-power-ess` upgrade cleanly to Phase 9 Convergence W3), and all prerequisite canonical tables byte-untouched. Implement a 5-module closed-form + deterministic RK4 mathematical suite in `packages/cli/src/power-equilibria.ts` with `pooledPowerEquilibriumScore: null`: (M1) coupled `SPEC.md` §9.6 replicator–niche ODE + Weitz–Tilman form w/ closed-form $2\times 2$ Jacobian eigenvalues, Power-ESS/Cooperative-ESS stability bounds, bistability separatrix $x_{\text{crit}}$, exact Hopf timescale ceiling $\gamma_{\text{Hopf}}$, and RK4 cross-check; (M2) Perdomo (`2020`) contraction ratio $\rho_{\text{RRM}} = \varepsilon\beta/\gamma_{\text{sc}}$ and $\theta_{\text{PS}} \neq \theta_{\text{PO}}$ welfare wedge; (M3) Gaussian population trait distribution $z \sim \mathcal{N}(\mu_t, \sigma^2)$ w/ exact normal CDF $\Phi$, inverse Mills ratio upper-tail tournament selection (`10%`/`5%`/`1%`/`0.1%`), Granovetter (`1978`) threshold-variance tipping sweeps ($\sigma \in \{0.5, 1.0, 1.5\}$), and Lande (`1976`) / Price (`1970`) cultural-trait drift; (M4) Nowak + Ostrom + `P9.04` Becker–Stigler–Bowles sanction formula $s_{\text{net}} = p_{\text{detect}} F (1 - \lambda_{\text{capture}}) - \delta_{\text{crowd}}(F)$; and (M5) live read-only `H1–H5` calibration against Ring 2/3A/3B/3D.
- **P9.05-Q2 (`View #73 v_power_equilibria_panel & CLI Analyzer`)**: Append SQLite View `#73 v_power_equilibria_panel` to `packages/cli/src/db-builder.ts` (`72 → 73` SQL views / `73 → 74` JSON exports incl. `summary.json`, updating `packages/cli/test/pipeline.test.ts:144` `73 → 74`), `21` rows `1:1` over `niche_construction_equilibria` (`lm_lock_in_degree`, `gamma_timescale_bucket`, `statutory_or_sanction_flag`, `oscillatory_or_contested_flag`, `polarity_score`, linkage counts). Build zero-dependency `packages/cli/src/power-equilibria.ts` calling `analyzeMacroDebt(dbPath)`, `analyzeChinaStack(dbPath)`, `analyzeStanceShifts(db)`, and `analyzeAgencyStructure(db)` read-only + querying `v_power_equilibria_panel` & `v_neuromodulatory_loops`; wire `bun run analyze:power-equilibria [--json]` in `packages/cli/src/index.ts` and `package.json`; add `packages/cli/test/power-equilibria.test.ts`.
- **P9.05-Q3 (`Zero-Auth Adapter #68 — evolutionary-replicator-theory.ts`)**: Register Adapter `#68` + `data/registries/providers.yaml` (`71 → 72`, preserving YAML comments), paced `{ minIntervalMs: 150, maxConcurrent: 2 }`, fetching `40/40` direct zero-credit OpenAlex CC0 `/works/W...` works (`1970-08-01` to `2019-11-26`, `76,775` cumulative live citations, mean `1,919.4`, `40/40` non-empty `authorships[]`, `0` URL collisions keeping `dup_urls = 4` exact), banning HTTP-`404` non-existent DOI trap `10.2307/1803469`, emitting `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `173 → 174`), deferring `local_path: null` to Wave 2 `phase9-cards.ts`, and verifying `0`-diff offline replay in `packages/pipeline/test/evolutionary-replicator-theory.test.ts`.
- **P9.05-Q4 (`6-Pillar Counter-Evidence & Bidirectional Falsification`)**: Embed `6` steelmanned counter-evidence pillars (Pareto power-law tails, finite-population small-N stochastic drift, network topology & committed-minority cascades, chaotic learning & ZD extortion-vs-generosity, in-sample calibration vs. out-of-sample anti-tautology caveat, Two-Layer Accountability Separation) plus a `2027–2035` bidirectional falsification matrix in both `analyze:power-equilibria` (`H1–H5`) and the 10-section monograph.
- **P9.05-Q5 (`Isolation, Finding #99, Pass 4bp & 10-Section Monograph`)**: Append Paper XII Finding `#99` (`find-replicator-dynamics-gaussian-tail-selection-and-niche-lock-in-thresholds-2026`, `step_id: 'P9.05'`, `finding_kind: 'empirical_law'`, `rings: ['3D', '2', '3', '3B', '4']`, `paper_ids: ['paper_9', 'paper_3', 'paper_4', 'paper_5', 'paper_7', 'paper_12']`, `98 → 99`) citing **strictly all `40/40` `src-p905-*` IDs exclusively**; append Validator Pass `4bp` (`6` mechanical guards + `8` negative test assertions + missing-dossier test in `packages/cli/test/pipeline.test.ts`); author 10-section SQLite- and `analyze:power-equilibria`-anchored monograph `content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md` (`>= 8,000` bytes) w/ `P9.06` handoff; update `ATTRIBUTION.md`, `AGENTS.md` §6, and mark `P9.05` `[x]` in `ROADMAP.md`.

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - *Neurobiological Precision & Anti-Pop-Science*: No pop-neuroscience clichés (`dopamine hit`, `dopamine addiction`, `chemical imbalance`, `lizard brain`, `alpha male`, `serotonin equals happiness`, `cortisol equals evil`), mandatory steelmanned counter-evidence (`>= 120` chars) and bidirectional falsification (`>= 80` chars).
  - *Goldwater Rule*: Zero clinical/psychiatric diagnostic labels on named decision-makers.
  - *Non-Investment-Advice*: Strictly academic mathematical/economic modeling; forbid the `"investment advice"` substring in Finding `#99` and dossier checks.
  - *Metadata-Only & SPDX Allowlist*: All `40` `src-p905-*` records use `storage_mode: 'metadata_only'` and `license_spdx: 'CC0-1.0'`; zero paywall HTML scraping, zero synthetic hashes.
  - *Append-Only Temporal Immutability & Cross-Phase Zero-Diff Isolation*: `DATASET_MANIFEST` (`63` tables, `59/63` populated), `mechanisms.yaml` (`10` rows), `niche_construction_equilibria` (`21` rows), `neuromodulatory_loops` (`10` rows), `structured_financing_deals` (`52` rows, `include_in_net_off_bs_sum === 8` / `$271.096B`), and all `67` certified adapters remain untouched; Finding `#99` cites exclusively `src-p905-*` (preventing `ring1b-cards` / `phase4..8-cards` replay drift).
- **Verified Upstream Quirks (`AGENTS.md` §6)**:
  - OpenAlex concurrency-6 bursts trigger transient `HTTP 429`s → pace `evolutionary-replicator-theory` at `{ minIntervalMs: 150, maxConcurrent: 2 }`.
  - Use direct zero-credit `/works/W...` endpoints (`x-ratelimit-cost-usd: 0`) with `HISTORICAL_DATE_FLOOR = '1900-01-01'` (preserving `Price 1970`, `Schelling 1971`, `Lande 1976`, `Taylor & Jonker 1978`, `Granovetter 1978`, `Lazear & Rosen 1981`).
  - Caught non-existent HTTP-`404` DOI trap `10.2307/1803469` (attempted for Rosen 1981 *AER*) is explicitly banned in unit tests.
  - Global `dup_urls = 4` across `sources.jsonl` must remain exact (`2,851 → 2,891` rows, `2,847 → 2,887` distinct URLs).
  - Note: Check `packages/cli/src/index.ts` around lines `1661` and `1793` — there appeared to be a duplicate `if (command === 'analyze:cognition')` block in the grep output during Tick 1 orientation; do NOT disturb unrelated code unless needed, just add `if (command === 'analyze:power-equilibria')` cleanly in a single place.
- **YAML / Canonical Preservation**: Preserve all comments in `data/registries/providers.yaml`; never mutate `data/synthesis/mechanisms.yaml` in `P9.05` (reserved for Phase 9 Convergence W3); emit `local_path: null` on new `src-p905-*` rows pending Wave 2 `phase9-cards.ts`.

---

## Proposed Changes

### Component 1 — Zero-Auth OpenAlex CC0 Pipeline Adapter (`packages/pipeline`, `data/registries/providers.yaml`)

#### [NEW] `packages/pipeline/src/adapters/evolutionary-replicator-theory.ts`
- Mirror `packages/pipeline/src/adapters/evolutionary-accountability-audit.ts` verbatim in structure:
  - Constants: `EVOLUTIONARY_REPLICATOR_USER_AGENT = 'ai-research/0.9 (mailto:research@example.org)'`, `EVOLUTIONARY_REPLICATOR_PROVIDER_ID = 'evolutionary-replicator-theory-sources'`, `EVOLUTIONARY_REPLICATOR_CACHE_KEY = 'evolutionary-replicator-theory'`, `HISTORICAL_DATE_FLOOR = '1900-01-01'`.
  - Pure parser `parseOpenAlexReplicatorWork(spec, rawJson, capturedAt, sha256)`: verifies OpenAlex work ID and exact lowercase `expectedDoi` match (throwing on null/mismatched DOI incl. banned `10.2307/1803469`), preserves `rawDate >= '1900-01-01'`, uses `computeVelocityFromOpenAlex`, falls back to `spec.fallbackAuthors` if `authorships[]` empty, outputs `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null`.
  - Export `evolutionaryReplicatorTheoryAdapter` (`id: 'evolutionary-replicator-theory'`, `providerId: 'evolutionary-replicator-theory-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`). Emits `sources` + `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `n_identified: 41`, `n_deduplicated: 0`, `n_screened: 41`, `n_excluded_by_reason: { nonexistent_doi_404_trap: 1 }`, `n_included: 40`).
- **Complete Live-Verified 40-Work Specification Table (`76,775` cumulative citations, mean `1,919.4`, `0` URL collisions)**:

| # | Pillar | `source_id` | `openAlexId` | `expectedDoi` | Published | Live Cites | Authors / Title |
| :---: | :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | P1 | `src-p905-taylor-jonker-1978` | `W2028798910` | `10.1016/0025-5564(78)90077-9` | `1978-07-01` | `4,075` | Taylor & Jonker — Evolutionary stable strategies and game dynamics |
| 2 | P1 | `src-p905-schuster-sigmund-1983` | `W4241399673` | `10.1016/0022-5193(83)90445-9` | `1983-02-01` | `774` | Schuster & Sigmund — Replicator dynamics |
| 3 | P1 | `src-p905-hofbauer-sigmund-2003` | `W2036083037` | `10.1090/s0273-0979-03-00988-1` | `2003-07-10` | `1,529` | Hofbauer & Sigmund — Evolutionary game dynamics |
| 4 | P1 | `src-p905-cressman-tao-2014` | `W1988769349` | `10.1073/pnas.1400823111` | `2014-07-14` | `384` | Cressman & Tao — The replicator equation and other game dynamics |
| 5 | P1 | `src-p905-nowak-sigmund-2004` | `W2097141283` | `10.1126/science.1093411` | `2004-02-05` | `1,300` | Nowak & Sigmund — Evolutionary Dynamics of Biological Games |
| 6 | P1 | `src-p905-friedman-1991` | `W2109150831` | `10.2307/2938222` | `1991-05-01` | `2,172` | Friedman — Evolutionary Games in Economics |
| 7 | P1 | `src-p905-kandori-mailath-rob-1993` | `W1960974220` | `10.2307/2951777` | `1993-01-01` | `2,370` | Kandori, Mailath & Rob — Learning, Mutation, and Long Run Equilibria in Games |
| 8 | P1 | `src-p905-young-1993` | `W2118994458` | `10.2307/2951778` | `1993-01-01` | `2,748` | Young — The Evolution of Conventions |
| 9 | P1 | `src-p905-samuelson-2002` | `W2009828583` | `10.1257/0895330027256` | `2002-05-01` | `244` | Samuelson — Evolution and Game Theory |
| 10 | P1 | `src-p905-page-nowak-2002` | `W2155470302` | `10.1006/jtbi.2002.3112` | `2002-10-21` | `385` | Page & Nowak — Unifying Evolutionary Dynamics |
| 11 | P2 | `src-p905-price-1970` | `W2047647995` | `10.1038/227520a0` | `1970-08-01` | `2,230` | Price — Selection and Covariance |
| 12 | P2 | `src-p905-lande-1976` | `W1966206981` | `10.1111/j.1558-5646.1976.tb00911.x` | `1976-06-01` | `2,097` | Lande — Natural Selection and Random Genetic Drift in Phenotypic Evolution |
| 13 | P2 | `src-p905-lande-arnold-1983` | `W2322715144` | `10.1111/j.1558-5646.1983.tb00236.x` | `1983-11-01` | `6,002` | Lande & Arnold — The Measurement of Selection on Correlated Characters |
| 14 | P2 | `src-p905-frank-1995-price` | `W2027265609` | `10.1006/jtbi.1995.0148` | `1995-08-01` | `370` | Frank — George Price's contributions to evolutionary genetics |
| 15 | P2 | `src-p905-dieckmann-law-1996` | `W2079033018` | `10.1007/bf02409751` | `1996-05-01` | `1,323` | Dieckmann & Law — The dynamical theory of coevolution |
| 16 | P2 | `src-p905-geritz-1998` | `W1574004712` | `10.1023/a:1006554906681` | `1998-01-01` | `2,022` | Geritz, Kisdi, Meszéna & Metz — Evolutionarily singular strategies and adaptive branching |
| 17 | P2 | `src-p905-lazear-rosen-1981` | `W2050904362` | `10.1086/261010` | `1981-10-01` | `6,083` | Lazear & Rosen — Rank-Order Tournaments as Optimum Labor Contracts |
| 18 | P2 | `src-p905-malmendier-tate-2009-superstar` | `W4240193059` | `10.1162/qjec.2009.124.4.1593` | `2009-11-01` | `929` | Malmendier & Tate — Superstar CEOs |
| 19 | P2 | `src-p905-granovetter-1978-threshold` | `W2041157860` | `10.1086/226707` | `1978-05-01` | `7,721` | Granovetter — Threshold Models of Collective Behavior |
| 20 | P2 | `src-p905-schelling-1971` | `W1977578104` | `10.1080/0022250x.1971.9989794` | `1971-07-01` | `6,421` | Schelling — Dynamic models of segregation |
| 21 | P3 | `src-p905-hauert-2002` | `W2151136700` | `10.1126/science.1070582` | `2002-05-10` | `1,209` | Hauert et al. — Volunteering as Red Queen Mechanism for Cooperation in Public Goods Games |
| 22 | P3 | `src-p905-hauert-2007` | `W2120607076` | `10.1126/science.1141588` | `2007-06-29` | `793` | Hauert et al. — Via Freedom to Coercion: The Emergence of Costly Punishment |
| 23 | P3 | `src-p905-sigmund-2010` | `W2012615693` | `10.1038/nature09203` | `2010-07-14` | `648` | Sigmund et al. — Social learning promotes institutions for governing the commons |
| 24 | P3 | `src-p905-sasaki-2012` | `W2071212584` | `10.1073/pnas.1115219109` | `2012-01-09` | `180` | Sasaki et al. — The take-it-or-leave-it option allows small penalties to overcome social dilemmas |
| 25 | P3 | `src-p905-hilbe-2018` | `W2811498230` | `10.1038/s41586-018-0277-x` | `2018-07-04` | `333` | Hilbe et al. — Evolution of cooperation in stochastic games |
| 26 | P3 | `src-p905-su-2019` | `W2991401196` | `10.1073/pnas.1908936116` | `2019-11-26` | `207` | Su et al. — Evolutionary dynamics with game transitions |
| 27 | P3 | `src-p905-scheffer-2009` | `W2116199452` | `10.1038/nature08227` | `2009-09-02` | `7,500` | Scheffer et al. — Early-warning signals for critical transitions |
| 28 | P3 | `src-p905-centola-2018` | `W2805301067` | `10.1126/science.aas8827` | `2018-06-07` | `1,111` | Centola et al. — Experimental evidence for tipping points in social convention |
| 29 | P3 | `src-p905-henrich-2004` | `W2167287869` | `10.1016/s0167-2681(03)00094-5` | `2003-10-14` | `1,222` | Henrich — Cultural group selection, coevolutionary processes and large-scale cooperation |
| 30 | P3 | `src-p905-traulsen-nowak-2006-multilevel` | `W2009481751` | `10.1073/pnas.0602530103` | `2006-07-18` | `1,082` | Traulsen & Nowak — Evolution of cooperation by multilevel selection |
| 31 | P4 | `src-p905-nowak-2004-finite` | `W2127808790` | `10.1038/nature02414` | `2004-04-01` | `1,530` | Nowak et al. — Emergence of cooperation and evolutionary stability in finite populations |
| 32 | P4 | `src-p905-traulsen-2005` | `W2026796238` | `10.1103/physrevlett.95.238701` | `2005-12-02` | `579` | Traulsen, Claussen & Hauert — Coevolutionary Dynamics: From Finite to Infinite Populations |
| 33 | P4 | `src-p905-ohtsuki-2006` | `W2040301417` | `10.1038/nature04605` | `2006-05-01` | `2,513` | Ohtsuki et al. — A simple rule for the evolution of cooperation on graphs and social networks |
| 34 | P4 | `src-p905-tarnita-2009-structure` | `W2131305117` | `10.1073/pnas.0903019106` | `2009-05-26` | `290` | Tarnita et al. — Evolutionary dynamics in set structured populations |
| 35 | P4 | `src-p905-imhof-2005` | `W2122801036` | `10.1073/pnas.0502589102` | `2005-07-25` | `448` | Imhof, Fudenberg & Nowak — Evolutionary cycles of cooperation and defection |
| 36 | P4 | `src-p905-press-dyson-2012` | `W1976450472` | `10.1073/pnas.1206569109` | `2012-05-21` | `844` | Press & Dyson — Iterated Prisoner's Dilemma contains strategies that dominate any evolutionary opponent |
| 37 | P4 | `src-p905-stewart-plotkin-2013` | `W2021825464` | `10.1073/pnas.1306246110` | `2013-09-03` | `339` | Stewart & Plotkin — From extortion to generosity, evolution in the Iterated Prisoner's Dilemma |
| 38 | P4 | `src-p905-galla-farmer-2013` | `W2128797809` | `10.1073/pnas.1109672110` | `2013-01-07` | `211` | Galla & Farmer — Complex dynamics in learning complicated games |
| 39 | P4 | `src-p905-gabaix-2009` | `W3125811491` | `10.1146/annurev.economics.050708.142940` | `2009-08-17` | `1,403` | Gabaix — Power Laws in Economics and Finance |
| 40 | P4 | `src-p905-watts-2002` | `W2114696370` | `10.1073/pnas.082090499` | `2002-04-30` | `3,154` | Watts — A simple model of global cascades on random networks |

*(Pillar sums verified: `P1 = 15,981`, `P2 = 35,198`, `P3 = 14,285`, `P4 = 11,311`, Total = **`76,775`**, Mean = **`1,919.4`**. Note: caught non-existent DOI `10.2307/1803469` returned HTTP `404` and is excluded/banned.)*

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `data/registries/providers.yaml`
- Register `evolutionaryReplicatorTheoryAdapter` and re-export specs/parser helpers from `packages/pipeline/src/index.ts` (`67 → 68` adapters).
- Add `'evolutionary-replicator-theory-sources': { minIntervalMs: 150, maxConcurrent: 2 }` and `'evolutionary-replicator-theory': { minIntervalMs: 150, maxConcurrent: 2 }` in `packages/pipeline/src/rate-limiter.ts`.
- Append `evolutionary-replicator-theory-sources` entry (`ring: "3D"`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["sources"]`) to `data/registries/providers.yaml` (`71 → 72`, preserving YAML comments).

#### [NEW] `packages/pipeline/test/evolutionary-replicator-theory.test.ts`
- Assert `40` unique `src-p905-*` specs, `40` unique `openAlexId`s/`expectedDoi`s/`slug`s, banned `10.2307/1803469` absent, `parseOpenAlexReplicatorWork` preserves `1970–1981` dates and rejects wrong/null/trap DOIs, `PrimarySourceSchema` validity, and `0`-diff offline replay against `.cache/raw/evolutionary-replicator-theory/`.

---

### Component 2 — View `#73`, Closed-Form Analyzer, CLI Dispatch & Validator Pass `4bp` (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite **View `#73 v_power_equilibria_panel`** (`72 → 73` SQL views / `73 → 74` JSON exports incl. `summary.json`) directly after `v_niche_construction_equilibria`:
  - `1:1` over `niche_construction_equilibria` (`21` rows, zero fan-out, zero synthetic grand-mean row).
  - Deterministic SQL CASE projections verified read-only against all `21` live rows (`0` `'other'`):
    - `lm_lock_in_degree`: `2nd_3rd_mixed` (check before `3rd_degree`/`2nd_degree`!), `3rd_degree`, `2nd_degree`, `1st_degree`, `counter_lock_in`.
    - `gamma_timescale_bucket`: `coupled_slow_fast` (case `case-antitrust-breakups-vs-reverse-acquihire` / `slow.*fast`), `fast`, `slow`, `medium`.
    - `statutory_or_sanction_flag` (`0`/`1`), `oscillatory_or_contested_flag` (`0`/`1`), `polarity_score` (`-1` `power_ess_lock_in`, `0` `contested_mixed_regime`, `+1` `cooperative_or_commons_equilibrium`), `source_count`, `ring_count`, `org_count`, `mechanism_count`.
- Update `packages/cli/test/pipeline.test.ts:144`: `expect(dbResult.viewsWritten.length).toBe(74)` and assert `v_power_equilibria_panel.json` exists with `21` rows and `0` `'other'` classifications.

#### [NEW] `packages/cli/src/power-equilibria.ts`
- Zero external deps (pure TypeScript + `bun:sqlite` + read-only imports of `analyzeMacroDebt`, `analyzeChinaStack`, `analyzeStanceShifts`, `analyzeAgencyStructure`).
- Export pure closed-form math primitives:
  - `normalPdf(x)`, `normalCdf(x)` (Abramowitz & Stegun `7.1.26` or accurate erf series `< 1e-7` error), `inverseMillsUpperTail(alpha)` (`phi(alpha) / (1 - Phi(alpha))` for top `10%`, `5%`, `1%`, `0.1%` upper-tail tournament expectations).
  - `computeBeckerStiglerBowlesSanction({ detectionProb, fine, captureLeakage, crowdOutMax, crowdOutScale })`: computes $s_{\text{net}} = p_{\text{detect}} F (1 - \lambda_{\text{capture}}) - \delta_{\text{crowd}}(F)$, detecting both voluntary-pledge zero ($F=0$) and crowding-out dip ($s_{\text{net}} < 0$ at small positive $F$) plus break-even fine $F^*$.
  - `solveCoupledReplicatorNiche(params)`: solves `SPEC.md` §9.6 ODE ($\dot{x} = x(1-x)\Delta u(x, \mathcal{E}_t)$, $\dot{\mathcal{E}}_t = \gamma(\mathcal{E}^*(x)-\mathcal{E}_t)$), returning `powerEssStable`, `coopEssStable`, `interiorTippingXCrit`, exact $2\times 2$ Jacobian eigenvalues at `(0, E0)`, `(1, E1)`, and `(x*, E*)`, and phase label (`power_ess_lock_in`, `bistable_tipping`, `cooperative_escape`, `oscillatory_hopf`, `mixed_interior`).
  - `solveWeitzTilmanHopf({ thetaW, gamma, epsilonW, uC0, uD0, uC1, uD1 })`: returns interior fixed point $(x^*, n^*)$, Jacobian trace/determinant, exact critical timescale ceiling $\gamma_{\text{Hopf}}$, and supercritical/oscillatory classification.
  - `solvePerdomoWedge({ epsilon, beta, gammaSc, thetaOptStatic, shiftSlope })`: returns Banach contraction ratio $\rho_{\text{RRM}} = \varepsilon\beta/\gamma_{\text{sc}}$, `rrmContracts`, closed-form $\theta_{\text{PS}}$ vs. $\theta_{\text{PO}}$, and steady-state welfare wedge.
  - `solveGaussianTraitCoupling({ mu, sigma, omega, h2Culture, thetaTarget, thresholdMean, thresholdSigmaSweep })`: returns Price/Lande one-step shift $\Delta\mu_t$, inverse-Mills upper-tail shifts (`10%`/`5%`/`1%`/`0.1%`), and Granovetter (`1978`) equilibrium tipping fractions across $\sigma_{\text{thresh}} \in \{0.5, 1.0, 1.5\}$.
  - `simulateCoupledOdeRk4(params, x0, e0, dt, steps)`: deterministic fixed-step RK4 integrator cross-checking closed-form attractor convergence & Hopf cycling.
  - `classifyEquilibriumPhase(...)`: maps parameter vectors cleanly onto canonical equilibrium regimes.
- Export `analyzePowerEquilibria(dbPath)` returning `PowerEquilibriaReport` with:
  - `pooledPowerEquilibriumScore: null` + explicit `antiPoolingPolicy`.
  - `fiveCanonicalScenarios`: (1) *Power-ESS Lock-In*, (2) *Bistable Tipping Lock-In*, (3) *Under-Calibrated Fine Crowding-Out Backfire*, (4) *Hopf Oscillating Commons (Weitz–Tilman)*, (5) *Statutory + Open-Weight Cooperative Escape*.
  - `casePanel` (`21` rows from `v_power_equilibria_panel`), `lockInByPolarity`, `gammaByPolarity`, `neuromodulatoryCount` (`10`), and live read-only cross-ring anchors (`ring2Capital`, `ring3aChinaStack`, `ring3bStanceAndAgency`).
  - `hypotheses` (`H1–H5`, each with `verdict`, `empiricalEvidence`, `steelmannedCounterEvidence`, `bullFalsification2027To2035`, `bearConfirmation2027To2035`), `sixCounterEvidencePillars`, and `p905ProvenanceAudit` (`40/40` `src-p905-*` SHA-verified + citation sum).
- Export `formatPowerEquilibriaReport(report)` printing human-readable tables with explicit `pooledPowerEquilibriumScore: null`.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `analyze:power-equilibria` script to `package.json` and CLI dispatch + help line in `packages/cli/src/index.ts` (supporting `--json`).

#### [NEW] `packages/cli/test/power-equilibria.test.ts`
- Pure math unit tests: `normalCdf` accuracy (`0`, `1.96`, `-1.96`), `inverseMillsUpperTail` values (`10% ≈ 1.7550`, `5% ≈ 2.0627`, `1% ≈ 2.6652`, `0.1% ≈ 3.3671`), Becker–Stigler–Bowles crowding-out dip ($s_{\text{net}} < 0$ at small $F > 0$, positive above $F^*$), Perdomo contraction boundary ($\rho < 1$ vs. $\ge 1$, $\theta_{\text{PS}} \neq \theta_{\text{PO}}$), Weitz–Tilman Hopf sign flip across $\gamma_{\text{Hopf}}$, Price–Lande drift sign/scale, Granovetter variance sweep, and RK4 parity converging to exact analytical fixed points.
- Live SQLite test against `dist/ai-research.sqlite`: `pooledPowerEquilibriumScore === null`, `21` `casePanel` rows with `0` `'other'`, `7/7/7` polarities, exact Ring 2 (`$709.807B`, `3.77×`, `$271.096B`, `8` rows), Ring 3A (`8.77×–40.32×`, `5/8` `L2→L1`, `0` in `165+`), Ring 3B (`24/69` vs `0/12` vs `0/11`), `H1–H5` completeness, `6` counter-evidence pillars, `40/40` `src-p905-*` SHA verification, and formatted text check.

#### [MODIFY] `packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`
- Append **Validator Pass `4bp`** directly after Pass `4bo` (`6` mechanical guards):
  1. `src-p905-*` count `>= 40`, unique `canonical_url`, valid lowercase non-repeated non-synthetic 64-hex `content_sha256`, Wave-2-safe `storage_mode` (`metadata_only` / `structured_digest_only` / permissive `full_markdown_snapshot`).
  2. Finding `#99` (`step_id === 'P9.05'`): exists, cites strictly `src-p905-*` (`0` bleed), covers `40/40` `src-p905-*`, includes `'paper_12'` in `paper_ids`, `baseline_or_prior_refuted >= 20`, `counter_evidence_and_limits >= 120`, `falsification_trigger >= 80`, zero pop-neuroscience clichés / Goldwater labels / `"investment advice"` / bash-`$` corruption.
  3. Cross-ring 3-mechanism link lock: Finding `#99` links `mech-performative-niche-construction-power-ess`, `mech-deflation-capex-margin-squeeze`, and `mech-founder-concentration-governance-drift`.
  4. Monograph `content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md`: exists, `>= 8,000` bytes, no local `file://` URI, no `U+FFFD`/control chars, no bash-`$` corruption, zero pop-neuro/Goldwater/`"investment advice"` violations, required section anchors (`Replicator`, `Hopf`, `Gaussian`, `Perdomo`, `Granovetter`, `Falsification`, `Pareto`, `P9.06`).
  5. Prerequisite table non-regression: `niche_construction_equilibria === 21` (`7/7/7` polarities), `neuromodulatory_loops === 10`, `structured_financing_deals` `include_in_net_off_bs_sum === 8`.
  6. `cross_ring_mechanisms` non-regression: `mech-performative-niche-construction-power-ess` remains present (untouched at `structural_hypothesis` pending Phase 9 W3, or `empirically_observed`/`partially_observed` post-W3 — backward-safe!).
- Add `Pass 4bp (P9.05)` negative-test block (`8+` distinct defect injections) and missing-monograph test in `packages/cli/test/pipeline.test.ts`.

---

### Component 3 — Canonical Data, 10-Section Monograph, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Sync via `bun run sync evolutionary-replicator-theory` → inspect staging → `bun run merge <run-id> --apply` (`sources: 2,851 → 2,891`, `dup_urls = 4` exact, `prisma_logs: 173 → 174`).

#### [MODIFY] `data/synthesis/findings.jsonl`
- Append **Paper XII Finding `#99`** (`98 → 99`):
  - `finding_id`: `find-replicator-dynamics-gaussian-tail-selection-and-niche-lock-in-thresholds-2026`
  - `step_id`: `P9.05`
  - `finding_kind`: `empirical_law`
  - `rings`: `["3D", "2", "3", "3B", "4"]`
  - `paper_ids`: `["paper_9", "paper_3", "paper_4", "paper_5", "paper_7", "paper_12"]`
  - `evidence_tier`: `E4_EMPIRICAL_FORENSIC`, `confidence_level`: `high`
  - `source_ids`: strictly all `40/40` `src-p905-*` IDs exclusively (zero cross-phase bleed)
  - Anchors exact closed-form thresholds, RK4 parity, inverse-Mills ratios, Hopf ceilings, Perdomo contraction, Becker–Stigler–Bowles crowding-out dip, live 21-case `v_power_equilibria_panel` calibration, 6 counter-evidence pillars, and `2027–2035` falsification trigger.

#### [NEW] `content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md`
10-section SQLite- and `analyze:power-equilibria`-anchored monograph (`>= 8,000` bytes, zero `file://` URIs, zero pop-neuro/Goldwater/`"investment advice"` violations):
1. Executive Theorem & Zero-Pooling Policy (`pooledPowerEquilibriumScore: null`)
2. Coupled Replicator–Niche ODE (`SPEC.md` §9.6), $2\times 2$ Jacobian Eigenvalues & Weitz–Tilman Hopf Bifurcation Proof
3. Perdomo (`2020`) Contraction Ratio ($\rho_{\text{RRM}} = \varepsilon\beta/\gamma_{\text{sc}}$) & $\theta_{\text{PS}} \neq \theta_{\text{PO}}$ Welfare Wedge
4. Gaussian Population Trait Selection, Inverse-Mills Upper-Tail Tournaments (`10%`/`5%`/`1%`/`0.1%`), Granovetter (`1978`) Threshold Sweeps & Price–Lande Drift
5. Escape-Regime Decomposition: Nowak's Five Rules, Ostrom Commons, Open-Weight Compression & Becker–Stigler–Bowles Sanction Thresholds (incl. Crowding-Out Dip Proof)
6. Five Canonical Phase Scenarios & Deterministic RK4 Convergence Verification Table
7. Live 21-Case `v_power_equilibria_panel` & Cross-Ring Calibration (`Ring 2`, `Ring 3A`, `Ring 3B`, `H1–H5`)
8. Six-Pillar Steelmanned Counter-Evidence (Pareto Power Laws, Finite-N Drift, Network/Minority Cascades, Chaotic Learning/ZD Extortion, In-Sample vs. Out-of-Sample Caveat, Two-Layer Accountability Separation)
9. Bidirectional `2027–2035` Falsification Matrix & OpenAlex `40/40` Citation Triangulation (Top-10 + pillar sums + `10.2307/1803469` exclusion)
10. Downstream `P9.06` Pre-Registered Forecast Handoff & Phase 9 W3 `mech-performative-niche-construction-power-ess` Upgrade Hook

#### [MODIFY] `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Add `evolutionary-replicator-theory-sources` row to `ATTRIBUTION.md`.
- Update `AGENTS.md` §6 (add `bun run analyze:power-equilibria [--json]` command line + `P9.05` quirks/counts bullet).
- Mark `P9.05` `[x]` in `ROADMAP.md` with completion date `2026-12-30` and concise empirical summary (and update Phase 9 table count `4 / 6 → 5 / 6` / total `94 / 157 → 95 / 157` if consistent with `P9.04`).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT lm_lock_in_degree, gamma_timescale_bucket, equilibrium_polarity, COUNT(*) AS n FROM v_power_equilibria_panel GROUP BY 1,2,3 ORDER BY 1,2,3"` (`21` rows total, `0` `'other'`).
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT canonical_url) AS distinct_urls, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS has_sha FROM sources WHERE source_id LIKE 'src-p905-%'"` (`40`, `40`, `40`).
   - `bun run query "SELECT COUNT(*) AS dup_url_groups FROM (SELECT canonical_url FROM sources WHERE canonical_url IS NOT NULL GROUP BY canonical_url HAVING COUNT(*) > 1)"` (`4` exact).
   - `bun run query "SELECT COUNT(*) AS n_offbs FROM structured_financing_deals WHERE include_in_net_off_bs_sum = 1"` (`8` exact).
   - `bun run analyze:power-equilibria` (verify clean table output, RK4 parity, and `pooledPowerEquilibriumScore: null`).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check analytical $2\times 2$ Jacobian eigenvalues and Hopf bifurcation ceilings numerically against fixed-step RK4 trajectories (`|Δx| < 1e-3`).
   - Steelman Pareto heavy tails (`Gabaix 2009`), finite-`N` stochastic drift (`Nowak 2004`, `Traulsen 2005`, `Imhof 2005`), graph/committed-minority tipping (`Ohtsuki 2006`, `Centola 2018`, `Watts 2002`), and chaotic/ZD strategies (`Galla & Farmer 2013`, `Press & Dyson 2012`, `Stewart & Plotkin 2013`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/evolutionary-replicator-theory.test.ts packages/cli/test/power-equilibria.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync evolutionary-replicator-theory --offline --dry-run` (`0` diffs).
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate & Threaded Email Update**:
   - `bun run runner:commit --message "auto(P9.05): replicator-niche solver, View #73, Adapter #68, Pass 4bp & Finding #99" --branch auto/phases-4-8 --mode implement --unit phase_9_step_05 --step P9.05 --json`
   - Render & deliver `step_update` email on Phase 9 thread `1a2c40a4cbd38065`, persist `gmail_threads["9"]` + `append_history`, and release lock.
