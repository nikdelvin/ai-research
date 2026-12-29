# `/grill-me` Design Interrogation — Phase 6 Convergence Wave 4 (`phase_6_convergence_w4`)

- **Date**: `2026-12-29`
- **Phase / Unit**: Phase `6` · Convergence Wave `4` (`phase_6_convergence_w4`) — 5-State Epistemic Inventory (`0 unfilled_gap` Lock), HTML Explorer, Validator Pass `4aw` & Doc/FAIR Version Sync (`0.6.0-phase6`)
- **Prerequisites Verified**: All `6 / 6` Phase 6 atomic steps (`P6.01`–`P6.06`) confirmed `[x]` in `ROADMAP.md`; Phase 6 Convergence Waves 1 (`45541c0`), 2 (`ba6f0f5`), and 3 (`71ecc88`) complete. Live read-only baseline verified:
  - **`67,578`** canonical records across **`52 / 59`** populated canonical tables (`7` empty tables belong strictly to Phases 7–9: `sovereign_macro`, `demographics_fiscal`, `defense_budgets`, `brain_subsystems`, `human_ai_bandwidth`, `neuromodulatory_loops`, `niche_construction_equilibria`).
  - **`60`** SQL views / **`61`** JSON view exports (+ `12` pre-existing inventory CSV/HTML/JSON files = `73` files in `dist/views/`) · **`52`** Parquet files · **`51`** registered adapters (`50` zero-auth + `1` optional `.env` `artificial-analysis`) · **`78`** test files.
  - **`2,286 / 2,286`** (`100.0%`) global local `.md` sources (`274` verbatim open-cards + `2,012` grounded digests, `0` null, `0` orphans, `0` missing, `0` `<200B`, `0` unlinked, `0` bare-root URLs, `460` OpenAlex-cited).
  - **`326`** canonical Phase 6 sources (`computePhase6SourceIds()`: `290` `phase6-cards` targets + `23` shared Phase 4 + `12` shared Phase 5 + `1` shared Phase 2 `src-hf-card-deepseek-deepseek-v4-1-flash-1214`; `3` `full_markdown_snapshot` + `323` `structured_digest_only`; **`0`** synthetic JSON SHAs, **`0`** unbacked SHAs, **`0`** bare-root URLs, **`0`** missing local `.md`; `12` honest `null` SHAs = `1` video oEmbed + `11` WAF-403 [`5` Phase 6 ACM/Commerce + `6` shared Phase 4 FTC/Adept/BusinessWire]; **`23 / 23` (`100.0%`)** actual scholarly papers cited via OpenAlex `CC0` [`21` Phase 6 + `2` shared VLA], plus `6` `en.wikipedia.org` encyclopedic summaries tagged `source_kind: 'paper'`).
  - **`1,206`** unique sources across `p3 ∪ p4 ∪ p5 ∪ p6` (`p3=116, p4=652, p5=181, p6=326`) with **`0`** synthetic JSON metadata SHAs.
  - Ring 3B entities: **`59`** `key_figures` (`7/7` cohorts, `0` `other-industry` placeholders, `6/59` honest `birth_year: null`, `2/59` honest empty `affiliated_org_ids: []` [`peter-wennink`, `ren-zhengfei`], `59/59` dedicated 1:1 `content/people/figures/<id>.md`, min `6,407B`), **`117`** `figure_relationships` (`72` closed intervals + `45` ongoing `end_year: null`, `0` missing `start_year`, `8/8` types, `3/3` polarities, `57/59` connected), **`81`** `figure_stance_shifts` (**`59/59` = `100.0%`** figure coverage, `76/81` all-sources SHA-verified + `5/81` SHA-anchored with WAF-403 companion, `0` zero-SHA shifts), **`14`** Ring 3B `milestones` (`83` total), **`6`** `P6.01–P6.06` `synthesis_findings` (`82` total) + **`1`** Ring 3B-anchored `mech-founder-concentration-governance-drift` (`44` sources incl. `10` `src-p6*`), **`66 / 66`** `content/people/` files passing Goldwater/PII/banner/encoding/URI/`Paper VIII` sweeps (`0` hits).
  - **`4 / 4`** pre-existing certified inventories locked at `0` `unfilled_gap`: `inventory:models` (`0 / 17,985`), `inventory:ring1b` (`0 / 1,312`), `inventory:phase4` (`0 / 7,856`), `inventory:phase5` (`0 / 2,846`).
- **Active User Override**: `None` (live Gmail poll on `subject:"[ai-research] Phase 6"` and thread `1a2bf71e1788e68b` returned `7` messages, latest `1a2bfeac392297c8` = automated Checkpoint 1 dated `Mon, 28 Dec 2026 22:49:23 -0500`, `0` user replies newer than `last_processed_message_id: "1a2bfeac392297c8"`).
- **Codebase & Live DB State Inspected**: `dist/ai-research.sqlite`, `packages/cli/src/{phase5-inventory,phase4-inventory,validator,index,phase-runner}.ts`, `packages/cli/test/{phase5-inventory,pipeline}.test.ts`, `packages/pipeline/src/{staging,adapters/phase6-cards}.ts`, `packages/schema/src/manifest.ts`, `CITATION.cff`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/people/README.md`, `content/people/figures/*.md`.

---

## `P6-W4-Q1`: 5-State Epistemic Inventory Domain Scope (`7` Canonical Ring 3B Domains, `670` Entities, `3,940` Audited Cells)
- **Question**: Phase 6 (Ring 3B — *Paper VII: Figures Behind*) spans `326` canonical `PrimarySources`, `59` decision-makers, `117` multiplex relationships, `81` worldview/revealed-preference shifts, `14` milestones, `6` Paper X `P6.*` findings + `1` Ring 3B-anchored cross-ring mechanism, and `66` files under `content/people/`. How should `packages/cli/src/phase6-inventory.ts` (`bun run inventory:phase6 [--json] [--write] [--html <path>]`) scope its 5-state epistemic audit matrix?
- **Options Considered**:
  - `(Recommended)` Mirror `phase4-inventory.ts` and `phase5-inventory.ts`'s exact CLI and artifact contract (tracked `content/audits/phase6-coverage-inventory.md` + gitignored `dist/views/phase6-coverage-inventory.{csv,json,html}`) across **`7` canonical Ring 3B domains (`670` entities, `3,940` audited cells)**:
    - Domain A (`sources`): `326` Phase 6 `PrimarySources` via `computePhase6SourceIds(rootDir)` × `6` cols = `1,956` cells (`1,641` `populated` / `297` `not_applicable` / `0` `undisclosed_proprietary` / `18` `unreported` / `0` `unfilled_gap`)
    - Domain B (`key_figures`): `59` canonical `key_figures` × `6` cols = `354` cells (`346` / `2` / `0` / `6` / `0`)
    - Domain C (`figure_relationships`): `117` directed multiplex edges × `6` cols = `702` cells (`657` / `45` / `0` / `0` / `0`)
    - Domain D (`figure_stance_shifts`): `81` longitudinal shifts (`59/59` figures) × `6` cols = `486` cells (`481` / `0` / `0` / `5` / `0`)
    - Domain E (`ring3b_milestones`): `14` Ring 3B milestones × `5` cols = `70` cells (`70` / `0` / `0` / `0` / `0`)
    - Domain F (`findings_and_mechanisms`): `7` Paper X rows (`6` `P6.01–P6.06` findings + `1` `mech-founder-concentration-governance-drift`) × `6` cols = `42` cells (`42` / `0` / `0` / `0` / `0`)
    - Domain G (`ring3b_dossiers_and_monographs`): `66` files (`1` `README.md` + `6` monographs + `59` 1:1 `figures/<id>.md`) × `5` cols = `330` cells (`330` / `0` / `0` / `0` / `0`)
    Exact live 5-state sum: **`3,567` `populated` (`90.5%`) + `344` `not_applicable` (`8.7%`) + `0` `undisclosed_proprietary` (`0.0%`) + `29` `unreported` (`0.7%`) + `0` `unfilled_gap` (`0.0%`) = `3,940` cells**. Cross-ring tables (`orgs`, `claim_audits`, `corporate_financials`) remain audited inside Phases 4–5 rather than duplicated here. **[CHOSEN]**
  - `Audit only 3 coarse domains (sources, key_figures, figure_relationships — skips stance shifts, milestones, findings/mechanism, and the 66 content/people files).`
  - `Duplicate cross-ring orgs, claim_audits, and corporate_financials rows already audited in phase4-inventory and phase5-inventory (inflates cell counts without adding Ring 3B epistemic coverage).`
- **Chosen Option**: `(Recommended)` Build `packages/cli/src/phase6-inventory.ts` covering **`7` canonical Ring 3B domains (`670` entities, `3,940` audited cells)** matching `phase4-inventory.ts`/`phase5-inventory.ts`'s CLI and artifact contract, with zero duplicate cross-ring rows.
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/phase6-inventory.ts`, `packages/cli/src/index.ts`, `package.json`, `content/audits/phase6-coverage-inventory.md`
- **Rationale**: Reaches `100%` of every canonical Ring 3B source, figure, edge, stance shift, milestone, Paper X finding, anchored mechanism, and `content/people/` file while keeping tracked Markdown and standalone HTML explorers fast, orthogonal, and inspectable.

---

## `P6-W4-Q2`: Anti-Cheating 5-State Rules, Closed `6`-Code `Phase6UnreportedReason` Enum & Zero Canonical `data/` Mutation Guarantee
- **Question**: Live read-only forensic pre-scan confirmed **`0` synthetic SHAs** across all `1,206` sources in `p3 ∪ p4 ∪ p5 ∪ p6`, **`23/23` (`100.0%`)** actual scholarly Phase 6 papers cited via OpenAlex `CC0`, **`0`** bare-root URLs, **`0`** missing or `<200B` local `.md` artifacts, `12` honest `null`-SHA sources (`1` video oEmbed + `11` WAF-403), `6` Wikipedia encyclopedic summaries tagged `source_kind: 'paper'`, `6` undisclosed public-record `birth_year`s, `2` empty `affiliated_org_ids`, and `5` SHA-anchored stance shifts with WAF-403 companion sources. How should Wave 4 classify these boundaries and handle `data/`?
- **Options Considered**:
  - `(Recommended)` Preserve **zero canonical `data/` mutations** (`67,578` rows and `prisma_logs = 140` stay strictly byte-untouched) and enforce a closed **`6`-code `Phase6UnreportedReason` enum** with strict anti-cheating predicates:
    1. `video_media_oembed_only` (`1` cell: `src-tesla-optimus-20k-week-2026`, `PHASE4_SKIP_LIVE_FETCH_IDS`)
    2. `waf_blocked_403_no_bypass` (`11` cells: `5` Phase 6 `src-p601-turing-2018-{bengio,hinton,lecun}`, `src-p601-acm-turing-2024-press`, `src-p603-commerce-raimondo` + `6` shared Phase 4 FTC/Adept/BusinessWire rows)
    3. `rate_limited_429_no_bypass` (`0` live cells, parity with `phase5-inventory.ts`)
    4. `wikipedia_encyclopedia_tagged_paper` (`6` cells: `src-p605-wiki-deepseek-r1`, `src-p606-wiki-{cuda,fabless,foundry-model,multiple-discovery,tesla-microarch}` — strictly gated on `hostname === 'en.wikipedia.org' && extractScholarlyLookupKey(url) === null && !Object.hasOwn(PHASE6_EXPLICIT_OPENALEX_LOOKUPS, sid)`; ANY non-Wikipedia scholarly paper missing `citation_count` flips to `unfilled_gap`)
    5. `birth_year_undisclosed_public_record` (`6` cells: strictly whitelisted to `{bernt-bornich, beth-barnes, doug-ostrover, ian-hogarth, karol-hausman, sergey-levine}`; ANY other null `birth_year` flips to `unfilled_gap`)
    6. `waf_blocked_403_companion_source` (`5` cells: `shift-{andy-jassy-regulatory,cc-wei-export,lina-khan-regulatory,satya-nadella-regulatory,sundar-pichai-regulatory}` — legal ONLY when `>= 1` source carries a verified disk SHA-256 AND zero companion sources have synthetic SHAs or cached HTTP `404`/`410`; `0` SHA anchors or bad companion flips to `unfilled_gap`).
    Additional anti-cheating guards: zero `phase2_model_card_sha` exemptions; synthetic JSON SHA / repeated-char SHA / unbacked SHA / cached HTTP `404`/`410` → `unfilled_gap`; `affiliated_org_ids: []` legal as `not_applicable` ONLY for `{peter-wennink, ren-zhengfei}`; `end_year === null` legal as `not_applicable` ONLY when `start_year !== null`; any Goldwater clinical diagnosis, PII pattern, local `file:///` URI, `"Paper VIII"` string, or bash-`$` corruption → `unfilled_gap`. **[CHOSEN]**
  - `Mutate sources.jsonl to re-tag the 6 Wikipedia-as-paper rows as book_biography or lab_blog (unnecessary canonical/digest churn across P6.05/P6.06 when an explicit hostname-gated unreported code surfaces them transparently while keeping real academic papers 100% locked).`
  - `Allow any SQL NULL across key_figures, figure_relationships, or sources to classify as unreported by default (violates anti-cheating discipline and masks real regressions).`
- **Chosen Option**: `(Recommended)` Zero canonical `data/` mutations + closed `6`-code `Phase6UnreportedReason` enum with strict whitelists and zero exemptions.
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/phase6-inventory.ts`, `packages/cli/test/phase6-inventory.test.ts`
- **Rationale**: Keeps `data/` byte-stable at `67,578` rows post-Wave-3 while exposing every upstream WAF/encyclopedia/public-record boundary transparently and mechanically failing any lazy gap-hiding.

---

## `P6-W4-Q3`: Consolidated Phase 6 Permanent Validator Pass `4aw` & Negative Tests (`validator.ts` & `pipeline.test.ts`)
- **Question**: Which consolidated Wave 1–4 Phase 6 structural, provenance, and hygiene invariants should be locked permanently inside `validateDataset()` (`packages/cli/src/validator.ts`) as **Pass `4aw`** without breaking existing `pipeline.test.ts` fixtures or Phases 7–11 step-by-step ingestion?
- **Options Considered**:
  - `(Recommended)` Append **Pass `4aw`** cleanly after Pass `4av` in `packages/cli/src/validator.ts` with **`5` backward-safe (Phases 7–11 & `pipeline.test.ts:395` compatible — keeping `local_path === null` valid inside `validator.ts`) locks**, add dedicated negative tests covering all `5` guards in `packages/cli/test/pipeline.test.ts`, and extend the existing `R8 D1 + P5 W4` synthetic-SHA test at `packages/cli/test/pipeline.test.ts:6440` from `p3 ∪ p4 ∪ p5` (`>= 915`) to **`p3 ∪ p4 ∪ p5 ∪ p6` (`>= 1,206`)**:
    1. **Complete 7-Cohort, Topology, 100% Stance-Shift & Master Index Lock** *(gated on full Ring 3B tables so minimal fixtures stay green)*: `key_figures >= 59` (`7/7` cohorts), `figure_relationships >= 117` (`8/8` types, `3/3` polarities, `>= 57` connected figures), `figure_stance_shifts >= 81` covering `100%` of `key_figures` (`59/59`, `0` zero-shift figures), and `content/people/README.md` present (`>= 2,000B`, Goldwater/PII/URI clean, linking every `./figures/<id>.md`).
    2. **Ring 3B Milestones & Paper X `P6.01–P6.06` Hygiene Lock**: `>= 14` Ring 3B milestones, `>= 6` `synthesis_findings` covering every `P6.01–P6.06` (`source_ids.length >= 1`, non-empty `counter_evidence_and_limits` & `falsification_trigger`, zero bash-`$` corruption `/(?:^|[\s(])[+-]?\.\d+[BMKT]\b/`, zero `"Paper VIII"`).
    3. **Cross-Ring Mechanism Ring 3B Coupling Lock**: `mech-founder-concentration-governance-drift` MUST carry `>= 10` verified `src-p6*` `source_ids` and non-empty `counter_mechanism_notes`.
    4. **Honest-Null Boundary Guard (`key_figures`)**: Permit `birth_year === null` strictly for `{bernt-bornich, beth-barnes, doug-ostrover, ian-hogarth, karol-hausman, sergey-levine}` and `affiliated_org_ids.length === 0` strictly for `{peter-wennink, ren-zhengfei}`.
    5. **Phase 6 Universal Zero-Synthetic-JSON-SHA & `src-p6w1-*` Provenance Guard**: Reject synthetic JSON metadata SHA, bare-root URLs, duplicate canonical URLs, and `'metadata_only'` regression across ALL `src-p6*` (closing the Wave 1 `src-p6w1-*` validator gap left by Passes `4aq`–`4av`) and all Ring 3B-referenced sources. **[CHOSEN]**
  - `Hard-fail sources.local_path === null inside validateDataset() (breaks pipeline.test.ts:395 mergeStagedRun test and blocks normal Phases 7–11 step ingestion before Wave 2 cards adapters run).`
  - `Skip Pass 4aw and rely solely on phase6-inventory.test.ts (leaves src-p6w1-*, mechanism coupling, and the 59/59 stance-shift lock disconnected from bun run validate).`
- **Chosen Option**: `(Recommended)` Add the `5` backward-safe Pass `4aw` locks inside `validator.ts` + negative unit tests, and upgrade `pipeline.test.ts:6440` to `p3 ∪ p4 ∪ p5 ∪ p6` (`>= 1,206`).
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/validator.ts`, `packages/cli/test/pipeline.test.ts`
- **Rationale**: Closes the Wave 1 `src-p6w1-*` provenance gap, permanently guards `59/59` stance-shift coverage and `mech-founder-concentration-governance-drift` coupling inside `bun run validate`, and protects Phases 7–11 workflows.

---

## `P6-W4-Q4`: FAIR Version Bump (`0.6.0-phase6`) & Complete 11-Surface Repo-Wide Doc/CLI/Schema Sync
- **Question**: Live pre-scan found `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, and `content/people/README.md` carrying stale Phase 5 strings (`0.5.0-phase5`, `1.6.0-spec`, `66,972`, `50 populated`, `1,996`, `50 adapters`, `57 SQL / 58 JSON`, `50` Parquet, `4a–4ap`, `105` edges, `68` shifts, `114-Step`) or missing `inventory:phase6`. Which files should Wave 4 synchronize?
- **Options Considered**:
  - `(Recommended)` Synchronize all **`11` exact repository surfaces** cleanly to **`0.6.0-phase6`** (leaving `packages/pipeline/src/staging.ts` untouched since `L16` already documents `all 59 registered canonical tables`):
    1. `CITATION.cff` (`version: "0.6.0-phase6"`, `date-released: "2026-12-29"`)
    2. `packages/schema/src/manifest.ts` (`L1125`: `version: '0.6.0-phase6'` → rebuilds `dist/croissant.json`)
    3. `packages/cli/src/index.ts` (`L82`: `ai-research CLI (Phase 6)` + wire `inventory:phase6 [--json] [--write] [--html <path>]`)
    4. `package.json` (`"inventory:phase6": "bun packages/cli/src/index.ts inventory:phase6"`)
    5. `README.md` (`L5` banner → Phases 0–6 Certified w/ `67,578` rows, `52/59` populated, `2,286/2,286` local `.md` [`274` open-cards + `2,012` digests, `460` OpenAlex-cited], `5/5` zero-gap inventories incl. Phase 6 `0 / 3,940`, `50/50` zero-auth + `1` `.env` = `51` adapters, Pass `3e + 4a–4aw`, `60` SQL / `61` JSON views, `52` Parquet, Croissant `0.6.0-phase6`; add `phase6-coverage-inventory.md` to Nav Table & `inventory:phase6` + Ring 3B CLIs to Quickstart)
    6. `SPEC.md` (`L3` banner → `1.6.1-spec` w/ Phases 2–6 counts, `0.6.0-phase6`, Pass `3e / 4a–4aw`; update `§4.4B` `L408` note from `W1–W3` → `W1–W4` w/ `inventory:phase6` & Pass `4aw`)
    7. `ROADMAP.md` (`L18` Phase 6 → `Complete (Zero-Gap Convergence W1–W4 Complete)`, `L24` Total → `78 / 132 | Phases 0–6 Complete · Phase 6 Red-Team Next`; append concise `Phase 6 Zero-Gap Convergence (W1–W4, 2026-12-29)` note beneath `P6.06` without altering any `- [x]` header)
    8. `AGENTS.md` (sync `L81` `analyze:people-network` `105→117` / `56/59→57/59` / `60` SQL / `61` JSON, `L82` `analyze:stance-shifts` `68→81` / `46/59→59/59`, add `bun run inventory:phase6` after `L106`, fix `L173` `114-Step → 132-Step`, append `Phase 6 Convergence (phase6-cards, Validator Pass 4aw, inventory:phase6 & FAIR 0.6.0-phase6)` bullet in §6/§7)
    9. `ATTRIBUTION.md` (append `### Phase 6 Provenance Consolidation (phase6-cards — Zero-Gap Convergence W1–W4)` table after `L370`)
    10. `content/audits/README.md` (`L4`, `L8` `4 → 5` inventories + add Phase 6 row in §1 table, keeping Ring 4 isolated tables intact)
    11. `content/people/README.md` (add link to `../audits/phase6-coverage-inventory.md` & `bun run inventory:phase6` in §3/§7). **[CHOSEN]**
  - `Bump only CITATION.cff and manifest.ts (leaves README, SPEC, ROADMAP, AGENTS, ATTRIBUTION, content indexes, and CLI header failing Red-Team V12).`
- **Chosen Option**: `(Recommended)` Synchronize all `11` exact repository surfaces cleanly to **`0.6.0-phase6`** and leave `staging.ts` untouched.
- **Reversibility**: `easy`
- **Affected Files**: `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/people/README.md`
- **Rationale**: Eliminates every stale Phase 5 version/count string ahead of Phase 6 Hostile Red-Team (`V12`).

---

## `P6-W4-Q5`: Permanent CI Zero-Gap Lock (`phase6-inventory.test.ts`), Cross-Inventory Verification & Transition to `REDTEAM`
- **Question**: How should Wave 4 mechanically lock `unfilled_gap === 0` in CI and hand off Phase 6 cleanly into Hostile Red-Team (`R1/4`)?
- **Options Considered**:
  - `(Recommended)` Add `packages/cli/test/phase6-inventory.test.ts` (single shared `beforeAll` `buildDatabase(REPO_ROOT, tmpDist)` + `afterAll` cleanup + `30_000 ms` timeouts; locks `domains.length === 7`, `totalEntities === 670`, `totalAuditedCells === 3940`, exact per-domain counts & 5-state sums, `unfilled_gap === 0` globally & per domain, `0` synthetic/unbacked/exempt SHAs, `23/23` scholarly papers cited + `6` Wikipedia-as-paper `unreported`, timestamp-stripped D1 byte-parity lock against committed `content/audits/phase6-coverage-inventory.md`, CSV `3,941` lines, standalone HTML explorer tabs & CSV export, plus an anti-cheating negative test cloning `.sqlite` to verify synthetic JSON SHA, repeated-char SHA, bare-root URL, cached HTTP `404`/`410`, unindexed arXiv paper, non-whitelisted null `birth_year`, non-whitelisted empty `affiliated_org_ids`, and injected Goldwater clinical term all flip to `unfilled_gap` while honest `403`/`429` stay `unreported`). Track ONLY `content/audits/phase6-coverage-inventory.md` (never gitignored `dist/views/*`), re-verify all `5/5` inventories (`models` `0/17,985`, `ring1b` `0/1,312`, `phase4` `0/7,856`, `phase5` `0/2,846`, `phase6` `0/3,940`), verify `0`-diff/`0`-drift offline replay across `phase6-cards`, `phase5-cards`, `phase4-cards`, `ring1b-cards`, and `model-cards`, run `V06`/`V07`/`V08`/`V10`/`V12` sweeps, pass `bun run runner:clean-staging --json && bun run format && bun run ci`, commit locally on `auto/phases-4-8`, and advance `state.stage → "REDTEAM"` (`redteam_round: 1, consecutive_zero_rounds: 0`). **[CHOSEN]**
  - `Run inventory:phase6 once manually without a permanent bun test lock (permits silent regressions during Phases 7–11).`
  - `Force-add gitignored dist/views/phase6-coverage-inventory.{csv,json,html} into git (violates repository generated-artifact policy).`
- **Chosen Option**: `(Recommended)` Add permanent `phase6-inventory.test.ts` CI zero-gap lock + anti-cheating negative test, track only `content/audits/phase6-coverage-inventory.md`, run full cross-inventory/offline/CI gates, and transition `stage → "REDTEAM"` (`R1/4`, `consecutive_zero_rounds: 0`).
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/test/phase6-inventory.test.ts`, `content/audits/phase6-coverage-inventory.md`, `.cache/phase-runner/state.json`
- **Rationale**: Locks all `5` completed epistemic inventories (`models` `0/17,985`, `ring1b` `0/1,312`, `phase4` `0/7,856`, `phase5` `0/2,846`, `phase6` `0/3,940`) inside `bun test` before entering the 2-tick Phase 6 Hostile Red-Team audit loop.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| `P6-W4-Q1` | 5-State Inventory Domain Scope | `7` canonical Ring 3B domains (`670` entities, `3,940` cells) in `phase6-inventory.ts` (`inventory:phase6`), exact live sum `3,567 / 344 / 0 / 29 / 0`; no duplicate cross-ring tables | `easy` | No |
| `P6-W4-Q2` | Anti-Cheating Rules & Zero `data/` Mutation | Zero `data/` mutations (`67,578` rows, `prisma_logs = 140`); closed `6`-code `Phase6UnreportedReason` enum with strict whitelists and zero exemptions | `easy` | No |
| `P6-W4-Q3` | Validator Pass `4aw` | `5` backward-safe consolidated Phase 6 locks (topology/`59/59` shifts/`README.md`, milestones/`P6.*` hygiene, mechanism coupling, honest-null bounds, universal `src-p6*`/`src-p6w1-*` provenance) + negative tests; upgrade `pipeline.test.ts:6440` to `p3 ∪ p4 ∪ p5 ∪ p6` (`>= 1,206`) | `easy` | No |
| `P6-W4-Q4` | FAIR `0.6.0-phase6` & Doc Sync | Sync `11` modified surfaces (`CITATION.cff`, `manifest.ts`, `index.ts`, `package.json`, `README.md`, `SPEC.md`, `ROADMAP.md`, `AGENTS.md`, `ATTRIBUTION.md`, `content/audits/README.md`, `content/people/README.md`) + leave `staging.ts` clean | `easy` | No |
| `P6-W4-Q5` | CI Lock & `REDTEAM` Transition | Permanent `phase6-inventory.test.ts` (shared `beforeAll` DB, D1 byte-parity lock, anti-cheating negative test), track `.md` only, verify `5/5` inventories / `5`-adapter `0`-drift replay / `bun run ci`, advance `stage → REDTEAM` (`R1/4`) | `easy` | No |
