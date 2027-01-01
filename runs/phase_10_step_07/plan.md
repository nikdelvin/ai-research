# Implementation Plan — `P10.07` (Audit Digital Ownership Revocation, Account Bans & Statutory Counter-Movements)

## Goal Description
Extend `PolicySocialEventSchema` additively with `category: 'digital_ownership_consumer_law'` and two disjoint `friction_domain` values (`'digital_ownership_eula_revocation'`, `'digital_ownership_statutory_law'`), add an `isRing2cPolicyEvent` exclusion guard in `packages/pipeline/src/adapters/phase4-cards.ts` keeping Phase 4's locked inventory at `sources: 652` (`0 / 7,856` `unfilled_gap`) and `v_copyright_litigation_timeline` at `46` rows, and build zero-auth **Adapter `#77`** (`packages/pipeline/src/adapters/software-ownership-revocation.ts`) to ingest **`79`** live-verified `HTTP 200`, non-colliding (`dup_urls = 4` exact), non-bare-root (`pathname !== '/'`), non-SPA-shell **`src-p1007-*` `metadata_only` `PrimarySource`s** (`sources: 3,334 → 3,413`, `local_path: null` deferred cleanly to Phase 10 Wave 2 `phase10-cards.ts`): **`30` DOI-locked OpenAlex `CC0-1.0` works** (`1982-12-01` to `2024-05-06`, **`4,062` cumulative live citations**, mean **`135.4`**), **`21` official statutory, judicial, regulatory & ECI primary documents** (EU Publications Office CELLAR REST XHTML, EC ECI Register `2024/000007` JSON, EC Presscorner `IP/26/1369` JSON, official `C(2026) 4110` PDF, CA LegInfo `AB 2426`, CA9 *Vernor* PDF, Cornell `17 U.S.C. §109`, Federal Register JSON `2015`/`2018`/`2024`, UK Parliament Petition `702074` JSON, UK `DMCC Act 2024` / `CRA 2015`, and Wayback `id_` captures for WAF-`403` *ReDigi* & *ACCC v. Valve*), and **`28` non-colliding platform EULAs, account-ban FAQs, delisting/shutdown notices, VGHF Zenodo `8161056`, *Stop Killing Games* FAQ & French Wikipedia MediaWiki API anchor**. Register `software-ownership-revocation-sources` in `data/registries/providers.yaml` (`78 → 79`, preserving YAML comments), emit **`31` balanced `policy_social_events`** (`185 → 216`: `13` EULA/shutdown + `18` statutory/judicial) + **`1` `PrismaScreeningLog`** (`paper_id: 'paper_10'`, `186 → 187`), add **SQLite View `#79` (`v_digital_ownership_revocation_events`)** (`78 → 79` SQL / `79 → 80` JSON views), extend **Pass `4p`** and append **Validator Pass `4by`** (`6` mechanical guards + negative tests), author the 9-section SQLite-anchored dossier **`content/software/digital-ownership-revocation-and-law.md`** (`>= 6,000` bytes), and append **Paper XII Finding `#107`** (`find-digital-ownership-revocation-disclosure-without-ownership-ceiling-2026`, `finding_kind: 'policy_or_macro_verdict'`, `synthesis_findings: 106 → 107`, strictly citing all **`79/79` `src-p1007-*` IDs** with `0` cross-phase bleed). Expected total canonical rows: **`85,203 → 85,316`** (`+79 sources + 31 policy_social_events + 1 provider + 1 prisma_log + 1 finding = +113`). Keep `DATASET_MANIFEST.length === 67` (`62/67` populated), `orgs` (`559`), `software_product_cohort` (`296`), `software_supply_series` (`1,004`), `saas_market_panel` (`0`), and `data/synthesis/mechanisms.yaml` (`10`, `structural_hypothesis`) byte-untouched.

**`ROADMAP.md` Completion Gate**: Document primary EULAs, delistings, account-ban lockouts, and server shutdowns across Steam, Xbox/Microsoft, PlayStation, Ubisoft, and cloud creative tools alongside statutory pushes (*Stop Killing Games* EU Citizens' Initiative, California `AB 2426`, EU Digital Content Directive `2019/770`).

---

## Locked Decisions From `grill.md`
- **`P10.07-Q1` (Additive `PolicySocialEventSchema` Taxonomy & Phase 4 / Ring 1B Isolation)**: Add `'digital_ownership_consumer_law'` to `PolicySocialEventSchema.category` and `'digital_ownership_eula_revocation'`, `'digital_ownership_statutory_law'` to `PolicySocialEventSchema.friction_domain`; enforce `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, `hazard_class: null`, non-null `docket_or_statute_id`, `legal_posture`, and `evidence_tier`; add `isRing2cPolicyEvent` exclusion in `packages/pipeline/src/adapters/phase4-cards.ts` (`computePhase4SourceIds` & `indexAllTableRefs`). Keep `DATASET_MANIFEST.length === 67`, `orgs` (`559`), `software_product_cohort` (`296`), `software_supply_series` (`1,004`), `saas_market_panel` (`0`), `mechanisms.yaml` (`10`), `v_copyright_litigation_timeline` (`46`), and `inventory:phase4` (`sources: 652`) untouched.
- **`P10.07-Q2` (SQLite View `#79` & Balanced `31`-Event Ledger)**: Add `v_digital_ownership_revocation_events` (`78 → 79` SQL / `79 → 80` JSON views, `pooledDigitalOwnershipScore: null`, updating `pipeline.test.ts` `viewsWritten.length` to `80`) backed by `31` non-duplicate `1993–2026` events (`13` EULA/shutdown + `18` statutory/judicial incl. adverse appellate rulings *Vernor*, *ReDigi*, *Tom Kabinet*, Cour de cassation `23-13.738`, and EC `C(2026) 4110` / `IP/26/1369`).
- **`P10.07-Q3` (Zero-Auth Adapter `#77` `software-ownership-revocation.ts`, `79` `src-p1007-*` Sources & `providers.yaml` `#79`)**: Register `providers.yaml` `#79` (`78 → 79`, comments preserved) and zero-auth Adapter `#77` (`id: 'software-ownership-revocation'`, `providerId: 'software-ownership-revocation-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`) with `p1007-` cache slugs. Emit JSONL-only (`79` live-verified non-colliding non-bare-root non-SPA `src-p1007-*` `metadata_only` sources [`30` OA `4,062` cites + `21` statutory/judicial/ECI + `28` platform/preservation/MediaWiki], `31` `policy_social_events`, `1` PRISMA `paper_10` log; `dup_urls = 4` exact), `0`-diff offline replay.
- **`P10.07-Q4` ("Disclosure-Without-Ownership" Regulatory Ceiling & Six-Pillar Licensor Counter-Evidence)**: Anchor the 9-section dossier in View `#78` (`153` `cloud_revocable` [`51.7%`] / `79` `offline_perpetual` [`26.7%`] / `64` `drm_tethered` [`21.6%`]; `0/10` terminal `cloud_revocable` games vs `9/11` terminal OSS fork survivals) and View `#79` (`13/18`), cover all `5` required verticals (Steam, Xbox, PlayStation, Ubisoft, Adobe) + Kindle/Apple/EA/Nintendo/Stadia/GOG controls, transatlantic exhaustion divergence, `2024–2026` statutory ceiling (`AB 2426`, UK `702074`, EU `ECI(2024)000007` → `C(2026) 4110` / `IP/26/1369`, DMCA §1201 `2024`), and `6` steelmanned licensor pillars with bidirectional falsification bounds and non-investment-advice framing.
- **`P10.07-Q5` (Pass `4p` Extension, Pass `4by`, Finding `#107` & Handoffs)**: Extend Pass `4p` for `digital_ownership_consumer_law`, append Pass `4by` (`6` guards + negative tests), author 9-section dossier (`>= 6,000`B), append Finding `#107` (`policy_or_macro_verdict`, strictly `79/79` `src-p1007-*` isolated), hand off cleanly to `P10.09`/`P10.10`/`P11.05`/`P11.07`, and update `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P10.07 [x]`) in Tick 2.

---

## Guardrails & Verified `2026-12-30` Live Upstream Quirks
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Metadata & Documentary Citations Only**: Zero software binaries, DRM-bypass artifacts, crack instructions, or copyrighted EULA snapshots. All `79` `src-p1007-*` rows emit `storage_mode: 'metadata_only'` (`local_path: null`; Phase 10 Wave 2 `phase10-cards.ts` generates isolated grounded digests).
  - **Non-Investment-Advice Rule**: Public publisher/platform analyses remain strictly academic economic and legal research (ban `"buy rating"`, `"strong buy"`, `"price target"`, `"investment advice"` phrases inside Finding `#107` and dossier recommendations).
  - **Write Policy (`packages/pipeline/src/staging.ts`)**: `sources` and `providers` are `upsert`; `policy_social_events`, `prisma_logs`, and `synthesis_findings` are `append_only`.
  - **Reservation Lock**: Keep `data.sec.gov/api/xbrl/companyfacts/` strictly reserved for `P11.01`.
- **Verified `2026-12-30` Live Upstream Quirks (All 7)**:
  1. **EU EUR-Lex AWS WAF `202` → Official EU Publications Office CELLAR REST API**: `eur-lex.europa.eu` returned empty `HTTP 202` AWS WAF challenges (never bypass). Official CELLAR endpoints (`https://publications.europa.eu/resource/celex/<CELEX>` with `Accept: application/xhtml+xml, text/html;q=0.9` + `Accept-Language: eng`) return `HTTP 200` Official Journal XHTML (`32019L0770` `237,296`B, `32009L0024` `58,073`B, `31993L0013` `37,247`B, `32022R2065` `838,166`B, `32024D1792` `13,566`B, `62011CJ0128` `95,974`B, `62018CJ0263` `111,067`B). Note `32024D1819` returned `404`; the real *Stop Destroying Videogames* registration decision CELEX is **`32024D1792`**.
  2. **Live `2026` European Commission *Stop Killing Games* APIs**: `https://register.eci.ec.europa.eu/core/api/register/details/2024/000007` (`142,702`B JSON) confirms `ECI(2024)000007` reached **`1,294,188`** verified signatures across `27` Member States, `SUBMITTED 2026-01-26`, `ANSWERED 2026-06-16`; paired with `https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/26/1369&language=en` (`10,156`B JSON) and `C(2026) 4110` PDF (`316,945`B) declining a binding legal obligation to keep games playable after commercial support ends, proposing instead an industry code of conduct and a year-end report on EU DCD `2019/770`.
  3. **WAF `403`, Auth `401`, `404` & SPA-Shell Exclusions (Zero Bypass)**: Excluded WAF-`403` `justia.com`, `accc.gov.au`, `amazon.com/gp/help`, `austlii.edu.au`, `hansard.parliament.uk`; auth-`401` CourtListener REST v4 search; `404` `zenodo.org/api/records/8161708` (actual VGHF Zenodo record is **`8161056`** / DOI `10.5281/zenodo.8161056`), stale `eff.org` paths, stale `ca2.uscourts.gov` PDF link; SPA shells `adobe.com/legal/terms.html` (`131` vis chars), `courdecassation.fr` (`44` vis chars), `accounts.nintendo.com` (`16` vis chars), `ubisoft.com/help` (`0` vis chars), `stopkillinggames.com/eci` (`134` vis chars). Grounded blocked/SPA texts via live `HTTP 200` Wayback `id_` captures (`ReDigi`, `ACCC v. Valve`, `Adobe Terms 2024`, `Adobe Legacy 2019`, `Amazon Kindle Terms 2024`, `NYT Kindle 1984 2009`, `Microsoft eBooks 2019`, `PlayStation/Discovery Dec 2023`, `Steam SSA Oct 2024`, `Google Stadia FAQ 2023`) and French Wikipedia MediaWiki API (`Steam|UFC-Que_Choisir`).
  4. **Eight Already-Canonical `P10.05` Sources Excluded (Prose Cross-Reference Only — Zero `canonical_url` Collisions)**: `src-p1005-valve-ssa`, `src-p1005-ubisoft-the-crew-wb`, `src-p1005-xbox-360-store-eol`, `src-p1005-ps-concord-offline`, `src-p1005-google-stadia-eol`, `src-p1005-gog-preservation`, `src-p1005-nintendo-3ds-wiiu-eshop`, and OpenAlex `W2399599430` (`src-p1005-oa-perzanowski-schultz-2016`).
  5. **Two Caught Wrong-Paper DOI Traps (Banned in Unit Tests)**: `10.2139/ssrn.3264556` (*Regulating Cryptographic Consensus Technology*, not Sganga 2018) and `10.2139/ssrn.2809826` (redirects in OpenAlex to `W2496690939` *A Interiorização do Ensino Superior*, not Perzanowski & Hoofnagle 2017 — real record is `W2405547358`, `10.31228/osf.io/kw7sx`).
  6. **Cross-Phase Isolation (`phase4-cards.ts` & `inventory:phase4`)**: Adding `isRing2cPolicyEvent` exclusion in `phase4-cards.ts` (`computePhase4SourceIds` + `indexAllTableRefs`) keeps Phase 4's locked `sources` at `652` (`0 / 7,856` `unfilled_gap`) and `phase4-cards` + `ring1b-cards` `0`-diff offline-replayable.
  7. **Exact `PrimarySourceSchema.source_kind` Enum**: Use ONLY valid enum members (`paper`, `policy_doc`, `court_docket`, `lab_blog`, `dataset`, `media_interview` — never `news` or `web_article`).

---

## Proposed Changes

### Component 1 — Schema, Phase 4 Isolation & Adapter `#77` (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Add `'digital_ownership_consumer_law'` to `PolicySocialEventSchema.category` enum.
- Add `'digital_ownership_eula_revocation'` and `'digital_ownership_statutory_law'` to `PolicySocialEventSchema.friction_domain` enum.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive tests for both new `digital_ownership_consumer_law` `friction_domain` values and negative tests rejecting unknown categories/domains.

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts`
- Add helper:
  ```ts
  const isRing2cPolicyEvent = (row: CanonicalRow): boolean =>
    row.category === 'digital_ownership_consumer_law' ||
    (typeof row.source_id === 'string' && row.source_id.startsWith('src-p10'))
  ```
- Exclude `isRing2cPolicyEvent(row)` in both `computePhase4SourceIds` (line 307) and `indexAllTableRefs` (inside `policy_social_events` loop), locking Phase 4 `sources` at `652` and preventing `phase4-cards` drift.

#### [NEW] `packages/pipeline/src/adapters/software-ownership-revocation.ts`
- Adapter metadata: `id: 'software-ownership-revocation'`, `providerId: 'software-ownership-revocation-sources'`, `ring: '2C'`, `paperId: 'paper_10'`, `requiredEnvVars: []`.
- Reuse `parseOpenAlexHistoryWork` & `extractPrimaryDocProof` from `./software-cohort-desktop.ts`, `WIKIMEDIA_USER_AGENT` from `./software-census-preweb.ts`, and `parseEcPresscornerDocument` from `./software-monetization-forensics.ts`.
- Add pure parsers:
  - `parseCellarXhtmlProof` (validates `>= 5,000` bytes XHTML and non-error payload; used with `Accept: application/xhtml+xml, text/html;q=0.9` + `Accept-Language: eng`).
  - `parseEciRegisterJson` (validates `comRegNum === 'ECI(2024)000007'`, `submission.totalSignatures === 1294188`, `status === 'ANSWERED'`).
  - `parseUkPetitionJson` (validates `data.id === 702074` and `signature_count >= 189000`).
  - `parseFederalRegisterDocJson` (validates non-empty `document_number` and `title`).
  - `parseZenodoRecordJson` (validates `id === 8161056` and `doi === '10.5281/zenodo.8161056'`).
  - `parsePdfHeaderProof` (validates `%PDF-` header and `>= 50,000` bytes for `ca9-vernor` and `ec-c2026-4110`).
- Raw cache layout under `.cache/raw/software-ownership-revocation/<YYYY-MM-DD>/` with `p1007-` slug prefix.
- Export: `SOFTWARE_OWNERSHIP_REVOCATION_SOURCES` (`79`), `SOFTWARE_OWNERSHIP_POLICY_EVENTS` (`31`), `BANNED_P1007_WRONG_DOIS` (`2`), `EXCLUDED_CANONICAL_P1007_URLS` (`8`), `parseCellarXhtmlProof`, `parseEciRegisterJson`, `parseUkPetitionJson`, `parseFederalRegisterDocJson`, `parseZenodoRecordJson`, `parsePdfHeaderProof`, `buildSoftwareOwnershipRevocationAdapter`, `softwareOwnershipRevocationAdapter`.
- Emit strictly JSONL: `sources` (`79` `src-p1007-*` `metadata_only`, `local_path: null`), `policy_social_events` (`31`), and `prisma_logs` (`1` `paper_10` log, `186 → 187`).

- **Complete `79` Verified Non-Colliding Non-Bare-Root Non-SPA `src-p1007-*` `PrimarySource` Table** (`30` OpenAlex + `21` statutory/judicial/ECI + `28` platform/preservation/MediaWiki; all `HTTP 200` on `2026-12-30`, `0` collisions, `0` `pathname === '/'`, `0` SPA shells, `0` `eur-lex` / `companyfacts`):

| # | `source_id` | Group | `source_kind` | `license_spdx` | Date / Cites | Exact Canonical URL (or OpenAlex DOI Lock) |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `src-p1007-oa-perzanowski-hoofnagle-2016` | OpenAlex (Buy Now) | `paper` | `CC0-1.0` | `2016-07-28` / `21` | `https://api.openalex.org/works/W2405547358` (`10.31228/osf.io/kw7sx`) |
| 2 | `src-p1007-oa-perzanowski-schultz-2014` | OpenAlex (Exhaustion) | `paper` | `CC0-1.0` | `2014-01-01` / `15` | `https://api.openalex.org/works/W2219941039` (`10.15779/z383k3r`) |
| 3 | `src-p1007-oa-reese-2003-first-sale` | OpenAlex (First Sale) | `paper` | `CC0-1.0` | `2003-01-01` / `64` | `https://api.openalex.org/works/W3121758885` (`10.2139/ssrn.463620`) |
| 4 | `src-p1007-oa-carver-2010-license` | OpenAlex (Copy Owner) | `paper` | `CC0-1.0` | `2010-01-01` / `26` | `https://api.openalex.org/works/W3124969997` (`10.15779/z38wt3b`) |
| 5 | `src-p1007-oa-mezei-2018-exhaustion` | OpenAlex (Exhaustion) | `paper` | `CC0-1.0` | `2018-02-01` / `18` | `https://api.openalex.org/works/W4251208562` (`10.1017/9781108135290`) |
| 6 | `src-p1007-oa-chapdelaine-2017-rights` | OpenAlex (User Rights) | `paper` | `CC0-1.0` | `2017-11-22` / `17` | `https://api.openalex.org/works/W4232934961` (`10.1093/oso/9780198754794.001.0001`) |
| 7 | `src-p1007-oa-radin-2012-boilerplate` | OpenAlex (Boilerplate) | `paper` | `CC0-1.0` | `2012-11-25` / `265` | `https://api.openalex.org/works/W653433213` (`10.23943/princeton/9780691155333.001.0001`) |
| 8 | `src-p1007-oa-bakos-marotta-2014` | OpenAlex (Fine Print) | `paper` | `CC0-1.0` | `2014-01-01` / `571` | `https://api.openalex.org/works/W3121736041` (`10.1086/674424`) |
| 9 | `src-p1007-oa-marotta-wurgler-2007` | OpenAlex (EULA Empiric) | `paper` | `CC0-1.0` | `2007-12-10` / `80` | `https://api.openalex.org/works/W2126036252` (`10.1111/j.1740-1461.2007.00104.x`) |
| 10 | `src-p1007-oa-marotta-wurgler-2008` | OpenAlex (EULA Comp) | `paper` | `CC0-1.0` | `2008-09-05` / `66` | `https://api.openalex.org/works/W2152897075` (`10.1111/j.1740-1461.2008.00130.x`) |
| 11 | `src-p1007-oa-lemley-2006-tou` | OpenAlex (Terms of Use) | `paper` | `CC0-1.0` | `2006-01-01` / `95` | `https://api.openalex.org/works/W7134259130` (`10.24926/265535.1524`) |
| 12 | `src-p1007-oa-ben-shahar-2009` | OpenAlex (Steelman Disc) | `paper` | `CC0-1.0` | `2009-01-01` / `187` | `https://api.openalex.org/works/W3123797065` (`10.1515/ercl.2009.1`) |
| 13 | `src-p1007-oa-ben-shahar-bargill-2013` | OpenAlex (Steelman EU) | `paper` | `CC0-1.0` | `2013-03-01` / `136` | `https://api.openalex.org/works/W3124978938` (`10.54648/cola2013039`) |
| 14 | `src-p1007-oa-sein-spindler-2019-p1` | OpenAlex (EU DCD Pt 1) | `paper` | `CC0-1.0` | `2019-08-21` / `58` | `https://api.openalex.org/works/W2971202654` (`10.1515/ercl-2019-0016`) |
| 15 | `src-p1007-oa-sein-spindler-2019-p2` | OpenAlex (EU DCD Pt 2) | `paper` | `CC0-1.0` | `2019-11-08` / `38` | `https://api.openalex.org/works/W2988185946` (`10.1515/ercl-2019-0022`) |
| 16 | `src-p1007-oa-staudenmayer-2020-dcd` | OpenAlex (EU DCD) | `paper` | `CC0-1.0` | `2020-05-01` / `43` | `https://api.openalex.org/works/W4285675654` (`10.54648/erpl2020012`) |
| 17 | `src-p1007-oa-helberger-2012-digital` | OpenAlex (Consumer Law) | `paper` | `CC0-1.0` | `2012-07-07` / `80` | `https://api.openalex.org/works/W3124048251` (`10.1007/s10603-012-9201-1`) |
| 18 | `src-p1007-oa-balkin-2017-governance` | OpenAlex (Priv Gov) | `paper` | `CC0-1.0` | `2017-01-01` / `321` | `https://api.openalex.org/works/W2756120017` (`10.2139/ssrn.3038939`) |
| 19 | `src-p1007-oa-samuelson-2003-drm` | OpenAlex (DRM Law) | `paper` | `CC0-1.0` | `2003-04-01` / `226` | `https://api.openalex.org/works/W1980769559` (`10.1145/641205.641229`) |
| 20 | `src-p1007-oa-mulligan-2003-drm` | OpenAlex (Personal Use) | `paper` | `CC0-1.0` | `2003-10-27` / `106` | `https://api.openalex.org/works/W1968499249` (`10.1145/947380.947391`) |
| 21 | `src-p1007-oa-newman-2012-best-before` | OpenAlex (Preservation) | `paper` | `CC0-1.0` | `2012-08-21` / `87` | `https://api.openalex.org/works/W4249290515` (`10.4324/9780203144268`) |
| 22 | `src-p1007-oa-sinha-2010-drm-free` | OpenAlex (Steelman DRM) | `paper` | `CC0-1.0` | `2010-02-05` / `166` | `https://api.openalex.org/works/W2126046076` (`10.1509/jm.74.2.40`) |
| 23 | `src-p1007-oa-danaher-2014-hadopi` | OpenAlex (Steelman Piracy) | `paper` | `CC0-1.0` | `2014-09-01` / `202` | `https://api.openalex.org/works/W3124159965` (`10.1111/joie.12056`) |
| 24 | `src-p1007-oa-ishihara-ching-2019` | OpenAlex (Steelman Resale) | `paper` | `CC0-1.0` | `2019-05-01` / `61` | `https://api.openalex.org/works/W3124204156` (`10.1287/mksc.2018.1142`) |
| 25 | `src-p1007-oa-shiller-2013-resale` | OpenAlex (Steelman Resale) | `paper` | `CC0-1.0` | `2013-09-24` / `36` | `https://api.openalex.org/works/W2142979762` (`10.1007/s11129-013-9139-x`) |
| 26 | `src-p1007-oa-givon-1995-piracy` | OpenAlex (Steelman Piracy) | `paper` | `CC0-1.0` | `1995-01-01` / `412` | `https://api.openalex.org/works/W2052937415` (`10.1177/002224299505900103`) |
| 27 | `src-p1007-oa-blackburn-2014-cheating` | OpenAlex (Steelman Bans) | `paper` | `CC0-1.0` | `2014-05-01` / `95` | `https://api.openalex.org/works/W2036131226` (`10.1145/2602570`) |
| 28 | `src-p1007-oa-peukert-windisch-2024` | OpenAlex (Copyright Econ) | `paper` | `CC0-1.0` | `2024-05-06` / `87` | `https://api.openalex.org/works/W4396700954` (`10.1111/joes.12632`) |
| 29 | `src-p1007-oa-danaher-2017-enforcement` | OpenAlex (Enforcement) | `paper` | `CC0-1.0` | `2017-01-23` / `80` | `https://api.openalex.org/works/W2583092043` (`10.1145/2979673`) |
| 30 | `src-p1007-oa-gordon-1982-fair-use` | OpenAlex (Fair Use) | `paper` | `CC0-1.0` | `1982-12-01` / `403` | `https://api.openalex.org/works/W8279381` (`10.2307/1122296`) |
| 31 | `src-p1007-ca-ab2426-statute` | Statute (CA LegInfo) | `policy_doc` | `Public-Domain` | `2024-09-24` | `https://leginfo.legislature.ca.gov/faces/billTextClient.xhtml?bill_id=202320240AB2426` |
| 32 | `src-p1007-eu-dcd-2019-770-cellar` | Statute (EU CELLAR) | `policy_doc` | `CC-BY-4.0` | `2019-05-20` | `https://publications.europa.eu/resource/celex/32019L0770` |
| 33 | `src-p1007-eu-software-2009-24-cellar` | Statute (EU CELLAR) | `policy_doc` | `CC-BY-4.0` | `2009-04-23` | `https://publications.europa.eu/resource/celex/32009L0024` |
| 34 | `src-p1007-eu-uctd-1993-13-cellar` | Statute (EU CELLAR) | `policy_doc` | `CC-BY-4.0` | `1993-04-05` | `https://publications.europa.eu/resource/celex/31993L0013` |
| 35 | `src-p1007-eu-dsa-2022-2065-cellar` | Statute (EU CELLAR) | `policy_doc` | `CC-BY-4.0` | `2022-10-19` | `https://publications.europa.eu/resource/celex/32022R2065` |
| 36 | `src-p1007-eu-skg-decision-2024-1792` | Decision (EU CELLAR) | `policy_doc` | `CC-BY-4.0` | `2024-06-19` | `https://publications.europa.eu/resource/celex/32024D1792` |
| 37 | `src-p1007-ec-eci-skg-register-api` | Official API (EC ECI) | `policy_doc` | `CC-BY-4.0` | `2026-06-16` | `https://register.eci.ec.europa.eu/core/api/register/details/2024/000007` |
| 38 | `src-p1007-ec-skg-ip-26-1369-api` | Official API (EC Press) | `policy_doc` | `CC-BY-4.0` | `2026-06-16` | `https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/26/1369&language=en` |
| 39 | `src-p1007-ec-skg-c2026-4110-pdf` | Official PDF (EC Answer) | `policy_doc` | `CC-BY-4.0` | `2026-06-16` | `https://citizens-initiative.europa.eu/document/download/75d642bc-6ff5-4713-b1cf-14f4aaf15869_en?filename=C_2026_4110_EN.pdf` |
| 40 | `src-p1007-cjeu-usedsoft-c128-11` | Ruling (EU CELLAR) | `court_docket` | `CC-BY-4.0` | `2012-07-03` | `https://publications.europa.eu/resource/celex/62011CJ0128` |
| 41 | `src-p1007-cjeu-tomkabinet-c263-18` | Ruling (EU CELLAR) | `court_docket` | `CC-BY-4.0` | `2019-12-19` | `https://publications.europa.eu/resource/celex/62018CJ0263` |
| 42 | `src-p1007-ca9-vernor-autodesk-2010` | Ruling (US CA9 PDF) | `court_docket` | `Public-Domain` | `2010-09-10` | `https://cdn.ca9.uscourts.gov/datastore/opinions/2010/09/10/09-35969.pdf` |
| 43 | `src-p1007-ca2-redigi-2018-wb` | Ruling (Wayback Justia) | `court_docket` | `Public-Domain` | `2018-12-12` | `https://web.archive.org/web/20230501000000id_/https://law.justia.com/cases/federal/appellate-courts/ca2/16-2321/16-2321-2018-12-12.html` |
| 44 | `src-p1007-uscode-17-109-cornell` | Statute (Cornell LII) | `policy_doc` | `Public-Domain` | `2024-01-01` | `https://www.law.cornell.edu/uscode/text/17/109` |
| 45 | `src-p1007-fr-dmca1201-2015` | Rule (Federal Register) | `policy_doc` | `Public-Domain` | `2015-10-28` | `https://www.federalregister.gov/api/v1/documents/2015-27212.json` |
| 46 | `src-p1007-fr-dmca1201-2018` | Rule (Federal Register) | `policy_doc` | `Public-Domain` | `2018-10-26` | `https://www.federalregister.gov/api/v1/documents/2018-23241.json` |
| 47 | `src-p1007-fr-dmca1201-2024` | Rule (Federal Register) | `policy_doc` | `Public-Domain` | `2024-10-28` | `https://www.federalregister.gov/api/v1/documents/2024-24563.json` |
| 48 | `src-p1007-uk-petition-702074-json` | Official API (UK Parl.) | `policy_doc` | `OGL-UK-3.0` | `2025-11-04` | `https://petition.parliament.uk/petitions/702074.json` |
| 49 | `src-p1007-uk-dmcc-act-2024` | Statute (UK Legis.) | `policy_doc` | `OGL-UK-3.0` | `2024-05-24` | `https://www.legislation.gov.uk/ukpga/2024/13/contents/enacted` |
| 50 | `src-p1007-uk-cra-2015` | Statute (UK Legis.) | `policy_doc` | `OGL-UK-3.0` | `2015-03-26` | `https://www.legislation.gov.uk/ukpga/2015/15/part/1/chapter/3/enacted` |
| 51 | `src-p1007-accc-valve-2016-wb` | Ruling (Wayback ACCC) | `court_docket` | `CC-BY-4.0` | `2016-03-29` | `https://web.archive.org/web/20240101000000id_/https://www.accc.gov.au/media-release/federal-court-finds-valve-made-misleading-representations-about-consumer-guarantees` |
| 52 | `src-p1007-steam-ssa-oct2024-wb` | EULA (Wayback Steam) | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-10-15` | `https://web.archive.org/web/20241015000000id_/https://store.steampowered.com/subscriber_agreement/` |
| 53 | `src-p1007-steam-refunds` | Policy (Valve/Steam) | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-01-01` | `https://store.steampowered.com/steam_refunds/` |
| 54 | `src-p1007-steam-vac-faq` | Ban Policy (Valve VAC) | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-01-01` | `https://help.steampowered.com/en/faqs/view/571A-97DA-70E9-FF74` |
| 55 | `src-p1007-steam-restricted-account` | Ban Policy (Valve) | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-01-01` | `https://help.steampowered.com/en/faqs/view/4F62-35F9-F395-5C23` |
| 56 | `src-p1007-steam-families-2024` | Policy (Valve News) | `lab_blog` | `LicenseRef-Valve-Docs` | `2024-03-18` | `https://store.steampowered.com/news/app/593110/view/4149575031735702628` |
| 57 | `src-p1007-msft-services-agreement` | EULA (Microsoft MSA) | `policy_doc` | `LicenseRef-Microsoft-Docs` | `2024-09-30` | `https://www.microsoft.com/en-us/servicesagreement/` |
| 58 | `src-p1007-xbox-strike-system-2023` | Ban Policy (Xbox Wire) | `lab_blog` | `LicenseRef-Microsoft-News` | `2023-08-15` | `https://news.xbox.com/en-us/2023/08/15/xbox-enforcement-strike-system/` |
| 59 | `src-p1007-xbox-community-standards` | Ban Policy (Xbox) | `policy_doc` | `LicenseRef-Microsoft-Docs` | `2024-01-01` | `https://www.xbox.com/en-US/legal/community-standards` |
| 60 | `src-p1007-msft-ebooks-eol-2019-wb` | Shutdown (Wayback MSFT) | `policy_doc` | `LicenseRef-Microsoft-Docs` | `2019-06-01` | `https://web.archive.org/web/20190601000000id_/https://support.microsoft.com/en-us/help/4497396/books-in-microsoft-store-faq` |
| 61 | `src-p1007-psn-terms-of-service` | EULA (Sony PSN US) | `policy_doc` | `LicenseRef-Sony-Legal` | `2024-01-01` | `https://www.playstation.com/en-us/legal/psn-terms-of-service/` |
| 62 | `src-p1007-ps3-vita-reversal-2021` | Reversal (PS Blog) | `lab_blog` | `LicenseRef-Sony-Blog` | `2021-04-19` | `https://blog.playstation.com/2021/04/19/playstation-store-on-ps3-and-ps-vita-will-continue-operations/` |
| 63 | `src-p1007-ps-video-discovery-2023-wb` | Shutdown (Wayback PSN) | `policy_doc` | `LicenseRef-Sony-Legal` | `2023-12-02` | `https://web.archive.org/web/20231202000000id_/https://www.playstation.com/en-us/legal/psvideocontent/` |
| 64 | `src-p1007-ubisoft-terms-of-use` | EULA (Ubisoft) | `policy_doc` | `LicenseRef-Ubisoft-Legal` | `2024-01-01` | `https://legal.ubi.com/termsofuse/en-US` |
| 65 | `src-p1007-adobe-terms-2024-wb` | EULA (Wayback Adobe) | `policy_doc` | `LicenseRef-Adobe-Legal` | `2024-06-20` | `https://web.archive.org/web/20240620000000id_/https://www.adobe.com/legal/terms.html` |
| 66 | `src-p1007-adobe-tou-blog-2024` | Clarification (Adobe) | `lab_blog` | `LicenseRef-Adobe-Blog` | `2024-06-10` | `https://blog.adobe.com/en/publish/2024/06/10/updating-adobes-terms-of-use` |
| 67 | `src-p1007-adobe-legacy-eol-2019-wb` | Shutdown (Wayback Adobe) | `lab_blog` | `LicenseRef-Adobe-Blog` | `2019-05-15` | `https://web.archive.org/web/20190515000000id_/https://theblog.adobe.com/changes-to-creative-cloud-download-availability/` |
| 68 | `src-p1007-adobe-type1-eol-2023` | Deprecation (Adobe) | `policy_doc` | `LicenseRef-Adobe-Docs` | `2023-01-01` | `https://helpx.adobe.com/fonts/kb/postscript-type-1-fonts-end-of-support.html` |
| 69 | `src-p1007-amazon-kindle-terms-2024-wb` | EULA (Wayback Amazon) | `policy_doc` | `LicenseRef-Amazon-Legal` | `2024-11-01` | `https://web.archive.org/web/20241101000000id_/https://www.amazon.com/gp/help/customer/display.html?nodeId=201014950` |
| 70 | `src-p1007-kindle-1984-nyt-2009-wb` | Press Record (WB NYT) | `media_interview` | `LicenseRef-NYT-Archive` | `2009-07-18` | `https://web.archive.org/web/20230501000000id_/https://www.nytimes.com/2009/07/18/technology/companies/18amazon.html` |
| 71 | `src-p1007-apple-media-terms` | EULA (Apple Media) | `policy_doc` | `LicenseRef-Apple-Legal` | `2024-09-16` | `https://www.apple.com/legal/internet-services/itunes/us/terms.html` |
| 72 | `src-p1007-ea-user-agreement` | EULA (Electronic Arts) | `policy_doc` | `LicenseRef-EA-Legal` | `2024-01-01` | `https://tos.ea.com/legalapp/WEBTERMS/US/en/PC/` |
| 73 | `src-p1007-nintendo-3ds-wiiu-online` | Shutdown (Nintendo) | `policy_doc` | `LicenseRef-Nintendo-Docs` | `2024-04-08` | `https://en-americas-support.nintendo.com/app/answers/detail/a_id/63227` |
| 74 | `src-p1007-gog-user-agreement` | Counter-EULA (GOG) | `policy_doc` | `LicenseRef-GOG-Legal` | `2024-01-01` | `https://support.gog.com/hc/en-us/articles/212632089-GOG-User-Agreement` |
| 75 | `src-p1007-google-stadia-faq-wb` | Refund FAQ (WB Stadia) | `policy_doc` | `LicenseRef-Google-Docs` | `2023-01-18` | `https://web.archive.org/web/20230118000000id_/https://support.google.com/stadia/answer/12790109?hl=en` |
| 76 | `src-p1007-vghf-reissue-zenodo-2023` | Survey (VGHF Zenodo) | `dataset` | `CC-BY-4.0` | `2023-07-10` | `https://zenodo.org/api/records/8161056` |
| 77 | `src-p1007-vghf-dmca-2024` | Statement (VGHF) | `lab_blog` | `LicenseRef-VGHF-Docs` | `2024-10-25` | `https://gamehistory.org/dmca-2024/` |
| 78 | `src-p1007-skg-faq` | Campaign (SKG FAQ) | `policy_doc` | `LicenseRef-SKG-Docs` | `2024-07-31` | `https://www.stopkillinggames.com/faq` |
| 79 | `src-p1007-wp-fr-valve-cass-2024` | MediaWiki API (FR WP) | `dataset` | `CC-BY-SA-4.0` | `2024-10-23` | `https://fr.wikipedia.org/w/api.php?action=query&titles=Steam%7CUFC-Que_Choisir&prop=info&format=json` |

*(OpenAlex citation sum = **`4,062`** across `30/30` works, mean **`135.4`**, `1982-12-01` to `2024-05-06`. All non-`Public-Domain`/non-`CC0` webpage SPDX tags to be confirmed against cached footers during Tick 2.)*

- **Complete `31`-Row `policy_social_events` Table** (`category: 'digital_ownership_consumer_law'`, `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, `hazard_class: null`, unique `(date, docket_or_statute_id, legal_posture)` tuples; `13` `digital_ownership_eula_revocation` + `18` `digital_ownership_statutory_law`; `100%` `linked_org_ids` verified in `orgs.yaml`, `100%` `source_id` strictly `src-p1007-*`):

| # | `event_id` | Date | ISO2 | `friction_domain` | `legal_posture` | `impact_direction` | `docket_or_statute_id` | `linked_org_ids` | `source_id` |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `pse-p1007-amazon-kindle-1984-2009` | `2009-07-17` | US | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `constraining` | `Amazon-Kindle-1984-Remote-Deletion-2009` | `amazon` | `src-p1007-kindle-1984-nyt-2009-wb` |
| 2 | `pse-p1007-adobe-legacy-eol-2019` | `2019-05-15` | US | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `constraining` | `Adobe-CC-Legacy-Versions-EOL-2019` | `adobe` | `src-p1007-adobe-legacy-eol-2019-wb` |
| 3 | `pse-p1007-msft-ebooks-shutdown-2019` | `2019-07-01` | US | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `constraining` | `Microsoft-Store-eBooks-DRM-Shutdown-2019` | `microsoft` | `src-p1007-msft-ebooks-eol-2019-wb` |
| 4 | `pse-p1007-sony-ps3-vita-reversal-2021` | `2021-04-19` | JP | `digital_ownership_eula_revocation` | `commercial_agreement_or_mou` | `accelerating` | `SIE-PS3-PSVita-Store-Closure-Reversal-2021` | `sony-interactive` | `src-p1007-ps3-vita-reversal-2021` |
| 5 | `pse-p1007-adobe-type1-fonts-eol-2023` | `2023-01-31` | US | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `constraining` | `Adobe-PostScript-Type1-EOL-2023` | `adobe` | `src-p1007-adobe-type1-eol-2023` |
| 6 | `pse-p1007-google-stadia-refunds-2023` | `2023-01-18` | US | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `mixed` | `Google-Stadia-Shutdown-Full-Refunds-2023` | `alphabet` | `src-p1007-google-stadia-faq-wb` |
| 7 | `pse-p1007-xbox-enforcement-strikes-2023` | `2023-08-15` | US | `digital_ownership_eula_revocation` | `statutory_rule_or_guidance` | `mixed` | `Microsoft-Xbox-8-Strike-Enforcement-2023` | `microsoft` | `src-p1007-xbox-strike-system-2023` |
| 8 | `pse-p1007-sony-psn-discovery-2023` | `2023-12-01` | JP | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `mixed` | `SIE-PSN-Discovery-Removal-Notice-2023` | `sony-interactive,warner-bros-games` | `src-p1007-ps-video-discovery-2023-wb` |
| 9 | `pse-p1007-nintendo-3ds-wiiu-online-2024` | `2024-04-08` | JP | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `constraining` | `Nintendo-3DS-WiiU-Online-Shutdown-2024` | `nintendo` | `src-p1007-nintendo-3ds-wiiu-online` |
| 10 | `pse-p1007-adobe-tou-clarification-2024` | `2024-06-10` | US | `digital_ownership_eula_revocation` | `statutory_rule_or_guidance` | `mixed` | `Adobe-General-TOU-Update-2024-06` | `adobe` | `src-p1007-adobe-tou-blog-2024` |
| 11 | `pse-p1007-ubisoft-tou-revocation-2024` | `2024-04-12` | FR | `digital_ownership_eula_revocation` | `enforcement_or_moratorium` | `constraining` | `Ubisoft-TOU-The-Crew-License-Revocation-2024` | `ubisoft` | `src-p1007-ubisoft-terms-of-use` |
| 12 | `pse-p1007-steam-ssa-license-notice-2024` | `2024-10-15` | US | `digital_ownership_eula_revocation` | `statutory_rule_or_guidance` | `mixed` | `Valve-Steam-SSA-License-Disclosure-2024` | `valve` | `src-p1007-steam-ssa-oct2024-wb` |
| 13 | `pse-p1007-apple-ea-revocable-terms-2024` | `2024-09-16` | US | `digital_ownership_eula_revocation` | `statutory_rule_or_guidance` | `constraining` | `Apple-Media-Services-TOS-Revocability-2024` | `apple,electronic-arts` | `src-p1007-apple-media-terms` |
| 14 | `pse-p1007-eu-uctd-1993` | `1993-04-05` | EU | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `accelerating` | `Directive-93-13-EEC` | `european-commission` | `src-p1007-eu-uctd-1993-13-cellar` |
| 15 | `pse-p1007-eu-software-dir-2009` | `2009-04-23` | EU | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `accelerating` | `Directive-2009-24-EC` | `european-commission` | `src-p1007-eu-software-2009-24-cellar` |
| 16 | `pse-p1007-us-vernor-v-autodesk-2010` | `2010-09-10` | US | `digital_ownership_statutory_law` | `appellate_ruling` | `constraining` | `621-F3d-1102-Vernor-v-Autodesk` | `autodesk` | `src-p1007-ca9-vernor-autodesk-2010` |
| 17 | `pse-p1007-eu-cjeu-usedsoft-2012` | `2012-07-03` | EU | `digital_ownership_statutory_law` | `appellate_ruling` | `accelerating` | `CJEU-C-128-11-UsedSoft` | `oracle` | `src-p1007-cjeu-usedsoft-c128-11` |
| 18 | `pse-p1007-uk-cra-2015` | `2015-03-26` | GB | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `accelerating` | `UK-Consumer-Rights-Act-2015` | `other-government` | `src-p1007-uk-cra-2015` |
| 19 | `pse-p1007-us-dmca-1201-2015` | `2015-10-28` | US | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `mixed` | `80-FR-65944-DMCA-1201-2015` | `us-congress` | `src-p1007-fr-dmca1201-2015` |
| 20 | `pse-p1007-au-accc-v-valve-2016` | `2016-03-29` | AU | `digital_ownership_statutory_law` | `trial_verdict` | `accelerating` | `2016-FCA-196-ACCC-v-Valve` | `valve` | `src-p1007-accc-valve-2016-wb` |
| 21 | `pse-p1007-us-capitol-v-redigi-2018` | `2018-12-12` | US | `digital_ownership_statutory_law` | `appellate_ruling` | `constraining` | `910-F3d-649-Capitol-v-ReDigi` | `other-government` | `src-p1007-ca2-redigi-2018-wb` |
| 22 | `pse-p1007-eu-dcd-2019-770` | `2019-05-20` | EU | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `accelerating` | `Directive-EU-2019-770` | `european-commission` | `src-p1007-eu-dcd-2019-770-cellar` |
| 23 | `pse-p1007-eu-cjeu-tomkabinet-2019` | `2019-12-19` | EU | `digital_ownership_statutory_law` | `appellate_ruling` | `constraining` | `CJEU-C-263-18-Tom-Kabinet` | `european-commission` | `src-p1007-cjeu-tomkabinet-c263-18` |
| 24 | `pse-p1007-eu-dsa-2022-2065` | `2022-10-19` | EU | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `accelerating` | `Regulation-EU-2022-2065-Arts-17-21` | `european-commission` | `src-p1007-eu-dsa-2022-2065-cellar` |
| 25 | `pse-p1007-uk-dmcc-act-2024` | `2024-05-24` | GB | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `accelerating` | `UK-DMCC-Act-2024-c13` | `other-government` | `src-p1007-uk-dmcc-act-2024` |
| 26 | `pse-p1007-eu-skg-eci-registered-2024` | `2024-06-19` | EU | `digital_ownership_statutory_law` | `agency_inquiry_or_clearance` | `accelerating` | `Decision-EU-2024-1792-ECI-2024-000007` | `european-commission` | `src-p1007-eu-skg-decision-2024-1792` |
| 27 | `pse-p1007-ca-ab2426-enacted-2024` | `2024-09-24` | US | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `mixed` | `CA-AB-2426-Bus-Prof-17500-6` | `california-legislature` | `src-p1007-ca-ab2426-statute` |
| 28 | `pse-p1007-fr-cass-valve-2024` | `2024-10-23` | FR | `digital_ownership_statutory_law` | `appellate_ruling` | `constraining` | `Cass-Civ1-23-13738-UFC-v-Valve` | `valve` | `src-p1007-wp-fr-valve-cass-2024` |
| 29 | `pse-p1007-us-dmca-1201-2024` | `2024-10-28` | US | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `constraining` | `89-FR-85437-DMCA-1201-2024` | `us-congress` | `src-p1007-fr-dmca1201-2024` |
| 30 | `pse-p1007-uk-petition-702074-debate-2025` | `2025-11-04` | GB | `digital_ownership_statutory_law` | `agency_inquiry_or_clearance` | `mixed` | `UK-Parliament-Petition-702074` | `other-government` | `src-p1007-uk-petition-702074-json` |
| 31 | `pse-p1007-ec-skg-answer-ip26-1369` | `2026-06-16` | EU | `digital_ownership_statutory_law` | `statutory_rule_or_guidance` | `mixed` | `C-2026-4110-IP-26-1369` | `european-commission` | `src-p1007-ec-skg-ip-26-1369-api` |

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Export and register `softwareOwnershipRevocationAdapter` as Adapter **`#77`** in `ADAPTER_REGISTRY`.
- Add rate-limit buckets `'software-ownership-revocation-sources': { minIntervalMs: 180, maxConcurrent: 2 }` and `'software-ownership-revocation': { minIntervalMs: 180, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.

#### [NEW] `packages/pipeline/test/software-ownership-revocation.test.ts`
- Deterministic tests covering: (1) `79` unique `src-p1007-*` specs (`30` OA + `21` statutory/judicial/ECI + `28` platform/preservation/MediaWiki), valid `PrimarySourceSchema.source_kind` values, banning `2` wrong-paper DOIs (`10.2139/ssrn.3264556`, `10.2139/ssrn.2809826`), excluding all `8` canonical `P10.05` overlaps, zero bare-root URLs, zero `eur-lex.europa.eu` WAF-`202` URLs, zero `data.sec.gov/api/xbrl/companyfacts/` URLs, and zero `canonical_url` collisions against `data/observations/sources.jsonl` (filtering out `src-p1007-*` post-merge); (2) `31` `policy_social_events` valid under `PolicySocialEventSchema`, `13` EULA + `18` statutory, unique `(date, docket_or_statute_id, legal_posture)` tuples, `100%` `src-p1007-*` `source_id`s, `content_modality === 'infrastructure_non_ip'`; (3) pure parser tests (`parseCellarXhtmlProof`, `parseEciRegisterJson`, `parseUkPetitionJson`, `parseFederalRegisterDocJson`, `parseZenodoRecordJson`, `parsePdfHeaderProof`); and (4) `0`-diff / `0`-conflict offline replay.

---

### Component 2 — SQLite View `#79`, Validator Pass `4p` Extension & Pass `4by` (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#79` (`v_digital_ownership_revocation_events`)** (`78 → 79` SQL / `79 → 80` JSON exports):
  ```sql
  CREATE VIEW v_digital_ownership_revocation_events AS
  SELECT
    p.event_id,
    p.date,
    CAST(SUBSTR(p.date, 1, 4) AS INTEGER) AS year_int,
    p.country_iso2,
    p.jurisdiction,
    p.category,
    p.friction_domain,
    CASE
      WHEN p.friction_domain = 'digital_ownership_eula_revocation' THEN 'eula_lockout_or_shutdown'
      ELSE 'statutory_or_judicial_countermovement'
    END AS event_regime,
    p.impact_direction,
    p.docket_or_statute_id,
    p.legal_posture,
    p.evidence_tier,
    p.linked_org_ids,
    json_array_length(COALESCE(p.linked_org_ids, '[]')) AS linked_org_count,
    p.summary,
    p.source_id,
    ps.title AS source_title,
    ps.canonical_url AS source_url,
    ps.license_spdx,
    ps.content_sha256
  FROM policy_social_events p
  JOIN sources ps ON ps.source_id = p.source_id
  WHERE p.category = 'digital_ownership_consumer_law'
  ORDER BY p.date ASC, p.friction_domain ASC, p.event_id ASC
  ```

#### [MODIFY] `packages/cli/src/validator.ts`
- Extend **Pass `4p`** with `if (category === 'digital_ownership_consumer_law')`: require `contentModality === 'infrastructure_non_ip'`, `bilateralTheater === null`, `hazardClass === null`, non-null `docket` & `posture` & `evidenceTier`, and `frictionDomain === 'digital_ownership_eula_revocation' || frictionDomain === 'digital_ownership_statutory_law'`.
- Append **Pass `4by`** after Pass `4bx` (gated cleanly on `p4bySources.length > 0 || p4byEvents.length > 0 || p4byFindings.length > 0`) enforcing **`6` mechanical guards**:
  1. `>= 79` `src-p1007-*` sources; zero duplicate/bare-root/`eur-lex.europa.eu`/`data.sec.gov/api/xbrl/companyfacts/` URLs; lowercase 64-hex non-repeated non-synthetic-JSON SHA-256; Wave-2-safe `storage_mode`; `100%` (`79/79`) cited across `policy_social_events` + Finding `#107` (`0` unreferenced).
  2. `>= 31` `digital_ownership_consumer_law` events (`>= 13` `digital_ownership_eula_revocation` + `>= 18` `digital_ownership_statutory_law`); strict `src-p1007-*` `source_id` isolation (`0` cross-phase bleed); `content_modality === 'infrastructure_non_ip'` (protecting `v_copyright_litigation_timeline` at `46` rows).
  3. Paper XII Finding `#107` (`step_id === 'P10.07'`): `>= 1` row; `finding_kind === 'policy_or_macro_verdict'`; strictly `src-p1007-*` `source_ids` covering all `79/79` IDs (`0` cross-phase bleed); `baseline >= 20`, `counter >= 120`, `falsification >= 80`; links `mech-digital-ownership-erosion-sovereign-software-backlash` and `blk/liability-insurability-trust`; zero bash-`$` corruption; non-investment-advice hygiene.
  4. Dossier `content/software/digital-ownership-revocation-and-law.md` exists, `>= 6,000` bytes, zero `file://`, zero `U+FFFD`, zero disallowed control chars, zero bash-`$`, non-investment-advice hygiene, and contains required anchors (`Steam`, `Xbox`, `PlayStation`, `Ubisoft`, `Adobe`, `Stop Killing Games`, `AB 2426`, `2019/770`, `Counter-Evidence`, `Falsification`).
  5. Prerequisite & Phase 4 non-regression (`software_product_cohort >= 296`, `software_supply_series >= 1004`, `orgs >= 559`, non-`digital_ownership_consumer_law` `policy_social_events === 185`).
  6. Live statutory & judicial provenance floor (`>= 20` `src-p1007-*` `policy_doc` or `court_docket` rows excluding platform EULAs/FAQs — OR specifically `>= 20` rows with `source_kind IN ('policy_doc','court_docket')` matched against non-commercial/official statutory/judicial hosts — with valid SHA-256).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(80)`.
- Add Pass `4p` `digital_ownership_consumer_law` test and **Pass `4by` negative unit test suite (`>= 7` failure assertions)**: (a) unreferenced `src-p1007-*` source, (b) banned `eur-lex.europa.eu` / `companyfacts` URL, (c) synthetic JSON-metadata SHA + bare-root URL, (d) cross-phase bleed (`src-p1005-*`) inside `policy_social_events` or Finding `#107`, (e) wrong `content_modality` leaking into `v_copyright_litigation_timeline`, (f) missing mechanism link / short `counter_evidence_and_limits` / banned investment-advice phrase, and (g) missing dossier anchor `"2019/770"` / `file://` URI / under-`6,000`B dossier.

---

### Component 3 — Canonical Data, 9-Section Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `software-ownership-revocation-sources` (`#79`, `ring: '2C'`, `tier: A4`, `auth_mode: none`, `license_spdx: 'CC0-1.0'`, `canonical_targets: ['sources', 'policy_social_events']`), preserving all YAML comments (`78 → 79`).

#### [MODIFY] `data/observations/sources.jsonl`, `data/macro/policy-social-events.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync software-ownership-revocation && bun run merge <run-id> --apply` (expected: `sources: 3,334 → 3,413`, `dup_urls = 4` exact; `policy_social_events: 185 → 216`; `prisma_logs: 186 → 187`).

#### [NEW] `content/software/digital-ownership-revocation-and-law.md`
- SQLite-anchored **9-section dossier** (`>= 6,000` bytes):
  1. **Executive Verdict & Non-Investment-Advice Compliance Banner**: `pooledDigitalOwnershipScore: null`; strictly academic legal/economic research.
  2. **Live SQLite Revocability & Event Ledger Rollup**: View `#78` (`n = 296`: `153` `cloud_revocable` [`51.7%`], `79` `offline_perpetual` [`26.7%`], `64` `drm_tethered` [`21.6%`]; `0/10` terminal `cloud_revocable` game shutdowns granting fork rights vs. `9/11` terminal OSS fork survivals) + View `#79` (`n = 31`: `13` EULA/shutdown + `18` statutory/judicial).
  3. **Five-Vertical Primary EULA, Account-Ban Lockout & Shutdown Forensics**: Steam/Valve (`SSA Oct 2024`, VAC, Restricted Accounts, Refunds, Families), Xbox/Microsoft (`MSA`, 8-Strike System, eBooks DRM Shutdown `2019`), PlayStation/Sony (`PSN TOS`, PS3/Vita `2021` reversal, PSN/Discovery `2023` removal notice), Ubisoft (`TOU`, *The Crew*), Adobe/Cloud Creative Tools (`Jun 2024 TOU`, Legacy CC EOL `2019`, Type 1 Fonts `2023`), plus Amazon Kindle (`1984` deletion `2009`, Kindle Store Terms), Apple Media Services, EA User Agreement, Nintendo 3DS/Wii U (`2024`), Google Stadia (`2023` full refunds), and GOG User Agreement control.
  4. **Transatlantic Digital Exhaustion Jurisprudence**: US (`17 U.S.C. §109`, *Vernor v. Autodesk* `621 F.3d 1102`, *Capitol Records v. ReDigi* `910 F.3d 649`) vs. EU (`Directive 2009/24/EC`, CJEU *UsedSoft* `C-128/11` vs. *Tom Kabinet* `C-263/18`, French Cour de cassation *UFC-Que Choisir v. Valve* `23-13.738`).
  5. **`2024–2026` Statutory Counter-Movements & the "Disclosure-Without-Ownership" Ceiling**: CA `AB 2426` (`Cal. Bus. & Prof. Code §17500.6`), *Stop Killing Games* EU Citizens' Initiative (`Decision (EU) 2024/1792`, `ECI(2024)000007`: `1,294,188` verified signatures across `27` Member States, submitted `2026-01-26`, formally answered `2026-06-16` via `C(2026) 4110` / `IP/26/1369` declining binding legal playability mandate for a voluntary code of conduct), UK Petition `702074` (`189,886` signatures, `2025-02-03` DCMS response, `2025-11-04` Commons debate) + CRA `2015` / DMCC Act `2024`, EU DCD `(EU) 2019/770`, EU DSA `(EU) 2022/2065` Arts. 17–21, DMCA §1201 (`2015`/`2018`/`2024`) vs. VGHF Zenodo `8161056` (`87%` pre-2010 unavailability), and *ACCC v. Valve* (`[2016] FCA 196`).
  6. **Six-Pillar Steelmanned Licensor & Platform Counter-Evidence**: (1) persistent server/live-ops/anti-cheat OPEX; (2) expiring third-party music/car/brand licenses; (3) anti-cheat/fraud/abuse account bans (`Blackburn et al. 2014`); (4) non-degrading digital resale cannibalization & piracy trade-offs (`Ishihara & Ching 2019`, `Shiller 2013`, `Danaher et al. 2014`, `Givon et al. 1995`); (5) mandated-disclosure illusion (`Ben-Shahar 2009`, `Bar-Gill & Ben-Shahar 2013`, `Bakos et al. 2014`); (6) voluntary industry mitigation & full-refund precedents (Stadia, *Concord*, PS3/Vita, Discovery renewal, Steam Families, Xbox 360/Nintendo redownloads, GOG Preservation Program).
  7. **Bidirectional Falsification Matrix**: Concrete legal/empirical thresholds that would break the "Disclosure-Without-Ownership" ceiling vs. confirm permanent convergence on licensed access.
  8. **`79`-Source Provenance Summary & Downstream Handoffs (`P10.09`, `P10.10`, `P11.05`, `P11.07`)**: Live SQLite citation sums (`4,062` cites), EU CELLAR / EC APIs, excluded `P10.05` overlaps, banned DOI traps.
  9. **References (`src-p1007-*`, `metadata_only`)**: Full table of all `79` `src-p1007-*` IDs.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#107`**: `find-digital-ownership-revocation-disclosure-without-ownership-ceiling-2026` (`step_id: 'P10.07'`, `finding_kind: 'policy_or_macro_verdict'`, `rings: ['2C', '2D', '3D', '4']`, `paper_ids: ['paper_10', 'paper_11', 'paper_9', 'paper_5', 'paper_12']`, `evidence_tier: 'E3_LEGAL_REGULATORY_RECORD'`, `confidence_level: 'high'`, `linked_mechanism_ids: ['mech-digital-ownership-erosion-sovereign-software-backlash']`, `linked_blocker_ids: ['blk/liability-insurability-trust']`, `linked_regime_ids: ['regime-b-jagged-tool-ai', 'regime-c-multi-wave-scurves', 'regime-d-physical-institutional-saturation']`, strictly citing all **`79/79` `src-p1007-*` IDs**; `synthesis_findings: 106 → 107`).
- Update `ATTRIBUTION.md` (`software-ownership-revocation-sources`), `AGENTS.md` §6 (`P10.07` quirks, Adapter `#77`, View `#79`, Pass `4p` extension + Pass `4by`, `85,316` total canonical rows), and mark `P10.07` `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS has_sha, SUM(citation_count) AS cites FROM sources WHERE source_id LIKE 'src-p1007-%'"` *(expect `79`, `79`, `~4062`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4` exact)*
   - `bun run query "SELECT friction_domain, event_regime, COUNT(*) AS n FROM v_digital_ownership_revocation_events GROUP BY friction_domain, event_regime"` *(expect `13` EULA/shutdown, `18` statutory/judicial)*
   - `bun run query "SELECT COUNT(*) AS cl_rows FROM v_copyright_litigation_timeline"` *(expect `46` unchanged)*
   - `bun run query "SELECT ownership_revocability_tier, COUNT(*) AS n FROM v_software_product_cohort GROUP BY ownership_revocability_tier ORDER BY n DESC"` *(expect `153`, `79`, `64`)*
   - `bun run query "SELECT COUNT(*) AS bad_urls FROM sources WHERE source_id LIKE 'src-p1007-%' AND (canonical_url LIKE '%eur-lex.europa.eu%' OR canonical_url LIKE '%api/xbrl/companyfacts%')" ` *(expect `0`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `ECI(2024)000007` signature totals (`1,294,188` across `27` Member States) and June 16, 2026 `IP/26/1369` / `C(2026) 4110` text directly against cached official EC API JSONs and PDF; cross-check UK Petition `702074` (`189,886`), CA `AB 2426`, and VGHF Zenodo `8161056`.
   - Verify `inventory:phase4` remains locked at `sources: 652` and `0 / 7,856` `unfilled_gap`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/software-ownership-revocation.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts`
   - `bun run sync software-ownership-revocation --offline --dry-run` (`0` diffs, `0` conflicts)
   - `bun run sync phase4-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` (`0` diffs, `0` conflicts)
2. **Clean Staging & Full CI**: `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**: `bun run runner:commit --message "auto(P10.07): digital ownership revocation, account bans & statutory counter-movements" --branch auto/phases-4-8 --mode implement --unit phase_10_step_07 --step P10.07 --json`.
