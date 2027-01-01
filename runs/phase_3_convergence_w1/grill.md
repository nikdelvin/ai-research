# `/grill-me` Design Interrogation — `P3-CW1` (`phase_3_convergence_w1`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_phase3_convergence.md`
- **Phase / Unit**: Phase `3` · `P3-CW1` (`[CONV-W1]`) — Phase 3 (Ring 1B) Zero-Gap & Zero-Flaw Convergence Program (Waves 1–5)
- **Prerequisites Verified**: `P3.01`–`P3.14` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: All Ring 1B tables, `115` Phase 3 sources, `28/28` scientific fields, `23` open corpora, `ring1b-cards.ts`, `ring1b-inventory.ts`

---

## Q1: build a dedicated Phase 3 5-state epistemic coverage inventory
- **Question**: Should we build a dedicated Phase 3 5-state epistemic coverage inventory & interactive HTML explorer (`bun run inventory:ring1b`) mirroring Phase 2's `inventory:models` with a mechanical `unfilled_gap === 0` CI lock?
- **Options Considered**:
  - `(Recommended) Full 5-Domain Ring 1B Epistemic Inventory ('bun run inventory:ring1b'): audit ALL Phase 3 PrimarySources, all 37 training_sources, all open_corpora, all 28 scientific fields, and all 22 Tier-1 anchor models' usage_evidence into the 5-state taxonomy ('populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap'), generating Markdown/CSV/JSON + interactive HTML explorer and a CI test locking 'unfilled_gap === 0'` **[CHOSEN]**
  - `Source & Corpus Inventory Only: audit only Phase 3 PrimarySources + open_corpora + training_sources (skipping the 28-field and 22 Tier-1 usage_evidence matrices) with HTML explorer and 'unfilled_gap === 0' CI lock`
  - `Validation & Bug-Fix Pass Only: fix the 10 gap clusters directly in canonical data/docs without building a dedicated 'bun run inventory:ring1b' CLI or interactive HTML explorer`
- **Chosen Option**: (Recommended) Full 5-Domain Ring 1B Epistemic Inventory (`bun run inventory:ring1b`): audit ALL Phase 3 PrimarySources, all 37 training_sources, all open_corpora, all 28 scientific fields, and all 22 Tier-1 anchor models' usage_evidence into the 5-state taxonomy (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`), generating Markdown/CSV/JSON + interactive HTML explorer and a CI test locking `unfilled_gap === 0`
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/ring1b-cards.ts`, `packages/cli/src/ring1b-inventory.ts`, `content/fields/`, `content/audits/ring1b-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3-CW1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: ly should we mirror Phase 2's 100% local open-card/digest
- **Question**: How strictly should we mirror Phase 2's 100% local open-card/digest and cryptographic provenance standard across all Phase 3 `PrimarySource` records?
- **Options Considered**:
  - `(Recommended) Mirror Phase 2's 100% local '.md' + cryptographic integrity standard across ALL Phase 3 sources: build deterministic adapter 'ring1b-cards.ts' to (a) live-fetch & SHA-256-hash every reachable curated URL into '.cache/raw/' (replacing Grade-D homepages with exact docket/article/policy URLs, and setting 'content_sha256: null' honestly on WAF/403-blocked hosts so ZERO unbacked SHAs exist), (b) fetch live OpenAlex CC0 citation counts & velocities for ALL Phase 3 papers and fix the 6-paper duplicate SHA, and (c) commit verbatim OSI/CC 'full_markdown_snapshot' open-cards under 'content/sources/open-cards/' for permissive corpus/report cards + grounded analytical digests under 'content/sources/digests/' for all remaining Phase 3 sources (100% local '.md' coverage)` **[CHOSEN]**
  - `Fix synthetic SHAs, Grade-D URLs, and OpenAlex paper citations only — write verbatim 'full_markdown_snapshot' open-cards ONLY for the open pretraining corpora (skipping digests for other Phase 3 datasets/dockets/policy docs)`
  - `Keep Phase 3 sources as 'metadata_only' without adding new files under 'content/sources/', and only clean up synthetic SHAs, Grade-D URLs, and OpenAlex citations`
- **Chosen Option**: (Recommended) Mirror Phase 2's 100% local `.md` + cryptographic integrity standard across ALL Phase 3 sources: build deterministic adapter `ring1b-cards.ts` to (a) live-fetch & SHA-256-hash every reachable curated URL into `.cache/raw/` (replacing Grade-D homepages with exact docket/article/policy URLs, and setting `content_sha256: null` honestly on WAF/403-blocked hosts so ZERO unbacked SHAs exist), (b) fetch live OpenAlex CC0 citation counts & velocities for ALL Phase 3 papers and fix the 6...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/ring1b-cards.ts`, `packages/cli/src/ring1b-inventory.ts`, `content/fields/`, `content/audits/ring1b-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3-CW1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: should we dig the web and expand Ring 1B
- **Question**: How deeply should we dig the web and expand Ring 1B empirical data coverage before locking `unfilled_gap === 0`?
- **Options Considered**:
  - `(Recommended) Full Deep Web Expansion (matching Phase 2's Waves 1–5): (a) expand 'open_corpora' from 12 -> 20+ landmark datasets ('C4', 'ROOTS', 'RefinedWeb', 'SlimPajama-627B', 'StarCoderData', 'TxT360', 'OpenWebMath', 'Proof-Pile-2', 'FineMath', 'SmolLM-Corpus' / 'FinePDFs', 'Pleias Common Corpus') with real 'E1' 'open_corpus_mixes' & HF open-cards; (b) close ALL 9/22 Tier-1 model 'usage_evidence' gaps + missing frontier labs ('Alibaba Qwen', 'Zhipu AI', 'Moonshot', 'ByteDance', 'Cohere', 'Apple', 'HuggingFace'); (c) backfill 'raw_bytes_est' across 'training_sources' & verified global copyright dockets ('Reddit v. Anthropic', 'Ziff Davis', 'Dow Jones/NY Post v. Perplexity', 'ANI v. OpenAI' India, 'Beijing Internet Court') + Ring 1B 'milestones.jsonl' ('data_wave' & 'policy_legal'); (d) expand 'CORE' API v3 mega-hub enrichment (today's fresh quota) & polish 'Scolary''s 2 thin descriptions` **[CHOSEN]**
  - `Focused Gap-Closure Only (keep existing 12 open_corpora & 40 policy_social_events): close the 9/22 Tier-1 model & missing frontier lab 'usage_evidence' gaps, add Ring 1B milestones, backfill 'raw_bytes_est' on existing 37 'training_sources', and fix the 2 thin Scolary descriptions`
  - `Minimal Fixes Only: keep existing row counts across corpora, usage_evidence, and policy_social_events; only repair source provenance, stale docs, and build the 'inventory:ring1b' audit ledger`
- **Chosen Option**: (Recommended) Full Deep Web Expansion (matching Phase 2's Waves 1–5): (a) expand `open_corpora` from 12 -> 20+ landmark datasets (`C4`, `ROOTS`, `RefinedWeb`, `SlimPajama-627B`, `StarCoderData`, `TxT360`, `OpenWebMath`, `Proof-Pile-2`, `FineMath`, `SmolLM-Corpus` / `FinePDFs`, `Pleias Common Corpus`) with real `E1` `open_corpus_mixes` & HF open-cards; (b) close ALL 9/22 Tier-1 model `usage_evidence` gaps + missing frontier labs (`Alibaba Qwen`, `Zhipu AI`, `Moonshot`, `ByteDance`, `Cohere`, `...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/ring1b-cards.ts`, `packages/cli/src/ring1b-inventory.ts`, `content/fields/`, `content/audits/ring1b-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3-CW1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: expand content/fields/ to 28/28 individual field dossiers alongside Pass
- **Question**: Should we expand `content/fields/` to 28/28 individual field dossiers alongside Pass 4r hardening and the multi-round zero-flaw convergence loop?
- **Options Considered**:
  - `(Recommended) Expand 'content/fields/' to 28/28 individual canonical field dossiers (1 dedicated file per field in 'fields.yaml' + the master 'top-5-scientific-domains-analysis.md', keeping or retiring cluster stubs cleanly), add mechanical validator Pass 4r guards (zero synthetic/duplicate-bug SHAs, zero un-anchored local snapshots, zero stale table counts), and loop hostile multi-vector revalidation until an entire sweep finds 0 flaws & 0 'unfilled_gap' (no git commit until you ask)` **[CHOSEN]**
  - `Keep the current 5 Top-5 + 5 cluster dossiers under 'content/fields/' (updating their numbers after expansion), add Pass 4r validator guards, and run the multi-round zero-flaw convergence loop until 0 flaws & 0 'unfilled_gap' (no git commit until you ask)`
  - `Run a single remediation pass across Waves 1–4 + Pass 4r without multi-round revalidation looping, keeping the 11 existing field dossiers`
- **Chosen Option**: (Recommended) Expand `content/fields/` to 28/28 individual canonical field dossiers (1 dedicated file per field in `fields.yaml` + the master `top-5-scientific-domains-analysis.md`, keeping or retiring cluster stubs cleanly), add mechanical validator Pass 4r guards (zero synthetic/duplicate-bug SHAs, zero un-anchored local snapshots, zero stale table counts), and loop hostile multi-vector revalidation until an entire sweep finds 0 flaws & 0 `unfilled_gap` (no git commit until you ask)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/ring1b-cards.ts`, `packages/cli/src/ring1b-inventory.ts`, `content/fields/`, `content/audits/ring1b-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3-CW1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | build a dedicated Phase 3 5-state epistemic coverage inventory | (Recommended) Full 5-Domain Ring 1B Epistemic Inventory (`bun run inventory:ring1b`): audit A... | `easy` | No |
| Q2 | ly should we mirror Phase 2's 100% local open-card/digest | (Recommended) Mirror Phase 2's 100% local `.md` + cryptographic integrity standard across ALL... | `easy` | No |
| Q3 | should we dig the web and expand Ring 1B | (Recommended) Full Deep Web Expansion (matching Phase 2's Waves 1–5): (a) expand `open_corpor... | `easy` | No |
| Q4 | expand content/fields/ to 28/28 individual field dossiers alongside Pass | (Recommended) Expand `content/fields/` to 28/28 individual canonical field dossiers (1 dedica... | `easy` | No |
