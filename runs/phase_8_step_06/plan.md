# Implementation Plan — `P8.06` (Register Pre-Registered Human–AI Cognitive Bandwidth, BCI & Cognitive-Offloading Forecast Set (`2027–2040+`))

## Goal Description
Register the **first Git-SHA-anchored, append-only, Brier-scored Ring 3C Human–AI Cognitive Bandwidth, BCI & Cognitive-Offloading Forecast Set (`2027–2040+`)** inside `/Users/nikdelvin/Projects/ai-research`, completing the final Phase 8 implementation step (**`6 / 6` atomic steps** ahead of Phase 8 Checkpoint 1 and Convergence `W1–W4`). Strictly academic cognitive-science, technology-forecasting, and neuroengineering research — **non-investment-advice**.

- **Zero-Auth Adapter `#62` (`packages/pipeline/src/adapters/cognition-forecasts.ts`)**: Emits `sources` only (`providers.yaml: 66 -> 67`) so append-only parent-SHA rows in `forecasts.jsonl` never cause stale-SHA diffs on offline replay. Fetches and caches **`21` live-verified DOI-locked OpenAlex CC0 BCI/neuroprosthesis/biophysical works** (`2006–2025`, `17,975` cumulative citations, mean `856.0`), **`4` ClinicalTrials.gov v2 U.S. Public Domain JSON trials** (`NCT06429735`, `NCT05035823`, `NCT06094205`, `NCT07357428`), and **`5–6` live-paced Metaculus SSR HTML pages** (`#4966`, `#2955`, `#9551`, `#23937`, `#372`, `#4319`; `minIntervalMs: 2200, maxConcurrent: 1`, `> 100 KB` & `recency_weighted` check, honest `null` SHA on WAF/challenge, zero bypass), with `0` URL collisions (`dup_urls = 4` exact unchanged), `1` `PrismaScreeningLog` (`paper_id: 'paper_8'`, `164 -> 165`), and `0`-diff offline replay.
- **Pre-Registered & Comparative Forecast Portfolio (`26–29` append-only rows, `88 -> 114–117`)**: All in new domain **`cognitive_bandwidth_and_bci`** (`ForecastDomainSchema: 9 -> 10`), leaving lines `1–88` of `data/audits/forecasts.jsonl` byte-for-byte immutable and anchoring new rows to the exact parent Git SHA (`git rev-parse HEAD` immediately before Tick 2 commit; zero circular self-hashing):
  - **`17` `ai_research_preregistered`** unresolved forward forecasts (`2028–2040+`, `E5_STRUCTURAL_ESTIMATE`, strict `low < prob < high`, unique non-null `question_cluster_id`, linked blockers & regimes) spanning all `4` forward horizon buckets (`2027_2028`, `2029_2030`, `2031_2035`, `2036_2040_plus`) and `3` pillars (Pillar A BCI throughput `bits/s` / FDA clearance `8` rows; Pillar B wall-socket `bits/J` / TTFT / context / reading ceiling `4` rows; Pillar C augmented productivity RCTs / deskilling vs. amplification / calibration `5` rows).
  - **`9–12` verbatim-verified external & balanced retrospective rows**: `4–5` live-paced Metaculus SSR HTML baselines, `4–5` balanced `horizon_bucket: 'retrospective_scored'` rows (`>= 2` resolved `0` AND `>= 2` resolved `1`, non-degenerate `2/4` base rate + `[0.70, 0.80, 0.90]` qualitative sensitivity sweep), and `1` pending `frontier_lab` forward baseline.
- **SQLite View `#70`, `score-forecasts` `cognitionSlice` (`v3-ring3c`), Validator Pass `4bj`, Monograph & Paper X Finding `#94`**: Append read-only View **`#70 v_cognition_forecast_scorecard`** (`69 -> 70` SQL views / `70 -> 71` JSON exports), bump `score-forecasts` to `schemaVersion: 'v3-ring3c'` (`10` domains + `cognitionSlice`), append **Pass `4bj`** (`7` guards + `>= 8` negative tests), author 9-section **`content/cognition/preregistered-cognition-forecasts.md`**, append **Finding `#94`** (`src-p806-*` isolated), update `ATTRIBUTION.md` and `AGENTS.md`, and mark **`P8.06` `[x]`** in `ROADMAP.md`.

**`ROADMAP.md` Completion Gate**:
- Extend `ForecastDomainSchema` additively with `cognitive_bandwidth_and_bci` and lock Git-SHA-anchored Brier-scored `2027–2040+` forecasts on human–AI augmented productivity RCTs, non-invasive/invasive BCI symbolic throughput (`bits/s`), and measured cognitive-deskilling vs. amplification outcomes, passing `bun run ci` (`0` errors) with Phase 4 (`0 / 7,856`), Phase 5 (`0`), Phase 6 (`0`), Phase 7 (`0`), and Ring 1B (`0`) untouched.

---

## Locked Decisions From `grill.md`
- **`P8.06-Q1` (Additive `ForecastDomainSchema` Extension (`9 -> 10`) & Zero-Leakage Phase 4/5/6/7 Isolation)**: Keep `DATASET_MANIFEST.length === 59`, lines `1–88` of `data/audits/forecasts.jsonl` byte-immutable, `RING2B_FORECAST_DOMAINS.size === 3`, and `content/audits/README.md` untouched. Add `'cognitive_bandwidth_and_bci'` to `ForecastDomainSchema` (`packages/schema/src/audits.ts`) and `FORECAST_DOMAINS` (`packages/cli/src/forecast-scorer.ts`). Export `RING3C_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['cognitive_bandwidth_and_bci'])` in `packages/pipeline/src/adapters/phase4-cards.ts`, excluding it in BOTH `computePhase4SourceIds()` and `indexAllTableRefs()`, and add `'cognitive_bandwidth_and_bci'` to Domain J's `NOT IN` clause in `packages/cli/src/phase4-inventory.ts` (locking `652` Phase 4 sources, `56` Domain J forecasts, `0 / 7,856` `unfilled_gap`, byte-exact `phase4-coverage-inventory.md`, and `32` Phase 5 forecasts at `0` `unfilled_gap`).
- **`P8.06-Q2` (Ring 3C `cognitive_bandwidth_and_bci` Forecast Portfolio (`26–29` Rows) & Balanced Retrospective Calibration)**: Append `26–29` Git-SHA-anchored rows (`88 -> 114–117`, strictly academic non-investment-advice) in `cognitive_bandwidth_and_bci`: `17` `ai_research_preregistered` rows (`8` Pillar A BCI throughput/FDA + `4` Pillar B symbolic `bits/J`/TTFT/RULER/reading + `5` Pillar C RCT productivity/deskilling/amplification/calibration across all `4` forward horizon buckets) + `9–12` external & balanced retrospective rows (`4–5` paced Metaculus SSR baselines, `4–5` balanced `0`/`0`/`1`/`1` [+ optional `#9551`] retrospective rows, `1` pending `frontier_lab` baseline).
- **`P8.06-Q3` (Zero-Auth Adapter `#62` `cognition-forecasts.ts`, SQLite View `#70` & `score-forecasts` `cognitionSlice`)**: Register zero-auth Adapter `#62` (`cognition-forecasts`, `providers.yaml: 66 -> 67`, `sources` only, `HISTORICAL_DATE_FLOOR = '1900-01-01'`) fetching `21` DOI-locked OpenAlex CC0 works + `4` ClinicalTrials.gov v2 JSON trials + `5–6` paced Metaculus SSR HTML pages (`minIntervalMs: 2200, maxConcurrent: 1`, `> 100 KB` & `recency_weighted` check, honest `null` SHA on WAF/challenge, zero bypass), `0` URL collisions (`dup_urls = 4`), `1` PRISMA `paper_8` log (`164 -> 165`), `0`-diff offline replay. Append View `#70 v_cognition_forecast_scorecard` (`69 -> 70` SQL / `70 -> 71` JSON; `pipeline.test.ts:143` `70 -> 71`). Extend `forecast-scorer.ts` (`FORECAST_DOMAINS: 9 -> 10`, `RING3C_FORECAST_DOMAINS`, `schemaVersion: 'v3-ring3c'`, `cognitionSlice`, zero cross-horizon grand mean, `assertFiniteJson`) and update `index.ts` & `forecast-scorer.test.ts`.
- **`P8.06-Q4` (Validator Pass `4bj` (`7` Ring 3C Invariants + `>= 8` Negative Tests) Preserving Passes `4af`, `4ao` & `4bi`)**: Keep Passes `4af`, `4ao`, and `4bi` 100% intact. Append Pass `4bj` (gated on `ring3cForecasts.length > 0`) enforcing: (1) `>= 15` preregistered spanning `4` forward buckets + `>= 4` external across `>= 2` external types; (2) unique non-null `question_cluster_id` + `>= 3` paired clusters; (3) `>= 2` resolved `0` AND `>= 2` resolved `1` within `cognitive_bandwidth_and_bci`; (4) `linked_blocker_ids >= 1`, `linked_regime_ids >= 1`, strict `low < p < high`, zero pop-neuroscience myths; (5) `>= 24` `src-p806-*` sources (`0` dup URLs, `0` bare-root, `0` synthetic/repeated SHAs, safe `storage_mode`, `100%` linked); (6) isolated Finding `#94` (`src-p806-*` only, `rings` incl. `'3C'` + `>= 2` others, length guards, zero pop-myths/bash-`$`); (7) `content/cognition/preregistered-cognition-forecasts.md` (`>= 8,000` bytes, clean encoding, zero `file://`/bash-`$`, required anchors).
- **`P8.06-Q5` (Minimal `orgs.yaml` Additions, 9-Section Monograph, Paper X Finding `#94` & Phase 8 (`6/6`) Closure)**: Preserve all `346` existing orgs & YAML comments in `data/registries/orgs.yaml`, appending only missing cited issuers (`neuralink`, `synchron`, plus `paradromics` if cited). Keep `data/synthesis/mechanisms.yaml` (`8`), `data/cognition/*` (`12` subsystems, `47` bandwidth rows), and `content/audits/README.md` untouched. Author 9-section `content/cognition/preregistered-cognition-forecasts.md`, append Paper X Finding `#94` (`finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, strictly `src-p806-*` isolated), update `ATTRIBUTION.md` and `AGENTS.md`, and mark `P8.06` `[x]` in `ROADMAP.md` (`6/6` complete ahead of Checkpoint 1).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4 & `SPEC.md` §9)**:
  - **Academic Non-Investment-Advice (`Pass 4af` Rule 7)**: All BCI, Neuralink, Synchron, Paradromics, Meta sEMG, LLM efficiency, and labor/education forecasts are strictly academic research — zero buy/sell/short/price-target imperatives across `question_text`, `resolution_criteria_summary`, `rationale_and_anchor_summary`, and `counter_evidence_summary`.
  - **Neurobiological Precision & Anti-Pop-Science Policy (Papers VIII–IX)**: Zero pop-neuroscience myths (`p4bhPopMythRe`) across `forecasts.jsonl`, Finding `#94`, CLI output, and monograph prose. Never conflate peripheral sEMG / SSVEP flicker / stationary 3T fMRI with portable endogenous cortical decoding (`bits/s`).
  - **Append-Only Temporal Immutability & Parent SHA Anchor**: Leave lines `1–88` of `data/audits/forecasts.jsonl` byte-for-byte untouched. Anchor every newly appended `P8.06` row to the exact parent commit SHA (`git rev-parse HEAD` immediately before Tick 2 commit; zero circular self-hashing).
  - **Zero Cross-Horizon Pooling, Zero Synthetic SHAs & WAF Non-Bypass**: Maintain `ZERO_CROSS_HORIZON_GRAND_MEAN`; never fabricate Metaculus crowd medians for WAF-gated questions (`#40281` returned HTTP `403` -> excluded honestly); never bypass Cloudflare/anti-bot gates; mark verbal/executive target conversions explicitly `evidence_tier: 'E2_DISCLOSED_QUALITATIVE'`.
- **Verified Upstream Quirks (`2026-12-29` Live Read-Only Probes)**:
  1. **Metaculus SSR Burst Rate-Limit Quirk**: Rapid unspaced requests to Metaculus SSR pages return `~5.4 KB` empty/challenge shells (`aggIdx = -1`), whereas paced fetches with honest `User-Agent: ai-research/0.8 (mailto:research@example.org)` return full `380–462 KB` Next.js RSC HTML containing `recency_weighted.latest`. Space Metaculus SSR fetches at `minIntervalMs: 2200, maxConcurrent: 1`, enforce `html.length > 100_000 && html.includes('recency_weighted')`, and fall back to honest `content_sha256: null` / exclusion if gated.
  2. **Metaculus `#40281` HTTP `403`**: Verified blocked on both browser-like and honest User-Agents — exclude honestly, do NOT bypass or fabricate.
  3. **ClinicalTrials.gov v2 U.S. Public Domain JSON API**: `https://clinicaltrials.gov/api/v2/studies/<NCT_ID>` returns clean HTTP `200` JSON (`license_spdx: 'CC0-1.0'`). `NCT06041016` returned HTTP `404` and is excluded; verified valid studies are `NCT06429735` (Neuralink PRIME, `n=15`), `NCT05035823` (Synchron COMMAND, `n=6`), `NCT06094205` (BrainGate2 BG-Speech-02, `n=2`), and `NCT07357428` (Paradromics Connect-One, `n=2`).
  4. **OpenAlex CC0 Pre-2017 Date Floor**: Use `HISTORICAL_DATE_FLOOR = '1900-01-01'` to preserve authentic dates on `Nunez & Srinivasan 2006`, `Hochberg 2012`, `Baranauskas 2014`, and `Chen 2015`.
  5. **Cross-Phase Lock Sites Caught Read-Only (`5` sites)**: `phase4-cards.ts` (`computePhase4SourceIds` + `indexAllTableRefs`), `phase4-inventory.ts:854` Domain J SQL `NOT IN`, `phase4-cards.test.ts:98` (`RING2B_FORECAST_DOMAINS.size === 3`), `forecast-scorer.test.ts:131,134-135`, `pipeline.test.ts:143` (`70 -> 71`) & `:8051` (`content/audits/README.md` kept untouched).
  6. **YAML & Canonical Preservation**: Preserve all `346` entries & YAML comments in `data/registries/orgs.yaml` and all `66` entries & comments in `data/registries/providers.yaml`; zero mutation to `data/cognition/*`, `data/synthesis/mechanisms.yaml`, or `content/audits/README.md`.
  7. **Code Style**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix.

---

## Proposed Changes

### Component 1 — Additive Schema, Phase 4 Isolation, Adapter `#62` (`cognition-forecasts.ts`) & Minimal Org Registry (`packages/schema`, `packages/pipeline`, `packages/cli`, `data/registries`)

#### [MODIFY] `packages/schema/src/audits.ts`
- Extend `ForecastDomainSchema` additively from `9` to `10` values by appending `'cognitive_bandwidth_and_bci'`.

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts` & `packages/pipeline/test/phase4-cards.test.ts`
- Keep `RING2B_FORECAST_DOMAINS.size === 3` untouched.
- Export `RING3C_FORECAST_DOMAINS: ReadonlySet<string> = new Set(['cognitive_bandwidth_and_bci'])`.
- Guard `forecasts` in BOTH `computePhase4SourceIds()` (`lines 286-292`) and `indexAllTableRefs()` (`lines 420-426`) to skip rows where `typeof row.forecast_domain === 'string' && (RING2B_FORECAST_DOMAINS.has(row.forecast_domain) || RING3C_FORECAST_DOMAINS.has(row.forecast_domain))`.
- Assert `RING3C_FORECAST_DOMAINS.size === 1`, `RING2B_FORECAST_DOMAINS.size === 3`, and zero `src-p806-*` leakage into `computePhase4SourceIds()` inside `phase4-cards.test.ts`.

#### [MODIFY] `packages/cli/src/phase4-inventory.ts`
- In Domain J (`line 854`), update SQL filter to exclude `'cognitive_bandwidth_and_bci'` alongside the 3 Ring 2B domains:
  `SELECT * FROM forecasts WHERE forecast_domain IS NULL OR forecast_domain NOT IN ('robotics_scaling_and_spof', 'embodied_autonomy_and_workspace', 'regional_unemployment_and_fiscal', 'cognitive_bandwidth_and_bci') ORDER BY forecaster_type, forecast_id`.
- Locks `phase4-inventory.test.ts` at `56` forecasts, `652` sources, `1,316` entities, `0 / 7,856` `unfilled_gap`, and byte-exact `content/audits/phase4-coverage-inventory.md` match.

#### [NEW] `packages/pipeline/src/adapters/cognition-forecasts.ts`
- Zero-auth Adapter **#62**: `id: 'cognition-forecasts'`, `providerId: 'cognition-forecasts-sources'`, `ring: '3C'`, `paperId: 'paper_8'`, `requiredEnvVars: []`, `User-Agent: 'ai-research/0.8 (mailto:research@example.org)'`, `HISTORICAL_DATE_FLOOR = '1900-01-01'`.
- Emits **`sources` only** (+ `1` `PrismaScreeningLog`, `paper_id: 'paper_8'`) so parent-SHA append-only rows in `forecasts.jsonl` never produce offline replay diffs.
- Export pure helpers: `COGNITION_FORECASTS_PROVIDER_ID`, `COGNITION_FORECASTS_CACHE_KEY`, `COGNITION_FORECASTS_OPENALEX_SPECS`, `COGNITION_FORECASTS_CLINICAL_TRIALS_SPECS`, `COGNITION_FORECASTS_METACULUS_SPECS`, `parseOpenAlexBciWork`, `parseClinicalTrialStudy`, `parseMetaculusSsrSummary` (enforces `html.length > 100_000 && html.includes('recency_weighted')`, rejecting `~5.4 KB` burst rate-limit shells cleanly), `buildCognitionForecastsAdapter`, `cognitionForecastsAdapter`.
- **Complete Verified OpenAlex CC0 Specification Table (`21` DOI-locked works, `2006–2025`, `17,975` cumulative citations, mean `856.0`, `0` URL collisions)**:

| # | `source_id` | OpenAlex ID | `expectedDoi` | `published_at` | Cites | Authors (Venue) | Title |
| :---: | :--- | :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `src-p806-hochberg-2012` | `W2087704839` | `10.1038/nature11076` | `2012-05-16` | `3,195` | Leigh R. Hochberg, Daniel Bacher, Beata Jarosiewicz (Nature) | Reach and grasp by people with tetraplegia using a neurally controlled robotic arm |
| 2 | `src-p806-nunez-srinivasan-2006` | `W1973740062` | `10.1093/acprof:oso/9780195050387.001.0001` | `2006-01-26` | `2,874` | Paul L. Nunez, Ramesh Srinivasan (Oxford University Press eBooks) | Electric Fields of the Brain |
| 3 | `src-p806-musk-neuralink-2019` | `W2980609230` | `10.2196/16194` | `2019-10-31` | `1,490` | Elon Musk, Neuralink (JMIR) | An Integrated Brain-Machine Interface Platform With Thousands of Channels |
| 4 | `src-p806-willett-2021-handwriting` | `W3161343553` | `10.1038/s41586-021-03506-2` | `2021-05-12` | `1,297` | Francis R. Willett, Donald T. Avansino, Leigh R. Hochberg (Nature) | High-performance brain-to-text communication via handwriting |
| 5 | `src-p806-chen-2015-ssvep` | `W2132876794` | `10.1073/pnas.1508080112` | `2015-10-19` | `1,091` | Xiaogang Chen, Yijun Wang, Masaki Nakanishi (PNAS) | High-speed spelling with a noninvasive brain–computer interface |
| 6 | `src-p806-anumanchipalli-2019` | `W2940585064` | `10.1038/s41586-019-1119-1` | `2019-04-24` | `1,078` | Gopala Krishna Anumanchipalli, Josh Chartier, Edward F. Chang (Nature) | Speech synthesis from neural decoding of spoken sentences |
| 7 | `src-p806-willett-2023-speech` | `W4386091044` | `10.1038/s41586-023-06377-x` | `2023-08-23` | `1,001` | Francis R. Willett, Erin M. Kunz, Chaofei Fan (Nature) | A high-performance speech neuroprosthesis |
| 8 | `src-p806-metzger-2023-avatar` | `W4386100600` | `10.1038/s41586-023-06443-4` | `2023-08-23` | `849` | Sean L. Metzger, Kaylo T. Littlejohn, Alexander B. Silva (Nature) | A high-performance neuroprosthesis for speech decoding and avatar control |
| 9 | `src-p806-moses-2021-nejm` | `W3180220247` | `10.1056/nejmoa2027540` | `2021-07-14` | `792` | David A. Moses, Sean L. Metzger, Jessie R. Liu (NEJM) | Neuroprosthesis for Decoding Speech in a Paralyzed Person with Anarthria |
| 10 | `src-p806-tang-2023-fmri` | `W4367609927` | `10.1038/s41593-023-01304-9` | `2023-05-01` | `761` | Jerry Tang, Amanda LeBel, Shailee Jain (Nature Neuroscience) | Semantic reconstruction of continuous language from non-invasive brain recordings |
| 11 | `src-p806-pandarinath-2017` | `W2589952473` | `10.7554/elife.18554` | `2017-02-21` | `684` | Chethan Pandarinath, Paul Nuyujukian, Christine H Blabe (eLife) | High performance communication by people with paralysis using an intracortical brain-computer interface |
| 12 | `src-p806-defossez-2023-meg` | `W4387378260` | `10.1038/s42256-023-00714-5` | `2023-10-05` | `500` | Alexandre Défossez, Charlotte Caucheteux, Jérémy Rapin (Nature Machine Intelligence) | Decoding speech perception from non-invasive brain recordings |
| 13 | `src-p806-benabid-2019-ecog` | `W2978677644` | `10.1016/s1474-4422(19)30321-7` | `2019-10-03` | `496` | Alim Louis Benabid, Thomas Costecalde, Andrey Eliseyev (The Lancet Neurology) | An exoskeleton controlled by an epidural wireless brain–machine interface in a tetraplegic patient |
| 14 | `src-p806-card-2024-nejm` | `W4401560881` | `10.1056/nejmoa2314132` | `2024-08-14` | `431` | Nicholas S. Card, Maitreyee Wairagkar, Carrina Iacobacci (NEJM) | An Accurate and Rapidly Calibrating Speech Neuroprosthesis |
| 15 | `src-p806-edelman-2024-review` | `W4401879161` | `10.1109/rbme.2024.3449790` | `2024-08-26` | `322` | Bradley Jay Edelman, Shuailei Zhang, Gerwin Schalk (IEEE RBME) | Non-Invasive Brain-Computer Interfaces: State of the Art and Trends |
| 16 | `src-p806-kaifosh-2025-semg` | `W4412600703` | `10.1038/s41586-025-09255-w` | `2025-07-23` | `284` | Patrick Kaifosh, Thomas R. Reardon, CTRL-labs at Reality Labs (Nature) | A generic non-invasive neuromotor interface for human-computer interaction |
| 17 | `src-p806-mitchell-2023-switch` | `W4313857802` | `10.1001/jamaneurol.2022.4847` | `2023-01-09` | `268` | Peter John Mitchell, Sarah C. M. Lee, Peter E. Yoo (JAMA Neurology) | Assessment of Safety of a Fully Implanted Endovascular BCI in 4 Patients (SWITCH) |
| 18 | `src-p806-wairagkar-2025-voice` | `W4411240941` | `10.1038/s41586-025-09127-3` | `2025-06-12` | `185` | Maitreyee Wairagkar, Nicholas S. Card, Tyler Singer-Clark (Nature) | An instantaneous voice-synthesis neuroprosthesis |
| 19 | `src-p806-kunz-2025-inner-speech` | `W4413257607` | `10.1016/j.cell.2025.06.015` | `2025-08-01` | `151` | Erin M. Kunz, Benyamin Meschede-Krasa, Foram B. Kamdar (Cell) | Inner speech in motor cortex and implications for speech neuroprostheses |
| 20 | `src-p806-littlejohn-2025-stream` | `W4409086364` | `10.1038/s41593-025-01905-6` | `2025-03-31` | `150` | Kaylo T. Littlejohn, Cheol Jun Cho, Jessie R. Liu (Nature Neuroscience) | A streaming brain-to-voice neuroprosthesis to restore naturalistic communication |
| 21 | `src-p806-baranauskas-2014` | `W2069995520` | `10.3389/fnsys.2014.00068` | `2014-04-29` | `76` | Gytis Baranauskas (Frontiers in Systems Neuroscience) | What limits the performance of current invasive brain machine interfaces? |

- **Verified ClinicalTrials.gov v2 U.S. Public Domain JSON Trials (`4` studies, `license_spdx: 'CC0-1.0'`, `0` URL collisions)**:
  1. `src-p806-ct-neuralink-prime` — `NCT06429735` (Neuralink PRIME, `ACTIVE_NOT_RECRUITING`, start `2024-01-09`, `n=15`)
  2. `src-p806-ct-synchron-command` — `NCT05035823` (Synchron COMMAND, `ACTIVE_NOT_RECRUITING`, start `2022-04-27`, `n=6`)
  3. `src-p806-ct-braingate2-speech` — `NCT06094205` (BrainGate2 BG-Speech-02, `RECRUITING`, start `2023-10-16`, `n=2`)
  4. `src-p806-ct-paradromics-connect` — `NCT07357428` (Paradromics Connect-One, `RECRUITING`, start `2026-03-31`, `n=2`)
- **Live-Paced Metaculus SSR HTML Candidates (`5–6` pages, `minIntervalMs: 2200, maxConcurrent: 1`, `> 100 KB` & `recency_weighted` check, `0` URL collisions; `#40281` HTTP `403` excluded)**:
  1. `src-p806-mc-4966-neuralink-fda` (`#4966`, `/questions/4966/date-of-fda-approval-for-neuralink-bcis/`)
  2. `src-p806-mc-2955-musk-implant` (`#2955`, `/questions/2955/date-when-musk-has-device-in-brain/`)
  3. `src-p806-mc-9551-neuralink-human` (`#9551`, resolved, `/questions/9551/date-neuralink-implanted-in-a-live-human/`)
  4. `src-p806-mc-23937-telepathy` (`#23937`, `/questions/23937/human-communication-through-telepathy/`)
  5. `src-p806-mc-372-brain-emulation` (`#372`, `/questions/372/brain-emulation-produces-first-human-ai/`)
  6. `src-p806-mc-4319-college-attendance` (`#4319`, `/questions/4319/us-college-attendance-drops-50-by-2040/`)

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts` & `data/registries/providers.yaml`
- Export and register `cognitionForecastsAdapter` as Adapter **#62** in `ADAPTER_REGISTRY`.
- Add `'cognition-forecasts-sources': { minIntervalMs: 120, maxConcurrent: 4 }`, `'cognition-forecasts': { minIntervalMs: 120, maxConcurrent: 4 }`, `'clinicaltrials-gov': { minIntervalMs: 300, maxConcurrent: 2 }`, and `'metaculus-ssr': { minIntervalMs: 2200, maxConcurrent: 1 }` to `DEFAULT_PROVIDER_LIMITS`.
- Append provider entry `cognition-forecasts-sources` (`ring: '3C'`, `auth_mode: 'none'`) to `data/registries/providers.yaml` (`66 -> 67`, preserving all YAML comments).

#### [NEW] `packages/pipeline/test/cognition-forecasts.test.ts`
- Deterministic tests covering: (1) OpenAlex parser (`expectedDoi` mismatch + null-DOI rejection), (2) ClinicalTrials.gov v2 JSON parsing (`NCT06429735` shape), (3) Metaculus SSR `recency_weighted.latest` extraction + `< 100 KB` challenge-shell rejection, (4) `>= 1900-01-01` date preservation (`2006`, `2012`, `2014`, `2015`), (5) `0` URL collisions against canonical `data/observations/sources.jsonl`, and (6) `0`-diff / `0`-conflict offline replay.

#### [MODIFY] `data/registries/orgs.yaml`
- Preserve all `346` existing orgs and YAML comments; append ONLY newly cited missing issuers (`neuralink`: `frontier_lab`, `US`, `founded_year: 2016`; `synchron`: `frontier_lab`, `US`, `founded_year: 2012`; `paradromics`: `frontier_lab`, `US`, `founded_year: 2015` only if cited as `issuer_org_id`). Reuse existing `metaculus`, `metr`, and `meta-ai`.

---

### Component 2 — SQLite View `#70`, Extended `score-forecasts` CLI (`cognitionSlice`), Validator Pass `4bj` & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `69` existing SQL views untouched (including `#48 v_forecast_scorecard`, which automatically exposes all `114–117` rows).
- Append SQLite View **`#70 v_cognition_forecast_scorecard`** (`69 -> 70` SQL views / `70 -> 71` JSON exports incl. `summary.json`):
  ```sql
  CREATE VIEW v_cognition_forecast_scorecard AS
  SELECT *
  FROM v_forecast_scorecard
  WHERE forecast_domain = 'cognitive_bandwidth_and_bci'
  ORDER BY horizon_bucket ASC, resolution_date ASC, forecaster_type ASC, forecast_id ASC
  ```

#### [MODIFY] `packages/cli/src/forecast-scorer.ts` & `packages/cli/src/index.ts`
- Export `RING3C_FORECAST_DOMAINS = ['cognitive_bandwidth_and_bci'] as const` and extend `FORECAST_DOMAINS` (`9 -> 10`).
- Bump `schemaVersion: 'v3-ring3c'` (keep `stepId: 'P4.32'` backwards-compatible and keep `roboticsSlice` untouched).
- Add additive `cognitionSlice: CognitionForecastSlice` to `ForecastScorerReport`:
  - `totals`: `totalRows`, `preregisteredCount`, `externalBaselineCount`, `resolvedCount`, `unresolvedCount`, `shaVerifiedSources`, `nullShaSources`, `domainsPopulatedCount` (`1`);
  - `byHorizonBucket`: counts across `retrospective_scored`, `2027_2028`, `2029_2030`, `2031_2035`, `2036_2040_plus`;
  - `retrospectiveCognitionCalibration`: isolated `resolvedCount`, `meanBrier`, `meanLogLoss`, `baseRate` (`2/4` or `3/5`), `brierSkillScore`, `murphyExact`, `qualitativeSensitivity` (`[0.70, 0.80, 0.90]` sweep across resolved `E2_DISCLOSED_QUALITATIVE` rows);
  - `pairedCognitionDivergence`: `BaselineDivergenceEntry[]` filtered to `cognitive_bandwidth_and_bci` clusters;
  - `liveRing3cAnchors`: read-only metrics from `v_cognition_inverse_moravec_panel` (`12` subsystems, `6/2/4` split), `v_human_ai_bandwidth` (`47` rows, `18` RCTs `9+/9-`, `watts` penalty `70.0x`), and `v_embodied_vla_landscape` (`27` VLAs, `0/27` continuous intervention `%`).
- Keep zero cross-domain/cross-horizon pooled probability grand mean and enforce `assertFiniteJson(report)`.
- In `packages/cli/src/index.ts`, print a concise `--- Ring 3C Cognitive Bandwidth, BCI & Offloading Forecast Slice (P8.06) ---` table inside the single canonical `score-forecasts` handler and update the CLI help line (`10 domains, roboticsSlice, cognitionSlice`).

#### [MODIFY] `packages/cli/src/validator.ts`
- Keep **Pass `4af`**, **Pass `4ao`**, and **Pass `4bi`** 100% intact.
- Append **Pass `4bj`** immediately after Pass `4bi` (gated on `ring3cForecasts.length > 0` so minimal synthetic unit-test fixtures stay green), enforcing **`7` Ring 3C mechanical invariants**:
  1. **Portfolio Depth & Horizon Coverage**: `>= 15` `ai_research_preregistered` rows in `cognitive_bandwidth_and_bci` spanning all `4` forward horizon buckets (`2027_2028`, `2029_2030`, `2031_2035`, `2036_2040_plus`), plus `>= 4` external baselines spanning `>= 2` distinct external `forecaster_type`s.
  2. **Unique Cluster & Paired Divergence Lock**: unique non-null `question_cluster_id` on every Ring 3C `ai_research_preregistered` row + `>= 3` paired preregistered-vs-external clusters.
  3. **Balanced Retrospective Calibration**: within `cognitive_bandwidth_and_bci`, require `>= 2` rows with `outcome_resolved === 0` AND `>= 2` rows with `outcome_resolved === 1`.
  4. **Linkage, Non-Degenerate Band & Anti-Pop-Science Lock**: every Ring 3C `ai_research_preregistered` row requires `linked_blocker_ids.length >= 1`, `linked_regime_ids.length >= 1`, strict `probability_low_0_to_1 < probability_0_to_1 < probability_high_0_to_1`, and zero pop-neuroscience myths (`p4bhPopMythRe`) across prose fields.
  5. **`src-p806-*` Provenance & `100%` Linkage Lock**: `>= 24` `src-p806-*` sources, `0` global `canonical_url` duplicates, `0` bare-root URLs, lowercase 64-hex `content_sha256` (or honest `null` strictly on WAF-gated non-OpenAlex hosts), `0` synthetic/repeated SHA-256 hashes, Wave 2 backward-safe `storage_mode`, and `100%` of `src-p806-*` IDs cited by at least one `cognitive_bandwidth_and_bci` forecast OR `synthesis_findings[step_id='P8.06']`.
  6. **Paper X Finding `#94` Isolation & Completeness Lock**: `step_id === 'P8.06'`, `finding_kind === 'policy_or_macro_verdict'`, `source_ids` strictly `src-p806-*` only, `rings` includes `'3C'` + `>= 2` other distinct rings, `counter_evidence_and_limits >= 120`, `falsification_trigger >= 80`, `baseline_or_prior_refuted >= 20`, zero pop-myths / bash-`$`.
  7. **Monograph Lock**: `content/cognition/preregistered-cognition-forecasts.md` exists, `>= 8,000` bytes, zero `file://` URIs / `U+FFFD` / control chars / bash-`$`, and required anchors (`cognitive_bandwidth_and_bci`, `BCI`, `Brier`, `Metaculus`, `Counter-Evidence`, `Falsification`, `Non-Investment-Advice`).

#### [MODIFY] `packages/cli/test/forecast-scorer.test.ts` & `packages/cli/test/pipeline.test.ts`
- `forecast-scorer.test.ts`: update `schemaVersion` (`'v3-ring3c'`), `domainsPopulatedCount === FORECAST_DOMAINS.length` (`10`), `totalForecasts >= 110`, `preregisteredCount >= 68`, `resolvedCount >= 13`, verify `regimeSimplices.length === 2` exact `1.000`, verify `cognitionSlice` counts/buckets/balanced `0`&`1` base rate/`>= 3` paired clusters/live Ring 3C anchors, zero `NaN`/`Infinity`, zero `pooled_probability_grand_mean`.
- `pipeline.test.ts`: update `viewsWritten.length` (`70 -> 71`), assert `v_cognition_forecast_scorecard.json` exists with `>= 24` rows, leave line `8051` (`content/audits/README.md`) intact, and add **`>= 8` Pass `4bj` negative unit tests** (`< 15` preregistered, missing forward horizon bucket, duplicate `question_cluster_id`, `< 2` resolved `0` or `1`, degenerate `low === prob`, pop-myth string, unlinked `src-p806-*`, non-`src-p806-*` bleed in Finding `#94`, missing monograph).

---

### Component 3 — `26–29` Appended Forecasts, 9-Section Monograph, Paper X Finding `#94` & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/audits/forecasts.jsonl`
- Leave lines `1–88` byte-for-byte immutable.
- Append **`26–29` Git-SHA-anchored rows** (`git rev-parse HEAD` parent SHA right before Tick 2 commit; zero circular self-hashing), all in `forecast_domain: 'cognitive_bandwidth_and_bci'`, citing strictly `src-p806-*`, `src-p802-*`, or `src-p804-*` IDs:
  - **`17` `ai_research_preregistered` rows** (`8` Pillar A BCI throughput/FDA, `4` Pillar B symbolic `bits/J`/TTFT/RULER/reading, `5` Pillar C RCT productivity/deskilling/amplification/calibration) spanning all `4` forward buckets (`2027_2028`, `2029_2030`, `2031_2035`, `2036_2040_plus`) with strict `low < p < high`;
  - **`4–5` `metaculus_community` rows** verbatim-extracted from paced live SSR HTML (`#23937`, `#372`, `#4319`, `#2955`, `#4966` if SSR `200`; zero fabricated values);
  - **`4–5` `retrospective_scored` rows** (`Neuralink 2020` `0`, `METR ex-ante +24%` `0`, `Neuralink PRIME 2024` `1`, `Synchron SWITCH 2023` `1`, plus optional `MC #9551` `1`) + **`1` pending `frontier_lab` forward baseline** (`Neuralink` elective/commercial BCI ambition, `E2_DISCLOSED_QUALITATIVE`).

#### [NEW] `content/cognition/preregistered-cognition-forecasts.md`
- Complete 9-section SQLite- & `score-forecasts`-anchored monograph with prominent Compliance Banner (Academic Non-Investment-Advice + Neurobiological Precision + Anti-Pooling):
  1. Executive Summary, Pre-Registration Protocol & Phase 8 `6/6` Gate (parent Git SHA anchor, append-only rule, zero cross-horizon pooling);
  2. Proper-Scoring Methodology & `P4.32`/`P5.09` Integration (`Brier`, `LogLoss eps=1e-6`, `BSS`, Murphy `REL-RES+UNC`, `v_cognition_forecast_scorecard`, `v3-ring3c`);
  3. Pillar A — Invasive & Non-Invasive BCI Throughput (`bits/s`), Latency & FDA Clearance Forecasts (`2028–2049`);
  4. Pillar B — Human–AI Symbolic Bandwidth, Wall-Socket `bits/J`, Latency & Context-Fidelity Forecasts (`2029–2035`, coupling `P8.05` `H2`/`H3`);
  5. Pillar C — Augmented Productivity RCTs, Cognitive Deskilling vs. Amplification & Metacognitive Calibration Forecasts (`2028–2040`, coupling `P8.04`/`P8.05` `H5`);
  6. Paired External Baseline Divergence (`Metaculus` SSR `#23937`, `#372`, `#4319`, `#2955`, `#4966`; HTTP-403 `#40281` honest exclusion);
  7. Balanced Retrospective Calibration (`2/4` base rate, `Neuralink 2020` / `METR +24%` vs. `Neuralink PRIME 2024` / `Synchron SWITCH 2023` + `[0.70, 0.80, 0.90]` qualitative sensitivity sweep);
  8. Six Steelmanned Counter-Evidence Pillars & Append-Only `v2` Revision Policy;
  9. Handoff to Phase 8 Checkpoint 1, Convergence `W1–W4`, `P9` Ring 3D, `P10.06`/`P10.09`/`P10.17` & Observatory Lens 10.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper X **Finding `#94`** (`find-preregistered-cognitive-bandwidth-bci-and-offloading-forecasts-2026`, `recorded_at: '2026-12-29'`, `step_id: 'P8.06'`, `finding_kind: 'policy_or_macro_verdict'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['3C', '1A', '2B', '4']`, `paper_ids: ['paper_8', 'paper_1', 'paper_6', 'paper_5', 'paper_10']`, citing strictly all `src-p806-*` IDs exclusively — zero Phase 2–7 or `src-p801..p805-*` IDs).
- Update `ATTRIBUTION.md` (ClinicalTrials.gov v2 U.S. Public Domain API + Metaculus BCI/education SSR snapshots), `AGENTS.md` §5 (`70` SQL views / `71` JSON exports, `v_cognition_forecast_scorecard`, `62` adapters, `Pass 4bj`, `score-forecasts` `v3-ring3c` `10` domains + `cognitionSlice`) & §6 (Metaculus SSR burst rate-limit quirk + `#40281` HTTP `403`), and mark **`P8.06` `[x]`** with date & empirical summary in `ROADMAP.md` (`6/6` complete ahead of Phase 8 Checkpoint 1).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT horizon_bucket, forecaster_type, COUNT(*) AS n, SUM(is_resolved) AS resolved FROM v_cognition_forecast_scorecard GROUP BY horizon_bucket, forecaster_type ORDER BY horizon_bucket, forecaster_type;"` *(expect `26–29` rows spanning all `5` buckets)*
   - `bun run query "SELECT resolution_date, COUNT(*) AS n_regimes, ROUND(SUM(probability_0_to_1), 6) AS simplex_sum FROM v_forecast_scorecard WHERE forecaster_type='ai_research_preregistered' AND forecast_domain='macro_regime' GROUP BY resolution_date ORDER BY resolution_date;"` *(expect `2030-12-31 | 5 | 1.0` and `2040-12-31 | 5 | 1.0` untouched)*
   - `bun run query "SELECT forecast_id, outcome_resolved, probability_0_to_1, brier_score, computed_brier_score, log_loss, computed_log_loss FROM v_cognition_forecast_scorecard WHERE is_resolved = 1 ORDER BY forecast_id;"` *(expect exact `0`/`0`/`1`/`1` [+ optional `#9551`] parity)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1);"` *(expect `4` exact)*
   - `bun run query "SELECT (SELECT COUNT(*) FROM forecasts) AS fcst, (SELECT COUNT(*) FROM prisma_logs) AS prisma, (SELECT COUNT(*) FROM synthesis_findings) AS findings, (SELECT COUNT(*) FROM orgs) AS orgs, (SELECT COUNT(*) FROM providers) AS providers;"` *(expect `114–117 / 165 / 94 / 348–349 / 67`)*
   - `bun run score-forecasts && bun run score-forecasts --json` *(verify `v3-ring3c`, `10/10` domains, `cognitionSlice`, `0` `NaN`/`Infinity`, zero pooled grand mean)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - **Bull / Rapid BCI & Augmentation Steelman**: High-density microelectrode scaling (`Neuralink PRIME n=15`, `Paradromics Connect-One`), streaming low-latency synthesis (`Littlejohn 2025`, `Wairagkar 2025`), `Meta sEMG` non-invasive peripheral wearables (`Kaifosh 2025`), sparse-MoE inference efficiency (`13.68–36.95 bits/J` GPU-TGP-only), and scaffolded AI tutoring RCTs (`+127%–+133.3%`) could accelerate practical bandwidth and productivity gains ahead of conservative priors.
   - **Bear / Biophysical, Regulatory & Atrophy Steelman**: Skull/CSF volume-conduction attenuation (`Nunez & Srinivasan 2006`), foreign-body gliosis/micromotion (`Baranauskas 2014`), FDA healthy-elective risk-benefit barriers (`#4966`), `0` continuous wall-socket `bits/J` MLPerf disclosures, unguarded offloading atrophy (`-15.4%` to `-38.8 pp`), and Metaculus `#4319`'s institutional skepticism keep non-invasive cortical decoding and unforced calibration gains bounded.
   - **Qualitative Elicitation Sensitivity Caveat**: Publish `[0.70, 0.80, 0.90]` Brier/log-loss sensitivity sweeps explicitly for all `E2_DISCLOSED_QUALITATIVE` retrospective milestones (`Neuralink 2020`, `METR +24%`, `Neuralink PRIME 2024`, `Synchron SWITCH 2023`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/pipeline/test/cognition-forecasts.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/forecast-scorer.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/phase5-inventory.test.ts packages/cli/test/cognition-analysis.test.ts`
2. **Inventories & Zero-Diff Offline Replay Parity**:
   - `bun run inventory:phase4` (`0 / 7,856`), `bun run inventory:phase5` (`0`), `bun run inventory:phase6` (`0`), `bun run inventory:phase7` (`0`), `bun run inventory:ring1b` (`0`)
   - `bun run sync cognition-forecasts --offline --dry-run`, `bun run sync cognition-moravec-theory --offline --dry-run`, `bun run sync phase4-cards --offline --dry-run`, `bun run sync phase5-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run` → `0` diffs & `0` stagedFile drift.
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*.
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P8.06): preregistered cognitive bandwidth, BCI & offloading forecasts" --branch auto/phases-4-8 --mode implement --unit phase_8_step_06 --step P8.06 --json`
5. **Phase 8 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 8 --step P8.06 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 8 thread `1a2c29a58b7aaee9`.
