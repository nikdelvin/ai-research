# Copyright Litigation, Fair-Use Precedent & The Licensing-Moat Endgame (`2018–2026`)

> **Canonical Data**: [data/macro/policy-social-events.jsonl](../../data/macro/policy-social-events.jsonl) (`46` chronological events across `7` jurisdictions & `7` content modalities) · **SQL View**: `v_copyright_litigation_timeline` (`dist/views/v_copyright_litigation_timeline.json`) · **Validator**: Pass `4p` (`packages/cli/src/validator.ts`)  
> **Cross-Links**: Extends `P3.09` [training-usage-evidence-ledger.md](./training-usage-evidence-ledger.md) (`v_training_usage_ledger`), `P3.05` Common Crawl / DPI consent attrition (`23.9%` fetch friction / `45%` news blocking), `P3.07` `Common Pile v0.1` (`463.5B` unique open tokens), and `P3.08` public-domain book scarcity (`2.0%` of WorldCat).

---

## Executive Summary

Auditing **`46` landmark judicial rulings, settlements, and statutory milestones (`2018–2026`)** across **seven jurisdictions — United States (`31`), European Union (`4`), Germany (`4`), United Kingdom (`3`), Japan (`2`), India (`1`), and China (`1`)** — tests the central political-economy hypothesis of Ring 1B: *Do multi-billion-dollar statutory settlements and commercial licensing deals erect an oligopolistic legal data moat that permanently locks out open-weight AI labs?*

Our empirical evidence **refutes both naive extremes** ("copyright law is dead because AI training is blanket fair use" AND "licensing moats completely lock out open-weight AI") and establishes a sharper structural law: **a Modality-Stratified Partial Moat fractured by a direct Transatlantic Legal Contradiction on whether neural-network weights constitute copyright "reproductions."**

| Modality | Events (`v_copyright_litigation_timeline`) | Accelerating / Constraining / Mixed | Realized Settlement (`$M`) | Resulting Legal Moat Strength (Late 2026) |
| :--- | :---: | :---: | :---: | :--- |
| **`music_audio`** | `8` | `0` / `5` / `3` | Undisclosed *(UMG/WMG ↔ Udio/Suno)* | **STRONG** — Walled-garden label licensing, Sony fair-use holdout, Munich *GEMA* weight-reproduction verdict, & `AFM` session-musician union suit |
| **`visual_film`** | `10` | `4` / `5` / `1` | `$0` *(active discovery)* | **HIGH (Outputs/IP) · WEAK (Overseas Inputs)** — *Disney/Universal v. Midjourney* & Guangzhou Internet Court *Ultraman* provider-liability verdict target character outputs, yet UK CoA *Getty* (`[2026] EWCA Civ 1599`) & Hamburg *Kneschke* shield overseas/scientific scraping |
| **`legal_database`** | `4` | `0` / `3` / `1` | Undisclosed / Damages phase | **STRONG (Direct Substitutes)** — First federal appellate ruling (*Thomson Reuters v. ROSS*, 3rd Cir. Sep 2026) denied fair use for unauthorized commercial substitutes |
| **`books`** | `8` | `1` / `6` / `1` | **`$1,500M`** (*Bartz* final July 2026) | **MODERATE (Acquisition-Gated)** — *Bartz* & *Kadrey* upheld fair use for lawful training/scanning, but priced shadow-library piracy at `~$3,333/work`; *Britannica/Merriam-Webster v. Perplexity* targets reference-text RAG & memorization |
| **`news_journalism`** | `6` | `0` / `5` / `1` | Undisclosed *(active MDL + India)* | **MODERATE-HIGH** — `45%` DPI news blocking (`P3.05`), S.D.N.Y. MDL No. 3143 + *Ziff Davis v. OpenAI* + *Dow Jones/NY Post v. Perplexity* + Delhi HC *ANI v. OpenAI* (`CS(COMM) 1028/2024`), `$250M` News Corp / `Amazon–NYT` deals |
| **`code`** | `2` | `1` / `1` / `0` | `$0` | **WEAK** — *Doe v. GitHub* dismissed core DMCA § 1202 claims (`2024-06`), leaving permissive OSS (`The Stack v2`, `913B` tokens) + RLVR compilers unconstrained |
| **`cross_modal` (Statutes & Platforms)** | `8` | `1` / `1` / `6` | `$0` | **FRAGMENTED** — USCO Part 3 (no blanket fair use), *Reddit v. Anthropic* (contract/scraping access), EU DSM Art. 3/4 + AI Act Art. 53(1)(d) categorical summaries (`Meta`/`xAI` refusals), Japan Art. 30-4 |

---

## 1. The Four-Doctrine Legal Fracture (`2025–2026`)

Between February 2025 and December 2026 (`26 / 46` events = `56.5%` of the ledger), litigation moved from speculative complaints to binding merits orders (`3` summary judgments, `4` trial verdicts incl. China's Guangzhou Internet Court *Ultraman* ruling, `3` appellate rulings, `4` settlement milestones) and expanded globally to India (*ANI v. OpenAI*, Delhi High Court `CS(COMM) 1028/2024`), RAG/search grounding (*Dow Jones/NY Post* & *Britannica/Merriam-Webster v. Perplexity*), and platform scraping contracts (*Reddit v. Anthropic*, *Ziff Davis v. OpenAI*), splitting global AI copyright into **four incompatible legal doctrines**:

### 1.1 United States: Transformative Training vs. Pirated Acquisition & Market Substitution
1. **First Federal Appellate Precedent — *Thomson Reuters v. ROSS Intelligence* (`3rd Cir.`, `2026-09-29`, affirming Judge Bibas `2025-02-11`)**: Unanimously rejected blanket "AI training = fair use" immunity. Copying `2,243` Westlaw editorial headnotes without authorization to train a competing commercial legal search engine failed Factor 1 (non-transformative commercial substitute) and Factor 4 (harm to actual and emerging AI-training licensing markets). Crucially, the Third Circuit noted ROSS was *non-generative retrieval* — leaving generative LLMs room to distinguish transformativeness, while arming rightsholders with appellate precedent that **emerging AI licensing markets count under Factor 4**.
2. **The N.D. Cal. Split Doctrine — *Bartz v. Anthropic* (`2025-06-23` / `$1.5B` final approval `2026-07-20`) & *Kadrey v. Meta* (`2025-06-25`)**:
   - Judge William Alsup (*Bartz*) drew a bright legal seam: **training an LLM on lawfully obtained works — including physically buying print books, cutting their spines, and destructively OCR-scanning them — is "exceedingly transformative" fair use**, whereas downloading and hoarding pirated books from shadow libraries (`LibGen`/`PiLiMi`) is **not** fair use.
   - Judge Vince Chhabria (*Kadrey*) granted Meta summary judgment on training fair use strictly on the plaintiffs' evidentiary failure to prove **market dilution**, while explicitly warning that future rightsholders presenting empirical market-dilution evidence could defeat fair use (and leaving Meta's alleged `~81.7 TiB` AWS BitTorrent seeding exposure unresolved).
3. **U.S. Copyright Office Part 3 (`2025-05-09`) & S.D.N.Y. MDL No. 3143 (*NYT v. OpenAI*, `2025–2026`)**: USCO Part 3 aligned closely with Judge Bibas and Judge Chhabria's warning — rejecting categorical fair use and citing real-world publisher deals (`P3.09`) to refute claims that licensing markets are unworkable. Inside S.D.N.Y. MDL No. 3143 (`Judge Sidney Stein`), Magistrate Judge Ona Wang's May 2025 preservation order over deleted ChatGPT logs exposed an operational collision between copyright discovery and user privacy while moving news-grounding and verbatim-output claims toward summary judgment.

### 1.2 The Transatlantic Weight-Reproduction Contradiction (UK vs. Germany/EU)
The sharpest doctrinal clash of `2025–2026` emerged across the English Channel over a foundational technical question: **Do trained neural-network weights legally "contain" copies of their training data?**

| Dimension | UK Court of Appeal — *Getty Images v. Stability AI* (`[2026] EWCA Civ 1599`, `2026-12-10`) | Munich I Regional Court — *GEMA v. OpenAI* (`42 O 14139/24`, `2025-11-11`, appealed) |
| :--- | :--- | :--- |
| **Core Holding on Model Weights** | **NOT a copy**: Stable Diffusion weights do not store images; under CDPA §§ 22–23, an "article" must be a **tangible physical object**, so importing intangible overseas-trained weights is NOT secondary infringement | **IS a reproduction**: Enduring parametric memorization inside LLM weights capable of verbatim lyric regurgitation constitutes a **copyright-relevant reproduction** outside EU TDM safe harbors |
| **Territorial & Output Impact** | Creates a **massive UK territorial arbitrage loophole**: foreign-trained models deployed into the UK escape CDPA primary & secondary copyright claims (leaving only narrow watermark trademark liability) | Strips away EU DSM Art. 4 TDM protection whenever a deployed chatbot memorizes and outputs protected expression ("unauthorized communication to the public") |
| **Companion Input Precedent** | UK Parliament left to legislate; *primary* UK training remains untested | Paired with *Kneschke v. LAION* (`LG/OLG Hamburg 310 O 227/23`, `2024–2025`, appealed to BGH), which **upheld** non-profit scientific TDM scraping (`§ 60d UrhG` / EU DSM Art. 3) and scrutinized vague natural-language opt-outs |

### 1.3 Japan: Statutory Non-Enjoyment Safe Harbor With Pirate & Enjoyment Guardrails
Japan's Copyright Act **Article 30-4** (`2018-05`) grants the world's broadest statutory non-enjoyment TDM exception for commercial and non-commercial AI training. However, the Agency for Cultural Affairs' March 2024 *General Understanding* confirmed three hard exceptions mirroring U.S./EU boundaries: (1) deliberately targeting a specific creator's style/works for expressive "enjoyment" outputs, (2) ingesting known pirate sites, and (3) reproducing paywalled databases built specifically for RAG/AI search licensing.

---

## 2. Statutory Damages Exposure vs. Realized Settlements (`17 U.S.C. § 504(c)`)

Why did Anthropic pay **`$1.5B`** *after* winning transformative fair use on LLM training itself? Because U.S. statutory damages under `17 U.S.C. § 504(c)` (`$750–$30,000` per registered work standard; up to **`$150,000/work`** willful) create **existential tail-risk leverage** once a single non-fair-use acquisition step survives summary judgment and obtains class certification:

| Scenario (`N` Registered Works) | Statutory Floor (`$750/work`) | Standard Max (`$30k/work`) | Willful Max (`$150k/work`) | Realized Settlement / Lawful Cost | Implied Cost Ratio |
| :--- | :---: | :---: | :---: | :---: | :--- |
| ***Bartz* Pirated Books Class (`~450k` works)** | `$337.5M` | `$13.5B` | `$67.5B` | **`$1,500M` (`~$3,333/work`)** | `2.2%` of willful max; `4.4×` statutory floor |
| **Lawful Print Purchase + Destructive Scan (`450k` books @ `$15–$25/book`)** | `$0` *(fair use per Bartz)* | `$0` | `$0` | **`$6.75M – $11.25M`** | **`133× – 222×` CHEAPER than *Bartz* piracy settlement** |
| **Major-Label Music Catalog (`~50k` sound recordings, Suno/Udio scale)** | `$37.5M` | `$1.5B` | `$7.5B` | Walled-garden equity/revenue-share deals (*UMG/WMG*, late `2025`) | Forced `2 of 3` majors into settlements before fair-use trial |
| **Major News Archive (`~3M` registered articles, *NYT* scale)** | `$2.25B` | `$90.0B` | `$450.0B` | Active S.D.N.Y. MDL vs. `$250M/5yr` (*News Corp*) commercial deal | Licensing costs `~0.06%` of theoretical willful tail risk |

**Economic Conclusion**: Statutory damages do **not** price the marginal value of a training token — they price **tail bankruptcy risk**. That asymmetry explains why rational frontier labs prefer `$60M–$250M` commercial licensing settlements over litigating willful statutory exposure to a jury whenever acquisition or verbatim output reproduction is vulnerable.

---

## 3. Modality-Stratified Precedent Audit: Why Music & Hollywood Diverge From Code & STEM

Live SQL polarity across `v_copyright_litigation_timeline` demonstrates that copyright enforcement is sharply stratified by **industrial concentration** and **output substitutability**:

1. **Music (`0` accelerating / `5` constraining / `3` mixed) — Oligopolistic Walled Garden + Labor Backlash**: Because three global record labels (`UMG`, `Sony`, `WMG`) control ~`70%` of global recorded music catalogs and generative audio directly substitutes for commercial recordings, late 2025 saw `UMG` settle/partner with `Udio` (`2025-10-29`) and `WMG` settle with both `Udio` and `Suno` (`2025-11-25`, including Suno acquiring Songkick) — converting unauthorized scrapers into licensed walled gardens. Simultaneously, **Sony Music held out** to pursue a binding fair-use rejection, *Concord Music v. Anthropic* pressed lyric fair use in N.D. Cal., Munich's *GEMA* verdict declared memorized lyrics infringing reproductions, and in June 2026 the **American Federation of Musicians (`AFM`) sued `UMG` & `WMG`** for cutting session musicians out of AI licensing revenue.
2. **Hollywood & Visual IP (`4` accelerating / `5` constraining / `1` mixed) — Output Fortress vs. Overseas Input Leak**: While visual-artist input scraping suffered setbacks in the UK (*Getty* Dec 2026) and Germany (*Kneschke* Oct 2025), Hollywood studios (`Disney`, `NBCUniversal`, `Warner Bros.`) bypassed abstract training debates in June 2025 by suing `Midjourney` as a "virtual vending machine" generating unmistakable copyrighted characters (*Star Wars*, *Marvel*, *Shrek*, *Minions*) — echoing China's Guangzhou Internet Court *Ultraman* verdict (`2024-02-08`) holding generative-AI providers liable for recognizable character-IP outputs where transformative fair use rarely survives.
3. **Code (`1` accelerating / `1` constraining) & STEM Papers — Lowest Legal Friction**: Judge Tigar's June 2024 dismissal of DMCA § 1202(b) CMI-removal claims in *Doe v. GitHub*, combined with `913.2B` permissive tokens in `The Stack v2` (`P3.07`), `3.32M` open arXiv preprints + `67.74T` bp public bio-banks (`P3.03`), and compiler/proof-assistant RLVR rollouts (`DeepSeek-R1`), leaves STEM and software engineering minimally constrained by copyright litigation.

---

## 4. Testing the Oligopolistic Legal Data Moat Hypothesis (4-Axis Quantitative Stress Test)

Combining `P3.05`, `P3.07`, `P3.08`, `P3.09`, and `P3.10` yields a clean empirical test of whether copyright settlements and licensing deals lock out open-weight AI labs:

### 4.1 Where the Moat IS Real (The Asymmetric Capital & Supply Squeeze)
- **Asymmetric Budget Burden (`>100×` CapEx Ratio Gap)**: For a hyperscaler or frontier lab spending **`$50B–$200B+/yr`** on AI infrastructure, paying `$60M–$70M/yr` for Reddit, `$250M/5yr` for News Corp, `$100M/yr` for publisher portfolios, or even absorbing a one-time `$1.5B` settlement represents **`0.03% – 0.75%`** of annual CapEx — an affordable compliance moat. For an academic or non-profit open-weight lab (`Ai2 OLMo 2`, `EleutherAI Comma`, `BigCode`) operating on **`$1M–$15M`** total training budgets, commercial news/book licensing consumes **`400% – 2,500%`** of their entire budget — mathematically unaffordable.
- **Compounding Open-Supply Cliffs (`P3.05` + `P3.07` + `P3.08`)**: Simultaneously, open-weight labs face three verified supply walls:
  1. **Open-Web Enclosure (`P3.05`)**: Common Crawl usable fetch yield dropped `-14.3pp` (`76.43% → 62.71%`) under `23.93%` combined `robots.txt` + WAF friction, with `HEAD-C4` blocking `OpenAI` (`25.9%`) and `Common Crawl` (`13.3%`) far harder than `Meta` (`4.1%`) and `Google` (`1.0%`).
  2. **Open-License Text Scarcity (`P3.07`)**: The entire `30`-source strictly open-licensed `Common Pile v0.1` yields only **`463.5B` unique filtered English tokens** (`34.0%` USPTO patents), forcing `4.79×–12×` epoch repetition to reach `1T–2T`.
  3. **Public-Domain Book Abyss (`P3.08`)**: Legally open digitized public-domain books (`Project Gutenberg` `8.25B` + `HathiTrust` PD `0.373T` = **`0.381T` mid**) represent just **`2.0%`** of humanity's published book stock (`18.7T` WorldCat unique).

### 4.2 Steelmanned Counter-Evidence: Four Structural Leaks That Prevent a Total Monopoly
Despite real barriers in music, news, and commercial books, **four structural leaks prove the copyright licensing moat CANNOT establish an airtight frontier oligopoly**:

1. **Leak 1 — Lawful Print-Book Scanning Arbitrage (*Bartz* Loophole)**: Judge Alsup's June 2025 holding that purchasing physical print books and destructively scanning them for internal LLM training is fair use collapses the legal cost of a `450k`-book library from **`$1,500M`** (piracy settlement) to **`~$7M–$11M`** (`$15–$25/book` wholesale/used purchase + scanning) — a **`>130×` cost reduction** accessible to any well-funded open-weight consortium or mid-tier startup.
2. **Leak 2 — Jurisdictional & Territorial Arbitrage (UK, Japan, China)**: The UK Court of Appeal's unanimous *Getty* ruling (`[2026] EWCA Civ 1599`) permits overseas-trained weights to be imported and served in the UK without secondary copyright liability; Japan Art. 30-4 provides statutory non-enjoyment pretraining protection; and China's leading open-weight frontier labs (`DeepSeek`, `Alibaba Qwen`, `Zhipu`) train and release Apache-2.0/MIT weights outside U.S. Rule 23 class-action jurisdiction — capping western commercial pricing power (`P2.15` API margin commoditization).
3. **Leak 3 — Wave 2 Synthetic & RLVR Bypass (Capability Weighting)**: High-leverage frontier capability gains in `2025–2026` (`DeepSeek-R1`, `OpenAI o3`, `OLMo 2 / Dolmino`, `Nemotron-CC`) derive overwhelmingly from **verifiable STEM/code/math RLVR rollouts, educational web filtering, and synthetic LLM rewrites (`30%–45.5%` in `Nemotron-CC`)** — NOT copyrighted fiction novels, pop lyrics, or breaking journalism (which comprise `<5%–15%` of modern `15T` token mixes).
4. **Leak 4 — First-Party Platform Silos & Compute CapEx Dwarf News Licensing**: Even if every news publisher dropped all lawsuits tomorrow, open-weight labs would still lack access to captive platform streams (`Meta` FB/IG, `Google` Search/YouTube, `xAI` X), Wave 3 desktop/IDE behavioral telemetry (`P3.13`), and `$50B+` GPU clusters (`Ring 2`). **Third-party copyright licensing is a secondary moat in text, but a primary moat in music and branded visual IP.**

---

## 5. Bidirectional Falsification Triggers & Cross-Ring Linkages

- **Bull-Moat Confirmation (Moat Tightens Across Text)**: U.S. appellate courts (`2nd Cir.` in *NYT MDL* or `9th Cir.` on *Kadrey* market dilution) overturn transformative fair use for commercial LLM training AND Congress/UK Parliament close the overseas-weight import loophole (`Getty`), raising compliant frontier text pretraining licensing costs above **`$1B/yr` per lab** by 2029.
- **Bear-Moat Falsification (Moat Collapses)**: Appellate rulings affirm *Bartz*/*Kadrey* training fair use across news and audio, OR open-weight labs (`OLMo`, `DeepSeek`, `Qwen`) sustain `<6`-month closed-to-open capability lag (`P2.15`) purely on lawful open/scanned corpora + RLVR/synthetic data despite zero commercial publisher deals.
- **Next Downstream Links**: Feeds directly into **`P3.11`** (testing how open vs. paywalled/copyrighted token supply interacts with formalization & RLVR verifiability across 28 scientific fields) and **Ring 3 (`Paper IV`)** (China's open-weight margin weapon operating outside Western licensing moats).
