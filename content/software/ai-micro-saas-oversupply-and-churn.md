# AI-Era Micro-SaaS Launch Surge, Distribution Saturation & Thin-Wrapper Churn (`2022–2026+`)

> **Compliance & Scope Notice**: This dossier is strictly academic economic, empirical, and software-industry research — **never investment advice**, financial advice, price targets, or trading recommendations. It documents surviving, acquired, inactive, dead, parked, and redirected cohorts alongside explicit left-truncation, right-censoring, and self-selection caveats. All series anchor read-only to live SQLite view **`v_ai_micro_saas_saturation_panel`** (View `#83`), **`v_software_supply_series`** (View `#77`, now `15/15` registries across `4` supply layers), **`v_slopification_indicators`** (`P3.12`), and **`v_saas_benchmarks_and_pivots`** (`P11.02`, View `#82`).

---

## Executive Summary (Unpooled Cross-Ring Coupling)

Zero-auth Adapter `#84` (`ai-micro-saas-oversupply`, `providers.yaml` `#85`) populates the final two reserved `SoftwareRegistrySourceSchema` slots (`yc_directory`, `product_hunt` → **`15/15`** registries) and appends **`200` `sup-p1103-*` rows** (`34` HTTP-`200` SHA-`256`-verified zero-collision `src-p1103-*` sources incl. `5` OpenAlex `CC0-1.0` works = `898` citations; `dup_urls = 4` exact) without modifying any of the `1,004` Phase 10 rows. Rather than collapsing heterogeneous counts, clicks, and retention ratios into a single scalar score, **`v_ai_micro_saas_saturation_panel`** exposes four disjoint `panel_dimension` strata (`supply_velocity`, `distribution_funnel_decay`, `thin_wrapper_churn_and_mortality`, `incumbent_cac_overlay`):

1. **Supply Explosion (`2022 → 2026`)**: Marginal code-creation costs collapsed simultaneously across funded startups (`YC` cohort `493 → 853`, AI text+tag share `26.09%` [`2019`] → `86.52%` [`2025`] / `83.70%` [`2026`]), open-source repositories (`GitHub topic:ai` `3,861 → 128,457`, **`33.27×`**; `topic:llm` `363 → 190,663`, **`525.24×`**), developer SDK installs (`npm ai` `682 → 1.147B`, **`1,681,586×`** vs. `2022` / **`814.07×`** vs. `2023`; `@supabase/supabase-js` `2.59M → 1.500B`, **`579.24×`**), and infrastructure platforms (`Vercel` **`28×`** agent-triggered deploys; `Supabase` **`+600%`** YoY DB launches, `>60%` AI-launched; `GitHub Octoverse 2026` **`17.9B`** pushes, **`34.3B`** commits, **`1.3B`** merged PRs, `17% → >40%` agent-started PRs).
2. **Distribution Funnel Decay (Ring `1B` `P3.12` × `P11.03` × `P11.02`)**: At the exact moment entrant volume exploded, organic web discovery compressed. `P3.12` Pew Research measures Google organic CTR dropping from **`15% → 8%`** (`-46.7%`, inline AI Overview link CTR `1%`, session abandonment `16% → 26%`). Independent `SparkToro × Datos 2024` baselines (`58.5%` US / `59.7%` EU zero-click; `360` US / `374` EU open-web clicks per `1,000` searches) and `Ahrefs` Position-1 CTR panels (**`-34.5%`** [`2025-04`] → **`-58.0%`** [`2026-02`]) confirm worsening referral erosion alongside rising bot share (`Cloudflare Radar` fixed-cohort HTML bots `41.54% → 52.11%` / global `59.75%`, `Imperva` automated traffic `37.9% → 53.0%`), `Stack Overflow` collapse (`100 → 0.68`, `-99.32%`), and `P11.02` public GAAP implied CAC payback rising from `26.01` (`2020`) / `29.29` (`2022`) to `55.73` (`2025`) / `45.48` months (`2026` partial-year; cohort median shift `26.01 → 38.26 mo`, `+47.1%`).
3. **Price-Tier Churn Cliff — Not Blanket Extinction**: `ChartMogul` (`n=2,755–6,525`) reveals an inverted **new-customer acquisition crisis**, not an instant enterprise retention collapse: `16`-quarter median ARR growth fell from **`41%` (`2022-Q4`) → `12%` (`2026-Q3`)**, Top-25% fell `138% → 59%`, Bottom-25% crossed from `+4%` (index `104`) → **`-14%`** (index `86`), and `$1–20M` ARR net-new customer additions dropped **`-15%` to `-25%`** while enterprise retention held flat. Within AI-native cohorts (`n=200 >= $250k ARR`), `<$50/mo` thin wrappers suffer **`23%` GRR / `32%` NRR**, whereas `>$250/mo` products achieve **`70%` GRR / `85%` NRR** — converging with B2B SaaS (`82%` median NRR).

---

## 1. AI-Era Launch Velocity & Infrastructure Surge (`supply_velocity`)

### 1.1 Y Combinator Dual-Metric Audit & `W26`/`X26` Empty-Tags Artifact (`yc_directory`, `n=6,429`)

Extracting `yc-oss/api/companies/all.json` (`2026-12-30T04:14:21Z`) across `2015–2026` uncovers an upstream metadata omission artifact: **`Winter 2026` leaves `128 / 197` (`65.0%`) `tags[]` arrays empty** and **`Spring 2026` leaves `116 / 191` (`60.7%`) empty**, compared to only `2 / 226` in `Summer 2026` and `2 / 239` in `Fall 2026`. Reporting tag-only shares alone creates a spurious apparent collapse (`63.24% → 51.82%`). Publishing **both** bounds corrects the artifact transparently:

| Year | Total Companies | Inactive Share (%) | AI Tag-Only Lower Bound (`yc_ai_tagged_share_pct`) | AI Text-or-Tag Upper Bound (`yc_ai_text_or_tag_share_pct`) |
| :---: | :---: | :---: | :---: | :---: |
| `2015` | `214` | `29.44%` | `12.15%` | `20.09%` |
| `2019` | `368` | `25.00%` | `17.39%` | `26.09%` |
| `2021` | `724` | `18.65%` | `24.17%` | `33.15%` |
| `2022` | `630` | `15.71%` | `36.35%` | `48.57%` |
| `2023` | `493` | `13.59%` | `56.80%` | `72.41%` |
| `2024` | `589` | `8.83%` | `66.21%` | `83.36%` |
| `2025` | `623` | `2.73%` | `63.24%` | `86.52%` |
| `2026` | `853` | `1.06%` | `51.82%` *(downward-biased by empty `tags[]`)* | `83.70%` |

Cohort volume re-accelerated to `853` in `2026` following YC's 4-batch annual cadence (`Winter`/`Spring`/`Summer`/`Fall`), while `2023–2026` cumulative `Inactive` rates remain heavily right-censored (`1.06%`–`13.59%`) relative to mature `2015–2019` vintages (`25.00%`–`33.93%`).

### 1.2 GitHub, npm, Vercel, Supabase & Stripe Infrastructure Telemetry

| Registry / Platform | Metric | Pre-AI Baseline | Latest (`2025`/`2026`) | Ratio / Change |
| :--- | :--- | :---: | :---: | :---: |
| `github` (`Search API`) | `topic:ai` repos created/yr | `3,861` (`2022`) | `128,457` (`2026`) | `33.27×` (`+3,227%`) |
| `github` (`Search API`) | `topic:llm` repos created/yr | `363` (`2022`) | `190,663` (`2026`) | `525.24×` |
| `github` (`Octoverse 2026`) | Pushes / Commits / Merged PRs | — | `17.9B` / `34.3B` / `1.3B` | `>3×` commits & PRs vs. 2 yrs prior |
| `github` (`Octoverse 2026`) | Agent-started PR share | `17%` (`2026-03`) | `>40%` (`2026-09`) | `+23 pp` in 6 months |
| `npm` (`downloads/point`) | `ai` (Vercel AI SDK) | `682` (`2022`) / `1.41M` (`2023`) | `1,146,841,806` (`2026`) | `814.07×` vs. `2023` |
| `npm` (`downloads/point`) | `@supabase/supabase-js` | `2,590,093` (`2022`) | `1,500,273,884` (`2026`) | `579.24×` vs. `2022` |
| `vercel` (`Ship 2026` / `Series F`) | Devs / New projects / Agent deploys | — | `3×` / `2×` / `28×` YoY (`$9.3B`) | `AI SDK 6`: `20M+`/mo |
| `supabase` (`Series F`) | DB launches YoY / AI-launched share | — | `+600%` / `>60%` (`~10M` devs) | `Lovable Cloud` AI builder pipeline |
| `stripe` (`2025 Annual Update`) | Volume / Atlas DE corp share | — | `$1.9T` (`+34%`) / `25%` DE corps | Gross entry intent proxy |

> **Apple `2025` Transparency PDF Exclusion**: `apple.com/.../2025-App-Store-Transparency-Report.pdf` returns HTTP `404` and is omitted honestly rather than extrapolated. `P10.02` retains the canonical `2022–2024` Apple PDFs (`24.85%–27.53%` rejections) and `2021–2026` AppBrain Google Play series (`1.32M` purge).

---

## 2. Distribution Saturation & Organic-Search Funnel Collapse (`distribution_funnel_decay` × `incumbent_cac_overlay`)

`v_ai_micro_saas_saturation_panel` directly joins Ring `1B` (`P3.12`, `247` rows across `4` verified primary sources) to Ring `2D` (`P11.03` `SparkToro`/`Ahrefs` and `P11.02` CAC payback):

| Channel / Source | Ring / Step | Metric | Baseline / Earlier | Latest / AIO-Present | Shift |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **Pew Research (`2025-07`)** | `1B` / `P3.12` | Google organic CTR | `15%` (no AIO) | `8%` (with AIO; `1%` inline) | **`-46.7%`** (abandon `16% → 26%`) |
| **SparkToro × Datos (`2024`)** | `2D` / `P11.03` | Zero-click / open-web clicks per 1k | `58.5%` US / `59.7%` EU zero-click | `360` US / `374` EU open-web clicks | Baseline pre-full AIO |
| **Ahrefs (`2025-04 → 2026-02`)** | `2D` / `P11.03` | Position-1 CTR change under AIO | `-34.5%` (`2025-04`) | **`-58.0%`** (`2026-02`) | **`-23.5 pp` further erosion** |
| **Cloudflare Radar (`2026`)** | `1B` / `P3.12` | Fixed-cohort HTML bot share | `41.54%` (`2026-01`) | `52.11%` (`2026-10`; `59.75%` global) | `+10.57 pp` fixed-cohort |
| **Imperva (`2018–2025`)** | `1B` / `P3.12` | All automated / bad-bot share | `37.9%` / `20.4%` (`2018`) | `53.0%` / `40.0%` (`2025`) | `+15.1 pp` / `+19.6 pp` |
| **Stack Overflow (`2015–2026-11`)** | `1B` / `P3.12` | Human Q&A influx index (`2022=100`) | `100.0` (`2022`) | `8.16` (`2025`) → `0.68` (`2026-11`) | **`-99.32%`** |
| **Public SaaS GAAP CAC (`P11.02`)** | `2D` / `P11.02` | Mean `gaap_implied_gm_adjusted` payback | `26.01 mo` (`2020`, `n=32`) | `55.73 mo` (`2025`, `n=32`; `45.48` `2026` `n=16`) | Unmatched acquisition tax |

*Sign Convention*: Because `SoftwareSupplySeriesSchema.value` is strictly nonnegative, `ahrefs_aio_pos1_ctr_decline_pct` stores nonnegative decline magnitudes (`34.5`, `58`) while View `#83` emits exact `signed_value` (`-34.5`, `-58`).

---

## 3. Thin-Wrapper Churn, Mortality & Price-Tier Bifurcation (`thin_wrapper_churn_and_mortality`)

### 3.1 Product Hunt Graveyard (`CC-BY-4.0`, `n=2,291`) & AI Tools Deadpool (`n=7,999`) — Zero WAF Bypass

All Cloudflare-`403` `producthunt.com/{about,categories/*,sitemaps_v3/*}` endpoints are banned (zero bypass). Instead, `product_hunt` uses the DOI-archived `CC-BY-4.0` RightAIChoice datasets (`DOI 10.5281/zenodo.21598672`):

- **Product Hunt Graveyard (`2023–2025`, probed `2026-07-18`, `n=2,291`)**: Overall hard-dead (`dead [490] + parked [15]`) is **`22.04%`** of the full sample (`24.4%` of `2,066` definitive verdicts; `225` `unknown` held separately), plus **`4.10%`** (`94`) `redirected_away`. Cohort-level AI share moved `40.70%` (`2023`) → `34.89%` (`2024`) → `33.41%` (`2025`). Critically, mortality exhibits a **cohort-age crossover**: `2023` AI launches actually died *less* often than non-AI (`20.61%` vs. `26.20%`), reversing in `2024` (`23.44%` vs. `21.14%`) and `2025` (`21.62%` vs. `16.95%` at ~1 yr exposure).
- **AI Tools Deadpool (`2026-07-25`, `n=7,999`)**: Conservative vendor-published signals show **`main_site_down = 1.7%`** (`132`), **`first_party_broken_link = 5.1%`** (`410`), and **`wrapper_dependence = 3.9%`** (`315`). Crucially, **`diagnostic_metrics.resource_link_rot` (`42.8%`, `3,421` tools) is strictly excluded from mortality metrics and mechanically banned by Validator Pass `4cf`**: RightAIChoice notes that `3,011 / 3,421` (`88%`) had *zero* broken vendor-published links and were flagged solely by derived enrichment URLs that often never existed.

### 3.2 ChartMogul Private SaaS (`n=2,755–6,525`), RevenueCat (`115k+` Apps) & a16z Top 100

- **16-Quarter ARR Growth Compression (`ChartMogul`, `2022-Q4 → 2026-Q3`)**: Top-25% fell **`138% → 59%`**, Median fell **`41% → 12%`**, and Bottom-25% crossed zero from **`+4%` (base-100 `104`) → `-14%` (base-100 `86`)**.
- **SaaSpocalypse (`2026-12-02`, `n=2,755`, `661` B2B `>$250k` ARR)**: Early-stage (`$250k–$1M`) top-decile growth halved (`244% → 117%`, median `11%`, top quartile `48%`), while `>$20M` scaleups (`n=38`) averaged `39%`. Enterprise retention stayed flat while **`$1–20M` ARR net-new customer additions fell `-15%` to `-25%` YoY**. Small ACV ("mouse hunters", `<$30/mo`) top-quartile GRR/NRR is `63% / 74%` vs. "deer hunters" (`$300–$2,999/mo`) at `82% / 100%`.
- **AI Churn Wave (`2025-12-10`, `n=3,500`: `~2,700` B2B, `600` B2C, `200` AI-native `>=$250k` ARR)**:
  - B2B median NRR `82%` vs. B2C `49%` vs. AI-native overall **`40%` GRR / `48%` NRR** (GRR recovered from `27%` in `2025-01` to `40%` in `2025-09` as early "AI tourists" churned out).
  - **Sharp price-tier cliff**: `<$50/mo` AI-native **`23%` GRR / `32%` NRR** (`20 pp` worse than B2C); `$50–$249/mo` **`45%` GRR / `61%` NRR**; **`>$250/mo` `70%` GRR / `85%` NRR** (matching traditional B2B SaaS).
- **Long-Run Base Rates**: `Odds of Making It` (`n=6,525`, `2025-10`): only **`~2.0%`** (`1-in-50`) reach `$25M` ARR in `10` years. `Growth Decay` (`2025-10`): **`43%`** median growth endurance.
- **RevenueCat (`2025–2026`)**: Tracked scale grew from `75,000` apps (`$10B+`) to **`>115,000` apps (`$16B+`)**. Year-1 revenue skew widened from `200×` (`2024`) to **`>400×`** (`2025`: top 5% `$8,880` vs. bottom 25% `<=$19`), with **`~30%`** Month-1 annual cancel; in `2026`, AI-powered apps generate **`+41%`** more revenue per payer yet **churn `30%` faster**.
- **a16z Top 100 (`Ed. 4–6`)**: Web newcomers fell `17` (`2025-03`) → `11` (`2025-08`) as leaders stabilized, while mobile saw `14` newcomers after App Store ChatGPT-copycat crackdowns; `Notion` paid AI attach jumped `20% → >50%` (`Ed. 6`, `2026-03`).

---

## 4. Five Steelmanned Counter-Evidence Pillars

1. **Cohort-Age Exposure Bias in `ph-graveyard-2026`**: The `2023` Product Hunt AI cohort exhibited *lower* hard-dead mortality (`20.61%`) than non-AI launches (`26.20%`) over ~3 years. Only younger `2024` (`23.44%` vs `21.14%`) and `2025` (`21.62%` vs `16.95%`) cohorts invert — contradicting claims that AI products uniformly fail faster at launch.
2. **"AI Tourist" Shakeout & Enterprise Price-Tier Parity**: AI-native median GRR improved **`27% → 40%`** between January and September 2025, and `>$250/mo` AI-native vendors match B2B SaaS (`70%` GRR / `85%` NRR). Poor aggregate averages are dominated by `<$50/mo` self-serve thin wrappers rather than enterprise workflow AI.
3. **ChartMogul Self-Selection & Flat Enterprise Retention**: ChartMogul captures companies willing to pay for subscription analytics (`n=2,755`), excluding zero-revenue hobbyists while also omitting mega-cap public suites. Crucially, the report documents *flat* B2B retention rather than mass seat cancellation — refuting abrupt "instant SaaS extinction."
4. **Ephemeral Sandbox & CI Noise Inflating Code/DB Surge Multiples**: `GitHub topic:llm` (`525×`), `npm ai` (`814×` vs. `2023`), `Vercel` agent deploys (`28×`), and `Supabase` DB launches (`+600%`) heavily mix CI rebuilds, automated agent retry loops, forked demos, and free sandbox databases rather than distinct commercial SaaS competitors.
5. **Post-ZIRP Macro Rate Tightening Confounder**: The `2022-Q4 → 2026-Q3` private ARR growth compression (`41% → 12%`) and public GAAP CAC expansion (`P11.02`) began *before* AI-coding agents reached `>40%` PR share (`2026`), reflecting higher interest rates, tighter enterprise IT budgets, and post-pandemic optimization independently of AI oversupply.

---

## 5. Bidirectional `2027–2031` Falsification Triggers

- **Bear / Oversupply-Deepening Confirmation**: `Ahrefs` Position-1 AIO CTR decline reaches **`<= -70%`** (magnitude `>= 70%`) or `ChartMogul` `$1–20M` ARR net-new customer additions contract for `>= 2` consecutive annual readings, **and** `>$250/mo` AI-native GRR falls below `60%` alongside `ph-graveyard-2026` follow-ups pushing 3-year AI mortality `>= 5 pp` above non-AI controls.
- **Bull / Stabilization Falsification**: `<$50/mo` AI-native GRR recovers above `50%` (closing the price-tier cliff), `ChartMogul` median ARR growth rebounds `>= 25%` with Bottom-25% returning above `0%` (base-100 `> 100`), `LLM`-citation/direct referrals offset organic-search loss so `P11.02` GAAP CAC payback reverts `< 30 mo`, **and** `GitHub`/`Supabase` launch surges translate into rising paid-cohort survival rather than sandbox churn.

---

## 6. Foundational Scholarly Anchors (Zero-Collision OpenAlex `CC0-1.0`)

- `src-p1103-oa-w2626931015` — *Motivating Effective Mobile App Adoptions: Evidence from a Large-Scale Randomized Field Experiment* (`2019`, `ISRE`, `78` cites, `10.1287/isre.2018.0815`)
- `src-p1103-oa-w2744045543` — *Bidding for Multiple Keywords in Sponsored Search Advertising* (`2017`, `ISRE`, `71` cites, `10.1287/isre.2017.0724`)
- `src-p1103-oa-w2015355316` — *Social Contagion in New Product Trial and Repeat* (`2015`, `Marketing Science`, `162` cites, `10.1287/mksc.2014.0888`)
- `src-p1103-oa-w2134262660` — *Product Innovation Incentives: Monopoly vs. Competition* (`2013`, `JEMS`, `99` cites, `10.1111/jems.12026`)
- `src-p1103-oa-w2888230425` — *Does Machine Translation Affect International Trade? Evidence from a Large Digital Platform* (`2019`, `Management Science`, `488` cites, `10.1287/mnsc.2019.3388`)

---

## 7. Post-Convergence (`W1–W3`) Provenance & Cross-Links

- **Wave 2 Local Digest Parity & Velocity Repairs**: All **`34 / 34`** `src-p1103-*` sources carry verified `structured_digest_only` local digests under `content/sources/digests/p1103-*.md` (`4,177 / 4,177 = 100.0%` global local `.md`). Wave 2 also repaired all **`5`** missing `citation_velocity_per_yr` values on `src-p1103-oa-*` (`w2015355316`: `11.5`, `w2134262660`: `6.5`, `w2626931015`: `14`, `w2744045543`: `8`, `w2888230425`: `102`), bringing Phase 11 OpenAlex citation-velocity coverage to **`214 / 214 = 100.0%`**.
- **Waves 1 & 3 Cross-Ring Synthesis**: Finding `#113` is graph-linked (`586` canonical `orgs`, `163` `milestones` incl. `16` Ring 2D), `blk/static-data-exhaustion` was enriched with `8` `src-p1103-*` IDs (`18 → 26`), and both Ring `2C→2D` mechanisms were promoted to **`empirically_observed`** in Wave 3.
- **Navigation**: [Rings 2C–2D Master Index](./README.md) · [Public SaaS Panel (`46/46`) & Post-AI Archetypes (`9/9`) Catalog](./saas-panel-and-archetypes-catalog.md) · [P11.04 Build vs. Buy & Moats](./build-vs-buy-and-incumbent-moats.md) · [P11.08 Equilibrium & Strategy](./post-ai-software-equilibrium-and-strategy.md)
