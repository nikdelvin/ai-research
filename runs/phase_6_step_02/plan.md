# Implementation Plan — `P6.02` (Author Robotics Leaders & Hardware SPOF Stewards Dossiers (Cohorts 3–4))

## Goal Description
Expand `data/people/figures.yaml` from `9` seed Cohort 3–4 entries to **`16`** primary-source-verified, Goldwater-Rule-compliant dedicated `KeyFigure` records (`34 → 41` total `key_figures`, preserving all `23` `P6.01` Cohort 1–2 rows — including `elon-musk`, whose `cohorts` retains `'robotics_leader'` and whose `dossier_path` stays Pass `4aq`-locked to Cohort 1–2 — plus both Cohort 5 seed rows `satya-nadella` and `sundar-pichai` byte-for-byte untouched), author a Cross-Cohort Robotics Stewardship Bridge Profile for `elon-musk` without duplicating his node, split `christophe-fouquet` and `peter-wennink` as distinct rows to preserve EUV succession lineage, live-fetch and SHA-256-cache `~35–55` new `src-p602-*` `metadata_only` `PrimarySource` entries (`>= 2` unique primary sources per dedicated Cohort 3–4 figure, zero URL collisions so `dup_urls` stays `4` exact), lock Cohort 3–4 completeness and provenance via Validator **Pass `4ar`** (keeping SQLite View `#7 v_key_figures` and `viewsWritten.length === 58` untouched), author the 8-section SQLite-anchored monograph `content/people/cohort-3-4-robotics-and-hardware-stewards.md`, append `1` `PrismaScreeningLog` (`paper_id: "paper_7"`, `131 → 132`), and append **Paper X Finding #78** (`find-cohort34-physical-spof-stewardship-vs-humanoid-hype-asymmetry-2026`).

**`ROADMAP.md` Completion Gate**: Primary-source biographical & institutional-stewardship dossiers for Cohorts 3–4: Robotics Leaders (`Musk`, `Adcock`, `Wang Xingxing`, `Peng Zhihui`, `Raibert`, `Levine`, `Hausman`, `Børnich`) and Hardware/Silicon SPOF Stewards (`Jensen Huang`, `Morris Chang`, `C.C. Wei`, `Fouquet`/`Wennink`, `Hock Tan`, `Lisa Su`, `Ren Zhengfei`, `Chey Tae-won`).

---

## Locked Decisions From `grill.md`
- **`P6.02-Q1` (Cohort 3–4 Roster Expansion, `Fouquet`/`Wennink` Split & Org Normalization)**: Keep `DATASET_MANIFEST.length === 59` and `KeyFigureSchema` `.strict()` unchanged. Leave all `23` `P6.01` Cohort 1–2 rows (incl. `elon-musk`) and both Cohort 5 seed rows (`satya-nadella`, `sundar-pichai`) byte-for-byte untouched. Expand dedicated Cohort 3–4 rows (`dossier_path: "content/people/cohort-3-4-robotics-and-hardware-stewards.md"`) from `9` to **`16`** (`34 → 41` total `key_figures`): `7` Cohort 3 (`brett-adcock`, `wang-xingxing`, `peng-zhihui`, `marc-raibert`, `sergey-levine`, `karol-hausman`, `bernt-bornich`) + `elon-musk` Cross-Cohort Bridge Profile = `8` named; `9` Cohort 4 (`jensen-huang`, `morris-chang`, `cc-wei`, `christophe-fouquet`, `peter-wennink`, `hock-tan`, `lisa-su`, `ren-zhengfei`, `chey-tae-won`). Append ONLY verified missing secondary/institutional orgs to `data/registries/orgs.yaml` preserving YAML comments.
- **`P6.02-Q2` (Live-Cached `src-p602-*` Provenance & Zero Cross-Phase Adapter Drift)**: Leave `packages/pipeline/src/adapters/{phase4-cards,phase5-cards,ring1b-cards}.ts` and `data/synthesis/mechanisms.yaml` completely untouched. Live-fetch `~35–55` new `src-p602-*` `metadata_only` `PrimarySource` entries (`>= 2` unique per dedicated Cohort 3–4 figure) cached raw under `.cache/raw/people-cohort34/2026-12-29/` with real lowercase 64-hex SHA-256 hashes (honest `content_sha256: null` ONLY on WAF-403/429/JS-challenge hosts, zero bypass, zero synthetic metadata-JSON SHAs, zero bare-root URLs, zero `canonical_url` collisions against all `2,057` existing rows so `dup_urls = 4` exact). Restrict Paper X Finding #78 `source_ids` strictly to `src-p602-*`, and append `1` `PrismaScreeningLog` (`paper_id: "paper_7"`, `131 → 132`).
- **`P6.02-Q3` (Goldwater-Rule Rubric, Live SPOF/OEM Coupling & Step Boundaries)**: Apply the identical 6-part public-record rubric from `P6.01` across all `16` dedicated profiles + `elon-musk` Bridge Profile (metadata, formative/manufacturing lineage, `2026-12` trajectory, worldview/decision style tied to observable choices, formal governance/ownership/physical chokepoint leverage anchored to live SQLite, tension points paired with steelmanned sympathetic counter-readings); open with formal Goldwater-Rule, Anti-Doxxing & Non-Investment-Advice Banner; keep `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) untouched until `P6.04` and `P6.05`.
- **`P6.02-Q4` (Zero View Churn & Validator Pass `4ar`)**: Leave `packages/cli/src/db-builder.ts` untouched (`viewsWritten.length === 58`: `57` SQL views + `summary.json`). Append **Validator Pass `4ar`** right after Pass `4aq` in `packages/cli/src/validator.ts` (`5` mechanical guards: `16` required Cohort 3–4 slugs + `elon-musk` retaining `'robotics_leader'`, `>= 2` unique `primary_source_ids` & non-placeholder `primary_org_id !== 'other-industry'`, `dossier_path` exact match / disk existence / zero `file:///(Users|home)/` URIs, `src-p602-*` provenance lock, and `P6.02` finding completeness & `src-p602-*` isolation lock) + negative unit tests in `packages/cli/test/pipeline.test.ts`.
- **`P6.02-Q5` (8-Section Monograph & Paper X Finding #78)**: Author `content/people/cohort-3-4-robotics-and-hardware-stewards.md` as an 8-section SQLite-anchored monograph spotlighting the **Execution-Cadence & Candor Asymmetry** and steelmanned physical/geopolitical determinism counter-evidence (`P6.06` input); append **Finding #78** (`find-cohort34-physical-spof-stewardship-vs-humanoid-hype-asymmetry-2026`, `step_id: "P6.02"`, `finding_kind: "cross_ring_paradox"`, `rings: ["3B","2","2B"]`, `paper_ids: ["paper_3","paper_6","paper_7","paper_10"]`, `evidence_tier: "E2_DISCLOSED_QUALITATIVE"`, `confidence_level: "high"`, `src-p602-*` only); update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P6.02` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Goldwater Rule & Documentary Psychobiography (Paper VII)**: Strictly verifiable public records (`SEC 10-K/DEF 14A/20-F`, official leadership/board bios, university faculty pages, arXiv/IEEE/NAE/CHM publications, official press releases, Wikipedia strictly as secondary fallback where corporate hosts WAF-block). `KeyFigureSchema` uses `.strict()`, and Pass `4aq` already scans prose fields across ALL `key_figures` rows for armchair clinical/DSM labels and private email/phone/SSN PII.
  - **SPDX Snapshot Allowlist**: Corporate leadership pages, SEC filings, faculty bios, newsroom releases, and Wikipedia pages are stored strictly as `storage_mode: "metadata_only"`, `local_path: null`.
  - **WAF / Anti-Bot Non-Bypass**: Never bypass Cloudflare, Akamai, CAPTCHAs, or paywalls. Record honest `content_sha256: null` when a host returns HTTP `403`, `429`, or JS-challenge HTTP `202`; never fabricate synthetic `JSON.stringify` metadata SHA-256 hashes.
  - **Non-Investment-Advice & Zero Ad Hominem**: Executive governance, chaebol/dual-class/union structures, and foundry/CapEx notes are strictly academic economic research anchored in public filings; every critique pairs with a sympathetic counter-reading of the actor's stated public rationale.
  - **Strict Append-Only / Temporal Immutability**: Preserve all `2,057` existing `sources` rows untouched; `prisma_logs` (`131 → 132`) and `synthesis_findings` (`77 → 78`) are append-only; `relationships.jsonl` (`0`) and `stance-shifts.jsonl` (`0`) remain untouched until `P6.04`/`P6.05`.
- **Verified Cross-Phase & Upstream Quirks**:
  1. **`phase4-cards.ts` Already Guarded**: `packages/pipeline/src/adapters/phase4-cards.ts` already restricts `key_figures` indexing to `(row.id === 'elon-musk' && sid === 'src-tesla-optimus-20k-week-2026')` and ignores `synthesis_findings` matching `/^P[5-8]\./`. ZERO edits needed.
  2. **`phase5-cards.ts` Already Guarded**: Omits `key_figures` completely and filters `synthesis_findings` strictly to `step_id.startsWith('P5.')`. ZERO edits needed.
  3. **`ring1b-cards.ts:425` `findingsBySrc` Trap**: Indexes `synthesis_findings.source_ids` globally with no `P3.` filter. Finding #78 MUST cite `src-p602-*` IDs **exclusively** so `ring1b-cards`, `phase4-cards`, and `phase5-cards` remain `0`-diff on offline replay.
  4. **`dup_urls = 4` Exact Lock**: Existing `sources.jsonl` (`2,057` rows) contains exactly `4` legacy duplicate `canonical_url` pairs (`arxiv.org/abs/2302.13971`, `arxiv.org/abs/2501.12948`, `deepmind.google/blog/updating-the-frontier-safety-framework/`, `anthropic.com/news/3-5-models-and-computer-use`). Deduplicate all candidate `src-p602-*` URLs programmatically against all `2,057` canonical URLs before writing.
  5. **Live `2026-12` Role Verification Rule**: Confirm every leader's current `2026-12` title and primary affiliation from live-fetched HTTP-200 primary sources in Tick 2 (do NOT assume unverified 2025–2026 exits, IPOs, board transitions, or birth years; flag disputed birth years explicitly inside `key_tension_points` / dossier prose, matching `P6.01`).
  6. **YAML & Seed Preservation**: Preserve all comments in `data/registries/orgs.yaml` and `data/people/figures.yaml`; leave all `23` `P6.01` Cohort 1–2 rows and both Cohort 5 seed rows (`satya-nadella`, `sundar-pichai`) byte-for-byte untouched.

---

## Proposed Changes

### Component 1 — Validation & Tests (`packages/cli`)
- *Zero changes to `packages/pipeline/` adapters (already cross-phase isolated) and zero changes to `packages/cli/src/db-builder.ts` (View `#7 v_key_figures` already enriched in `P6.01`; `viewsWritten.length` stays **`58`**, `57` SQL views + `summary.json`).*

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ar`** immediately after Pass `4aq` (right before `const totalRows = ...`), gated on `parsed.key_figures.length >= 41` for the `16`-figure completeness lock while running `src-p602-*` and `P6.02` finding checks whenever matching rows exist (so minimal synthetic unit-test fixtures remain green):
  1. **Cohort 3–4 Completeness & Bridge Lock**: All `16` required dedicated `P6.02` slugs present (`brett-adcock`, `wang-xingxing`, `peng-zhihui`, `marc-raibert`, `sergey-levine`, `karol-hausman`, `bernt-bornich`, `jensen-huang`, `morris-chang`, `cc-wei`, `christophe-fouquet`, `peter-wennink`, `hock-tan`, `lisa-su`, `ren-zhengfei`, `chey-tae-won`) AND `elon-musk` exists with `'robotics_leader'` in `cohorts`.
  2. **Provenance & Non-Placeholder Org Lock**: `>= 2` unique `primary_source_ids` and `primary_org_id !== 'other-industry'` on every one of the `16` dedicated Cohort 3–4 figures.
  3. **Dossier Path & Disk Lock**: Exact `dossier_path === 'content/people/cohort-3-4-robotics-and-hardware-stewards.md'` on all `16` dedicated figures; file exists on disk under `rootDir` and contains zero `file:///(Users|home)/` URIs; also guard against any non-Cohort-3-4 figure using Cohort 3–4's `dossier_path` with `primary_org_id === 'other-industry'`.
  4. **`src-p602-*` Provenance Lock**: For every `sources` row with `source_id.startsWith('src-p602-')`, enforce zero `canonical_url` collisions with any other `sources` row, non-bare-root URL (`pathname !== '/'`, `'/press/'`, `'/investors/'`), `storage_mode === 'metadata_only'`, and zero synthetic `JSON.stringify` metadata SHA-256 hashes (matching Pass `4aq`).
  5. **Paper X `P6.02` Finding Completeness & Isolation Lock**: When any `synthesis_findings` row has `step_id === 'P6.02'`, require `source_ids.length >= 1`, every `source_id` starting with `'src-p602-'`, non-empty `counter_evidence_and_limits`, and non-empty `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Assert enriched `v_key_figures` covers `16` dedicated Cohort 3–4 rows (`primary_source_count >= 2`, `primary_org_id !== 'other-industry'`) plus `elon-musk` retaining `'robotics_leader'`, keeping `expect(dbResult.viewsWritten.length).toBe(58)` unchanged.
- Add targeted **negative** Pass `4ar` unit tests on cloned temp fixtures verifying hard-fail errors for: (a) missing required Cohort 3–4 slug (`peter-wennink`) or `elon-musk` missing `'robotics_leader'`, (b) `< 2` unique `primary_source_ids` on a Cohort 3–4 figure, (c) `primary_org_id: 'other-industry'` on a Cohort 3–4 figure, (d) duplicate `canonical_url` on a `src-p602-*` source, (e) synthetic `JSON.stringify` SHA-256 on a `src-p602-*` source, and (f) non-`src-p602-*` `source_id` bleed inside a `P6.02` `synthesis_findings` row.

---

### Component 2 — Canonical Data, Monograph & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`309 → ~315+`, preserving comments)
- All `15` primary Cohort 3–4 orgs already exist (`1x-technologies`, `agibot`, `amd`, `asml`, `boston-dynamics`, `broadcom`, `figure-ai`, `huawei`, `nvidia`, `physical-intelligence`, `sk-hynix`, `tesla`, `tsmc`, `uc-berkeley`, `unitree-robotics`), plus `stanford-university`, `mit`, `cmu`, `google-deepmind`, `alphabet`, `ibm`, `intel`, `samsung-electronics`, `carl-zeiss-smt`, `trumpf`, `smic`, `cxmt`, `softbank`, `amazon`, `openai`, `spacex`, `xai`.
- Append ONLY verified missing secondary/institutional orgs actually referenced by Cohort 3–4 `primary_org_id` / `affiliated_org_ids` after checking live HTTP-200 primary sources in Tick 2 (candidate list: `rai-institute`, `sk-group`, `texas-instruments`, `yale-university`, `oregon-state-university`, `university-of-florida`, `usc`, `archer-aviation`, `hyundai-motor-group`, `avago`, `zhejiang-sci-tech-university`, `shanghai-university`, `uestc`). Never add speculative orgs.

#### [MODIFY] `data/people/figures.yaml` (`34 → 41` total rows; `9 → 16` Cohort 3–4; `23` Cohort 1–2 + `2` Cohort 5 untouched)
Target canonical Cohort 3–4 roster (all `dossier_path: "content/people/cohort-3-4-robotics-and-hardware-stewards.md"`, all `primary_org_id !== 'other-industry'`, all `primary_source_ids.length >= 2` with unique `src-p602-*` IDs):

| # | `id` | Status | Cohort Primary | Target `primary_org_id` (verify live `2026-12`) |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `brett-adcock` | update | `robotics_leader` | `figure-ai` |
| 2 | `wang-xingxing` | update | `robotics_leader` | `unitree-robotics` |
| 3 | `peng-zhihui` | update | `robotics_leader` | `agibot` *(affil: `huawei`)* |
| 4 | `marc-raibert` | update | `robotics_leader` | `boston-dynamics` *(or `rai-institute` if live-verified; keep both linked)* |
| 5 | `sergey-levine` | **new** | `robotics_leader` | `physical-intelligence` *(affil: `uc-berkeley`, `stanford-university`)* |
| 6 | `karol-hausman` | **new** | `robotics_leader` | `physical-intelligence` *(affil: `stanford-university`, `google-deepmind`)* |
| 7 | `bernt-bornich` | **new** | `robotics_leader` | `1x-technologies` *(ASCII slug for Bernt Øivind Børnich)* |
| — | `elon-musk` | *bridge only* | `frontier_ai_leader` + `robotics_leader` | `tesla` *(untouched in `figures.yaml`; Pass `4aq`-locked Cohort 1–2 row)* |
| 8 | `jensen-huang` | update | `hardware_spof_steward` | `nvidia` *(affil: `stanford-university`)* |
| 9 | `morris-chang` | update | `hardware_spof_steward` | `tsmc` *(affil: `mit`, `stanford-university`)* |
| 10 | `cc-wei` | update | `hardware_spof_steward` | `tsmc` |
| 11 | `christophe-fouquet` | update | `hardware_spof_steward` | `asml` |
| 12 | `peter-wennink` | **new** | `hardware_spof_steward` | `asml` *(former CEO `2013–2024`; verify current `2026` board/advisory roles live)* |
| 13 | `hock-tan` | **new** | `hardware_spof_steward` | `broadcom` |
| 14 | `lisa-su` | **new** | `hardware_spof_steward` | `amd` *(affil: `mit`, `ibm`)* |
| 15 | `ren-zhengfei` | update | `hardware_spof_steward` | `huawei` |
| 16 | `chey-tae-won` | **new** | `hardware_spof_steward` | `sk-hynix` *(or `sk-group` if verified primary; keep `sk-hynix` linked)* |

- Leave all `23` `P6.01` Cohort 1–2 rows and both Cohort 5 seed rows (`satya-nadella`, `sundar-pichai`) byte-for-byte untouched.
- Leave `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) untouched.

#### [MODIFY] `data/observations/sources.jsonl` (`2,057 → ~2,095–2,112`)
- Live-fetch `~35–55` authoritative primary URLs (`SEC EDGAR 10-K/DEF 14A/20-F`, corporate leadership/board bios for NVIDIA/TSMC/ASML/Broadcom/AMD/SK hynix/Huawei/Boston Dynamics/RAI Institute/Physical Intelligence/1X/Figure/Unitree/AgiBot, UC Berkeley/MIT/Stanford faculty pages, arXiv/peer-reviewed robotics & VLA papers, IEEE/NAE/CHM biographical citations, official press releases, Wikipedia strictly as secondary fallback where corporate hosts WAF-block).
- Cache raw response bodies under `.cache/raw/people-cohort34/2026-12-29/` (gitignored) with real lowercase 64-hex SHA-256 hashes; set `content_sha256: null` honestly for WAF-403/429/JS-challenge hosts (zero bypass, zero synthetic SHAs).
- Enforce `source_id` prefix `src-p602-*`, `storage_mode: "metadata_only"`, `local_path: null`, non-bare-root URL, `published_at <= captured_at`, and zero `canonical_url` collisions against all `2,057` existing rows (`dup_urls = 4` exact).

#### [MODIFY] `data/audits/prisma-logs.jsonl` (`131 → 132`)
- Append `1` `PrismaScreeningLog` record: `sweep_id: "sweep-p602-cohort34-robotics-hardware"`, `paper_id: "paper_7"`, `databases_queried: ["sec-edgar","corporate-leadership-bios","university-bios","arxiv-primary","ieee-nae-chm","official-press-releases","wikipedia-public-records"]`, recording exact `n_identified`, `n_deduplicated`, `n_screened`, `n_excluded_by_reason`, `n_included`, and parent `git_sha`.

#### [NEW] `content/people/cohort-3-4-robotics-and-hardware-stewards.md`
- 8-section SQLite-anchored monograph mirroring `P6.01`:
  1. **Goldwater-Rule, Anti-Doxxing & Non-Investment-Advice Compliance Banner & Documentary Methodology** (incl. explicit `2026-12` live-verification deviation log vs. `plan.md` assumptions)
  2. **Quantitative Cross-Cohort Summary Tables** (live SQLite outputs from `v_key_figures`, `supply_chokepoints`, `v_robotics_platforms`, `v_robotics_oem_scaling_audit`, `embodied_models`, `corporate_financials`, and `chip_supply`)
  3. **Cohort 3 — Robotics & Embodied AI Leaders (`7` full 6-part profiles + `elon-musk` Cross-Cohort Robotics Stewardship Bridge)**
  4. **Cohort 4 — Hardware & Supply-Chain SPOF Stewards (`9` full 6-part profiles)**
  5. **Cross-Cohort Structural Patterns (`2015–2026`)** — the **Execution-Cadence & Candor Asymmetry**: physical semiconductor monopoly stewards (`TSMC`, `ASML`, `SK hynix`, `Broadcom`, `NVIDIA`) constrained by 3–10 yr fab/EUV diversification lead times and verified multi-year CapEx gating vs. Western humanoid OEM timeline `Δ_hype`, Chinese hardware-cost disruptors (`Unitree`, `AgiBot`), and VLA foundation-model labs (`Physical Intelligence`)
  6. **Steelmanned Counter-Evidence — Physical & Geopolitical Determinism** (lithography physics, rare-earth/actuator concentration, bilateral export controls, and capital cycles constraining individual executive discretion — formal falsifiable test input for `P6.06`)
  7. **Provenance, Live HTTP/SHA-256 & WAF-403 Audit Summary** (exact `src-p602-*` counts, cached vs. `null`-SHA breakdown, `dup_urls = 4` confirmation)
  8. **Handoff Notes (`P6.03`–`P6.06`)**

#### [MODIFY] `data/synthesis/findings.jsonl` (`77 → 78`)
- Append **Finding #78**:
  - `finding_id: "find-cohort34-physical-spof-stewardship-vs-humanoid-hype-asymmetry-2026"`
  - `recorded_at: "2026-12-29"`, `step_id: "P6.02"`, `finding_kind: "cross_ring_paradox"`
  - `rings: ["3B", "2", "2B"]`, `paper_ids: ["paper_3", "paper_6", "paper_7", "paper_10"]`
  - `evidence_tier: "E2_DISCLOSED_QUALITATIVE"`, `confidence_level: "high"`
  - `linked_mechanism_ids: ["mech-spof-geopolitics-vs-defense-floor", "mech-founder-concentration-governance-drift"]`
  - `linked_blocker_ids: ["blk/geopolitical-chokepoint-shock", "blk/physical-wetlab-latency"]`
  - `linked_regime_ids: ["regime-b-jagged-tool-ai", "regime-c-multi-wave-scurves", "regime-d-physical-institutional-saturation"]`
  - `source_ids`: **strictly `src-p602-*` IDs only** (zero Phase 2–5 or `src-p601-*` IDs so `ring1b-cards`, `phase4-cards`, and `phase5-cards` stay `0`-diff).
  - Include quantified contrast counts, refuted naive prior, steelmanned physical/geopolitical determinism counter-evidence, and bidirectional falsification trigger.

#### [MODIFY] `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- `ATTRIBUTION.md`: Document new primary public-record domains introduced under `src-p602-*`.
- `AGENTS.md`: Record any verified Ring 3B / Pass `4ar` quirks in §6 and update live counts cleanly (`key_figures: 41`, `sources`, `prisma_logs: 132`, `findings: 78`).
- `ROADMAP.md`: Mark `P6.02` as `[x]` with date (`2026-12-29`) and concise empirical summary (and increment Phase 6 progress `2 / 6`).

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS cohort34_cnt, SUM(CASE WHEN primary_org_id = 'other-industry' THEN 1 ELSE 0 END) AS placeholder_cnt, MIN(primary_source_count) AS min_srcs FROM v_key_figures WHERE dossier_path = 'content/people/cohort-3-4-robotics-and-hardware-stewards.md';"` *(expect `16`, `0`, `>= 2`)*
   - `bun run query "SELECT COUNT(*) AS total_figures FROM key_figures;"` *(expect `41`)*
   - `bun run query "SELECT id, full_name, primary_org_id, primary_org_country, primary_source_count, cohorts FROM v_key_figures WHERE dossier_path = 'content/people/cohort-3-4-robotics-and-hardware-stewards.md' OR id = 'elon-musk' ORDER BY id;"`
   - `bun run query "SELECT id, name, category, dominant_geography, top_country_concentration_pct, lead_time_to_diversify_years, estimated_global_halt_months_if_failed FROM supply_chokepoints ORDER BY top_country_concentration_pct DESC, id;"`
   - `bun run query "SELECT id, org_id, name, release_date, architecture_type, openness_level FROM embodied_models ORDER BY org_id, id;"`
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect `4` exact legacy duplicates)*
   - `bun run query "SELECT COUNT(*) AS total_p602_srcs, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_verified, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS metadata_only_cnt FROM sources WHERE source_id LIKE 'src-p602-%';"`
   - `bun run query "SELECT COUNT(*) AS rel_cnt FROM figure_relationships;" && bun run query "SELECT COUNT(*) AS shift_cnt FROM figure_stance_shifts;" && bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `0`, `0`, `78`, `132`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-verify every figure's birth year, degrees/mentors, and `2026-12` primary role against `>= 2` independent public records (e.g., SEC filing + corporate bio, or faculty page + arXiv/press release). Flag any disputed birth year or unconfirmed 2025–2026 transition honestly in `key_tension_points`/prose.
   - Steelman **Physical & Geopolitical Determinism**: test whether execution-style differences between semiconductor SPOF stewards and humanoid OEM founders reflect individual temperament or simply binding physics (EUV mirror tolerances, 3–10 yr fab ramps, `90%` NdFeB concentration, export-licensing statutes) — feeding `P6.06`'s formal agency-vs-structure test.

## Verification Plan (Tick 2 Stage 6)
1. **Unit, Inventory & Cross-Phase Zero-Diff Tests**:
   - `bun test packages/cli/test/pipeline.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/phase5-inventory.test.ts`
   - `bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` *(verify `0` diffs & `0` staged file drift)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; confirms `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4aq` + `4ar`, `build:db` w/ `57` SQL / `58` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P6.02): Cohort 3-4 robotics leaders and hardware SPOF stewards dossiers" --branch auto/phases-4-8 --mode implement --unit phase_6_step_02 --step P6.02 --json`
