# Implementation Plan — `P3.12` (Validate Theory of AI-Slopification, Model Collapse vs. Accumulation & Bot-Majority Internet)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_step_12`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_12.md`

## Goal Description
Synthesize empirical evidence on Pre-2022 "Low-Background Data", modality-specific slop (SEO web, GitHub boilerplate, KDP books, synthetic images/music, scientific paper mills), Shumailov (*Nature* 2024) vs. Gerstgrasser (ICLR 2024) accumulation/"Model Graying", publisher zero-click revenue squeeze, Cloudflare AI Labyrinth poison traps, and 6 lab countermeasures.

## Locked Decisions From `grill.md`
- **Q1 (SociologyIndicatorSchema already defines syntheticwebcontentpct (currently 0 rows). Should P3.12)**: (Recommended) Populate the currently empty `synthetic_web_content_pct` metric in `sociology-indicators.jsonl` (~18 segmented rows: Deezer 10%->50%+ 2025-2026 AI music upload series, Kobak et al. >=13.5% PubMed lexical excess, Ahrefs 74.2% hybrid vs. 2.5-4.6% pure-AI web split) + add `search_referral_ctr_pct` for Pew Research AI Overview zero-click CTR (15%->8% organic, 1% AI-link, 16%->26% abandonment), cache & SHA-256-hash the 4 foundational arXiv collapse/excess-vocab papers (Shumailov, Ger...
- **Q2 (P3.12 verify the mathematical distinction between Shumailov Replacement Collapse,)**: (Recommended) Add a lean, deterministic zero-dep TS verification module `packages/cli/src/slop-dynamics.ts` (+ unit tests) evaluating exact closed-form Gaussian/tail MSE across 20 generations under (1) Shumailov replacement (linear divergence), (2) Gerstgrasser stationary accumulation (bounded finite asymptote), and (3) Non-stationary post-2022 drift ("Model Graying") parameterized with our empirical SO/CC decay rates — anchoring the dossier's LaTeX proofs in reproducible CI-tested numbers
- **Q3 (P3.12 calibrate the counter-evidence against alarmist "Dead Internet /)**: (Recommended) Frame the dossier & SPEC.md Sec 7.6 calibration around the steelmanned "Marginal Human Commons Squeeze" verdict — explicitly refuting both alarmist "Dead Internet / Inevitable Collapse" claims (Gerstgrasser accumulation, 2.5-4.6% pure-AI web vs. 71% hybrids, +27.2% all-HTTP human traffic, Nemotron-CC synthetic gains, 1-3% human listening to Deezer AI tracks) AND complacent "synthetic data solves everything" claims (SO -99.3%, Pew CTR 15%->8%, CC -14.3pp yield, Kobak >=13.5% PubM...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.12`: Theory of AI-Slopification, Model Collapse vs. Accumulation & Bot-Majority Internet

> **Atomic Step**: `P3.12` (`[THEORY]`) in [ROADMAP.md](ROADMAP.md)  
> **Dependencies Verified `[x]`**: `P3.04`, `P3.05`, `P3.06` (plus empirical inputs from `P3.01`, `P3.03`, `P3.07`, `P3.08`, `P3.11`)  
> **Resolved `/grill-me` Decisions**:
> 1. **Structured Modality-Slop & Zero-Click Data**: Populate the currently empty `synthetic_web_content_pct` metric in `data/geopolitics/sociology-indicators.jsonl` (~16 segmented rows: **Deezer `10% → 50%+`** `2025–2026` daily AI music upload series & `1%–3%` human stream / `85%` fraud caveat, **Kobak et al. `>=13.5%`** PubMed 2024 excess vocabulary, **Ahrefs `74.2%`** any-AI vs. **`2.5%–4.6%`** pure-AI new web pages & `86.5%`/`91.4%` search/AI-Overview shares), add additive `search_referral_ctr_pct` to `SociologyIndicatorSchema` for **Pew Research (July 2025)** AI Overview click-through suppression (`15% → 8%` organic CTR, `1%` AI-summary link clicks, `16% → 26%` session abandonment), and cache + SHA-256-hash the `4` foundational open arXiv papers (`Shumailov 2305.17493`, `Gerstgrasser 2404.01413`, `Kobak 2406.07016`, `Liang 2404.01268`) plus `5` empirical report `metadata_only` `PrimarySource`s in `data/observations/sources.jsonl`.
> 2. **Deterministic Mathematical Verification Module (`packages/cli/src/slop-dynamics.ts`)**: Add a lean zero-dep TypeScript module (+ unit tests in `packages/cli/test/slop-dynamics.test.ts`) verifying exact closed-form Gaussian/tail MSE across `t = 1..20` generations under:
>    - **(1) Shumailov Replacement** ($\text{MSE}_t = \sigma^2 (1 + t)/n$, linear unbounded divergence),
>    - **(2) Gerstgrasser Stationary Accumulation** ($\text{MSE}_t \le \frac{\pi^2}{6} \sigma^2/n$, bounded finite asymptote per Theorem 1), and
>    - **(3) Non-Stationary Post-2022 Concept Drift ("Model Graying")** parameterized directly with our empirical `P3.04`/`P3.05` human-commons decay rates (`Stack Overflow -70.6%/yr`, `Common Crawl` usable yield `-14.3pp`), proving quantitatively that retaining pre-2022 clean-room data prevents catastrophic collapse yet suffers unbounded **post-2022 knowledge lag** unless verified RLVR or Wave 3 fresh human telemetry substitutes.
> 3. **Steelmanned "Marginal Human Commons Squeeze" Dossier & SQL View #22**: Author [content/corpora/ai-slopification-and-bot-internet.md](content/corpora/ai-slopification-and-bot-internet.md) refuting *both* alarmist "Dead Internet / Total Collapse" hype *and* complacent "synthetic data solves everything" narratives, audit Cloudflare *AI Labyrinth* / *Pay-Per-Crawl* (`HTTP 402`) and all `6` lab countermeasures quantitatively, add SQL view #22 **`v_slopification_indicators`** (`23` JSON view exports), append Paper VIII Finding #34, and calibrate `SPEC.md` Section 7.6.

---

## 1. Proposed Changes

### 1.1 Schema Extension & SQL View #22 (`packages/schema` & `packages/cli`)
#### [MODIFY] [history.ts](packages/schema/src/history.ts)
Add 1 additive enum value `'search_referral_ctr_pct'` to `SociologyIndicatorSchema.metric_name` (automatically guarded in `[0, 100]` by existing Validator Pass `4k` `metric.endsWith('_pct')` check!).

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
Add SQL view #22 **`v_slopification_indicators`** (`22` SQL views / `23` JSON view exports in `dist/views/`) unifying all cross-modality slop, zero-click referral, open-web attrition, and bot-majority telemetry indicators (`synthetic_web_content_pct`, `search_referral_ctr_pct`, `bot_traffic_share_pct`, `bad_bot_traffic_share_pct`, `cc_fetch_denied_pct`, `cc_fetch_skipped_pct`, `human_qa_influx_index`, `c2pa_conformant_products_count`) joined with `sources`.

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
Update `viewsWritten.length` expectation from `22` → `23`.

---

### 1.2 Mathematical Verification Module & Unit Tests (`packages/cli`)
#### [NEW] [slop-dynamics.ts](packages/cli/src/slop-dynamics.ts)
Pure, deterministic TypeScript module exporting `simulateSlopDynamics(config)` with exact closed-form trajectories over generations $t = 0..T$:
1. **Regime 1 — Shumailov Replacement (`D_t = G_{t-1}`)**: Exact recursive estimation error $\text{MSE}_{\text{replace}}(t) = \frac{\sigma^2}{n}(1 + t)$ (unbounded linear divergence as variance compounds across $t$ recursive draws).
2. **Regime 2 — Gerstgrasser Stationary Accumulation (`D_t = D_0 ∪ G_1 ∪ ... ∪ G_{t-1}`)**: Exact harmonic-series estimation variance recursion $\text{MSE}_{\text{accum}}(t) = \frac{\sigma^2}{n} \sum_{k=1}^{t+1} \frac{1}{k^2} < \frac{\pi^2}{6}\frac{\sigma^2}{n} \approx 1.6449\,\frac{\sigma^2}{n}$ (Gerstgrasser et al. 2024 Theorem 1 bounded asymptote — proving stationary collapse is avoided when pre-2022 data is retained!).
3. **Regime 3 — Non-Stationary Post-2022 Concept Drift ("Model Graying")**: Real-world mean shifts at constant drift $\mu_t = \mu_0 + \delta \cdot t$ while each period's fresh human sample shrinks exponentially ($n_{\text{human}, t} = n_0 e^{-\lambda t}$, parameterized from Stack Overflow's empirical `-70.6%/yr` decay $\lambda = 1.224$/yr and Common Crawl's `-14.3pp` enclosure) alongside rising synthetic web share $s_t$. Computes exact bias-squared + variance $\text{MSE}_{\text{drift}}(t)$ contrasting (a) **No-Fresh-Human Clean-Room Freeze** (zero variance blowup, quadratic $\delta^2 t^2$ staleness bias!), (b) **Decaying Open-Web Accumulation** (bounded short-run variance, growing post-2022 lag bias), and (c) **Verified Fresh Telemetry / RLVR Injection** (bounded bias & variance).

#### [NEW] [slop-dynamics.test.ts](packages/cli/test/slop-dynamics.test.ts)
Unit tests verifying:
- Exact Shumailov linear divergence ratio ($\text{MSE}(20)/\text{MSE}(1) = 10.5\times$);
- Exact Gerstgrasser upper bound strictly below $\frac{\pi^2}{6}\frac{\sigma^2}{n}$ at $t = 20$ and $t = 100$;
- Non-stationary Model Graying proves frozen clean-room pre-2022 data incurs strictly growing post-2022 staleness error while fresh verified telemetry bounds total MSE.

---

### 1.3 Primary Sources & Structured Modality-Slop Telemetry (`data/`)
#### [MODIFY] [sources.jsonl](data/observations/sources.jsonl)
Live-fetch & SHA-256-cache the `4` open `HTTP 200` arXiv papers under `.cache/raw/slopification/2026-12-26/` and append `9` strictly `metadata_only` `PrimarySource` records:
- `src-arxiv-2305-17493` — Shumailov et al. (*Nature* 2024, *AI models collapse when trained on recursively generated data*)
- `src-arxiv-2404-01413` — Gerstgrasser et al. (*COLM/ICLR* 2024, *Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data*)
- `src-arxiv-2406-07016` — Kobak et al. (*Science Advances* July 2025, *Delving into LLM-assisted writing in biomedical publications through excess vocabulary*)
- `src-arxiv-2404-01268` — Liang et al. (*ICML/Nature Human Behaviour* 2024, *Mapping the Increasing Use of LLMs in Scientific Papers*)
- `src-deezer-ai-music-uploads-2025-2026` — Deezer AI Music Detection Reports (`10% → 50%+` daily uploads, `1%–3%` genuine human listening, up to `85%` fraudulent streams)
- `src-pew-research-ai-overviews-ctr-2025` — Pew Research Center (July 2025, Google AI Overviews CTR `15% → 8%`, `1%` summary link CTR, `16% → 26%` session abandonment)
- `src-ahrefs-ai-content-web-study-2025` — Ahrefs Web AI-Content Study (`74.2%` any-AI / `2.5%–4.6%` pure-AI new web pages; `86.5%` top-ranking & `91.4%` AI-Overview cited)
- `src-cloudflare-labyrinth-pay-per-crawl-2025-2026` — Cloudflare *AI Labyrinth* (March 2025) & *Pay-Per-Crawl* HTTP `402` Framework (`2025–2026`)
- `src-amazon-kdp-ai-publishing-limits-2023-2026` — Amazon KDP AI Disclosure Policy & Publishing Caps (`3/day → 2 titles/format/week`)

#### [MODIFY] [sociology-indicators.jsonl](data/geopolitics/sociology-indicators.jsonl)
Append **`~20` validated, segmented indicator rows** (`744 → ~764` rows, all Pass `4k` compliant):
- **`synthetic_web_content_pct` (`16` rows)**:
  - Deezer AI-generated daily music upload trajectory (`7` monthly checkpoints: `2025-01` `10%`, `2025-04` `18%`, `2025-09` `28%`, `2025-11` `34%`, `2026-01` `39%`, `2026-04` `44%`, `2026-07` `50%`) + `deezer_ai_music_genuine_stream_share` (`2%` mid of `1%–3%`) + `deezer_ai_music_fraudulent_stream_share` (`85%`)
  - Kobak et al. PubMed biomedical abstracts excess-vocabulary floor (`2024`: `13.5%` global lower bound; `40%` high-adoption subfields/regions)
  - Ahrefs web AI-content decomposition (`2025`: `74.2%` new pages any-AI, `4.6%` new pages pure-AI, `86.5%` top-ranking pages any-AI, `91.4%` AI-Overview cited pages any-AI)
  - Common Crawl post-Nov-2022 era share of cumulative unique digests (`2026-12`: `31.22%`)
- **`search_referral_ctr_pct` (`4` rows — Pew Research July 2025)**:
  - `google_organic_ctr_no_ai_overview` (`15%`), `google_organic_ctr_with_ai_overview` (`8%`), `google_ai_overview_inline_link_ctr` (`1%`), `google_session_abandonment_with_ai_overview` (`26%` vs. `16%` baseline — `5` rows if we include `16%` baseline!).

---

### 1.4 Curated Dossier, Paper VIII Finding #34 & Living Docs
#### [NEW] [ai-slopification-and-bot-internet.md](content/corpora/ai-slopification-and-bot-internet.md)
Comprehensive `[THEORY]` validation dossier organized into 7 empirical sections:
1. **Pre-Nov-2022 "Low-Background Data" Baseline**: Quantified from live Common Crawl (`223.17B` clean-room digests vs. `324.47B` Dec 2026 = `31.22%` post-2022), Stack Overflow (`105,740/mo` baseline), and GitHub (`33.31M/yr` baseline).
2. **Modality-by-Modality Slopification Matrix (`5` Modalities)**:
   - *Open Web & SEO*: Ahrefs (`74.2%` hybrid vs. `2.5%–4.6%` pure AI) + Common Crawl `-14.3pp` fetch yield & `-4.93pp` English share.
   - *Code & Q&A Commons*: GitHub `+187%` surge (`95.65M/yr`) vs. Stack Overflow `-99.32%` collapse (`6.80`-mo half-life).
   - *Streaming Music*: Deezer `10% → 50%+` daily uploads (`90k/day`) vs. `1%–3%` human listening & `85%` bot-stream fraud ("Bots Listening to Bots").
   - *Self-Published Books*: Amazon KDP tightening `3/day → 2 titles/format/week` + mandatory AI disclosure.
   - *Scientific Papers*: Kobak et al. (`Science Advances` 2025: `>=13.5%` PubMed abstracts, `>40%` hotspots; 2026 PMC Discussion expansion) + Liang et al. + our `P3.03` arXiv `+39.3%` 2026 surge & `P3.01` OpenAlex `8.57×` DataCite specimen flood.
3. **Mathematical Verification — Replacement vs. Stationary Accumulation vs. Non-Stationary "Model Graying"**: Reproducible closed-form numbers from `slop-dynamics.ts` (Shumailov linear divergence vs. Gerstgrasser $\frac{\pi^2}{6}$ asymptote vs. quadratic post-2022 staleness drift under empirical human-commons decay).
4. **Bot-Majority Internet, Zero-Click Squeeze & Defensive Infrastructure**: Reconciling Cloudflare Radar 2026 (`59.75%` HTML bots, flat `+1.6%` human HTML vs. `+27.2%` all-HTTP humans), Imperva (`53.0%` automated / `40.0%` bad bots), Pew Research (`15% → 8%` CTR, `1%` AI-link click, `16% → 26%` abandonment), Cloudflare *AI Labyrinth* (weaponizing model collapse against unauthorized scrapers), and *Pay-Per-Crawl* (`HTTP 402`).
5. **Empirical Audit of All 6 Frontier Lab Countermeasures**: Quantitative efficacy vs. structural ceilings (Clean-room freeze, Slop classifiers, Verifiable RLVR bypass, Verified-identity silos/licensing, Wave 3 live behavioral telemetry [`P3.13`], and C2PA [`442` products / `15.2×` surge yet only `3.05%` Level-2 hardware attestation]).
6. **Steelmanned Counter-Evidence ("Neither Dead Internet Nor Benign Abundance")**: Explicit refutation of alarmist collapse myths (`Gerstgrasser` theorem, `Nemotron-CC` synthetic gains, `71%` hybrid vs. `2.5–4.6%` pure-AI web, `+27.2%` all-HTTP human growth, `1–3%` human consumption of AI music) alongside refutation of complacent synthetic-only claims.
7. **Bidirectional Falsification Triggers & Transition to `P3.13` (Wave 3 Computer-Use Telemetry)**.

#### [MODIFY] [findings.jsonl](data/synthesis/findings.jsonl), [SPEC.md](SPEC.md), [AGENTS.md](AGENTS.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md), & `walkthrough.md`
Append Paper VIII Finding #34 (`find-marginal-human-commons-squeeze-not-total-model-collapse-2026`), calibrate `SPEC.md` Section 7.6 with verified 2025–2026 Deezer/Kobak/Pew/Ahrefs/Labyrinth evidence, update `AGENTS.md`/`ATTRIBUTION.md`, and mark `P3.12` `[x]` (`Phase 3: 12/14`, `Total: 29/114`, `Next: P3.13`).

---

## 2. Verification Plan

1. **Automated Tests & Full CI**: Run `bun run format && bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) — must exit **`0`** with `118+/118+` tests passing (including `slop-dynamics.test.ts`), `22` SQL views / `23` JSON view exports, and zero Pass `4k` violations.
2. **Live SQL & Math Verification**: Query `v_slopification_indicators` in `dist/ai-research.sqlite` and verify exact `slop-dynamics.ts` numerical trajectories before finalizing all dossier tables.
3. **Git Guardrail**: Do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
