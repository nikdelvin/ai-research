# Implementation Plan — `P10.06` (Audit Software Monetization & Perpetual-to-Subscription Switch Forensics (`1969–2026+`))

## Goal Description
Build and execute zero-auth **Adapter `#76`** (`packages/pipeline/src/adapters/software-monetization-forensics.ts`) to ingest **`63`** live-verified `HTTP 200`, non-colliding (`dup_urls = 4` exact), non-bare-root (`pathname !== '/'`), non-SPA-shell **`src-p1006-*` `metadata_only` `PrimarySource`s** (`sources: 3,271 → 3,334`, `local_path: null` deferred cleanly to Phase 10 Wave 2 `phase10-cards.ts`): **`32` DOI-locked OpenAlex `CC0-1.0` works** (`1972–2025`, **`21,465` cumulative live citations**, mean **`670.8`**, `>= '1900-01-01'` historical date floor), **`16` immutable historical `SEC EDGAR` `10-K`/`8-K` HTML filings** (`Public-Domain`, keeping `data.sec.gov/api/xbrl/companyfacts/` reserved cleanly for `P11.01`), and **`15` primary official, regulatory, and Wayback `id_` documents** (`0` WAF/Cloudflare bypasses, `0` SPA shells). Register `software-monetization-forensics-sources` in `data/registries/providers.yaml` (`77 → 78`, preserving YAML comments), emit **`1` `PrismaScreeningLog`** (`paper_id: 'paper_10'`, `185 → 186`), append **Validator Pass `4bx`** (`6` mechanical guards + negative tests in `packages/cli/test/pipeline.test.ts`), author the SQLite- and SEC-anchored 9-section dossier **`content/software/monetization-and-subscription-transitions.md`** (`>= 6,000` bytes), and append **Paper XII Finding `#106`** (`find-perpetual-to-subscription-fish-curves-revocability-ratchet-and-backlash-bounds-2026`, `finding_kind: 'cross_ring_paradox'`, `synthesis_findings: 105 → 106`, strictly citing all **`63/63` `src-p1006-*` IDs** with `0` cross-phase bleed). Keep `DATASET_MANIFEST.length === 67` (`62/67` populated), `packages/cli/src/db-builder.ts` (`78` SQL / `79` JSON views), `software_product_cohort` (`296`), `software_supply_series` (`1,004`), `orgs` (`559`), `policy_social_events`, `saas_market_panel` (`0`), and `data/synthesis/mechanisms.yaml` (`10`, both Ring 2C/2D mechanisms at `structural_hypothesis`) byte-untouched.

**`ROADMAP.md` Completion Gate**: Trace IBM 1969 software unbundling, physical boxed/CD perpetual keys, Adobe Creative Cloud (2013), Microsoft Office 365, Autodesk, Broadcom/VMware, and Unity runtime-fee backlash — steelmanning genuine cloud/subscription benefits (continuous patching, sync, lower upfront CapEx, collaborative editing).

---

## Locked Decisions From `grill.md`
- **`P10.06-Q1` (Scope Boundary, Locked 67-Table Manifest, View `#78` Preservation & Narrow vs. Broad Switch Reconciliation)**: Keep `DATASET_MANIFEST.length === 67` (`62/67` populated), `software_product_cohort` (`296`), `software_supply_series` (`1,004`), `orgs` (`559`, already containing `ibm`, `adobe`, `microsoft`, `autodesk`, `broadcom`, `vmware`, `unity-technologies`, `jetbrains`, `intuit`, `atlassian`, `sap`, `oracle`, `37signals`, `figma`, `sketch-bv`, `red-hat`, `docker-inc`, `redis-ltd`, `elastic-nv`, `hashicorp`, `canva`, `serif-europe`), `policy_social_events` (reserved for `P10.07`), `saas_market_panel` (`0`, reserved for `P11.01`–`P11.02`), `mechanisms.yaml` (`10`, `structural_hypothesis`), and `packages/cli/src/db-builder.ts` (`78` SQL / `79` JSON views) byte-untouched. Reconcile explicitly View `#78`'s narrow `perpetual_to_subscription_flag = 1` (`26` rows) against the broad `perpetual_owned | perpetual_plus_maintenance → seat_subscription | annual_license_key | usage_or_credit_consumption | outcome_based` set (`38` rows; `36/38 = 94.7%` non-sovereign `drm_tethered` [`21`] or `cloud_revocable` [`15`] vs. `2/38 = 5.3%` `offline_perpetual`), with `pooledMonetizationExtractionScore: null`.
- **`P10.06-Q2` (Clean `SEC EDGAR` URL Isolation From `P11.01`)**: Reserve `https://data.sec.gov/api/xbrl/companyfacts/CIK*.json` strictly for `P11.01` (`saas-edgar-panel.ts`), enforced mechanically in Pass `4bx`. Anchor `P10.06`'s audited GAAP fish-curve forensics exclusively to `16` immutable `HTTP 200` historical `www.sec.gov/Archives/edgar/data/...` `10-K`/`8-K` HTML filings preserving `dup_urls = 4` exact.
- **`P10.06-Q3` (Zero-Auth Adapter `#76` `software-monetization-forensics.ts`, `63` Verified `src-p1006-*` Sources & `providers.yaml` `#78`)**: Register `providers.yaml` `#78` (`77 → 78`, comments preserved) and zero-auth Adapter `#76` (`id: 'software-monetization-forensics'`, `providerId: 'software-monetization-forensics-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`) with `p1006-` cache slugs. Emit JSONL-only (`63` live-verified non-colliding non-bare-root non-SPA `src-p1006-*` `metadata_only` sources [`32` OA `21,465` cites + `16` SEC + `15` docs/Wayback], `1` PRISMA `paper_10` log), excluding `7` already-canonical OA works, banning `8` wrong-paper DOI traps, and locking `0`-diff offline replay.
- **`P10.06-Q4` (Seven-Case Switch Forensics, Immortal-Time Control & Six-Pillar Steelmanned Counter-Evidence)**: Anchor all `7` `ROADMAP.md` empirical regimes (`1969–2026+`) in audited SEC `10-K`/`8-K` fish curves plus `JetBrains`/`ONCE`/`Affinity` hybrid counter-models; steelman `6` counter-evidence pillars (continuous CVE security patching, lower upfront CapEx & SME growth, real-time OT/CRDT multiplayer collaboration & sync, Coase-conjecture quality/upgrade alignment, immortal-time / survivor-eligibility confounding behind `28/38 = 73.7%` vs. `8/50 = 16.0%` active rates, and strictly positive variable cloud/AI-inference COGS) with bidirectional falsification bounds and non-investment-advice framing.
- **`P10.06-Q5` (Validator Pass `4bx`, Paper XII Finding `#106` & Handoffs)**: Append Pass `4bx` (`6` guards + negative tests in `pipeline.test.ts`), author 9-section dossier `content/software/monetization-and-subscription-transitions.md` (`>= 6,000` bytes), append Finding `#106` (`cross_ring_paradox`, strictly `63/63` `src-p1006-*` isolated), hand off cleanly to `P10.07`/`P10.09`/`P11.01`, and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P10.06 [x]`) in Tick 2.

---

## Guardrails & Verified `2026-12-30` Live Upstream Quirks
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Metadata & Documentary Citations Only**: Zero software binaries, license keys, DRM-bypass artifacts, or copyrighted snapshots. All `63` `src-p1006-*` sources emit `storage_mode: 'metadata_only'` (`local_path: null`; Phase 10 Wave 2 `phase10-cards.ts` generates isolated digests).
  - **Non-Investment-Advice Rule**: Corporate revenue, operating-income, and pricing-transition analyses are strictly academic economic research — never investment advice (ban `"investment advice"`, `"buy rating"`, `"strong buy"`, `"price target"` phrases inside Finding `#106` and dossier recommendations).
  - **Step Isolation**: Reserve statutory digital-ownership URLs (*Stop Killing Games*, CA `AB 2426`, EU DCD `2019/770`) cleanly for `P10.07` (`policy-social-events.jsonl`) and reserve `data.sec.gov/api/xbrl/companyfacts/CIK*.json` strictly for `P11.01` (`saas-edgar-panel.ts`).
  - **Write Policy (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified `2026-12-30` Live Upstream Quirks (All 7)**:
  1. **Seven Already-Canonical OpenAlex Duplicates Excluded (Prose Cross-Reference Only — Zero `canonical_url` Collisions)**: `W2168079837` (*Grad 2002* IBM unbundling), `W1975680228` (*Choudhary 2007* SaaS vs. perpetual quality), `W3125061297` (*Farrell & Klemperer 2007* lock-in), `W2114296561` (*Armbrust et al. 2010* cloud computing), `W3123695987` (*Niculescu & Wu 2014* freemium perpetual), `W607774195` (*Ma & Seidmann 2015* SaaS per-transaction), and `W2100920006` (*Carlton & Waldman 2002* tying).
  2. **Eight Caught Wrong-Paper DOI Traps (Banned in Unit Tests — DO NOT REINTRODUCE)**:
     - `10.1287/mnsc.1070.0743` (*Chari & Devaraj*, not Choudhary)
     - `10.2307/3117329` (*Fruin* book review, not Campbell-Kelly)
     - `10.1287/mnsc.1080.0884` (*Terwiesch & Xu*, not Arora/Telang/Xu)
     - `10.1016/j.jss.2009.02.011` (*White & Dougherty*, not Postmus)
     - `10.1287/isre.1120.0446` (*Cameron & Webster*, not Lahiri & Dey)
     - `10.2307/3003344` (*Rao & Rutenberg*, not Fisher/McKie/Mancke)
     - `10.3386/w23140` (*Demirer & Diebold*, not Jin & McElheran)
     - `10.1287/isre.1080.0191` (*Matthias Trier*, not Fan/Kumar/Whinston)
  3. **EC Presscorner Angular SPA Shell Trap**: `ec.europa.eu/commission/presscorner/detail/en/ip_23_3777` returned `HTTP 200` (`52,586`B) with only **`38` visible chars** → replaced with public EC Presscorner JSON API `https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/23/3777&language=en` (`HTTP 200`, `11,247`B valid JSON).
  4. **WAF `403`, Timeout & Bare-Root Exclusions (Zero Bypass)**: `ftc.gov` (`403`) grounded via verified Wayback `id_` captures (`20240620000000id_` ROSCA = `13,293` visible chars; `20241020000000id_` Click-to-Cancel = `12,937` visible chars); timed-out `blog.unity.com` Sep 2023 posts grounded via Wayback `20230913000000id_` (`7,457` visible chars) & `20230923000000id_` (`3,915` visible chars); bare-root `once.com/` replaced with `once.com/campfire` (`5,255` visible chars) + `world.hey.com/jason/introducing-once-a-new-line-of-software-products-from-37signals-1d067d39` (`3,978` visible chars); excluded WAF-`403` `investors.broadcom.com` & `investors.autodesk.com`, and `404` legacy URLs (`ibm.com/history/unbundling`, `computerhistory.org/blog/ibm-announces-unbundling/`, `blogs.vmware.com/cloud-foundation/2023/12/11/...`, `news.broadcom.com/cloud/...`, `cispe.cloud/...`, `blog.jetbrains.com/blog/2015/09/18/...`, `adsknews.autodesk.com/...`, `quickbooks.intuit.com/...`).
  5. **SEC EDGAR `Range:` Header Gzip Trap & `companyfacts` Reservation**: Passing `Range: bytes=0-4095` against gzipped `www.sec.gov/Archives/edgar/data/...` HTML threw `ZlibError` in Bun `fetch`; fetch full documents sequentially without `Range:` headers (`minIntervalMs: 300, maxConcurrent: 1`, `SEC_EDGAR_COHORT_USER_AGENT`). Keep `data.sec.gov/api/xbrl/companyfacts/` strictly reserved for `P11.01`.
  6. **OpenAlex Direct Zero-Credit Pacing & Historical Date Floor**: Fetch strictly `/works/W...` (`minIntervalMs: 150, maxConcurrent: 2`), enforcing `>= '1900-01-01'` (preserving `Coase 1972`, `Bulow 1982`, `Gül et al. 1986`, `Ellis & Gibbs 1989`, `Whinston 1989`, `Klemperer 1995`, `Deneckere & McAfee 1996`, `Fudenberg & Tirole 1998`, `Bakos & Brynjolfsson 1999`). Re-query live citation counts from SQLite in Tick 2 Stage 3 before writing final dossier prose.
  7. **YAML Comment Preservation & Cross-Phase Isolation**: Preserve comments in `data/registries/providers.yaml`; adapter emits strictly JSONL (`sources`, `prisma_logs`); Finding `#106` cites strictly `src-p1006-*` (`0` cross-phase bleed, keeping all `75` prior adapters `0`-diff offline-replayable).

---

## Proposed Changes

### Component 1 — Adapter `#76`, Rate-Limiter & Unit Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/software-monetization-forensics.ts`
- Adapter metadata: `id: 'software-monetization-forensics'`, `providerId: 'software-monetization-forensics-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`.
- Reuse pure parsers and UA constants from `./software-cohort-desktop.ts` (`parseOpenAlexHistoryWork`, `extractPrimaryDocProof`, `SEC_EDGAR_COHORT_USER_AGENT`, `CohortSourceSpec`) and `./software-census-preweb.ts` (`WIKIMEDIA_USER_AGENT`). Add `parseEcPresscornerDocument` (validating non-empty JSON containing `IP/23/3777`) and `parseSecFilingHtmlProof` (validating `>= 10,000` bytes HTML without EDGAR error/access-denied boilerplate).
- Raw cache layout under `.cache/raw/software-monetization-forensics/<YYYY-MM-DD>/` (with `p1006-` slug prefix): `p1006-oa-W*.json` (`32`), `p1006-sec-*.htm` (`16`), `p1006-doc-*.html|json` (`15`).
- Export pure testable symbols: `SOFTWARE_MONETIZATION_FORENSICS_SOURCES` (`63` specs), `BANNED_P1006_WRONG_DOIS` (`8`), `EXCLUDED_CANONICAL_P1006_OA_IDS` (`7`), `parseEcPresscornerDocument`, `parseSecFilingHtmlProof`, `buildSoftwareMonetizationForensicsAdapter`, `softwareMonetizationForensicsAdapter`.
- Emit strictly JSONL: `sources` (`63` `src-p1006-*` `metadata_only` rows, `local_path: null`) and `prisma_logs` (`1` `paper_10` screening log, `185 → 186`).

- **Complete `63` Verified Non-Colliding Non-Bare-Root Non-SPA `src-p1006-*` `PrimarySource` Table** (`32` OpenAlex + `16` SEC `10-K`/`8-K` + `15` Primary/Regulatory/Wayback; all `HTTP 200` on `2026-12-30`, `0` collisions, `0` `pathname === '/'`, `0` SPA shells):

| # | `source_id` | Group | `source_kind` | `license_spdx` | Date / Cites | Exact Canonical URL (or OpenAlex DOI Lock) |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `src-p1006-oa-humphrey-2002-unbundling` | OpenAlex (IBM 1969) | `paper` | `CC0-1.0` | `2002-01-01` / `32` | `https://api.openalex.org/works/W2098363400` (`10.1109/85.988582`) |
| 2 | `src-p1006-oa-cortada-2018-ibm` | OpenAlex (IBM 1969) | `paper` | `CC0-1.0` | `2018-03-26` / `28` | `https://api.openalex.org/works/W2791840355` (`10.1017/s0007680518000041`) |
| 3 | `src-p1006-oa-coase-1972-durability` | OpenAlex (Durable Goods) | `paper` | `CC0-1.0` | `1972-04-01` / `1,822` | `https://api.openalex.org/works/W2063515507` (`10.1086/466731`) |
| 4 | `src-p1006-oa-bulow-1982-durable` | OpenAlex (Durable Goods) | `paper` | `CC0-1.0` | `1982-04-01` / `971` | `https://api.openalex.org/works/W2060762444` (`10.1086/261058`) |
| 5 | `src-p1006-oa-gul-sonnenschein-1986` | OpenAlex (Durable Goods) | `paper` | `CC0-1.0` | `1986-06-01` / `771` | `https://api.openalex.org/works/W2141481859` (`10.1016/0022-0531(86)90024-4`) |
| 6 | `src-p1006-oa-waldman-2003-durable` | OpenAlex (Durable Goods) | `paper` | `CC0-1.0` | `2003-02-01` / `362` | `https://api.openalex.org/works/W2040670567` (`10.1257/089533003321164985`) |
| 7 | `src-p1006-oa-board-pycia-2014-coase` | OpenAlex (Durable Goods) | `paper` | `CC0-1.0` | `2014-02-01` / `84` | `https://api.openalex.org/works/W2099091634` (`10.1257/aer.104.2.656`) |
| 8 | `src-p1006-oa-fudenberg-tirole-1998` | OpenAlex (Upgrades) | `paper` | `CC0-1.0` | `1998-01-01` / `340` | `https://api.openalex.org/works/W2052349846` (`10.2307/2555887`) |
| 9 | `src-p1006-oa-ellison-fudenberg-2000` | OpenAlex (Upgrades) | `paper` | `CC0-1.0` | `2000-01-01` / `184` | `https://api.openalex.org/works/W2163758950` (`10.2307/2601040`) |
| 10 | `src-p1006-oa-whinston-1989-tying` | OpenAlex (Tying/Bundling) | `paper` | `CC0-1.0` | `1989-06-01` / `981` | `https://api.openalex.org/works/W2135412540` (`10.3386/w2995`) |
| 11 | `src-p1006-oa-bakos-brynjolfsson-1999` | OpenAlex (Tying/Bundling) | `paper` | `CC0-1.0` | `1999-12-01` / `1,244` | `https://api.openalex.org/works/W3122946301` (`10.1287/mnsc.45.12.1613`) |
| 12 | `src-p1006-oa-nalebuff-2004-bundling` | OpenAlex (Tying/Bundling) | `paper` | `CC0-1.0` | `2004-02-01` / `659` | `https://api.openalex.org/works/W2050659050` (`10.1162/003355304772839551`) |
| 13 | `src-p1006-oa-deneckere-mcafee-1996` | OpenAlex (Versioning) | `paper` | `CC0-1.0` | `1996-06-01` / `361` | `https://api.openalex.org/works/W4255563701` (`10.1111/j.1430-9134.1996.00149.x`) |
| 14 | `src-p1006-oa-klemperer-1995-switching` | OpenAlex (Switching) | `paper` | `CC0-1.0` | `1995-10-01` / `2,024` | `https://api.openalex.org/works/W2017732813` (`10.2307/2298075`) |
| 15 | `src-p1006-oa-varian-2000-renting` | OpenAlex (Renting Info) | `paper` | `CC0-1.0` | `2000-12-01` / `372` | `https://api.openalex.org/works/W2099749780` (`10.1111/1467-6451.00133`) |
| 16 | `src-p1006-oa-varian-2005-copying` | OpenAlex (Renting Info) | `paper` | `CC0-1.0` | `2005-04-01` / `317` | `https://api.openalex.org/works/W2147509925` (`10.1257/0895330054048768`) |
| 17 | `src-p1006-oa-cusumano-2008-software` | OpenAlex (Services Shift) | `paper` | `CC0-1.0` | `2008-01-01` / `304` | `https://api.openalex.org/works/W2123270021` (`10.1109/mc.2008.29`) |
| 18 | `src-p1006-oa-gabaix-laibson-2006` | OpenAlex (Shrouded Fees) | `paper` | `CC0-1.0` | `2006-05-01` / `1,862` | `https://api.openalex.org/works/W3122035289` (`10.1162/qjec.2006.121.2.505`) |
| 19 | `src-p1006-oa-dellavigna-malmendier-2006` | OpenAlex (Auto-Renewal) | `paper` | `CC0-1.0` | `2006-05-01` / `1,500` | `https://api.openalex.org/works/W2026559010` (`10.1257/aer.96.3.694`) |
| 20 | `src-p1006-oa-einav-klopack-2023-subs` | OpenAlex (Subscriptions) | `paper` | `CC0-1.0` | `2023-08-01` / `13` | `https://api.openalex.org/works/W4385799721` (`10.3386/w31547`) |
| 21 | `src-p1006-oa-mathur-2019-dark-patterns` | OpenAlex (Dark Patterns) | `paper` | `CC0-1.0` | `2019-11-07` / `1,838` | `https://api.openalex.org/works/W4288086176` (`10.1145/3359183`) |
| 22 | `src-p1006-oa-luguri-strahilevitz-2021` | OpenAlex (Dark Patterns) | `paper` | `CC0-1.0` | `2021-01-01` / `966` | `https://api.openalex.org/works/W3137759237` (`10.1093/jla/laaa006`) |
| 23 | `src-p1006-oa-birch-muniesa-2020-assetization` | OpenAlex (Assetization) | `paper` | `CC0-1.0` | `2020-07-14` / `754` | `https://api.openalex.org/works/W4248739107` (`10.7551/mitpress/12075.001.0001`) |
| 24 | `src-p1006-oa-august-tunca-2006-patching` | OpenAlex (Steelman Patch) | `paper` | `CC0-1.0` | `2006-10-31` / `161` | `https://api.openalex.org/works/W2125639892` (`10.1287/mnsc.1060.0568`) |
| 25 | `src-p1006-oa-arora-krishnan-2009-patching` | OpenAlex (Steelman Patch) | `paper` | `CC0-1.0` | `2009-06-12` / `228` | `https://api.openalex.org/works/W2120197657` (`10.1287/isre.1080.0226`) |
| 26 | `src-p1006-oa-august-niculescu-2014-cloud-sec` | OpenAlex (Steelman Patch) | `paper` | `CC0-1.0` | `2014-07-21` / `117` | `https://api.openalex.org/works/W3125265168` (`10.1287/isre.2014.0527`) |
| 27 | `src-p1006-oa-brynjolfsson-2010-cloud-elec` | OpenAlex (Steelman Cloud) | `paper` | `CC0-1.0` | `2010-05-01` / `240` | `https://api.openalex.org/works/W2086220924` (`10.1145/1735223.1735234`) |
| 28 | `src-p1006-oa-jin-mcelheran-2024-cloud` | OpenAlex (Steelman CapEx) | `paper` | `CC0-1.0` | `2024-12-20` / `47` | `https://api.openalex.org/works/W4405640029` (`10.1287/mnsc.2019.03116`) |
| 29 | `src-p1006-oa-destefano-2025-cloud-growth` | OpenAlex (Steelman CapEx) | `paper` | `CC0-1.0` | `2025-11-25` / `130` | `https://api.openalex.org/works/W3121692461` (`10.1162/rest_a_01393`) |
| 30 | `src-p1006-oa-seethamraju-2014-sme-saas` | OpenAlex (Steelman SME) | `paper` | `CC0-1.0` | `2014-05-27` / `467` | `https://api.openalex.org/works/W2010062879` (`10.1007/s10796-014-9506-5`) |
| 31 | `src-p1006-oa-ellis-gibbs-1989-groupware` | OpenAlex (Steelman OT) | `paper` | `CC0-1.0` | `1989-01-01` / `804` | `https://api.openalex.org/works/W4236824789` (`10.1145/67544.66963`) |
| 32 | `src-p1006-oa-shapiro-2011-crdt` | OpenAlex (Steelman CRDT) | `paper` | `CC0-1.0` | `2011-01-01` / `1,482` | `https://api.openalex.org/works/W1516319412` (`10.1007/978-3-642-24550-3_29`) |
| 33 | `src-p1006-sec-adobe-10k-fy2013` | SEC 10-K (Adobe FY13) | `sec_filing` | `Public-Domain` | `2014-01-21` | `https://www.sec.gov/Archives/edgar/data/796343/000079634314000004/adbe10kfy13.htm` |
| 34 | `src-p1006-sec-adobe-10k-fy2016` | SEC 10-K (Adobe FY16) | `sec_filing` | `Public-Domain` | `2017-01-20` | `https://www.sec.gov/Archives/edgar/data/796343/000079634317000031/adbe10kfy16.htm` |
| 35 | `src-p1006-sec-adobe-10k-fy2025` | SEC 10-K (Adobe FY25) | `sec_filing` | `Public-Domain` | `2026-01-15` | `https://www.sec.gov/Archives/edgar/data/796343/000079634326000003/adbe-20251128.htm` |
| 36 | `src-p1006-sec-autodesk-10k-fy2016` | SEC 10-K (Autodesk FY16) | `sec_filing` | `Public-Domain` | `2016-03-23` | `https://www.sec.gov/Archives/edgar/data/769397/000076939716000067/adsk-0131201610xk.htm` |
| 37 | `src-p1006-sec-autodesk-10k-fy2018` | SEC 10-K (Autodesk FY18) | `sec_filing` | `Public-Domain` | `2018-03-22` | `https://www.sec.gov/Archives/edgar/data/769397/000076939718000011/adsk-0131201810xk.htm` |
| 38 | `src-p1006-sec-autodesk-10k-fy2026` | SEC 10-K (Autodesk FY26) | `sec_filing` | `Public-Domain` | `2026-03-03` | `https://www.sec.gov/Archives/edgar/data/769397/000076939726000015/adsk-20260131.htm` |
| 39 | `src-p1006-sec-msft-10k-fy2012` | SEC 10-K (MSFT FY12) | `sec_filing` | `Public-Domain` | `2012-07-26` | `https://www.sec.gov/Archives/edgar/data/789019/000119312512316848/d347676d10k.htm` |
| 40 | `src-p1006-sec-msft-10k-fy2016` | SEC 10-K (MSFT FY16) | `sec_filing` | `Public-Domain` | `2016-07-28` | `https://www.sec.gov/Archives/edgar/data/789019/000119312516662209/d187868d10k.htm` |
| 41 | `src-p1006-sec-broadcom-10k-fy2024` | SEC 10-K (Broadcom FY24) | `sec_filing` | `Public-Domain` | `2024-12-20` | `https://www.sec.gov/Archives/edgar/data/1730168/000173016824000139/avgo-20241103.htm` |
| 42 | `src-p1006-sec-broadcom-10k-fy2025` | SEC 10-K (Broadcom FY25) | `sec_filing` | `Public-Domain` | `2025-12-18` | `https://www.sec.gov/Archives/edgar/data/1730168/000173016825000121/avgo-20251102.htm` |
| 43 | `src-p1006-sec-unity-8k-oct2023` | SEC 8-K (Unity CEO Exit) | `sec_filing` | `Public-Domain` | `2023-10-10` | `https://www.sec.gov/Archives/edgar/data/1810806/000119312523253118/d551719d8k.htm` |
| 44 | `src-p1006-sec-unity-10k-fy2023` | SEC 10-K (Unity FY23) | `sec_filing` | `Public-Domain` | `2024-02-29` | `https://www.sec.gov/Archives/edgar/data/1810806/000181080624000053/unity-20231231.htm` |
| 45 | `src-p1006-sec-unity-10k-fy2024` | SEC 10-K (Unity FY24) | `sec_filing` | `Public-Domain` | `2025-02-21` | `https://www.sec.gov/Archives/edgar/data/1810806/000181080625000026/unity-20241231.htm` |
| 46 | `src-p1006-sec-atlassian-10k-fy2024` | SEC 10-K (Atlassian FY24) | `sec_filing` | `Public-Domain` | `2024-08-16` | `https://www.sec.gov/Archives/edgar/data/1650372/000165037224000036/team-20240630.htm` |
| 47 | `src-p1006-sec-intuit-10k-fy2024` | SEC 10-K (Intuit FY24) | `sec_filing` | `Public-Domain` | `2024-09-04` | `https://www.sec.gov/Archives/edgar/data/896878/000089687824000039/intu-20240731.htm` |
| 48 | `src-p1006-sec-ibm-10k-fy2024` | SEC 10-K (IBM FY24) | `sec_filing` | `Public-Domain` | `2025-02-25` | `https://www.sec.gov/Archives/edgar/data/51143/000005114325000015/ibm-20241231.htm` |
| 49 | `src-p1006-chm-ibm-1969` | Primary Doc (CHM) | `policy_doc` | `LicenseRef-CHM-Docs` | `1969-06-23` | `https://www.computerhistory.org/timeline/1969/` |
| 50 | `src-p1006-doj-antitrust-history` | Primary Doc (US DOJ) | `policy_doc` | `Public-Domain` | `2024-01-01` | `https://www.justice.gov/atr/history-antitrust-division` |
| 51 | `src-p1006-msft-o365-launch-2011` | Primary Doc (MSFT) | `lab_blog` | `LicenseRef-Microsoft-News` | `2011-06-28` | `https://news.microsoft.com/2011/06/28/microsoft-launches-office-365-globally/` |
| 52 | `src-p1006-msft-office-ltsc-2024` | Primary Doc (MSFT Learn) | `policy_doc` | `CC-BY-4.0` | `2024-09-16` | `https://learn.microsoft.com/en-us/office/ltsc/2024/overview` |
| 53 | `src-p1006-ftc-adobe-rosca-2024-wb` | Wayback (FTC ROSCA) | `policy_doc` | `Public-Domain` | `2024-06-17` | `https://web.archive.org/web/20240620000000id_/https://www.ftc.gov/news-events/news/press-releases/2024/06/ftc-takes-action-against-adobe-executives-hiding-fees-preventing-consumers-easily-cancelling` |
| 54 | `src-p1006-ftc-click-to-cancel-2024-wb` | Wayback (FTC C2C) | `policy_doc` | `Public-Domain` | `2024-10-16` | `https://web.archive.org/web/20241020000000id_/https://www.ftc.gov/news-events/news/press-releases/2024/10/federal-trade-commission-announces-final-click-cancel-rule-making-it-easier-consumers-end-recurring` |
| 55 | `src-p1006-ec-broadcom-vmware-api` | Official API (EC IP/23/3777) | `policy_doc` | `CC-BY-4.0` | `2023-07-12` | `https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/23/3777&language=en` |
| 56 | `src-p1006-cma-broadcom-vmware-2023` | Official Doc (UK CMA) | `policy_doc` | `OGL-UK-3.0` | `2023-08-21` | `https://www.gov.uk/cma-cases/broadcom-slash-vmware-merger-inquiry` |
| 57 | `src-p1006-unity-runtime-sep12-2023-wb` | Wayback (Unity Sep 12) | `lab_blog` | `LicenseRef-Unity-Archive` | `2023-09-12` | `https://web.archive.org/web/20230913000000id_/https://blog.unity.com/news/plan-pricing-and-packaging-updates` |
| 58 | `src-p1006-unity-runtime-sep22-2023-wb` | Wayback (Unity Sep 22) | `lab_blog` | `LicenseRef-Unity-Archive` | `2023-09-22` | `https://web.archive.org/web/20230923000000id_/https://blog.unity.com/news/open-letter-on-runtime-fee` |
| 59 | `src-p1006-jetbrains-fallback-docs` | Primary Doc (JetBrains) | `policy_doc` | `LicenseRef-JetBrains-Docs` | `2024-01-01` | `https://sales.jetbrains.com/hc/en-gb/articles/207240845-What-is-a-perpetual-fallback-license` |
| 60 | `src-p1006-atlassian-cloud-journey-2020` | Primary Doc (Atlassian) | `lab_blog` | `LicenseRef-Atlassian-Blog` | `2020-10-16` | `https://www.atlassian.com/blog/announcements/journey-to-cloud` |
| 61 | `src-p1006-37signals-once-blog-2023` | Primary Doc (37signals) | `lab_blog` | `LicenseRef-37signals-Blog` | `2023-09-15` | `https://world.hey.com/jason/introducing-once-a-new-line-of-software-products-from-37signals-1d067d39` |
| 62 | `src-p1006-once-campfire-2024` | Primary Doc (ONCE) | `policy_doc` | `LicenseRef-37signals-Docs` | `2024-01-30` | `https://once.com/campfire` |
| 63 | `src-p1006-canva-affinity-pledge-2024` | Primary Doc (Affinity/Canva) | `lab_blog` | `LicenseRef-Canva-Affinity` | `2024-03-27` | `https://affinity.serif.com/en-us/press/newsroom/affinity-and-canva-pledge/` |

*(Note: OpenAlex citation sum = `21,465` across `32/32` works, mean `670.8`. During Tick 2, verify each non-`Public-Domain` / non-`CC0-1.0` webpage `license_spdx` matches its cached footer cleanly.)*

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Export and register `softwareMonetizationForensicsAdapter` as Adapter **`#76`** in `ADAPTER_REGISTRY`.
- Add pacing buckets `'software-monetization-forensics-sources': { minIntervalMs: 150, maxConcurrent: 2 }` and `'software-monetization-forensics': { minIntervalMs: 150, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS` (SEC EDGAR fetches continue using sequential `{ minIntervalMs: 300, maxConcurrent: 1 }` and Wayback/docs use `WIKIMEDIA_USER_AGENT` pacing).

#### [NEW] `packages/pipeline/test/software-monetization-forensics.test.ts`
- Deterministic tests covering: (1) OpenAlex parser `expectedDoi` mismatch rejection + historical `>= '1900-01-01'` date preservation (`1972`, `1982`, `1986`, `1989`, `1995`, `1996`, `1998`, `1999`), (2) exact `63` unique `src-p1006-*` specs (`32` OA + `16` SEC + `15` docs/Wayback), excluding all `7` canonical OA duplicates and banning all `8` caught wrong-paper DOI traps, (3) zero `data.sec.gov/api/xbrl/companyfacts/` URLs (reserved for `P11.01`), zero bare-root `pathname === '/'`, and zero `canonical_url` collisions against canonical `data/observations/sources.jsonl` (prior to merge, filter by excluding `src-p1006-*` so test stays green post-merge), (4) `parseEcPresscornerDocument` & `parseSecFilingHtmlProof` unit checks, and (5) `0`-diff / `0`-conflict offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validator Pass `4bx` & Negative Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Keep `packages/cli/src/db-builder.ts` byte-untouched (`78` SQL views / `79` JSON exports).
- Append **Pass `4bx`** after Pass `4bw` (gated cleanly on `p4bxSources.length > 0 || p4bxFindings.length > 0`) enforcing **`6` mechanical guards**:
  1. **`src-p1006-*` Provenance, Bare-Root, Synthetic-SHA & `P11.01` `companyfacts` Lock**: `>= 63` `src-p1006-*` sources; zero bare-root URLs (`pathname === '/'`); zero `data.sec.gov/api/xbrl/companyfacts/` URLs inside `src-p1006-*` (reserved for `P11.01`); lowercase 64-hex non-repeated non-synthetic-JSON SHA-256; Wave-2-safe `storage_mode` (`metadata_only` | `structured_digest_only` | permissive `full_markdown_snapshot`); `100%` (`63/63`) cited in `P10.06` `synthesis_findings` (`0` unreferenced).
  2. **Paper XII Finding `#106` (`step_id === 'P10.06'`) Isolation & Epistemic Hygiene**: `>= 1` row; `source_ids` strictly `src-p1006-*` covering all `63/63` IDs (`0` cross-phase bleed); `baseline_or_prior_refuted >= 20`, `counter_evidence_and_limits >= 120`, `falsification_trigger >= 80`; zero bash-`$` magnitude corruption; non-investment-advice hygiene (ban `"buy rating"`, `"strong buy"`, `"price target"`, `"investment advice"`).
  3. **Cross-Ring Mechanism Link Lock**: `P10.06` finding links both Ring 2C/2D mechanisms (`mech-digital-ownership-erosion-sovereign-software-backlash` and `mech-marginal-code-collapse-saas-oversupply-loop`).
  4. **Dossier Lock**: `content/software/monetization-and-subscription-transitions.md` exists, `>= 6,000` bytes, zero `file://` URIs, zero `U+FFFD`, zero disallowed control chars, zero bash-`$` magnitude corruption, non-investment-advice hygiene, and contains required section anchors (`IBM`, `Creative Cloud`, `Office 365`, `Autodesk`, `Broadcom`, `Unity`, `Counter-Evidence`, `Falsification`).
  5. **Prerequisite Non-Regression Lock**: Confirm `software_product_cohort.length >= 296`, `software_supply_series.length >= 1004`, and `orgs.length >= 559` remain intact.
  6. **Zero-Unreported SEC Primary Filing Integrity Lock**: Confirm `>= 16` `src-p1006-sec-*` sources match `^https://www\.sec\.gov/Archives/edgar/data/\d+/` immutable archival URLs with valid SHA-256.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(79)` unchanged.
- Add **Pass `4bx` negative unit test suite (`>= 7` failure assertions)**: (a) unreferenced `src-p1006-*` source, (b) banned `data.sec.gov/api/xbrl/companyfacts/` URL inside `src-p1006-*`, (c) synthetic JSON-metadata SHA + bare-root URL, (d) cross-phase bleed (`src-p1003-*`) inside `P10.06` Finding `#106`, (e) missing required mechanism link & short `counter_evidence_and_limits`, (f) banned advice phrase (`"strong buy price target"`) inside Finding `#106` / dossier, and (g) missing required anchor `"Broadcom"` / `file://` URI / under-`6,000`B dossier.

---

### Component 3 — Canonical Data, 9-Section Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `software-monetization-forensics-sources` (`#78`, `ring: '2C'`, `tier: A4`, `auth_mode: none`, `license_spdx: 'CC0-1.0'`, `canonical_targets: ['sources']`), preserving all YAML comments (`77 → 78`).

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync software-monetization-forensics && bun run merge <run-id> --apply` (expected: `sources: 3,271 → 3,334` with `dup_urls = 4` exact, `prisma_logs: 185 → 186`).

#### [NEW] `content/software/monetization-and-subscription-transitions.md`
- SQLite- and SEC-anchored **9-section dossier** (`>= 6,000` bytes):
  1. **Executive Verdict & Non-Investment-Advice Compliance Banner**: Explicit academic research scope; `pooledMonetizationExtractionScore: null`.
  2. **Live SQLite `v_software_product_cohort` Monetization & Revocability Matrix (`n = 296`)**: Reconcile narrow `perpetual_to_subscription_flag = 1` (`26`) vs. broad `perpetual_owned | perpetual_plus_maintenance → recurring` (`38`, `36/38 = 94.7%` non-sovereign: `21 drm_tethered / 15 cloud_revocable / 2 offline_perpetual`), decade shift cluster (`1960s: 3`, `1990s: 3`, `2000s: 4`, `2010s: 43`, `2020s: 51`), and raw lifecycle contrast (`28/38 = 73.7%` active vs. `8/50 = 16.0%` perpetual stayers — flagged explicitly for immortal-time confounding).
  3. **Theoretical Architecture**: `Coase 1972` durable-goods time-inconsistency, `Bulow 1982`, `Gül et al. 1986`, `Waldman 2003`, `Board & Pycia 2014`, `Fudenberg & Tirole 1998` / `Ellison & Fudenberg 2000` upgrades, `Whinston 1989` / `Bakos & Brynjolfsson 1999` / `Nalebuff 2004` bundling & tying, `Deneckere & McAfee 1996` versioning, `Klemperer 1995` switching costs, `Varian 2000/2005`, `Cusumano 2008`, `Birch & Muniesa 2020` assetization, `Gabaix & Laibson 2006` shrouded attributes, `DellaVigna & Malmendier 2006` auto-renewal, `Einav et al. 2023`, `Mathur et al. 2019`, and `Luguri & Strahilevitz 2021` dark patterns (plus prose cross-refs to already-canonical `Grad 2002`, `Choudhary 2007`, `Farrell & Klemperer 2007`, `Armbrust 2010`, `Niculescu & Wu 2014`, `Ma & Seidmann 2015`, `Carlton & Waldman 2002`).
  4. **Seven-Case Historical & Audited GAAP Forensics (`1969–2026+`)**:
     - (1) *IBM June 1969 Software Unbundling* (`Humphrey 2002`, `Cortada 2018`, `CHM`, `DOJ`, prose cross-ref `Grad 2002`).
     - (2) *Physical Boxed/CD Perpetual Keys & Coase-Conjecture Upgrade Treadmill (`1980s–2010`)*.
     - (3) *Microsoft Office 365 (`2011`) Dual-Track Hybrid Migration* (retaining Office LTSC 2024 perpetual SKUs alongside M365 cloud seats; FY12/FY16 `10-K`).
     - (4) *Adobe Creative Cloud (`2013`) Hard Cutoff, Audited Fish Curve & FTC June 2024 ROSCA Action* (`FY12 $4.404B → FY13 $4.055B / FY14 $4.147B`, OpInc `$1.180B → $0.423B / $0.413B` [`-65.0%`] → `FY25 $23.769B / $8.706B` OpInc; Wayback FTC ROSCA & Click-to-Cancel).
     - (5) *Autodesk (`2016`) Deeper Fish Curve & Enterprise Term Conversions* (`FY15 $2.512B → FY17 $2.031B`, OpInc `$0.121B → -$0.500B / -$0.509B` FY17–FY18 → `FY26 $7.206B / $1.578B` OpInc; plus `Atlassian` Server EOL `FY24 $4.359B`, `Intuit` QuickBooks Desktop `2021–2024`).
     - (6) *Broadcom/VMware (`Nov–Dec 2023`) Post-Acquisition Perpetual Termination & VCF Bundling* (Infrastructure Software OpInc `+148%` FY24 `$5.639B → $13.977B`, FY25/FY26 segment revenue `$27.029B → $31.634B`, `EC IP/23/3777`, `UK CMA`).
     - (7) *Unity Runtime Fee Backlash (`Sep 2023 → Sep 2024` Cancellation) & Hybrid Counter-Models* (Wayback Sep 12/Sep 22 2023, Oct 2023 CEO exit `8-K`, FY24 revenue `-17.1%` `$2.187B → $1.813B`, full cancellation Sep 12, 2024; contrast `JetBrains Perpetual Fallback`, `37signals ONCE / Campfire`, `Canva/Affinity Pledge`).
  5. **Six-Pillar Steelmanned Cloud/Subscription Counter-Evidence**: (1) continuous CVE security patching (`August & Tunca 2006`, `Arora & Krishnan 2009`, `August et al. 2014`), (2) lower upfront CapEx & young/SME firm survival/growth (`Brynjolfsson et al. 2010`, `Seethamraju 2014`, `Jin & McElheran 2024`, `DeStefano et al. 2025`), (3) real-time OT/CRDT multiplayer collaboration & cross-device sync (`Ellis & Gibbs 1989`, `Shapiro et al. 2011`), (4) Coase-conjecture quality/incentive alignment (prose cross-ref `Choudhary 2007`), (5) **immortal-time & survivor-eligibility confounding** (`28/38 = 73.7%` vs. `8/50 = 16.0%` active rates), and (6) strictly positive variable cloud & AI-inference COGS (`Claude Code`, `Cursor`, hosted LLMs).
  6. **Bidirectional Falsification Matrix**: Quantitative thresholds distinguishing coercive lock-in / shrouded-renewal extraction from mutually beneficial subscription service delivery.
  7. **`63`-Source Provenance & OpenAlex Triangulation Summary**: Live SQLite citation sums, `16` immutable SEC filings, `15` non-SPA docs/Wayback captures, `7` canonical exclusions, `8` banned DOI traps.
  8. **Downstream Handoffs (`P10.07`, `P10.09`, `P11.01`–`P11.02`)**: Statutory revocation hooks (*Stop Killing Games*, CA `AB 2426`, EU DCD `2019/770`), Kaplan-Meier left-truncation/immortal-time stratification specs, and reserved `data.sec.gov/api/xbrl/companyfacts/` XBRL handoff.
  9. **References (`src-p1006-*`, `metadata_only`)**: Clean table of all `63` `src-p1006-*` IDs.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#106`**: `find-perpetual-to-subscription-fish-curves-revocability-ratchet-and-backlash-bounds-2026` (`step_id: 'P10.06'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['2C', '2D', '3D']`, `paper_ids: ['paper_10', 'paper_11', 'paper_9', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-digital-ownership-erosion-sovereign-software-backlash', 'mech-marginal-code-collapse-saas-oversupply-loop']`, `linked_blocker_ids: ['blk/liability-insurability-trust']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-d-physical-institutional-saturation']`, citing strictly all **`63/63` `src-p1006-*` IDs**).
- Update `ATTRIBUTION.md` (`software-monetization-forensics-sources`), `AGENTS.md` §6 (`P10.06` quirks, Adapter `#76`, Pass `4bx`, row counts `sources: 3,334`, `prisma_logs: 186`, `synthesis_findings: 106`, `providers: 78`, `85,203` total canonical rows), and mark `P10.06` `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS has_sha, SUM(citation_count) AS cites FROM sources WHERE source_id LIKE 'src-p1006-%'"`
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4` exact)*
   - `bun run query "SELECT COUNT(*) AS bad_cf FROM sources WHERE source_id LIKE 'src-p1006-%' AND canonical_url LIKE '%api/xbrl/companyfacts%'"` *(expect `0`)*
   - `bun run query "SELECT SUM(perpetual_to_subscription_flag) AS narrow_p2s, SUM(CASE WHEN initial_monetization_model IN ('perpetual_owned','perpetual_plus_maintenance') AND current_monetization_model IN ('seat_subscription','annual_license_key','usage_or_credit_consumption','outcome_based') THEN 1 ELSE 0 END) AS broad_p2r FROM v_software_product_cohort"` *(expect `26`, `38`)*
   - `bun run query "SELECT ownership_revocability_tier, COUNT(*) AS n FROM v_software_product_cohort WHERE initial_monetization_model IN ('perpetual_owned','perpetual_plus_maintenance') AND current_monetization_model IN ('seat_subscription','annual_license_key','usage_or_credit_consumption','outcome_based') GROUP BY ownership_revocability_tier ORDER BY n DESC"` *(expect `21 drm_tethered / 15 cloud_revocable / 2 offline_perpetual`)*
   - `bun run query "SELECT source_id, citation_count FROM sources WHERE source_id LIKE 'src-p1006-oa-%' ORDER BY citation_count DESC LIMIT 15"` *(re-verify exact live OpenAlex citation counts before finalizing dossier prose)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check every audited GAAP fish-curve figure (`Adobe`, `Autodesk`, `Broadcom`, `Unity`, `Atlassian`, `Intuit`) directly against cached `www.sec.gov/Archives/edgar/data/...` HTML filings (noting `FY12 → FY14` Adobe OpInc drop `-65.0%` from `$1.180B` to `$0.413B` and Autodesk `FY17–FY18` OpLosses `-$0.500B`/`-$0.509B`).
   - Steelman all `6` counter-evidence pillars (patching, CapEx/SME growth, OT/CRDT sync, Coase quality, immortal-time selection confounding behind `73.7%` vs. `16.0%` active rates, variable cloud/AI COGS) and document concrete falsification thresholds.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**: `bun test packages/pipeline/test/software-monetization-forensics.test.ts packages/cli/test/pipeline.test.ts` + `bun run sync software-monetization-forensics --offline --dry-run` (`0` diffs, `0` conflicts).
2. **Clean Staging & Full CI**: `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**: `bun run runner:commit --message "auto(P10.06): software monetization & subscription switch forensics" --branch auto/phases-4-8 --mode implement --unit phase_10_step_06 --step P10.06 --json`.
