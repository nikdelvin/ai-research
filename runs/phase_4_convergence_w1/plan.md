# Implementation Plan — Phase 4 Convergence Wave 1 (`phase_4_convergence_w1`: Forensic Gap Scan & Deep Data / Entity Expansion)

## Goal Description
Execute **Phase 4 Convergence Wave 1** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — closing every genuine data, corruption, deduplication, entity-link, timeline, and blocker-grounding defect surfaced by our live read-only forensic pre-scan of all `20` Phase 4 / cross-ring tables (`61,418` canonical records across `47/55` populated tables, `48` SQL views / `49` JSON exports), **with zero fabricated numbers, zero synthetic SHAs, zero WAF/CAPTCHA bypass, and exact `0`-diff offline adapter replay**.

Scope covers:
1. Repairing all **`11` silent bash-`$` corrupted canonical records** across `policy-social-events.jsonl` (`3`), `sources.jsonl` (`2`), and `security-audits.jsonl` (`6`), verified verbatim against `.cache/raw/`.
2. Resolving **`8` actionable flags** out of the `15` queued in `content/models/README.md` (`#1`, `#2+#11a` removing `61` exact `MATH Level-5` duplicates, `#3`, `#10`, `#11b`, `#12`, `#13`, `#15a`) in **BOTH canonical `data/` AND owning adapters** (`0`-diff offline replay), deferring `#6` to Wave 2, and explicitly preserving `#4, #5, #7, #8, #9, #14, #15b`.
3. Backfilling `linked_entity_ids` on `4` empty Phase 3 milestones, appending **`20` primary-source-grounded Phase 4 Ring 2 & Ring 4 milestones** (`35 → 55`), and attaching verified canonical `source_ids` to the remaining `2/13` blockers (`13/13 = 100%`).
4. Closing real entity/metadata gaps across `orgs.yaml` (`4` `founded_year`, `1` `official_urls`, `2` SEC-verified CIKs, `~17` new evaluator/regulator orgs), the `4/47` legacy METR rows in `real_world_rcts` (identically in `metr.ts` + JSONL), `16–19/23` `security_audits` `evaluator_org_id` links, and all empty Phase 4 `infrastructure_non_ip` `policy_social_events` `linked_org_ids` links.
5. Locking the **Honest Upstream-Null Ledger** and handing off cleanly to Waves 2–4 and Phase 5.

---

## Locked Decisions From `grill.md`
- **`P4-W1-Q1` (`11` Bash-`$` Corruptions)**: Repair all `11` shell-stripped monetary strings across `policy-social-events.jsonl` (`3`), `sources.jsonl` (`2`), and `security-audits.jsonl` (`6`) strictly via verbatim `.cache/raw/` verification; run zero-hit regex sweep; hand off permanent validator rule to Wave 4 (`Pass 4ag`).
- **`P4-W1-Q2` (`15` `P4.01/P4.02` Queued Flags)**: Fix `8` actionable flags (`#1`, `#2+#11a`, `#3`, `#10`, `#11b`, `#12`, `#13`, `#15a`) across BOTH `data/` AND owning adapters (`0`-diff replay; removes `61` `MATH L5` dupes `9,223 → 9,162`); defer `#6` to Wave 2 (`phase4-cards.ts`); preserve `#4, #5, #7, #8, #9, #14, #15b`.
- **`P4-W1-Q3` (Milestones & Blockers)**: Backfill `4` empty Phase 3 `linked_entity_ids`, add `+20` Phase 4 Ring 2 & Ring 4 milestones (`35 → 55`, existing `category` enum `'infrastructure' | 'policy_legal'`, reusing verified `source_id`s), and populate `source_ids` on `blk/static-data-exhaustion` & `blk/continual-online-learning` (`13/13 = 100%`).
- **`P4-W1-Q4` (Entity & Metadata Closure)**: Backfill `orgs.yaml` (`founded_year`/`official_urls`/SEC-verified CIKs) + append `~17` real evaluator/regulator orgs (leaving `4` `other-*` synthetic buckets honest); populate all `8` `P4.24` additive fields identically in `metr.ts` and `real-world-rcts.jsonl` (`47/47 = 100%`); link `16–19/23` `security_audits` `evaluator_org_id` rows (leaving internal syntheses & multi-author papers `null`); link all empty Phase 4 `infrastructure_non_ip` `policy_social_events` `linked_org_ids` rows (`copyright_ruling` untouched).
- **`P4-W1-Q5` (Anti-Fabrication & W1–W4 Split)**: Preserve genuinely absent upstream values honestly as `null` (zero imputation, zero WAF bypass); protect Phase 5 deferrals (`claim-tesla-optimus-20k-week`, `3/19` robotics SPOFs); keep Wave 2/3/4 scopes cleanly separated.

---

## Guardrails, Locked Test Counts & Wave 1→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: Metadata-only for closed/proprietary sources; permissive SPDX allowlist for open-cards; EEE anti-contamination (zero raw prompts); defensive-only security prose hygiene (zero exploit/CBRN protocols); append-only temporal immutability; zero synthetic SHAs; zero CAPTCHA/WAF bypass; non-investment-advice.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 55` · `viewsWritten.length === 49` (`48` SQL views / `49` JSON exports)
  - `models + models_tier2 === 1,199` · `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,306`
  - `blockers === 13` · `regimes === 5` · `cross_ring_mechanisms === 6` · `historical_bubbles === 8`
  - `supply_chokepoints === 19` (`16/19` Ring 2 audited; `3` robotics deferred to `P5.03`)
  - `claim_audits === 39` (`claim-tesla-optimus-20k-week` untouched for `P5.03`)
  - `security_audits === 181` (`26/20/13/28/28/30/20/16`) · `policy_social_events === 185` (locked views `46/33/21/10/36`)
  - `real_world_rcts === 47` · `forecasts === 56` · `corporate_financials === 121` · `data_centers === 101` · `chip_supply === 277` · `equity_valuations === 1,887` · `structured_financing_deals === 52` · `macro_labor_series === 13,877` · `sociology_indicators === 905`
- **Prefix Isolation**: Newly cached `src-arxiv-2009-03300` (Flag `#3`) uses the `src-arxiv-*` prefix disjoint from `ring1b-cards.ts`'s `prefixRe`, guaranteeing `0`-diff `bun run sync ring1b-cards --offline --dry-run` and `0 / 1,306` `inventory:ring1b`.
- **Wave 1 → Wave 2/3/4 Handoffs**:
  - **Wave 2 (`phase_4_convergence_w2`)**: `phase4-cards.ts` covering `646` `local_path: null` sources (incl. Flag `#6` `src-arxiv-2402-00838` & `src-arxiv-2407-21783`), `7` Grade-D bare-root URLs (`tbench` query-root URLs + `2` enriched domains), live SHA-256 verification, OpenAlex citations, and `100%` local `.md` coverage.
  - **Wave 3 (`phase_4_convergence_w3`)**: Sync affected dossiers (`content/models/` for `GPT-3`, `qwen-2.5-72b`, `deepseek-v3`, `deepseek-r1`, `claude-4-sonnet`, `o1-preview`, `README.md` flags table; `content/macro/supply-chain-geopolitical-tensions.md` + other Ring 2/4 dossiers vs. updated SQLite) + `findings.jsonl`/`mechanisms.yaml`.
  - **Wave 4 (`phase_4_convergence_w4`)**: `phase4-inventory.ts` + `phase4-inventory.test.ts` locking `unfilled_gap === 0` + permanent `validator.ts` Pass `4ag` (anti-shell-`$`-corruption regex + Phase 4 invariants) + FAIR `0.4.0-phase4` & `ROADMAP.md` Dashboard sync (`33 / 114 → 63 / 114`).

---

## Forensic Gap Matrix (Live SQLite & Filesystem Pre-Scan)

| ID | Entity / Table | Live Gap Found | Primary Source / Cache Anchor | Exact Target Fix & Offline-Replay Guarantee |
| :--- | :--- | :--- | :--- | :--- |
| `W1-01` | `policy_social_events` line `50` (`pse-cn-mofcom-gallium-germanium-2023`) | Bash-stripped `",991 to ,100/kg (peaking ,380/kg)"` | Cached `mcs2026-germanium.pdf` (`src-usgs-mcs2026-germanium`) + P4.09 dossier L51 | Restore `"$1,991 to $4,100/kg (peaking $5,380/kg)"` (exact row count `185` preserved) |
| `W1-02` | `policy_social_events` line `53` (`pse-cn-mofcom-antimony-2024`) | Bash-stripped `".80/lb (Aug 2024) to .10 (Dec 2024) and .50/lb (Jun 2025)"` | Cached `mcs2026-antimony.pdf` (`src-usgs-mcs2026-antimony`) + P4.09 dossier L53 | Restore `"$9.80/lb (Aug 2024) to $18.10 (Dec 2024) and $27.50/lb (Jun 2025)"` |
| `W1-03` | `policy_social_events` line `57` (`pse-cn-mofcom-tungsten-and-heavy-ree-2025`) | Bash-stripped `"Rotterdam APT doubled  to /mtu"` | Cached `mcs2026-tungsten.pdf` (`src-usgs-mcs2026-tungsten`) + P4.09 dossier L55 | Restore `"Rotterdam APT doubled $331 to $675/mtu"` |
| `W1-04` | `sources` line `1349` (`src-usgs-mcs2026-antimony`) | Bash-stripped title `"Antimony (.24->/lb Surge..."` | Cached `mcs2026-antimony.pdf` under `.cache/raw/` (verify verbatim exact `.24` figure!) | Restore exact verbatim `$X.24->$Y/lb` title from PDF |
| `W1-05` | `sources` line `1350` (`src-usgs-mcs2026-tungsten`) | Bash-stripped title `"Rotterdam APT ->/mtu Post-Feb 2025"` | Cached `mcs2026-tungsten.pdf` under `.cache/raw/` | Restore exact verbatim `"Rotterdam APT $331->$675/mtu Post-Feb 2025 Controls"` |
| `W1-06` | `security_audits` line `52` (`poison-carlini-split-view-cost`) | Bash-stripped `"Estimated  USD domain-purchase cost"` | `empirical_metric_value: 60` + cached `arXiv:2302.10149` | Restore `"Estimated $60 USD domain-purchase cost"` |
| `W1-07` | `security_audits` line `55` (`poison-pickle-hide-seek-133-gadgets`) | Bash-stripped `"(,000 bug bounty awarded)"` | Cached `arXiv:2508.19774` under `.cache/raw/` (verify verbatim bounty amount!) | Restore exact `($X,000 bug bounty awarded)` from paper |
| `W1-08` | `security_audits` line `69` (`weight-extract-carlini-ada-babbage-2024`) | Bash-stripped `"for under  USD."` | `empirical_metric_value: 20` + cached `arXiv:2403.06634` | Restore `"for under $20 USD."` |
| `W1-09` | `security_audits` line `70` (`weight-extract-carlini-gpt35-turbo-2024`) | Bash-stripped `"under ,000 USD ... (,000 ... sub-,000"` | `empirical_metric_value: 2000`, `baseline_metric_value: 8000` + cached `arXiv:2403.06634` | Restore `"under $2,000 USD ... ($8,000 ... sub-$2,000"` |
| `W1-10` | `security_audits` line `71` (`weight-distill-stanford-alpaca-baseline-2023`) | Bash-stripped `"for under  USD total"` | `empirical_metric_value: 600` + cached Stanford Alpaca blog | Restore `"for under $600 USD total"` |
| `W1-11` | `security_audits` line `81` (`weight-strip-lermen-lora-llama2-70b-2023`) | Bash-stripped `"for under  USD ... under  proves"` | Cached `arXiv:2310.20624` (verify verbatim `<$200` figure) | Restore `"for under $200 USD ... under $200 proves"` |
| `W1-12` | `evals` + `hf-open-llm.ts` (`Flags #2 + #11a`) | `61/61` `hf-open-llm-v2` `bench/math-level-5` rows are exact duplicates of `evaleval-eee` `bench/math [level-5]` (`0` unique rows) | Live SQLite cross-join (`src-evaleval-eee-warehouse-2026-12-24` vs. `src-hf-open-llm-v2-2026-12-25`) | Extend `existingEeeHfV2Keys` in `hf-open-llm.ts` + delete `61` dupes from `evals.jsonl` (`9,223 → 9,162`); add test in `hf-open-llm.test.ts` (`0`-diff replay) |
| `W1-13` | `evals` + `sources` + `paper-evals.ts` (`Flag #3`) | `eval-paper-openai-gpt-3-175b-mmlu` cites `src-arxiv-2005-14165` (Brown) instead of Hendrycks et al. MMLU | Live-fetch `https://arxiv.org/abs/2009.03300` → `.cache/raw/arxiv-api/<date>/` | Add `src-arxiv-2009-03300` (`metadata_only` + SHA-256) to `sources.jsonl`; set `sourceIdOverride` in `paper-evals.ts:68-76`; update `evals.jsonl` (`0`-diff replay) |
| `W1-14` | `compute` + `paper-evals.ts` (`Flag #1`) | `comp-epoch-openai-gpt-3-175b` stores `0.238T` (Epoch CSV subset) vs. Brown et al. Table 2.2 `0.300T` | Existing `src-arxiv-2005-14165` (`Brown et al. 2020`, `3.14e23` FLOP exact) | Keep `comp-epoch-openai-gpt-3-175b` untouched (`epoch-models` `0`-diff); append `comp-paper-openai-gpt-3-175b` (`0.300T`) in `paper-evals.ts` + `compute.jsonl` (`566 → 567`) |
| `W1-15` | `usage_evidence` (`Flag #10`) | `ue-e2-openai-o1-o3-rlvr` cites `src-e2-wave3-computer-use-ide-disclosures-2024-2026` | Existing `src-system-card-openai-o1-2024` in `sources.jsonl` | Update `source_id_citation` in `data/corpora/usage-evidence.jsonl` (keep `96` rows, `inventory:ring1b` `0`-gap) |
| `W1-16` | `evals` + `epoch-benchmarks.ts` / `aliases.yaml` (`Flag #11b`) | `obs-epoch-osworld-verified-v1-qwen2-5-vl-72b-instruct` attached to text-only `alibaba-qwen/qwen-2.5-72b` | Existing Tier-2 `alibaba-qwen/qwen2.5-vl-72b-instruct` (`harness_name: qwen2.5-vl-72b-instruct (100 steps)`) | Fix mapping in `epoch-benchmarks.ts` / `aliases.yaml` + re-point row in `evals.jsonl` (`0`-diff replay) |
| `W1-17` | `sources` (`Flag #12`) | `src-hf-card-deepseek-deepseek-v3` lists `Custom-Open-Weights` vs. `models.yaml` `DeepSeek-Model-License` | `data/registries/models.yaml` (`L1_open_weights_restricted`) | Update `license_spdx` to `'DeepSeek-Model-License'` in `sources.jsonl` + preserve across `hf-cards`/`model-cards` replay |
| `W1-18` | `models.yaml` + `evals` + `arc-prize.ts` / `aliases.yaml` (`Flag #13`) | `deepseek/deepseek-r1` (`671B`) has `consumer_hw_runnable_date: "2025-01-25"`; `obs-arc-v{1,2}-deepseek-r1-0528-openrouter` attached to base `r1` | Existing Tier-2 `deepseek/deepseek-r1-may-2025` (`release_date: 2025-05-28`) | Set `consumer_hw_runnable_date: null` in `models.yaml`; map `deepseek-r1-0528-openrouter` → `deepseek/deepseek-r1-may-2025` in `arc-prize.ts` + `aliases.yaml`; re-point `2` rows in `evals.jsonl` (`0`-diff replay) |
| `W1-19` | `models.yaml` (`Flag #15a`) | `anthropic/claude-4-sonnet` `name` reads `"Claude 4 (Sonnet / Opus Family)"` while rows measure Sonnet 4 only | Live SQLite (`92`/`35`/`11` rows) | Rename to `"Claude Sonnet 4"` in `models.yaml` |
| `W1-20` | `milestones.jsonl` (`4` Phase 3 + `+20` Phase 4) | `0` Phase 4 Ring 2/4 milestones (`35` total; `infrastructure=1`); `4/35` Phase 3 rows have `linked_entity_ids: []` | Existing verified `P4.05`–`P4.32` `source_id`s in `sources.jsonl` | Backfill `4` Phase 3 `linked_entity_ids` + append `20` Phase 4 turning points (`35 → 55`, `'infrastructure' \| 'policy_legal'`, `0` empty `linked_entity_ids`) |
| `W1-21` | `blockers.yaml` (`2/13` uncited) | `blk/static-data-exhaustion` & `blk/continual-online-learning` have `source_ids: []` | Existing verified `sources.jsonl` IDs (Common Crawl, DPI, Cloudflare Radar, Stack Overflow, Epoch, Shumailov/Gerstgrasser, Chinchilla/Transformer) | Populate `source_ids` on both blockers (`13/13 = 100%` grounded; `blockers === 13` preserved) |
| `W1-22` | `orgs.yaml` (`258 → ~275`) | `4` real orgs missing `founded_year`, `ai-xpv-platform` missing `official_urls`, `palantir`/`cipher-mining` missing `sec_cik`, `~17` evaluator/regulator orgs absent | Live `data.sec.gov` verification for CIKs + Apollo PR URL in `sources.jsonl:1479` + official domains | Backfill `founded_year` (`1636`/`1746`/`1789`/`1789`), `official_urls`, verified CIKs (`0001321655`, `0001819989` — verify live!), append `~17` real orgs (leave `4` `other-*` synthetic buckets honest) |
| `W1-23` | `real_world_rcts` + `metr.ts` (`4/47` legacy METR) | `4` legacy METR rows have `null` on all `8` `P4.24` metadata columns | `packages/pipeline/src/adapters/metr.ts:776-836` + cached `arXiv:2507.09089` / METR blog updates | Populate all `8` fields identically in `metr.ts` AND `real-world-rcts.jsonl` (`47/47 = 100%`, `0`-diff `metr-horizon` replay) |
| `W1-24` | `security_audits` (`23/181` null `evaluator_org_id`) | `23` rows lack `evaluator_org_id` (most map cleanly to real orgs in `W1-22`) | Existing + newly added orgs in `orgs.yaml` | Link `16–19/23` rows (`cloudflare`, `uiuc`, `rutgers-university`, `columbia-university`, `penn-state`, `chinese-academy-of-sciences`, `us-doj`, `coalition-cyber`, `marsh`, `munich-re`, `arcadia-impact`); leave `ai-research` self-syntheses & multi-author papers honestly `null`; lock `181` rows |
| `W1-25` | `policy_social_events` (Phase 4 empty `linked_org_ids`) | `11` Phase 4 `infrastructure_non_ip` rows + `1` `labor_agreement` row have `linked_org_ids: []` | Newly added/existing orgs (`prc-mofcom`, `pjm-interconnection`, `ireland-cru`, `city-of-amsterdam`, `netherlands-gov`, `city-of-tucson`, `european-commission`, `us-white-house`) | Populate `linked_org_ids` on all `11` Phase 4 `infrastructure_non_ip` rows (+ check `pse-us-afm-v-umg-wmg-ai-royalties-2026`); leave `copyright_ruling` Ring 1B untouched; lock `185` rows (`46/33/21/10/36`) |
| `W1-26` | **Preserved Flags (`#4, #5, #7, #8, #9, #14, #15b`) & Flag `#6`** | Structural conventions, upstream splits, absent snapshots, or Wave 2 scope | Verified live in SQLite & raw cache | Document only; defer `#6` (`src-arxiv-2402-00838`, `src-arxiv-2407-21783` `local_path: null`) to Wave 2 |
| `W1-27` | **Honest Upstream-Null Ledger** (`6` tables) + **Phase 5 Deferrals** | `corporate_financials` (`4` NVDA CapEx/FCF + `10` ORCL/ASML leases), `equity_valuations` (`forward_pe` `100%`, `ASML`/`TSM` Q TTM, `AMZN 22-Q4`, `GOOGL 21-Q4`), `chip_supply` (`3` TDP + `22` cost), `data_centers` (`101` `announced_date`/`grid_queue_wait_years`, `91` water), `structured_financing_deals` (`oracle` lessor, `2` 2000 controls), `forecasts` (`3` Metaculus IQRs), `claim-tesla-optimus-20k-week`, `3/19` robotics SPOFs | Confirmed genuinely absent in raw cache / SEC XBRL / Epoch CSV | **DO NOT IMPUTE / BYPASS**. Preserve honestly as `null` for Wave 4 5-state epistemic inventory & Phase 5 |

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — Pipeline Adapters & Unit Tests (`packages/pipeline`)
- **`packages/pipeline/src/adapters/hf-open-llm.ts`**: In `existingEeeHfV2Keys` (`lines 157-171`), also register `'${row.model_id}::bench/math-level-5'` whenever a `src-evaleval-*` `hf-open-llm-v2` row carries `benchmark_id === 'bench/math' && benchmark_version === 'level-5'`.
- **`packages/pipeline/src/adapters/paper-evals.ts`**:
  - Add `sourceIdOverride: 'src-arxiv-2009-03300'` on `eval-paper-openai-gpt-3-175b-mmlu` (`lines 68-76`).
  - Append `comp-paper-openai-gpt-3-175b` (`0.300T` tokens, `3.14e23` FLOPs, `src-arxiv-2005-14165`, `disclosed_exact`) alongside `OLMo-7B` inside `computeRecords`.
- **`packages/pipeline/src/adapters/metr.ts`**: Populate all `8` `P4.24` additive fields (`domain_pillar`, `study_design`, `novelty_tier`, `control_baseline`, `outcome_metric`, `tool_or_model_evaluated`, `physical_or_clinical_verified`, `evidence_tier`) on all `4` `realWorldRcts` entries (`lines 776-836`). Confirm `RealWorldImpactStudyInput` accepts all `8` fields cleanly and `0`-diff replay passes.
- **`packages/pipeline/src/adapters/arc-prize.ts`**: Add explicit override mapping `deepseek-r1-0528-openrouter` → `deepseek/deepseek-r1-may-2025` (verifying canonical alias key format) so `0`-diff replay matches updated `evals.jsonl`.
- **`packages/pipeline/src/adapters/epoch-benchmarks.ts`**: Inspect alias lookup order for `qwen2.5-vl-72b-instruct` (`OSWorld`) and fix resolution to `alibaba-qwen/qwen2.5-vl-72b-instruct` (preserving `0`-diff across all other `4,116` Epoch benchmark rows).
- **Tests**: Add targeted regression tests in `packages/pipeline/test/{hf-open-llm,paper-evals,metr,arc-prize}.test.ts` (note: update `hf-open-llm.test.ts:117` only if its fixture exercises the duplicate-suppression rule — keep fixture verifying unique `bench/math-level-5` still ingests while EEE-mirrored duplicates are suppressed!).

### Component 2 — Registries (`data/registries/*.yaml` — Preserve All YAML Comments!)
- **`data/registries/orgs.yaml`**: Backfill `founded_year` (`harvard-university`, `princeton`, `us-congress`, `us-state-dept`), `official_urls` (`ai-xpv-platform`), live-verified `sec_cik` (`palantir`, `cipher-mining`), and append `~17` canonical evaluator/regulator orgs.
- **`data/registries/blockers.yaml`**: Add verified canonical `source_ids` to `blk/static-data-exhaustion` & `blk/continual-online-learning` (`13/13` cited).
- **`data/registries/models.yaml`**: Update `deepseek/deepseek-r1` (`consumer_hw_runnable_date: null`) and `anthropic/claude-4-sonnet` (`name: "Claude Sonnet 4"`).
- **`data/registries/aliases.yaml`**: Ensure exact alias parity for `qwen2.5-vl-72b-instruct` (Epoch) and `deepseek-r1-0528-openrouter` (ARC Prize) without disturbing existing Ring 1A aliases.

### Component 3 — Canonical Observations, Corpora, Macro & Audits (`data/`)
- **`data/observations/sources.jsonl`**: Fix bash-`$` titles on lines `1349–1350` verbatim from cached USGS PDFs; append `src-arxiv-2009-03300` (live-fetched SHA-256, `metadata_only`, prefix disjoint from `ring1b-cards.ts`); update `src-hf-card-deepseek-deepseek-v3` `license_spdx` to `'DeepSeek-Model-License'` (verify `hf-cards`/`model-cards` `0`-diff replay!).
- **`data/observations/evals.jsonl`**: Remove `61` exact duplicate `hf-open-llm-v2` `bench/math-level-5` rows (`9,223 → 9,162`); update `source_id` on `eval-paper-openai-gpt-3-175b-mmlu`; re-point `obs-epoch-osworld-verified-v1-qwen2-5-vl-72b-instruct` and `obs-arc-v{1,2}-deepseek-r1-0528-openrouter`.
- **`data/observations/compute.jsonl`**: Append `comp-paper-openai-gpt-3-175b` (`0.300T`, `566 → 567`).
- **`data/observations/milestones.jsonl`**: Backfill `linked_entity_ids` on `4` empty Phase 3 rows + append `20` Phase 4 Ring 2 & Ring 4 milestones (`35 → 55`, strictly `'infrastructure' | 'policy_legal'`, reusing existing verified `source_id`s).
- **`data/observations/real-world-rcts.jsonl`**: Populate all `8` `P4.24` additive fields on the `4` legacy METR rows identically to `metr.ts` (`47/47 = 100%`).
- **`data/corpora/usage-evidence.jsonl`**: Update `ue-e2-openai-o1-o3-rlvr` `source_id_citation` → `src-system-card-openai-o1-2024` (`96` rows unchanged).
- **`data/macro/policy-social-events.jsonl`**: Repair bash-`$` corruptions on lines `50`, `53`, `57` verbatim from cached USGS PDFs; backfill `linked_org_ids` on all `11` empty Phase 4 `infrastructure_non_ip` rows (+ check `labor_agreement`).
- **`data/audits/security-audits.jsonl`**: Repair bash-`$` corruptions on lines `52`, `55`, `69`, `70`, `71`, `81` verbatim from cached primary papers; backfill `evaluator_org_id` on `16–19/23` null rows (`181` total preserved).

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Zero-Corruption Regex Sweep (`0` Hits Required)**:
   - Re-run the bash-`$` corruption regex across ALL `data/**/*.{jsonl,yaml,yml}` → assert **`0` genuine stripped-dollar hits** (`providers.yaml:470` `.10=Oct` excluded explicitly).
2. **Live SQLite Verification Queries (after `bun run build:db`)**:
   - `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
   - Duplicate `MATH Level-5`: `SELECT COUNT(*) FROM evals e1 JOIN evals e2 ON e1.model_id = e2.model_id AND e1.benchmark_id = 'bench/math' AND e1.benchmark_version = 'level-5' AND e2.benchmark_id = 'bench/math-level-5';` → **`0`**.
   - Milestones: `SELECT COUNT(*) AS total, SUM(CASE WHEN linked_entity_ids = '[]' THEN 1 ELSE 0 END) AS empty_links FROM milestones;` → **`55 | 0`**.
   - Blockers: `SELECT COUNT(*) AS total, SUM(CASE WHEN source_ids = '[]' THEN 1 ELSE 0 END) AS empty_src FROM blockers;` → **`13 | 0`**.
   - Legacy METR RCTs: `SELECT COUNT(*) AS total, SUM(CASE WHEN domain_pillar IS NULL OR evidence_tier IS NULL THEN 1 ELSE 0 END) AS null_meta FROM real_world_rcts;` → **`47 | 0`**.
   - Security audits: `SELECT security_domain, COUNT(*) AS n, SUM(CASE WHEN evaluator_org_id IS NULL THEN 1 ELSE 0 END) AS null_org FROM security_audits GROUP BY security_domain;` → exact `26/20/13/28/28/30/20/16` (`181` total), `<=7` remaining justified `null_org`.
   - Policy events: `SELECT COUNT(*) FROM policy_social_events WHERE linked_org_ids = '[]' AND category != 'copyright_ruling';` → **`0`** (all `5` locked views exact: `46/33/21/10/36`).
   - Orgs: `SELECT id FROM orgs WHERE (founded_year IS NULL OR official_urls = '[]') AND id NOT LIKE 'other-%';` → **`0` rows**.
3. **Offline Adapter Replay (`0` Diffs & `0` Staged File Drift)**:
   - Run `bun run sync <adapter> --offline --dry-run` for `hf-open-llm`, `paper-evals`, `metr-horizon`, `arc-prize`, `epoch-benchmarks`, `hf-cards`, `model-cards`, `ring1b-cards`, `epoch-datacenters`, `epoch-chipsales`, `sec-edgar`, `equity-cycles`, `gpu-spot-prices`, `energy-grid`, `fred-bls`.
4. **Epistemic Inventory Regression & Analytical CLI Smoke Checks**:
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`** (`1,199` models).
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,306`**.
   - Re-run `bun run analyze:rcts`, `bun run analyze:cyber`, `bun run analyze:agentic`, `bun run analyze:weights`, `bun run analyze:ring1a`, `bun run score-forecasts` to confirm zero numerical breakage.
5. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-4): convergence wave 1 — Forensic Gap Scan & Deep Data / Entity Expansion" --branch auto/phases-4-8 --mode implement --unit phase_4_convergence_w1 --json`.
   - Advance `stage` → `CONVERGENCE_W2` + `append_history` (`action: "convergence_w1"`, `step_or_round: "W1"`) via `bun run runner:set-state`.
