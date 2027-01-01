# `/grill-me` Design Interrogation — `P3.06` (`phase_3_step_06`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_06.md`
- **Phase / Unit**: Phase `3` · `P3.06` (`[DATA]`) — Ingest Cloudflare Radar & Imperva Bot-vs-Human Traffic Telemetry & C2PA Signals
- **Prerequisites Verified**: `P2.01` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P3.06`), `packages/schema/src/corpora.ts`, `packages/pipeline/`, live SQLite state

---

## Q1: we model the Cloudflare Radar 2026, Imperva Bad Bot
- **Question**: How should we model the Cloudflare Radar 2026, Imperva Bad Bot (2018–2025), and C2PA Conformance (445 products) telemetry in the canonical schema?
- **Options Considered**:
  - `(Recommended) Keep 55 tables and store all three streams cleanly in 'sociology_indicators' by adding 4 additive metric enums ('bad_bot_traffic_share_pct', 'traffic_yoy_growth_pct', 'web_protocol_adoption_pct', 'c2pa_conformant_products_count') alongside existing 'bot_traffic_share_pct' and 'ai_crawler_share_pct', plus a dedicated SQL view 'v_bot_internet_telemetry'` **[CHOSEN]**
  - `Add a new dedicated table 'c2pa_products' (445 rows) alongside 'sociology_indicators' for Cloudflare/Imperva traffic shares (bringing total tables to 56)`
  - `Keep 'SociologyIndicatorSchema' strictly unchanged and encode only 'bot_traffic_share_pct' and 'ai_crawler_share_pct' (omitting Imperva bad-bot split, Cloudflare HTML vs. all-HTTP growth divergence, Content-Signals/MCP adoption, and C2PA counts)`
- **Chosen Option**: (Recommended) Keep 55 tables and store all three streams cleanly in `sociology_indicators` by adding 4 additive metric enums (`bad_bot_traffic_share_pct`, `traffic_yoy_growth_pct`, `web_protocol_adoption_pct`, `c2pa_conformant_products_count`) alongside existing `bot_traffic_share_pct` and `ai_crawler_share_pct`, plus a dedicated SQL view `v_bot_internet_telemetry`
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/cloudflare-radar.ts`, `data/geopolitics/sociology-indicators.jsonl`, `data/observations/sources.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.06` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: we structure the adapter(s) for Cloudflare Radar 2026, Imperva
- **Question**: How should we structure the adapter(s) for Cloudflare Radar 2026, Imperva Bad Bot (2018–2025), and C2PA Conformance + optional `CLOUDFLARE_RADAR_TOKEN`?
- **Options Considered**:
  - `(Recommended) Consolidate all three streams into 'cloudflare-radar.ts' (#30, matching ROADMAP.md): live zero-auth Cloudflare Radar 2026 CC-BY-4.0 JSONs + live 'c2pa-org/conformance-public' JSON/PEM + curated primary-cited Imperva 2018–2025 Bad Bot series (each linked to its own 'PrimarySource'), plus an optional 'CLOUDFLARE_RADAR_TOKEN' Bearer-header hook for live rolling 7-day API enrichment` **[CHOSEN]**
  - `Split into two adapters: 'cloudflare-radar.ts' (Cloudflare + Imperva) and 'c2pa-conformance.ts' (C2PA Conforming Products + Trust List)`
  - `Fetch only live Cloudflare Radar 2026 JSONs in 'cloudflare-radar.ts' and hand-append Imperva/C2PA rows directly to 'sociology-indicators.jsonl' (not replayable via adapter)`
- **Chosen Option**: (Recommended) Consolidate all three streams into `cloudflare-radar.ts` (#30, matching ROADMAP.md): live zero-auth Cloudflare Radar 2026 CC-BY-4.0 JSONs + live `c2pa-org/conformance-public` JSON/PEM + curated primary-cited Imperva 2018–2025 Bad Bot series (each linked to its own `PrimarySource`), plus an optional `CLOUDFLARE_RADAR_TOKEN` Bearer-header hook for live rolling 7-day API enrichment
- **Reversibility**: `easy`
- **Affected Files**: `ROADMAP.md`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P3.06` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | we model the Cloudflare Radar 2026, Imperva Bad Bot | (Recommended) Keep 55 tables and store all three streams cleanly in `sociology_indicators` by... | `moderate` | No |
| Q2 | we structure the adapter(s) for Cloudflare Radar 2026, Imperva | (Recommended) Consolidate all three streams into `cloudflare-radar.ts` (#30, matching ROADMAP... | `easy` | No |
