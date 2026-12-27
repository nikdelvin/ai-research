# Implementation Plan — `P5.03` (Audit Humanoid OEM Manufacturing Claims & Robotics Hardware Supply-Chain SPOFs)

## Goal Description
Execute a rigorous, non-partisan, zero-ad-hominem **`Δ_hype` and physical-feasibility audit** of Tesla's **20,000 Optimus robots/week (`~1.04M/yr`)** target alongside **`7` peer humanoid OEMs** (`AgiBot`, `Unitree`, `Figure AI`, `Boston Dynamics`, `Agility Robotics`, `1X Technologies`, `UBTECH`) and complete full Pass `4u`-compliant forensic audits on the final **`3` Layer-6 robotics hardware SPOFs** (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`), advancing the locked 19-node / 24-edge acyclic DAG from `16/19` to **`19/19` (`100%`) audited**. Build zero-auth Adapter **#45** (`packages/pipeline/src/adapters/robotics-spof-claims.ts`) caching `15+` live-verified `HTTP 200` primary filings/engineering disclosures, append **`9` Ring 2B `claim_audits` rows** (`39 → 48`, keeping line `1` byte-for-byte immutable), isolate Phase 4 certified boundaries (`phase4-cards.ts`, `phase4-inventory.ts`, `claim-auditor.ts`), add SQLite View **`#51 v_robotics_oem_scaling_audit`**, add deterministic CLI suite **`bun run analyze:robotics-scaling [--json]`**, add validator **Pass `4aj`** (`4` mechanical guards + negative tests), author SQLite-anchored dossier **`content/robotics/humanoid-scaling-and-optimus-audit.md`**, and append Paper VIII Finding **#70**.

**`ROADMAP.md` Completion Gate**: Rigorous `Δ_hype` & physical-feasibility audit of Tesla's **20,000 Optimus robots/week (`~1.04M/yr`)** claim (`youtube.com/watch?v=-WLDlulHV-4` + SEC filings/earnings calls) vs. Fremont pilot reality and global industrial robotics output (`1.7×` all industrial robots on Earth combined), alongside `AgiBot`, `Unitree`, `Figure AI`, `Boston Dynamics Atlas`, `Agility Digit`, and `1X NEO` — auditing the 3 robotics hardware SPOFs (`ndfeb-rare-earth-magnets` China ~90% processing monopoly, `precision-robot-actuators` harmonic/planetary reducers, and `dexterous-tactile-hands` assembly/durability walls).

---

## Locked Decisions From `grill.md`
- **`P5.03-Q1` (Phase 4 ↔ Phase 5 Cross-Table Boundary Isolation)**: Mirror Phase 3's proven `ring1b-cards.ts` isolation pattern across all 4 Phase 4 surfaces: (1) in `packages/pipeline/src/adapters/phase4-cards.ts`, exclude the 3 Ring 2B robotics chokepoints (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`) and non-Phase-4 Ring 2B `claim_audits` rows (retaining ONLY `openai|anthropic|google-deepmind|meta-ai|xai` + legacy `claim-tesla-optimus-20k-week`'s original `source_id`) from `computePhase4SourceIds()`; (2) in `packages/cli/src/phase4-inventory.ts`, scope Domain H (`claim_audits`) explicitly to Phase 4's `39` rows, keep Domain B (`supply_chokepoints`) across all `19` nodes (honestly flipping `12` cells = `3 × 4` from `unreported` to `populated` while keeping `primary_source_citations` `unreported` until Phase 5 Wave 2 generates local `.md` cards for `src-p503-*`), and refresh `content/audits/phase4-coverage-inventory.md` (`1,316` entities, `0 / 7,856` `unfilled_gap`); (3) in `packages/cli/src/claim-auditor.ts`, scope `P4.25`'s `auditClaims()` query to the `39` Phase 4 rows (keeping SQLite view `v_claim_audits` unfiltered across ALL rings); and (4) in `packages/cli/src/spof-dag-analysis.ts` and `packages/cli/test/spof-dag-analysis.test.ts`, update the 3 Layer-6 `buildExposureNote()` descriptions and transition `auditedNodesCount` `16 → 19` and `deferredRoboticsNodes` `[3 nodes] → []`.
- **`P5.03-Q2` (Append-Only `claim_audits` & Symmetric Multi-OEM Ledger)**: Keep line `1` (`claim-tesla-optimus-20k-week`, `pending`, `target_date: 2028-12-31`) **byte-for-byte immutable**, and append **`9` structured Ring 2B `ClaimAuditRecord` rows** (`claim_audits` `39 → 48`, zero cross-unit pooled `hype_delta` grand mean, full `audit_dimension`, `metric_unit`, `independent_source_id`, `evidence_tier`, `resolution_evaluated_at`, `counter_evidence_summary`) spanning `tesla` (`2`: `falsified` 2025 `5k` target + `inflated_or_cherrypicked` `20k/wk` feasibility), `figure-ai`, `agibot` (`verified` control), `unitree-robotics` (`verified` control), `boston-dynamics` (`pending`), `agility-robotics`, `1x-technologies`, and `ubtech-robotics`. Enrich `data/robotics/platforms.yaml` (`10` platforms preserved; preserve YAML comments).
- **`P5.03-Q3` (3 Layer-6 Robotics SPOFs `16/19 → 19/19` & Supplier Orgs)**: Preserve the locked **19-node / 24-edge acyclic DAG topology** and complete full Pass `4u`-compliant forensic audits (`last_audited_at: "2026-12-27"`, `annual_capacity_ceiling`, `lead_time_years_{low,high}`, `halt_months_{low,high}`, `key_sites`, `sub_tier_dependencies`, `primary_source_ids`) on `ndfeb-rare-earth-magnets`, `precision-robot-actuators`, and `dexterous-tactile-hands`. Append `mp-materials` (CIK `0001801368`), `novanta-inc` (CIK `0001076930`), and `shadow-robot` (`GB`) to `data/registries/orgs.yaml` (preserving YAML comments).
- **`P5.03-Q4` (Adapter #45, CLI Analyzer & SQL View `#51`)**: Build zero-auth **Adapter #45** (`packages/pipeline/src/adapters/robotics-spof-claims.ts`, provider `robotics-spof-audit-sources`, `0`-diff offline replay, `15+` live-verified `HTTP 200` docs, reusing `15+` canonical sources with `0` duplicate URLs), build deterministic CLI analyzer **`packages/cli/src/robotics-audit.ts`** wired as **`bun run analyze:robotics-scaling [--json]`** (10-platform matrix, parametric `low/mid/high` BOM demand envelopes for `1.04M/yr`, `19/19` SPOF verification, `H1–H3` symmetric hypothesis tests), and add SQLite View **`#51 v_robotics_oem_scaling_audit`** (`51` SQL views / `52` JSON exports, updating `packages/cli/test/pipeline.test.ts:140` `51 → 52`).
- **`P5.03-Q5` (Validator Pass `4aj`, Steelmanned Dossier & Finding #70)**: Add `validator.ts` **Pass `4aj`** (`4` mechanical guards + negative tests in `packages/cli/test/pipeline.test.ts`), author SQLite-anchored dossier `content/robotics/humanoid-scaling-and-optimus-audit.md` with **Steelmanned Counter-Evidence** and bidirectional `2027–2030` falsification triggers, append Paper VIII Finding **#70** (`find-humanoid-oem-scaling-hype-gap-and-robotics-hardware-spof-wall-2026`), enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml`, update `ATTRIBUTION.md`, `AGENTS.md` §6 quirks, and mark `P5.03` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: All SEC EDGAR HTML filings, IEA reports, OEM press releases, and supplier IR pages MUST emit `PrimarySource` with `storage_mode: 'metadata_only'` (never `full_markdown_snapshot` on non-OSI pages). Store real lowercase 64-hex SHA-256 hashes of cached raw bytes under `.cache/raw/robotics-spof-claims/<YYYY-MM-DD>/`; honest `null` only on WAF/403 hosts (never bypass anti-bot/CAPTCHA).
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `claim_audits` is **`append_only`** (line `1` `claim-tesla-optimus-20k-week` MUST stay byte-for-byte unchanged), `prisma_logs` and `synthesis_findings` are **`append_only`**, `sources` is **`upsert`** guarded by `preserveCanonicalSourceEnrichments()`, `supply_chokepoints`, `robot_platforms`, `orgs`, `providers`, and `cross_ring_mechanisms` are **`upsert`**.
  - **Zero-Fabrication & Academic Non-Investment-Advice**: Extract exact FY2025/Q3-2026 revenues, capacities, dates, and Optimus/milestone quotes directly from cached SEC EDGAR HTML (`TSLA`, `MP`, `NOVT`), IEA 2026, HDS, Nabtesco, Figure, Boston Dynamics, Agility, and 1X bytes in Tick 2 Stage 2 before merging. Frame all OEM/supplier analysis strictly as academic industrial-economics research, never investment advice.
  - **Anti-Pooling & Pass `4ag` Hygiene**: Zero cross-unit pooled `hype_delta` grand mean across `units_per_year`, `usd`, `pct_pp`, or qualitative claims. Enforce dedicated non-bare-root URLs (`pathname !== '/'`), `published_at <= captured_at`, zero `U+FFFD`/control/`$` corruption.
- **Verified Live Upstream Quirks (`2026-12-27`)**:
  1. `lynasrareearths.com` returns **`HTTP 403`** (WAF; NEVER bypass — note honestly without adding a dead URL or relying on USGS/MP/MOFCOM primaries).
  2. `iea.org/reports/global-critical-minerals-outlook-2025` returns **`HTTP 500`** → use `https://www.iea.org/reports/global-critical-minerals-outlook-2026` (`HTTP 200`, `270,847 B`).
  3. `unitree.com/g1` times out → reuse canonical SHA-verified `src-rob-cp-humanoid-h1-2026`, `src-rob-cp-humanoid-q3-2026`, `src-rob-scmp-omdia-2025`, `src-vla-hf-unitree-unifolm-wma-0`, and `src-vla-github-unitree-unifolm`.
  4. `energy.gov/eere/ammto/rare-earth-permanent-magnets`, `nabtesco.com/en/ir/`, `maxongroup.com/en-us/applications/robotics`, `ubtrobot.com/en/news`, old Agility GXO slug, and old Boston Dynamics Hyundai slug return **`HTTP 404`** → route to live-verified `HTTP 200` URLs:
     - `https://www.nabtesco.com/en/about/ir/finance/` (`42,705 B`)
     - `https://www.hds.co.jp/english/ir/achievements/highlight/` (`85,323 B`)
     - `https://www.agilityrobotics.com/content/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations` (`168,035 B`)
     - `https://www.agilityrobotics.com/content/agility-becomes-first-u-s-publicly-listed-pure-play-humanoid-robotics-company-begins-trading-today-on-nasdaq-as-aglt` (`163,652 B`)
     - `https://bostondynamics.com/blog/electric-new-era-for-atlas/` (`132,393 B`)
     - `https://bostondynamics.com/blog/atlas-evolution-from-research-robot-to-industrial-humanoid/` (`148,016 B`)
     - `https://bostondynamics.com/blog/robot-hands-for-modern-ai-and-real-work/` (`150,383 B`)
  5. `src-tesla-optimus-20k-week-2026` (`youtube.com/watch?v=-WLDlulHV-4`) oEmbed (`HTTP 200`, `817 B`) confirms title `"How The Tesla Bot Will Take Over in 2027"` by `"The Tesla Space"` (secondary commentary video, `content_sha256: null` intentionally preserved) → pair directly with audited SEC EDGAR Tesla FY2025 10-K (`0001628280-26-003952`), Q3 2026 10-Q (`src-vla-tesla-10q-q3-2026`, already canonical!), and 2026 DEF 14A (`0001104659-26-116700`, `1 million bots delivered` operational milestone).
  6. **SEC EDGAR Polite User-Agent**: `'ai-research/0.5 (nikdelvin.dev@gmail.com)'` for `TSLA`, `MP`, and `NOVT` HTML filings (`HTTP 200` verified `2026-12-27`: `tsla-20251231.htm` `2.39 MB`, `mp-20251231.htm` `3.14 MB`, `mp-20260930.htm` `2.14 MB`, `novt-20251231.htm` `5.83 MB`).
  7. **Canonical `sources.jsonl` Reuse (`15+` IDs — DO NOT duplicate URLs)**: `src-tesla-optimus-20k-week-2026`, `src-vla-tesla-10q-q3-2026`, `src-vla-figure-helix`, `src-vla-figure-helix-02`, `src-vla-1x-world-model`, `src-vla-1x-neo-gamma`, `src-rob-cp-humanoid-2025`, `src-rob-cp-humanoid-h1-2026`, `src-rob-cp-humanoid-q3-2026`, `src-rob-agibot-omdia-2025`, `src-rob-scmp-omdia-2025`, `src-rob-ifr-wr2026-pres-pdf`, `src-rob-ifr-wr2026-global`, `src-rob-ifr-service-2026`, `src-usgs-mcs2026-rare-earths`, `src-usgs-mcs2026-gallium`, `src-cset-mofcom-2024-46`, `src-cset-mofcom-2025-61`.
  8. **Phase 4 Certified Lock Nuance**: `phase4-inventory.test.ts` asserts `totalEntities === 1316`, `totalAuditedCells === 7856`, `sources === 652`, `supply_chokepoints === 19`, `claim_audits === 39`, `unfilled_gap === 0`, and byte-parity of `content/audits/phase4-coverage-inventory.md`! Under `P5.03-Q1`, `computePhase4SourceIds()` excludes the 3 Ring 2B SPOFs and non-Phase-4 `claim_audits`, `phase4-inventory.ts` scopes Domain H to those `39` rows, and Domain B honestly transitions `12` cells (`3 × 4`) from `unreported` to `populated` while keeping `primary_source_citations` `unreported` until Phase 5 Wave 2 (`phase5-cards.ts`) builds local `.md` cards for `src-p503-*` — keeping `unfilled_gap === 0 / 7,856` and `phase4-cards --offline --dry-run` at `0` diffs!

---

## Proposed Changes

### Component 1 — Pipeline Adapter #45 & Phase 4 Boundary Guard (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/robotics-spof-claims.ts`
- Export pure deterministic helpers for unit testing:
  - `extractFilingTimestamp(html, fallbackDate)` → extracts SEC signing/filing date & key numeric anchors from cached HTML.
  - `extractPageTitle(html)` → verifies non-challenge HTML `<title>` (reusing `isChallengeHtml` from `ring1b-cards.ts`).
  - `computeRing2bClaimRows()` → returns the `9` immutable Ring 2B `ClaimAuditRecord` entries (sorted by `claim_id`).
- Implement `roboticsSpofClaimsAdapter: SyncAdapter` (`id: 'robotics-spof-claims'`, `providerId: 'robotics-spof-audit-sources'`, `ring: '2B'`, `paperId: 'paper_6'`, zero `requiredEnvVars`):
  - Cache `15+` live-verified `HTTP 200` primary docs under `.cache/raw/robotics-spof-claims/<YYYY-MM-DD>/` (`metadata_only`, real lowercase 64-hex SHA-256):
    1. `src-p503-tesla-10k-fy2025` (`tsla-20251231.htm`, filed `2026-01-29`)
    2. `src-p503-tesla-def14a-2026` (`tm267596-1_def14a.htm`, filed `2026-10-19`, `1 million bots delivered` milestone)
    3. `src-p503-mp-materials-10k-fy2025` (`mp-20251231.htm`, filed `2026-02-26`)
    4. `src-p503-mp-materials-10q-q3-2026` (`mp-20260930.htm`, filed `2026-11-06`)
    5. `src-p503-novanta-10k-fy2025` (`novt-20251231.htm`, filed `2026-02-23`, ATI Industrial Automation force/torque sensors)
    6. `src-p503-iea-critical-minerals-2026` (`iea.org/reports/global-critical-minerals-outlook-2026`)
    7. `src-p503-hds-ir-highlights` (`hds.co.jp/english/ir/achievements/highlight/`)
    8. `src-p503-nabtesco-ir-finance` (`nabtesco.com/en/about/ir/finance/`)
    9. `src-p503-shadow-dexterous-hand` (`shadowrobot.com/dexterous-hand-series/`)
    10. `src-p503-figure-botq-2025` (`figure.ai/news/botq`, published `2025-03-15`)
    11. `src-p503-figure-bmw-2025` (`figure.ai/news/production-at-bmw`, published `2025-11-19`)
    12. `src-p503-figure-03-2025` (`figure.ai/news/introducing-figure-03`, published `2025-10-09`)
    13. `src-p503-bd-atlas-electric` (`bostondynamics.com/blog/electric-new-era-for-atlas/`)
    14. `src-p503-bd-atlas-evolution` (`bostondynamics.com/blog/atlas-evolution-from-research-robot-to-industrial-humanoid/`)
    15. `src-p503-bd-robot-hands` (`bostondynamics.com/blog/robot-hands-for-modern-ai-and-real-work/`)
    16. `src-p503-agility-robofab-2023` (`agilityrobotics.com/content/opening-robofab-worlds-first-factory-for-humanoid-robots`, published `2023-09-18`)
    17. `src-p503-agility-gxo-expand` (`agilityrobotics.com/content/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations`)
    18. `src-p503-agility-aglt-nasdaq` (`agilityrobotics.com/content/agility-becomes-first-u-s-publicly-listed-pure-play-humanoid-robotics-company-begins-trading-today-on-nasdaq-as-aglt`)
    19. `src-p503-1x-neo-product` (`1x.tech/neo`, `"Expert Mode"` disclosure)
    *(Plus verify `published_at` verbatim from cached HTML/SEC headers in Tick 2 Stage 2; include `yt-oembed` metadata check strictly for title/channel verification without creating a duplicate `canonical_url` for `-WLDlulHV-4`.)*
  - Emit the `9` new `claim_audits` rows (`append_only`, leaving line `1` untouched) and `1` `PrismaScreeningLog`.

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts`
- Export `RING2B_SPOF_NODE_IDS` (`['dexterous-tactile-hands', 'ndfeb-rare-earth-magnets', 'precision-robot-actuators']`) and `PHASE4_FRONTIER_CLAIM_ORGS` (`['openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai']`).
- Inside `computePhase4SourceIds()`:
  - Skip the `3` `RING2B_SPOF_NODE_IDS` rows when scanning `supply_chokepoints`.
  - Skip `claim_audits` rows where `!PHASE4_FRONTIER_CLAIM_ORGS.has(row.issuer_org_id) && row.claim_id !== 'claim-tesla-optimus-20k-week'`.
- Guarantees `computePhase4SourceIds()` stays locked at `652` sources and `phase4-cards --offline --dry-run` keeps `0` diffs.

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register & export `roboticsSpofClaimsAdapter` as Adapter **#45** (`44` zero-auth + `1` optional `.env`).
- Add polite rate limits: `'robotics-spof-audit-sources': { minIntervalMs: 500, maxConcurrent: 2 }`.

#### [NEW] `packages/pipeline/test/robotics-spof-claims.test.ts`
- Deterministic tests covering: HTML title/challenge rejection, SEC date extraction, zero duplicate `canonical_url` vs. existing `data/observations/sources.jsonl`, line-1 `claim-tesla-optimus-20k-week` untouched check, zero cross-unit pooling, and `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against cached mock responses.

---

### Component 2 — Boundary Isolation, Analyzer, SQL View `#51`, Validator Pass `4aj` & CLI (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/phase4-inventory.ts`
- Scope Domain H (`claim_audits`) SQL query strictly to `WHERE issuer_org_id IN ('openai','anthropic','google-deepmind','meta-ai','xai') OR claim_id = 'claim-tesla-optimus-20k-week'` (`39` rows).
- Keep Domain B (`supply_chokepoints`) across all `19` nodes — after `P5.03` populates the 3 robotics SPOFs, `capacity_ceiling`, `lead_time_bounds`, `halt_months_bounds`, and `last_audited_at` honestly flip `12` cells (`3 × 4`) from `unreported` to `populated` while `primary_source_citations` stays `unreported` (`ring2b_deferred_p5_03` / Wave 2 `phase5-cards.ts` local `.md` cards) — preserving `1,316` entities, `7,856` cells, and `0 / 7,856` `unfilled_gap`.

#### [MODIFY] `packages/cli/src/claim-auditor.ts`
- Scope `auditClaims()`'s query on `v_claim_audits` strictly to `WHERE issuer_org_id IN ('openai','anthropic','google-deepmind','meta-ai','xai') OR claim_id = 'claim-tesla-optimus-20k-week'` (`39` rows), preserving `P4.25` 5-lab report accuracy (`frontier-lab-claim-audits.md`) while keeping SQLite view `v_claim_audits` unfiltered (`48` rows) for cross-ring queries.

#### [MODIFY] `packages/cli/src/spof-dag-analysis.ts` & `packages/cli/test/spof-dag-analysis.test.ts`
- Update the 3 Layer-6 `buildExposureNote()` strings in `spof-dag-analysis.ts` to reflect completed `P5.03` forensic findings (`NdFeB` `2–4 kg/unit` / `90%` CN, `precision-robot-actuators` `28–50/unit` / `JP-DE-CN`, `dexterous-tactile-hands` `44 hand DoFs/Optimus`).
- Update `spof-dag-analysis.test.ts` lines `37–42`: `expect(report.auditedNodesCount).toBe(19)` and `expect(report.deferredRoboticsNodes).toEqual([])`.

#### [NEW] `packages/cli/src/robotics-audit.ts` & `packages/cli/test/robotics-audit.test.ts`
- Deterministic live-SQLite analysis engine exporting `analyzeRoboticsScaling(dbPath)` and `formatRoboticsScalingSummary(report)` computing:
  1. **10-Platform Scaling Matrix** from `v_robotics_platforms` & `v_robotics_oem_scaling_audit` (`claimed_to_verified_ratio`, `est_bom_usd`, `target_asp_usd`, `hand_dof_per_hand`, linked `embodied_models` count).
  2. **Ring 2B `claim_audits` Breakdown** (`10` total rows = `1` legacy `tesla` + `9` new across `8` OEMs; strict `pooledHypeDeltaGrandMean: null`).
  3. **Parametric `low`/`mid`/`high` BOM Demand Envelopes for `1.04M/yr` (`20k/wk`) Optimus**:
     - `NdFeB` magnets: `[2.0, 3.0, 4.0]` kg/unit → `[2,080, 3,120, 4,160]` metric tons/yr (compared against global/non-China REE refining shares).
     - Precision joint actuators: `[28, 40, 50]`/unit → `[29.12M, 41.60M, 52.00M]` actuators/yr vs. live IFR 2025 `603,307` industrial robots × `6` axes = **`3.62M`** industrial actuators/yr (**`8.04×–14.37×`** entire global industrial robotics actuator industry!).
     - Hand DoFs (Optimus `22` per hand = `44`/unit): **`45.76M`** miniature hand DoFs/yr.
     - Industrial-output ratio: `1,040,000 / 603,307 =` **`1.72×`** all industrial robots installed globally in 2025; `1,040,000 / 38,000 =` **`27.37×`** cumulative global humanoid shipments through Q3 2026.
  4. **`19/19` SPOF DAG Audit Verification** (confirming `3/3` Layer-6 robotics nodes audited with non-null bounds & primary citations).
  5. **3 Symmetric Falsifiable Hypotheses (`H1–H3`)**: `H1` (`20k/wk` physical-feasibility gap vs. historical EV S-curve ramp), `H2` (Chinese actuator/NdFeB supply-chain advantage vs. non-China reshoring), `H3` (pragmatic low-DoF end-effectors vs. full dexterous hand reliability wall).
- Wire as **`bun run analyze:robotics-scaling [--json]`** in `packages/cli/src/index.ts` and `package.json`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#51 v_robotics_oem_scaling_audit`** (`51` SQL views / `52` JSON exports including `summary.json`) joining `robot_platforms rp`, `orgs o`, aggregated per-org `claim_audits` counts (`claim_count`, `resolved_claim_count`, `verified_claim_count`, `falsified_or_inflated_count`), and linked `embodied_models` counts (`embodied_model_count`) via `json_each(em.linked_platform_ids)`, ordered deterministically by `(rp.form_factor ASC, rp.claimed_annual_production_units DESC, rp.id ASC)` — **zero cross-unit pooled `hype_delta` grand mean**.

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4aj`** right after Pass `4ai`:
  1. **19/19 SPOF Audit Completeness Lock**: every `supply_chokepoints` row requires non-null `last_audited_at` (activating all 11 Pass `4u` audited-node checks repo-wide).
  2. **`robot_platforms` Physical & Shipment Bounds**: when `dof_total !== null && hand_dof_per_hand !== null && hand_dof_per_hand > 0`, require `dof_total >= hand_dof_per_hand`; when `verified_annual_shipments_units !== null`, require non-null `verified_shipments_period`.
  3. **Duplicate `robot_platforms` `(org_id, name)` Guard**: reject duplicate case-insensitive `(org_id, name.trim())` tuples.
  4. **Ring 2B Robotics `claim_audits` Completeness Guard**: every non-legacy `claim_audits` row issued by a `robotics_oem` org requires non-null `audit_dimension`, `metric_unit`, `evidence_tier`, `counter_evidence_summary`, and when resolved (`verified`, `partially_verified`, `inflated_or_cherrypicked`, `falsified`) requires non-null `independent_source_id` and `resolution_evaluated_at >= published_at`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(51)` → **`52`** (line `140`), assert `v_robotics_oem_scaling_audit.json` exists with `10` rows.
- Add negative unit tests for **Pass `4aj`**: (a) `supply_chokepoints` row with `last_audited_at: null`; (b) `robot_platforms` row with `dof_total < hand_dof_per_hand`; (c) `robot_platforms` row with `verified_annual_shipments_units` set and `verified_shipments_period: null`; (d) duplicate `(org_id, name)` in `robot_platforms`.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml` & `data/registries/providers.yaml`
- Append `mp-materials` (CIK `0001801368`, `US`), `novanta-inc` (CIK `0001076930`, `US`), and `shadow-robot` (`GB`) to `orgs.yaml` (preserving YAML comments; verify valid `org_type` enum from `packages/schema/src/core.ts`!).
- Append `robotics-spof-audit-sources` to `providers.yaml` documenting SEC EDGAR (`TSLA`/`MP`/`NOVT`), IEA 2026, HDS, Nabtesco, Shadow Robot, Figure AI, Boston Dynamics, Agility, and 1X provenance & verified `403`/`404`/`500` quirks.

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Complete full Pass `4u`-compliant audits (`last_audited_at: "2026-12-27"`) on all `3` Layer-6 robotics SPOFs (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`), preserving all `19` nodes, `24` edges, and YAML comments.

#### [MODIFY] `data/robotics/platforms.yaml`
- Keep all `10` platforms; enrich `source_ids`, `human_teleop_ratio_notes`, and `notes` with live-verified SEC EDGAR / OEM primary links (`src-p503-*`) and P5.03 audit details (preserving YAML comments).

#### [MODIFY] `data/audits/claim-audits.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync robotics-spof-claims && bun run merge <run-id> --apply` (`claim_audits`: `39 → 48`, line `1` byte-for-byte unchanged!).

#### [MODIFY] `content/audits/phase4-coverage-inventory.md`
- Regenerate cleanly via `bun run inventory:phase4 --write` after merging (`1,316` entities, `7,856` cells, `0 / 7,856` `unfilled_gap`).

#### [NEW] `content/robotics/humanoid-scaling-and-optimus-audit.md`
- SQLite-anchored Ring 2B monograph covering:
  1. **Executive Summary & Academic Non-Investment-Advice Notice**.
  2. **10-Platform Claimed-vs-Verified Scaling Gap Matrix** (exact live SQLite numbers from `v_robotics_oem_scaling_audit` & `v_robotics_platforms`).
  3. **Tesla Optimus `20k/week` (`1.04M/yr`) Audit**: `youtube.com/watch?v=-WLDlulHV-4` secondary-coverage attribution + audited SEC EDGAR `TSLA` FY2025 10-K, Q3 2026 10-Q, and 2026 DEF 14A (`1 million bots delivered` milestone) vs. `~1,000` verified 2025 pilot baseline, `1.72×` IFR 2025 global industrial output (`603,307`), and `27.37×` cumulative Q3 2026 humanoid shipments (`~38,000`).
  4. **Symmetric Peer Humanoid OEM Audits** (`AgiBot`, `Unitree`, `Figure AI` BotQ/BMW/F.03, `Boston Dynamics` Atlas, `Agility` RoboFab/GXO/AGLT, `1X NEO` Expert Mode, `UBTECH`).
  5. **3 Layer-6 Robotics Hardware SPOF Deep Dives (`19/19` DAG Complete)** + parametric `low/mid/high` BOM demand envelopes for `1.04M/yr` (`NdFeB` `2,080–4,160 t/yr`, actuators `29.12M–52.00M/yr` = `8.04×–14.37×` global industrial robot actuators, `45.76M` hand DoFs/yr).
  6. **Steelmanned Counter-Evidence** (Tesla Model 3/Y S-curve ramp precedent; Chinese `50–70%` actuator BOM deflation & `AgiBot`/`Unitree` `>22k` 9M-2026 output; MP Materials Independence TX & heavy-REE-reduction R&D; Agility Digit's 2-DoF paddle bypass; Figure 03 & Boston Dynamics vertical hand redesigns).
  7. **Bidirectional `2027–2030` Falsification Triggers**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#70** (`find-humanoid-oem-scaling-hype-gap-and-robotics-hardware-spof-wall-2026`, `finding_kind: 'cross_ring_paradox'`, `step_id: 'P5.03'`, `rings: ['2', '2B', '4']`, `paper_ids: ['paper_3', 'paper_5', 'paper_6', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`).
- Enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` with `19/19` DAG completion & Layer-6 robotics SPOF anchors.
- Update `ATTRIBUTION.md` (MP Materials, Novanta, Shadow Robot, IEA 2026, HDS, Nabtesco, Figure AI, Boston Dynamics, Agility Robotics, 1X), `AGENTS.md` §6 (verified `P5.03` quirks + Phase 4 boundary guard), and mark **`P5.03`** as `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT id, claimed_annual_production_units, verified_annual_shipments_units, claimed_to_verified_ratio, claim_count, resolved_claim_count, embodied_model_count FROM v_robotics_oem_scaling_audit ORDER BY claimed_to_verified_ratio DESC;"`
   - `bun run query "SELECT id, top_country_concentration_pct, lead_time_years_low, lead_time_to_diversify_years, lead_time_years_high, halt_months_low, estimated_global_halt_months_if_failed, halt_months_high, audited_flag, primary_source_count FROM v_supply_chokepoints_dag WHERE id IN ('ndfeb-rare-earth-magnets','precision-robot-actuators','dexterous-tactile-hands');"`
   - `bun run query "SELECT COUNT(*) AS total, SUM(audited_flag) AS audited FROM v_supply_chokepoints_dag;"` *(must be `19 / 19`)*
   - `bun run query "SELECT issuer_org_id, verification_status, hype_delta, metric_unit FROM v_claim_audits WHERE issuer_org_id NOT IN ('openai','anthropic','google-deepmind','meta-ai','xai') ORDER BY issuer_org_id, published_at;"` *(must be `10` rows: `1` legacy + `9` new)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url, COUNT(*) c FROM sources GROUP BY canonical_url HAVING c > 1);"` *(must not increase above baseline `4`)*
   - `bun run analyze:robotics-scaling --json && bun run analyze:spof --json && bun run audit-claims --json`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check every SEC revenue/capacity/milestone figure verbatim against cached `tsla-20251231.htm`, `tm267596-1_def14a.htm`, `mp-20251231.htm`, `mp-20260930.htm`, `novt-20251231.htm` bytes before merging.
   - Contrast Tesla/Figure/Agility/1X targets against independent Counterpoint/Omdia/IFR counts (`13,317–16,000` 2025 / `>38,000` 9M-2026) and steelman Model 3/Y scaling, Chinese BOM deflation, non-China NdFeB expansion, and 2-DoF paddle commercial pragmatism.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/robotics-spof-claims.test.ts packages/cli/test/robotics-audit.test.ts packages/cli/test/spof-dag-analysis.test.ts packages/cli/test/claim-auditor.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/ring1b-inventory.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync robotics-spof-claims --offline --dry-run && bun run sync robotics-deployments --offline --dry-run && bun run sync embodied-vla --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync ring1b-cards --offline --dry-run` (`0` diffs / `0` conflicts each).
2. **Inventory Refresh, Clean Staging & Full CI**:
   - `bun run inventory:phase4 --write && bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.03): audit humanoid OEM claims, Optimus 20k/wk, and 3 robotics SPOFs (19/19)" --branch auto/phases-4-8 --mode implement --unit phase_5_step_03 --step P5.03 --json`
4. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.03 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
