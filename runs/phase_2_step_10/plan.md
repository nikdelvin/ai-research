# Implementation Plan — `P2.10` (Ingest OSWorld-Verified & GUI Computer-Use Benchmarks)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_10`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_10.md`

## Goal Description
Ingest OSWorld-Verified, WindowsAgentArena, WebArena, ScreenSpot-Pro, and WorkArena scores; inspect consumer-app vs. enterprise WorkArena reliability gaps.

## Locked Decisions From `grill.md`
- **Q1 (Live probing located 3 zero-auth machine-readable 2026 GUI sources:)**: (Recommended) Build zero-dep pure-TS xlsx.ts + 3 clean provider-scoped adapters (osworld for OSWorld-Verified/Self-Reported XLSX, browsergym for ServiceNow WebArena/VisualWebArena/WorkArena L1-L3 JSONs, screenspot-pro for ScreenSpot-Pro JSON) + curated WindowsAgentArena arXiv:2409.08264 baseline rows
- **Q2 (BrowserGym (~85%) and OSWorld-Verified (~50%+, incl. CUA, UI-TARS-1.5-7B, Seed-1.8,)**: (Recommended) Strict match-only against existing models ∪ models_tier2 (zero auto-minting; exclude multi-model cascades like AnyAgent Kimi+Qwen & GroundCascade via multi_model_ensemble), capturing all general/VL & already-registered CUA models (CUA, UI-TARS-1.5, Seed1.5-VL, Qwen2.5-VL-72B, GPT-4o/5/o3, Claude 3.5-5/Fable 5, Gemini, Kimi, Muse Spark) while noting specialized GUI ceilings in Stage 3-4 audit
- **Q3 (OSWorld publishes both osworldverifiedresults.xlsx (144 audited runs w/ max)**: (Recommended) Ingest BOTH OSWorld-Verified (source_type='independent') AND OSWorld Self-Reported (source_type='self_reported'), strictly separating verified vs raw pre-Verified via benchmark_version ('verified' vs 'v1-raw') and encoding step budget/a11y/coding/rollout in harness_version; pin BrowserGym splits via benchmark_version ('webarena'/'visualwebarena' under bench/webarena; 'l1'/'l2'/'l3' under bench/workarena)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.10`: Ingest OSWorld-Verified & GUI Computer-Use Benchmarks

## Goal Description

Execute atomic roadmap step **`P2.10`** (`[DATA]` Ingest OSWorld-Verified & GUI Computer-Use Benchmarks) to populate `data/observations/evals.jsonl` with primary-sourced, harness- and modality-tagged observations across all **5 Wave-3 GUI / Computer-Use suites**:

1. **`OSWorld-Verified` & `OSWorld` Self-Reported (`os-world.github.io/static/data/*.xlsx`, updated Dec 22, 2026)**:
   - `osworld_verified_results.xlsx` (`144` audited runs with `Max steps` `15–150`, `a11y tree`, `coding-based action`, and `multiple rollout` flags).
   - `self_reported_results.xlsx` (`105` self-reported runs across `4` observation-space sheets: `Screenshot`, `A11y_tree`, `Screenshot_A11y_tree`, `Set-of-Mark`), strictly separating `verified` vs. pre-Verified `v1-raw` runs.
2. **ServiceNow BrowserGym Leaderboard (`huggingface.co/spaces/ServiceNow/browsergym-leaderboard`, updated Dec 2026)**:
   - `54` live zero-auth JSON files covering **`WebArena`**, **`VisualWebArena`**, and **`WorkArena` (`L1`, `L2`, `L3`)** with exact `score` and `std_err` (`95%` CIs) — directly measuring the **consumer-app vs. enterprise WorkArena `p^n` reliability cliff** (e.g., `GPT-5`: `79.1% L1 → 69.4% L2 → 11.5% L3`; `Claude 3.5 Sonnet`: `56.4% L1 → 39.1% L2 → 0.4% L3`).
3. **`ScreenSpot-Pro` Official Grounding Leaderboard (`gui-agent.github.io/grounding-leaderboard/results/screenspot_pro.json`, Apache-2.0, updated Dec 4, 2026)**:
   - `101` live JSON entries measuring high-resolution pixel grounding on dense professional desktop UIs (CAD, IDEs, Excel, Photoshop).
4. **`WindowsAgentArena` (`arXiv:2409.08264v2` — Bonatti et al. / Microsoft Research, MIT)**:
   - No live community JSON API exists; verify exact Table 1 canonical model scores directly from `https://arxiv.org/html/2409.08264v2` (`Navi` on `GPT-4o`, `GPT-4V`, etc.) and record them with a primary `PrimarySource` citation in `data/observations/evals.jsonl`.

---

## Locked `/grill-me` Design Decisions

| Decision Area | Approved Resolution |
|---|---|
| **Adapter & Parser Topology** | Build zero-dep pure-TS [xlsx.ts](packages/pipeline/src/xlsx.ts) on top of existing `zip.ts` + **3 provider-scoped live adapters** (`osworld.ts`, `browsergym.ts`, `screenspot-pro.ts`) registered in `providers.yaml` and `ADAPTER_REGISTRY` + curated primary-verified `WindowsAgentArena` (`arXiv:2409.08264`) baseline observations. |
| **Model Registry Policy** | Strict **match-only** against existing `models ∪ models_tier2` (`1,236` models; zero auto-minting). Exclude multi-model cascades/ensembles (`AnyAgent w/ Kimi K3.1 Pro + Qwen3.8-27B`, `agent s3 w/ Opus 4.5 + GPT-5`, `GroundCascade`, `DVB-Fovea`) via `multi_model_ensemble`. Document specialized GUI grounding ceilings (`Holo2-235B`, `Indeed-UI-32B`, `GAMA-Cascade` vs. general LLMs) in Stage 3–4 audit. |
| **Split & Self-Report Separation** | Ingest BOTH `osworld_verified_results.xlsx` (`source_type: 'independent'`, `benchmark_version: 'verified'`) and `self_reported_results.xlsx` (`source_type: 'self_reported'`, strictly separating `verified` vs. `v1-raw` by explicit text/date check), encoding step budget, observation mode, coding-action, and multi-rollout in `harness_version`. Pin BrowserGym splits via `benchmark_version` (`webarena`/`visualwebarena` under `bench/webarena`; `l1`/`l2`/`l3` under `bench/workarena`). |

---

## User Review Required

> [!IMPORTANT]
> **Live Upstream Quirks Discovered Before Coding**:
> 1. **Excel Serial Dates in `osworld_verified_results.xlsx`**: Dates are stored as Excel 1900-epoch serial integers (e.g., `45866` → `2025-07-28`, `46235` → `2026-08-01`). Our `xlsx.ts` helper converts Excel serial dates deterministically (`Date.UTC(1899, 11, 30) + serial * 86400_000`) and validates ISO bounds (`2023-01-01`–`2030-12-31`).
> 2. **Placeholder `2021-01-01` Timestamps in ServiceNow BrowserGym**: Early `GenericAgent-Claude-3.5-Sonnet` WorkArena JSONs carry `"date_time": "2021-01-01"` (predating Claude 3.5 Sonnet's 2024-06-20 release!). Our `browsergym` adapter detects placeholder dates (`observed_at < '2024-01-01'` or `< model.release_date`) and falls back cleanly to the HF Space snapshot date / `model.release_date` rather than recording impossible pre-release dates.
> 3. **Two New Provider Registry Entries**: Register `browsergym-leaderboard` (ServiceNow / Hugging Face Space, Apache-2.0) and `screenspot-pro` (`GUI-Agent/grounding-leaderboard`, Apache-2.0) in `data/registries/providers.yaml` and `ATTRIBUTION.md` so every `EntityAlias.provider_id` and `PrismaScreeningLog.databases_queried` satisfies strict FK validation (`48 → 50` providers).

---

## Proposed Changes

### 1. Reusable Pure-TS XLSX Parser

#### [NEW] [xlsx.ts](packages/pipeline/src/xlsx.ts)
- Zero external dependencies — builds directly on `extractZipEntries` from [zip.ts](packages/pipeline/src/zip.ts).
- Parses `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/sharedStrings.xml` (decoding XML entities `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, numeric entities), and each worksheet `xl/worksheets/sheet*.xml` (handling shared strings `t="s"`, inline strings `t="inlineStr"`, string/numeric `<v>` values, and column letters `A`..`ZZ`).
- Exports `parseXlsxWorkbook(bytes: Uint8Array): Map<string, readonly Readonly<Record<string, string>>[]>` (keyed by sheet name, mapping header column names to trimmed cell strings) and `excelSerialToIsoDate(serial: number): string | null`.

---

### 2. Canonical Provider & Attribution Registries

#### [MODIFY] [providers.yaml](data/registries/providers.yaml)
- Update `osworld` format (`XLSX`) and `endpoint_or_url` (`https://os-world.github.io/static/data/osworld_verified_results.xlsx`) with verified caveats.
- Add `browsergym-leaderboard` (`Tier A1`, `Ring 1A`, `auth_mode: none`, `Apache-2.0`, `https://huggingface.co/spaces/ServiceNow/browsergym-leaderboard`, targets `["evals"]`).
- Add `screenspot-pro` (`Tier A1`, `Ring 1A`, `auth_mode: none`, `Apache-2.0`, `https://gui-agent.github.io/grounding-leaderboard/results/screenspot_pro.json`, targets `["evals"]`).

#### [MODIFY] [ATTRIBUTION.md](ATTRIBUTION.md)
- Add attribution rows for **ServiceNow BrowserGym Leaderboard** (`WebArena` / `VisualWebArena` / `WorkArena L1–L3`), **ScreenSpot-Pro Grounding Leaderboard** (`GUI-Agent/grounding-leaderboard`, Apache-2.0), and **WindowsAgentArena** (`arXiv:2409.08264`, Microsoft Research, MIT).

---

### 3. Three Live Zero-Auth GUI Adapters

#### [NEW] [osworld.ts](packages/pipeline/src/adapters/osworld.ts)
- Fetches both `https://os-world.github.io/static/data/osworld_verified_results.xlsx` and `https://os-world.github.io/static/data/self_reported_results.xlsx` via `ctx.http.fetch` (`providerId: 'osworld'`).
- Emits 2 `PrimarySource`s (`src-osworld-verified-<YYYY-MM-DD>` and `src-osworld-self-reported-<YYYY-MM-DD>`, `license_spdx: 'Apache-2.0'`, `storage_mode: 'structured_digest_only'`, exact SHA-256).
- **Verified sheet (`Eval Results`)**:
  - `benchmark_id: 'bench/osworld-verified'`, `benchmark_version: 'verified'`, `source_type: 'independent'`, `elicitation_mode: 'agent_scaffold'`.
  - Parses `w/` agent-model wrappers (e.g. `"agent s3 w/ GPT-5 bBoN (N=10)"` → `harness_name: 'agent s3'`, base model `'GPT-5'`; `"Pointer Agent w/ Opus 4.7"` → `harness_name: 'Pointer Agent'`, base model `'Claude Opus 4.7'`; bare general model → `harness_name: 'osworld-native-cua'`).
  - Excludes multi-model combos (`+` between two distinct models, e.g., `Opus 4.5 + GPT-5`, `Kimi K3.1 Pro + Qwen3.8-27B`) with `multi_model_ensemble`.
  - Encodes `harness_version`: `<steps>steps|<obsMode>[|coding][|multi-rollout]` (e.g., `100steps|screenshot`, `50steps|screenshot|a11y`, `100steps|screenshot|coding|multi-rollout`).
- **Self-Reported sheets (`Screenshot`, `A11y_tree`, `Screenshot_A11y_tree`, `Set-of-Mark`)**:
  - `source_type: 'self_reported'`.
  - Strictly distinguishes `benchmark_version`: `'verified'` when `Details` mentions `OSWorld-Verified` / `361` / `360` / `test_nogdrive` or date `>= 2025-07-01` on Verified splits, else `'v1-raw'` for earlier 2024–early-2025 raw OSWorld runs!
  - Preserves exact sheet observation space (`screenshot`, `a11y`, `screenshot+a11y`, `set-of-mark`) + parsed step limit in `harness_version`.
- Reconciles strictly against `models ∪ models_tier2` (zero auto-minting) and emits `osworld` aliases for matched canonical models.

#### [NEW] [browsergym.ts](packages/pipeline/src/adapters/browsergym.ts)
- Fetches HF Space file listing `GET https://huggingface.co/api/spaces/ServiceNow/browsergym-leaderboard`, filters to target benchmark JSONs (`webarena.json`, `visualwebarena.json`, `workarena-l1.json`, `workarena-l2.json`, `workarena-l3.json`), and fetches each via `ctx.http.fetch` (`providerId: 'browsergym-leaderboard'`).
- Emits 1 `PrimarySource` (`src-browsergym-leaderboard-<YYYY-MM-DD>`, `license_spdx: 'Apache-2.0'`, `storage_mode: 'structured_digest_only'`).
- Parses `<Harness>-<Model>` agent folder names (`GenericAgent-GPT-5` → `harness_name: 'BrowserGym GenericAgent'`, model `'GPT-5'`; `OrbyAgent-Claude-3.5-Sonnet` → `harness_name: 'OrbyAgent'`, model `'Claude 3.5 Sonnet'`; `IpaziaHPA-Gemini-3-flash-preview` → `harness_name: 'IpaziaHPA'`, model `'Gemini 3 Flash'`; `A3-Qwen3.5-9B` → `harness_name: 'A3-Agent'`, model `'Qwen3.5-9B'`).
- Maps benchmark & version:
  - `webarena` → `bench/webarena` (`benchmark_version: 'webarena'`)
  - `visualwebarena` → `bench/webarena` (`benchmark_version: 'visualwebarena'`)
  - `workarena-l1/l2/l3` → `bench/workarena` (`benchmark_version: 'l1' | 'l2' | 'l3'`)
- Computes 95% CIs cleanly from `std_err`: `ci_low = clamp(score - 1.96 * std_err, 0, 100)`, `ci_high = clamp(score + 1.96 * std_err, 0, 100)`.
- Guards against bogus `2021-01-01` placeholder timestamps (`date < '2024-01-01'` or `< model.release_date` → uses snapshot date).
- Maps `original_or_reproduced`: `'Reproduced'` → `'reproduced'`, `'Original'` → `'independent'` (when `GenericAgent` official ServiceNow evaluation) or `'self_reported'` (external vendor agent submissions like `OrbyAgent`/`IpaziaHPA`/`A3`).

#### [NEW] [screenspot-pro.ts](packages/pipeline/src/adapters/screenspot-pro.ts)
- Fetches `https://gui-agent.github.io/grounding-leaderboard/results/screenspot_pro.json` via `ctx.http.fetch` (`providerId: 'screenspot-pro'`).
- Emits 1 `PrimarySource` (`src-screenspot-pro-leaderboard-<YYYY-MM-DD>`, `license_spdx: 'Apache-2.0'`, `storage_mode: 'structured_digest_only'`, exact SHA-256).
- Excludes multi-model cascades (`+` / `Cascade` / `Router` / `refine w/`) with `multi_model_ensemble`.
- Reconciles strictly against `models ∪ models_tier2` (capturing `GPT-4o`, `GPT-5` high/minimal, `Claude 3.5 Sonnet Computer Use`, `Qwen2.5-VL-72B`, `Qwen-VL`, `Seed1.5-VL`, `UI-TARS-1.5-7B`, `CogAgent`), extracting `results.overall.avg * 100` (`benchmark_id: 'bench/screenspot-pro'`, `benchmark_version: 'v1'`, `elicitation_mode: 'zero_shot'` or `'agent_scaffold'` for zoom/agentic variants, `reasoning_effort` for `GPT5-high`/`GPT5-minimal`).

---

### 4. Registry Wiring, Curated WindowsAgentArena Baselines & Unit Tests

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `osworldAdapter`, `browsergymAdapter`, and `screenspotProAdapter` in `ADAPTER_REGISTRY` and export `xlsx.ts` + all 3 adapters.

#### [MODIFY] [sources.jsonl](data/observations/sources.jsonl) & [evals.jsonl](data/observations/evals.jsonl)
- Verify exact Microsoft Research Table 1 baseline scores directly from `https://arxiv.org/html/2409.08264v2` (`WindowsAgentArena`, Bonatti et al., Sep 2024, `MIT`) and append primary-cited `bench/windows-agent-arena` baseline rows (`Navi` on `GPT-4o`, `GPT-4V`, etc.) under `src-windows-agent-arena-2024` (exact figures verified from HTML before writing).

#### [NEW] [gui-benchmarks.test.ts](packages/pipeline/test/gui-benchmarks.test.ts)
- Comprehensive offline fixture tests covering:
  - Pure-TS `xlsx.ts` (sharedStrings, inlineStr, multi-sheet, XML entities, Excel serial date conversion)
  - `osworld` adapter (Verified vs. Self-Reported `v1-raw` separation, `w/` scaffold parsing, multi-model exclusion, step-budget/a11y/coding/multi-rollout `harness_version`, 0-diff offline replay)
  - `browsergym` adapter (WebArena/VisualWebArena/WorkArena L1–L3 routing, `std_err` 95% CI calculation, `2021-01-01` bogus-date guard, 0-diff offline replay)
  - `screenspot-pro` adapter (cascade exclusion, canonical general/VL model matching, effort parsing, 0-diff offline replay).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test` — verify all existing `48` tests plus new `gui-benchmarks.test.ts` pass with `0` failures.

### Live Ingestion, Stage 3–5 Scientific Audit & Replay Verification
1. **Stage 2**: Run `bun run sync osworld`, `bun run sync browsergym-leaderboard`, and `bun run sync screenspot-pro` into `staging/`, plus fetch & verify `arXiv:2409.08264v2` WindowsAgentArena Table 1.
2. **Stage 3**: Inspect all PRISMA funnels, `unresolved-aliases.json` (confirm zero canonical models missed!), `0` inverted CIs, and bogus-date guards.
3. **Stage 4 (Cross-Verification & Wave 3 Reliability Audit)**:
   - Quantify the **Consumer-App Desktop (`OSWorld-Verified`) vs. Enterprise Multi-Step SaaS (`WorkArena L1 → L2 → L3`) reliability cliff** on identical models (`GPT-5`, `Claude 3.5/3.7/4 Sonnet`, `GPT-4o`).
   - Quantify **OSWorld step-budget scaling (`15 → 50 → 100` steps)**, **GUI-only vs. GUI+coding/shell action jumps**, **multi-rollout `bBoN (N=1 → N=10)` inflation**, and **Verified vs. Self-Reported gaps**.
   - Contrast **General Foundation LLMs vs. Specialized GUI Grounding models on `ScreenSpot-Pro`** (`GPT-4o` `0.8%` / `GPT-5` `18.5%` vs. `UI-TARS-1.5` `61.6%` / specialized `Holo2`/`Indeed-UI`/`GAMA-Cascade` `78–86%`) — demonstrating why Wave 3 pixel-grounding telemetry matters!
   - Cross-verify overlapping `OSWorld-Verified` rows against `P2.03` Epoch AI (`n = 8` overlaps).
4. **Stage 5**: Append verified empirical discovery(ies) to `data/synthesis/findings.jsonl`.
5. **Stage 6**: Merge all 3 staged runs + curated `WindowsAgentArena` rows, verify exact **`0`-diff offline replay idempotency** on all 3 adapters, remove merged `staging/` dirs, run `bun run ci` (exit `0`), and update `ROADMAP.md` (`P2.10` `[x]`) & `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
