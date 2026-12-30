# Implementation Plan — `P3.06` (Ingest Cloudflare Radar & Imperva Bot-vs-Human Traffic Telemetry & C2PA Signals)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `3` · `phase_3_step_06`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_06.md`

## Goal Description
Ingest longitudinal automated vs. human web traffic shares (Imperva 51%→53%, Cloudflare Radar ~57.5% HTML bots & ~18% AI crawlers) plus C2PA adoption indicators.

## Locked Decisions From `grill.md`
- **Q1 (we model the Cloudflare Radar 2026, Imperva Bad Bot)**: (Recommended) Keep 55 tables and store all three streams cleanly in `sociology_indicators` by adding 4 additive metric enums (`bad_bot_traffic_share_pct`, `traffic_yoy_growth_pct`, `web_protocol_adoption_pct`, `c2pa_conformant_products_count`) alongside existing `bot_traffic_share_pct` and `ai_crawler_share_pct`, plus a dedicated SQL view `v_bot_internet_telemetry`
- **Q2 (we structure the adapter(s) for Cloudflare Radar 2026, Imperva)**: (Recommended) Consolidate all three streams into `cloudflare-radar.ts` (#30, matching ROADMAP.md): live zero-auth Cloudflare Radar 2026 CC-BY-4.0 JSONs + live `c2pa-org/conformance-public` JSON/PEM + curated primary-cited Imperva 2018–2025 Bad Bot series (each linked to its own `PrimarySource`), plus an optional `CLOUDFLARE_RADAR_TOKEN` Bearer-header hook for live rolling 7-day API enrichment

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P3.06` Implementation Plan — Cloudflare Radar, Imperva Bot-vs-Human Telemetry & C2PA Provenance Signals

## Goal Description

Execute atomic step **`P3.06`** (`[DATA] Ingest Cloudflare Radar & Imperva Bot-vs-Human Traffic Telemetry & C2PA Signals`) in Phase 3 (Ring 1B — Training Data Universe), quantifying the **Bot-Majority Internet** and cryptographic provenance (**C2PA**) adoption across three complementary empirical streams:
1. **Cloudflare Radar 2026 Year in Review (`https://radar.cloudflare.com/year-in-review/2026/data/*.json`, licensed `CC BY 4.0`, zero auth, published `2026-12-16`)**:
   - **`bot-share.json`**: Global HTML page request share (`59.75%` automated bots vs. `40.25%` human, Dec `3–10, 2026`).
   - **`traffic.WW.json`**: `334` consecutive days (`2026-01-01` → `2026-11-30`) measuring both **all-HTTP** fixed-cohort growth (`+27.9%` human vs. `+93.8%` bots) and **HTML-page** fixed-cohort growth (human **nearly flat at `+2.57%`** vs. bots **`+44.59%`**), plus monthly average all-HTTP and HTML bot shares.
   - **`bots-categories-monthly-evolution.json`**, **`bots-agents-monthly-evolution.json`**, and **`bots-providers-monthly-evolution.json`**: Full `2026-01` → `2026-11` verified bot category shares (AI Training `21.18%` full-year / `17.52%` Nov; Search Crawlers surging `3.03×` from `6.11%` to `18.54%`; Googlebot falling `21.82% → 13.13%`), AI agent shares (**Claude** surging `1.31% → 59.74%` vs. **ChatGPT** `56.42% → 13.54%`), and top bot operators (**Google** `36.83% → 26.14%`, **Meta** `16.03%`, **Anthropic** `0.02% → 7.13%`, **OpenAI** `9.31% → 6.16%`).
   - **`agent-readiness-by-industry.json`**: `2026-04` → `2026-11` adoption across All Sites & News/Media of `robots.txt` (`77.79% → 87.00%`), `Content-Signals` AI consent headers (`3.98% → 9.56%`), `API catalog` (`1.00%`), `MCP server card` (`0.80%`), and `Agent skills` (`0.74%`).
   - Optional **`CLOUDFLARE_RADAR_TOKEN`** Bearer-header hook for live rolling 7-day `/client/v4/radar/http/summary/bot_class` enrichment (skipped cleanly when unset).
2. **Official C2PA Conformance & Trust Lists (`github.com/c2pa-org/conformance-public`, zero auth)**:
   - **`conforming-products/conforming-products-list.json`** (`445` live products; `442` active conformant): quarterly & cumulative conformance growth (`2025-Q2` → `2026-Q4`, `29 → 442` products in `2026`), generator vs. validator split (`397` vs. `48`), and **Level 2 hardware-backed cryptographic attestation share** (`12 / 397 = 3.0%` vs. `97.0%` Level 1 software signing).
   - **`trust-list/C2PA-TRUST-LIST.pem`**: Live root CA certificate count (`38` CAs).
3. **Imperva (Thales) Annual Bad Bot Reports (`2018–2025` traffic years, 2019–2026 editions)**:
   - Curated primary-cited longitudinal series capturing automated traffic crossing majority (`37.9%` in `2018` → `47.4%` in `2022` → `49.6%` in `2023` → **`51.0%` in `2024`** → **`53.0%` in `2025`**) and malicious bad bots doubling (`20.4%` → **`40.0%`**).

---

## User Review Required

> [!IMPORTANT]
> **Resolved `/grill-me` Design Decisions**:
> 1. **Keep 55 Canonical Tables + 4 Additive `SociologyIndicator` Metrics**: Store all three streams cleanly in `sociology_indicators` by adding `bad_bot_traffic_share_pct`, `traffic_yoy_growth_pct`, `web_protocol_adoption_pct`, and `c2pa_conformant_products_count` alongside existing `bot_traffic_share_pct` and `ai_crawler_share_pct`, surfaced via a new analytical SQL view **`v_bot_internet_telemetry`** (`17` views total).
> 2. **Consolidated Zero-Auth Adapter #30 (`cloudflare-radar.ts`)**: Single deterministic adapter matching `ROADMAP.md` that fetches live Cloudflare Radar 2026 CC-BY-4.0 JSONs + live `c2pa-org/conformance-public` JSON/PEM + emits the curated primary-cited Imperva `2018–2025` series (each attributed to its own canonical `PrimarySource`), plus an optional `CLOUDFLARE_RADAR_TOKEN` Bearer-header hook when set in `.env`.

```mermaid
flowchart LR
  subgraph CF["Cloudflare Radar 2026 (CC-BY-4.0, Zero-Auth)"]
    CF1["bot-share.json (59.75% HTML bots)"]
    CF2["traffic.WW.json (334d HTML vs all-HTTP)"]
    CF3["bots-{categories,agents,providers}-monthly-evolution.json"]
    CF4["agent-readiness-by-industry.json (Content-Signals / MCP)"]
    CF5["Optional: CLOUDFLARE_RADAR_TOKEN v4 API"]
  end
  subgraph C2PA["C2PA Conformance Public (Zero-Auth)"]
    P1["conforming-products-list.json (445 products)"]
    P2["C2PA-TRUST-LIST.pem (38 CAs)"]
  end
  subgraph IMP["Imperva (Thales) Bad Bot Reports"]
    I1["Curated Primary Series (2018-2025)"]
  end
  CF & C2PA & IMP --> A["cloudflare-radar.ts (#30)"]
  A --> T1["sociology_indicators (~145 rows)"]
  A --> T2["sources (+3 PrimarySource records)"]
  T1 --> V["v_bot_internet_telemetry (SQL View #17)"]
```

---

## Proposed Changes

### 1. Schema & Validator Updates (`packages/schema`, `packages/cli`)

#### [MODIFY] [history.ts](packages/schema/src/history.ts)
Add 4 additive enum values to `SociologyIndicatorSchema.metric_name`:
- `'bad_bot_traffic_share_pct'`
- `'traffic_yoy_growth_pct'`
- `'web_protocol_adoption_pct'`
- `'c2pa_conformant_products_count'`

#### [MODIFY] [schema.test.ts](packages/schema/test/schema.test.ts)
Add unit test assertions verifying the 4 new `SociologyIndicator` metrics (including signed `traffic_yoy_growth_pct` and integer `c2pa_conformant_products_count`).

#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
Update **Pass 4k** (`sociology_indicators`):
- Keep `[0, 100]` enforcement on all share/rate `*_pct` metrics **except** signed growth rates (`metric !== 'traffic_yoy_growth_pct'`, which instead enforces `val >= -100 && val <= 10_000` sanity bounds so legitimate negative or `>100%` YoY growth never false-fails!).
- Add `c2pa_conformant_products_count` to the non-negative (`val >= 0`) guard.

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts) & [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Add analytical SQL view **`v_bot_internet_telemetry`** (`17` views total exported to `dist/views/`) exposing `period`, `segment`, `metric_name`, `value`, `unit`, and `source_id` across `bot_traffic_share_pct`, `bad_bot_traffic_share_pct`, `ai_crawler_share_pct`, `traffic_yoy_growth_pct`, `web_protocol_adoption_pct`, and `c2pa_conformant_products_count`.
- Update `expect(dbResult.viewsWritten.length).toBe(17)` and extend the Pass `4k` test to verify negative `c2pa_conformant_products_count` rejection and valid signed `traffic_yoy_growth_pct`.

---

### 2. Adapter #30, Rate Limiter, Providers & Unit Tests (`packages/pipeline`)

#### [MODIFY] [rate-limiter.ts](packages/pipeline/src/rate-limiter.ts) & [providers.yaml](data/registries/providers.yaml)
- Add `'c2pa-conformance': { minIntervalMs: 200, maxConcurrent: 2 }` alongside existing `'cloudflare-radar'`.
- Refresh `cloudflare-radar` and `imperva-bad-bot` entries in `data/registries/providers.yaml` with verified 2026 CC-BY-4.0 JSON & C2PA endpoints.

#### [NEW] [cloudflare-radar.ts](packages/pipeline/src/adapters/cloudflare-radar.ts)
Adapter #30 (`id: 'cloudflare-radar'`, `providerId: 'cloudflare-radar'`, `optionalEnvVars: ['CLOUDFLARE_RADAR_TOKEN']`):
- Fetches and SHA-256-caches **8 zero-auth live endpoints**:
  1. `https://radar.cloudflare.com/year-in-review/2026/data/bot-share.json`
  2. `https://radar.cloudflare.com/year-in-review/2026/data/traffic.WW.json`
  3. `https://radar.cloudflare.com/year-in-review/2026/data/bots-categories-monthly-evolution.json`
  4. `https://radar.cloudflare.com/year-in-review/2026/data/bots-agents-monthly-evolution.json`
  5. `https://radar.cloudflare.com/year-in-review/2026/data/bots-providers-monthly-evolution.json`
  6. `https://radar.cloudflare.com/year-in-review/2026/data/agent-readiness-by-industry.json`
  7. `https://raw.githubusercontent.com/c2pa-org/conformance-public/main/conforming-products/conforming-products-list.json`
  8. `https://raw.githubusercontent.com/c2pa-org/conformance-public/main/trust-list/C2PA-TRUST-LIST.pem`
- Optional Bearer-header enrichment: if `ctx.env.CLOUDFLARE_RADAR_TOKEN` is set, also queries `https://api.cloudflare.com/client/v4/radar/http/summary/bot_class?dateRange=7d` via `Authorization: Bearer <token>` (never leaked in URL or cached filenames).
- Pure exported aggregation helpers (`aggregateCloudflareTrafficMonthly`, `aggregateC2paProducts`) so unit tests verify every math derivation directly.
- Emits **`~140–155` `sociology_indicators` rows**:
  - **Cloudflare Radar Bot & HTML/All-HTTP Growth (`2026`)**: Dec-2026 `59.75%` HTML bot share (`cloudflare-radar-html-global`), monthly `2026-01..2026-11` derived HTML & all-HTTP bot shares from `traffic.WW.json`, and 2026 fixed-cohort YoY growth (`human-all-http +27.92%`, `bot-all-http +93.84%`, `human-html +2.57%`, `bot-html +44.59%`).
  - **Cloudflare Radar Verified Bot Categories, AI Agents & Providers (`2026-01..2026-11` + `2026` full-year)**: AI `Training`, `Search`, `Googlebot`, `Agent` category monthly trajectories; top AI agent shares (`Claude`, `ChatGPT`, `TikTok Spider`, `Google-Agent`, `Cloudsurf`) for `2026-01`, `2026-11`, & `2026`; top operators (`Google`, `Meta`, `Anthropic`, `OpenAI`, `Microsoft`, `Baidu`, `Apple`) for `2026-01`, `2026-11`, & `2026`.
  - **Cloudflare Agent-Readiness / Web Protocols (`2026-04` vs. `2026-11`)**: `robots.txt`, `Content-Signals`, `API catalog`, `MCP server card`, and `Agent skills` across `All sites` and `News & Media`.
  - **Imperva (Thales) Annual Bad Bot Series (`2018–2025`, `16` rows)**: `bot_traffic_share_pct` (`37.9% → 53.0%`) and `bad_bot_traffic_share_pct` (`20.4% → 40.0%`) anchored to `src-imperva-bad-bot-reports-2019-2026`.
  - **C2PA Official Conformance & Trust List (`2025-Q2..2026-Q4` + `2026-12` summary, `~14` rows)**: quarterly new + cumulative active conformant products (`29 → 442`), generators (`397`), validators (`48`), Level 2 hardware-attested generators (`12`, `3.02%` share), and Trust List root CAs (`38`).
- Emits **`3` canonical `PrimarySource` records**:
  - `src-cloudflare-radar-yir-2026` (`CC-BY-4.0`, `https://radar.cloudflare.com/year-in-review/2026`)
  - `src-c2pa-conformance-list-2026` (`Open-Spec-Registry`, `https://github.com/c2pa-org/conformance-public`)
  - `src-imperva-bad-bot-reports-2019-2026` (`Report-Attribution`, `https://www.imperva.com/resources/resource-library/reports/bad-bot-report/`)

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
Register and re-export `cloudflareRadarAdapter` (`30` registered adapters total).

#### [NEW] [bot-telemetry.test.ts](packages/pipeline/test/bot-telemetry.test.ts)
Fixture-backed unit, aggregation, optional Bearer-token header isolation, merge, and `0`-diff offline-replay tests for `cloudflare-radar`.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test packages/schema packages/pipeline/test/bot-telemetry.test.ts packages/cli/test/pipeline.test.ts`
2. Live zero-auth ingestion into `staging/`: `bun run sync cloudflare-radar`
3. Stage 3–4 live empirical inspection & counter-evidence audit BEFORE merging (checking `traffic.WW.json` daily HTML vs. all-HTTP bot trajectories, verifying `requests_html` denominator math vs. `bot-share.json`, reconciling Cloudflare `59.75%` HTML vs. `~35%` all-HTTP vs. Imperva `53.0%` WAF-filtered traffic, and auditing C2PA's `3.0%` Level 2 hardware-attestation bottleneck & social-media metadata stripping limits).
4. Merge canonical data (`bun run merge <runId> --apply`), append verified Paper VIII synthesis finding to `data/synthesis/findings.jsonl`, and update `AGENTS.md`, `SPEC.md`, and `ATTRIBUTION.md`.
5. Verify exact **`0`-diff offline replay across all 8 Phase 3 adapters** (`openalex`, `core-providers`, `scolary`, `software-heritage`, `stack-exchange`, `common-crawl`, `data-provenance`, `cloudflare-radar`).
6. Run full **`bun run ci`** (`0` errors), inspect live SQL view `v_bot_internet_telemetry`, clean up `staging/`, mark `P3.06` `[x]` in `ROADMAP.md` (`Phase 3: 6/14`, `Total: 23/114`, `Next: P3.07`), and append `P3.06` to `walkthrough.md`.

### Manual Verification
- Inspect `v_bot_internet_telemetry` via `bun run query`, verify `bun run stats` (`55` registered / `36` populated tables), and confirm zero leftover `staging/` runs and no `git commit` executed.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
