# Implementation Plan — `P11.06` (Build & Score the `2026–2031` Post-AI Digital Product, Distribution & Business-Model Archetype Matrix)

## Goal Description
Build zero-auth Adapter `#87` (`packages/pipeline/src/adapters/post-ai-archetypes.ts`) emitting **`9` evidence-anchored `post_ai_archetypes` rows** (`1:1` across all `9` `PostAiArchetypeClassSchema` classes, including `thin_ai_wrapper_crud_control` as the strictly dominated negative control, lifting populated canonical tables `64/67 -> 65/67` and Parquet exports `64 -> 65`) and **`67` live-verified, `HTTP 200`, SHA-256-hashed, non-bare-root, zero-collision `src-p1106-*` `metadata_only` primary sources** (`3` SEC EDGAR FY2025 `10-K` filings + `31` primary institutional, regulatory, architecture, pricing, and strategy documents + `33` direct OpenAlex `CC0-1.0` peer-reviewed works `1961–2023` = `292,204` cumulative live citations, mean `8,854.7`; `sources: 3,957 -> 4,024`, `dup_urls === 4` exact). Add SQLite **View `#84 v_post_ai_archetypes`** (`83 -> 84` SQL / `84 -> 85` JSON exports, zero hardcoded composite grand mean: `pooledArchetypeScore: null`, surfacing `code_insulation_1_5 = 6 - code_commoditization_exposure_1_5` and live `software_product_cohort` survival counts across `54` unique balanced analogs with `>= 1` non-survivor per archetype), Validator **Pass `4ci`** (`6` guards + negative tests), 9-section dossier `content/software/post-ai-product-archetype-matrix.md`, and Paper XII Finding `#116` (`115 -> 116`). Strictly academic economic research — never financial or investment advice.

## Locked Decisions From `grill.md`
- **`P11.06-Q1` (Schema reuse, populated tables `64/67 -> 65/67`, View `#84` & `mechanisms.yaml` preservation)**: Reuse `.strict()` `PostAiProductArchetypeSchema` and `DATASET_MANIFEST === 67` without schema mutation; populate `data/software/post-ai-archetypes.yaml` (`0 -> 9` rows, Parquet `64 -> 65`); add SQLite **View `#84 v_post_ai_archetypes`** in `packages/cli/src/db-builder.ts` (`83 -> 84` SQL / `84 -> 85` JSON exports; updating `pipeline.test.ts:147` `84 -> 85` with View `#84` assertions) exposing `code_insulation_1_5 = (6 - code_commoditization_exposure_1_5)`, live `software_product_cohort` analog survival counts (`analog_count`, `active_or_acquired_analog_count`, `non_survivor_analog_count`, `offline_perpetual_analog_count`), `linked_ring_count`, `linked_blocker_count`, `source_count`, and zero hardcoded composite grand mean (`pooledArchetypeScore: null`); keep `orgs.yaml` (`575`), `saas_market_panel` (`679`), `software_supply_series` (`1,204`), `software_product_cohort` (`296`), and `data/synthesis/mechanisms.yaml` (`10`, both Ring 2C->2D loops at `partially_observed`, verified backward-safe under `Pass 4cc` & `phase10-inventory.ts`) byte-untouched until `P11.08` / Phase 11 Wave 3.
- **`P11.06-Q2` (Zero-auth Adapter `#87`, `67` zero-collision `src-p1106-*` sources & `providers.yaml` `#88`)**: Register `providers.yaml` `#88` (`post-ai-archetypes-sources`, `87 -> 88`, preserve YAML comments) and build zero-auth Adapter `#87` (`packages/pipeline/src/adapters/post-ai-archetypes.ts`, `id: 'post-ai-archetypes'`, `providerId: 'post-ai-archetypes-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: []`, `ADAPTER_REGISTRY: 86 -> 87`, `p1106-` cache slugs under `.cache/raw/post-ai-archetypes/<YYYY-MM-DD>/`, `1` `paper_11` PRISMA log `198 -> 199`, `0` `orgs.yaml` edits, `0`-diff offline replay) emitting `9` archetypes + `67` HTTP-`200` SHA-256 zero-collision `src-p1106-*` `metadata_only` sources (`3` SEC FY2025 `10-K`s + `31` primary docs + `33` OA `CC0-1.0` works = `292,204` cites; `sources: 3,957 -> 4,024`, `dup_urls === 4` exact, `local_path: null` pending Wave 2 `phase11-cards.ts`), mechanically banning WAF-`403` `servicenow.com`, `823B` `airbnb.com/aircover`, bare-root `investors.adyen.com/`, SI-rebranded FDA AI/ML list, wrong FR `2024-21208.json`, `4` wrong-paper DOIs, `6` dead 404s, and all `35` canonical duplicates.
- **`P11.06-Q3` (Calibrated `1–5` rubric, polarity inversion & zero scalar pooling)**: Ground every `1–5` score in live SQLite baselines across `P5.08`, `P8.05`, `P9.05`, `P10.09`, and `P11.01`–`P11.05`; surface `code_insulation_1_5 = (6 - code_commoditization_exposure_1_5)` in View `#84`; enforce `pooledArchetypeScore: null` (deferring weight-vector sensitivity rankings to `P11.08` and `Lens 13`); span all `3/3` `target_horizon_window` values (`5` in `2026_2028`, `3` in `2028_2031`, `1` in `2030_2035`); preserve genuine moat-vs-sovereignty trade-offs with `thin_ai_wrapper_crud_control` (`is_negative_control: true`, `[5, 1, 1, 1]`) strictly dominated.
- **`P11.06-Q4` (Anti-survivorship `54` cohort analogs, `12/13` blockers, counter-evidence & falsification)**: Link `54` unique verified `software_product_cohort` IDs (`6` per archetype across all `4` segments, `0` duplicates, `>= 1` non-survivor per row incl. `stackblitz-bolt-new` active peer in the control), `12/13` canonical blockers, and `10` distinct rings (`1A`, `1B`, `2`, `2B`, `2C`, `2D`, `3`, `3C`, `3D`, `4`), with mandatory `steelmanned_failure_mode`, `bull_confirmation_trigger`, `bear_falsification_trigger`, `6` counter-evidence pillars, and strict academic non-investment-advice framing.
- **`P11.06-Q5` (Validator Pass `4ci`, Finding `#116` & downstream handoffs)**: Ship atomically in Tick 2: Pass `4ci` (`6` guards + negative tests + View `#84` assertion at `viewsWritten.length === 85`), 9-section dossier `content/software/post-ai-product-archetype-matrix.md` (`>= 7,500` bytes), Paper XII Finding `#116` (`cross_ring_paradox`, `E4_EMPIRICAL_FORENSIC`, strictly `67/67` `src-p1106-*` isolated, `115 -> 116`), `mechanisms.yaml` untouched at `partially_observed`, handoffs to `P11.07`–`P11.09`, `P12.12`, and `Lens 13`, and updates to `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P11.06 [x]`).

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Anti-Survivorship (Rings 2C–2D)**: Strictly academic economic and technical systems research — never investment advice, price targets, buy/sell/hold language, or portfolio guidance. Every single archetype pairs surviving (`active`/`acquired`) analogs with `>= 1` non-survivor (`failed_bankrupt`, `sunset`, or `zombie`).
  - **Zero WAF / Auth / Anti-Bot Bypass**: Strictly ban `servicenow.com/platform/now-platform.html` (`HTTP 403` Akamai Access Denied).
  - **Zero Synthetic Hashes / Bare-Root URLs / Stubs / Duplicate URLs**: Every `src-p1106-*` source requires HTTP-`200`, lowercase 64-hex SHA-256, `new URL(url).pathname !== '/'`, `0` collisions against all `3,957` canonical sources (`dup_urls === 4` exact), and `local_path: null` pending Phase 11 Wave 2 `phase11-cards.ts`.
  - **Zero Scalar Pooling & Append-Only Immutability**: `pooledArchetypeScore: null`; zero mutations to `orgs.yaml`, `saas_market_panel`, `software_supply_series`, `software_product_cohort`, or `mechanisms.yaml`.
  - **Backward Safety Verified**: `validator.ts:23186` (Pass `4cc`) and `phase10-inventory.ts:912` treat `ring2dPopulated = saas_market_panel.length > 0 && post_ai_archetypes.length > 0` as accepting `partially_observed` OR `empirically_observed` on both Ring 2C->2D mechanisms, so keeping `mechanisms.yaml` at `partially_observed` leaves Pass `4cc` and `inventory:phase10` (`0 / 6,488` `unfilled_gap`) green.
- **Verified `2026-12-30/31` Upstream Quirks**:
  - **SEC EDGAR HTML Streaming**: Fetch Reddit (`000171344526000022/rddt-20251231.htm`), Airbnb (`000155972026000004/abnb-20251231.htm`), and Shopify (`000159480526000007/shop-20251231.htm`) FY2025 `10-K` HTMLs sequentially (`350ms/1-concurrent`) **without `Range` headers** to avoid Bun gzip `ZlibError`.
  - **OpenAlex Direct-ID Pacing**: Query direct `/works/W<id>` (`250ms/1-concurrent`); `?search=` triggers immediate `HTTP 429` bursts.
  - **Banned WAF-`403` / Stub / Bare-Root / Rebranded / Wrong-FR URLs**:
    - `https://www.servicenow.com/platform/now-platform.html` (`403` Access Denied)
    - `https://www.airbnb.com/aircover` (`823B` geo-redirect stub to `airbnb.ae`)
    - `https://investors.adyen.com/` (bare-root redirect `pathname === '/'`)
    - `https://www.fda.gov/medical-devices/super-intelligence-enabled-medical-devices/list-super-intelligence-enabled-medical-devices` (live SI-rebranded endpoint)
    - `https://www.federalregister.gov/api/v1/documents/2024-21208.json` (unrelated disaster-declaration notice, NOT Synapse/FDIC)
  - **Banned `6` Dead `404` / DNS-Failed URLs**: `sierra.ai/blog/outcomes-based-pricing`, `sierra.ai/product/agent-os`, `thomsonreuters.com/en/press-releases/2023/august/thomson-reuters-completes-acquisition-of-casetext`, `support.humane.com/hc/en-us/articles/34705202868621-Important-Notice-Changes-to-Your-Ai-Pin-Service` (`ENOTFOUND`), `bvp.com/atlas/roadmap-enterprise-ai`, `stories.strava.com/articles/strava-releases-11th-annual-year-in-sport-trend-report`.
  - **Banned `4` Wrong-Paper DOI Traps**: `10.2307/20032125` (*Lhasa: Streets with Memories*, NOT Pisano 2006), `10.1111/j.1467-6451.2010.00413.x` (lab buyer search, NOT Cabral-Hortaçsu eBay), `10.2202/1446-9022.1079` (interchange commentary, NOT Evans-Schmalensee 2005), `10.1287/isre.1040.0029` (IT quality model, NOT Sundararajan 2004).
  - **Excluded `35` Already-Canonical URLs**: `25` OpenAlex works (`W2172169275`, `W3125061297`, `W1993428784`, `W4252733663`, `W1900470919`, `W2152359509`, `W3021774595`, `W2112390372`, `W4252846263`, `W2920166258`, `W3122377642`, `W2912526551`, `W2590072204`, `W4293229472`, `W2095561982`, `W3124269743`, `W2033912020`, `W1516051863`, `W2169544344`, `W2017732813`, `W2070639717`, `W2117455041`, `W2015930340`, `W2056621186`, `W2129261459` — note exact canonical check in adapter/test; do not re-ingest any canonical URL) + `10` primary/SEC docs (`openhomefoundation.org/about/`, `blackmagicdesign.com/products/davinciresolve`, `postgresql.org/about/licence/`, `data.sec.gov/submissions/CIK0001713445.json`, `gog.com/en/about_gog`, `fin.ai/pricing`, `anthropic.com/news/claude-3-5-sonnet`, `anthropic.com/news/claude-3-7-sonnet`, redirected `veeva.com/products/crm-suite/`, redirected `hp.com/us-en/newsroom/press-releases/2025/hp-accelerates-ai-software-investments-to-transform-the-future-of-work.html`).
  - **Final Non-Redirected Canonical URL Note**: Verify exact final URL for `frbservices.org` (`fednow`) — we use `https://www.federalreserve.gov/paymentsystems/fednow_about.htm` directly (zero redirect). Use `https://sequoiacap.com/article/generative-ai-act-two` (final non-redirected URL).
- **YAML & Canonical Preservation**:
  - Preserve all YAML comments in `data/registries/providers.yaml` (`87 -> 88`). Zero edits to `data/registries/orgs.yaml` (`575`) or `data/synthesis/mechanisms.yaml` (`10`).

---

## Proposed Changes

### Component 1 — Adapter `#87`, `9` Archetypes, `67` `src-p1106-*` Sources, Registry Wiring & Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/post-ai-archetypes.ts`
- Export `createPostAiArchetypesAdapter`, `postAiArchetypesAdapter`, `POST_AI_ARCHETYPE_SPECS` (`9` rows), and `POST_AI_ARCHETYPE_SOURCES` (`67` rows) (`id: 'post-ai-archetypes'`, `providerId: 'post-ai-archetypes-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: []`).
- Reuse pure tested parsers `parseOpenAlexHistoryWork` & `extractPrimaryDocProof` (`software-cohort-desktop.ts`).
- Export pure deterministic helpers:
  - `parseFederalRegisterDocument(json)` — validates `document_number`, `title`, `publication_date`, and `agencies`; rejects `2024-21208` / disaster-declaration traps.
  - `parseSec10kGovernanceSignals(html)` — extracts filing period/entity header and risk/monetization/take-rate signal flags from Reddit, Airbnb, and Shopify FY2025 `10-K` HTMLs.
  - `parseArchetypePrimaryDocProof(html, spec)` — wraps `extractPrimaryDocProof` and rejects WAF-`403` `Access Denied`, `< 1,000B` geo-redirect stubs, and SI-rebranded FDA HTML.
  - `computeCodeInsulationScore(exposure1To5)` — returns `6 - exposure1To5` for integer `1..5` (throws otherwise).
  - `validateArchetypeMatrixInvariants(archetypes)` — verifies exact `9` rows covering `9/9` `PostAiArchetypeClassSchema` values, exactly `1` `is_negative_control: true` (`thin_ai_wrapper_crud_control`, `[5, 1, 1, 1]`), `3/3` horizons, `>= 6` unique analogs per archetype, and `>= 1` non-survivor analog per archetype.
- **Exact `9` `POST_AI_ARCHETYPE_SPECS` (`post_ai_archetypes`, `0 -> 9`, `pooledArchetypeScore: null`)**:
  *(Score tuple order: `[code_commoditization_exposure_1_5, non_code_moat_strength_1_5, ownership_backlash_resilience_1_5, distribution_cac_defensibility_1_5]`; inverted polarity `code_insulation_1_5 = 6 - exposure`.)*

  | # | `id` | `archetype_class` | `neg_ctrl` | `target_horizon_window` | `[exp, moat, own, cac]` (`insul`) | `evidence_tier` | `linked_rings` | `linked_blocker_ids` | `6` Balanced Cohort Analogs (`54` unique total) |
  | :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- | :--- |
  | 1 | `arch-outcome-priced-vertical-agent` | `outcome_priced_vertical_agent` | `false` | `2026_2028` | `[3, 3, 2, 3]` (`3`) | `E4_EMPIRICAL_FORENSIC` | `1A,2D,3C,4` | `blk/compounding-step-decay`, `blk/verification-gap`, `blk/adversarial-agentic-security`, `blk/liability-insurability-trust` | `sierra-cx-agent`, `intercom-fin`, `harvey-legal-ai`, `olive-ai-healthcare`, `bench-accounting`, `c3-ai-suite` |
  | 2 | `arch-local-first-sovereign-owned` | `local_first_sovereign_owned` | `false` | `2028_2031` | `[3, 3, 5, 4]` (`3`) | `E4_EMPIRICAL_FORENSIC` | `1A,2C,2D,3C` | `blk/liability-insurability-trust`, `blk/wave3-privacy-telemetry`, `blk/ood-algorithmic-novelty` | `obsidian-notes`, `ollama-local-llm`, `sqlite-db`, `zed-editor`, `skiff-privacy-suite`, `serif-affinity-designer` |
  | 3 | `arch-proprietary-data-system-of-record` | `proprietary_data_system_of_record` | `false` | `2026_2028` | `[2, 5, 2, 4]` (`4`) | `E4_EMPIRICAL_FORENSIC` | `1B,2D,3D,4` | `blk/static-data-exhaustion`, `blk/wave3-privacy-telemetry`, `blk/liability-insurability-trust` | `salesforce-crm`, `servicenow-platform`, `workday-hcm`, `sap-r2-s4hana`, `ashton-tate-dbase`, `evernote-notes` |
  | 4 | `arch-regulated-liability-verification` | `regulated_liability_verification` | `false` | `2028_2031` | `[1, 5, 3, 4]` (`5`) | `E3_LEGAL_REGULATORY_RECORD` | `2D,3,3D,4` | `blk/liability-insurability-trust`, `blk/verification-gap`, `blk/adversarial-agentic-security` | `okta-identity`, `docusign-esignature`, `cadence-virtuoso`, `splunk-enterprise`, `synapse-baas`, `forward-carepods` |
  | 5 | `arch-physical-hardware-coupled` | `physical_hardware_coupled` | `false` | `2030_2035` | `[1, 5, 3, 4]` (`5`) | `E5_STRUCTURAL_ESTIMATE` | `2,2B,2D,3,3C` | `blk/physical-wetlab-latency`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, `blk/capex-depreciation-patience` | `blackmagic-davinci-resolve`, `home-assistant-os`, `apple-macos`, `humane-ai-pin`, `rabbit-r1-os`, `bird-micromobility` |
  | 6 | `arch-open-core-protocol-runtime` | `open_core_protocol_runtime` | `false` | `2026_2028` | `[2, 4, 5, 4]` (`4`) | `E4_EMPIRICAL_FORENSIC` | `1A,2C,2D,3,3D` | `blk/capex-depreciation-patience`, `blk/adversarial-agentic-security`, `blk/verification-gap` | `gitlab-devops`, `mongodb-atlas`, `llama-cpp-runtime`, `valkey-db`, `rethinkdb-db`, `centos-linux` |
  | 7 | `arch-human-trust-curated-network` | `human_trust_curated_network` | `false` | `2028_2031` | `[2, 4, 3, 5]` (`4`) | `E4_EMPIRICAL_FORENSIC` | `1B,2C,2D,3C,3D` | `blk/static-data-exhaustion`, `blk/adversarial-agentic-security`, `blk/verification-gap` | `reddit-platform`, `strava-fitness`, `airbnb-platform`, `valve-steam`, `chegg-study`, `clubhouse-audio` |
  | 8 | `arch-embedded-transaction-rail` | `embedded_transaction_rail` | `false` | `2026_2028` | `[1, 5, 2, 5]` (`5`) | `E4_EMPIRICAL_FORENSIC` | `2,2D,3D,4` | `blk/liability-insurability-trust`, `blk/macro-demand-fiscal-shock`, `blk/adversarial-agentic-security` | `stripe-payments`, `shopify-commerce`, `uber-mobility`, `fast-checkout`, `convoy-freight`, `groupon-deals` |
  | 9 | `arch-thin-ai-wrapper-crud-control` | `thin_ai_wrapper_crud_control` | `true` | `2026_2028` | `[5, 1, 1, 1]` (`1`) | `E4_EMPIRICAL_FORENSIC` | `1A,1B,2C,2D` | `blk/static-data-exhaustion`, `blk/compounding-step-decay`, `blk/capex-depreciation-patience` | `jasper-ai`, `copy-ai`, `tome-ai-decks`, `builder-ai-studio`, `kite-ai-autocomplete`, `stackblitz-bolt-new` |

  - Author concrete, empirically grounded `distribution_channel`, `monetization_and_ownership_model`, `steelmanned_failure_mode`, `bull_confirmation_trigger`, `bear_falsification_trigger`, and `source_ids` (subset of `src-p1106-*` whose union covers `100%` of the `67` `src-p1106-*` sources) for every archetype.

- **Exact `67` Live-Verified `HTTP 200` Zero-Collision `src-p1106-*` Sources (`p1106-` cache slugs under `.cache/raw/post-ai-archetypes/<YYYY-MM-DD>/`)**:
  - **`3` SEC EDGAR FY2025 `10-K` Filings (`Public-Domain`, paced `350ms/1-concurrent`, NO `Range` headers)**:
    1. `src-p1106-sec-reddit-10k-fy2025` — `https://www.sec.gov/Archives/edgar/data/1713445/000171344526000022/rddt-20251231.htm`
    2. `src-p1106-sec-airbnb-10k-fy2025` — `https://www.sec.gov/Archives/edgar/data/1559720/000155972026000004/abnb-20251231.htm`
    3. `src-p1106-sec-shopify-10k-fy2025` — `https://www.sec.gov/Archives/edgar/data/1594805/000159480526000007/shop-20251231.htm`
  - **`31` Primary Institutional, Regulatory, Architecture & Strategy Docs (`Public-Fact-Metadata` / agency `Public-Domain`)**:
    4. `src-p1106-sierra-about` — `https://sierra.ai/about`
    5. `src-p1106-sierra-customers` — `https://sierra.ai/customers`
    6. `src-p1106-harvey-company` — `https://www.harvey.ai/company`
    7. `src-p1106-harvey-security` — `https://www.harvey.ai/security`
    8. `src-p1106-home-assistant-install` — `https://www.home-assistant.io/installation/`
    9. `src-p1106-zed-about` — `https://zed.dev/about`
    10. `src-p1106-syncthing-security` — `https://syncthing.net/security/`
    11. `src-p1106-snowflake-architecture` — `https://docs.snowflake.com/en/user-guide/intro-key-concepts`
    12. `src-p1106-palantir-foundry` — `https://www.palantir.com/platforms/foundry/`
    13. `src-p1106-fr-tprm-2023` — `https://www.federalregister.gov/api/v1/documents/2023-12340.json`
    14. `src-p1106-fr-baas-rfi-2024` — `https://www.federalregister.gov/api/v1/documents/2024-16838.json`
    15. `src-p1106-ec-ai-act-policy` — `https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai`
    16. `src-p1106-fda-samd-pccp` — `https://www.fda.gov/regulatory-information/search-fda-guidance-documents/marketing-submission-recommendations-predetermined-change-control-plan-artificial-intelligence`
    17. `src-p1106-pci-ssc-about` — `https://www.pcisecuritystandards.org/about_us/`
    18. `src-p1106-apple-silicon-dev` — `https://developer.apple.com/documentation/apple-silicon`
    19. `src-p1106-blackmagic-resolve-studio` — `https://www.blackmagicdesign.com/products/davinciresolve/studio`
    20. `src-p1106-cncf-about` — `https://www.cncf.io/about/who-we-are/`
    21. `src-p1106-linux-foundation-about` — `https://www.linuxfoundation.org/about`
    22. `src-p1106-mcp-spec-2025` — `https://modelcontextprotocol.io/specification/2025-03-26`
    23. `src-p1106-reddit-data-api-wiki` — `https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki`
    24. `src-p1106-wikimedia-ai-humans-first` — `https://wikimediafoundation.org/news/2025/04/30/our-new-ai-strategy-puts-wikipedias-humans-first/`
    25. `src-p1106-steamworks-pricing` — `https://partner.steamgames.com/doc/store/pricing`
    26. `src-p1106-stripe-connect-docs` — `https://docs.stripe.com/connect`
    27. `src-p1106-stripe-billing-usage` — `https://docs.stripe.com/billing/subscriptions/usage-based`
    28. `src-p1106-fed-fednow-about` — `https://www.federalreserve.gov/paymentsystems/fednow_about.htm`
    29. `src-p1106-shopify-payments-docs` — `https://help.shopify.com/en/manual/payments/shopify-payments`
    30. `src-p1106-openai-gpts-intro` — `https://openai.com/index/introducing-gpts/`
    31. `src-p1106-openai-canvas-intro` — `https://openai.com/index/introducing-canvas/`
    32. `src-p1106-github-copilot-agent` — `https://blog.github.com/news-insights/product-news/github-copilot-the-agent-awakens/`
    33. `src-p1106-sequoia-act-two` — `https://sequoiacap.com/article/generative-ai-act-two`
    34. `src-p1106-a16z-platform-moats` — `https://a16z.com/who-owns-the-generative-ai-platform/`
  - **`33` Direct OpenAlex `CC0-1.0` Scholarly Works (`1961–2023`, `292,204` live cites, mean `8,854.7`, paced `250ms/1-concurrent`)**:
    35. `src-p1106-oa-barney-1991` (`W3124536214`, `10.1177/014920639101700108`, `95,878`)
    36. `src-p1106-oa-teece-2007` (`W2169667133`, `10.1002/smj.640`, `28,107`)
    37. `src-p1106-oa-teece-2010` (`W2140699752`, `10.1016/j.lrp.2009.07.003`, `13,761`)
    38. `src-p1106-oa-baldwin-clark-2000` (`W1540343830`, `10.7551/mitpress/2366.001.0001`, `4,642`)
    39. `src-p1106-oa-chesbrough-2010` (`W2132789787`, `10.1016/j.lrp.2009.07.010`, `6,043`)
    40. `src-p1106-oa-dierickx-cool-1989` (`W2101946146`, `10.1287/mnsc.35.12.1504`, `10,798`)
    41. `src-p1106-oa-jacobides-2006` (`W3121606624`, `10.1016/j.respol.2006.09.005`, `1,150`)
    42. `src-p1106-oa-holmstrom-1979` (`W1485535210`, `10.2307/3003320`, `10,321`)
    43. `src-p1106-oa-eisenhardt-1989` (`W2095299437`, `10.2307/258191`, `22,054`)
    44. `src-p1106-oa-lambrecht-skiera-2006` (`W2111073395`, `10.1509/jmkr.43.2.212`, `481`)
    45. `src-p1106-oa-bajari-2019` (`W2786938815`, `10.1257/pandp.20191000`, `265`)
    46. `src-p1106-oa-tucker-2019` (`W2913109026`, `10.1007/s11151-019-09693-7`, `119`)
    47. `src-p1106-oa-dranove-jin-2010` (`W2050999170`, `10.1257/jel.48.4.935`, `963`)
    48. `src-p1106-oa-aghion-bergeaud-vanreenen-2023` (`W3126060201`, `10.1257/aer.20210107`, `348`)
    49. `src-p1106-oa-goldfarb-2023` (`W4306253911`, `10.1016/j.respol.2022.104653`, `324`)
    50. `src-p1106-oa-economides-1996` (`W3021750248`, `10.1016/0167-7187(96)01015-6`, `1,958`)
    51. `src-p1106-oa-akerlof-1970` (`W2156109180`, `10.2307/1879431`, `34,710`)
    52. `src-p1106-oa-shapiro-1983` (`W2069630233`, `10.2307/1881782`, `3,080`)
    53. `src-p1106-oa-spence-1973` (`W2115747715`, `10.2307/1882010`, `32,192`)
    54. `src-p1106-oa-resnick-2000` (`W2337430557`, `10.1145/355112.355122`, `2,677`)
    55. `src-p1106-oa-tadelis-2016` (`W2517839752`, `10.1146/annurev-economics-080315-015325`, `706`)
    56. `src-p1106-oa-cabral-hortacsu-2010` (`W2127977814`, `10.1111/j.1467-6451.2010.00405.x`, `630`)
    57. `src-p1106-oa-luca-2011` (`W2128383499`, `10.2139/ssrn.1928601`, `714`)
    58. `src-p1106-oa-einav-2016` (`W2144931085`, `10.1146/annurev-economics-080315-015334`, `752`)
    59. `src-p1106-oa-rysman-2009` (`W1982461819`, `10.1257/jep.23.3.125`, `1,752`)
    60. `src-p1106-oa-rochet-tirole-2002` (`W2025987251`, `10.2307/3087474`, `781`)
    61. `src-p1106-oa-varian-2010` (`W2014906121`, `10.1257/aer.100.2.1`, `441`)
    62. `src-p1106-oa-philippon-2015` (`W3122610594`, `10.1257/aer.20120578`, `640`)
    63. `src-p1106-oa-berg-fuster-puri-2022` (`W4290931391`, `10.1146/annurev-financial-101521-112042`, `371`)
    64. `src-p1106-oa-fuster-2019` (`W2943908192`, `10.1093/rfs/hhz018`, `1,583`)
    65. `src-p1106-oa-stigler-1961` (`W2337394005`, `10.1086/258464`, `8,133`)
    66. `src-p1106-oa-bakos-1997` (`W2132159329`, `10.1287/mnsc.43.12.1676`, `2,804`)
    67. `src-p1106-oa-brynjolfsson-smith-2000` (`W2154555821`, `10.1287/mnsc.46.4.563.12061`, `3,026`)
- *(Populate exact live OpenAlex titles, authors, publication dates, and citation counts dynamically from live JSON.)*
- Output tables:
  - `post_ai_archetypes`: `9` rows (`0 -> 9`, populated tables `64/67 -> 65/67`, Parquet `64 -> 65`).
  - `sources`: `67` `src-p1106-*` `metadata_only` rows (`local_path: null` pending Wave 2 `phase11-cards.ts`; `3,957 -> 4,024`, `dup_urls === 4` exact).
  - `prisma_logs`: `1` `paper_11` `PrismaScreeningLog` (`198 -> 199`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Import, register, and re-export `postAiArchetypesAdapter` in `ADAPTER_REGISTRY` (`86 -> 87`; update comment `P2.02 - P11.06`).
- Add rate-limiter buckets in `DEFAULT_PROVIDER_LIMITS`:
  - `'post-ai-archetypes': { minIntervalMs: 250, maxConcurrent: 1 }`
  - `'post-ai-archetypes-sources': { minIntervalMs: 250, maxConcurrent: 1 }`
  - `'post-ai-archetypes-sec': { minIntervalMs: 350, maxConcurrent: 1 }`
  - `'post-ai-archetypes-oa': { minIntervalMs: 250, maxConcurrent: 1 }`

#### [NEW] `packages/pipeline/test/post-ai-archetypes.test.ts`
- Unit tests covering all pure parsers (`parseFederalRegisterDocument`, `parseSec10kGovernanceSignals`, `parseArchetypePrimaryDocProof`, `computeCodeInsulationScore`, `validateArchetypeMatrixInvariants`), exact `9`-archetype bijection, `1` negative control (`[5,1,1,1]`), `54` unique cohort analogs with `>= 1` non-survivor per row, `67/67` unique non-bare-root URLs, zero banned WAF/stub/FR/DOI URLs, and live `0`-diff `--offline --dry-run` replay.

### Component 2 — SQLite View `#84`, Validator Pass `4ci` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **View `#84 v_post_ai_archetypes`** (`83 -> 84` SQL / `84 -> 85` JSON exports) projecting all `post_ai_archetypes` columns plus:
  - `(6 - a.code_commoditization_exposure_1_5) AS code_insulation_1_5`
  - `json_array_length(a.linked_rings) AS linked_ring_count`
  - `json_array_length(a.linked_blocker_ids) AS linked_blocker_count`
  - `json_array_length(a.source_ids) AS source_count`
  - Live `json_each(a.empirical_analog_product_ids)` subqueries against `software_product_cohort` yielding `analog_count`, `active_or_acquired_analog_count`, `non_survivor_analog_count`, and `offline_perpetual_analog_count`
  - **NO** hardcoded scalar grand-mean column (`pooledArchetypeScore: null` deferred to `P11.08` & `Lens 13`).

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ci`** after Pass `4ch` with `6` mechanical guards:
  1. **`post_ai_archetypes` completeness, bijection & negative-control guard**: exactly `9` rows covering `9/9` distinct `PostAiArchetypeClassSchema` values, exactly `1` `is_negative_control === true` (`archetype_class === 'thin_ai_wrapper_crud_control'`), `3/3` `target_horizon_window` values covered, and negative control strictly dominated (`code_commoditization_exposure_1_5 === 5`, other 3 scores `=== 1`).
  2. **Anti-survivorship empirical analog & cross-ring blocker guard**: every archetype cites `>= 6` unique `empirical_analog_product_ids` in `software_product_cohort` including `>= 1` non-survivor (`failed_bankrupt`, `sunset`, or `zombie`), `>= 3` `linked_rings`, and `>= 3` `linked_blocker_ids` (union covering `>= 10` canonical blockers).
  3. **`src-p1106-*` provenance, domain breadth & banned-trap guard**: `>= 67` `src-p1106-*` sources (`>= 3` `src-p1106-sec-*`, `>= 33` `src-p1106-oa-*` `CC0-1.0`, `>= 31` primary docs) with valid lowercase 64-hex non-synthetic SHA-256, non-bare-root `canonical_url`, `0` duplicate URLs globally (`dup_urls === 4`), safe `storage_mode`, `100%` linkage across `post_ai_archetypes` & Finding `#116`, and mechanical rejection of `servicenow.com/platform/now-platform.html`, `airbnb.com/aircover`, `investors.adyen.com/`, `super-intelligence-enabled-medical-devices`, `2024-21208.json`, and all `4` caught wrong-paper DOIs.
  4. **Dossier completeness**: `content/software/post-ai-product-archetype-matrix.md` exists, `>= 7,500` bytes, declares `pooledArchetypeScore: null`, non-investment-advice disclaimer, references `v_post_ai_archetypes`, all `9` `archetype_class` names, polarity-inversion note `code_insulation_1_5 = 6 - code_commoditization_exposure_1_5`, `54` cohort analogs, all `7` prerequisites (`P5.08`, `P8.05`, `P9.05`, `P10.09`, `P11.03`, `P11.04`, `P11.05`), `6` counter-evidence pillars, and bidirectional falsification triggers.
  5. **Non-investment-advice & FAIR portability**: reject investment-advice phrases, local workstation `file://` URIs, bash `$` artifacts, `U+FFFD`, and control chars across `post_ai_archetypes`, `src-p1106-*`, dossier, and Finding `#116`.
  6. **Paper XII Finding `#116` isolation & hygiene**: `synthesis_findings` entry with `step_id === 'P11.06'`, `finding_kind === 'cross_ring_paradox'`, `evidence_tier === 'E4_EMPIRICAL_FORENSIC'`, `paper_ids` containing `'paper_11'` & `'paper_12'`, `source_ids` strictly non-empty `src-p1106-*` covering `100%` of `src-p1106-*`, plus non-empty `baseline_or_prior_refuted`, `counter_evidence_and_limits`, and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(85)` (was `84`).
- Add live assertions on `v_post_ai_archetypes.json` (`9` rows, `1` negative control, `code_insulation_1_5 = 6 - code_commoditization_exposure_1_5`, every row `analog_count >= 6` and `non_survivor_analog_count >= 1`).
- Add Pass `4ci` negative tests: missing archetype class, duplicate/missing negative control, survivor-only analogs, low `src-p1106-*` count, banned WAF/stub/FR/DOI trap, advice phrase, local URI, and Finding `#116` cross-adapter `source_ids` bleed.

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml` (`87 -> 88`, preserve all YAML comments)
- Append `post-ai-archetypes-sources` (`tier: A3`, `ring: "2D"`, `auth_mode: none`, `license_spdx: "CC0-1.0 / Public-Domain / Public-Fact-Metadata"`, `canonical_targets: ["post_ai_archetypes", "sources"]`, `refresh_cadence: quarterly`, caveats covering banned WAF-`403` ServiceNow, `823B` Airbnb geo-redirect stub, bare-root Adyen, SI-rebranded FDA AI/ML page, wrong FR `2024-21208.json`, `6` dead 404s, `4` wrong-paper DOIs, `35` excluded duplicates, SEC sequential no-`Range` rule, OpenAlex direct-ID pacing, and strictly academic non-investment-advice scope). Zero edits to `data/registries/orgs.yaml` (`575`).

#### [MODIFY] `data/software/post-ai-archetypes.yaml`, `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Populate strictly via `bun run sync post-ai-archetypes && bun run merge <run-id> --apply` (`post_ai_archetypes: 0 -> 9`, populated tables `64/67 -> 65/67`, Parquet `64 -> 65`, `sources: 3,957 -> 4,024`, `dup_urls === 4` exact, `prisma_logs: 198 -> 199`).

#### [NEW] `content/software/post-ai-product-archetype-matrix.md`
- 9-section SQLite-anchored dossier (`>= 7,500` bytes, academic non-investment-advice banner, `pooledArchetypeScore: null`):
  1. Executive Summary & Core Trade-Off (Moat/CAC Defensibility vs. Digital-Ownership Sovereignty; `pooledArchetypeScore: null`);
  2. Scoring Rubric, Polarity Inversion (`code_insulation_1_5 = 6 - code_commoditization_exposure_1_5`) & Cross-Ring Prerequisite Baselines (`P5.08`, `P8.05`, `P9.05`, `P10.09`, `P11.01`–`P11.05`);
  3. Full `9`-Archetype Comparison Matrix (`v_post_ai_archetypes`, `3/3` horizons, `12/13` blockers, `10` rings);
  4. Per-Archetype Deep-Dive Cards (`9` cards, each detailing distribution channel, monetization/ownership model, economic theory anchors, `6` balanced surviving + failed analogs [`54` unique], and steelmanned failure mode);
  5. Cross-Ring Coupled Bottleneck & Survival Reconciliation (`v_software_survival_panel`, `P10.09` exogenous `t=0` ownership vs. `P11.04` compliance/ERP moats vs. `P11.05` cloud reversion vs. `P5.08` physical lead times vs. `P8.05` cognitive bandwidth vs. `P9.05` Power-ESS);
  6. Six Steelmanned Counter-Evidence & Measurement-Limit Pillars (ordinal rubric subjectivity, platform-envelopment shocks, regulatory arbitrage / sudden compliance repeal, AI agent disintermediation of transaction rails, open-weight convergence eroding proprietary SoRs, and post-hoc analog labeling risk);
  7. Bidirectional `2027–2035` Falsification Matrix (`bull_confirmation_trigger` & `bear_falsification_trigger` for all `9` archetypes);
  8. Downstream Handoffs (`P11.07` `4–5` yr platform-timing framework, `P11.08` `bun run analyze:saas-apocalypse` weight-sensitivity ranking, `P11.09` pre-registered `2027–2035+` forecasts, `P12.12` Python econometrics, and `Lens 13` interactive weight sliders);
  9. Complete `67/67` `src-p1106-*` Provenance, SEC Filing & Scholarly Citation Appendix.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#116`** (`finding_id: 'find-post-ai-product-archetype-matrix-non-code-moat-vs-ownership-tradeoff-2026'`, `step_id: 'P11.06'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['2D', '2C', '2B', '3C', '3D', '1A']`, `paper_ids: ['paper_11', 'paper_10', 'paper_6', 'paper_8', 'paper_9', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, strictly `67/67` `src-p1106-*` isolated; `115 -> 116`). Keep `data/synthesis/mechanisms.yaml` untouched at `partially_observed`.
- Add `post-ai-archetypes-sources` attribution entry in `ATTRIBUTION.md`, document `P11.06` upstream quirks in `AGENTS.md` §6, and mark `P11.06` `[x]` in `ROADMAP.md` with date (`2026-12-31`) and empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT id, archetype_class, is_negative_control, target_horizon_window, code_commoditization_exposure_1_5, code_insulation_1_5, non_code_moat_strength_1_5, ownership_backlash_resilience_1_5, distribution_cac_defensibility_1_5, analog_count, active_or_acquired_analog_count, non_survivor_analog_count FROM v_post_ai_archetypes ORDER BY is_negative_control, id"` (expect `9` rows, `1` negative control `[5,1,1,1]`, every row `analog_count = 6` and `non_survivor_analog_count >= 1`)
   - `bun run query "SELECT COUNT(*) AS n_p1106 FROM sources WHERE source_id LIKE 'src-p1106-%'"` (expect `67`)
   - `bun run query "SELECT COUNT(*) AS total_sources, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"` (expect `4024`, `4`)
   - `bun run query "SELECT COUNT(*) AS prisma_n FROM prisma_logs; SELECT COUNT(*) AS findings_n FROM synthesis_findings; SELECT COUNT(*) AS arch_n FROM post_ai_archetypes"` (expect `199`, `116`, `9`)
   - `bun run query "SELECT source_id, length(content_sha256) AS sha_len, local_path FROM sources WHERE source_id LIKE 'src-p1106-%' AND (content_sha256 IS NULL OR length(content_sha256) != 64 OR local_path IS NOT NULL)"` (expect `0` rows)
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check non-survivor cohort outcomes in `v_post_ai_archetypes` directly against `software_product_cohort` (`olive-ai-healthcare`, `bench-accounting`, `skiff-privacy-suite`, `ashton-tate-dbase`, `synapse-baas`, `forward-carepods`, `humane-ai-pin`, `rabbit-r1-os`, `rethinkdb-db`, `centos-linux`, `chegg-study`, `clubhouse-audio`, `fast-checkout`, `convoy-freight`, `jasper-ai`, `copy-ai`, `tome-ai-decks`, `builder-ai-studio`, `kite-ai-autocomplete`).
   - Test platform-envelopment risk (`OpenAI GPTs`/`Canvas`, `GitHub Copilot Agent`) and AI-COGS cloud reversion (`P11.05`) directly against every high-scoring archetype so zero model is treated as unconditionally durable.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/post-ai-archetypes.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase10-inventory.test.ts`
   - `bun run sync post-ai-archetypes --offline --dry-run` (`0` diffs)
   - `bun run inventory:phase10` (`0 / 6,488` `unfilled_gap` non-regression)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P11.06): build and score 9-archetype 2026-2031 post-AI product matrix" --branch auto/phases-4-8 --mode implement --unit phase_11_step_06 --step P11.06 --json`
