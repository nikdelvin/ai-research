# AI-Slopification, Model Collapse vs. Accumulation & The Bot-Majority Internet (`2018–2026`)

> **Canonical Data**: SQL View #22 `v_slopification_indicators` (`344` unified rows across `8` metrics in `dist/views/v_slopification_indicators.json`) · **Mathematical Verification**: [slop-dynamics.ts](../../packages/cli/src/slop-dynamics.ts) + [slop-dynamics.test.ts](../../packages/cli/test/slop-dynamics.test.ts) · **Foundational Cached Sources**: `.cache/raw/slopification/2026-12-26/` (`Shumailov arXiv:2305.17493`, `Gerstgrasser arXiv:2404.01413`, `Kobak arXiv:2406.07016`, `Liang arXiv:2404.01268`).

---

## Executive Summary — The "Marginal Human Commons Squeeze"

Synthesizing live network telemetry (`P3.04`–`P3.06`), open-corpus audits (`P3.01`, `P3.03`, `P3.07`), `2024–2026` modality-slop measurements (`Deezer`, `Kobak et al.`, `Ahrefs`, `Pew Research`, `Amazon KDP`), and closed-form mathematical verification (`slop-dynamics.ts`) **refutes BOTH polarized extremes** dominating public AI discourse:

- **Alarmist Myth Refuted ("Dead Internet & Inevitable Total Collapse")**: Humans did **not** abandon the internet (`+27.2%` all-HTTP human growth and `64.7%` human share of all-HTTP requests in Cloudflare Radar 2026); pure recursive replacement collapse is mathematically prevented whenever pre-2022 human archives are retained (`Gerstgrasser et al. 2024` Theorem 1 asymptote $\le \frac{\pi^2}{6}\sigma^2/n \approx 1.6449$); only **`2.5%–4.6%`** of new web pages in Ahrefs are pure unedited AI (vs. `71%` human+AI hybrids); fully synthetic music (`50%+` of Deezer uploads) captures only **`1%–3%`** of real human listening; and curated synthetic rewrites (`Nemotron-CC`, `30%–45.5%` synthetic) measurably *improve* frontier capabilities.
- **Complacent Myth Refuted ("Accumulation & Synthetic Data Solve Everything")**: While retaining pre-2022 data protects *stationary historical knowledge*, **the marginal influx of fresh post-2022 human public knowledge is structurally collapsing** — Stack Overflow human questions fell **`-99.32%`** (`6.80`-month half-life), Google AI Overviews cut organic publisher CTR nearly in half (**`15% → 8%`**, **`1%`** inline-link CTR, **`16% → 26%`** session abandonment), Common Crawl usable fetch yield dropped **`-14.25pp`** (`76.43% → 62.71%` under `23.93%` `robots.txt` + WAF friction), fixed-cohort human HTML browsing stalled at **`+1.6%`** vs. **`+43.7%`** HTML bots (`59.75%` global HTML bot share), and C2PA reached only **`3.05%`** Level-2 hardware attestation. Our closed-form non-stationary drift model proves that under Stack Overflow's empirical decay rate, **pre-2022 accumulation suffers unbounded "Model Graying" staleness (`99.25` MSE at $t=20$ vs. `0.58` with fresh verified telemetry — `170×` worse)**, directly forcing frontier labs into Wave 2 RLVR and **Wave 3 live computer-use telemetry (`P3.13`)**.

---

## 1. Pre-November 2022 "Low-Background Data" Baseline

Analogous to pre-1945 *low-background steel* free of atmospheric radioisotopes, pre-ChatGPT (`< 2022-11-30`) human snapshots constitute the last uncontaminated baseline of digital humanity:

| Commons / Index | Pre-Nov-2022 Clean-Room Baseline | Late-2026 Live State | Post-2022 Structural Shift |
| :--- | :---: | :---: | :--- |
| **Common Crawl Unique Digests (`P3.05`)** | `223.17B` (`CC-MAIN-2022-40`) | `324.47B` (`CC-MAIN-2026-51`) | **`31.22%`** of all unique web digests crawled post-Nov-2022 (`33.31%` of unique URLs) |
| **Common Crawl Usable Fetch Yield (`P3.05`)** | `76.43%` (`2022` mean; `76.96%` `2021`) | `62.71%` (`2026` mean) | **`-14.25pp`** usable yield drop (`5.99%` `robots.txt` + `17.94%` WAF skips = `23.93%` friction; English `-4.93pp`) |
| **Stack Overflow Monthly Questions (`P3.04`)** | `105,740/mo` (`2022-10`) | `714/mo` (`2026-11`) | **`-99.32%`** collapse (`7.21` halvings = `6.80`-month half-life; `-70.6%/yr`) |
| **GitHub Annual Public Repos (`P3.04`)** | `33.31M/yr` (`2022`) | `95.65M/yr` (`2026` YTD) | **`+187%`** explosion (`25.6%` of all `374.31M` surviving public repos created in `2026`; `GitHub/SO` up `184×`) |
| **Official arXiv Submissions (`P3.03`)** | `185,692/yr` (`2022`) | `396,171/yr` (`2026`) | **`2.13×`** surge (`+39.3%` YoY in `2026`), coinciding with LLM-assisted drafting excess |

---

## 2. Modality-by-Modality Slopification Audit (`5` Modalities)

Post-2022 synthetic contamination is **not uniform** — it diverges sharply by production friction, economic incentive (ad/royalty fraud vs. editorial reputation), and detection visibility:

| Modality | Empirical Post-2022 Signal (`v_slopification_indicators`) | Key Nuance / Steelmanned Counter-Evidence |
| :--- | :--- | :--- |
| **1. Open Web & SEO (`Ahrefs 2025`, `Common Crawl`, `DPI`)** | `74.2%` of newly created web pages contain AI text; `86.5%` of top-ranking Google results & `91.4%` of AI-Overview cited pages contain AI; DPI audited datasets jumped `4×` synthetic (`7.17% [2022] → 29.81% [2023]`) | **Pure unedited AI pages represent only `2.5%–4.6%`** of new web pages — `~71%` are human-edited hybrids showing zero search-ranking penalty. Pure SEO farms degrade crawl yield, but hybrid prose ≠ catastrophic collapse |
| **2. Code & Q&A Commons (`P3.04`)** | `Stack Overflow` `-99.32%`, `security.SE` `7.60%`, `math.SE` `12.26%`, `physics.SE` `14.92%`, `cooking.SE` `19.59%` of 2022 volume; `GitHub` public repos exploded to `95.65M/yr` (`+66.1%` YoY) | Stack Overflow already declined `-20.9%/yr` pre-ChatGPT (`2020–2022`), though post-2022 decay accelerated `3.4×`; meanwhile, code escapes collapse via compiler/unit-test RLVR (`P3.11`) |
| **3. Streaming Music (`Deezer 2025–2026`)** | Fully AI-generated daily uploads surged **`5×` in 18 months**: `10%` (`10k/day`, Jan 2025) → `18%` (Apr) → `28%` (Sep) → `34%` (Nov) → `39%` (Jan 2026) → `44%` (Apr) → **`>50%` (`90k/day`, Jul 2026)** | **"Bots Listening to Bots"**: Genuine human listening to fully AI tracks remains **`1%–3%`** of total streams, while **up to `85%`** of AI track streams are flagged as automated streaming-royalty fraud |
| **4. Self-Published Books (`Amazon KDP 2023–2026`)** | Surge of automated AI spam books forced Amazon KDP to cap uploads at `3/day` and subsequently tighten to **`2` titles per format per week** plus mandatory AI disclosure | Pre-2022 publisher-vetted catalogs (`WorldCat` `~170M` unique books, `P3.08`) remain structurally separable by publication date & ISBN imprint |
| **5. Scientific Papers (`Kobak et al., Science Advances 2025`; `Liang et al. 2024`; `P3.01`/`P3.03`)** | Across `15M` PubMed abstracts (`2010–2024`), excess LLM vocabulary (`delve`, `crucial`, `tapestry`, `notably`) establishes a **`>=13.5%`** 2024 lower bound (`>40%` in high-adoption subfields/regions), expanding dramatically across 2026 PMC Discussion sections | Linguistic polishing by non-native English researchers explains a large fraction of lexical excess (improving readability rather than fabricating experiments), distinct from outright synthetic paper mills and OpenAlex's `8.57×` DataCite specimen indexing flood (`P3.01`) |

---

## 3. Mathematical Verification: Replacement vs. Stationary Accumulation vs. Non-Stationary "Model Graying"

Using exact closed-form Gaussian estimation error (`unitSampleVar = σ²/n = 1.0`, non-stationary concept drift $\delta = 0.5$/gen, empirical Stack Overflow human-commons decay $\lambda = 1.224$/yr [`-70.6%/yr`], synthetic batch weight $w_s = 1.0$, verified fresh telemetry weight $\alpha = 0.5$) verified by CI tests in [slop-dynamics.ts](../../packages/cli/src/slop-dynamics.ts):

| Generation $t$ | **1. Shumailov Replacement** $\frac{\sigma^2}{n}(1+t)$ | **2. Gerstgrasser Stationary Accum.** $\sum_{k=1}^{t+1}\frac{1}{k^2} < \frac{\pi^2}{6}$ | **3a. Frozen Pre-2022 Clean-Room** (w/ drift $\delta=0.5$) | **3b. Decaying Open-Web "Model Graying"** (`Bias²` + `Var`) | **3c. Verified Fresh Telemetry / RLVR** ($\alpha = 0.5$) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`t = 0`** | `1.0000` | `1.0000` | `1.0000` | `1.0000` (`0.000` bias²) | `1.0000` |
| **`t = 1`** | `2.0000` | `1.2500` | `1.2500` | `1.1960` (`0.190` bias²) | `0.5625` |
| **`t = 3`** | `4.0000` | `1.4236` | `3.2500` | `3.0617` (`1.971` bias²) | `0.5352` |
| **`t = 5`** | `6.0000` | `1.4914` | `7.2500` | `6.9077` (`5.762` bias²) | `0.5686` |
| **`t = 10`** | `11.0000` | `1.5580` | `26.0000` | `25.2162` (`24.010` bias²) | `0.5828` |
| **`t = 20`** | **`21.0000`** | **`1.5984`** *(asymptote `1.6449`)* | **`101.0000`** | **`99.2545`** (`98.010` bias²) | **`0.5833`** |

**Key Mathematical Proof**:
1. **Gerstgrasser's Theorem Holds Under Stationarity**: At $t = 20$, Shumailov replacement error (`21.00`) is **`13.14×` larger** than Gerstgrasser stationary accumulation (`1.5984 < 1.6449`). Preserving pre-2022 human archives completely prevents catastrophic variance explosion on *static* knowledge.
2. **Non-Stationary Reality Triggers "Model Graying"**: Once the world moves past November 2022 ($\delta > 0$) while fresh public human writing decays at Stack Overflow's rate ($\lambda = 1.224$), **open-web accumulation behaves nearly identically to a frozen 2022 snapshot (`99.25` vs. `101.00` MSE at $t = 20$, `98.7%` squared staleness bias!)** — **`170.16×` worse** than steady verified fresh telemetry / RLVR (`0.5833`).

---

## 4. Bot-Majority Internet, Zero-Click Publisher Squeeze & Weaponized Collapse

Reconciling all three network telemetry denominators (`P3.06`) alongside **Pew Research Center (July 2025)** and **Cloudflare (`2025–2026`)** exposes the economic loop starving the open web:

1. **Denominator Reconciliation (`Cloudflare 2026` vs. `Imperva 2025`)**:
   - **Global HTML Requests**: Bots reached **`59.75%`** vs. `40.25%` human (Dec 2026) as fixed-cohort human HTML page browsing flatlined at **`+1.6%`** while HTML bots surged **`+43.7%` (`27.3×` faster)**, crossing majority in October 2026 (`41.54% → 52.11%`).
   - **All-HTTP Requests (Counter-Evidence to "Dead Internet")**: Humans still generate **`64.7%`** of all HTTP requests and grew **`+27.2%`** in 2026 (bots `+93.7%`, `3.44×` faster) because real browsers load dozens of image/JS/CSS/video assets per page.
   - **WAF Enterprise Sites (`Imperva 2018–2025`)**: Automated traffic crossed `51.0%` (`2024`) → **`53.0%` (`2025`)**, with malicious bad bots doubling from `20.4%` (`2018`) → **`40.0%` (`2025`)**.
   - **Crawler Regime Shift (`2026`)**: Verified Search crawlers tripled (`6.11% → 18.54%`) to overtake AI Training (`17.52%`) and Googlebot (`13.13%`), while `Claude` jumped `45.6×` (`1.31% → 59.74%`) of AI-agent requests.
2. **The Zero-Click Publisher Referral Collapse (`Pew Research Center, July 2025`)**:
   - When a Google AI Overview appears, users click an organic publisher link only **`8%`** of the time vs. **`15%`** without an AI summary (**`-46.7%` referral collapse**); links embedded inside the AI summary receive **`1%`** clicks; and zero-click session abandonment jumps from **`16% → 26%`**.
3. **Defensive Web Infrastructure — Weaponizing Model Collapse**:
   - **Cloudflare *AI Labyrinth* (March 2025)**: Injects invisible `nofollow` links leading non-compliant scrapers into an infinite maze of AI-generated decoy pages — **actively weaponizing Shumailov model collapse and burning scraper compute** to deter unauthorized ingestion.
   - **Cloudflare *Pay-Per-Crawl* (`HTTP 402`, July 2025–2026)**: Operationalizes cryptographic crawler identity + micropayments (`HTTP 402 Payment Required`), shifting the open web from free ad-supported publishing to metered toll booths — yet proactive machine-readable agent standards (`MCP server card 0.80%`, `API catalog 1.00%`) still lag defensive blocks (`robots.txt 87.0%`, News `93.9%`, `Content-Signals 9.56%`).

---

## 5. Quantitative Audit of the 6 Frontier Lab Countermeasures

| # | Countermeasure | Empirical Evidence (`ai-research` Canonical Ledger) | Hard Structural Limit |
| :-: | :--- | :--- | :--- |
| **1** | **Pre-2022 Clean-Room Anchors** | `223.17B` pre-Nov-2022 Common Crawl digests (`68.8%` of history) + pre-2022 GitHub/books | Quadratic post-2022 staleness bias (`101.0` MSE at $t=20$ in `slop-dynamics.ts`) |
| **2** | **Slop Classifiers & Educational Filtering** | `FineWeb-Edu` (`8.7%` retention), `DCLM` (`1.58%` retention, `P3.07`) | Adversarial arms race; aggressive filters amplify repetition (`3.8×–6.5×` hidden dedup) & drop minority prose |
| **3** | **Verifiable RLVR & Curated Synthetic Rewrites** | `Nemotron-CC` (`30%–45.5%` synthetic improves MMLU), `DeepSeek-R1` GRPO, `OLMo 2 / Dolmino` `4×` math | **Widens the Jagged Frontier (`P3.11`)**: solves `RLVR = 5` domains (Code/Math/Cyber) but fails `RLVR = 1` domains (Law/Humanities/Medicine) |
| **4** | **First-Party Silos & Publisher Licensing** | `Meta` FB/IG (`50T`), `Google` (`200T`), `xAI` X (`8T`), `$599M` mixed-horizon deals (`P3.09`/`P3.10`) | Oligopolistic cost barrier for open-weight labs (`400%–2,500%` of academic budgets) + copyright liability (`$1.5B` *Bartz*) |
| **5** | **Wave 3 Live Behavioral / Computer-Use Telemetry** | `OpenAI Skydive`, `Claude Computer Use`, `Cursor` IDE traces (`7T` mid, `P3.11`/`P3.13`) | Enterprise GDPR/HIPAA/MDM privacy blocks + compounding `p^n` step failure (`WorkArena L3` `11.5%`) |
| **6** | **Cryptographic Provenance (`C2PA`)** | Official registry surged **`15.2×`** in `2026` (`29 → 442` products, `38` root CAs, `P3.06`) | Only **`12 / 394` (`3.05%`)** generators reach Level-2 hardware attestation; social re-encoding strips Level-1 manifests |

---

## 6. Bidirectional Falsification Triggers & Transition to `P3.13`

- **Slopification Crisis Confirmed (Bull-Graying)**: Post-2022 non-verifiable web crawls degrade downstream cultural/long-tail recall unless strictly clean-room anchored, Stack Overflow / human technical Q&A fails to recover above `15k/mo` (`<15%` of Oct 2022), and hardware-attested C2PA remains `<25%` through 2028.
- **Slopification Falsified (Benign Abundance)**: Unverified synthetic web filtering sustains pretraining scaling laws on post-2022 crawls with zero clean-room anchors, OR cryptographic `Pay-Per-Crawl` (`HTTP 402`) / `C2PA` restores sustainable human publishing incentives and reverses the `-14.3pp` Common Crawl yield decline before 2029.
- **Direct Bridge to `P3.13`**: Because **non-stationary Model Graying** cannot be solved by static clean-room archives in non-verifiable domains, frontier labs are racing to capture fresh human procedural action streams directly off desktops — the exact thesis audited next in **`P3.13`** (*Wave 3 Computer-Use Telemetry Flywheel*).
