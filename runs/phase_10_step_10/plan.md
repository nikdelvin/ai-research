# Implementation Plan — `P10.10` (`Synthesize Historical Laws of Software Longevity & Pre-AI to AI-Era Structural Continuity`)

## Goal Description
Execute the capstone Ring 2C (`Paper X`) empirical synthesis (`P10.10`, `[EVIDENCE]`) unifying `P10.01–P10.09` (`Views #77–#80`, `bun run analyze:software-history`, Findings `#101–#109`) and cross-ring Ring `1A`/`1B`/`3D`/`4` anchors into **Six Historical Laws of Software Longevity & Pre-AI to AI-Era Structural Continuity (`L1–L6`)** — strictly enforcing **`pooledSoftwareLongevityLawScore: null`** (zero cross-construct scalar pooling). Anchor the synthesis in zero-auth **Adapter `#80`** (`packages/pipeline/src/adapters/software-longevity-laws.ts`, `providers.yaml` `#82`) ingesting **`40/40`** live-verified DOI-locked OpenAlex `CC0-1.0` `metadata_only` works (`1985-01-01` to `2021-10-11`, **`93,607` cumulative live citations**, mean **`2,340.2`**, `0` URL collisions preserving `dup_urls = 4` exact).

Register `software-longevity-laws-sources` in `data/registries/providers.yaml` (`81 → 82`, preserving YAML comments), emit **`1` `PrismaScreeningLog`** (`paper_id: 'paper_10'`, `189 → 190`), append **Validator Pass `4cb`** (`6` mechanical guards + `>= 8` negative tests in `packages/cli/test/pipeline.test.ts`), author the SQLite- and `analyze:software-history`-anchored **10-section capstone monograph** `content/software/historical-laws-of-software-longevity.md` (`>= 10,000` bytes), and append **Paper XII Finding `#110`** (`find-historical-laws-software-longevity-lockin-and-ai-continuity-2026`, `finding_kind: 'empirical_law'`, `synthesis_findings: 109 → 110`, strictly citing all **`40/40` `src-p1010-oa-*` IDs** with `0` cross-phase bleed). Expected Tick 2 canonical delta: **`85,452 → 85,495`** rows across **`63/67`** populated tables (`+40` `sources` `3,543 → 3,583`, `+1` `providers` `81 → 82`, `+1` `prisma_logs` `189 → 190`, `+1` `synthesis_findings` `109 → 110`). Keep `DATASET_MANIFEST.length === 67`, `80` SQL views / `81` JSON exports (`pipeline.test.ts:146 === 81`), `software_supply_series` (`1,004`), `software_product_cohort` (`296`), `policy_social_events` (`216`: `185` non-Ring-2C + `31` Ring 2C), `orgs` (`559`), `saas_market_panel` (`0`, reserved for `P11.01`), `post_ai_archetypes` (`0`, reserved for `P11.06`), `data/synthesis/mechanisms.yaml` (`10`, synced cleanly in Phase 10 Convergence Wave 3), `blockers` (`13`), `regimes` (`5`), and `forecasts` (`143`) byte-untouched.

**`ROADMAP.md` Completion Gate (`[EVIDENCE]`)**: Synthesize empirically verified laws of platform shifts, distribution rent-seeking, lock-in durability, and digital-ownership cycles feeding **Paper XI** (Ring 2D) and **Paper XII** (Ring X), with explicit steelmanned counter-examples and falsification criteria (`P10.10 [x]`, Phase 10 `10 / 10`, Total `106 / 161`).

---

## Locked Decisions From `grill.md`
- **`P10.10-Q1` (Six-Law Framework `L1–L6`, Zero Pooling & Ring 2C Freeze)**: Keep `DATASET_MANIFEST === 67` (`63/67`), `80` SQL / `81` JSON views (`pipeline.test.ts:146 === 81`), and all certified tables untouched; formalize `L1–L6` covering Platform Shifts (`L1`), Distribution Gatekeeping & Two-Sided Rent-Seeking (`L2`), Lock-In Durability & Backlash Boundary (`L3`), One-Way Revocability Ratchet & Disclosure-Without-Ownership Ceiling (`L4`), Accidental-Friction Compression vs. Essential Verification Wall (`L5`), and Pre-AI to AI-Era Structural Continuity (`L6`) with `pooledSoftwareLongevityLawScore: null`.
- **`P10.10-Q2` (Zero-Auth Adapter `#80` `software-longevity-laws.ts` & `providers.yaml` `#82`)**: Register `providers.yaml` `#82` (`81 → 82`, preserving YAML comments) and build zero-auth Adapter `#80` (`id: 'software-longevity-laws'`, `providerId: 'software-longevity-laws-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`, `p1010-` cache slugs, `{ minIntervalMs: 150, maxConcurrent: 2 }`, reusing `parseOpenAlexHistoryWork` from `./software-cohort-desktop.ts`) fetching `40/40` direct DOI-locked OpenAlex `CC0-1.0` works (`1985–2021`, `93,607` live citations, `dup_urls = 4` exact, `local_path: null` pending Wave 2) + `1` `PrismaScreeningLog` (`189 → 190`), mechanically banning `data.sec.gov/api/xbrl/companyfacts/`, `7` canonical overlaps, and `11` caught DOI traps; `0`-diff offline replay.
- **`P10.10-Q3` (`mechanisms.yaml` Wave 3 Upgrade Blueprint & Paper XI/XII Contract)**: Keep `data/synthesis/mechanisms.yaml` (`10`, `structural_hypothesis`) byte-untouched in `P10.10`; author an explicit audited `structural_hypothesis → partially_observed` upgrade specification in Section 8 for Phase 10 Convergence Wave 3 (deferring `empirically_observed` until Phase 11 populates `saas_market_panel`/`post_ai_archetypes`), paired with a Paper XI (`P11.01–P11.09`) & Paper XII (`P12.23–P12.24`) testable prediction interface table.
- **`P10.10-Q4` (Six Steelmanned Counter-Examples & Bidirectional `2027–2035` Falsification Matrix)**: Pair `L1–L6` 1:1 with `Counter-L1..L6` (architectural collapses/`ψ` left-truncation, curation surplus, lock-in porosity/`Unity`, cloud welfare/OSS abandonment/`6/42` sovereign launches, greenfield & CI RCT speedups, Regime A post-code discontinuity) + bidirectional `2027–2035` falsification thresholds and strict non-investment-advice framing.
- **`P10.10-Q5` (Cross-Phase Isolation, Validator Pass `4cb`, Finding `#110`, 10-Section Monograph & Phase 10 `10 / 10`)**: Append Pass `4cb` (`6` guards + `>= 8` negative tests, `viewsWritten.length === 81`), author 10-section capstone monograph `content/software/historical-laws-of-software-longevity.md` (`>= 10,000` bytes), append Paper XII Finding `#110` (`empirical_law`, strictly `40/40` `src-p1010-oa-*` isolated, `109 → 110`), and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P10.10 [x]`, Phase 10 `10 / 10`, Total `106 / 161`) in Tick 2.

---

## Guardrails & Verified `2026-12-30` Live Upstream Quirks
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - *Metadata-Only & SPDX Allowlist*: All `40` `src-p1010-oa-*` sources emit `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null` (deferred cleanly to Phase 10 Wave 2 `phase10-cards.ts`). Zero paywall HTML scraping, zero WAF/CAPTCHA bypass, zero synthetic SHAs.
  - *Anti-Survivorship & Left-Truncation Discipline*: Keep `era_class` flagged as outcome-contaminated; rely exclusively on exogenous `release_year` launch epochs, `Mantel-Byar` (`n=98`/`n=100`), exogenous `t=0` ownership stratification, `ψ` left-truncation bounds, and Manski `zombie` bounds from `P10.09`.
  - *Zero Cross-Construct Pooling*: `pooledSoftwareLongevityLawScore: null` enforced mechanically in Finding `#110`, monograph, and Pass `4cb`.
  - *Non-Investment-Advice Rule*: Strictly academic economic, legal, and software-history research — ban `"investment advice"`, `"buy rating"`, `"strong buy"`, `"price target"` inside Finding `#110` and monograph prose.
  - *Cross-Phase Reservations & Zero-Diff Isolation*: Reserve `data.sec.gov/api/xbrl/companyfacts/CIK*.json` strictly for `P11.01` (`saas-edgar-panel.ts`). Keep `mechanisms.yaml` (`10`), `software_supply_series` (`1,004`), `software_product_cohort` (`296`), `policy_social_events` (`216`), `orgs` (`559`), `blockers` (`13`), `regimes` (`5`), `forecasts` (`143`), and `dup_urls = 4` untouched so all `79` prior adapters remain `0`-diff offline-replayable.
- **Verified `2026-12-30` Live Upstream Quirks**:
  1. **Direct Zero-Credit OpenAlex Endpoints Only**: OpenAlex `/works?search=...` requires an API key / credits; fetch strictly via direct zero-credit `/works/W...` endpoints (`{ minIntervalMs: 150, maxConcurrent: 2 }`), enforcing `HISTORICAL_DATE_FLOOR = '1900-01-01'` (preserving `1985–1999` works). Re-query live SQLite citation totals during Tick 2 Stage 3 before finalizing monograph prose.
  2. **Seven Excluded Already-Canonical OpenAlex URLs (`EXCLUDED_CANONICAL_P1010_URLS`, Prose Cross-Reference Only)**:
     - `https://api.openalex.org/works/W1516051863` (*Rochet & Tirole 2003*)
     - `https://api.openalex.org/works/W3123336377` (*Lerner & Tirole 2002*)
     - `https://api.openalex.org/works/W3123293202` (*von Hippel & von Krogh 2003*)
     - `https://api.openalex.org/works/W2209421179` (*West 2003*)
     - `https://api.openalex.org/works/W2142440840` (*Shah 2006*)
     - `https://api.openalex.org/works/W2121424790` (*O'Mahony 2003*)
     - `https://api.openalex.org/works/W4390920886` (*Hoffmann, Nagle & Zhou 2024*)
  3. **Eleven Caught DOI Traps (`BANNED_P1010_TRAP_DOIS`, Banned Mechanically in Unit Tests)**:
     - *6 Wrong-paper DOI traps*:
       - `10.1093/oxfordjournals.jleo.a036865` (Matthew S. R. Palmer, NOT Liebowitz & Margolis 1995)
       - `10.1086/426877` (Klick & Tabarrok, NOT Lerner & Tirole 2005)
       - `10.1287/mnsc.2018.3077` (Antle & Bogetoft, NOT Nagle 2019)
       - `10.1017/s000819731700037x` (Cheryl Anne Saunders book review, NOT Perzanowski & Hoofnagle 2017)
       - `10.1145/3457197` (Dinklage et al. wavelet trees, NOT Cusumano, Gawer & Yoffie 2021)
       - `10.1257/jep.38.1.3` (Britta M. Glennon, NOT Gans 2024)
     - *5 HTTP-`404` OpenAlex DOIs*:
       - `10.1016/0022-0531(86)90043-9`
       - `10.1093/jleo/11.1.205`
       - `10.2307/1816461`
       - `10.1257/aer.75.3.424`
       - `10.2307/2555863`
  4. **Write Policy (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.

---

## Proposed Changes

### Component 1 — Zero-Auth OpenAlex Adapter `#80`, Rate-Limiter, Provider Registry & Unit Tests (`packages/pipeline`, `data/registries/providers.yaml`)

#### [NEW] `packages/pipeline/src/adapters/software-longevity-laws.ts`
- Adapter metadata: `id: 'software-longevity-laws'`, `providerId: 'software-longevity-laws-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`.
- Reuse pure tested parser `parseOpenAlexHistoryWork` from `./software-cohort-desktop.ts` with `HISTORICAL_DATE_FLOOR = '1900-01-01'` (verify DOI lock, preserve `1985–1999` dates, output `storage_mode: 'metadata_only'`, `license_spdx: 'CC0-1.0'`, `local_path: null`).
- Cache layout under `.cache/raw/software-longevity-laws/<YYYY-MM-DD>/` with `p1010-oa-w*.json` slugs (`40` files).
- Export pure testable symbols: `SOFTWARE_LONGEVITY_LAWS_PROVIDER_ID`, `SOFTWARE_LONGEVITY_WORKS` (`40` specs), `EXCLUDED_CANONICAL_P1010_URLS` (`7`), `BANNED_P1010_TRAP_DOIS` (`11`), `buildSoftwareLongevityLawsAdapter`, `softwareLongevityLawsAdapter`.
- Emit strictly JSONL: `sources` (`40` `src-p1010-oa-*` rows) and `prisma_logs` (`1` `paper_10` screening log: `n_identified: 58`, `n_deduplicated: 7`, `n_screened: 51`, `n_excluded_by_reason: { wrong_paper_doi_trap: 6, nonexistent_doi_404: 5 }`, `n_included: 40`).

- **Complete `40` Live-Verified Non-Colliding DOI-Locked OpenAlex `CC0-1.0` Works** (`P1 = 54,334`, `P2 = 19,557`, `P3 = 12,320`, `P4 = 7,396`; Total = **`93,607`**, Mean = **`2,340.2`**, `0` URL collisions):

| # | Pillar | `source_id` | `openAlexId` | `expectedDoi` | Published | Live Cites | Authors & Title |
| :---: | :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | P1 | `src-p1010-oa-tushman-anderson-1986` | `W2099670044` | `10.2307/2392832` | `1986-09-01` | `7,683` | Michael L. Tushman, Philip Anderson — Technological Discontinuities and Organizational Environments |
| 2 | P1 | `src-p1010-oa-teece-1986` | `W3125571233` | `10.1016/0048-7333(86)90027-2` | `1986-12-01` | `11,591` | David J. Teece — Profiting from technological innovation: Implications for integration, collaboration, licensing and public policy |
| 3 | P1 | `src-p1010-oa-henderson-clark-1990` | `W2095561982` | `10.2307/2393549` | `1990-03-01` | `11,077` | Rebecca Marta Henderson, Kim B. Clark — Architectural Innovation: The Reconfiguration of Existing Product Technologies and the Failure of Established Firms |
| 4 | P1 | `src-p1010-oa-anderson-tushman-1990` | `W1981733426` | `10.2307/2393511` | `1990-12-01` | `4,166` | Philip Anderson, Michael L. Tushman — Technological Discontinuities and Dominant Designs: A Cyclical Model of Technological Change |
| 5 | P1 | `src-p1010-oa-christensen-bower-1996` | `W2019895664` | `10.1002/(sici)1097-0266(199603)17:3<197::aid-smj804>3.0.co;2-u` | `1996-03-01` | `3,304` | Clayton M. Christensen, Joseph L. Bower — Customer Power, Strategic Investment, and the Failure of Leading Firms |
| 6 | P1 | `src-p1010-oa-tripsas-1997` | `W2098089300` | `10.1002/(sici)1097-0266(199707)18:1+<119::aid-smj921>3.0.co;2-0` | `1997-07-01` | `1,186` | Mary Tripsas — Unraveling the Process of Creative Destruction: Complementary Assets and Incumbent Survival in the Typesetter Industry |
| 7 | P1 | `src-p1010-oa-brynjolfsson-hitt-2000` | `W2151169308` | `10.1257/jep.14.4.23` | `2000-11-01` | `4,845` | Erik Brynjolfsson, Lorin M. Hitt — Beyond Computation: Information Technology, Organizational Transformation and Business Performance |
| 8 | P1 | `src-p1010-oa-bresnahan-brynjolfsson-hitt-2002` | `W2890782667` | `10.1162/003355302753399526` | `2002-02-01` | `4,109` | Timothy F. Bresnahan, Erik Brynjolfsson, Lorin M. Hitt — Information Technology, Workplace Organization, and the Demand for Skilled Labor: Firm-Level Evidence |
| 9 | P1 | `src-p1010-oa-adner-kapoor-2010` | `W3124269743` | `10.1002/smj.821` | `2009-11-17` | `3,970` | Ron Adner, Rahul Kapoor — Value creation in innovation ecosystems: how the structure of technological interdependence affects firm performance in new technology generations |
| 10 | P1 | `src-p1010-oa-teece-2018` | `W2800663167` | `10.1016/j.respol.2017.01.015` | `2018-04-21` | `2,403` | David J. Teece — Profiting from innovation in the digital economy: Enabling technologies, standards, and licensing models in the wireless world |
| 11 | P2 | `src-p1010-oa-caillaud-jullien-2003` | `W2008975493` | `10.2307/1593720` | `2003-01-01` | `2,513` | Bernard Caillaud, Bruno Jullien — Chicken & Egg: Competition among Intermediation Service Providers |
| 12 | P2 | `src-p1010-oa-parker-van-alstyne-2005` | `W1993428784` | `10.1287/mnsc.1050.0400` | `2005-10-01` | `2,246` | Geoffrey G. Parker, Marshall Van Alstyne — Two-Sided Network Effects: A Theory of Information Product Design |
| 13 | P2 | `src-p1010-oa-armstrong-2006` | `W2169544344` | `10.1111/j.1756-2171.2006.tb00037.x` | `2006-09-01` | `4,407` | Mark Armstrong — Competition in two-sided markets |
| 14 | P2 | `src-p1010-oa-hagiu-wright-2015` | `W2152359509` | `10.1016/j.ijindorg.2015.03.003` | `2015-04-05` | `1,691` | Andrei Hagiu, Julian Wright — Multi-sided platforms |
| 15 | P2 | `src-p1010-oa-parker-van-alstyne-jiang-2017` | `W3123049215` | `10.25300/misq/2017/41.1.13` | `2017-03-01` | `1,064` | Geoffrey G. Parker, Marshall Van Alstyne, Xiaoyue Jiang — Platform Ecosystems: How Developers Invert the Firm |
| 16 | P2 | `src-p1010-oa-foerderer-2018` | `W2560464957` | `10.1287/isre.2018.0787` | `2018-05-14` | `325` | Jens Foerderer, Thomas Kude, Sunil Mithas, Armin Heinzl — Does Platform Owner's Entry Crowd Out Innovation? Evidence from Google Photos |
| 17 | P2 | `src-p1010-oa-jacobides-cennamo-gawer-2018` | `W2799670133` | `10.1002/smj.2904` | `2018-06-05` | `5,904` | Michael G. Jacobides, Carmelo Cennamo, Annabelle Gawer — Towards a theory of ecosystems |
| 18 | P2 | `src-p1010-oa-rietveld-schilling-2019` | `W2769899779` | `10.1287/orsc.2019.1290` | `2019-09-10` | `449` | Joost Rietveld, Melissa A. Schilling, Cristiano Bellavitis — Platform Strategy: Managing Ecosystem Value Through Selective Promotion of Complements |
| 19 | P2 | `src-p1010-oa-cutolo-kenney-2021` | `W3035886900` | `10.5465/amp.2019.0103` | `2020-06-16` | `820` | Donato Cutolo, Martin F. Kenney — Platform-Dependent Entrepreneurs: Power Asymmetries, Risks, and Strategies in the Platform Economy |
| 20 | P2 | `src-p1010-oa-parker-petropoulos-vanalstyne-2021` | `W3159696929` | `10.1093/icc/dtab048` | `2021-09-07` | `138` | Geoffrey G. Parker, Georgios Petropoulos, Marshall Van Alstyne — Platform mergers and antitrust |
| 21 | P3 | `src-p1010-oa-farrell-saloner-1985` | `W2072197860` | `10.2307/2555589` | `1985-01-01` | `3,118` | Joseph Farrell, Garth Saloner — Standardization, Compatibility, and Innovation |
| 22 | P3 | `src-p1010-oa-katz-shapiro-1986` | `W1989218902` | `10.1086/261409` | `1986-08-01` | `3,158` | Michael L. Katz, Carl D. Shapiro — Technology Adoption in the Presence of Network Externalities |
| 23 | P3 | `src-p1010-oa-liebowitz-margolis-1990` | `W2131438231` | `10.1086/467198` | `1990-04-01` | `896` | Stan J. Liebowitz, Stephen E. Margolis — The Fable of the Keys |
| 24 | P3 | `src-p1010-oa-beggs-klemperer-1992` | `W2100113315` | `10.2307/2951587` | `1992-05-01` | `584` | Alan W. Beggs, Paul D. Klemperer — Multi-Period Competition with Switching Costs |
| 25 | P3 | `src-p1010-oa-besen-farrell-1994` | `W2052145200` | `10.1257/jep.8.2.117` | `1994-05-01` | `1,022` | Stanley M. Besen, Joseph Farrell — Choosing How to Compete: Strategies and Tactics in Standardization |
| 26 | P3 | `src-p1010-oa-shapiro-varian-1999` | `W2075950032` | `10.2307/41165984` | `1999-01-01` | `779` | Carl D. Shapiro, Hal R. Varian — The Art of Standards Wars |
| 27 | P3 | `src-p1010-oa-chen-hitt-2002` | `W2039045809` | `10.1287/isre.13.3.255.78` | `2002-09-01` | `842` | Pei-Yu (Sharon) Chen, Lorin M. Hitt — Measuring Switching Costs and the Determinants of Customer Retention in Internet-Enabled Businesses |
| 28 | P3 | `src-p1010-oa-zhu-iansiti-2012` | `W3123826659` | `10.1002/smj.941` | `2011-06-27` | `781` | Feng Zhu, Marco Iansiti — Entry into platform-based markets |
| 29 | P3 | `src-p1010-oa-cennamo-santalo-2013` | `W2120221151` | `10.1002/smj.2066` | `2013-02-08` | `1,037` | Carmelo Cennamo, Juan Santaló — Platform competition: Strategic trade-offs in platform markets |
| 30 | P3 | `src-p1010-oa-bresnahan-greenstein-2014` | `W2012395467` | `10.1257/aer.104.5.475` | `2014-05-01` | `103` | Timothy F. Bresnahan, Shane M. Greenstein — Mobile Computing: The Next Platform Rivalry |
| 31 | P4 | `src-p1010-oa-lerner-tirole-2005` | `W2994831571` | `10.3386/w9363` | `2005-03-22` | `493` | Josh Lerner, Jean Tirole — The Scope of Open Source Licensing |
| 32 | P4 | `src-p1010-oa-omahony-ferraro-2007` | `W2102704527` | `10.5465/amj.2007.27169153` | `2007-10-01` | `1,120` | Siobhan Clare O'Mahony, Fabrizio Ferraro — The Emergence of Governance in an Open Source Community |
| 33 | P4 | `src-p1010-oa-bresnahan-2010-gpt` | `W2344325414` | `10.1016/s0169-7218(10)02002-2` | `2010-01-01` | `336` | Timothy F. Bresnahan — General Purpose Technologies |
| 34 | P4 | `src-p1010-oa-baldwin-von-hippel-2011` | `W2807379839` | `10.1287/orsc.1100.0618` | `2011-03-14` | `1,680` | Carliss Y. Baldwin, Eric von Hippel — Modeling a Paradigm Shift: From Producer Innovation to User and Open Collaborative Innovation |
| 35 | P4 | `src-p1010-oa-von-krogh-2012-oss` | `W65801920` | `10.2307/41703471` | `2012-06-01` | `859` | Georg von Krogh, Stefan Haefliger, Sebastian Spaeth, Martin W. Wallin — Carrots and Rainbows: Motivation and Social Practice in Open Source Software Development |
| 36 | P4 | `src-p1010-oa-greenstein-nagle-2014` | `W2890937524` | `10.1016/j.respol.2014.01.003` | `2014-02-05` | `112` | Shane M. Greenstein, Frank Nagle — Digital dark matter and the economic contribution of Apache |
| 37 | P4 | `src-p1010-oa-brynjolfsson-mitchell-rock-2018` | `W2804936679` | `10.1257/pandp.20181019` | `2018-05-01` | `1,242` | Erik Brynjolfsson, Tom M. Mitchell, Daniel Rock — What Can Machines Learn and What Does It Mean for Occupations and the Economy? |
| 38 | P4 | `src-p1010-oa-nagle-2018` | `W2807751228` | `10.1287/orsc.2018.1202` | `2018-06-11` | `133` | Frank Nagle — Learning by Contributing: Gaining Competitive Advantage Through Contribution to Crowdsourced Public Goods |
| 39 | P4 | `src-p1010-oa-agrawal-gans-goldfarb-2019` | `W2920166258` | `10.1257/jep.33.2.31` | `2019-05-01` | `1,061` | Ajay K. Agrawal, Joshua S. Gans, Avi Goldfarb — Artificial Intelligence: The Ambiguous Labor Market Impact of Automating Prediction |
| 40 | P4 | `src-p1010-oa-jacobides-brusoni-candelon-2021` | `W3172204415` | `10.1287/stsc.2021.0148` | `2021-10-11` | `360` | Michael G. Jacobides, Stefano Brusoni, François Candelon — The Evolutionary Dynamics of the Artificial Intelligence Ecosystem |

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `data/registries/providers.yaml`
- Export and register `softwareLongevityLawsAdapter` as Adapter **`#80`** in `ADAPTER_REGISTRY`.
- Add pacing buckets `'software-longevity-laws-sources': { minIntervalMs: 150, maxConcurrent: 2 }` and `'software-longevity-laws': { minIntervalMs: 150, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
- Append `software-longevity-laws-sources` (`#82`, `ring: "2C"`, `tier: A4`, `auth_mode: none`, `license_spdx: "CC0-1.0"`, `canonical_targets: ["sources"]`) to `data/registries/providers.yaml` (`81 → 82`, preserving YAML comments).

#### [NEW] `packages/pipeline/test/software-longevity-laws.test.ts`
- Assert exact `40` unique `src-p1010-oa-*` specs (`10` each across `P1–P4`), zero `data.sec.gov/api/xbrl/companyfacts/` URLs, zero `EXCLUDED_CANONICAL_P1010_URLS` (`7`), zero `BANNED_P1010_TRAP_DOIS` (`11`), zero `canonical_url` collisions against non-`src-p1010-*` rows in `data/observations/sources.jsonl`, `parseOpenAlexHistoryWork` historical `1985–1999` date preservation & DOI-mismatch rejection, `PrimarySourceSchema` validity, and `0`-diff / `0`-conflict offline replay.

---

### Component 2 — Validator Pass `4cb` & Negative Regression Tests (`packages/cli`)

- **No SQLite View Changes (`packages/cli/src/db-builder.ts` Untouched)**: Keep `80` SQL views / `81` JSON exports (`pipeline.test.ts:146` stays `expect(dbResult.viewsWritten.length).toBe(81)`).

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Validator Pass `4cb`** directly after Pass `4ca` (`6` mechanical guards, gated cleanly on `p4cbSources.length > 0 || p4cbFindings.length > 0`):
  1. **`src-p1010-oa-*` Provenance, Bare-Root, `companyfacts` & Non-Synthetic SHA Lock**: `>= 40` `src-p1010-oa-*` `CC0-1.0` OpenAlex sources matching `^https://api\.openalex\.org/works/W\d+$`, zero duplicate `canonical_url`s across all `sources`, zero bare-root URLs, zero `data.sec.gov/api/xbrl/companyfacts/` URLs, valid lowercase 64-hex non-repeated non-synthetic SHA-256, Wave-2-safe `storage_mode`, and `40/40` cited in Finding `#110` (`0` unreferenced).
  2. **Paper XII Finding `#110` (`step_id === 'P10.10'`) Completeness, Isolation & Hygiene**: `>= 1` row, `finding_kind === 'empirical_law'`, `source_ids` strictly `src-p1010-oa-*` (`0` cross-phase bleed, covering all `40/40`), `'paper_10'`, `'paper_11'`, and `'paper_12'` in `paper_ids`, `'2C'` and `'2D'` in `rings`, `baseline_or_prior_refuted >= 20`, `counter_evidence_and_limits >= 150`, `falsification_trigger >= 100`, zero bash-`$` corruption, non-investment-advice hygiene (ban `"buy rating"`, `"strong buy"`, `"price target"`, `"investment advice"`).
  3. **Mechanism & Blocker Link Lock**: Finding `#110` links `mech-marginal-code-collapse-saas-oversupply-loop`, `mech-digital-ownership-erosion-sovereign-software-backlash`, `blk/verification-gap`, `blk/liability-insurability-trust`, and `blk/static-data-exhaustion`.
  4. **10-Section Capstone Monograph Lock**: `content/software/historical-laws-of-software-longevity.md` exists, `>= 10,000` bytes, zero local `file://` URIs, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` corruption, non-investment-advice hygiene, and required anchors (`pooledSoftwareLongevityLawScore`, `Platform Shift`, `Rent-Seeking`, `Lock-In`, `Revocability`, `Verification`, `Counter-Example`, `Falsification`, `Paper XI`, `Paper XII`).
  5. **Full Phase 10 (`P10.01–P10.09`) Prerequisite Non-Regression Lock**: `software_supply_series >= 1004`, `software_product_cohort >= 296`, `policy_social_events >= 216`, non-Ring-2C `policy_social_events === 185`, `orgs >= 559`, all `10` Phase 10 findings (`P10.01`..`P10.10`) present in `synthesis_findings`, and `>= 651` `src-p10*` sources in `sources`.
  6. **`cross_ring_mechanisms` Presence Lock**: both Ring 2C/2D mechanisms remain present in `cross_ring_mechanisms` (backward-safe for post-Wave-3 status upgrades).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(81)` unchanged.
- Add **`>= 8` Pass `4cb` negative assertions** (unreferenced `src-p1010-oa-*`, `companyfacts` URL, non-OpenAlex/bare-root URL, synthetic SHA, cross-phase bleed `src-p1009-oa-*` inside Finding `#110`, missing mechanism/blocker link, short `counter_evidence_and_limits` / banned advice phrase, missing monograph anchor `"Lock-In"` / `file://` URI / under-`10,000`B).

---

### Component 3 — Canonical Data, 10-Section Capstone Monograph, Finding `#110` & Phase 10 `10 / 10` Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/providers.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Sync via `bun run sync software-longevity-laws && bun run merge <run-id> --apply` (`providers: 81 → 82`, `sources: 3,543 → 3,583` with `dup_urls = 4` exact, `prisma_logs: 189 → 190`).

#### [NEW] `content/software/historical-laws-of-software-longevity.md`
- SQLite- and `analyze:software-history`-anchored **10-section capstone monograph** (`>= 10,000` bytes, zero `file://` URIs, strict non-investment-advice framing):
  1. Executive Verdict, Anti-Pooling Policy (`pooledSoftwareLongevityLawScore: null`) & Non-Investment-Advice Banner
  2. Ring 2C Canonical Evidence Synthesis (`P10.01–P10.09` Ledger, Views `#77–#80`, `651` Phase 10 Sources, `10` Findings)
  3. Law `L1` (Platform Shifts vs. Complementary-Asset Anchoring) & Law `L2` (Distribution Gatekeeping, Two-Sided Rent-Seeking & Envelopment)
  4. Law `L3` (Lock-In Durability, GAAP Fish Curves, Immortal-Time Collapse & Backlash Boundary)
  5. Law `L4` (One-Way Ownership-Revocability Ratchet, Fork-Survival Asymmetry & "Disclosure-Without-Ownership" Ceiling)
  6. Law `L5` (55-Year Accidental-Friction Compression vs. Essential Verification & Accountability Wall) & Law `L6` (Pre-AI to AI-Era Structural Continuity & GPT Co-Invention)
  7. Six Steelmanned Counter-Examples (`Counter-L1` through `Counter-L6`) & Bidirectional `2027–2035` Falsification Matrix
  8. Audited Ring 2C→2D `mechanisms.yaml` Upgrade Blueprint (for Phase 10 Convergence Wave 3) & Regime `A–E` / Blocker Mapping
  9. Paper XI (`P11.01–P11.09`), Paper X (`P12.21`), Paper XII (`P12.23–P12.24`) & Observatory Lens 12 Handoff Contract
  10. References (`40/40` `src-p1010-oa-*`, `CC0-1.0`, `metadata_only`, plus `7` prose-only excluded canonical cross-refs)

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#110`**: `find-historical-laws-software-longevity-lockin-and-ai-continuity-2026` (`step_id: 'P10.10'`, `finding_kind: 'empirical_law'`, `rings: ['2C', '2D', '1A', '1B', '3D', '4']`, `paper_ids: ['paper_10', 'paper_11', 'paper_1', 'paper_2', 'paper_5', 'paper_9', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-marginal-code-collapse-saas-oversupply-loop', 'mech-digital-ownership-erosion-sovereign-software-backlash']`, `linked_blocker_ids: ['blk/verification-gap', 'blk/liability-insurability-trust', 'blk/static-data-exhaustion']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-d-physical-institutional-saturation', 'regime-e-bubble-reset-digestion']`, `synthesis_findings: 109 → 110`, strictly citing all **`40/40` `src-p1010-oa-*` IDs exclusively**).
- Update `ATTRIBUTION.md` (`software-longevity-laws-sources`), `AGENTS.md` §6 (`P10.10` quirks, Adapter `#80`, Pass `4cb`, `providers: 82`, `sources: 3,583`, `prisma_logs: 190`, `synthesis_findings: 110`, `85,495` total canonical rows across `63/67` tables), and mark `P10.10` `[x]` in `ROADMAP.md` (Phase 10 `10 / 10`, Total `106 / 161`, readying Phase 10 Checkpoint 1 & Convergence `W1–W4`).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS has_sha, SUM(citation_count) AS cites FROM sources WHERE source_id LIKE 'src-p1010-oa-%'"` *(expect `40`, `40`, `>= 93607`)*
   - `bun run query "SELECT COUNT(*) AS total_p10, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_ok FROM sources WHERE source_id LIKE 'src-p10%'"` *(expect `651`, `651`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4` exact)*
   - `bun run query "SELECT step_id, finding_kind FROM synthesis_findings WHERE step_id LIKE 'P10.%' ORDER BY step_id"` *(expect `10` rows: `P10.01`..`P10.10`)*
   - `bun run analyze:software-history --json` *(confirm live alignment of every `L1–L6` citation against `View #80` and `pooledSoftwareSurvivalScore === null`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `L1–L6` against platform-competition, switching-cost, architectural-innovation, and OSS-longevity literature (`Teece 1986/2018`, `Henderson & Clark 1990`, `Armstrong 2006`, `Jacobides et al. 2018`, `Liebowitz & Margolis 1990`, `Zhu & Iansiti 2012`, `Cennamo & Santaló 2013`, `Baldwin & von Hippel 2011`, `Agrawal et al. 2019`).
   - Steelman all `6` counter-examples (`Counter-L1..L6`) directly against our curated `n = 296` cohort and Ring 2C supply census before finalizing the capstone monograph and Finding `#110`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/software-longevity-laws.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/software-history.test.ts`
   - `bun run sync software-longevity-laws --offline --dry-run` *(verify `0` diffs & `0` conflicts)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P10.10): synthesize six historical laws of software longevity and AI-era continuity" --branch auto/phases-4-8 --mode implement --unit phase_10_step_10 --step P10.10 --json`
