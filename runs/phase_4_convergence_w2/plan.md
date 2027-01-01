# Implementation Plan — Phase 4 Convergence Wave 2 (`phase_4_convergence_w2`: 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local `.md` Cards/Digests)

## Goal Description
Execute **Phase 4 Convergence Wave 2** inside `/Users/nikdelvin/Projects/ai-research` following `TICK_PROMPT.md` Branch D2 — building `phase4-cards.ts` (mirroring `ring1b-cards.ts` rigor) to achieve **`1,828 / 1,828` (`100.0%`) global local `.md` source coverage**, **`0 / 1,828` Grade-D bare-root URLs**, **`0` unlinked or `<200B` digests (`V10`)**, honest cryptographic SHA-256 verification across all `41` `null`-SHA targets (**zero synthetic SHAs, zero WAF/CAPTCHA/paywall bypass**), OpenAlex CC0 citation tracking across all **`98`** machine-queryable arXiv/DOI/PMID scholarly works (`paper` + `rct_study`), central `preserveCanonicalSourceEnrichments()` hardening in `staging.ts`, and **`0` data diffs + `0` staged file drift** on `--offline --dry-run` across **`20` adapters**.

Scope summary:
1. Mirror **`7` unique, live `HTTP 200`-verified permissive raw Markdown READMEs** verbatim under `content/sources/open-cards/` (`261 → 268`, Pass `4a` disk-SHA parity).
2. Generate **`640` grounded, metadata-only analytical digests** under `content/sources/digests/` (`920 → 1,560`, `>= 200B`, `Total Linked Rows >= 1`, indexing all `26` referencing canonical tables; `268 + 1,560 = 1,828 = 100.0%`).
3. Upgrade all **`7 / 7` Grade-D bare-root URLs** repo-wide across `phase4-cards.ts`, `terminal-bench.ts`, `enrichment-registry.ts`, `data/observations/sources.jsonl`, and the `2` existing enriched digests (`0 / 1,828` bare-root URLs).
4. Link all **`19` previously unlinked `null`-local sources** without altering locked row counts (`blk/static-data-exhaustion` in `blockers.yaml`: `13` rows unchanged; `18` Phase 4 sources across their exact owning `synthesis_findings.source_ids`: `67` rows unchanged).
5. Protect the `3` `gpu-spot-prices.ts` composite SHAs + `603` `.cache/raw/`-verified SHAs; skip Phase 5 YouTube video `src-tesla-optimus-20k-week-2026`; politely probe `40` documentary `null`-SHA URLs (`maxRetries: 0`, `isChallengeHtml()` guarded); query OpenAlex CC0 for all `98` arXiv/DOI/PMID scholarly works.
6. Register `phase4CardsAdapter` (`41 → 42`), add `'phase4-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` & `DEFAULT_PROVIDER_LIMITS`, and fix both latent clobber bugs in `preserveCanonicalSourceEnrichments()`.

---

## Locked Decisions From `grill.md`
- **`P4-W2-Q1` (Target Scope)**: Close ALL `647` remaining non-Phase-3 `local_path: null` rows (plus the `2` Grade-D bare-root enriched URLs) → **`1,828 / 1,828` (`100.0%`) local `.md` coverage**, strictly preserving all `116` Phase 3 (`computePhase3SourceIds()`) and `1,065` pre-existing Phase 2 local `.md` artifacts. Export both `computePhase4SourceIds()` (`652` canonical Phase 4 sources for Wave 4's `phase4-inventory.ts`) and `computePhase4CardsTargetIds()`.
- **`P4-W2-Q2` (Open-Cards vs. Digests Boundary)**: Mirror strictly `7` 1:1 permissive raw Markdown READMEs verbatim under `content/sources/open-cards/` (`261 → 268`, Pass `4a` exact disk SHA-256 parity); generate original metadata-only digests under `content/sources/digests/` for all remaining `640` targets (`920 → 1,560`, zero copied copyrighted prose, explicitly tagged ``generated deterministically by `phase4-cards` ``).
- **`P4-W2-Q3` (Bare-Root URLs & `19` Unlinked Sources)**: Upgrade all `7 / 7` bare-root URLs across `phase4-cards.ts`, `terminal-bench.ts`, `enrichment-registry.ts`, `sources.jsonl`, and `2` existing enriched digests (`0 / 1,828` bare-root, `V09`); link `src-arxiv-2305-16264` in `blockers.yaml` + `18` Phase 4 sources in owning `synthesis_findings.source_ids` (locked counts `13`/`67` unchanged); index all `26` referencing canonical tables (`V10`).
- **`P4-W2-Q4` (SHA-256 Honesty & `98` OpenAlex Lookups)**: Protect `3` `gpu-spot-prices.ts` composite SHAs (`PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS`) + `603` cached SHAs; skip YouTube video `src-tesla-optimus-20k-week-2026` (`PHASE4_SKIP_LIVE_FETCH_IDS`); run one polite `maxRetries: 0`, `isChallengeHtml()`-guarded live probe on `40` documentary `null`-SHA URLs (honest `null` on WAF/403/404/challenge); query OpenAlex CC0 for all `98` arXiv/DOI/PMID scholarly works (`paper` + `rct_study`).
- **`P4-W2-Q5` (Non-Clobber Hardening & Replay Gate)**: Register `phase4CardsAdapter` in `ADAPTER_REGISTRY` (`41 → 42`), add `'phase4-cards'` to `SOURCE_ENRICHMENT_ADAPTERS` & `DEFAULT_PROVIDER_LIMITS`, fix `storage_mode` (`full_markdown_snapshot`) and non-root `canonical_url` preservation bugs in `packages/pipeline/src/staging.ts`, add unit tests in `phase4-cards.test.ts`, and verify `0`-diff / `0`-file-drift offline replay across `20` adapters.

---

## Guardrails, Locked Test Counts & Wave 2→4 Scope Boundary
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**: Permissive SPDX allowlist (`PERMISSIVE_SNAPSHOT_LICENSES` in `packages/schema/src/common.ts`) strictly required for `full_markdown_snapshot` open-cards (`Pass 4a`); non-snapshot digests strictly under `content/sources/digests/` (`Pass 4a.2`, `Pass 4r`, `>= 120B` validator / `>= 200B` `V10` bar); zero copied copyrighted prose; zero synthetic/repeated-char SHAs; zero CAPTCHA/Cloudflare/WAF/paywall bypass (honest `content_sha256: null`); YAML comment preservation in `data/registries/blockers.yaml`.
- **Exact Locked Table / Test Counts Verified Read-Only (DO NOT BREAK)**:
  - `DATASET_MANIFEST.length === 55` · `viewsWritten.length === 49` (`48` SQL views / `49` JSON exports)
  - `sources === 1,828` (row count unchanged; `local_path IS NULL`: `647 → 0`; `open-cards`: `261 → 268`; `digests`: `920 → 1,560`)
  - `models + models_tier2 === 1,199` · `inventory:models` `unfilled_gap === 0 / 17,985` · `inventory:ring1b` `unfilled_gap === 0 / 1,306`
  - `blockers === 13` · `regimes === 5` · `cross_ring_mechanisms === 6` · `historical_bubbles === 8` · `synthesis_findings === 67`
  - `security_audits === 181` · `policy_social_events === 185` · `real_world_rcts === 47` · `forecasts === 56` · `claim_audits === 39` · `milestones === 55`
  - `supply_chokepoints === 19` · `corporate_financials === 121` · `data_centers === 101` · `chip_supply === 277` · `equity_valuations === 1,887` · `structured_financing_deals === 52`
- **Prefix Isolation vs. `ring1b-cards.ts`**: None of the `19` newly linked sources match `ring1b-cards.ts`'s `prefixRe`, nor are any appended to `P3.*` findings; `ring1b-cards` stays locked at `116` sources (`0`-diff offline replay, `inventory:ring1b` `0 / 1,306`).
- **Wave 2 → Wave 3 / Wave 4 Handoffs**:
  - **Wave 3 (`phase_4_convergence_w3`)**: Individual entity dossiers (syncing `content/models/` for W1 model fixes, `content/macro/supply-chain-geopolitical-tensions.md`, and Ring 2/4 dossiers vs. updated SQLite + Wave 2 citation counts/provenance) + analytical suites & `findings.jsonl`/`mechanisms.yaml` cross-check.
  - **Wave 4 (`phase_4_convergence_w4`)**: `packages/cli/src/phase4-inventory.ts` (reusing `computePhase4SourceIds()`!) + `phase4-inventory.test.ts` locking `unfilled_gap === 0` + permanent `validator.ts` Pass `4ag` (anti-shell-`$`-corruption + Phase 4 provenance invariants) + FAIR `0.4.0-phase4` & `ROADMAP.md` Dashboard sync.

---

## Sources Provenance Inventory Tables (Live Pre-Scan Baseline)

### Table A — Global & Phase 4 Source Partition (`sources.jsonl`: `1,828` Rows)
| Segment | Count | Local `.md` Status | Notes |
| :--- | ---: | :--- | :--- |
| **Total `sources.jsonl`** | `1,828` | `1,181` local / `647` `null` | `0` missing files, `0` orphans, `0` non-HTTPS, `0` repeated-char SHAs, `0` slug collisions |
| Phase 3 (`computePhase3SourceIds()`) | `116` | `116` local (`0` `null`) | Strictly untouched (`ring1b-cards` owner) |
| Pre-existing Phase 2 (`model-cards` / `hf-cards` / `arxiv`) | `1,065` | `1,065` local (`0` `null`) | Strictly untouched (except `2` bare-root URL upgrades in Table B) |
| Existing `open-cards/` | `261` | `261` verbatim `.md` | `261 → 268` after Wave 2 (`+7` in Table C) |
| Existing `digests/` | `920` | `920` digest `.md` | `0` `<200B`, `0` `Total Linked Rows: 0`; `920 → 1,560` after Wave 2 (`+640`) |
| **`null`-local: Phase 4-only** | `550` | `null` → target | Full Ring 2 & Ring 4 primary-source pool |
| **`null`-local: Shared Phase 2 / Phase 4** | `49` | `null` → target | Datasets/papers referenced in both rings (e.g., `evaleval`, `metr`, `tbench`, `osworld`) |
| **`null`-local: Phase 2-only** | `29` | `null` → target | `11` `litellm`, `2` `lmarena`, `tbench-3.0`, `4` `livebench`, `6` `src-arxiv-*`, `2` `hf-open-llm`, `2` `stanford-helm`, `src-arxiv-2009-03300` |
| **`null`-local: Unlinked (0 FK refs)** | `19` | `null` → link + target | `1` Phase 2 (`src-arxiv-2305-16264`) + `18` Phase 4 (exact map in Table F) |
| **`null`-local` SHA status** | `647` | `603` cached / `3` composite / `41` `null` | All `603` match real `.cache/raw/` SHA-256s; `3` & `41` detailed in Table D |
| **Phase 4 canonical universe (`computePhase4SourceIds()`)** | `652` | `57` already local (`30` shared w/ P3) + `595` `null` | `634` currently referenced + `18` newly linked Phase 4 |

### Table B — All `7 / 7` Grade-D Bare-Root URL Upgrades (`pathname === '/'` → Live `HTTP 200`-Verified Paths)
| `source_id` | Old Bare-Root URL | Upgraded Non-Root URL (Live `HTTP 200` Verified) | Owning Files to Sync |
| :--- | :--- | :--- | :--- |
| `src-tbench-2-0-2026-12-24` | `https://www.tbench.ai/?version=2.0` | `https://www.tbench.ai/leaderboard/terminal-bench/2.0` | `phase4-cards.ts`, `terminal-bench.ts`, `sources.jsonl` |
| `src-tbench-2-1-2026-12-24` | `https://www.tbench.ai/?version=2.1` | `https://www.tbench.ai/leaderboard/terminal-bench/2.1` | `phase4-cards.ts`, `terminal-bench.ts`, `sources.jsonl` |
| `src-tbench-3-0-2026-12-24` | `https://www.tbench.ai/?version=3.0` | `https://www.tbench.ai/leaderboard/terminal-bench/3.0` | `phase4-cards.ts`, `terminal-bench.ts`, `sources.jsonl` |
| `src-tbench-4-0-2026-12-24` | `https://www.tbench.ai/?version=4.0` | `https://www.tbench.ai/leaderboard/terminal-bench/4.0` | `phase4-cards.ts`, `terminal-bench.ts`, `sources.jsonl` |
| `src-tbench-4-1-2026-12-24` | `https://www.tbench.ai/?version=4.1` | `https://www.tbench.ai/leaderboard/terminal-bench/4.1` | `phase4-cards.ts`, `terminal-bench.ts`, `sources.jsonl` |
| `src-enriched-other-industry-aion-2-0` | `https://www.aionlabs.ai/` | `https://www.aionlabs.ai/models/` | `phase4-cards.ts`, `enrichment-registry.ts`, `sources.jsonl`, `content/sources/digests/enriched-other-industry-aion-2-0.md` |
| `src-enriched-other-industry-extract` | `https://docs.scaledown.ai/` | `https://docs.scaledown.ai/introduction` | `phase4-cards.ts`, `enrichment-registry.ts`, `sources.jsonl`, `content/sources/digests/enriched-other-industry-extract.md` |

*(Note: `https://www.tbench.ai/leaderboard/terminal-bench/<v>` returns HTTP `200` after server redirect to `?version=<v>` — preserving the exact canonical non-root URL path already used in `epoch-benchmarks.test.ts:101` and `.cache/raw/terminal-bench/2026-12-24/tbench-2-0-3797e026.json`. Do not mutate `terminal-bench.test.ts`'s synthetic fixture unless needed.)*

### Table C — All `7` Permissive Verbatim Open-Card Mirrors (`content/sources/open-cards/<slug>.md`, Pass `4a` Disk-SHA Parity)
| `source_id` | SPDX License | Live `HTTP 200` Raw Markdown URL | Target Local Path |
| :--- | :--- | :--- | :--- |
| `src-align-uk-aisi-control-arena-github` | `MIT` | `https://raw.githubusercontent.com/UKGovernmentBEIS/control-arena/main/README.md` | `content/sources/open-cards/align-uk-aisi-control-arena-github.md` |
| `src-paperbench-leaderboard-2026-12-24` | `MIT` | `https://raw.githubusercontent.com/openai/frontier-evals/main/project/paperbench/README.md` | `content/sources/open-cards/paperbench-leaderboard-2026-12-24.md` |
| `src-mle-bench-leaderboard-2026-12-24` | `MIT` | `https://raw.githubusercontent.com/openai/mle-bench/main/README.md` | `content/sources/open-cards/mle-bench-leaderboard-2026-12-24.md` |
| `src-evaleval-eee-warehouse-2026-12-24` | `CC-BY-4.0` | `https://huggingface.co/datasets/evaleval/card_backend/raw/main/README.md` | `content/sources/open-cards/evaleval-eee-warehouse-2026-12-24.md` |
| `src-browsergym-leaderboard-2026-12-24` | `Apache-2.0` | `https://huggingface.co/spaces/ServiceNow/browsergym-leaderboard/raw/main/README.md` | `content/sources/open-cards/browsergym-leaderboard-2026-12-24.md` |
| `src-hf-open-llm-v2-2026-12-25` | `ODC-BY-1.0` | `https://huggingface.co/datasets/open-llm-leaderboard/contents/raw/main/README.md` | `content/sources/open-cards/hf-open-llm-v2-2026-12-25.md` |
| `src-hf-open-llm-v1-2026-12-25` | `ODC-BY-1.0` | `https://huggingface.co/datasets/open-llm-leaderboard-old/contents/raw/main/README.md` | `content/sources/open-cards/hf-open-llm-v1-2026-12-25.md` |

### Table D — `3` Multi-File Composite SHAs & All `41` `content_sha256: null` Live-Verification Targets
- **`PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS` (`3` IDs — deterministic composite hashes in `gpu-spot-prices.ts`, never overwrite)**:
  1. `src-vast-ai-gpu-spot-2026` (`gpu-spot-prices.ts:1039`)
  2. `src-silicon-data-gpu-indices-2026` (`gpu-spot-prices.ts:1211`)
  3. `src-vantage-aws-ec2-gpu-prices-2026` (`gpu-spot-prices.ts:1424`)
- **`PHASE4_SKIP_LIVE_FETCH_IDS` (`1` ID — YouTube video stream, Phase 5 deferred, keep honest `null`)**:
  1. `src-tesla-optimus-20k-week-2026` (`https://www.youtube.com/watch?v=-WLDlulHV-4`)
- **`40` Documentary `content_sha256: null` Live-Probe Targets** (single polite `maxRetries: 0`, `timeoutMs: 12_000`, `isChallengeHtml()` + HTTP `200` guard; **record real SHA-256 on reachable `200`, keep honest `null` on WAF/403/404/challenge**):
  - SPOF / Industry / Media (`14`): `src-trumpf-euv-lithography-fy2025-26`, `src-bloomberg-asml-remote-disable-2024`, `src-reuters-china-euv-prototype-2025`, `src-ajinomoto-aft-merger-2026`, `src-samsung-q3-2026-results`, `src-amkor-tsmc-arizona-packaging-2026`, `src-counterpoint-dram-hbm-share-2026`, `src-schneider-motivair-acquisition-2025`, `src-innolight-corporate-profile-2026`, `src-codelco-annual-report-2025`, `src-air-liquide-fy2025-results`, `src-unctad-review-maritime-transport-2025`, `src-asml-match-act-statement-2026`, `src-meti-sme-23-controls-2023`
  - Grid / Zoning / Utilities (`7`): `src-ferc-nerc-uri-2021`, `src-ercot-peak-2026-batch-zero`, `src-loudoun-dc-standards-2026`, `src-atlanta-beltline-ban-2024`, `src-pwc-digital-gateway-2026`, `src-wi-dnr-data-center-oversight-2026`, `src-va-jlarc-rpt598-2024`
  - Finance / Antitrust / Acquihire (`8`): `src-naic-cmb-private-credit-2026`, `src-ftc-6b-ai-inquiry-launch-2024`, `src-ftc-doj-ec-cma-joint-2024`, `src-ftc-hsr-final-rule-2024`, `src-ftc-6b-ai-partnerships-report-2025`, `src-ftc-doj-reverse-acquihire-policy-2026`, `src-warren-wyden-blumenthal-acquihire-letter-2026`, `src-adept-update-blog-2024`
  - EU / Security / Bio / Military / CBO (`11`): `src-cyber-eu-nis2-2022-2555`, `src-cyber-eu-dora-2022-2554`, `src-cyber-eu-cra-2024-2847`, `src-weight-rand-rra2849-1-2024`, `src-weight-doj-linwei-ding-2026`, `src-cbrn-rand-rra2977-2-2024`, `src-cbrn-nti-ibbis-launch-2024`, `src-idmil-ftc-sentinel-2025-data`, `src-idmil-dodd-3000-09-2023`, `src-idmil-us-pol-decl-mil-ai-2023`, `src-fcst-cbo-outlook-2026-direct`

### Table E — All `98` OpenAlex CC0 Scholarly Citation Targets (`citation_count === null`)
- **URL Resolver (`extractScholarlyLookupKey()`)**:
  - `arxiv:<id>` → `https://api.openalex.org/works/https://doi.org/10.48550/arXiv.<id>?select=cited_by_count,counts_by_year,publication_year`
  - `doi:<doi>` → `https://api.openalex.org/works/https://doi.org/<encodeURIComponent(doi)>?select=cited_by_count,counts_by_year,publication_year` *(decode existing `%3C`/`%3E` first so we never double-encode!)*
  - `pmid:<pmid>` → `https://api.openalex.org/works/pmid:<pmid>?select=cited_by_count,counts_by_year,publication_year`
- **Exact Breakdown (`89 + 5 + 3 + 1 = 98`)**:
  - **`5` arXiv `rct_study`**: `src-rct-paradis-2024-google-swe` (`2410.12944`), `src-rct-tu-2024-amie-osce` (`2401.05654`), `src-cyber-rct-sandoval-2023-lost-at-c` (`2208.09727`), `src-cyber-rct-bono-2024-copilot-it-admin` (`2411.01067`), `src-cyber-rct-bono-2025-phishing-triage` (`2511.13860`)
  - **`3` DOIs**: `src-white-1929-crash-jep-1990` (`10.1257/jep.4.2.67`), `src-fcst-brier-1950-mwr` (`10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2`), `src-fcst-murphy-1973-jam` (`10.1175/1520-0450(1973)012<0595:ANVPOT>2.0.CO;2`)
  - **`1` PMID**: `src-cbrn-pubmed-wittmann-2025` (`pmid:41037625`)
  - **`89` arXiv `paper`**: `src-windows-agent-arena-2024`, `src-kernelbench-arxiv-2502-10517v1`, `src-arxiv-2503-19786`, `src-arxiv-2507-20534`, `src-arxiv-2508-10925`, `src-arxiv-2009-03300`, `src-arxiv-2411-04872-frontiermath`, `src-arxiv-2504-00906-agents2`, `src-rct-peng-2023-copilot-lab`, `src-rct-perry-2023-insecure-code`, `src-rct-dahl-2024-legal-hallucinations`, `src-rct-magesh-2025-legal-rag`, `src-rct-martin-2024-contract-review`, `src-rct-xu-2024-theagentcompany`, `src-discovery-starace-2025-paperbench`, `src-discovery-novikov-2025-alphaevolve`, `src-cyber-arxiv-*` (`6`), `src-cyber-rct-pearce-2022-copilot-security` (`1`), `src-agentic-*` (`16`), `src-weight-arxiv-*` (`17`), `src-cbrn-arxiv-*` (`5`), `src-align-arxiv-*` (`21`), `src-idmil-arxiv-*` (`7`)
- **`9` Non-arXiv / Non-DOI / Non-PMID Papers & RCTs** (leave honestly `null` unless indexed later): `src-metr-oss-dev-rct-update-2026-02`, `src-metr-fixed-research-task-pilot-2026-11`, `src-fed-feds-2009-36-abcp`, `src-david-dynamo-computer-1990`, `src-weight-rand-rra2849-1-2024`, `src-cbrn-rand-rra2977-2-2024`, `src-idmil-nistir-8292-morph`, `src-idmil-csis-ukraine-autonomous-warfare`, `src-idmil-csis-russia-sovereign-drone`.

### Table F — All `19` Previously Unlinked `null`-Local Sources → Exact Canonical FK Linkage Map (`V10`)
| `source_id` | Target File | Target Canonical Record ID (`source_ids` array) |
| :--- | :--- | :--- |
| `src-arxiv-2305-16264` | `data/registries/blockers.yaml` | `blk/static-data-exhaustion` |
| `src-wiki-texas-power-crisis-2021` | `data/synthesis/findings.jsonl` | `find-spof-engineering-defense-vs-tail-geometry-and-indirect-water-asymmetry-2026` |
| `src-wiki-nankai-megathrust` | `data/synthesis/findings.jsonl` | `find-spof-engineering-defense-vs-tail-geometry-and-indirect-water-asymmetry-2026` |
| `src-bis-qr-2026-03` | `data/synthesis/findings.jsonl` | `find-private-credit-insurer-contagion-hybrid-2001-vs-2008-test-2026` |
| `src-naic-cmb-private-credit-2026` | `data/synthesis/findings.jsonl` | `find-private-credit-insurer-contagion-hybrid-2001-vs-2008-test-2026` |
| `src-ftc-doj-ec-cma-joint-2024` | `data/synthesis/findings.jsonl` | `find-governance-forensics-acquihire-goodwill-sbc-buyback-reversal-and-insider-retention-2026` |
| `src-cma-dmcca-initial-plans-2025` | `data/synthesis/findings.jsonl` | `find-governance-forensics-acquihire-goodwill-sbc-buyback-reversal-and-insider-retention-2026` |
| `src-googl-def14a-2026` | `data/synthesis/findings.jsonl` | `find-governance-forensics-acquihire-goodwill-sbc-buyback-reversal-and-insider-retention-2026` |
| `src-iea-electricity-2026-demand` | `data/synthesis/findings.jsonl` | `find-grid-queue-gpu-cycle-mismatch-regional-tariff-divergence-and-dc-load-concentration-2026` |
| `src-cru-ie-leu-news-2025` | `data/synthesis/findings.jsonl` | `find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026` |
| `src-selc-xai-southaven-appeal-2026` | `data/synthesis/findings.jsonl` | `find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026` |
| `src-ceg-10k-fy2025` | `data/synthesis/findings.jsonl` | `find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026` |
| `src-meta-nuclear-66gw-2026` | `data/synthesis/findings.jsonl` | `find-datacenter-zoning-moratoriums-ratepayer-tariffs-nuclear-gas-timeline-split-and-sovereign-pledge-gap-2026` |
| `src-openai-preparedness-framework-v2-2025` | `data/synthesis/findings.jsonl` | `find-frontier-lab-claim-audit-scaffold-cost-inflation-file-drawer-asymmetry-and-holdout-drops-2026` |
| `src-agentic-instruction-hierarchy-2404-13208` | `data/synthesis/findings.jsonl` | `find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026` |
| `src-agentic-openai-operator-system-card-2025` | `data/synthesis/findings.jsonl` | `find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026` |
| `src-agentic-google-model-armor-docs-2026` | `data/synthesis/findings.jsonl` | `find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026` |
| `src-agentic-hf-security-pickle-2026` | `data/synthesis/findings.jsonl` | `find-agentic-lethal-trifecta-constant-count-poisoning-and-supply-chain-fragility-2026` |
| `src-idmil-arxiv-2503-14519-content-arcs` | `data/synthesis/findings.jsonl` | `find-identity-collapse-deepfake-fraud-c2pa-tax-and-autonomous-military-c2-compression-2026` |

### Table G — All `26` Canonical Tables Indexed by `phase4-cards.ts` Digest Renderer
`synthesis_findings`, `blockers`, `cross_ring_mechanisms`, `security_audits`, `policy_social_events`, `supply_chokepoints`, `structured_financing_deals`, `real_world_rcts`, `evals`, `historical_bubbles`, `equity_valuations`, `forecasts`, `claim_audits`, `pricing_perf`, `corporate_financials`, `milestones`, `macro_labor_series`, `models_tier2`, `composites`, `sociology_indicators`, `compute`, `models`, `data_centers`, `chip_supply`, `metascience_tfp`, `key_figures`.

---

## Proposed Changes (Tick 2 Implementation Blueprint)

### Component 1 — New `phase4-cards` Adapter & Unit Tests (`packages/pipeline`)
#### [NEW] `packages/pipeline/src/adapters/phase4-cards.ts`
- Mirror `ring1b-cards.ts` structure cleanly (`isChallengeHtml` and `computeVelocityFromOpenAlex` imported from `ring1b-cards.ts` — zero duplicated helpers).
- Exports: `PHASE4_CARDS_USER_AGENT`, `PHASE4_CANONICAL_URL_UPGRADES` (all `7` Table B upgrades), `PHASE4_VERBATIM_OPEN_CARD_URLS` (all `7` Table C targets), `PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS` (all `3` Table D IDs), `PHASE4_SKIP_LIVE_FETCH_IDS` (`src-tesla-optimus-20k-week-2026`), `extractScholarlyLookupKey()` (handles arXiv, decoded DOI, PMID), `computePhase4SourceIds(rootDir)`, `computePhase4CardsTargetIds(rootDir)`, `renderPhase4DigestMarkdown()`, `createPhase4CardsAdapter()`, `phase4CardsAdapter`.
- Deterministic ownership & offline-replay guarantees:
  - Strictly excludes `computePhase3SourceIds(rootDir)` and any pre-existing `local_path` owned by `model-cards` / `hf-cards` / `arxiv` (only upgrades the `2` Table B enriched URLs when `canonical_url` matches the bare-root URL).
  - Tags generated digests with ``generated deterministically by `phase4-cards` `` so re-runs refresh `phase4-cards`-owned digests cleanly without clobbering any other adapter's files, and produces `0` staged file drift when disk SHA === rendered SHA.
  - Collects real SHA-256 hashes from `.cache/raw/` and `content/sources/`; skips network fetch for verified SHAs, `PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS`, and `PHASE4_SKIP_LIVE_FETCH_IDS`; uses `maxRetries: 0`, `timeoutMs: 12_000` + `isChallengeHtml()` on the `40` `null`-SHA live probes (offline mode gracefully keeps `null` on cache miss).
  - Indexes all `26` Table G canonical tables so every generated digest is `>= 200` bytes with accurate `Total Linked Rows >= 1` (`V10`).

#### [NEW] `packages/pipeline/test/phase4-cards.test.ts`
- Assert all `7` `PHASE4_CANONICAL_URL_UPGRADES` are dedicated non-root HTTPS URLs.
- Assert all `7` `PHASE4_VERBATIM_OPEN_CARD_URLS` target raw `.md` files with permissive SPDX licenses in canonical `sources.jsonl`.
- Test `extractScholarlyLookupKey()` on arXiv `abs`/`html`/`pdf`, percent-encoded DOIs (no double-encoding), Crossref DOI URLs, and PubMed `efetch` XML URLs.
- Assert `computePhase4SourceIds()` returns `>= 640` canonical Phase 4 sources and `computePhase4CardsTargetIds()` is strictly disjoint from `computePhase3SourceIds()`.
- Test `preserveCanonicalSourceEnrichments()` for BOTH regression fixes: (a) `structured_digest_only` + `local_path: null` preserving `full_markdown_snapshot` + `local_path` + `content_sha256`, and (b) bare-root `canonical_url` (`https://www.aionlabs.ai/`) preserving upgraded non-root `prev.canonical_url`.
- Test `renderPhase4DigestMarkdown()` emits `>= 200B`, accurate `Total Linked Rows`, and zero copied copyrighted prose notices.

### Component 2 — Pipeline Registry, Rate Limiter, Staging & Bare-Root Adapter Sync (`packages/pipeline`)
#### [MODIFY] `packages/pipeline/src/index.ts`
- Import `phase4CardsAdapter` from `./adapters/phase4-cards.ts`, add to `ADAPTER_REGISTRY` (`41 → 42`), add `export * from './adapters/phase4-cards.ts'`, and add `'phase4-cards'` to `SOURCE_ENRICHMENT_ADAPTERS`.
#### [MODIFY] `packages/pipeline/src/staging.ts`
- Harden `preserveCanonicalSourceEnrichments()` (`lines 268-307`):
  - In the `else if (next.local_path === null && typeof prev.local_path === 'string')` branch, also preserve `next.storage_mode = prev.storage_mode` whenever `prev.storage_mode === 'full_markdown_snapshot'`.
  - Whenever `typeof next.canonical_url === 'string' && typeof prev.canonical_url === 'string'`, if `next.canonical_url` parses to `pathname === '/'` (or `''`) while `prev.canonical_url` parses to a dedicated non-root path, preserve `next.canonical_url = prev.canonical_url`.
#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add `'phase4-cards': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS`.
#### [MODIFY] `packages/pipeline/src/adapters/terminal-bench.ts`
- Update `TERMINAL_BENCH_HARBOR_SUITES` `canonicalUrl` values (`lines 26, 32, 38, 44, 50`) to `https://www.tbench.ai/leaderboard/terminal-bench/{2.0,2.1,3.0,4.0,4.1}`.
#### [MODIFY] `packages/pipeline/src/adapters/enrichment-registry.ts`
- Update `UPGRADED_PROVENANCE_URLS` (`lines 407-456`): `other-industry/{extract,summarize,toolcall-fast}` → `https://docs.scaledown.ai/introduction`, `other-industry/aion-{2.0,3.0,3.0-mini,3.5,3.5-mini}` → `https://www.aionlabs.ai/models/`.

### Component 3 — Canonical Linkages, Sync Execution & Generated Provenance Artifacts (`data/`, `content/sources/`)
#### [MODIFY] `data/registries/blockers.yaml`
- Append `src-arxiv-2305-16264` to `blk/static-data-exhaustion.source_ids` (preserving all YAML comments and `13` rows).
#### [MODIFY] `data/synthesis/findings.jsonl`
- Append the `18` Phase 4 Table F `source_id`s to their exact owning Phase 4 `synthesis_findings.source_ids` arrays (`67` rows unchanged).
#### [MODIFY] `content/sources/digests/enriched-other-industry-{aion-2-0,extract}.md`
- Update the `Canonical URL` metadata line to match the upgraded Table B non-root URLs.
#### Execute Live Sync & Merge
- Run `bun run sync phase4-cards` (fetches `7` raw `.md` open-cards, `98` OpenAlex CC0 citation records, and `40` polite `null`-SHA probes into `.cache/raw/`).
- Inspect staging report (`staging/<run-id>/report.md`) for schema errors (`0`), conflicts (`0`), real SHA hits vs. honest WAF-403 `null`s, and OpenAlex citation hit rate.
- Merge via `bun run merge <run-id> --apply` → updates `data/observations/sources.jsonl` (`1,828` rows), writes `7` open-cards (`261 → 268`), and writes `640` digests (`920 → 1,560`).

---

## Live Data Inspection & Verification Plan (Tick 2 Stages 3 & 6)

1. **Live SQLite & Filesystem Verification Queries (after `bun run build:db`)**:
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN local_path IS NULL THEN 1 ELSE 0 END) AS null_lp, SUM(CASE WHEN storage_mode='full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards, SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests FROM sources;"` → **`1828 | 0 | 268 | 1560`**.
   - Bare-root URL check across all `1,828` `sources.jsonl` rows (`new URL(canonical_url).pathname === '/'`) → **`0`** (`V09`).
   - Orphan / missing `.md` scan across `content/sources/{open-cards,digests}/` vs. `sources.jsonl` `local_path` → **`0` orphans, `0` missing** (`V06`).
   - Tiny / unlinked digest scan across all `1,560` digests (`byteLength < 200` or `Total Linked Rows: 0`) → **`0`** (`V10`).
   - Synthetic / repeated-char SHA scan → **`0`**, Pass `4a` disk SHA-256 parity across all `268` open-cards → **`100%`**.
   - Print OpenAlex citation fill rate (`citation_count IS NOT NULL` across the `98` targets) and live `null`-SHA resolution tally (`resolved HTTP 200` vs. `honest WAF/403/404 null` + `1` skipped YouTube video).
   - `PRAGMA integrity_check` = `ok` & `PRAGMA foreign_key_check` = `0` rows.
2. **Offline Adapter Replay (`0` Data Diffs & `0` Staged File Drift — `20` Adapters)**:
   - Run `bun run sync <adapter> --offline --dry-run` for `phase4-cards`, `ring1b-cards`, `model-cards`, `hf-cards`, `model-enrichment`, `arxiv`, `terminal-bench`, `frontier-suites`, `browsergym-leaderboard`, `evaleval-eee`, `hf-open-llm`, `paper-evals`, `metr-horizon`, `epoch-datacenters`, `epoch-chipsales`, `sec-edgar`, `equity-cycles`, `gpu-spot-prices`, `energy-grid`, `fred-bls`.
3. **Epistemic Inventory Regression & Unit Tests**:
   - `bun test packages/pipeline/test/phase4-cards.test.ts packages/pipeline/test/ring1b-cards.test.ts packages/pipeline/test/terminal-bench.test.ts`
   - `bun run inventory:models --json` → **`unfilled_gap === 0 / 17,985`** (`1,199` models).
   - `bun run inventory:ring1b --json` → **`unfilled_gap === 0 / 1,306`**.
4. **Clean Staging, Full CI, Commit & Advance**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
   - `bun run runner:commit --message "auto(phase-4): convergence wave 2 — 100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests" --branch auto/phases-4-8 --mode implement --unit phase_4_convergence_w2 --json`.
   - Advance `stage` → `CONVERGENCE_W3` + `append_history` (`action: "convergence_w2"`, `step_or_round: "W2"`) via `bun run runner:set-state`.
