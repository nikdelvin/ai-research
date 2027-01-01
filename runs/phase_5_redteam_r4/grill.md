# Hostile Red-Team `/grill-me` Triage — Phase `5` Round `4`

- **Date**: `2026-12-29`
- **Prior Rounds Summary**: Round 1: 4 found / 4 fixed (`zero_streak=0`; checks=`V01–V12`, `L1`, `L2`, `L3`); Round 2: 3 found / 3 fixed (`zero_streak=0`; checks=`V01–V12`, `L4`, `L5`); Round 3: 3 found / 3 fixed (`zero_streak=0`; checks=`V01–V12`, `L1`, `L2`, `L3`)
- **Mandatory Vectors Executed (`V01–V12`)**: `12 / 12`
- **Rotating Deep Lenses Selected This Round**: `L4-adapter-schema-and-validator-edges, L5-adversarial-epistemic-and-statistical-stress` (100% orthogonal to Round 3's `L1/L2/L3`)
- **Defects Uncovered**: `3` (`HIGH: 0`, `MEDIUM: 2`, `LOW: 1`)

---

## Q1: Root-Cause Strategy for `D1` & `D2` (Valid-ID Semantic Step/Phase Topic Drift Missed by R3's Existence Sweep)
- **Question**: R3 checked whether referenced step IDs *exist* in `ROADMAP.md` (`132` steps), catching `P8.14` and `P7.11`. This round's orthogonal semantic topic-shift audit checked whether *still-existing* step/phase IDs actually match the topics assigned to them post-`a7b8077` expansion, uncovering two real defects across active docs:
  1. **`D1` (`MEDIUM`) — `STEP_PROMPT_TEMPLATE.md:32`**: Still lists `` `P5.01` JST/Maddison `` as a `[DATA]` step example, whereas post-`a7b8077` `P5.01` is **IFR World Robotics Industrial Stock/Installations & Independent Humanoid Shipment Trackers** (`ROADMAP.md:441`) and JST/Maddison moved to **`P7.01`** (`ROADMAP.md:536`).
  2. **`D2` (`MEDIUM`) — `content/audits/preregistered-forecasts-v1.md:170,175` & `content/macro/grid-land-zoning-reality.md:141`**: `preregistered-forecasts-v1.md` uses heading `Phase 7 / 8 Handoffs` and cites `Phase 7 (\`analysis/bias_brier.py\`)` and `Phase 8 (Lens 7)`, whereas post-`a7b8077` `analysis/bias_and_brier.py` lives in **Phase 10 (`P10.06`, `ROADMAP.md:663-666`)** and **Lens 7** lives in **Phase 11 (`P11.08`, `ROADMAP.md:777-780`)**. `grid-land-zoning-reality.md:141` says `Synthesized further in Phase 6 (\`Paper IV\`).`, whereas **Paper IV** (Ring 3A: Sovereign Defense Floor & China Silicon Substitution) lives in **Phase 7 (`P7.03`–`P7.04`, `ROADMAP.md:534,546-555`)** and Phase 6 is Ring 3B *Figures Behind* (`Paper VII`).
  Should Tick 2 fix all three active files surgically and lock each topic mapping in `packages/cli/test/pipeline.test.ts`?
- **Options Considered**:
  - `(Recommended)` Surgically update `STEP_PROMPT_TEMPLATE.md:32` (`P5.01` IFR Robotics, `P7.01` JST/Maddison), `content/audits/preregistered-forecasts-v1.md:170,175` (`Phase 10 / 11 Handoffs`, `Phase 10 (\`P10.06\`, \`analysis/bias_and_brier.py\`)`, `Phase 11 (\`P11.08\`, Lens 7)`), and `content/macro/grid-land-zoning-reality.md:141` (`Phase 7 (\`Paper IV\`, \`P7.03\`–\`P7.04\`)`), and add permanent regression assertions in `packages/cli/test/pipeline.test.ts` banning each stale topic-shifted pairing **[CHOSEN]**
  - Leave pre-expansion phase/step examples untouched because the IDs still resolve numerically in `ROADMAP.md` (REJECTED — actively routes clean-session agents to the wrong phase and wrong manuscript track)
- **Chosen Option**: `(Recommended)` Fix `D1` and `D2` across all three active documents and add forward-safe topic-mapping assertions in `packages/cli/test/pipeline.test.ts`.
- **Rationale**: Directly verified line-by-line against `ROADMAP.md:441` (`P5.01`), `ROADMAP.md:534,536,546-555` (`P7.01`, `P7.03`–`P7.04` *Paper IV*), `ROADMAP.md:663-666` (`P10.06` `analysis/bias_and_brier.py`), and `ROADMAP.md:777-780` (`P11.08` Lens 7).

---

## Q2: Triage of `D3` (CLI Row Count & Pass `4ap` Comment Drift) vs. Cleared Non-Defects
- **Question**: Our `L4` & `L5` probes also flagged four observations. Upon primary inspection, two are genuine low-severity drift (**`D3`**): (a) `content/audits/README.md:80` describes `bun run score-forecasts [--json]` as covering `` `56` forecasts``, whereas live `score-forecasts` scores all **`88` forecasts across `9` domains (`56` Ring 4 + `32` Ring 2B)** (unlike `analyze:rcts` = `47` and `audit-claims` = `39`, which truly stay Ring-4-isolated); (b) `packages/cli/src/validator.ts:5958` Pass `4ap` comment still says `(preserves local_path === null validity for Phases 6-8)` instead of `Phases 6-11`. Three other hits were verified **non-defects**: (1) `4` internal card-consolidation adapters (`open-corpora-cards`, `ring1b-cards`, `phase4-cards`, `phase5-cards`) are absent from external `data/registries/providers.yaml` (`61` providers, `46/50` mapped, `0` FK errors); (2) `601` legacy Phase 2 `src-{lab-blog,model-card,paper,system-card,enriched}-*` metadata hashes remain strictly Phase-2-scoped by design (`synInP345: []` across Phases 3–5); (3) multi-row `2025`/`2026-H1`/`2026-Q3` Counterpoint/Omdia groups in `robotics_deployments` are distinct global + per-OEM market-share rows (`AgiBot`, `Unitree`, `UBTECH`, `Leju`, `Tesla`). How should Tick 2 handle these?
- **Options Considered**:
  - `(Recommended)` Treat `content/audits/README.md:80` (`56` → `88` forecasts across `9` domains) and `packages/cli/src/validator.ts:5958` (`Phases 6-8` → `Phases 6-11` comment) as **`D3` (`LOW`)**, lock both in `packages/cli/test/pipeline.test.ts`, and document the three cleared items as verified non-defects without adding synthetic rows to `providers.yaml` or touching `data/` **[CHOSEN]**
  - Synthesize fake external provider entries in `providers.yaml` for the 4 internal `*-cards` adapters (REJECTED — unnecessarily mutates canonical `totalRows = 66,972` and blurs external upstream datasets with internal consolidation passes)
- **Chosen Option**: `(Recommended)` Fix `D3` cleanly and leave `providers.yaml`, legacy Phase 2 hashes, and per-OEM `robotics_deployments` rows untouched.
- **Rationale**: Preserves exact canonical dataset integrity (`66,972` rows, `0` FK errors, `0`-diff offline replay on `49/49` zero-auth adapters) while ensuring CLI reference tables and validator comments match live behavior.

---

## Q3: Regression Lock, Cross-Phase Side-Effect Check & Round 4 Exit Transition
- **Question**: Can `D1–D3` be remediated with zero mutations to `data/`, schemas, SQLite, or adapters, and what happens once Tick 2 completes Round 4?
- **Options Considered**:
  - `(Recommended)` Strictly minimal prose/comment edits (`STEP_PROMPT_TEMPLATE.md:32`, `content/audits/preregistered-forecasts-v1.md:170,175`, `content/macro/grid-land-zoning-reality.md:141`, `content/audits/README.md:80`, `packages/cli/src/validator.ts:5958`) plus forward-safe regression assertions in `packages/cli/test/pipeline.test.ts`, keeping `66,972` rows, `50/59` tables, `57` SQL / `58` JSON views, and `1,996/1,996` local `.md` byte-identical; because `round === max_redteam_rounds (4)`, Tick 2's `runner:record-round` will cleanly advance Phase 5 to `CHECKPOINT_2` with all `13` total flaws (`4 + 3 + 3 + 3`) fixed and locked **[CHOSEN]**
  - Modify canonical `data/` or replay adapters unnecessarily (REJECTED — zero data defects were found in `V01–V11` or `L5`)
- **Chosen Option**: `(Recommended)` Surgical prose/comment + regression-test edits only; Tick 2 passes `bun run format && bun run ci`, records Round 4, and transitions Phase 5 cleanly to `CHECKPOINT_2`.
- **Rationale**: Keeps `49/49` offline adapters and `4/4` zero-gap inventories undisturbed while permanently eliminating every semantic pre-expansion drift vector uncovered across Rounds 1–4.
