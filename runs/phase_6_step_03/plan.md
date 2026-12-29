# Implementation Plan — `P6.03` (Author Hyperscaler Allocators, Private-Credit/VC Brokers & Institutional Policy Architects Dossiers (Cohorts 5–7))

## Goal Description
Expand `data/people/figures.yaml` from `2` seed Cohort 5 rows (`satya-nadella`, `sundar-pichai`) to **`20`** primary-source-verified, Goldwater-Rule-compliant, non-partisan dedicated Cohort 5–7 `KeyFigure` records (`41 → 59` total `key_figures`, completing all 7 cohorts squarely inside `SPEC.md`'s `~45–60` target while preserving all `23` `P6.01` Cohort 1–2 rows — including `mark-zuckerberg`, whose `cohorts` retains `'hyperscaler_allocator'` and whose `dossier_path` stays Pass `4aq`-locked to Cohort 1–2 — plus all `16` `P6.02` Cohort 3–4 rows byte-for-byte untouched), author a Cross-Cohort Hyperscaler Bridge Profile for `mark-zuckerberg` without duplicating his node, split `nat-friedman` and `daniel-gross` into distinct canonical rows, balance Cohort 7 across Safety (`2`), Export Controls & Federal AI Policy (`3`, spanning `2021–2024` and `2025–2026` regimes), and Antitrust (`2`), live-fetch and SHA-256-cache `~45–65` new `src-p603-*` `metadata_only` `PrimarySource` entries (`>= 2` unique primary sources per dedicated Cohort 5–7 figure, zero URL collisions so `dup_urls` stays `4` exact), lock Cohort 5–7 completeness and provenance via Validator **Pass `4as`** (keeping SQLite View `#7 v_key_figures` and `viewsWritten.length === 58` untouched), author the 8-section SQLite-anchored monograph `content/people/cohort-5-7-capital-and-policy-brokers.md`, append `1` `PrismaScreeningLog` (`paper_id: "paper_7"`, `133 → 134`; `+1` only if `epoch-models` offline replay upgrades an org alias), and append **Paper X Finding #79** (`find-cohort57-capital-leverage-vs-regulatory-lag-asymmetry-2026`).

**`ROADMAP.md` Completion Gate**: Document capital-allocation philosophy, voting-control incentives, and institutional governance roles of Cohorts 5–7: Hyperscalers (`Nadella`, `Pichai`, `Jassy`, `Ellison`, `Masayoshi Son`), Private-Credit/VC Brokers (`Ostrover`, `Rowan`, `Hoffman`, `Thiel`, `Andreessen`, `Khosla`, `Friedman`/`Gross`), and key Safety/Export-Control/Antitrust institutional architects.

---

## Locked Decisions From `grill.md`
- **`P6.03-Q1` (Cohort 5–7 Roster Expansion, `Friedman`/`Gross` Split, Cohort 7 Balance & Former-Official Anchoring)**: Keep `DATASET_MANIFEST.length === 59` and `KeyFigureSchema` `.strict()` unchanged. Leave all `23` `P6.01` Cohort 1–2 rows (incl. `mark-zuckerberg`) and all `16` `P6.02` Cohort 3–4 rows byte-for-byte untouched. Expand dedicated Cohort 5–7 rows (`dossier_path: "content/people/cohort-5-7-capital-and-policy-brokers.md"`) from `2` to **`20`** (`41 → 59` total `key_figures`): `5` Cohort 5 (`satya-nadella`, `sundar-pichai`, `andy-jassy`, `larry-ellison`, `masayoshi-son`) + `mark-zuckerberg` Cross-Cohort Bridge Profile; `8` Cohort 6 (`doug-ostrover`, `marc-rowan`, `reid-hoffman`, `peter-thiel`, `marc-andreessen`, `vinod-khosla`, `nat-friedman`, `daniel-gross`); `7` Cohort 7 (`ian-hogarth`, `beth-barnes`, `gina-raimondo`, `jake-sullivan`, `david-sacks`, `lina-khan`, `margrethe-vestager`). Anchor former Cohort 7 officials to their defining policy institution (recording post-term `2026-12` affiliations in `affiliated_org_ids`/prose), assign active private-sector figures their live-verified `2026-12` active primary org, append ONLY verified missing orgs to `data/registries/orgs.yaml` preserving YAML comments, and run `bun run sync epoch-models --offline --dry-run` immediately afterward.
- **`P6.03-Q2` (Live-Cached `src-p603-*` Provenance & Zero Cross-Phase Adapter Drift)**: Leave `packages/pipeline/src/adapters/{phase4-cards,phase5-cards,ring1b-cards}.ts` and `data/synthesis/mechanisms.yaml` completely untouched. Live-fetch `~45–65` new `src-p603-*` `metadata_only` `PrimarySource` entries (`>= 2` unique per dedicated Cohort 5–7 figure) cached raw under `.cache/raw/people-cohort57/2026-12-29/` with real lowercase 64-hex SHA-256 hashes (honest `content_sha256: null` ONLY on WAF-403/429/JS-challenge hosts, zero bypass, zero synthetic metadata-JSON SHAs, zero bare-root URLs, zero `canonical_url` collisions against all `2,104` existing rows so `dup_urls = 4` exact). Restrict Paper X Finding #79 `source_ids` strictly to `src-p603-*`, and append `1` `PrismaScreeningLog` (`paper_id: "paper_7"`, `133 → 134`).
- **`P6.03-Q3` (Goldwater-Rule, Non-Partisan Neutrality & Non-Investment-Advice Rubric + Step Boundaries)**: Apply the identical 6-part public-record rubric from `P6.01`–`P6.02` across all `20` dedicated profiles + `mark-zuckerberg` Bridge Profile (metadata with `birth_year: null` honestly where unverified, formative/institutional lineage, `2026-12` trajectory, worldview/decision style tied to observable choices, formal voting/ownership/fiduciary/statutory control anchored to live Ring 2/4 SQLite, tension points paired symmetrically with steelmanned sympathetic counter-readings); open with the formal Goldwater-Rule, Anti-Doxxing, Non-Partisan Neutrality & Non-Investment-Advice Banner; keep `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) untouched until `P6.04` and `P6.05`.
- **`P6.03-Q4` (Zero View Churn & Validator Pass `4as`)**: Leave `packages/cli/src/db-builder.ts` untouched (`viewsWritten.length === 58`: `57` SQL views + `summary.json`). Append **Validator Pass `4as`** immediately after Pass `4ar` in `packages/cli/src/validator.ts` (`5` mechanical guards: `20` required Cohort 5–7 slugs + `mark-zuckerberg` retaining `'hyperscaler_allocator'`, `>= 2` unique `primary_source_ids` & non-placeholder `primary_org_id !== 'other-industry'`, `dossier_path` exact match / disk existence / zero `file:///(Users|home)/` URIs / no non-Cohort-5-7 `'other-industry'` bleed, `src-p603-*` provenance lock, and `P6.03` finding completeness & `src-p603-*` isolation lock) + negative unit tests in `packages/cli/test/pipeline.test.ts`.
- **`P6.03-Q5` (8-Section Monograph & Paper X Finding #79)**: Author `content/people/cohort-5-7-capital-and-policy-brokers.md` as an 8-section SQLite-anchored monograph spotlighting the **Capital-Leverage vs. Governance-Lag Asymmetry** and steelmanned market-discipline/institutional-persistence determinism (`P6.06` input); append **Finding #79** (`find-cohort57-capital-leverage-vs-regulatory-lag-asymmetry-2026`, `step_id: "P6.03"`, `finding_kind: "cross_ring_paradox"`, `rings: ["3B","2","3","4"]`, `paper_ids: ["paper_3","paper_4","paper_5","paper_7","paper_10"]`, `evidence_tier: "E2_DISCLOSED_QUALITATIVE"`, `confidence_level: "high"`, `src-p603-*` only); update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P6.03` `[x]` (`3 / 6`) in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Goldwater Rule & Documentary Psychobiography (Paper VII)**: Strictly verifiable public records (`SEC DEF 14A/10-K/10-Q`, corporate/annual reports, VC/fund/institute bios, Federal Register / gov.uk / EC / FTC / White House / university records, Wikipedia strictly as verified secondary fallback where corporate/government hosts WAF-block). `KeyFigureSchema` uses `.strict()`, and Pass `4aq` already scans prose fields across ALL `key_figures` rows for armchair clinical/DSM labels and private email/phone/SSN PII.
  - **Non-Partisan Regulatory Neutrality & Zero Ad Hominem**: Cohort 7 spans both `2021–2024` (`Raimondo`, `Sullivan`, `Khan`, `Vestager`) and `2025–2026` (`Sacks`, plus UK/US independent safety evaluators `Hogarth`, `Barnes`). Pair every critique of capital allocators, private-credit sponsors, VCs, or regulators symmetrically with a steelmanned sympathetic reading of their stated public or fiduciary rationale.
  - **SPDX Snapshot Allowlist**: Corporate bios, SEC filings, agency/institute pages, press releases, and Wikipedia pages are stored strictly as `storage_mode: "metadata_only"`, `local_path: null`.
  - **WAF / Anti-Bot Non-Bypass**: Never bypass Cloudflare, Akamai, CAPTCHAs, or paywalls. Record honest `content_sha256: null` on WAF-blocked hosts (`ftc.gov`, `whitehouse.gov`, `commerce.gov`, `warren.senate.gov`, `justice.gov`, `eur-lex.europa.eu`); zero synthetic `JSON.stringify` metadata SHA-256 hashes.
  - **Non-Investment-Advice & Append-Only Immutability**: Preserve all `2,104` existing `sources` rows untouched; `prisma_logs` (`133 → 134`) and `synthesis_findings` (`78 → 79`) are append-only; `relationships.jsonl` (`0`) and `stance-shifts.jsonl` (`0`) remain untouched until `P6.04`/`P6.05`.
- **Verified Cross-Phase & Upstream Quirks**:
  1. **`phase4-cards.ts` & `phase5-cards.ts` Already Isolated**: ZERO edits needed.
  2. **`ring1b-cards.ts:425` `findingsBySrc` Trap**: Indexes `synthesis_findings.source_ids` globally with no `P3.` filter. Finding #79 MUST cite `src-p603-*` IDs **exclusively** so `ring1b-cards`, `phase4-cards`, and `phase5-cards` remain `0`-diff on offline replay.
  3. **`dup_urls = 4` Exact Lock**: Existing `sources.jsonl` (`2,104` rows) contains exactly `4` legacy duplicate `canonical_url` pairs. Deduplicate every candidate `src-p603-*` URL programmatically against all `2,104` canonical URLs before writing.
  4. **`orgs.yaml` → `epoch-models` Entity-Resolver Coupling**: Adding new universities or companies to `data/registries/orgs.yaml` can cause `epoch-models` to resolve previously unresolved `other-academic`/`other-industry` rows (observed in both `P6.01` and `P6.02`). Always run `bun run sync epoch-models --offline --dry-run` after modifying `orgs.yaml`, and if resolver upgrades occur, apply cleanly via `merge` and document the extra `prisma_logs` row (`+1`).
  5. **Wikipedia Disambiguation / Homonym Trap**: Verify `<title>` and body identity on every Wikipedia fetch before accepting it (`P6.02` caught `Christophe_Fouquet` bobsledder, `C._C._Wei` disambiguation, and `Physical_Intelligence` redirect).
  6. **Live `2026-12` Role Verification Rule**: Confirm every figure's live `2026-12` role, birth year, and recent transitions from HTTP-200 primary records in Tick 2 — especially `nat-friedman`, `daniel-gross`, `reid-hoffman`, `peter-thiel`, `ian-hogarth`, `david-sacks`, and post-term affiliations of `gina-raimondo`, `jake-sullivan`, `lina-khan`, `margrethe-vestager`. Never guess unverified roles or birth years.

---

## Proposed Changes

### Component 1 — Validation & Tests (`packages/cli`)
- *Zero changes to `packages/pipeline/` adapters (already cross-phase isolated) and zero changes to `packages/cli/src/db-builder.ts` (View `#7 v_key_figures` already enriched in `P6.01`; `viewsWritten.length` stays **`58`**, `57` SQL views + `summary.json`).*

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4as`** immediately after Pass `4ar` (right before `const totalRows = ...`), gated on `parsed.key_figures.length >= 59` for the `20`-figure Cohort 5–7 completeness lock while running `src-p603-*` and `P6.03` finding checks whenever matching rows exist (so minimal synthetic unit-test fixtures remain green):
  1. **Cohort 5–7 Completeness & Bridge Lock**: All `20` required dedicated `P6.03` slugs present (`satya-nadella`, `sundar-pichai`, `andy-jassy`, `larry-ellison`, `masayoshi-son`, `doug-ostrover`, `marc-rowan`, `reid-hoffman`, `peter-thiel`, `marc-andreessen`, `vinod-khosla`, `nat-friedman`, `daniel-gross`, `ian-hogarth`, `beth-barnes`, `gina-raimondo`, `jake-sullivan`, `david-sacks`, `lina-khan`, `margrethe-vestager`) AND `mark-zuckerberg` exists with `'hyperscaler_allocator'` in `cohorts`.
  2. **Provenance & Non-Placeholder Org Lock**: `>= 2` unique `primary_source_ids` and `primary_org_id !== 'other-industry'` on every one of the `20` dedicated Cohort 5–7 figures.
  3. **Dossier Path & Disk Lock**: Exact `dossier_path === 'content/people/cohort-5-7-capital-and-policy-brokers.md'` on all `20` dedicated figures; file exists on disk under `rootDir` and contains zero `file:///(Users|home)/` URIs; guard against any non-Cohort-5-7 figure using Cohort 5–7's `dossier_path` with `primary_org_id === 'other-industry'`.
  4. **`src-p603-*` Provenance Lock**: For every `sources` row with `source_id.startsWith('src-p603-')`, enforce zero `canonical_url` collisions with any other `sources` row, non-bare-root URL (`pathname !== '/'`, `'/press/'`, `'/investors/'`), `storage_mode === 'metadata_only'`, and zero synthetic `JSON.stringify` metadata SHA-256 hashes (matching Passes `4aq`–`4ar`).
  5. **Paper X `P6.03` Finding Completeness & Isolation Lock**: When any `synthesis_findings` row has `step_id === 'P6.03'`, require `source_ids.length >= 1`, every `source_id` starting with `'src-p603-'`, non-empty `counter_evidence_and_limits`, and non-empty `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Assert enriched `v_key_figures` covers `20` dedicated Cohort 5–7 rows (`primary_source_count >= 2`, `primary_org_id !== 'other-industry'`) plus `mark-zuckerberg` retaining `'hyperscaler_allocator'`, keeping `expect(dbResult.viewsWritten.length).toBe(58)` unchanged.
- Add targeted **negative** Pass `4as` unit tests on cloned temp fixtures verifying hard-fail errors for: (a) missing required Cohort 5–7 slug (`daniel-gross`) or `mark-zuckerberg` missing `'hyperscaler_allocator'`, (b) `< 2` unique `primary_source_ids` on a Cohort 5–7 figure, (c) `primary_org_id: 'other-industry'` on a Cohort 5–7 figure, (d) duplicate `canonical_url` on a `src-p603-*` source, (e) synthetic `JSON.stringify` SHA-256 on a `src-p603-*` source, and (f) non-`src-p603-*` `source_id` bleed inside a `P6.03` `synthesis_findings` row.

---

### Component 2 — Canonical Data, Monograph & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`327 → ~333+`, preserving comments)
- **Already registered** (verified via live SQLite): `microsoft`, `alphabet`, `amazon`, `oracle`, `softbank`, `blue-owl`, `apollo-global`, `blackstone`, `blackrock`, `kkr`, `pimco`, `magnetar`, `mgx`, `palantir`, `inflection-ai`, `safe-superintelligence`, `meta-ai`, `openai`, `anthropic`, `google-deepmind`, `nvidia`, `ftc`, `us-doj`, `nist`, `us-caisi`, `ntia`, `uk-aisi`, `metr`, `cais`, `redwood-research`, `rand`, `darpa`, `european-commission`, `california-legislature`, `us-white-house`, `us-ostp`, `us-congress`, `us-dod`, `us-sec`, `stanford-university`, `harvard-university`, `yale-university`, `mit`, `uc-berkeley`, `university-of-chicago`, `university-of-oxford`, `columbia-university`.
- **Candidate additions** (append ONLY orgs strictly verified via live HTTP-200 primary sources in Tick 2 and actually referenced in `figures.yaml`): `greylock`, `founders-fund`, `andreessen-horowitz`, `khosla-ventures`, `nfdg`, `us-commerce` (or BIS-specific if distinct), plus secondary/alma-mater orgs such as `craft-ventures`, `github`, `linkedin`, `paypal`, `sun-microsystems`, `university-of-illinois`, `university-of-illinois-urbana-champaign` (check existing ID first!), `upenn`/`wharton`, `princeton-university`, `uk-cma`, `harvard-law-school`, `yale-law-school`, `yale-university`. Never add speculative orgs.

#### [MODIFY] `data/people/figures.yaml` (`41 → 59` total rows; `2 → 20` Cohort 5–7; `23` Cohort 1–2 + `16` Cohort 3–4 untouched)
Target canonical Cohort 5–7 roster (all `dossier_path: "content/people/cohort-5-7-capital-and-policy-brokers.md"`, all `primary_org_id !== 'other-industry'`, all `primary_source_ids.length >= 2` with unique `src-p603-*` IDs):

| # | `id` | Status | Cohort Primary | Target `primary_org_id` (verify live `2026-12`) |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `satya-nadella` | update | `hyperscaler_allocator` | `microsoft` *(affil: `openai`, `inflection-ai`, `university-of-chicago`)* |
| 2 | `sundar-pichai` | update | `hyperscaler_allocator` | `alphabet` *(affil: `google-deepmind`, `stanford-university`)* |
| 3 | `andy-jassy` | **new** | `hyperscaler_allocator` | `amazon` *(affil: `anthropic`, `harvard-university`)* |
| 4 | `larry-ellison` | **new** | `hyperscaler_allocator` | `oracle` *(verify `2026-12` Chair/CTO title & pledged shares)* |
| 5 | `masayoshi-son` | **new** | `hyperscaler_allocator` | `softbank` *(affil: `uc-berkeley`; link Arm/Stargate/OpenAI via prose)* |
| — | `mark-zuckerberg` | *bridge only* | `frontier_ai_leader` + `hyperscaler_allocator` | `meta-ai` *(untouched in `figures.yaml`; Pass `4aq`-locked Cohort 1–2 row)* |
| 6 | `doug-ostrover` | **new** | `capital_vc_broker` | `blue-owl` *(verify `2026-12` Co-CEO title & permanent capital/Abilene)* |
| 7 | `marc-rowan` | **new** | `capital_vc_broker` | `apollo-global` *(Athene / Big Sky AI XPV / Intel Fab 34)* |
| 8 | `reid-hoffman` | **new** | `capital_vc_broker` | `greylock` *(verify `2026-12` role; affil: `inflection-ai`, `openai`, `stanford-university`, `university-of-oxford`)* |
| 9 | `peter-thiel` | **new** | `capital_vc_broker` | `founders-fund` *(verify `2026-12`; affil: `palantir`, `stanford-university`)* |
| 10 | `marc-andreessen` | **new** | `capital_vc_broker` | `andreessen-horowitz` *(verify `2026-12` GP role & `a16z` open/e-acc stance)* |
| 11 | `vinod-khosla` | **new** | `capital_vc_broker` | `khosla-ventures` *(affil: `openai`, `stanford-university`)* |
| 12 | `nat-friedman` | **new** | `capital_vc_broker` | `nfdg` *(verify live `2026-12` — NFDG / Meta Superintelligence Labs if confirmed!)* |
| 13 | `daniel-gross` | **new** | `capital_vc_broker` | `safe-superintelligence` or `meta-ai` *(verify live `2026-12` SSI/NFDG/Meta transition!)* |
| 14 | `ian-hogarth` | **new** | `policy_safety_architect` | `uk-aisi` *(GB; former-official anchor if stepped down; verify `2026-12`)* |
| 15 | `beth-barnes` | **new** | `policy_safety_architect` | `metr` *(US; Founder/CEO, external autonomous-capability evals)* |
| 16 | `gina-raimondo` | **new** | `policy_safety_architect` | `us-commerce` *(former Sec. Commerce `2021–2025`; CHIPS Act & BIS Oct-2022/2023 rules; verify `2026-12` post-term)* |
| 17 | `jake-sullivan` | **new** | `policy_safety_architect` | `us-white-house` *(former NSA `2021–2025`; EO 14110 & "small yard, high fence"; verify `2026-12` post-term)* |
| 18 | `david-sacks` | **new** | `policy_safety_architect` | `us-white-house` *(multi-cohort `capital_vc_broker`; `2025–2026` AI/Crypto Czar; verify `2026-12` active status & Craft Ventures)* |
| 19 | `lina-khan` | **new** | `policy_safety_architect` | `ftc` *(former FTC Chair `2021–2025`; §6(b) cloud/AI inquiry & Oct 2024 HSR rule; affil: `columbia-university` if confirmed)* |
| 20 | `margrethe-vestager` | **new** | `policy_safety_architect` | `european-commission` *(DK/EU; former EVP Competition `2014–2024`; DMA/EU AI Act era; verify `2026-12` post-term)* |

- Leave all `23` `P6.01` Cohort 1–2 rows and all `16` `P6.02` Cohort 3–4 rows byte-for-byte untouched.
- Leave `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) untouched.

#### [MODIFY] `data/observations/sources.jsonl` (`2,104 → ~2,149–2,169`)
- Live-fetch `~45–65` authoritative primary URLs (`SEC EDGAR DEF 14A/10-K/10-Q` proxy/ownership filings, SoftBank corporate disclosures, Greylock/Founders Fund/a16z/Khosla/NFDG/METR/UK AISI official pages, Federal Register / gov.uk / EC / university bios, Wikipedia public-record biographies strictly as verified secondary fallback where corporate/gov hosts WAF-block).
- Cache raw response bodies under `.cache/raw/people-cohort57/2026-12-29/` (gitignored) with real lowercase 64-hex SHA-256 hashes; set `content_sha256: null` honestly for WAF-403/429/JS-challenge hosts (zero bypass, zero synthetic SHAs).
- Enforce `source_id` prefix `src-p603-*`, `storage_mode: "metadata_only"`, `local_path: null`, non-bare-root URL, `published_at <= captured_at`, and zero `canonical_url` collisions against all `2,104` existing rows (`dup_urls = 4` exact).

#### [MODIFY] `data/audits/prisma-logs.jsonl` (`133 → 134`; `+1` only if `epoch-models` replay triggers)
- Append `1` `PrismaScreeningLog` record: `sweep_id: "sweep-p603-cohort57-capital-policy"`, `paper_id: "paper_7"`, `databases_queried: ["sec-edgar","corporate-leadership-bios","vc-and-fund-bios","gov-and-agency-records","university-bios","official-press-releases","wikipedia-public-records"]`, recording exact `n_identified`, `n_deduplicated`, `n_screened`, `n_excluded_by_reason`, `n_included`, and parent `git_sha`.

#### [NEW] `content/people/cohort-5-7-capital-and-policy-brokers.md`
- 8-section SQLite-anchored monograph mirroring `P6.01`–`P6.02`:
  1. **Goldwater-Rule, Anti-Doxxing, Non-Partisan Neutrality & Non-Investment-Advice Compliance Banner & Live `2026-12` Verification Log** (incl. entity-collision traps excluded & role-change deviations)
  2. **Quantitative Cross-Cohort Summary Tables** (live SQLite outputs from `v_key_figures`, `corporate_financials`, `v_governance_forensics_sbc`, `v_structured_financing_audit`, `v_private_credit_contagion`, `v_antitrust_acquihire_rulings`, `v_geopolitical_export_controls`, and `policy_social_events`)
  3. **Cohort 5 — Hyperscaler Capital & Cloud Allocators (`5` full 6-part profiles + `mark-zuckerberg` Cross-Cohort Bridge)**
  4. **Cohort 6 — Private-Credit & Venture Capital Brokers (`8` full 6-part profiles)**
  5. **Cohort 7 — Institutional Safety, Export-Control & Antitrust Policy Architects (`7` full 6-part profiles: Safety `2`, Export/Fed `3`, Antitrust `2`)**
  6. **Cross-Cohort Structural Patterns & Steelmanned Counter-Evidence** — the **Capital-Leverage vs. Governance-Lag Asymmetry** vs. **Market-Discipline & Institutional-Persistence Determinism** (`2026` Investor Patience `-5.28%` 5d penalty `p = 0.0083`, Athene `441%` RBC, bipartisan `91 FR 74970` & `Dec 17, 2026` FTC–DOJ closure, Google/EU antitrust rulings — formal input to `P6.06`)
  7. **Provenance, Live HTTP/SHA-256 & WAF-403 Audit Summary** (exact `src-p603-*` counts, cached vs. `null`-SHA breakdown, `dup_urls = 4` confirmation)
  8. **Handoff Notes (`P6.04`–`P6.06`)** (`59/59` complete 7-cohort node set ready for `relationships.jsonl` and `stance-shifts.jsonl`)

#### [MODIFY] `data/synthesis/findings.jsonl` (`78 → 79`)
- Append **Finding #79**:
  - `finding_id: "find-cohort57-capital-leverage-vs-regulatory-lag-asymmetry-2026"`
  - `recorded_at: "2026-12-29"`, `step_id: "P6.03"`, `finding_kind: "cross_ring_paradox"`
  - `rings: ["3B", "2", "3", "4"]`, `paper_ids: ["paper_3", "paper_4", "paper_5", "paper_7", "paper_10"]`
  - `evidence_tier: "E2_DISCLOSED_QUALITATIVE"`, `confidence_level: "high"`
  - `linked_mechanism_ids: ["mech-founder-concentration-governance-drift", "mech-deflation-capex-margin-squeeze", "mech-spof-geopolitics-vs-defense-floor"]`
  - `linked_blocker_ids: ["blk/capex-depreciation-patience", "blk/liability-insurability-trust", "blk/geopolitical-chokepoint-shock"]`
  - `linked_regime_ids: ["regime-b-jagged-tool-ai", "regime-d-physical-institutional-saturation", "regime-e-bubble-reset-digestion"]`
  - `source_ids`: **strictly `src-p603-*` IDs only** (zero Phase 2–5 or `src-p601-*`/`src-p602-*` IDs so `ring1b-cards`, `phase4-cards`, and `phase5-cards` stay `0`-diff).
  - Include quantified asymmetry figures, refuted naive prior, steelmanned market-discipline & institutional-persistence counter-evidence, and bidirectional falsification trigger.

#### [MODIFY] `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- `ATTRIBUTION.md`: Document new primary public-record domains introduced under `src-p603-*`.
- `AGENTS.md`: Record any verified Ring 3B / Pass `4as` quirks in §6 and update live counts cleanly (`key_figures: 59`, `sources`, `prisma_logs: 134`, `findings: 79`).
- `ROADMAP.md`: Mark `P6.03` as `[x]` with date (`2026-12-29`) and concise empirical summary (and increment Phase 6 progress `3 / 6`).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS cohort57_cnt, SUM(CASE WHEN primary_org_id = 'other-industry' THEN 1 ELSE 0 END) AS placeholder_cnt, MIN(primary_source_count) AS min_srcs FROM v_key_figures WHERE dossier_path = 'content/people/cohort-5-7-capital-and-policy-brokers.md';"` *(expect `20`, `0`, `>= 2`)*
   - `bun run query "SELECT COUNT(*) AS total_figures FROM key_figures;"` *(expect `59`)*
   - `bun run query "SELECT id, full_name, primary_org_id, primary_org_country, primary_source_count, cohorts FROM v_key_figures WHERE dossier_path = 'content/people/cohort-5-7-capital-and-policy-brokers.md' OR id = 'mark-zuckerberg' ORDER BY id;"`
   - `bun run query "SELECT org_id, fiscal_period, revenue_usd_b, capex_usd_b, free_cash_flow_usd_b, sbc_usd_b FROM corporate_financials WHERE period_type = 'annual' AND org_id IN ('microsoft','alphabet','amazon','oracle','meta-ai') ORDER BY org_id, fiscal_period;"`
   - `bun run query "SELECT deal_type, COUNT(*) AS cnt, ROUND(SUM(CASE WHEN include_in_net_off_bs_sum = 1 THEN off_balance_sheet_contingent_usd_b ELSE 0 END), 3) AS net_off_bs_b FROM structured_financing_deals GROUP BY deal_type ORDER BY cnt DESC;"`
   - `bun run query "SELECT deal_id, announced_date, sponsor_org_id, deal_type, principal_or_commitment_usd_b, include_in_net_off_bs_sum FROM structured_financing_deals WHERE sponsor_org_id IN ('blue-owl','apollo-global','blackstone','blackrock','kkr','softbank','oracle','microsoft','alphabet','amazon') ORDER BY deal_type, announced_date;"`
   - `bun run query "SELECT event_id, date, jurisdiction, docket_or_statute_id, legal_posture, impact_direction FROM v_antitrust_acquihire_rulings ORDER BY date;"`
   - `bun run query "SELECT event_id, date, jurisdiction, docket_or_statute_id, impact_direction FROM v_geopolitical_export_controls ORDER BY date DESC LIMIT 20;"`
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect `4` exact legacy duplicates)*
   - `bun run query "SELECT COUNT(*) AS total_p603_srcs, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_verified, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS metadata_only_cnt FROM sources WHERE source_id LIKE 'src-p603-%';"`
   - `bun run query "SELECT COUNT(*) AS rel_cnt FROM figure_relationships;" && bun run query "SELECT COUNT(*) AS shift_cnt FROM figure_stance_shifts;" && bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `0`, `0`, `79`, `134` [or `135` if `epoch-models` replays])*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-verify every figure's birth year, degrees, voting/fiduciary role, and `2026-12` affiliation against `>= 2` independent public records (e.g., SEC `DEF 14A`/`10-K` + corporate bio, or official government record + university/Wikipedia secondary). Omit unverified birth years as `null` rather than guessing.
   - Steelman **Market-Discipline & Institutional-Persistence Determinism**: test whether individual capital brokers and partisan policy appointees truly drive systemic outcomes vs. public-market CapEx repricing (`-5.28%` 5d penalty), statutory RBC buffers (`Athene 441%`), and bipartisan national-security/antitrust enforcement convergence — formal input for `P6.06`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit, Inventory & Cross-Phase Zero-Diff Tests**:
   - `bun test packages/cli/test/pipeline.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/phase5-inventory.test.ts`
   - `bun run sync epoch-models --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` *(verify `0` diffs on cards adapters & cleanly resolve any `epoch-models` org upgrades)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; confirms `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4aq`–`4as`, `build:db` w/ `57` SQL / `58` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P6.03): Cohort 5-7 hyperscaler allocators, private-credit/VC brokers and policy architects dossiers" --branch auto/phases-4-8 --mode implement --unit phase_6_step_03 --step P6.03 --json`
