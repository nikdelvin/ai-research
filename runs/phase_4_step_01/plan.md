# Implementation Plan — `P4.01` (Author Tier-1 Anchor Model Dossiers — Wave A (2017–2023))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `4` · `phase_4_step_01`
- **Source**: Repo-local `content/audits/decision-logs/phase-4-decisions.json` & git commit `7fcc5a5` (zero auto-tick reads)

## Goal Description
Write concise, structured dossiers with verified architecture, compute, release-day vs. independent evals, and primary source digests/snapshots.

## Locked Decisions From `grill.md`
- **Q1 (Should Wave A Tier-1 model dossier filenames match canonical)**: (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md)
- **Q2 (Should P4.01 add a comparative index README under content/models/README.md)**: (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest
- **Q3 (P4.01 uncovered 5 upstream discrepancies (GPT-3 0.238T vs 0.300T)**: (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1
- **Q4 (Should P4.01 enforce a standardized 7-8 section epistemic dossier)**: (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Reconstruction Scope (Repo-Local Primary Records — Zero Auto-Tick Reads)
Reconstructed strictly from `content/audits/decision-logs/phase-4-decisions.json` (`4` verified decisions for `P4.01`), `ROADMAP.md`, and local git commit `7fcc5a5`.

### Committed Files & Diff Summary
```text
commit 7fcc5a5e65fb7221f326484c8338de8f19856f5c
Author:     nikdelvin <<redacted-email>>
AuthorDate: Sat Dec 26 08:21:23 2026 +0400
Commit:     nikdelvin <<redacted-email>>
CommitDate: Sat Dec 26 08:21:23 2026 +0400

    auto(P4.01): author Wave A Tier-1 model dossiers (2017-2023)

 ROADMAP.md                                         |  7 +-
 .../audits/decision-logs/phase-4-decisions.json    | 98 ++++++++++++++++++++++
 content/audits/decision-logs/phase-4-decisions.md  | 47 +++++++++++
 content/models/README.md                           | 35 ++++++++
 content/models/eleutherai/pythia-12b.md            | 81 ++++++++++++++++++
 content/models/google-deepmind/bert-large.md       | 72 ++++++++++++++++
 content/models/google-deepmind/chinchilla-70b.md   | 70 ++++++++++++++++
 content/models/google-deepmind/transformer-2017.md | 77 +++++++++++++++++
 content/models/meta-ai/llama-1-65b.md              | 91 ++++++++++++++++++++
 content/models/mistral-ai/mixtral-8x7b.md          | 92 ++++++++++++++++++++
 content/models/openai/gpt-2-xl.md                  | 87 +++++++++++++++++++
 content/models/openai/gpt-3-175b.md                | 78 +++++++++++++++++
 content/models/openai/gpt-3.5-turbo.md             | 87 +++++++++++++++++++
 content/models/openai/gpt-4-0314.md                | 94 +++++++++++++++++++++
 data/synthesis/findings.jsonl                      |  1 +
 packages/cli/test/phase-runner.test.ts             | 75 ++++++++++-------
 16 files changed, 1061 insertions(+), 31 deletions(-)
```

### Locked Technical Decisions & Rationale
- **P4.01-Q1 — Dossier path naming convention** (`easy`): (Recommended) Exact canonical models.yaml IDs (<org_id>/<model_slug>.md)
  - *Rationale*: Preserves exact 1:1 joinability with SQLite models.id, avoids future slug collisions across Wave B variants (gpt-4o, gpt-4-turbo, llama-3.1-405b, claude-4), and simplifies automated link/inventory validation in Phase 4 Convergence Wave 4.
  - *Affected files*: `content/models/google-deepmind/transformer-2017.md`, `content/models/google-deepmind/bert-large.md`, `content/models/openai/gpt-2-xl.md`, `content/models/openai/gpt-3-175b.md`, `content/models/google-deepmind/chinchilla-70b.md`, `content/models/openai/gpt-3.5-turbo.md`, `content/models/meta-ai/llama-1-65b.md`, `content/models/openai/gpt-4-0314.md`, `content/models/eleutherai/pythia-12b.md`, `content/models/mistral-ai/mixtral-8x7b.md`
- **P4.01-Q2 — Model dossiers comparative index** (`easy`): (Recommended) Add content/models/README.md comparative matrix + Wave 1 audit flags + Wave B manifest
  - *Rationale*: Provides instant cross-era comparability (FLOP, MFU, tok/param, ECI, E1-E4, citation velocity) and a durable checklist of the 5 data-reconciliation flags discovered during Stage 3 inspection without creating empty Wave B stub files.
  - *Affected files*: `content/models/README.md`
- **P4.01-Q3 — Handling upstream Phase 2/3 discrepancies discovered during audit** (`moderate`): (Recommended) Keep P4.01 dossier-scoped; document every discrepancy honestly and queue adapter-safe reconciliation for Phase 4 Wave 1
  - *Rationale*: Ad-hoc edits to adapter-owned Phase 2/3 tables inside a [DOSSIER] step would break 33/33 zero-diff offline adapter replays and certified 0-gap Phase 2/3 inventories. Explicit in-dossier flagging ensures zero silent error propagation while preserving clean wave-scoped remediation.
  - *Affected files*: `content/models/README.md`, `content/models/openai/gpt-3-175b.md`, `content/models/openai/gpt-2-xl.md`, `content/models/eleutherai/pythia-12b.md`, `content/models/mistral-ai/mixtral-8x7b.md`, `content/models/google-deepmind/transformer-2017.md`, `content/models/google-deepmind/bert-large.md`
- **P4.01-Q4 — Synthesis ledger update and uniform dossier structure** (`easy`): (Recommended) Standardized epistemic dossier template + append find-wave-a-scale-mfu-offset-and-transparency-cliff-2026 to data/synthesis/findings.jsonl
  - *Rationale*: Standardized sections guarantee consistent coverage of architecture, compute/MFU, E1-E4 provenance, release-vs-independent evals, harness/snapshot caveats, and counter-evidence across Wave A and upcoming Wave B (P4.02); appending the synthesis finding directly feeds Paper VIII and Lens 10.
  - *Affected files*: `data/synthesis/findings.jsonl`, `content/models/README.md`

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
