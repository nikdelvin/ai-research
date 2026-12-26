# Implementation Plan — `P4.09` (Governments, Bilateral Tensions, Export Controls & Geopolitical Conflict Scenarios Audit)

## Goal Description
Audit exact bilateral tensions, statutory export-control ladders, retaliatory mineral regimes, allied licensing friction, and military/gray-zone escalation scenarios across **US–China**, **China–Taiwan**, **US–Netherlands–Japan–Germany**, and the **Korean Peninsula** (`2020–2026`). Extend `PolicySocialEventSchema` additively (keeping the **`55`-table manifest**, preserving Ring 1B's **`46`-row `v_copyright_litigation_timeline`**, and adding SQL view #26 **`v_geopolitical_export_controls`** -> `27` JSON exports), register `6` missing WFE/memory `chipmaker` orgs in `data/registries/orgs.yaml` (`154 -> 160`, `3` new SEC CIKs), append `22–28` deep-linked `metadata_only` `PrimarySource` rows anchored by `13` live Public-Domain Federal Register API rule documents (`2020–2026`) and `3` USGS MCS 2026 PDFs (`graphite`, `antimony`, `tungsten`) plus CSIS/Rhodium/RAND/CRS and allied/MOFCOM disclosures (honest `content_sha256: null` on WAF-403 hosts), append `28–34` `infrastructure_non_ip` events to `data/macro/policy-social-events.jsonl` (`46 -> 74–80`), tighten `validator.ts` **Pass `4p`** with `5` zero-regression invariants (+ negative & schema tests), author SQLite-anchored dossier `content/macro/supply-chain-geopolitical-tensions.md`, append Paper VIII **Finding #44**, and enrich `mech-spof-geopolitics-vs-defense-floor`.

**`ROADMAP.md` Completion Gate**: Audit exact bilateral tensions and state levers — **US–China** (BIS chip/EDA export controls vs. Chinese gallium/germanium/graphite/rare-earth retaliation), **China–Taiwan** ("Silicon Shield" deterrence vs. naval quarantine/blockade/kinetic scenarios & remote EUV disablement), **US–Netherlands–Japan–Germany** allied licensing friction, and **Korean Peninsula** escalation exposure over HBM fabs.

---

## Locked Decisions From `grill.md`
- **`P4.09-Q1` (Additive Geopolitical Schema, FTS5, Copyright-View Isolation & SQL View #26)**: Keep the `55`-table manifest. Extend `PolicySocialEventSchema` (`packages/schema/src/macro.ts`) additively with `'geopolitical_escalation'` in `category`, `bilateral_theater`, `target_country_iso2s[]`, and `linked_chokepoint_ids[]` (wired as array FK to `supply_chokepoints` in `manifest.ts`). Add `searchFields` to `policy_social_events` in `manifest.ts`. Lock `content_modality: 'infrastructure_non_ip'` on EVERY `P4.09` event so `v_copyright_litigation_timeline` remains strictly isolated at `46` rows. Add SQL view #26 `v_geopolitical_export_controls` in `packages/cli/src/db-builder.ts` (`viewsWritten.length`: `26 -> 27`, updating `pipeline.test.ts` and `AGENTS.md` §5) plus positive/negative schema tests in `packages/schema/test/schema.test.ts`.
- **`P4.09-Q2` (4-Theater Event Corpus `28–34` Events, `2020–2026` & `P4.08`/`P4.10` Boundaries)**: Append `28–34` primary-sourced `infrastructure_non_ip` rows (`46 -> 74–80`) across `us_china` (`11–13`), `us_allies_nl_jp_de` (`6–8`), `china_taiwan` (`5–6`), and `korean_peninsula` (`4–5`). Keep ALL natural/climate disaster events strictly deferred to `P4.10` and leave `supply-chokepoints.yaml` unchanged at `15/19` audited (`freshwater-arid-hubs` -> `P4.10`, `3` robotics nodes -> `P5.03`).
- **`P4.09-Q3` (WFE/Memory Org Expansion `154 -> 160` & Primary Sources)**: Keep `linked_org_ids` strictly for affected commercial/industrial organizations (ministries remain in `jurisdiction` + `country_iso2`). Append `6` `chipmaker` orgs (`applied-materials`, `lam-research`, `kla`, `tokyo-electron`, `asm-international`, `ymtc`; `3` new SEC CIKs) to `orgs.yaml`. Append `22–28` deep-linked `metadata_only` `PrimarySource` rows cached under `.cache/raw/geopolitical-tensions/2026-12-26/` (reusing existing `src-bloomberg-asml-remote-disable-2024`, `src-reuters-china-euv-prototype-2025`, `src-eia-taiwan-energy-profile`, and `src-usgs-mcs2026-{gallium,germanium,rare-earths}`).
- **`P4.09-Q4` (4-Tier Conflict Scenarios, Counter-Evidence & Paper VIII Finding #44)**: Author `content/macro/supply-chain-geopolitical-tensions.md` covering the 4-tier Taiwan escalation ladder (incl. `10–11 day` LNG cliff & ASML remote-disablement limits), US–China asymmetry & rolling mineral truces, US–NL–JP–DE licensing friction & Dec 2026 MATCH Act showdown, Korean Peninsula second-front HBM DMZ/VEU/HBM4 risk, and steelmanned counter-evidence with bidirectional falsification triggers. Defer Brier-scored probabilities to `P4.32` and `blockers.yaml` updates to `P4.11`. Append Finding #44 (`find-geopolitical-chokepoint-asymmetry-allied-friction-and-dual-front-east-asia-risk-2026`) and enrich `mech-spof-geopolitics-vs-defense-floor`.
- **`P4.09-Q5` (Mechanical Pass `4p` Export-Control & Geopolitical Invariants)**: Tighten `validator.ts` Pass `4p` with `5` zero-regression invariants: (1) non-null `docket_or_statute_id` + `legal_posture` on `export_control`; (2) non-null `bilateral_theater` + `linked_chokepoint_ids.length >= 1` on `export_control` / `geopolitical_escalation`; (3) `content_modality === null || content_modality === 'infrastructure_non_ip'` on `export_control` / `geopolitical_escalation`; (4) deduplicated `target_country_iso2s` & `linked_chokepoint_ids` on ALL `policy_social_events` rows; and (5) Pass 3 array FK on `linked_chokepoint_ids -> supply_chokepoints`. Assert all new negative cases in `pipeline.test.ts` (+ `viewsWritten.length === 27`) and `schema.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Store `storage_mode: 'metadata_only'` on ALL new Federal Register JSON captures, USGS PDFs, think-tank reports, official disclosures, and press articles (zero `full_markdown_snapshot` on proprietary or non-allowlisted docs).
  - **Zero Anti-Bot / Paywall Bypass**: Use descriptive `User-Agent` headers on public APIs (`federalregister.gov`, `pubs.usgs.gov`). Never bypass WAF-403 (`meti.go.jp`), Cloudflare challenges, or paywalled press (Bloomberg/Reuters/FT) — record honest `content_sha256: null` when blocked, NEVER fabricate synthetic hashes.
  - **Neutrality, Bidirectional Falsification & Evidence-vs-Forecast Separation**: Zero partisan editorializing; every geopolitical lever is paired with steelmanned counter-evidence ("Reverse Silicon Shield", DUV/algorithmic adaptation, rolling mineral truces, diplomatic compromises, US–ROK deterrence). Defer subjective probability assignments strictly to `P4.32` (`forecasts.jsonl`).
  - **Append-Only Temporal Immutability**: Preserve all `46` existing Ring 1B `policy_social_events` rows untouched so `v_copyright_litigation_timeline` remains exactly `46` rows.
- **Verified `P4.09` Upstream Quirks**:
  - **Federal Register Public API**: `https://www.federalregister.gov/api/v1/documents/<docNum>.json` returns `HTTP 200` Public-Domain JSON with `publication_date`, `citation`, `html_url`, `pdf_url`, `title`, and `abstract` across all `13` verified rules (`2020-10856`, `2020-18213`, `2022-17125`, `2022-21658`, `2023-23055`, `2023-23049`, `2024-28270`, `2025-00636`, `2025-00711`, `2025-16735`, `2026-00789`, `2026-23529`, `2026-25447`).
  - **WAF-403 & Rotated Legacy Press URLs**: `www.meti.go.jp/english/press/2023/0523_001.html` returned `HTTP 403`; legacy `government.nl` (`2023/06/30`, `2024/09/06`) and `bis.gov` (`May 2025` rescission) press paths returned `HTTP 404`. In Tick 2, search/verify current canonical live URLs first, and use honest `content_sha256: null` strictly for WAF-403/paywalled hosts.
  - **YAML / Canonical Preservation**: Preserve all comments in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`. Keep `DATASET_MANIFEST.length === 55`, `supply_chokepoints === 19` (`15/19` audited), `v_copyright_litigation_timeline === 46`, and `viewsWritten.length === 27` (`26` SQL views + `summary.json`).

---

## Proposed Changes

### Component 1 — Schema, Manifest FK/FTS5, SQLite View #26, Validator Pass `4p` & Tests (`packages/schema`, `packages/cli`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `PolicySocialEventSchema` strictly additively:
  - Add `'geopolitical_escalation'` to `category` enum.
  - Add `bilateral_theater`: `z.enum(['us_china', 'china_taiwan', 'us_allies_nl_jp_de', 'korean_peninsula', 'multilateral_global']).nullable().default(null)`.
  - Add `target_country_iso2s`: `z.array(CountryIso2Schema).default([])`.
  - Add `linked_chokepoint_ids`: `z.array(SlugIdSchema).default([])`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- On `policy_social_events` (keeping `55` tables):
  - Add `{ field: 'linked_chokepoint_ids', targetTable: 'supply_chokepoints', isArray: true }` to `fks`.
  - Add `searchFields`:
    - `title: 'event_id'`
    - `body: ['jurisdiction', 'category', 'bilateral_theater', 'docket_or_statute_id', 'summary', 'linked_org_ids', 'linked_chokepoint_ids']`

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave `v_copyright_litigation_timeline` completely untouched (`46` Ring 1B rows).
- Append SQL view #26 **`v_geopolitical_export_controls`** to `ANALYTICAL_VIEWS_SQL` (`viewsWritten.length`: `26 -> 27`):
  - Projects `event_id`, `date`, `country_iso2`, `jurisdiction`, `category`, `bilateral_theater`, `impact_direction`, `docket_or_statute_id`, `legal_posture`, `target_country_iso2s`, `linked_org_ids`, `linked_chokepoint_ids`, `json_array_length(COALESCE(p.linked_chokepoint_ids, '[]')) AS linked_chokepoint_count`, `monetary_impact_usd_m`, `summary`, `source_id`, `ps.title AS source_title`, `ps.canonical_url AS source_url`.
  - Filters `WHERE p.category IN ('export_control', 'geopolitical_escalation')`.
  - Orders `ORDER BY p.date ASC, p.bilateral_theater ASC, p.event_id ASC`.

#### [MODIFY] `packages/cli/src/validator.ts`
- Tighten **Pass `4p`** (`packages/cli/src/validator.ts` lines ~1215–1260) with `5` deterministic zero-regression invariants:
  1. If `category === 'export_control'` and (`docket === null || posture === null`), emit `policy` error: `export_control events require non-null docket_or_statute_id and legal_posture`.
  2. If `category === 'export_control' || category === 'geopolitical_escalation'`:
     - If `bilateralTheater === null`, emit `policy` error: `${category} events require non-null bilateral_theater`.
     - If `linkedChokepointIds.length < 1`, emit `policy` error: `${category} events require at least 1 linked_chokepoint_ids entry`.
     - If `contentModality !== null && contentModality !== 'infrastructure_non_ip'`, emit `policy` error: `${category} events must set content_modality to "infrastructure_non_ip" or null (protecting v_copyright_litigation_timeline)`.
  3. On ANY `policy_social_events` row, reject duplicate strings inside `target_country_iso2s` (`duplicate target_country_iso2s entry "<iso>"`) and `linked_chokepoint_ids` (`duplicate linked_chokepoint_ids entry "<id>"`).
  4. `linked_chokepoint_ids` FK against `supply_chokepoints` is automatically enforced by Pass 3 via `manifest.ts`.

#### [MODIFY] `packages/schema/test/schema.test.ts` & `packages/cli/test/pipeline.test.ts`
- `schema.test.ts`: Add positive & negative tests for `PolicySocialEventSchema` (`geopolitical_escalation` + populated new fields, legacy omitted row defaulting to `null`/`[]`, invalid `bilateral_theater` enum, invalid lowercase `target_country_iso2s`).
- `pipeline.test.ts`:
  - Update `expect(dbResult.viewsWritten.length).toBe(26)` -> `27` (line `131`) and assert `v_geopolitical_export_controls.json` exists.
  - Extend the Pass `4p` negative test (lines ~1305–1351) covering: `export_control` missing `docket_or_statute_id`/`legal_posture`, `geopolitical_escalation` missing `bilateral_theater`, missing `linked_chokepoint_ids`, non-`infrastructure_non_ip` `content_modality`, duplicate `target_country_iso2s`, duplicate `linked_chokepoint_ids`, and dangling `linked_chokepoint_ids` FK (Pass 3).

---

### Component 2 — Canonical Orgs, Primary Sources & 4-Theater Events (`data/`)

#### [MODIFY] `data/registries/orgs.yaml`
- Append commented `# Ring 3 — WFE Equipment & Memory Export-Control Targets (P4.09)` block (`154 -> 160`, preserving all comments; verify founding years, CIKs, and official URLs against SEC EDGAR/corporate sites in Tick 2):
  - `applied-materials` (`Applied Materials, Inc.`, `chipmaker`, `US`, `sec_cik: "0000006951"`, `founded_year: 1967`)
  - `lam-research` (`Lam Research Corporation`, `chipmaker`, `US`, `sec_cik: "0000707549"`, `founded_year: 1980`)
  - `kla` (`KLA Corporation`, `chipmaker`, `US`, `sec_cik: "0000319201"`, `founded_year: 1975` [verify 1975 KLA vs. 1997 KLA-Tencor merger])
  - `tokyo-electron` (`Tokyo Electron Limited (TEL)`, `chipmaker`, `JP`, `sec_cik: null`, `founded_year: 1963`)
  - `asm-international` (`ASM International N.V.`, `chipmaker`, `NL`, `sec_cik: null`, `founded_year: 1964` [verify 1964/1968])
  - `ymtc` (`Yangtze Memory Technologies Corp. (YMTC)`, `chipmaker`, `CN`, `sec_cik: null`, `founded_year: 2016`)

#### [MODIFY] `data/observations/sources.jsonl`
- Live-capture reachable URLs into gitignored `.cache/raw/geopolitical-tensions/2026-12-26/` (descriptive `User-Agent`, real SHA-256 on `HTTP 200`, honest `content_sha256: null` on WAF-403/paywall, zero bypass).
- Append **`22–28` deep-linked `metadata_only` `PrimarySource` rows** (zero Grade-D bare-root `/` URLs):
  - **13 Verified Live `HTTP 200` Federal Register Public-Domain Rule Records (`2020–2026`)**:
    1. `src-bis-fr-2020-10856-huawei-fdpr` (`2020-05-19`)
    2. `src-bis-fr-2020-18213-huawei-affiliates` (`2020-08-20`)
    3. `src-bis-fr-2022-17125-ecad-gaafet` (`2022-08-15`)
    4. `src-bis-fr-2022-21658-oct7-ac-sme` (`2022-10-13`)
    5. `src-bis-fr-2023-23055-ac-update` (`2023-10-25`)
    6. `src-bis-fr-2023-23049-sme-update` (`2023-10-25`)
    7. `src-bis-fr-2024-28270-hbm-fdpr` (`2024-12-05`)
    8. `src-bis-fr-2025-00636-ai-diffusion` (`2025-01-15`)
    9. `src-bis-fr-2025-00711-ic-due-diligence` (`2025-01-16`)
    10. `src-bis-fr-2025-16735-veu-revocation-prc` (`2025-09-02`, eff. `2025-12-31`)
    11. `src-bis-fr-2026-00789-h200-review` (`2026-01-15`)
    12. `src-bis-fr-2026-23529-remote-access-16nm` (`2026-11-19`)
    13. `src-bis-fr-2026-25447-quantum-cryo-ecad` (`2026-12-15`)
  - **3 Verified Live `HTTP 200` USGS Mineral Commodity Summaries 2026 PDFs (`Public-Domain`)**:
    14. `src-usgs-mcs2026-graphite` (`mcs2026-graphite.pdf`)
    15. `src-usgs-mcs2026-antimony` (`mcs2026-antimony.pdf`)
    16. `src-usgs-mcs2026-tungsten` (`mcs2026-tungsten.pdf`)
  - **6–12 Verified Deep Links (Allied Controls, MOFCOM Retaliation, MATCH Act, Taiwan Blockade/Quarantine & Korean Peninsula)**:
    - BIS May 2025 AI Diffusion rescission guidance (verify live URL), China MOFCOM `Ga/Ge`/`Graphite`/`Antimony`/`Dual-Use Regs`/`W-Te-Bi-Mo-In`/`Apr+Oct 2025 REE`/`0.1% de minimis` & rolling suspension releases, Dutch DUV ministerial decrees & EU/NL Dec 2026 MATCH Act statements, Japan METI 23-item SME controls (honest `null` SHA if WAF-403), CSIS/Rhodium/RAND/CRS Taiwan quarantine/blockade & Silicon Shield reports, PLA Joint Sword-2024 / Strait Thunder-2025A public briefings, DPRK–Russia June 2024 treaty / Oct 2024 DMZ demolition primary reporting, and Korean HBM/SME alignment references.
  - Reuse existing canonical sources: `src-bloomberg-asml-remote-disable-2024`, `src-reuters-china-euv-prototype-2025`, `src-eia-taiwan-energy-profile`, `src-usgs-mcs2026-gallium`, `src-usgs-mcs2026-germanium`, `src-usgs-mcs2026-rare-earths`.

#### [MODIFY] `data/macro/policy-social-events.jsonl`
- Preserve lines `1–46` untouched (zero edits to Ring 1B copyright/music-labor events).
- Append **`28–34` chronologically ordered rows** (`46 -> 74–80`), every row using `content_modality: 'infrastructure_non_ip'`, unique `(date|docket_or_statute_id|legal_posture)` tuple, valid `linked_org_ids`, valid `linked_chokepoint_ids`, and verified `source_id`:
  - **`us_china` (`11–13` rows)**: `2020-05`/`08` Huawei FDPR (`2020-10856`/`18213`), `2022-08` ECAD/GAAFET (`2022-17125`), `2022-10` Oct 7 AC/SME (`2022-21658`), `2023-07` CN Ga/Ge Ann. 23, `2023-10` CN graphite Ann. 39, `2023-10` US A800/H800 & DUV (`2023-23055`/`23049`), `2024-08` CN antimony Ann. 33, `2024-12` US HBM/140-entity FDPR (`2024-28270`) + CN total US ban Ga/Ge/Sb Ann. 46 / Dual-Use Regs, `2025-01` AI Diffusion IFR (`2025-00636`) + `2025-05` rescission/Ascend guidance, `2025-02`/`04` CN W/Te/Bi/Mo/In & 7 medium/heavy REEs, `2025-10` CN sweeping REE + `0.1%` de minimis & rolling Busan/G20 suspensions (incl. mid-2026 counter-sanctions on Western REE builders), `2026-01` H200/MI325X case-by-case review (`2026-00789`), `2026-11` Remote Access & `16/14nm+` IFR (`2026-23529`), `2026-12` Quantum/Cryo-ECAD (`2026-25447`).
  - **`us_allies_nl_jp_de` (`6–8` rows)**: `2023-01` US–NL–JP trilateral framework, `2023-05`/`07` JP METI 23-item SME controls, `2023-06` NL DUV Ministerial Order (`NXT:2000i+`), `2024-01` NL `NXT:2050i`/`2100i` revocation, `2024-09` NL `NXT:1970i`/`1980i` sovereign alignment, `2024-12` NL/JP FDPR exemption asymmetry & Zeiss/TRUMPF/servicing friction, `2026-12` US Export Controls Modernization / MATCH Act (`150+90` day allied matching) vs. Dutch PM Rob Jetten / EU / JP pushback.
  - **`china_taiwan` (`5–6` rows)**: `2022-08` PLA post-Pelosi live-fire encirclement baseline, `2024-05` PLA Joint Sword-2024A, `2024-05-21` ASML/TSMC remote EUV disablement disclosure (`src-bloomberg-asml-remote-disable-2024`), `2024-10` PLA Joint Sword-2024B port/quarantine drills, `2025-04` PLA Strait Thunder-2025A port & LNG energy-strike rehearsal, plus verified `2025–2026` Cross-Strait gray-zone/exercise escalation.
  - **`korean_peninsula` (`4–5` rows)**: `2023-10` BIS indefinite VEU waivers (`Samsung`/`SK hynix` China fabs), `2024-06-19` DPRK–Russia Comprehensive Strategic Partnership (Art. 4 mutual defense), `2024-10-15` DPRK road/rail demolition & hostile-state posture (`40–90 km` from HBM fabs), `2025-09-02` BIS VEU Revocation (`2025-16735`, eff. `2025-12-31`), plus `2024-12`–`2026` ROK HBM/SME export-control alignment.

---

### Component 3 — Curated Dossier, Paper VIII Synthesis & Docs (`content/`, `data/synthesis/`, Docs)

#### [NEW] `content/macro/supply-chain-geopolitical-tensions.md`
- Complete 8-section SQLite-anchored forensic dossier:
  1. **Executive Summary & 4-Theater Export-Control / Escalation Master Ledger** (live `v_geopolitical_export_controls` counts)
  2. **US–China Asymmetric Chokepoint Ledger (`2020–2026`)**: US BIS statutory ladder vs. China MOFCOM mineral retaliation (`Ga`/`Ge`/`Graphite`/`Sb`/`W`/`Te`/`Bi`/`Mo`/`In`/7+ HREEs/`0.1%` de minimis) & rolling-truce leverage; `2025–2026` US policy oscillation (AI Diffusion rescission -> H200 case-by-case -> Nov 2026 `16/14nm+` remote-access IFR)
  3. **US–Netherlands–Japan–Germany Allied Licensing Friction**: `ASML`/`TEL`/`AMAT`/`LRCX`/`KLA`/`ASM`/`Zeiss`/`TRUMPF` China exposure, FDPR exemption asymmetries, aftermarket servicing flashpoints, and Dec 2026 MATCH Act (`150+90` day) sovereignty showdown
  4. **China–Taiwan 4-Tier Escalation Ladder, "Silicon Shield" & Remote EUV Disablement**: gray-zone drills -> coast-guard customs quarantine exploiting `P4.08`'s `10–11 day` LNG cliff -> full maritime blockade (`96.29%` TSMC `H100e`) -> kinetic invasion; factual limits of ASML remote disablement & installed-base spares cutoff
  5. **Korean Peninsula Second-Front HBM Exposure**: `77–82%` HBM concentration `40–90 km` from DMZ (Icheon/Cheongju/Pyeongtaek), `Jun 2024` DPRK–Russia pact, `Dec 31, 2025` BIS VEU revocation (`2025-16735`) squeezing Samsung Xi'an / SK hynix Wuxi-Dalian, and `P4.06` HBM4-to-TSMC coupling
  6. **Live SQLite Cross-Reconciliation**: `v_geopolitical_export_controls` x `v_supply_chokepoints_dag` x `chip_supply` (`96.29%` TSMC / `4.95%` CN `H100e` / `2.94×` density penalty) x `data_centers` (`84.3%` US planned GW)
  7. **Steelmanned Counter-Evidence & Bidirectional Falsification Triggers**: "Reverse Silicon Shield" PRC self-harm deterrence, Huawei Ascend DUV multi-patterning / DeepSeek `11.5×` algorithmic compression / smuggling leakage, Busan/G20 rolling mineral truces & Western refining capex, historical US–NL–JP diplomatic compromises, and 73-year US–ROK extended deterrence (explicitly deferring Brier-scored probabilities to `P4.32` and `blockers.yaml` updates to `P4.11`)
  8. **Methodology, Source Provenance & `P4.10`–`P4.11` Handoff Notes**

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #44** (`find-geopolitical-chokepoint-asymmetry-allied-friction-and-dual-front-east-asia-risk-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, and verified `P4.09` `source_ids`).
- Enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` with the 4-theater event count, Dec 2026 MATCH Act, Nov 2026 `16/14nm+` IFR, `2025-16735` VEU revocation, China rolling-truce mineral strategy, and verified `source_ids`.
- Update `ATTRIBUTION.md` (Federal Register API, USGS MCS 2026 `graphite`/`antimony`/`tungsten`, CSIS/Rhodium/RAND/CRS, Dutch/EU/JP/MOFCOM disclosures, `AMAT`/`LRCX`/`KLAC`/`TEL`/`ASMI`/`YMTC`).
- Update `AGENTS.md` §5 (`26` SQL views / `27` JSON exports incl. `v_geopolitical_export_controls`) and §6 (verified `P4.09` quirks: Federal Register API, Pass `4p` geopolitical/modality guards, `meti.go.jp` WAF-403 honest `null` SHA, copyright-view `46`-row isolation).
- Mark **`P4.09` as `[x]`** in `ROADMAP.md` with `2026-12-26` date and concise empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS copyright_rows FROM v_copyright_litigation_timeline;"` *(MUST equal `46`!)*
   - `bun run query "SELECT bilateral_theater, category, COUNT(*) AS n FROM v_geopolitical_export_controls GROUP BY bilateral_theater, category ORDER BY bilateral_theater, category;"`
   - `bun run query "SELECT je.value AS chokepoint_id, COUNT(*) AS event_count FROM policy_social_events p, json_each(p.linked_chokepoint_ids) je GROUP BY je.value ORDER BY event_count DESC;"`
   - `bun run query "SELECT id, name, org_type, country_iso2, sec_cik FROM orgs WHERE id IN ('applied-materials','lam-research','kla','tokyo-electron','asm-international','ymtc') ORDER BY id;"` *(MUST return `6` rows!)*
   - `bun run query "SELECT COUNT(*) AS total_events, SUM(CASE WHEN content_modality = 'infrastructure_non_ip' THEN 1 ELSE 0 END) AS infra_events FROM policy_social_events;"`
   - `bun run search "MATCH Act"`, `bun run search "Validated End-User"`, `bun run search "Silicon Shield"`, `bun run search "HBM"`, `bun run search "gallium"` *(verify FTS5 indexing on `policy_social_events`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check every Federal Register rule date, citation, and scope directly against cached `federalregister.gov/api/v1/documents/<docNum>.json` JSON payloads and USGS MCS 2026 PDFs (`graphite`, `antimony`, `tungsten`, `gallium`, `germanium`, `rare-earths`).
   - Triangulate the Dec 2026 MATCH Act text/reactions, China Apr/Oct 2025 REE + rolling suspension timelines, Taiwan Strait quarantine/blockade drills, and Korea `2025-16735` VEU revocation against `>= 2` independent public records.
   - Stress-test steelmanned counter-evidence: "Reverse Silicon Shield" deterrence, Chinese DUV multi-patterning / algorithmic efficiency / diversion leakage, rolling mineral truces, historical US–NL–JP diplomatic compromises, and US–ROK extended deterrence.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.09): audit bilateral tensions, export controls & geopolitical conflict scenarios" --branch auto/phases-4-8 --mode implement --unit phase_4_step_09 --step P4.09 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.09 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
