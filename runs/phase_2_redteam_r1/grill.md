# `/grill-me` Design Interrogation — `P2-RT1` (`phase_2_redteam_r1`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_phase2_revalidation.md`
- **Phase / Unit**: Phase `2` · `P2-RT1` (`[REDTEAM-R1]`) — Phase 2 Red-Team Round 1 — 10-Vector Forensic Audit & Root-Cause Hardening
- **Prerequisites Verified**: `P2.01`–`P2.15` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: Yes — see flagged Q&A entries below
- **Codebase & Artifact Scope**: All Phase 2 tables, `packages/pipeline/src/adapters/`, `validator.ts`, `ring1a-analysis.ts`, `model-coverage-inventory.md`

---

## Q1: should we remediate the 7 Phase 2 flaws before
- **Question**: How deeply should we remediate the 7 Phase 2 flaws before starting Phase 3?
- **Options Considered**:
  - `(Recommended) Full Root-Cause Remediation: fix all 7 flaws at their adapter/canonical/validator/econometric source (dedupe split models & fix openness, fix SWE/EEE/LiveBench/LiteLLM dates & mappings, backfill Epoch reasoning_effort/ttc_max, upgrade validator.ts Pass 4 invariants, add Quandt-Andrews sup-F & epoch-stratified saturation to P2.15, and refresh all canonical JSONL/YAML via clean offline adapter replay)` **[CHOSEN]**
  - `Targeted High-Severity Only: fix the wrong-checkpoint/time-travel bugs (Flaw #3), split-identity duplicates (Flaw #2), and P2.15 Quandt-Andrews/saturation math (Flaws #1, #5, #7), but defer Epoch reasoning_effort backfill (Flaw #4) and new validator.ts guards (Flaw #6) to Phase 8 red-team revalidation`
  - `Audit-Report-Only: document all 7 flaws transparently in a Phase 2 audit errata note and fix only the P2.15 dossier/findings without touching existing Phase 2 adapters or canonical data/ files`
- **Chosen Option**: (Recommended) Full Root-Cause Remediation: fix all 7 flaws at their adapter/canonical/validator/econometric source (dedupe split models & fix openness, fix SWE/EEE/LiveBench/LiteLLM dates & mappings, backfill Epoch reasoning_effort/ttc_max, upgrade validator.ts Pass 4 invariants, add Quandt-Andrews sup-F & epoch-stratified saturation to P2.15, and refresh all canonical JSONL/YAML via clean offline adapter replay)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-RT1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: we handle GPT-6.1 Terra/Skydive's release date and pre-release correction
- **Question**: How should we handle GPT-6.1 Terra/Skydive's release date and pre-release correction of buggy JSONL rows?
- **Options Considered**:
  - `(Recommended) Set openai/gpt-6.1-skydive release_date to "2026-10-26" (GPT-6.1 Terra model launch, keeping Dec 2026 Skydive rollout in summary/milestone) AND cleanly rewrite/replace the corrupted pre-release rows in data/ via fixed offline adapter code so zero buggy rows survive into v1.0.0 (preserving 0-diff offline replay across all 15 adapters)` **[CHOSEN]**
  - `Split openai/gpt-6.1-skydive into two separate models (Tier-1 gpt-6.1-skydive on 2026-12-01 + Tier-2 gpt-6.1-terra on 2026-10-26) AND cleanly rewrite the other corrupted pre-release rows in data/`
  - `Keep historical corrupted rows intact in append-only JSONL files and only apply fixes forward / filter them inside ring1a-analysis.ts`
- **Chosen Option**: (Recommended) Set openai/gpt-6.1-skydive release_date to "2026-10-26" (GPT-6.1 Terra model launch, keeping Dec 2026 Skydive rollout in summary/milestone) AND cleanly rewrite/replace the corrupted pre-release rows in data/ via fixed offline adapter code so zero buggy rows survive into v1.0.0 (preserving 0-diff offline replay across all 15 adapters)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-RT1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: new invariants should become hard CI errors in packages/cli/src/validator.ts
- **Question**: Which new invariants should become hard CI errors in packages/cli/src/validator.ts Pass 4?
- **Options Considered**:
  - `(Recommended) Full Scientific Integrity Suite in Pass 4: hard-fail on (a) eval score out of [scale_min, scale_max] or CI inversion / score outside CI, (b) params_active_b > params_total_b, (c) pricing blended_3to1 formula drift >$0.01 or cached_input > input, (d) PRISMA arithmetic imbalance, (e) eval/pricing observed_at >90d before model.release_date (permitting legitimate <=90d pre-GA betas like grok-3-mini-beta while rejecting bogus timestamps/wrong checkpoints), AND (f) eval observed_at >30d before benchmark.introduced_date (after fixing Epoch's missing-timestamp fallback to max(release_date, introduced_date))`
  - `Core Structural Guards Only: hard-fail on (a)-(d) math/scale/PRISMA invariants plus (e) >90d pre-release model anachronisms, but skip (f) benchmark.introduced_date floor so Epoch's model.release_date fallback stays untouched`
  - `Strict Zero-Tolerance Temporal Mode: hard-fail on (a)-(d) plus ZERO negative lag (observed_at >= model.release_date and >= benchmark.introduced_date with 0-day grace, requiring explicit overrides for pre-GA preview evals like grok-3-mini-beta)`
  - Custom user selection: `Wait, regarding previous question: but Skydive was indeed released to public at december` **[CHOSEN]**
- **Chosen Option**: Wait, regarding previous question: but Skydive was indeed released to public at december
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/validator.ts`
- **Rationale**: User directed a custom/non-recommended choice during the original interactive `/grill-me` interview for `P2-RT1`, logged faithfully here from primary session transcript.

## Q4: we separate GPT-6.1 Terra (Oct 2026) and GPT-6.1 Skydive
- **Question**: How should we separate GPT-6.1 Terra (Oct 2026) and GPT-6.1 Skydive (Dec 2026)?
- **Options Considered**:
  - `(Recommended) Split cleanly: keep Tier-1 openai/gpt-6.1-skydive on "2026-12-01" strictly as the December Skydive desktop computer-use release, and register Tier-2 openai/gpt-6.1-terra on "2026-10-26" (matching openai/gpt-6.1-terra-pro) for all Oct 2026 GPT-6.1 Terra evals, pricing, and ECI rows` **[CHOSEN]**
  - `Keep them merged under openai/gpt-6.1-skydive on "2026-12-01" and treat Oct 2026 GPT-6.1 Terra evals as pre-GA preview evaluations (within the 90-day grace window)`
- **Chosen Option**: (Recommended) Split cleanly: keep Tier-1 openai/gpt-6.1-skydive on "2026-12-01" strictly as the December Skydive desktop computer-use release, and register Tier-2 openai/gpt-6.1-terra on "2026-10-26" (matching openai/gpt-6.1-terra-pro) for all Oct 2026 GPT-6.1 Terra evals, pricing, and ECI rows
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/`, `packages/cli/`, `data/`, `content/audits/model-coverage-inventory.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-RT1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q5: new invariants should become hard CI failures in packages/cli/src/validator.ts
- **Question**: Which new invariants should become hard CI failures in packages/cli/src/validator.ts Pass 4?
- **Options Considered**:
  - `(Recommended) Full Scientific Integrity Suite in validator.ts Pass 4: hard-fail on score bounds, CI containment, params_active <= params_total, pricing blended/cached math, PRISMA zero-diff arithmetic, >90d pre-release model anachronisms, AND >30d pre-benchmark-intro anachronisms (after fixing Epoch's missing-timestamp fallback)` **[CHOSEN]**
  - `Core Structural Guards Only: hard-fail on math/scale/PRISMA invariants + >90d pre-release model anachronisms, leaving pre-benchmark-intro dates unguarded`
- **Chosen Option**: (Recommended) Full Scientific Integrity Suite in validator.ts Pass 4: hard-fail on score bounds, CI containment, params_active <= params_total, pricing blended/cached math, PRISMA zero-diff arithmetic, >90d pre-release model anachronisms, AND >30d pre-benchmark-intro anachronisms (after fixing Epoch's missing-timestamp fallback)
- **Reversibility**: `easy`
- **Affected Files**: `packages/cli/src/validator.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2-RT1` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | should we remediate the 7 Phase 2 flaws before | (Recommended) Full Root-Cause Remediation: fix all 7 flaws at their adapter/canonical/validat... | `easy` | No |
| Q2 | we handle GPT-6.1 Terra/Skydive's release date and pre-release correction | (Recommended) Set openai/gpt-6.1-skydive release_date to "2026-10-26" (GPT-6.1 Terra model la... | `easy` | No |
| Q3 | new invariants should become hard CI errors in packages/cli/src/validator.ts | Wait, regarding previous question: but Skydive was indeed released to public at december | `easy` | Yes |
| Q4 | we separate GPT-6.1 Terra (Oct 2026) and GPT-6.1 Skydive | (Recommended) Split cleanly: keep Tier-1 openai/gpt-6.1-skydive on "2026-12-01" strictly as t... | `easy` | No |
| Q5 | new invariants should become hard CI failures in packages/cli/src/validator.ts | (Recommended) Full Scientific Integrity Suite in validator.ts Pass 4: hard-fail on score boun... | `easy` | No |
