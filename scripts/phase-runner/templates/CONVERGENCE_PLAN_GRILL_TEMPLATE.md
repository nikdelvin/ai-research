# Convergence Wave `/grill-me` + `/plan` Template — `runs/phase_<N>_convergence_w<1..4>/`

> **Purpose**: Drive **Tick 1 (`plan_and_grill`)** of each of the 4 Post-Phase Zero-Gap Convergence Waves (`W1`–`W4`). Run **read-only live SQL, filesystem, and URL/SHA pre-scans FIRST**, then write **`grill.md`** (interrogating scope/classification/remediation choices) and **`plan.md`** (exact concrete entity-by-entity gap closure blueprint) — **ZERO code/data edits in Tick 1**.

---

## Wave-Specific Read-Only Pre-Scan & Required `plan.md` Sections

### Wave 1 (`phase_<N>_convergence_w1`) — Forensic Gap Pre-Scan & Deep Data / Entity Expansion
- **Mandatory Read-Only Pre-Scans**:
  - Query every Phase `<N>` canonical table in `dist/ai-research.sqlite` for row counts, null quantitative columns, thin/corrupt descriptions, and unlinked FKs.
  - Compare populated entities against `SPEC.md` and `ROADMAP.md` (missing models, orgs, SPOF nodes, filings/SPVs, robotics OEMs, key figures, dockets, security audits, milestones, findings).
- **`grill.md` Must Resolve**: Inclusion cutoffs for newly discovered missing entities, primary-source prioritization, and how to handle genuinely unavailable upstream figures (`null` + explicit reason vs. modeled range).
- **`plan.md` Must Contain**: Exact **Forensic Gap Matrix Table** (Entity/Table × Gap Found × Primary Source URL × Target Fix) + exact adapter/data/test files to update in Tick 2.

### Wave 2 (`phase_<N>_convergence_w2`) — `100%` Phase `<N>` Sources Inventory & Cryptographic Provenance (`phase<N>-cards.ts`)
- **Mandatory Read-Only Pre-Scans**:
  - Query `data/observations/sources.jsonl` for ALL Phase `<N>` `PrimarySource`s: count `local_path IS NULL`, bare-root Grade-D URLs (`pathname === '/'`), missing/synthetic `content_sha256`, missing OpenAlex citations on arXiv/DOI papers, and permissive SPDX entries eligible for verbatim `full_markdown_snapshot` open-cards.
- **`grill.md` Must Resolve**: Exact Phase `<N>` source scope definition, SPDX allowlist vs. `structured_digest_only` boundary, WAF-403 `content_sha256: null` honesty rule (zero anti-bot bypass, zero synthetic SHAs), and `preserveCanonicalSourceEnrichments()` non-clobber strategy.
- **`plan.md` Must Contain**: Exact **Sources Provenance Inventory Table** (URL upgrades, open-card mirror list, digest generation list with linked canonical tables so `0` digests show `Total Linked Rows: 0`, OpenAlex citation targets, and `0`-diff + `0`-file-drift offline replay plan).

### Wave 3 (`phase_<N>_convergence_w3`) — Individual Entity Dossiers & Analytical / Cross-Ring Re-Sync
- **Mandatory Read-Only Pre-Scans**:
  - List every file under Phase `<N>` `content/` directories vs. canonical entities in SQLite; detect merged cluster stubs, missing individual dossiers, stale prose numbers vs. live SQLite, and ring-specific guardrail risks (Goldwater Rule / defensive-only security / bidirectional falsification).
- **`grill.md` Must Resolve**: Granularity of individual dossiers (1:1 per entity), retirement of merged stubs without leaving broken links, and any `SPEC.md` / `findings.jsonl` / `mechanisms.yaml` updates warranted by Wave 1–2 data.
- **`plan.md` Must Contain**: Exact **Dossier Inventory Checklist** (Entity → Target `.md` path → Anchored SQLite views/queries) + exact analytical suite re-runs and cross-ring updates.

### Wave 4 (`phase_<N>_convergence_w4`) — 5-State Epistemic Inventory (`0 unfilled_gap` CI Lock), Validator Pass & Doc/FAIR Sync
- **Mandatory Read-Only Pre-Scans**:
  - Inventory every Phase `<N>` domain & column to audit under `populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`.
  - Check current validator Passes (`Pass 4a..4r+`) and stale version/count references across `README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `packages/schema/src/manifest.ts`, `packages/cli/src/index.ts`, and `packages/pipeline/src/staging.ts`.
- **`grill.md` Must Resolve**: Exact 5-state classification rules per column (explicit anti-cheating guard: when `undisclosed_proprietary` and `unreported` are legal vs. `unfilled_gap`), exact new validator Pass invariants + negative tests, and target FAIR version (`0.<N>.0-phase<N>`).
- **`plan.md` Must Contain**: Exact `phase<N>-inventory.ts` specification (domains × columns × outputs `.md`/`.csv`/`.json`/standalone `.html`), `phase<N>-inventory.test.ts` locking `unfilled_gap === 0`, new `validator.ts` Pass spec, and full doc/FAIR sync list.
