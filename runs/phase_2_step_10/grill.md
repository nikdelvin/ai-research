# `/grill-me` Design Interrogation — `P2.10` (`phase_2_step_10`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_10.md`
- **Phase / Unit**: Phase `2` · `P2.10` (`[DATA]`) — Ingest OSWorld-Verified & GUI Computer-Use Benchmarks
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.10`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: Live probing located 3 zero-auth machine-readable 2026 GUI sources:
- **Question**: Live probing located 3 zero-auth machine-readable 2026 GUI sources: (1) os-world.github.io XLSX files (144 OSWorld-Verified + 105 Self-Reported rows, updated Dec 22, 2026), (2) ServiceNow/browsergym-leaderboard HF Space (54 JSONs across WebArena, VisualWebArena, and WorkArena L1/L2/L3 w/ std_err 95% CIs — showing GPT-5 dropping 79.1% L1 -> 69.4% L2 -> 11.5% L3!), and (3) gui-agent.github.io ScreenSpot-Pro JSON (101 entries, Apache-2.0, Dec 4, 2026). WindowsAgentArena has no live leaderboard API (only static NeurIPS/arXiv:2409.08264 paper baselines). How should we structure P2.10?
- **Options Considered**:
  - `(Recommended) Build zero-dep pure-TS xlsx.ts + 3 clean provider-scoped adapters (osworld for OSWorld-Verified/Self-Reported XLSX, browsergym for ServiceNow WebArena/VisualWebArena/WorkArena L1-L3 JSONs, screenspot-pro for ScreenSpot-Pro JSON) + curated WindowsAgentArena arXiv:2409.08264 baseline rows` **[CHOSEN]**
  - `Keep a single osworld.ts adapter pulling OSWorld XLSX + BrowserGym JSONs + ScreenSpot-Pro JSON together, skipping static WindowsAgentArena paper rows`
  - `Ingest OSWorld-Verified/Self-Reported XLSX + ServiceNow BrowserGym (WebArena & WorkArena L1-L3) only, deferring ScreenSpot-Pro and WindowsAgentArena`
- **Chosen Option**: (Recommended) Build zero-dep pure-TS xlsx.ts + 3 clean provider-scoped adapters (osworld for OSWorld-Verified/Self-Reported XLSX, browsergym for ServiceNow WebArena/VisualWebArena/WorkArena L1-L3 JSONs, screenspot-pro for ScreenSpot-Pro JSON) + curated WindowsAgentArena arXiv:2409.08264 baseline rows
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld`, `browsergym`, `screenspot-pro}.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.10` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: BrowserGym (~85%) and OSWorld-Verified (~50%+, incl. CUA, UI-TARS-1.5-7B, Seed-1.8,
- **Question**: BrowserGym (~85%) and OSWorld-Verified (~50%+, incl. CUA, UI-TARS-1.5-7B, Seed-1.8, Claude 3.7-5/Fable 5, GPT-5, o3, Gemini 2.5/3.1, Kimi K2.5/2.6, Muse Spark 1.1) match existing canonical models cleanly, whereas ScreenSpot-Pro's 101 rows are ~10% canonical general/VL models (GPT-4o 0.8%, GPT-5 18.5%, Claude 17.1%, Qwen2.5-VL-72B 53.3%, Seed1.5-VL 60.9%, UI-TARS-1.5 61.6%) and ~90% specialized academic GUI grounding checkpoints (Holo2, Indeed-UI, MAI-UI, GUI-Owl, OS-Atlas, GroundCascade). How should we handle specialized GUI checkpoints?
- **Options Considered**:
  - `(Recommended) Strict match-only against existing models ∪ models_tier2 (zero auto-minting; exclude multi-model cascades like AnyAgent Kimi+Qwen & GroundCascade via multi_model_ensemble), capturing all general/VL & already-registered CUA models (CUA, UI-TARS-1.5, Seed1.5-VL, Qwen2.5-VL-72B, GPT-4o/5/o3, Claude 3.5-5/Fable 5, Gemini, Kimi, Muse Spark) while noting specialized GUI ceilings in Stage 3-4 audit` **[CHOSEN]**
  - `Curate and register ~8-10 flagship specialized GUI-native models (UI-TARS-2, OpenCUA-72B, GUI-Owl-1.5-32B, Holo2-235B, Indeed-UI-32B, OS-Atlas-7B) into models-tier2.jsonl (modality_class='computer_use_agent') so specialized GUI SOTA sits directly beside general models in SQL queries`
- **Chosen Option**: (Recommended) Strict match-only against existing models ∪ models_tier2 (zero auto-minting; exclude multi-model cascades like AnyAgent Kimi+Qwen & GroundCascade via multi_model_ensemble), capturing all general/VL & already-registered CUA models (CUA, UI-TARS-1.5, Seed1.5-VL, Qwen2.5-VL-72B, GPT-4o/5/o3, Claude 3.5-5/Fable 5, Gemini, Kimi, Muse Spark) while noting specialized GUI ceilings in Stage 3-4 audit
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld`, `browsergym`, `screenspot-pro}.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.10` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: OSWorld publishes both osworldverifiedresults.xlsx (144 audited runs w/ max
- **Question**: OSWorld publishes both osworld_verified_results.xlsx (144 audited runs w/ max steps 15-150, a11y, coding-action & multi-rollout flags) and self_reported_results.xlsx (105 rows mixing 2024 pre-Verified runs like GPT-4o 11.4% and late-2026 unverified Verified claims like NVIDIA NOCA Opus 5.5 90.8%). BrowserGym publishes WebArena, VisualWebArena, and WorkArena L1/L2/L3. How should we separate splits and self-reported OSWorld rows?
- **Options Considered**:
  - `(Recommended) Ingest BOTH OSWorld-Verified (source_type='independent') AND OSWorld Self-Reported (source_type='self_reported'), strictly separating verified vs raw pre-Verified via benchmark_version ('verified' vs 'v1-raw') and encoding step budget/a11y/coding/rollout in harness_version; pin BrowserGym splits via benchmark_version ('webarena'/'visualwebarena' under bench/webarena; 'l1'/'l2'/'l3' under bench/workarena)` **[CHOSEN]**
  - `Ingest OSWorld-Verified ONLY (skip self_reported_results.xlsx completely) + BrowserGym WebArena/VisualWebArena/WorkArena L1-L3 + ScreenSpot-Pro + WindowsAgentArena paper baselines`
  - `Register separate benchmark_id entries for bench/osworld-raw, bench/visualwebarena, bench/workarena-l1, bench/workarena-l2, and bench/workarena-l3 instead of pinning via benchmark_version`
- **Chosen Option**: (Recommended) Ingest BOTH OSWorld-Verified (source_type='independent') AND OSWorld Self-Reported (source_type='self_reported'), strictly separating verified vs raw pre-Verified via benchmark_version ('verified' vs 'v1-raw') and encoding step budget/a11y/coding/rollout in harness_version; pin BrowserGym splits via benchmark_version ('webarena'/'visualwebarena' under bench/webarena; 'l1'/'l2'/'l3' under bench/workarena)
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/xlsx.ts`, `packages/pipeline/src/adapters/{osworld`, `browsergym`, `screenspot-pro}.ts`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.10` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Live probing located 3 zero-auth machine-readable 2026 GUI sources: | (Recommended) Build zero-dep pure-TS xlsx.ts + 3 clean provider-scoped adapters (osworld for ... | `easy` | No |
| Q2 | BrowserGym (~85%) and OSWorld-Verified (~50%+, incl. CUA, UI-TARS-1.5-7B, Seed-1.8, | (Recommended) Strict match-only against existing models ∪ models_tier2 (zero auto-minting; ex... | `easy` | No |
| Q3 | OSWorld publishes both osworldverifiedresults.xlsx (144 audited runs w/ max | (Recommended) Ingest BOTH OSWorld-Verified (source_type='independent') AND OSWorld Self-Repor... | `easy` | No |
