# Implementation Plan — `P6.01` (Author Foundational Scientists & Frontier AI Lab Founders Dossiers (Cohorts 1–2))

## Goal Description
Expand `data/people/figures.yaml` from `14` seed Cohort 1–2 entries to **`23`** primary-source-verified, Goldwater-Rule-compliant `KeyFigure` records (`25 → 34` total `key_figures`, preserving all `11` Cohort 3–5 seed rows untouched for `P6.02`/`P6.03`), replace placeholder `other-industry` org pointers with canonical `data/registries/orgs.yaml` entries, live-fetch and SHA-256-cache `~40–55` new `src-p601-*` `metadata_only` `PrimarySource` entries (`>= 2` unique primary sources per Cohort 1–2 figure, zero URL collisions so `dup_urls` stays `4` exact), protect certified Phases 2–5 replays via a `key_figures` boundary guard in `packages/pipeline/src/adapters/phase4-cards.ts`, enrich SQLite View **`#7 v_key_figures`** additively (`57` SQL views / `58` JSON exports preserved), lock Ring 3B Goldwater-Rule and provenance integrity via Validator **Pass `4aq`**, author the 8-section SQLite-anchored monograph `content/people/cohort-1-2-scientists-and-ai-founders.md`, append `1` `PrismaScreeningLog` (`paper_id: "paper_7"`, `129 → 130`), and append **Paper X Finding #77** (`find-cohort12-lineage-concentration-and-governance-divergence-2026`).

**`ROADMAP.md` Completion Gate**: Primary-source documentary psychobiographies (Goldwater-Rule compliant) tracing formative background, intellectual lineage, personal growth, and decision styles of Cohorts 1–2 (`Hinton`, `Bengio`, `LeCun`, `Schmidhuber`, `Vaswani`, `Shazeer`, `Sutskever`, `Schulman`, `Karpathy`, `Fei-Fei Li`, `Sutton`; `Altman`, `Brockman`, `Murati`, `Dario & Daniela Amodei`, `Hassabis`, `Legg`, `Zuckerberg`, `Liang Wenfeng`, `Mensch`, `Musk`, `Suleyman`).

---

## Locked Decisions From `grill.md`
- **`P6.01-Q1` (Cohort 1–2 Roster Expansion & Org Normalization)**: Keep `DATASET_MANIFEST.length === 59` and `KeyFigureSchema` `.strict()` unchanged. Preserve all `11` Cohort 3–5 seed rows untouched (`marc-raibert`, `brett-adcock`, `wang-xingxing`, `peng-zhihui`, `jensen-huang`, `morris-chang`, `cc-wei`, `christophe-fouquet`, `ren-zhengfei`, `satya-nadella`, `sundar-pichai`). Expand Cohort 1–2 from `14` to **`23`** canonical figures (`25 → 34` total `key_figures`), update all `14` existing Cohort 1–2 rows strictly to primary-verified `2026-12` facts, replace `primary_org_id: other-industry` on `ashish-vaswani` (`essential-ai`) and `andrej-karpathy` (`eureka-labs`), and append only newly required academic/lab orgs to `data/registries/orgs.yaml` preserving YAML comments (`293 → ~307+`).
- **`P6.01-Q2` (Phase 2–5 Zero-Diff Isolation Guard & Live-Cached `src-p601-*` Provenance)**: Guard `packages/pipeline/src/adapters/phase4-cards.ts` (`indexAllTableRefs`, lines `396–426`) so `key_figures` ONLY indexes `(row.id === 'elon-musk' && sid === 'src-tesla-optimus-20k-week-2026')` + permanent regression test in `packages/pipeline/test/phase4-cards.test.ts`; preserve `elon-musk`'s existing `src-tesla-optimus-20k-week-2026`; live-cache `~40–55` new `src-p601-*` `metadata_only` `PrimarySource` entries under `.cache/raw/people-cohort12/2026-12-29/` with real lowercase 64-hex SHA-256 hashes (honest `content_sha256: null` ONLY on WAF-403/JS-challenge hosts, zero bypass, zero synthetic metadata-JSON SHAs, zero bare-root URLs, `dup_urls = 4` exact); leave `data/synthesis/mechanisms.yaml` untouched; cite ONLY `src-p601-*` inside Paper X Finding #77; append `1` `PrismaScreeningLog` (`paper_id: "paper_7"`, `129 → 130`).
- **`P6.01-Q3` (Goldwater-Rule Protocol, Step Boundaries & Sympathetic Counter-Readings)**: Enforce a 6-part public-record rubric across all `23` Cohort 1–2 figures (metadata, formative background/lineage, observed trajectory, worldview/decision style tied exclusively to observable choices, formal governance/voting/capital control anchored to live SQLite, tension points paired with steelmanned sympathetic counter-readings); open monograph with a formal Goldwater-Rule, Anti-Doxxing & Non-Investment-Advice Banner; keep `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) untouched until `P6.04` and `P6.05`.
- **`P6.01-Q4` (Additive `v_key_figures` View & Validator Pass `4aq`)**: Enrich SQLite View `#7 v_key_figures` in `packages/cli/src/db-builder.ts` additively (`affiliated_org_ids`, `education_and_mentors`, `decision_style_notes`, `governance_control_notes`, `primary_source_ids`, `json_array_length(kf.primary_source_ids) AS primary_source_count`) while keeping `viewsWritten.length === 58` (`57` SQL views + `summary.json`); add Validator **Pass `4aq`** (`5` mechanical guards: Goldwater-Rule clinical/PII text ban, `23`-figure completeness & FK deduplication, non-placeholder org + `dossier_path` disk/non-`file://` lock, `src-p601-*` provenance lock, `P6.01` finding completeness lock) + negative unit tests in `packages/cli/test/pipeline.test.ts`.
- **`P6.01-Q5` (8-Section Monograph & Paper X Finding #77)**: Author `content/people/cohort-1-2-scientists-and-ai-founders.md` as an 8-section SQLite-anchored monograph with steelmanned structural-determinism counter-evidence; append **Paper X Finding #77** (`find-cohort12-lineage-concentration-and-governance-divergence-2026`, `step_id: "P6.01"`, `finding_kind: "empirical_law"`, `rings: ["3B","1A","2"]`, `paper_ids: ["paper_7","paper_10"]`, `evidence_tier: "E2_DISCLOSED_QUALITATIVE"`, `confidence_level: "high"`, `src-p601-*` only); update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P6.01` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Goldwater Rule & Documentary Psychobiography (Paper VII)**: Strictly verifiable public records (Nobel/Turing citations, university CV/faculty pages, arXiv/peer-reviewed papers, official lab announcements, SEC/court filings, primary interviews/books). `KeyFigureSchema` uses `.strict()`; Pass `4aq` additionally scans prose fields for prohibited armchair clinical/DSM diagnoses and private email/phone/SSN patterns.
  - **SPDX Snapshot Allowlist**: Nobel/Turing pages, lab blogs, interviews, university pages, and corporate announcements are non-OSI copyrighted pages — every `src-p601-*` `PrimarySource` MUST use `storage_mode: "metadata_only"` (never `full_markdown_snapshot`).
  - **WAF / Anti-Bot Non-Bypass**: Never bypass CAPTCHAs, Cloudflare challenges, or paywalls. Record honest `content_sha256: null` when a host returns HTTP `403`, `429`, or JS-challenge HTTP `202`; never fabricate synthetic `JSON.stringify` metadata SHA-256 hashes.
  - **Non-Investment-Advice & Zero Ad Hominem**: Capital/governance summaries cite audited public filings (`P4.17`) and stay academic; tension points carry sympathetic counter-readings of each actor's stated rationale.
  - **Strict Append-Only / Temporal Rules**: `sources` preserves existing rows (`1,996` untouched); `prisma_logs` (`129 → 130`) and `synthesis_findings` (`76 → 77`) are append-only; `relationships.jsonl` (`0`) and `stance-shifts.jsonl` (`0`) remain untouched until `P6.04`/`P6.05`.
- **Verified Cross-Phase & Upstream Quirks**:
  1. **`phase4-cards.ts:152` `key_figures` Trap**: `ALL_REFERENCING_TABLES` currently lists `'key_figures'` with no Phase 4 filter in `indexAllTableRefs()` (`lines 396–426`). Without freezing `key_figures` indexing to `(row.id === 'elon-musk' && sid === 'src-tesla-optimus-20k-week-2026')`, adding `primary_source_ids` to existing Cohort 1–2 rows can alter Phase 4 digest reference blocks.
  2. **`ring1b-cards.ts:425` `findingsBySrc` Trap**: `ring1b-cards.ts` indexes `synthesis_findings.source_ids` across all `step_id`s (no `P3.` filter on line `425`). Finding #77 MUST cite `src-p601-*` IDs **exclusively** so `ring1b-cards`, `phase4-cards`, and `phase5-cards` all remain `0`-diff on offline replay.
  3. **`dup_urls = 4` Lock**: Existing `sources.jsonl` has exactly `4` duplicate `canonical_url` pairs (`arxiv.org/abs/2302.13971`, `arxiv.org/abs/2501.12948`, `deepmind.google/blog/updating-the-frontier-safety-framework/`, `anthropic.com/news/3-5-models-and-computer-use`). Do NOT introduce any `src-p601-*` row whose `canonical_url` matches any of the `1,996` existing URLs (check programmatically before writing).
  4. **2025–2026 Live Primary Verification Rule**: Verify current institutional roles/affiliations of all `23` figures strictly from live-fetched HTTP-200 primary sources (e.g., do not assume unverified 2025–2026 moves such as lab spinouts or departures unless confirmed in an official primary source fetched in Tick 2).
  5. **YAML Preservation**: Append new entries to `data/registries/orgs.yaml` and update/append Cohort 1–2 entries in `data/people/figures.yaml` while preserving all existing header and section comments and leaving all `11` Cohort 3–5 seed rows verbatim.

---

## Proposed Changes

### Component 1 — Pipeline Cross-Phase Isolation (`packages/pipeline`)

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts`
- Inside `indexAllTableRefs()` (`lines 396–426`), add a Phase 4 boundary guard for `table === 'key_figures'` right before `extractRowSourceIds(row)`:
  ```ts
  if (table === 'key_figures' && row.id !== 'elon-musk') {
    continue
  }
  ```
  and when emitting `sid` for `table === 'key_figures'`, only index `sid === 'src-tesla-optimus-20k-week-2026'` so `elon-musk`'s newly added `src-p601-*` IDs are also ignored by Phase 4 digests.

#### [MODIFY] `packages/pipeline/test/phase4-cards.test.ts`
- Add a regression test verifying that appending a synthetic `src-p601-test-source` to `key_figures` (both on a new figure and on `elon-musk`) does NOT alter `indexAllTableRefs` / Phase 4 digest outputs during `phase4-cards --offline --dry-run`.

---

### Component 2 — SQLite View, Validator Pass `4aq` & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Enrich SQLite View `#7 v_key_figures` (`lines 207–226`) additively, preserving every existing column (`id`, `full_name`, `birth_year`, `nationality_iso2s`, `cohorts`, `primary_org_id`, `primary_org_name`, `primary_org_country`, `stated_worldview_tags`, `key_tension_points`, `dossier_path`) and appending:
  - `kf.affiliated_org_ids`
  - `kf.education_and_mentors`
  - `kf.decision_style_notes`
  - `kf.governance_control_notes`
  - `kf.primary_source_ids`
  - `json_array_length(kf.primary_source_ids) AS primary_source_count`
- Do **NOT** add new views (`viewsWritten.length` stays **`58`**, `57` SQL views + `summary.json`).

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4aq`** immediately after Pass `4ap` (right before `const totalRows = ...`, around line `6025`), gated on `parsed.key_figures.length >= 34` for the `23`-figure completeness check (while running the Goldwater-Rule/PII ban and FK-dedupe checks whenever `parsed.key_figures.length > 0`, and `src-p601-*` / `P6.01` finding checks whenever matching rows exist) so minimal synthetic unit-test fixtures remain green:
  1. **Goldwater-Rule Clinical-Diagnosis & PII Guard**: Case-insensitive regex scan across `formative_background_summary`, `personal_growth_trajectory`, `decision_style_notes`, `governance_control_notes`, `key_tension_points`, and `education_and_mentors` rejecting armchair clinical diagnoses (`narcissistic personality disorder`, `bipolar disorder`, `borderline personality`, `antisocial personality`, `paranoid schizophrenia`, `major depressive disorder`, `psychopath`, `sociopath`, `autism spectrum diagnosis`, `mental illness`) and private PII patterns (email addresses, US SSN `\d{3}-\d{2}-\d{4}`, raw phone numbers).
  2. **Cohort 1–2 Completeness & FK Deduplication Lock**: All `23` required `P6.01` slugs present in `parsed.key_figures`; `>= 2` unique `primary_source_ids` on every one of the `23` Cohort 1–2 figures; zero duplicates within `cohorts`, `nationality_iso2s`, `affiliated_org_ids`, or `primary_source_ids` on any `key_figures` row.
  3. **Non-Placeholder Org & `dossier_path` Lock**: `primary_org_id !== 'other-industry'` across all `23` Cohort 1–2 figures; `dossier_path === 'content/people/cohort-1-2-scientists-and-ai-founders.md'`; file exists on disk under `rootDir` and contains zero `file:///(Users|home)/` URIs.
  4. **`src-p601-*` Provenance Lock**: For every `sources` row with `source_id.startsWith('src-p601-')`, enforce zero `canonical_url` collisions with any other `sources` row, non-bare-root URL (`pathname !== '/'`), `storage_mode === 'metadata_only'`, and zero synthetic `JSON.stringify` metadata SHA-256 hashes (matching Pass `4ap` hash-check formula).
  5. **Paper X `P6.01` Finding Completeness Lock**: When any `synthesis_findings` row has `step_id === 'P6.01'`, require `source_ids.length >= 1` (all resolving in `sources` and restricted to `src-p601-*`), non-empty `counter_evidence_and_limits`, and non-empty `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Assert enriched `v_key_figures` columns and `primary_source_count >= 2` on Cohort 1–2 rows (keeping `expect(dbResult.viewsWritten.length).toBe(58)` unchanged and updating `key_figures` count assertion only if needed — line `58` already uses `toBeGreaterThanOrEqual(25)`).
- Add targeted **negative** Pass `4aq` unit tests on cloned temp fixtures verifying hard-fail errors for: (a) prohibited clinical diagnosis or email PII in `decision_style_notes`, (b) duplicate `primary_source_ids` entry on a `key_figures` row, (c) `primary_org_id: 'other-industry'` on a Cohort 1–2 figure, (d) duplicate `canonical_url` on a `src-p601-*` source, and (e) synthetic `JSON.stringify` SHA-256 on a `src-p601-*` source.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml` (`293 → ~307+`, preserving comments)
- Append only missing canonical organizations referenced by Cohort 1–2 `primary_org_id` / `affiliated_org_ids` (re-check live `orgs` table in Tick 2 before writing; confirm zero duplicates):
  - `essential-ai` (`frontier_lab`, `US`) — Ashish Vaswani's current primary org (verify live).
  - `eureka-labs` (`frontier_lab`, `US`) — Andrej Karpathy's current primary org (verify live).
  - `world-labs` (`frontier_lab`, `US`) — Fei-Fei Li (verify live).
  - `idsia` (`academic`, `CH`) — Jürgen Schmidhuber (verify live).
  - `kaust` (`academic`, `SA`) — Jürgen Schmidhuber (verify live).
  - `university-of-alberta` (`academic`, `CA`) — Richard Sutton (verify live).
  - `nyu` (`academic`, `US`) — Yann LeCun (verify live if cited).
  - `princeton-university` (`academic`, `US`) — Dario Amodei PhD (verify live if cited).
  - `caltech` (`academic`, `US`) — Dario Amodei BS (verify live if cited).
  - `university-of-cambridge` (`academic`, `GB`) — Hinton / Hassabis (verify live if cited).
  - `inria` (`academic`, `FR`) — Arthur Mensch PhD (verify live if cited).
  - `zhejiang-university` (`academic`, `CN`) — Liang Wenfeng (verify live if cited).
  - `high-flyer` (`capital_investor`, `CN`) — Liang Wenfeng (verify live if cited).
  - `y-combinator` (`capital_investor`, `US`) — Sam Altman (verify live if cited).
  - *(Add any additional primary-verified 2025–2026 lab/university, e.g., `ami-labs`, `nnaisense`, `university-of-oxford`, `bell-labs`, only if confirmed by live HTTP-200 primary source during Tick 2.)*

#### [MODIFY] `data/people/figures.yaml` (`25 → 34` rows; `14 → 23` Cohort 1–2; `11` Cohort 3–5 untouched)
Target canonical Cohort 1–2 roster (all `dossier_path: "content/people/cohort-1-2-scientists-and-ai-founders.md"`, all `primary_org_id !== 'other-industry'`, all `primary_source_ids.length >= 2` with unique `src-p601-*` IDs; `elon-musk` retains `src-tesla-optimus-20k-week-2026` alongside new `src-p601-*` IDs):

| # | `id` | Status | Cohort Primary | Target `primary_org_id` (verify live `2026-12`) |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `geoffrey-hinton` | update | `foundational_scientist` | `university-of-toronto` |
| 2 | `yoshua-bengio` | update | `foundational_scientist` | `mila-montreal` |
| 3 | `yann-lecun` | update | `foundational_scientist` | `meta-ai` *(or live-verified 2026 primary org)* |
| 4 | `juergen-schmidhuber` | **new** | `foundational_scientist` | `kaust` *(affil: `idsia`)* |
| 5 | `ashish-vaswani` | update | `foundational_scientist` | `essential-ai` *(replaces `other-industry`)* |
| 6 | `noam-shazeer` | **new** | `foundational_scientist` | `alphabet` *(or `google-deepmind`; verify live)* |
| 7 | `ilya-sutskever` | update | `foundational_scientist` | `safe-superintelligence` |
| 8 | `john-schulman` | **new** | `foundational_scientist` | `thinking-machines` *(verify live 2026 role)* |
| 9 | `andrej-karpathy` | update | `foundational_scientist` | `eureka-labs` *(replaces `other-industry`)* |
| 10 | `fei-fei-li` | **new** | `foundational_scientist` | `stanford-university` *(affil: `world-labs`)* |
| 11 | `richard-sutton` | **new** | `foundational_scientist` | `university-of-alberta` |
| 12 | `sam-altman` | update | `frontier_ai_leader` | `openai` |
| 13 | `greg-brockman` | **new** | `frontier_ai_leader` | `openai` |
| 14 | `mira-murati` | update | `frontier_ai_leader` | `thinking-machines` |
| 15 | `dario-amodei` | update | `frontier_ai_leader` | `anthropic` |
| 16 | `daniela-amodei` | **new** | `frontier_ai_leader` | `anthropic` |
| 17 | `demis-hassabis` | update | `frontier_ai_leader` | `google-deepmind` |
| 18 | `shane-legg` | **new** | `frontier_ai_leader` | `google-deepmind` |
| 19 | `mark-zuckerberg` | update | `frontier_ai_leader` | `meta-ai` |
| 20 | `liang-wenfeng` | update | `frontier_ai_leader` | `deepseek` *(affil: `high-flyer`, `zhejiang-university`)* |
| 21 | `arthur-mensch` | update | `frontier_ai_leader` | `mistral-ai` |
| 22 | `elon-musk` | update | `frontier_ai_leader` | `tesla` *(affil: `xai`, `openai`; keep `src-tesla-optimus-20k-week-2026`)* |
| 23 | `mustafa-suleyman` | **new** | `frontier_ai_leader` | `microsoft` *(affil: `google-deepmind`, `inflection-ai`)* |

- Leave all `11` Cohort 3–5 seed rows byte-for-byte intact.
- Leave `data/people/relationships.jsonl` (`0` rows) and `data/people/stance-shifts.jsonl` (`0` rows) untouched.

#### [MODIFY] `data/observations/sources.jsonl` (`1,996 → ~2,040–2,051`)
- Live-fetch `~40–55` primary authoritative URLs (Nobel Prize 2024 Physics/Chemistry press releases & bios, ACM Turing Award citations for Hinton/Bengio/LeCun/Sutton, university faculty/bio pages, seminal papers / official lab announcements / leadership pages, Wikipedia/court/SEC/official interviews only where primary institutional pages are incomplete or WAF-blocked).
- Cache raw response bodies under `.cache/raw/people-cohort12/2026-12-29/` (gitignored) and compute real lowercase 64-hex SHA-256 hashes over raw bytes; set `content_sha256: null` honestly for any WAF-403/JS-challenge host (zero bypass, zero fabricated SHAs).
- Enforce `source_id` prefix `src-p601-*`, `storage_mode: "metadata_only"`, `local_path: null`, non-bare-root URL (`pathname !== '/'`), `published_at <= captured_at`, and zero `canonical_url` collisions with existing `1,996` rows (`dup_urls` stays `4` exact).

#### [MODIFY] `data/audits/prisma-logs.jsonl` (`129 → 130`)
- Append `1` `PrismaScreeningLog` record: `sweep_id: "sweep-p601-cohort12-psychobiography"`, `paper_id: "paper_7"`, `databases_queried: ["nobelprize","amturing","university-bios","official-lab-pages","arxiv-primary","sec-edgar"]`, recording exact `n_identified`, `n_deduplicated`, `n_screened`, `n_excluded_by_reason`, `n_included`, and parent `git_sha`.

#### [NEW] `content/people/cohort-1-2-scientists-and-ai-founders.md`
- 8-section SQLite-anchored monograph:
  1. **Goldwater-Rule, Anti-Doxxing & Non-Investment-Advice Compliance Banner & Documentary Methodology**
  2. **Quantitative Cross-Cohort Summary Tables** (live SQLite outputs from `v_key_figures`, `models`, `v_antitrust_acquihire_rulings`, `v_claim_audits`: nationality/birth-decade/cohort matrix, intellectual-lineage hubs [Toronto/Hinton, Stanford/Fei-Fei Li, Google Brain Transformer-8, OpenAI Founding Diaspora], academic non-equity vs. dual-class/PBC governance split)
  3. **Cohort 1 — Foundational Scientists (`11` 6-part documentary profiles)**
  4. **Cohort 2 — Frontier AI Lab Founders & CEOs (`12` 6-part documentary profiles)**
  5. **Cross-Cohort Structural Patterns** (spinout dispersion vs. reverse-acquihire re-centralization across `Adept`/`Character.AI`/`Inflection`, `0.00%` 2026 pure-academic frontier share from `P2.15`, safety-policy softening convergence from `P4.25`)
  6. **Steelmanned Counter-Evidence — Structural Determinism** (how scaling laws, `$709.8B` hyperscaler CapEx hurdles, chip geopolitics, and credit cycles may constrain all `23` actors symmetrically regardless of individual psychology — explicitly framed as the formal falsifiable test for `P6.06`)
  7. **Provenance, HTTP/SHA-256 & WAF-403 Audit Summary** (exact `src-p601-*` counts, cached vs. `null`-SHA breakdown, `dup_urls = 4` confirmation)
  8. **Handoff Notes to `P6.02`–`P6.06`** (Cohorts 3–7, `relationships.jsonl`, `stance-shifts.jsonl`, agency-vs-structure synthesis)

#### [MODIFY] `data/synthesis/findings.jsonl` (`76 → 77`)
- Append **Finding #77**:
  - `finding_id: "find-cohort12-lineage-concentration-and-governance-divergence-2026"`
  - `recorded_at: "2026-12-29"`, `step_id: "P6.01"`, `finding_kind: "empirical_law"`
  - `rings: ["3B", "1A", "2"]`, `paper_ids: ["paper_7", "paper_10"]`
  - `evidence_tier: "E2_DISCLOSED_QUALITATIVE"`, `confidence_level: "high"`
  - `linked_mechanism_ids: ["mech-founder-concentration-governance-drift"]`
  - `linked_blocker_ids: ["blk/capex-depreciation-patience", "blk/liability-insurability-trust"]`
  - `linked_regime_ids: ["regime-b-jagged-tool-ai", "regime-c-multi-wave-scurves", "regime-e-bubble-reset-digestion"]`
  - `source_ids`: **strictly `src-p601-*` IDs only** (zero Phase 3/4/5 IDs so `ring1b-cards` / `phase4-cards` / `phase5-cards` stay `0`-diff).
  - Include exact Cohort 1–2 lineage & governance-archetype counts, refuted naive baseline, steelmanned structural-determinism counter-evidence, and bidirectional falsification trigger.

#### [MODIFY] `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- `ATTRIBUTION.md`: Document new primary public-record domains introduced under `src-p601-*` (e.g., Nobel Prize, ACM Turing Award, university faculty pages, official lab bio/governance pages).
- `AGENTS.md`: Record any verified Ring 3B / `phase4-cards` / Pass `4aq` quirks in §6 and update live row counts cleanly.
- `ROADMAP.md`: Mark `P6.01` as `[x]` with date (`2026-12-29`) and concise empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS total_figures, SUM(CASE WHEN dossier_path = 'content/people/cohort-1-2-scientists-and-ai-founders.md' THEN 1 ELSE 0 END) AS cohort12_cnt, SUM(CASE WHEN primary_org_id = 'other-industry' THEN 1 ELSE 0 END) AS placeholder_cnt, MIN(primary_source_count) AS min_srcs FROM v_key_figures WHERE dossier_path = 'content/people/cohort-1-2-scientists-and-ai-founders.md';"` *(expect `cohort12_cnt = 23`, `placeholder_cnt = 0`, `min_srcs >= 2`)*
   - `bun run query "SELECT COUNT(*) AS total_figures FROM key_figures;"` *(expect `34`)*
   - `bun run query "SELECT id, full_name, primary_org_id, primary_org_country, primary_source_count, cohorts FROM v_key_figures ORDER BY primary_source_count ASC, id ASC;"` *(audit every single figure's org FK and source count)*
   - `bun run query "SELECT canonical_url, COUNT(*) AS cnt FROM sources GROUP BY canonical_url HAVING cnt > 1;"` *(expect exactly `4` legacy duplicate URLs — `0` new collisions)*
   - `bun run query "SELECT COUNT(*) AS total_p601_srcs, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) AS sha_verified, SUM(CASE WHEN storage_mode = 'metadata_only' THEN 1 ELSE 0 END) AS metadata_only_cnt FROM sources WHERE source_id LIKE 'src-p601-%';"` *(verify real SHA coverage and 100% `metadata_only`)*
   - `bun run query "SELECT COUNT(*) AS rel_cnt FROM figure_relationships;" && bun run query "SELECT COUNT(*) AS shift_cnt FROM figure_stance_shifts;" && bun run query "SELECT COUNT(*) AS findings_cnt FROM synthesis_findings;" && bun run query "SELECT COUNT(*) AS prisma_cnt FROM prisma_logs;"` *(expect `0`, `0`, `77`, `130`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check every founder/scientist birth year, degree/mentor, and current 2026 primary affiliation against `>= 2` independent primary records (e.g., Nobel/Turing citation + university faculty page, or official lab bio + SEC/press release). Flag any disputed year or unconfirmed 2026 move honestly inside `notes`/prose rather than guessing.
   - Steelman **Structural Determinism**: explicitly contrast founder-agency narratives (CUDA, DeepSeek efficiency shock, OpenAI nonprofit-to-PBC pivot, Anthropic RSP) against symmetric market/physical constraints (scaling laws, `$709.8B` CapEx hurdle, export controls, `0.00%` 2026 pure-academic frontier share) — handing the formal empirical test to `P6.06`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit, Inventory & Cross-Phase Zero-Diff Tests**:
   - `bun test packages/pipeline/test/phase4-cards.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/phase5-inventory.test.ts`
   - `bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` *(verify `0` diffs and `0` staged file drift on all three)*
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`; confirms `typecheck`, `lint`, all `bun test` suites, `validate` incl. Pass `4aq`, `build:db` w/ `57` SQL / `58` JSON views, and `export:parquet`)*
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P6.01): Cohort 1-2 foundational scientists and AI founders dossiers" --branch auto/phases-4-8 --mode implement --unit phase_6_step_01 --step P6.01 --json`
