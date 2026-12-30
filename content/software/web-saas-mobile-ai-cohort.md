# Curated Longitudinal Software Cohort 2 — Web SaaS, Mobile App Stores & `2022–2026+` AI-Era Products (`1994–2025`)

> **Ring 2C — Paper X (`P10.04`) · Epistemic Status**: `E4` Curated Longitudinal Product Panel · **Academic Economic Research Only** — zero binaries, installers, scraped UIs, or copyrighted software snapshots, and **never investment advice** (nor trading or financial guidance).

---

## 1. Scope, Stratified Anti-Survivorship Design & Cohort 1 Comparison

`P10.04` populates Cohort 2 of `data/software/product-cohort.jsonl` (`96 → 216` total rows) strictly inside `segment: 'b2b_web_saas'`, keeping `desktop_creative_os_devtools` (`96` rows, `P10.03`) clean and reserving `games_drm_storefronts` and `oss_local_first` for `P10.05` (`~60–80` rows → `276–296` total inside Paper X's `240–310` target). All `120` products (`1994–2025`) are ingested deterministically through zero-auth Adapter `#74` (`software-cohort-web-ai`), differentiating **Web SaaS (`62`)**, **Mobile App Store (`24`)**, and **AI-Native Agent (`34`)** via `current_distribution_model` and `business_category` while preserving the unified 4-segment `SoftwareSegmentSchema`.

Canonical vendor FK coverage reaches **`120/120` (`100.0%`)** by reusing `18` existing orgs and appending `94` collision-free `software_vendor` orgs to `data/registries/orgs.yaml` (step-time `409 → 503`; **live post-Wave 1: `569` canonical orgs**, preserving comments), including **`34` live-verified `10`-digit `sec_cik` identifiers (`67 → 101`)** that pre-seed `P11.01`'s public SaaS bellwether panel. Zero `other-industry/*` alias-resolver drift occurred on `epoch-models` (`834` unchanged) or `models-dev` (`288` unchanged). Every product cites `>= 2` isolated, HTTP `200`, non-bare-root (`pathname !== '/'`), SHA-256-verified `src-p1004-*` sources (step-time `metadata_only` across `3,065 → 3,173`; **post-Wave 2 `phase10-cards.ts`: `108/108` `structured_digest_only` local digests under `content/sources/digests/p1004-*.md`**, within **`3,583/3,583 = 100.0%` global coverage**, `0` new collisions preserving `dup_urls = 4` exact): **`15/15` OpenAlex-cited works (`28,107` cumulative citations**, incl. Wave 2 live `Galactica` `W4320005767` `+1,577`), `38` sequential SEC EDGAR `submissions/CIK*.json` records, `50` official corporate/arXiv/Wayback primary notices (zero WAF/CAPTCHA/Cloudflare bypasses), and `6` Wikipedia MediaWiki API `CC-BY-SA-4.0` verification batches confirming **`108` unique non-disambiguation titles (`0` missing, `0` redirects)**.

### Live Cohort 2 Lifecycle Summary (`v_software_product_cohort`, `segment = 'b2b_web_saas'`, `n = 120`)

| Lifecycle Status | Count | Share | Observed Lifespan Median (`min–max`, `mean` yr) | Coding Rule Applied (Terminal State as of `2026-12-30`) |
| :--- | ---: | ---: | :---: | :--- |
| `active` | 52 | 43.3% | 13.5 (`1–27`, `12.0`) | Actively shipped commercial/consumer product; `failure_or_exit_year = null` (right-censored at `2026`) |
| `sunset` | 28 | 23.3% | 6.0 (`0–22`, `8.1`) | Discontinued/retired/absorbed without corporate bankruptcy (e.g., `Google Reader`, `Parse`, `Pocket`, `Mint`, `Skype`, `Humane Ai Pin`, `Meta Galactica`) |
| `zombie` | 14 | 11.7% | 16.5 (`2–23`, `12.7`) | Maintenance/PE-harvest/wrapper-compressed stall (e.g., `Heroku`, `Chegg`, `Evernote`, `Myspace`, `Tumblr`, `Groupon`, `Jasper`, `Copy.ai`, `Rabbit R1`, `C3.ai`) |
| `failed_bankrupt` | 14 | 11.7% | 7.5 (`0–12`, `6.8`) | Strictly documented insolvencies, Chapter 11 filings, administrations, or liquidations (`Fast`, `Convoy`, `Olive AI`, `Bench`, `Napster`, `Grooveshark`, `Rdio`, `Quibi`, `Bird`, `Character.AI` Oct 2026 Ch. 11 matching `P4.17`, `Builder.ai`, `Synapse`, `Forward`, `Tally`) |
| `acquired` | 12 | 10.0% | 6.5 (`0–21`, `8.2`) | Take-private, strategic M&A, or reverse-acquihire (`Zendesk`, `Splunk`, `HashiCorp`, `New Relic`, `Slack`, `WhatsApp`, `Instagram`, `X/Twitter`, `Casetext`, `MosaicML`, `Inflection Pi`, `Adept ACT-1`) |
| **Non-Active Total** | **68** | **56.7%** | — | `56` (`46.7%`) distressed/dead (`sunset + failed_bankrupt + zombie`); `42` (`35.0%`) strict terminal deaths (`sunset + failed_bankrupt`) |

### Side-by-Side Ownership Ratchet: Cohort 1 (Desktop) vs. Cohort 2 (Web SaaS / Mobile / AI)

| Metric | Cohort 1 (`desktop_creative_os_devtools`, `n = 96`) | Cohort 2 (`b2b_web_saas`, `n = 120`) | Difference |
| :--- | ---: | ---: | ---: |
| Release span | `1957–2025` | `1994–2025` | — |
| `offline_perpetual` share | `35 / 96` (`36.5%`) | **`0 / 120` (`0.0%`)** | **`-36.5 pp`** |
| `drm_tethered` share | `40 / 96` (`41.7%`) | `4 / 120` (`3.3%`) | `-38.4 pp` |
| `cloud_revocable` share | `21 / 96` (`21.9%`) | **`116 / 120` (`96.7%`)** | **`+74.8 pp`** |
| Active share | `42 / 96` (`43.8%`) | `52 / 120` (`43.3%`) | `-0.5 pp` |
| Distressed/dead share | `46 / 96` (`47.9%`) | `56 / 120` (`46.7%`) | `-1.2 pp` |
| Strict terminal death share | `35 / 96` (`36.5%`) | `42 / 120` (`35.0%`) | `-1.5 pp` |
| Median observed `sunset` lifespan | `13.5` yr | **`6.0` yr** | **`-7.5` yr (`-55.6%`)** |
| Shifted monetization model | `58 / 96` (`60.4%`) | `58 / 120` (`48.3%`) | `-12.1 pp` |

The four sole `drm_tethered` entries in Cohort 2 are self-hostable/local-client products (`GitLab`, `Splunk Enterprise`, `HashiCorp Terraform`, and `Dark Sky`), leaving zero honest `offline_perpetual` entries (`0.0%`) across modern cloud, mobile, and AI-native software. Coding `0` `offline_perpetual` rows intentionally preserves empirical honesty rather than distorting cloud products to hit synthetic cell symmetry.

### Stratified Composition by Sub-Domain, Release Decade & Era × Revocability

| Sub-Domain Batch (`6 × 20`) | Products | `active` | `acquired` | `zombie` | `sunset` | `failed_bankrupt` | Representative Landmarks |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| B1: Enterprise Cloud SaaS, Data & DevOps | 20 | 14 | 4 | 1 | 1 | 0 | `Salesforce`, `ServiceNow`, `Workday`, `Jira`, `Shopify`, `Snowflake`, `Datadog`, `MongoDB`, `HashiCorp`, `Heroku`, `Parse` |
| B2: Collaboration, Productivity & B2B Failures | 20 | 9 | 1 | 2 | 4 | 4 | `Zoom`, `Slack`, `Notion`, `Stripe`, `Intercom Fin`, `Basecamp`, `Chegg`, `Evernote`, `Skype`, `Hopin`, `Fast`, `Convoy`, `Olive AI`, `Bench` |
| B3: Web 1.0/2.0 Consumer Cloud & Sunsets | 20 | 2 | 0 | 3 | 12 | 3 | `GeoCities`, `AltaVista`, `Napster`, `Google Reader/Wave/+/Inbox/Hangouts`, `Pocket`, `Mint`, `Skiff`, `Grooveshark`, `Rdio`, `Netflix`, `Reddit` |
| B4: Mobile App Store Winners & Mortality | 20 | 9 | 3 | 2 | 4 | 2 | `Duolingo`, `WhatsApp`, `Instagram`, `X/Twitter`, `Spotify`, `Uber`, `TikTok`, `Clubhouse`, `Vine`, `Periscope`, `Dark Sky`, `Quibi`, `Bird` |
| B5: GenAI Catalyst (`2021–2022`) & Active/Acq AI | 20 | 18 | 2 | 0 | 0 | 0 | `ChatGPT`, `Claude`, `Perplexity`, `Midjourney`, `Runway`, `ElevenLabs`, `Suno`, `NotebookLM`, `Grok`, `DeepSeek`, `Operator`, `Harvey`, `Sierra`, `Devin`, `v0`, `Lovable`, `Bolt.new`, `Replit Agent`, `Casetext`, `MosaicML` |
| B6: AI-Era Bankruptcies, Acquihires & Zombies | 20 | 0 | 2 | 6 | 7 | 5 | `Character.AI`, `Builder.ai`, `Synapse`, `Forward`, `Tally`, `Humane Ai Pin`, `Artifact`, `Tome`, `Neeva`, `Galactica`, `Inflection Pi`, `Adept ACT-1`, `Jasper`, `Copy.ai`, `DreamStudio`, `Rabbit R1`, `Lensa`, `C3.ai` |

| Release Decade | Total | `active` | `acquired` | `zombie` | `sunset` | `failed_bankrupt` | `cloud_revocable` | `drm_tethered` |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `1990s` | 4 | 1 | 0 | 0 | 2 | 1 | 4 | 0 |
| `2000s` | 36 | 16 | 5 | 7 | 7 | 1 | 35 | 1 |
| `2010s` | 45 | 17 | 3 | 2 | 13 | 10 | 42 | 3 |
| `2020s` | 35 | 18 | 4 | 5 | 6 | 2 | 35 | 0 |

| `era_class` (Uniform `>= 2023` Boundary) | `cloud_revocable` | `drm_tethered` | `offline_perpetual` | Total |
| :--- | ---: | ---: | ---: | ---: |
| `pre_ai` (`exit <= 2022`) | 21 | 0 | 0 | **21** |
| `spanning` | 76 | 4 | 0 | **80** |
| `ai_era` (`release >= 2023`) | 19 | 0 | 0 | **19** |
| **All Cohort 2** | **116 (96.7%)** | **4 (3.3%)** | **0 (0.0%)** | **120** |

*Late-2022 GenAI catalyst sensitivity (`is_ai_native_2022_plus_flag = 1` in upgraded View `#78`)*: all Phase 10 tables keep the uniform calendar-year `era_class` boundary (`release_year >= 2023 ⇒ ai_era`). Tagging the `9` late-2022 generative-AI launches (`ChatGPT`, `Perplexity`, `Midjourney`, `Harvey`, `Character.AI`, `Tome`, `Adept ACT-1`, `Stability DreamStudio` [`spanning`] plus `Meta Galactica` [`pre_ai`, 3-day Nov 2022 shutdown]) with `ai_native_agent` yields **`28` total `2022–2025` AI-native products**, of which **`10/28` (`35.7%`) are already non-active** (`4 sunset`, `3 acquired`, `2 zombie`, `1 failed_bankrupt`) inside just `1–4` years. Within strictly `2023–2025` `ai_era` launches (`n = 19`), `5/19` (`26.3%`) are already non-active (`2 acquired`, `2 sunset`, `1 zombie`).

---

## 2. Three Cloud, Mobile & AI-Era Mortality Mechanisms

1. **Platform-Owner Sunsets, M&A Absorptions & Unilateral Revocability**: Unlike boxed desktop software that continues booting after vendor exit, `cloud_revocable` products terminate instantaneously on server shutdown. `Google Reader` (`2013`), `Google Wave` (`2012`), `Google+` (`2019`), `Inbox by Gmail` (`2019`), `Google Hangouts` (`2022`), `Google Podcasts` (`2024`), `Parse` (`2017`), `Wunderlist` (`2020`), `Sunrise` (`2016`), `Vine` (`2017`), `Periscope` (`2021`), `Houseparty` (`2021`), `Dark Sky` (`2023`), `Intuit Mint` (`2024`), `Skiff` (`2024`, shut down six months after Notion acquisition), `Skype` (`2025`), and `Pocket` (`2025`) exemplify Eisenmann, Parker & Van Alstyne (`2011`) platform envelopment and Wen & Zhu (`2019`) complementor displacement.
2. **ZIRP Unit-Economics & Cloud-Fintech Insolvencies (`2020–2025`)**: Cheap zero-rate capital financed negative-gross-margin software-wrapped logistics, hardware, and lending businesses that collapsed once rates rose in `2022–2024`. Legal insolvencies and liquidations hit `Quibi` (`2020`, USD `1.75B` in 6 months), `Fast Checkout` (`2022`, ~USD `120M` burned), `Convoy` (`2023`), `Olive AI` (`2023`), `Bird Global` (`2023` Ch. 11), `Synapse Financial` (`2024` Ch. 11, freezing over `100,000` end-user fintech accounts), `Tally` (`2024`), `Forward CarePods` (`2024`, over USD `400M` spent), `Bench Accounting` (`Dec 2024`), and `Builder.ai` (`May 2025` insolvency amid revenue-overstatement and human-behind-AI allegations).
3. **`2022–2026+` AI Thin-Wrapper Commoditization, Cloud-Hardware Bricking & Reverse-Acquihire Hollow-Outs**: Foundation-model bundling compressed single-purpose wrappers within months rather than decades. `Meta Galactica` exited in 3 days (`2022`), `Neeva` shut down consumer search (`2023`), `Artifact` shut down under 1 year (`2024`), `Tome` shuttered its viral deck product (`2025`), and `Humane Ai Pin` bricked sold USD `699` devices upon server shutdown following the USD `116M` HP asset sale (`Feb 2025`). Meanwhile, frontier hyperscaler licensing/reverse-acquihires hollowed out `Inflection Pi` (Microsoft USD `650M`, `Mar 2024`), `Adept ACT-1` (Amazon, `Jun 2024`), and `Character.AI` (Google USD `2.7B`, `2024`, followed by `Oct 2026` Ch. 11 restructuring matching `P4.17`). `Jasper`, `Copy.ai`, `Chegg`, `Lensa AI`, `Stability DreamStudio`, `Rabbit R1`, and `C3.ai` exhibit classic compressed-wrapper or profitability-stall `zombie` trajectories.

---

## 3. Monetization Shifts, License Defense & the Seat-to-Usage/Outcome Transition

Across Cohort 2, **`58/120` (`48.3%`) changed monetization model**, **`21/120` (`17.5%`) changed distribution model**, and **`36/120` (`30.0%`) carry a dated `pricing_shift_year`**:

- **Collapse of Free/Freemium Subsidies & Surge in Usage Metering**: `freemium_or_open_core` fell from **`38/120` (`31.7%`) at launch to `8/120` (`6.7%`) currently (`-25.0 pp`)**, while `seat_subscription` expanded **`31 → 49` (`+15.0 pp`)** and `usage_or_credit_consumption` surged **`3.5×` from `8 → 28` (`6.7% → 23.3%`)** — directly reflecting positive marginal GPU inference cost per prompt/agent turn (`Ma & Seidmann 2015`; `Armbrust et al. 2010`).
- **Direct `seat_subscription → usage_or_credit_consumption | outcome_based` Pivots (`n = 8`, `seat_to_usage_or_outcome_flag = 1`)**: `Salesforce Agentforce` (`2024`), `Zendesk` (`2024`, automated resolutions), `New Relic` (`2020`), `Intercom Fin` (`2023`, USD `0.99`/resolution), `Cognition Devin` (`2025`, USD `500`/mo seat to ACU pay-as-you-go), `Replit Agent` (`2025`), `Builder.ai`, and `C3.ai` (`2022`). Three products now anchor pure **`outcome_based`** monetization: `Intercom Fin`, `Zendesk`, and `Sierra` (native `2024` launch).
- **Cloud Forced Migrations & Open-Core Relicensing Defense**: `Atlassian Jira` (`Feb 2024` Server EOL) and `Splunk` (`2019` term/workload shift) pushed self-hosted enterprise bases toward recurring cloud contracts; `MongoDB` (`2018` SSPL) and `HashiCorp Terraform` (`2023` BSL 1.1, triggering the `OpenTofu` fork prior to IBM's USD `6.4B` buyout) defended cloud margins against hyperscaler managed-service competition. API repricing (`Reddit 2023`, `Twitter/X 2023`), free-tier termination (`Heroku 2022`, `Evernote 2023`, `Slack 2022` 90-day history cap, `Midjourney 2023`), and flat-rate counter-models (`37signals Basecamp 2023`) illustrate opposing pricing equilibria bridging `P10.06` and `P11.01–P11.02`.

---

## 4. Steelmanned Counter-Evidence & Measurement Caveats

1. **Cheap Experimentation & Option Value (`Ewens, Nanda & Rhodes-Kropf 2018`; `Kerr, Nanda & Rhodes-Kropf 2014`)**: Lower cloud deployment costs deliberately increased "spray-and-pray" startup experimentation; elevated early failure counts partially reflect efficient capital reallocation on fast-resolving options rather than pure systemic dysfunction.
2. **Real Welfare Gains of Cloud & Mobile SaaS (`Armbrust et al. 2010`; `Goldfarb & Tucker 2019`; `Ghose & Han 2014`)**: Zero-install browser delivery, instant CVE security patching, real-time multiplayer collaboration (`Notion`, `Slack`, `Zoom`, `Canva`), mobile distribution reach, and elastic compute scaling create large genuine consumer and enterprise surplus unattainable on offline floppies or isolated perpetual binaries.
3. **Heavy Right-Censoring of `2022–2025` AI Cohorts**: AI-era launches (`1–4` observed years) cannot be directly pooled against `1990s–2000s` web cohorts (`17–32` observed years). That `10/28` (`35.7%`) `2022–2025` AI-native apps are already non-active may reflect extreme early shakeout *or* heightened press visibility of dramatic acquihires (`Inflection`, `Adept`, `Casetext`). Formal Kaplan-Meier hazard estimation waits for `P10.09`.
4. **Notability Selection Bias & Legal Boundary Hygiene**: Curated landmark cohorts over-index prominent wins and headline failures relative to unarchived micro-SaaS products; Cohort 2 status shares (`43.3%` active) are **not** population startup survival rates. `failed_bankrupt` is strictly restricted to documented insolvencies/Ch. 11/liquidations (`14`), excluding voluntary shutdowns and strategic product sunsets.

---

## 5. Academic Notice, Handoff & Key Primary Sources (`src-p1004-*`)

- **Non-Investment-Advice Notice**: All public SaaS, mobile, fintech, and AI startup survival, SEC CIK, and pricing-pivot data herein are strictly academic economic research — never investment advice.
- **Completed Ring 2C Links & Phase 11 Handoff**: See [Ring 2C Master Index](./README.md) and [Entity Catalog](./product-cohort-and-ownership-events-catalog.md). `P10.05` ([games-drm-and-local-first-cohort.md](./games-drm-and-local-first-cohort.md), `296` total across `4` segments), `P10.06` ([monetization-and-subscription-transitions.md](./monetization-and-subscription-transitions.md)), `P10.07` ([digital-ownership-revocation-and-law.md](./digital-ownership-revocation-and-law.md)), `P10.09` ([software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md)), and `P10.10` ([historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md)) are complete; `P11.01` consumes the registered `SEC EDGAR` CIKs. Both linked Paper XII mechanisms were promoted strictly to **`partially_observed`** in Wave 3 (awaiting Phase 11 for `empirically_observed`).
- **OpenAlex `CC0-1.0` Scholarly Corpus (`15/15` OpenAlex-cited works, `28,107` cumulative cites — incl. Wave 2 live `Galactica` `src-p1004-galactica-arxiv-2022` / `W4320005767` `+1,577`)**: `Armbrust et al. 2010` (`W2114296561`, `13,476`), `Goldfarb & Tucker 2019` (`W4252846263`, `4,048`), `Gawer 2014` (`W2052419127`, `2,759`), `Galactica / Taylor et al. 2022` (`W4320005767`, `1,577`), `Eisenmann et al. 2011` (`W4252733663`, `1,353`), `Kerr et al. 2014` (`W2400126264`, `1,001`), `Gawer 2020` (`W3121925802`, `953`), `Kapoor & Agarwal 2017` (`W2608822558`, `589`), `Cusumano 2010` (`W2068523666`, `583`), `Ghose & Han 2014` (`W2135785147`, `488`), `Ewens et al. 2018` (`W3121236930`, `436`), `Wen & Zhu 2019` (`W2951692784`, `425`), `Niculescu & Wu 2014` (`W3123695987`, `202`), `Fan et al. 2008` (`W2008602425`, `152`), `Ma & Seidmann 2015` (`W607774195`, `65`).
- **SEC EDGAR (`38` CIKs, `Public-Domain`), Official/arXiv/Wayback Notices (`50`) & Wikipedia MediaWiki API (`6` batches, `108` canonical titles, `CC-BY-SA-4.0`)**: SHA-256 hashes and canonical URLs stored canonically in `data/observations/sources.jsonl` (`src-p1004-*`).
