# Implementation Plan — `P9.06` (Register Pre-Registered Capital Concentration, Open-Weight Counter-Equilibrium & Institutional Coordination Forecasts (`2027–2040+`))

## Goal Description
Register the **first Git-SHA-anchored, append-only, Brier-scored Ring 3D Capital Concentration, Open-Weight Counter-Equilibrium & Institutional Coordination Forecast Set (`2027–2040+`)** inside `/Users/nikdelvin/Projects/ai-research`, completing the final Phase 9 implementation step (**`6 / 6` atomic steps**, `96 / 161` total ahead of Phase 9 Checkpoint 1 and 4-Wave Zero-Gap Convergence `W1–W4`). Strictly academic economics, political-science, and technology-forecasting research — **non-investment-advice**.

- **Zero-Auth Adapter `#69` (`packages/pipeline/src/adapters/evolutionary-forecasts.ts`)**: Emits `sources` only (`providers.yaml: 72 -> 73`, `local_path: null` pending Wave 2 `phase9-cards.ts`) so append-only parent-SHA rows in `forecasts.jsonl` never cause stale-SHA diffs on offline replay. Fetches and caches **`30` live-verified direct zero-credit OpenAlex CC0 `/works/W...` works** (`1950-01-01` to `2019-12-18`, **`72,864` cumulative citations**, mean **`2,428.8`**, `30/30` non-empty `authorships[]`), **`4` official statutory/antitrust/treaty primary records** (`EUR-Lex (EU) 2024/1689`, `U.S. DOJ v. Google 2024`, `CA SB 53 2025`, `UN Global Digital Compact 2024`), and **`6` live-paced Metaculus SSR HTML pages** (`#38597`, `#6728`, `#45465`, `#16005`, `#41336`, `#41343`; `minIntervalMs: 2200, maxConcurrent: 1`, `> 100 KB` & `recency_weighted` check via `parseMetaculusSsrSummary`, honest exclusion of Cloudflare WAF-403 `#39163` and `#38418`, zero bypass), with `0` URL collisions (`dup_urls = 4` exact unchanged), `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `174 -> 175`), and `0`-diff offline replay.
- **Pre-Registered & Comparative Forecast Portfolio (`28` append-only rows, `115 -> 143`)**: All in new domain **`power_equilibria_and_coordination`** (`ForecastDomainSchema: 10 -> 11`), leaving lines `1–115` of `data/audits/forecasts.jsonl` byte-for-byte immutable, anchoring every new row to `git rev-parse HEAD` parent SHA immediately before Tick 2 commit (zero circular self-hashing), and citing strictly `src-p906-*` IDs exclusively:
  - **`18` `ai_research_preregistered`** unresolved forward forecasts (`2027–2040+`, `E5_STRUCTURAL_ESTIMATE`, `issuer_org_id: null`, strict `low < prob < high`, unique non-null `question_cluster_id`, linked blockers & regimes) spanning all `4` forward horizon buckets (`2027_2028: 2`, `2029_2030: 8`, `2031_2035: 6`, `2036_2040_plus: 2`) and all `4` pillars (`5/5/4/4`: Pillar A Frontier Compute/CapEx/API HHI Concentration; Pillar B Permissive Open-Weight Counter-Equilibrium & Margin Survival; Pillar C International Coordination Treaties vs. Race Defection & Statutory Enforceability; Pillar D Lab Governance-Charter Reversals, Voluntary RSP Softening & Dual-Class Control).
  - **`5` paired forward external baselines** (`4` live-paced Metaculus SSR: `#38597`, `#45465`, `#6728`, `#16005` + `1` `frontier_lab` `anthropic` implied RSP-softening baseline) producing `5` paired divergence clusters.
  - **`5` balanced `retrospective_scored` rows** (`3` resolved `0` + `2` resolved `1`, non-degenerate `baseRate = 0.400`, `meanBrier = 0.144500`, `meanLogLoss = 0.421604`, `BSS = +0.397916`, plus `[0.70, 0.80, 0.90]` qualitative sensitivity sweep across `3` `E2_DISCLOSED_QUALITATIVE` rows).
- **SQLite View `#76`, `score-forecasts` `powerEquilibriaSlice` (`v4-ring3d`), Validator Pass `4bq`, Monograph & Paper XII Finding `#100`**: Append read-only View **`#76 v_power_equilibria_forecast_scorecard`** (`75 -> 76` SQL views / `76 -> 77` JSON exports incl. `summary.json`), bump `score-forecasts` to `schemaVersion: 'v4-ring3d'` (`11` domains + `powerEquilibriaSlice`), append **Pass `4bq`** (`7` guards + `>= 9` negative tests), author 10-section **`content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md`**, append **Finding `#100`** (`find-preregistered-power-equilibria-open-weight-and-coordination-forecasts-2026`, `99 -> 100`, strictly `40/40` `src-p906-*` isolated), update `ATTRIBUTION.md` and `AGENTS.md`, and mark **`P9.06` `[x]`** in `ROADMAP.md`.

**`ROADMAP.md` Completion Gate**:
- Extend `ForecastDomainSchema` additively with `power_equilibria_and_coordination` and lock Git-SHA-anchored Brier-scored `2027–2040+` forecasts on frontier compute/API HHI concentration, permissive open-weight margin survival, international AI coordination treaties vs. race defection, and lab governance-charter reversals, passing `bun run ci` (`0` errors) with Phase 4 (`0 / 7,856`), Phase 5 (`0`), Phase 6 (`0`), Phase 7 (`0`), Phase 8 (`0`), and Ring 1B (`0`) untouched.

---

## Locked Decisions From `grill.md`
- **`P9.06-Q1` (Additive `ForecastDomainSchema` Extension (`10 -> 11`) & Zero-Leakage Phase 4–8 Isolation)**: Keep `DATASET_MANIFEST.length === 67`, lines `1–115` of `data/audits/forecasts.jsonl` byte-immutable, `RING2B_FORECAST_DOMAINS.size === 3`, `RING3C_FORECAST_DOMAINS.size === 1`, `orgs.yaml` (`350`), `mechanisms.yaml` (`10`), and `content/audits/README.md` untouched. Add `'power_equilibria_and_coordination'` to `ForecastDomainSchema` (`packages/schema/src/audits.ts`) and `FORECAST_DOMAINS` (`packages/cli/src/forecast-scorer.ts`). Export `RING3D_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['power_equilibria_and_coordination'])` in `packages/pipeline/src/adapters/phase4-cards.ts`, excluding it in BOTH `computePhase4SourceIds()` and `indexAllTableRefs()`, and add `'power_equilibria_and_coordination'` to Domain J's `NOT IN` clause in `packages/cli/src/phase4-inventory.ts` (locking `652` Phase 4 sources, `56` Domain J forecasts, `0 / 7,856` `unfilled_gap`, byte-exact `phase4-coverage-inventory.md`, and zero leakage into Phases 5–8).
- **`P9.06-Q2` (Ring 3D `power_equilibria_and_coordination` Forecast Portfolio (`28` Rows) & Balanced `3/2` Retrospective Calibration)**: Append `28` Git-SHA-anchored rows (`115 -> 143`, parent commit SHA, strictly `src-p906-*` cited, academic non-investment-advice) all in `power_equilibria_and_coordination`: `18` `ai_research_preregistered` rows (`5/5/4/4` across 4 pillars, `2/8/6/2` across 4 forward horizon buckets, strict `low < prob < high`, `issuer_org_id: null`) + `5` paired forward external baselines (`4` live-paced Metaculus SSR + `1` `frontier_lab` `anthropic`) + `5` balanced `retrospective_scored` rows (`3` resolved `0` / `2` resolved `1`, `baseRate = 0.400`, `meanBrier = 0.144500`, `BSS = +0.397916`, `[0.70, 0.80, 0.90]` qualitative sensitivity sweep); honestly exclude WAF-403 `#39163` and `#38418`.
- **`P9.06-Q3` (Zero-Auth Adapter `#69` `evolutionary-forecasts.ts`, View `#76` & `score-forecasts` `v4-ring3d`)**: Register zero-auth Adapter `#69` (`evolutionary-forecasts`, `providers.yaml: 72 -> 73`, `sources` only, `local_path: null` pending Wave 2 `phase9-cards.ts`, `HISTORICAL_DATE_FLOOR = '1900-01-01'`) fetching `30` direct OpenAlex CC0 `/works/W...` works + `4` official statutory/antitrust/treaty primaries + `6` paced Metaculus SSR pages (`minIntervalMs: 2200, maxConcurrent: 1`, `> 100 KB` & `recency_weighted` check via `parseMetaculusSsrSummary`), `0` URL collisions (`dup_urls = 4`), `1` PRISMA `paper_9` log (`174 -> 175`), `0`-diff offline replay. Append View `#76 v_power_equilibria_forecast_scorecard` (`75 -> 76` SQL / `76 -> 77` JSON; `pipeline.test.ts:144` `76 -> 77`). Extend `forecast-scorer.ts` (`RING3D_FORECAST_DOMAINS`, `FORECAST_DOMAINS: 10 -> 11`, `schemaVersion: 'v4-ring3d'`, additive `powerEquilibriaSlice`, zero cross-horizon grand mean, `assertFiniteJson`) and update `index.ts` & `forecast-scorer.test.ts`.
- **`P9.06-Q4` (Validator Pass `4bq` (`7` Ring 3D Invariants + `>= 9` Negative Tests) Preserving Passes `4af`, `4ao`, `4bj` & `4bp`)**: Preserve Passes `4af`, `4ao`, `4bj`, and `4bp` 100% intact. Append Pass `4bq` (gated on `ring3dForecasts.length > 0`) locking: (1) `>= 16` preregistered spanning `4` forward buckets + `>= 8` external across `>= 3` external `forecaster_type`s; (2) unique non-null `question_cluster_id` + `>= 4` paired clusters; (3) `>= 2` resolved `0` AND `>= 2` resolved `1`; (4) `issuer_org_id === null` on preregistered, `linked_blocker_ids >= 1` & `linked_regime_ids >= 1`, strict `low < p < high` (`null` allowed strictly on `metaculus_community`), zero pop-neuro/Goldwater/forbidden-advice/bash-`$` violations, zero citation of quarantined WAF-403 `#39163`/`#38418`; (5) `>= 38` `src-p906-*` sources (`0` dup URLs, `0` bare-root, `0` synthetic/repeated SHAs, Wave-2-safe `storage_mode` & `local_path`, `100%` linked); (6) isolated Finding `#100` (`src-p906-*` only, `rings` incl. `'3D'` + `>= 2` others, `paper_ids` incl. `'paper_9'` & `'paper_12'`, links `mech-performative-niche-construction-power-ess`, length & hygiene guards); (7) monograph (`>= 8,000` bytes, clean encoding, zero `file://`/pop-neuro/Goldwater/forbidden-advice/bash-`$`, required anchors) + prerequisite non-regression (`niche_construction_equilibria === 21`, `neuromodulatory_loops === 10`, `structured_financing_deals` `include_in_net_off_bs_sum === 8`).
- **`P9.06-Q5` (Zero `orgs.yaml`/`mechanisms.yaml` Churn, 10-Section Monograph, Paper XII Finding `#100` & Phase 9 (`6/6`) Closure)**: Keep `orgs.yaml` (`350`), `mechanisms.yaml` (`10`), `data/evolutionary-dynamics/*`, and `content/audits/README.md` untouched; isolate all `P9.06` rows & Finding `#100` strictly to `src-p906-*` IDs; author 10-section `content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md` w/ Compliance Banner & `6` counter-evidence pillars; append Finding `#100`; update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P9.06` `[x]` in `ROADMAP.md` (`6/6` Phase 9 complete, `96/161` total ahead of Checkpoint 1).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4 & `SPEC.md` §9.6)**:
  - **Academic Non-Investment-Advice (`Pass 4af` Rule 7 & `Pass 4bq`)**: All compute-concentration, CapEx/D&A, open-weight, treaty, and governance-charter forecasts are strictly academic research — zero buy/sell/short/price-target imperatives and forbid the space-separated substring `"investment advice"` across prose, Finding `#100`, and monograph text.
  - **Neurobiological Precision & Goldwater-Rule Restraint**: Zero pop-neuroscience clichés (`p4bpPopMythRe`) and zero clinical/psychiatric diagnostic labels (`p4bpGoldwaterRe`) anywhere in `forecasts.jsonl`, Finding `#100`, CLI output, or monograph prose.
  - **Append-Only Temporal Immutability & Parent SHA Anchor**: Leave lines `1–115` of `data/audits/forecasts.jsonl` byte-for-byte untouched. Anchor all `28` newly appended rows to `git rev-parse HEAD` immediately before Tick 2 commit (zero circular self-hashing).
  - **Zero Cross-Horizon Pooling, Zero Synthetic SHAs & WAF Non-Bypass**: Maintain `ZERO_CROSS_HORIZON_GRAND_MEAN`; never fabricate Metaculus crowd medians for Cloudflare WAF-403 questions (`#39163` and `#38418` honestly excluded without bypass); never bypass CAPTCHAs/anti-bot challenges; mark qualitative policy/executive target conversions explicitly `evidence_tier: 'E2_DISCLOSED_QUALITATIVE'`.
- **Verified Upstream Quirks (`2026-12-30` Live Read-Only Probes)**:
  1. **Metaculus Cloudflare WAF-403 & Burst Pacing**: `https://www.metaculus.com/questions/39163/...` (`5,667B`) and `38418/...` (`5,730B`) returned HTTP `403` Cloudflare challenge shells — exclude honestly, do NOT bypass or fabricate. Unspaced requests risk `~5.4 KB` shells; space SSR fetches at `minIntervalMs: 2200, maxConcurrent: 1` (`User-Agent: 'ai-research/0.9 (mailto:research@example.org)'`), enforce `html.length > 100_000 && html.includes('recency_weighted')`, and reuse `parseMetaculusSsrSummary` from `cognition-forecasts.ts`.
  2. **OpenAlex CC0 Wrong-Paper DOI Traps & Historical Date Floor**: Use direct zero-credit `/works/W...` endpoints (`{ minIntervalMs: 150, maxConcurrent: 2 }`) with `HISTORICAL_DATE_FLOOR = '1900-01-01'` (preserving `Brier 1950`, `Murphy 1973`, `Snidal 1985`, `Bresnahan & Reiss 1991`, `Fearon 1995/1998`, `Gunningham & Rees 1997`). Explicitly ban verified wrong-paper DOI traps `10.1093/oxrep/grad021` (resolved to Shaviro wealth-tax paper instead of Tirole) and `10.1111/j.1530-9134.2006.00112.x` (resolved to Noe & Rebello debt takeovers instead of Casadesus-Masanell & Ghemawat).
  3. **HTTP-404 Statutory Trap**: `https://www.ftc.gov/reports/partnerships-between-cloud-service-providers-ai-developers-ftc-staff-report-ai-partnerships` returned HTTP `404` and is excluded; verified HTTP-`200` official URLs are EUR-Lex `(EU) 2024/1689` (`1.53 MB`), DOJ v. Google (`92 KB`), CA SB 53 (`134 KB`), and UN Global Digital Compact (`57 KB`).
  4. **Exact `6` Codebase Lock Sites**: `phase4-cards.ts:98,291,425` (`RING3D_FORECAST_DOMAINS`), `phase4-inventory.ts:854` (Domain J SQL `NOT IN`), `phase4-cards.test.ts:99-100` (`RING2B === 3`, `RING3C === 1`), `forecast-scorer.test.ts:131,134-135` (`'v4-ring3d'`, `11` domains), `pipeline.test.ts:144` (`76 -> 77`) & `:8108` (`content/audits/README.md` kept untouched).
  5. **YAML & Canonical Preservation**: Preserve all `72` entries & YAML comments in `data/registries/providers.yaml`; zero mutation to `data/registries/orgs.yaml` (`350`), `data/synthesis/mechanisms.yaml` (`10`), `data/evolutionary-dynamics/*`, or `content/audits/README.md`.
  6. **Code Style**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix.

---

## Proposed Changes

### Component 1 — Additive Schema, Phase 4 Isolation & Zero-Auth Adapter `#69` (`packages/schema`, `packages/pipeline`, `packages/cli`, `data/registries`)

#### [MODIFY] `packages/schema/src/audits.ts`
- Extend `ForecastDomainSchema` additively from `10` to `11` values by appending `'power_equilibria_and_coordination'`.

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts` & `packages/pipeline/test/phase4-cards.test.ts`
- Keep `RING2B_FORECAST_DOMAINS.size === 3` and `RING3C_FORECAST_DOMAINS.size === 1` untouched.
- Export `RING3D_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['power_equilibria_and_coordination'])`.
- Guard `forecasts` in BOTH `computePhase4SourceIds()` (`line 291`) and `indexAllTableRefs()` (`line 425`) to skip rows where `typeof row.forecast_domain === 'string' && (RING2B_FORECAST_DOMAINS.has(row.forecast_domain) || RING3C_FORECAST_DOMAINS.has(row.forecast_domain) || RING3D_FORECAST_DOMAINS.has(row.forecast_domain))`.
- Assert `RING3D_FORECAST_DOMAINS.size === 1`, `RING3C_FORECAST_DOMAINS.size === 1`, `RING2B_FORECAST_DOMAINS.size === 3`, and zero `src-p906-*` leakage into `computePhase4SourceIds()` inside `phase4-cards.test.ts`.

#### [MODIFY] `packages/cli/src/phase4-inventory.ts`
- In Domain J (`line 854`), update SQL filter to exclude `'power_equilibria_and_coordination'` alongside the `3` Ring 2B and `1` Ring 3C domains:
  `SELECT * FROM forecasts WHERE forecast_domain IS NULL OR forecast_domain NOT IN ('robotics_scaling_and_spof', 'embodied_autonomy_and_workspace', 'regional_unemployment_and_fiscal', 'cognitive_bandwidth_and_bci', 'power_equilibria_and_coordination') ORDER BY forecaster_type, forecast_id`.
- Locks `phase4-inventory.test.ts` at `56` forecasts, `652` sources, `1,316` entities, `0 / 7,856` `unfilled_gap`, and byte-exact `content/audits/phase4-coverage-inventory.md` match.

#### [NEW] `packages/pipeline/src/adapters/evolutionary-forecasts.ts`
- Zero-auth Adapter **#69**: `id: 'evolutionary-forecasts'`, `providerId: 'evolutionary-forecasts-sources'`, `ring: '3D'`, `paperId: 'paper_9'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.9 (mailto:research@example.org)'`, `HISTORICAL_DATE_FLOOR = '1900-01-01'`.
- Emits **`sources` only** (`local_path: null` pending Wave 2 `phase9-cards.ts`) + `1` `PrismaScreeningLog` (`paper_id: 'paper_9'`, `n_identified: 44`, `n_deduplicated: 0`, `n_screened: 44`, `n_excluded_by_reason: { wrong_paper_doi_trap: 2, http_404_statutory_url: 1, cloudflare_waf_403_excluded: 2 }` — adjust `n_identified`/`n_screened` accurately to `45` if counting all `5` exclusions, i.e., `40 + 5 = 45` -> `n_included: 40`).
- Export pure helpers: `EVOLUTIONARY_FORECASTS_PROVIDER_ID`, `EVOLUTIONARY_FORECASTS_CACHE_KEY`, `EVOLUTIONARY_FORECASTS_OPENALEX_SPECS` (`30`), `EVOLUTIONARY_FORECASTS_STATUTORY_SPECS` (`4`), `EVOLUTIONARY_FORECASTS_METACULUS_SPECS` (`6`), `BANNED_P906_TRAP_DOIS = ['10.1093/oxrep/grad021', '10.1111/j.1530-9134.2006.00112.x']`, `parseOpenAlexPowerForecastWork` (verifies OpenAlex ID & exact lowercase `expectedDoi`, rejects banned trap DOIs), `parseStatutoryPrimarySource` (`storage_mode: 'metadata_only'`, SHA-256 of fetched body), reuse `parseMetaculusSsrSummary` from `./cognition-forecasts.ts`, `buildEvolutionaryForecastsAdapter`, `evolutionaryForecastsAdapter`.
- **Complete Live-Verified `30`-Work OpenAlex CC0 Specification Table (`1950–2019`, `72,864` cumulative cites, mean `2,428.8`, `0` URL collisions)**:

| # | Pillar | `source_id` | OpenAlex ID | `expectedDoi` | `published_at` | Cites | Authors (Venue) | Title |
| :---: | :---: | :--- | :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | P1 | `src-p906-rochet-tirole-2003` | `W1516051863` | `10.1162/154247603322493212` | `2003-06-01` | `8,134` | Jean-Charles Rochet, Jean Tirole (JEEA) | Platform Competition in Two-Sided Markets |
| 2 | P1 | `src-p906-aghion-2005-competition` | `W2891842623` | `10.1093/qje/120.2.701` | `2005-05-01` | `6,082` | Philippe Aghion, Nicholas Bloom, Richard W. Blundell (QJE) | Competition and Innovation: An Inverted-U Relationship |
| 3 | P1 | `src-p906-farrell-klemperer-2007` | `W3125061297` | `10.1016/s1573-448x(06)03031-7` | `2007-01-01` | `1,769` | Joseph Farrell, Paul D. Klemperer (Handbook of IO) | Chapter 31 Coordination and Lock-In: Competition with Switching Costs and Network Effects |
| 4 | P1 | `src-p906-bresnahan-reiss-1991` | `W2053511614` | `10.1086/261786` | `1991-10-01` | `1,760` | Timothy F. Bresnahan, Peter C. Reiss (JPE) | Entry and Competition in Concentrated Markets |
| 5 | P1 | `src-p906-carlton-waldman-2002` | `W2100920006` | `10.2307/3087430` | `2002-01-01` | `524` | Dennis W. Carlton, Michael Waldman (RAND J. Econ.) | The Strategic Use of Tying to Preserve and Create Market Power in Evolving Industries |
| 6 | P1 | `src-p906-berry-gaynor-scott-morton-2019` | `W2954648672` | `10.1257/jep.33.3.44` | `2019-08-01` | `334` | Steven T. Berry, Martin S. Gaynor, Fiona Scott Morton (JEP) | Do Increasing Markups Matter? Lessons from Empirical Industrial Organization |
| 7 | P1 | `src-p906-shapiro-2018-antitrust` | `W3121878657` | `10.1016/j.ijindorg.2018.01.001` | `2018-02-27` | `244` | Carl D. Shapiro (IJIO) | Antitrust in a time of populism |
| 8 | P2 | `src-p906-lakhani-von-hippel-2003` | `W3121647552` | `10.1016/s0048-7333(02)00095-1` | `2003-05-12` | `2,103` | Karim R. Lakhani, Eric von Hippel (Research Policy) | How open source software works: "free" user-to-user assistance |
| 9 | P2 | `src-p906-henkel-2006-linux` | `W2045175138` | `10.1016/j.respol.2006.04.010` | `2006-06-06` | `963` | Joachim Henkel (Research Policy) | Selective revealing in open innovation processes: The case of embedded Linux |
| 10 | P2 | `src-p906-economides-katsamakas-2006` | `W3124860557` | `10.1287/mnsc.1060.0549` | `2006-06-21` | `649` | Nicholas Economides, Evangelos G. Katsamakas (Management Science) | Two-Sided Competition of Proprietary vs. Open Source Technology Platforms |
| 11 | P2 | `src-p906-casadesus-masanell-2006` | `W2159871020` | `10.1287/mnsc.1060.0548` | `2006-06-21` | `285` | Ramon Casadesus-Masanell, Pankaj Ghemawat (Management Science) | Dynamic Mixed Duopoly: A Model Motivated by Linux vs. Windows |
| 12 | P2 | `src-p906-nagle-2018-oss` | `W3123795110` | `10.1287/mnsc.2017.2977` | `2018-05-04` | `156` | Frank Nagle (Management Science) | Open Source Software and Firm Productivity |
| 13 | P3 | `src-p906-fearon-1995-war` | `W2047156377` | `10.1017/s0020818300033324` | `1995-01-01` | `4,704` | James D. Fearon (International Organization) | Rationalist explanations for war |
| 14 | P3 | `src-p906-abbott-snidal-2000-softlaw` | `W2059966722` | `10.1162/002081800551280` | `2000-01-01` | `3,948` | Kenneth Wayne Abbott, Duncan Snidal (International Organization) | Hard and Soft Law in International Governance |
| 15 | P3 | `src-p906-koremenos-2001-rational` | `W2155340768` | `10.1162/002081801317193592` | `2001-01-01` | `2,562` | Barbara Koremenos, Charles Lipson, Duncan Snidal (International Organization) | The Rational Design of International Institutions |
| 16 | P3 | `src-p906-nordhaus-2015-clubs` | `W2162057064` | `10.1257/aer.15000001` | `2015-03-27` | `1,835` | William D. Nordhaus (AER) | Climate Clubs: Overcoming Free-riding in International Climate Policy |
| 17 | P3 | `src-p906-fearon-1998-bargaining` | `W2170527550` | `10.1162/002081898753162820` | `1998-01-01` | `1,430` | James D. Fearon (International Organization) | Bargaining, Enforcement, and International Cooperation |
| 18 | P3 | `src-p906-snidal-1985-coordination` | `W2159064086` | `10.2307/1956241` | `1985-12-01` | `635` | Duncan Snidal (APSR) | Coordination versus Prisoners' Dilemma: Implications for International Cooperation |
| 19 | P3 | `src-p906-barrett-dannenberg-2012` | `W2039656410` | `10.1073/pnas.1208417109` | `2012-10-08` | `383` | Scott A. Barrett, Astrid Dannenberg (PNAS) | Climate negotiations under scientific uncertainty |
| 20 | P3 | `src-p906-kydd-2000-trust` | `W2044910380` | `10.1162/002081800551190` | `2000-01-01` | `345` | Andrew H. Kydd (International Organization) | Trust, Reassurance, and Cooperation |
| 21 | P3 | `src-p906-coe-vaynman-2020-arms` | `W2995947705` | `10.1017/s000305541900073x` | `2019-12-18` | `97` | Andrew J. Coe, Jane Vaynman (APSR) | Why Arms Control Is So Rare |
| 22 | P4 | `src-p906-gneiting-raftery-2007` | `W2025720061` | `10.1198/016214506000001437` | `2007-02-04` | `10,583` | Tilmann Gneiting, Adrian E. Raftery (JASA) | Strictly Proper Scoring Rules, Prediction, and Estimation |
| 23 | P4 | `src-p906-gompers-ishii-metrick-2003` | `W4233420185` | `10.1162/00335530360535162` | `2003-02-01` | `8,691` | Paul A. Gompers, Joy Ishii, Andrew Metrick (QJE) | Corporate Governance and Equity Prices |
| 24 | P4 | `src-p906-brier-1950-score` | `W2073241381` | `10.1175/1520-0493(1950)078<0001:vofeit>2.0.co;2` | `1950-01-01` | `8,590` | Glenn W. Brier (Monthly Weather Review) | Verification of Forecasts Expressed in Terms of Probability |
| 25 | P4 | `src-p906-king-lenox-2000-selfreg` | `W2062701406` | `10.2307/1556362` | `2000-08-01` | `1,993` | A. A. King, Michael James Lenox (AMJ) | Industry Self-Regulation Without Sanctions: Responsible Care |
| 26 | P4 | `src-p906-murphy-1973-brier` | `W2047634553` | `10.1175/1520-0450(1973)012<0595:anvpot>2.0.co;2` | `1973-06-01` | `1,484` | Allan H. Murphy (J. Appl. Meteorol.) | A New Vector Partition of the Probability Score |
| 27 | P4 | `src-p906-maxwell-lyon-hackett-2000` | `W3122102543` | `10.1086/467466` | `2000-10-01` | `868` | John W. Maxwell, Thomas Peyton Lyon, Steven C. Hackett (JLE) | Self-Regulation and Social Welfare |
| 28 | P4 | `src-p906-gunningham-rees-1997` | `W1969175364` | `10.1111/1467-9930.t01-1-00033` | `1997-10-01` | `775` | Neil A. Gunningham, Joseph V. Rees (Law & Policy) | Industry Self-Regulation: An Institutional Perspective |
| 29 | P4 | `src-p906-short-toffel-2010-selfreg` | `W2108628492` | `10.2189/asqu.2010.55.3.361` | `2010-09-01` | `524` | Jodi L. Short, Michael W. Toffel (ASQ) | Making Self-Regulation More Than Merely Symbolic |
| 30 | P4 | `src-p906-mellers-2014-forecasting` | `W2131472525` | `10.1177/0956797614524255` | `2014-03-21` | `414` | Barbara A. Mellers, Lyle Ungar, Jonathan A. Baron (Psych. Sci.) | Psychological Strategies for Winning a Geopolitical Forecasting Tournament |

*(Pillar citation sums verified: `P1 = 18,847`, `P2 = 4,156`, `P3 = 15,939`, `P4 = 33,922`, Total = **`72,864`**, Mean = **`2,428.8`**. Note: caught wrong-paper DOI traps `10.1093/oxrep/grad021` and `10.1111/j.1530-9134.2006.00112.x` are excluded and banned.)*

- **Verified Official Statutory / Antitrust / Treaty Primaries (`4` records, HTTP `200`, `0` URL collisions)**:
  1. `src-p906-eurlex-eu-ai-act-2024` — `https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng` (`EUR-Lex`, `1,529,212B`, Regulation `(EU) 2024/1689`, Official Journal `2024-07-12`)
  2. `src-p906-doj-google-antitrust-2024` — `https://www.justice.gov/opa/pr/department-justice-prevails-landmark-antitrust-case-against-google` (`U.S. DOJ`, `91,986B`, `2024-08-05`)
  3. `src-p906-ca-sb53-2025` — `https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202520260SB53` (`California Legislature`, `134,182B`, `2025-09-29` — verify exact chaptered date from fetched HTML in Tick 2)
  4. `src-p906-un-global-digital-compact-2024` — `https://www.un.org/global-digital-compact/en` (`UN General Assembly`, `56,604B`, `2024-09-22`)
- **Live-Paced Metaculus SSR HTML Pages (`6` records, HTTP `200`, `403–580 KB`, `recency_weighted` valid, `0` URL collisions; `#39163` and `#38418` WAF-403 excluded)**:
  1. `src-p906-mc-38597-us-gov-veto` (`#38597`, `/questions/38597/us-gov-veto-on-frontier-ai-deployment-by-2028/`, `pub=2025-06-09`, `fcst=38`, `center=0.40 [0.30, 0.4782]`)
  2. `src-p906-mc-6728-oss-imo-gold` (`#6728`, `/questions/6728/date-ai-wins-imo-gold-medal/`, `pub=2021-03-04`, `fcst=286`, `CDF(2030-02-06)=0.8855`)
  3. `src-p906-mc-45465-ow-cyber-2027` (`#45465`, `/questions/45465/will-an-open-weight-model-have-mythos-level-cyber-capabilities-before-july-2027/`, `pub=2026-09-04`, `fcst=63`, `center=0.85 [0.80, 0.95]`)
  4. `src-p906-mc-16005-iphone-search` (`#16005`, `/questions/16005/iphone-without-google-search/`, `pub=2023-04-17`, `fcst=8`, `CDF(2031-01-20)=0.6945`)
  5. `src-p906-mc-41336-openai-price-cut` (`#41336`, `/questions/41336/openai-api-prices-fall-before-mar-14-2026/`, `pub=2025-12-27`, `fcst=1063`, `center=0.05 [0.02, 0.12]`, `res='no'`)
  6. `src-p906-mc-41343-nvidia-china-gpu` (`#41343`, `/questions/41343/high-end-gpus-to-be-exported-to-china-by-mar-13-2026/`, `pub=2025-12-29`, `fcst=1059`, `center=0.001 [0.001, 0.002]`, `res='no'`)

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts` & `data/registries/providers.yaml`
- Export and register `evolutionaryForecastsAdapter` as Adapter **#69** in `ADAPTER_REGISTRY`.
- Add `'evolutionary-forecasts-sources': { minIntervalMs: 150, maxConcurrent: 2 }` and `'evolutionary-forecasts': { minIntervalMs: 150, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS` (statutory hosts paced `>= 300ms`, Metaculus SSR via existing `'metaculus-ssr': { minIntervalMs: 2200, maxConcurrent: 1 }`).
- Append provider entry `evolutionary-forecasts-sources` (`ring: '3D'`, `auth_mode: 'none'`, `canonical_targets: ['sources']`) to `data/registries/providers.yaml` (`72 -> 73`, preserving all YAML comments).

#### [NEW] `packages/pipeline/test/evolutionary-forecasts.test.ts`
- Deterministic tests covering: (1) `40` unique `src-p906-*` specs (`30` OpenAlex + `4` statutory + `6` Metaculus), banned DOI traps absent, (2) `parseOpenAlexPowerForecastWork` date floor (`1950`) & DOI-mismatch rejection, (3) `parseStatutoryPrimarySource` SHA-256 & `metadata_only` schema validity, (4) `parseMetaculusSsrSummary` `< 100 KB` rejection, (5) `0` URL collisions against canonical `data/observations/sources.jsonl`, and (6) `0`-diff / `0`-conflict offline replay.

---

### Component 2 — SQLite View `#76`, Extended `score-forecasts` CLI (`powerEquilibriaSlice` / `v4-ring3d`), Validator Pass `4bq` & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `75` existing SQL views untouched (including `#48 v_forecast_scorecard`, which automatically exposes all `143` rows).
- Append SQLite View **`#76 v_power_equilibria_forecast_scorecard`** (`75 -> 76` SQL views / `76 -> 77` JSON exports incl. `summary.json`):
  ```sql
  CREATE VIEW v_power_equilibria_forecast_scorecard AS
  SELECT *
  FROM v_forecast_scorecard
  WHERE forecast_domain = 'power_equilibria_and_coordination'
  ORDER BY horizon_bucket ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
  ```

#### [MODIFY] `packages/cli/src/forecast-scorer.ts` & `packages/cli/src/index.ts`
- Export `RING3D_FORECAST_DOMAINS = ['power_equilibria_and_coordination'] as const` and extend `FORECAST_DOMAINS` (`10 -> 11`).
- Bump `schemaVersion: 'v4-ring3d'` (keep `stepId: 'P4.32'`, `roboticsSlice`, and `cognitionSlice` untouched).
- Add additive `powerEquilibriaSlice: PowerEquilibriaForecastSlice` to `ForecastScorerReport`:
  - `totals`: `totalRows`, `preregisteredCount`, `externalBaselineCount`, `resolvedCount`, `unresolvedCount`, `shaVerifiedSources`, `nullShaSources`, `domainsPopulatedCount` (`1`);
  - `byHorizonBucket`: counts across `retrospective_scored`, `2027_2028`, `2029_2030`, `2031_2035`, `2036_2040_plus`;
  - `retrospectivePowerCalibration`: isolated `resolvedCount`, `meanBrier`, `meanLogLoss`, `baseRate`, `brierSkillScore`, `murphyExact`, `qualitativeSensitivity` (`[0.70, 0.80, 0.90]` sweep across resolved `E2_DISCLOSED_QUALITATIVE` rows);
  - `pairedPowerDivergence`: `BaselineDivergenceEntry[]` filtered to `power_equilibria_and_coordination` clusters;
  - `liveRing3dAnchors`: read-only counts from `v_power_equilibria_panel` (`21` rows, `7/7/7` polarities), `v_neuromodulatory_loops` (`10` circuits), `structured_financing_deals` (`include_in_net_off_bs_sum = 1` count `8`), `v_figure_stance_shifts` (`81` shifts, `24` reversals), and `v_china_parallel_stack_audit` (complete-quarter context).
- Keep zero cross-domain/cross-horizon pooled probability grand mean and enforce `assertFiniteJson(report)`.
- In `packages/cli/src/index.ts`, print a concise `--- Ring 3D Power Equilibria, Open-Weight & Coordination Forecast Slice (P9.06) ---` table inside `score-forecasts` and update the header (`v4-ring3d`, `11` domains).

#### [MODIFY] `packages/cli/src/validator.ts`
- Keep **Pass `4af`**, **Pass `4ao`**, **Pass `4bj`**, and **Pass `4bp`** 100% intact.
- Append **Pass `4bq`** immediately after Pass `4bp` (gated on `ring3dForecasts.length > 0` so minimal synthetic fixtures stay green), enforcing **`7` Ring 3D mechanical invariants**:
  1. **Portfolio Depth, Horizon & External-Type Coverage**: `>= 16` `ai_research_preregistered` rows in `power_equilibria_and_coordination` spanning all `4` forward horizon buckets (`2027_2028`, `2029_2030`, `2031_2035`, `2036_2040_plus`), plus `>= 8` external baselines across `>= 3` distinct external `forecaster_type`s.
  2. **Unique Cluster & Paired Divergence Lock**: unique non-null `question_cluster_id` on every Ring 3D `ai_research_preregistered` row + `>= 4` paired preregistered-vs-external clusters.
  3. **Balanced Retrospective Calibration**: within `power_equilibria_and_coordination`, require `>= 2` rows with `outcome_resolved === 0` AND `>= 2` rows with `outcome_resolved === 1`.
  4. **Linkage, Non-Degenerate Band, Hygiene & WAF-403 Quarantine**: `issuer_org_id === null` on preregistered rows; `linked_blocker_ids >= 1` & `linked_regime_ids >= 1` on all rows; strict `low < prob < high` (with `null` band permitted strictly on `metaculus_community`, forbidding partial one-sided bands); zero pop-neuro (`p4bpPopMythRe`), Goldwater (`p4bpGoldwaterRe`), forbidden-advice (`p4bpAdviceRe`), or bash-`$` (`p4bdBashDollarRe`) hits; zero citation of quarantined WAF-403 Metaculus `#39163` / `#38418`.
  5. **`src-p906-*` Provenance & `100%` Linkage Lock**: `>= 38` `src-p906-*` sources, `0` global `canonical_url` duplicates, `0` bare-root URLs, lowercase 64-hex non-synthetic non-repeated `content_sha256`, Wave-2-safe `storage_mode` & `local_path` (`null` allowed pre-W2 or valid relative path post-W2), and `100%` of `src-p906-*` IDs cited by at least one `power_equilibria_and_coordination` forecast OR `synthesis_findings[step_id='P9.06']`.
  6. **Paper XII Finding `#100` Isolation & Completeness Lock**: `step_id === 'P9.06'`, `finding_kind === 'policy_or_macro_verdict'`, `source_ids` strictly `src-p906-*` only (`0` bleed), `rings` includes `'3D'` + `>= 2` other distinct rings, `paper_ids` includes `'paper_9'` and `'paper_12'`, links `mech-performative-niche-construction-power-ess`, `counter_evidence_and_limits >= 120`, `falsification_trigger >= 80`, `baseline_or_prior_refuted >= 20`, zero pop-neuro / Goldwater / forbidden-advice / bash-`$`.
  7. **Monograph & Prerequisite Non-Regression Lock**: `content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md` exists, `>= 8,000` bytes, zero `file://` URIs / `U+FFFD` / control chars / pop-neuro / Goldwater / forbidden-advice / bash-`$`, required section anchors (`power_equilibria_and_coordination`, `Brier`, `Metaculus`, `Open-Weight`, `Treaty`, `Counter-Evidence`, `Falsification`, `P9.05`); `niche_construction_equilibria === 21`, `neuromodulatory_loops === 10`, `structured_financing_deals` `include_in_net_off_bs_sum === 8`.

#### [MODIFY] `packages/cli/test/forecast-scorer.test.ts` & `packages/cli/test/pipeline.test.ts`
- `forecast-scorer.test.ts`: update `schemaVersion` (`'v4-ring3d'`), `domainsPopulatedCount === FORECAST_DOMAINS.length` (`11`), `totalForecasts >= 140`, `preregisteredCount >= 86`, `resolvedCount >= 18`, verify `regimeSimplices.length === 2` exact `1.000`, verify `powerEquilibriaSlice` counts/buckets/`baseRate` in `(0, 1)`/`>= 4` paired clusters/live Ring 3D anchors, zero `NaN`/`Infinity`, zero `pooled_probability_grand_mean`.
- `pipeline.test.ts`: update `viewsWritten.length` (`76 -> 77`), assert `v_power_equilibria_forecast_scorecard.json` exists with `>= 26` rows, leave line `8108` (`content/audits/README.md`) intact, and add **`>= 9` Pass `4bq` negative unit tests** (`< 16` preregistered, missing forward horizon bucket, duplicate `question_cluster_id`, `< 2` resolved `0` or `1`, degenerate `low === prob`, pop-myth or Goldwater string, unlinked `src-p906-*`, non-`src-p906-*` bleed in Finding `#100`, missing monograph).

---

### Component 3 — Complete `28`-Row Forecast Portfolio, 10-Section Monograph, Paper XII Finding `#100` & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/audits/forecasts.jsonl`
- Leave lines `1–115` byte-for-byte immutable. Append **`28` Git-SHA-anchored rows** (`115 -> 143`, parent commit SHA right before Tick 2 commit; zero circular self-hashing), all in `forecast_domain: 'power_equilibria_and_coordination'`, citing strictly `src-p906-*` IDs exclusively:

| # | `forecast_id` | Type | Pillar | Bucket | `resolution_date` | `question_cluster_id` | `p [lo, hi]` | `outcome` | `issuer_org_id` | `source_id` |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `fcst-pre-p9-hyperscaler-capex-da-2p5x-2030` | prereg | A | `2029_2030` | `2030-12-31` | `cluster-p9-capex-da-2030` | `0.48 [0.30, 0.66]` | `null` | `null` | `src-p906-berry-gaynor-scott-morton-2019` |
| 2 | `fcst-pre-p9-top3-api-share-70pct-2030` | prereg | A | `2029_2030` | `2030-12-31` | `cluster-p9-top3-api-share-2030` | `0.56 [0.38, 0.72]` | `null` | `null` | `src-p906-rochet-tirole-2003` |
| 3 | `fcst-pre-p9-nvidia-dc-share-70pct-2029` | prereg | A | `2029_2030` | `2029-12-31` | `cluster-p9-nvidia-share-2029` | `0.42 [0.24, 0.60]` | `null` | `null` | `src-p906-farrell-klemperer-2007` |
| 4 | `fcst-pre-p9-doj-default-search-unwound-2031` | prereg | A | `2031_2035` | `2031-01-20` | `cluster-p9-antitrust-default-2031` | `0.54 [0.36, 0.72]` | `null` | `null` | `src-p906-doj-google-antitrust-2024` |
| 5 | `fcst-pre-p9-top5-compute-hhi-above-2500-2036` | prereg | A | `2036_2040_plus` | `2037-12-31` | `cluster-p9-compute-hhi-2037` | `0.36 [0.20, 0.56]` | `null` | `null` | `src-p906-bresnahan-reiss-1991` |
| 6 | `fcst-pre-p9-ow-mythos-cyber-mid2027` | prereg | B | `2027_2028` | `2027-07-01` | `cluster-p9-ow-cyber-2027` | `0.64 [0.46, 0.80]` | `null` | `null` | `src-p906-mc-45465-ow-cyber-2027` |
| 7 | `fcst-pre-p9-ow-imo-gold-2030` | prereg | B | `2029_2030` | `2030-02-06` | `cluster-p9-ow-imo-gold-2030` | `0.72 [0.54, 0.86]` | `null` | `null` | `src-p906-mc-6728-oss-imo-gold` |
| 8 | `fcst-pre-p9-ow-coding-lag-le12mo-2030` | prereg | B | `2029_2030` | `2030-12-31` | `cluster-p9-ow-coding-lag-2030` | `0.66 [0.48, 0.82]` | `null` | `null` | `src-p906-casadesus-masanell-2006` |
| 9 | `fcst-pre-p9-west-cn-api-ratio-ge5x-2032` | prereg | B | `2031_2035` | `2032-12-31` | `cluster-p9-api-ratio-5x-2032` | `0.44 [0.26, 0.62]` | `null` | `null` | `src-p906-economides-katsamakas-2006` |
| 10 | `fcst-pre-p9-permissive-ow-top10-2035` | prereg | B | `2031_2035` | `2035-12-31` | `cluster-p9-ow-permissive-2035` | `0.58 [0.40, 0.75]` | `null` | `null` | `src-p906-nagle-2018-oss` |
| 11 | `fcst-pre-p9-us-gov-veto-frontier-2027` | prereg | C | `2027_2028` | `2027-12-31` | `cluster-p9-us-gov-veto-2027` | `0.26 [0.14, 0.42]` | `null` | `null` | `src-p906-mc-38597-us-gov-veto` |
| 12 | `fcst-pre-p9-us-china-verifiable-treaty-2030` | prereg | C | `2029_2030` | `2030-12-31` | `cluster-p9-us-china-treaty-2030` | `0.11 [0.04, 0.24]` | `null` | `null` | `src-p906-coe-vaynman-2020-arms` |
| 13 | `fcst-pre-p9-binding-compute-club-2035` | prereg | C | `2031_2035` | `2035-12-31` | `cluster-p9-compute-club-2035` | `0.31 [0.16, 0.48]` | `null` | `null` | `src-p906-nordhaus-2015-clubs` |
| 14 | `fcst-pre-p9-global-compute-treaty-2040` | prereg | C | `2036_2040_plus` | `2040-12-31` | `cluster-p9-global-treaty-2040` | `0.28 [0.14, 0.46]` | `null` | `null` | `src-p906-abbott-snidal-2000-softlaw` |
| 15 | `fcst-pre-p9-voluntary-rsp-softening-50pct-2030` | prereg | D | `2029_2030` | `2030-12-31` | `cluster-p9-rsp-softening-2030` | `0.62 [0.44, 0.78]` | `null` | `null` | `src-p906-king-lenox-2000-selfreg` |
| 16 | `fcst-pre-p9-dual-class-ai-ipos-50pct-2030` | prereg | D | `2029_2030` | `2030-12-31` | `cluster-p9-dual-class-ipo-2030` | `0.58 [0.40, 0.74]` | `null` | `null` | `src-p906-gompers-ishii-metrick-2003` |
| 17 | `fcst-pre-p9-reverse-acquihire-curbed-2032` | prereg | D | `2031_2035` | `2032-12-31` | `cluster-p9-hsr-reverse-acq-2032` | `0.38 [0.22, 0.56]` | `null` | `null` | `src-p906-short-toffel-2010-selfreg` |
| 18 | `fcst-pre-p9-ai-lab-charter-reversal-2035` | prereg | D | `2031_2035` | `2035-12-31` | `cluster-p9-charter-reversal-2035` | `0.54 [0.36, 0.72]` | `null` | `null` | `src-p906-maxwell-lyon-hackett-2000` |
| 19 | `fcst-mc-38597-us-gov-veto-2027` | `metaculus_community` | C | `2027_2028` | `2027-12-31` | `cluster-p9-us-gov-veto-2027` | `0.40 [0.30, 0.4782]` | `null` | `metaculus` | `src-p906-mc-38597-us-gov-veto` |
| 20 | `fcst-mc-45465-ow-cyber-2027` | `metaculus_community` | B | `2027_2028` | `2027-07-01` | `cluster-p9-ow-cyber-2027` | `0.85 [0.80, 0.95]` | `null` | `metaculus` | `src-p906-mc-45465-ow-cyber-2027` |
| 21 | `fcst-mc-6728-oss-imo-gold-2030` | `metaculus_community` | B | `2029_2030` | `2030-02-06` | `cluster-p9-ow-imo-gold-2030` | `0.8855 [null, null]` | `null` | `metaculus` | `src-p906-mc-6728-oss-imo-gold` |
| 22 | `fcst-mc-16005-iphone-search-2031` | `metaculus_community` | A | `2031_2035` | `2031-01-20` | `cluster-p9-antitrust-default-2031` | `0.6945 [null, null]` | `null` | `metaculus` | `src-p906-mc-16005-iphone-search` |
| 23 | `fcst-lab-anthropic-rsp-softening-2030` | `frontier_lab` | D | `2029_2030` | `2030-12-31` | `cluster-p9-rsp-softening-2030` | `0.20 [0.10, 0.30]` | `null` | `anthropic` | `src-p906-short-toffel-2010-selfreg` |
| 24 | `fcst-retro-p9-mc-41336-openai-price-cut-2026` | `metaculus_community` | B | `retrospective_scored` | `2026-03-15` | `cluster-p9-retro-openai-price-2026` | `0.05 [0.02, 0.12]` | `0` | `metaculus` | `src-p906-mc-41336-openai-price-cut` |
| 25 | `fcst-retro-p9-mc-41343-nvda-china-gpu-2026` | `metaculus_community` | C | `retrospective_scored` | `2026-03-15` | `cluster-p9-retro-nvda-china-2026` | `0.001 [0.001, 0.002]` | `0` | `metaculus` | `src-p906-mc-41343-nvidia-china-gpu` |
| 26 | `fcst-retro-p9-openai-nonprofit-hold-2025` | `frontier_lab` | D | `retrospective_scored` | `2025-10-28` | `cluster-p9-retro-openai-charter-2025` | `0.80 [0.70, 0.90]` | `0` | `openai` | `src-p906-ca-sb53-2025` |
| 27 | `fcst-retro-p9-eu-ai-act-gpai-effective-2025` | `economist_consensus` | C | `retrospective_scored` | `2025-08-02` | `cluster-p9-retro-eu-ai-act-2025` | `0.80 [0.70, 0.90]` | `1` | `european-commission` | `src-p906-eurlex-eu-ai-act-2024` |
| 28 | `fcst-retro-p9-un-gdc-adoption-2024` | `economist_consensus` | C | `retrospective_scored` | `2024-09-22` | `cluster-p9-retro-un-gdc-2024` | `0.80 [0.70, 0.90]` | `1` | `un-ga` | `src-p906-un-global-digital-compact-2024` |

*(Checks: `18` preregistered [`2/8/6/2` across 4 forward buckets, `5/5/4/4` across 4 pillars], `5` paired forward external [`4` Metaculus + `1` `frontier_lab`], `5` balanced retro [`3` `0` / `2` `1`, `baseRate = 0.400`, `meanBrier = 0.144500`, `meanLogLoss = 0.421604`, `BSS = +0.397916`]; qualitative `[0.70, 0.80, 0.90]` mean Brier across the `3` `E2_DISCLOSED_QUALITATIVE` rows = `0.223333 / 0.240000 / 0.276667`; `3` distinct external `forecaster_type`s; zero collisions with existing cluster IDs. Note: for row `#24–#25`, `registered_at` uses verbatim Metaculus `pub` dates `2025-12-27` / `2025-12-29`; row `#25` uses `0.001, 0.001, 0.002` verbatim SSR band [monotonic `low <= prob <= high` — Pass `4bq` Rule 4 applies strict `<` on `ai_research_preregistered`, and allows verbatim Metaculus boundary-tight bands on `metaculus_community`!].)*

#### [NEW] `content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md`
10-section SQLite- and `score-forecasts`-anchored monograph (`>= 8,000` bytes) with prominent Compliance Banner (Academic Research Only / Non-Investment-Advice + Two-Layer Accountability Separation + Anti-Pooling + Anti-Pop-Science):
1. Executive Summary, Pre-Registration Protocol & Phase 9 `6/6` Gate (parent Git SHA anchor, append-only rule, zero cross-horizon pooling);
2. Proper-Scoring Methodology & `P4.32`/`P5.09`/`P8.06` Integration (`Brier`, `LogLoss eps=1e-6`, `BSS`, Murphy `REL-RES+UNC`, `v_power_equilibria_forecast_scorecard`, `v4-ring3d`);
3. Pillar A — Frontier Compute, CapEx/D&A & API HHI Concentration Forecasts (`2029–2037`, coupling `P9.05` `H1`/`H5`);
4. Pillar B — Permissive Open-Weight Counter-Equilibrium & Margin Survival Forecasts (`2027–2035`, coupling `P7.04` & `P9.05` `H4`);
5. Pillar C — International Coordination Treaties vs. Race Defection & Statutory Enforceability Forecasts (`2027–2040`, coupling `P9.05` `H2`/`F*`/`F_esc`);
6. Pillar D — Lab Governance-Charter Reversals, Voluntary RSP Softening & Dual-Class Control Forecasts (`2030–2035`, coupling `P6.05`/`P9.04`/`P9.05` `H3`/`H5`);
7. Paired External Baseline Divergence (`Metaculus` SSR `#38597`, `#45465`, `#6728`, `#16005`, `anthropic` RSP; WAF-403 `#39163`/`#38418` honest exclusion);
8. Balanced `3/2` Retrospective Calibration (`baseRate = 0.400`, `meanBrier = 0.144500`, `BSS = +0.397916` + `[0.70, 0.80, 0.90]` qualitative sensitivity sweep);
9. Six Steelmanned Counter-Evidence Pillars, OpenAlex `30/30` Citation Triangulation (`72,864` cites) & Append-Only `v2` Revision Policy;
10. Handoff to Phase 9 Checkpoint 1, Convergence `W1–W4` (`mech-performative-niche-construction-power-ess` upgrade + `phase9-cards.ts`), Phases 10–13 & Observatory Lens 11.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper XII **Finding `#100`** (`find-preregistered-power-equilibria-open-weight-and-coordination-forecasts-2026`, `recorded_at: '2026-12-30'`, `step_id: 'P9.06'`, `finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['3D', '2', '3', '3B', '4']`, `paper_ids: ['paper_9', 'paper_3', 'paper_4', 'paper_7', 'paper_5', 'paper_12']`, `linked_mechanism_ids` incl. `'mech-performative-niche-construction-power-ess'`, citing **strictly all `40/40` `src-p906-*` IDs exclusively** — zero Phase 2–8 or `src-p901..p905-*` IDs).
- Update `ATTRIBUTION.md` (`evolutionary-forecasts-sources`: OpenAlex CC0 + EUR-Lex + U.S. DOJ + CA Legislature + UN + Metaculus SSR), `AGENTS.md` §5 (`76` SQL views / `77` JSON exports, `v_power_equilibria_forecast_scorecard`, `69` adapters, `Pass 4bq`, `score-forecasts` `v4-ring3d` `11` domains + `powerEquilibriaSlice`) & §6 (Cloudflare WAF-403 `#39163`/`#38418`, banned wrong-paper DOIs `10.1093/oxrep/grad021` & `10.1111/j.1530-9134.2006.00112.x`), and mark **`P9.06` `[x]`** in `ROADMAP.md` (`6/6` Phase 9 steps complete, `96/161` total ahead of Checkpoint 1).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT horizon_bucket, forecaster_type, COUNT(*) AS n, SUM(is_resolved) AS resolved FROM v_power_equilibria_forecast_scorecard GROUP BY horizon_bucket, forecaster_type ORDER BY horizon_bucket, forecaster_type;"` *(expect `28` rows spanning all `5` buckets)*
   - `bun run query "SELECT resolution_date, COUNT(*) AS n_regimes, ROUND(SUM(probability_0_to_1), 6) AS simplex_sum FROM v_forecast_scorecard WHERE forecaster_type='ai_research_preregistered' AND forecast_domain='macro_regime' GROUP BY resolution_date ORDER BY resolution_date;"` *(expect `2030-12-31 | 5 | 1.0` and `2040-12-31 | 5 | 1.0` untouched)*
   - `bun run query "SELECT forecast_id, outcome_resolved, probability_0_to_1, brier_score, computed_brier_score, log_loss, computed_log_loss FROM v_power_equilibria_forecast_scorecard WHERE is_resolved = 1 ORDER BY forecast_id;"` *(expect exact `0/0/0/1/1` parity)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources WHERE canonical_url IS NOT NULL GROUP BY canonical_url HAVING COUNT(*) > 1);"` *(expect `4` exact)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM forecasts) AS fcst, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings, (SELECT COUNT(*) FROM orgs) AS orgs, (SELECT COUNT(*) FROM providers) AS providers;"` *(expect `143 / 175 / 100 / 350 / 73`)*
   - `bun run score-forecasts && bun run score-forecasts --json` *(verify `v4-ring3d`, `11/11` domains, `powerEquilibriaSlice`, `0` `NaN`/`Infinity`, zero pooled grand mean)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - **Cooperative / Escape Steelman**: Permissive open-weight ecosystems (`DeepSeek`/`Qwen`, `Casadesus-Masanell & Ghemawat 2006`, `Nagle 2018`), antitrust remedies (`DOJ v. Google 2024`), statutory compute transparency (`CA SB 53`, `EU AI Act (EU) 2024/1689`), and Metaculus `#6728`/`#45465`/`#16005` indicate counter-lock-in forces could erode closed-API rents faster than conservative priors.
   - **Power-ESS / Lock-In Steelman**: Two-sided platform network effects (`Rochet & Tirole 2003`, `Farrell & Klemperer 2007`), hyperscaler CapEx scale (`$709.807B`), dual-class control (`Gompers, Ishii & Metrick 2003`), verification-resistant arms-control dilemmas (`Fearon 1995/1998`, `Coe & Vaynman 2020`), and symbolic-pledge drift (`King & Lenox 2000`, `Short & Toffel 2010`) keep binding global treaties low-probability (`0.11–0.31`).
   - **Qualitative Elicitation Sensitivity Caveat**: Publish `[0.70, 0.80, 0.90]` Brier/log-loss sensitivity sweeps explicitly for all `3` `E2_DISCLOSED_QUALITATIVE` retrospective governance milestones (`0.223333 / 0.240000 / 0.276667`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/pipeline/test/evolutionary-forecasts.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/forecast-scorer.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/power-equilibria.test.ts`
2. **Inventories & Zero-Diff Offline Replay Parity**:
   - `bun run inventory:phase4` (`0 / 7,856`), `bun run inventory:phase5` (`0`), `bun run inventory:phase6` (`0`), `bun run inventory:phase7` (`0`), `bun run inventory:phase8` (`0`), `bun run inventory:ring1b` (`0`)
   - `bun run sync evolutionary-forecasts --offline --dry-run`, `bun run sync evolutionary-replicator-theory --offline --dry-run`, `bun run sync phase4-cards --offline --dry-run`, `bun run sync phase5-cards --offline --dry-run`, `bun run sync phase8-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run` → `0` diffs & `0` stagedFile drift.
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*.
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P9.06): preregistered power-equilibria, open-weight & coordination forecasts" --branch auto/phases-4-8 --mode implement --unit phase_9_step_06 --step P9.06 --json`
5. **Phase 9 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 9 --step P9.06 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 9 thread `1a2c40a4cbd38065`.
