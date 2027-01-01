# Implementation Plan — `P4.06` (Company SPOF Audit — East-Asian Foundry, Substrate, Chemical & HBM Monopolies: `TSMC`, `Ajinomoto`, `Shin-Etsu`/`SUMCO`/`JSR`/`TOK`/`Lasertec`, `SK Hynix`/`Samsung`/`Micron`)

## Goal Description
Conduct a forensic, primary-source company-level audit of East Asia's leading-edge semiconductor fabrication, packaging-substrate, wafer/photoresist, actinic-inspection, and High-Bandwidth Memory (HBM) monopolies — **`TSMC`** (`~90%+` sub-5nm logic + CoWoS 2.5D packaging & overseas AZ/JP/DE fab node/packaging lag), **`Ajinomoto`** (`Ajinomoto Fine-Techno` `~95%` ABF polymer insulation film) + **`Ibiden`/`Unimicron`/`Shinko Electric`**, Japanese 300mm silicon wafers (**`Shin-Etsu Chemical`**, **`SUMCO`**) & EUV photoresists (**`JSR`**, **`Tokyo Ohka Kogyo [TOK]`**, **`Fujifilm`**), **`Lasertec`** (`100%` actinic EUV patterned mask inspection `ACTIS A150`/`A300`/`A200HiT`, completing the deferred Japanese half of composite node `trumpf-lasertec-euv-subsystems` from `P4.05`), and **`SK Hynix` / `Samsung Electronics` / `Micron Technology`** (HBM3E 8H/12H → HBM4 2,048-bit logic base-die yields, capacity ceilings, and geographic concentration) — while preserving the **19-node `supply_chokepoints` DAG**, **55-table manifest**, and **`25` SQLite views / `26` JSON exports**. Append `13` canonical organizations to `orgs.yaml` (`111 -> 124`), append `14–18` deep-linked `metadata_only` `PrimarySource` rows to `sources.jsonl`, tighten `validator.ts` **Pass `4u`** (`annual_capacity_ceiling` & `sub_tier_dependencies` completeness on audited nodes + negative tests), author SQLite-anchored dossier `content/macro/spof-east-asia-silicon-hbm.md`, append Paper VIII **Finding #41**, and enrich `mech-spof-geopolitics-vs-defense-floor`.

**`ROADMAP.md` Completion Gate**: Company-by-company audit of `TSMC` (~90%+ sub-5nm logic + CoWoS packaging & overseas AZ/JP/DE fab node lag), `Ajinomoto` (~95% ABF insulation film) + `Ibiden`/`Unimicron`, Japanese 300mm wafers (`Shin-Etsu`/`SUMCO`), EUV photoresists (`JSR`/`TOK`/`Fujifilm`), `Lasertec` (100% actinic EUV mask inspection), and `SK Hynix`/`Samsung`/`Micron` HBM3E/HBM4 yields.

---

## Locked Decisions From `grill.md`
- **`P4.06-Q1` (19-Node DAG Preservation, 5-Node Scope & Acyclic HBM4/Lasertec Boundary)**: Keep `19`-node DAG (`pipeline.test.ts:46` = `19`), `SupplyChainChokepointSchema`, and `v_supply_chokepoints_dag` (`26` JSON exports) unchanged; audit 4 newly completed nodes (`tsmc-advanced-node`, `ajinomoto-abf-substrate`, `japan-wafers-photoresists`, `hbm-memory` → `7/19` audited) AND complete the deferred Japanese `Lasertec` half of `trumpf-lasertec-euv-subsystems`; keep acyclic `upstream_dependency_ids` intact while explicitly documenting HBM4 logic base-die ↔ TSMC foundry coupling and Lasertec's direct fab/mask-shop inspection boundary in `sub_tier_dependencies`, `notes`, and the dossier.
- **`P4.06-Q2` (East-Asian Organization Registry Expansion)**: Append `13` canonical organizations (`org_type: chipmaker`) to `data/registries/orgs.yaml` (`111 -> 124`, preserving all comments; verify founding years from official corporate profiles in Tick 2): `ajinomoto`, `ibiden`, `unimicron`, `shinko-electric`, `shin-etsu`, `sumco`, `jsr`, `tokyo-ohka-kogyo`, `fujifilm`, `lasertec`, `sk-hynix`, `samsung-electronics`, and `micron` (`sec_cik: "0000723125"`). Keep `Ajinomoto Fine-Techno` (merging into parent Apr 1, 2027), `JASM`, and `ESMC` inside parents (`ajinomoto`, `tsmc`) and challenger fabs (`SMIC`, `CXMT`, `Intel`, `Rapidus`, `Amkor`) in the dossier.
- **`P4.06-Q3` (Primary-Source Provenance, Multi-Calendar Alignment & WAF-Safe SHA-256)**: Append `14–18` deep-linked `metadata_only` `PrimarySource` rows (zero Grade-D bare-root `/`, zero `full_markdown_snapshot` on proprietary IR/press docs) covering SEC EDGAR TSMC FY2025/FY2024 Form 20-Fs & Q3/Dec 2026 Form 6-Ks, Micron FY2026 Form 10-K & Q1 FY27 Form 10-Q, Lasertec FY2025/FY2026 & `ACTIS A300`/`A200HiT`, Ajinomoto FY2025 & Fine-Techno merger, Ibiden/Unimicron/Shinko (JIC), Shin-Etsu/SUMCO/TOK/JSR (JIC)/Fujifilm, SK Hynix IR & TSMC HBM4 MOU, Samsung Electronics DS/HBM, Amkor–TSMC 10-yr AZ packaging agreement, and independent market-share/counter-evidence sources; cache live fetches under `.cache/raw/spof-east-asia/2026-12-26/` (real SHA-256 on `HTTP 200`, honest `null` on WAF-403/timeout, zero bypass); enforce an explicit **Fiscal Calendar & Currency Alignment Table** (`Dec 31` `NT$`/`KRW`/`¥` vs. `Mar 31` `¥` vs. `Jun 30` `¥` vs. `Sep 3` `US$`).
- **`P4.06-Q4` (`low`/`mid`/`high` Bounds, Multi-Regime Disruption, `P4.04` Join & Counter-Evidence)**: Calibrate `low`/`mid`/`high` bounds on the 4 newly audited nodes (`tsmc-advanced-node`: `5/7/12 yr`, `24/60/84 mo`; `ajinomoto-abf-substrate`: `3/5/8 yr`, `12/24/36 mo`; `japan-wafers-photoresists`: `4/6/10 yr`, `9/18/30 mo`; `hbm-memory`: `3/4/7 yr`, `12/24/36 mo`; preserve `trumpf-lasertec-euv-subsystems`: `6/8/12 yr`, `18/36/48 mo`), pair `tsmc-advanced-node` with a 3-tier disruption model (`<0.25 mo` Hualien seismic recovery vs. `1–6 mo` local shock vs. `24–84 mo` blockade/kinetic), disaggregate Japan's `~45–55%` 300mm wafer share vs. `~80–90%` EUV photoresist share, reconcile live `P4.04` SQLite (`96.29%` TSMC vs. `3.71%` SMIC `2026-Q2` `H100e`) and `P4.03` (`54.465 GW`), audit steelmanned counter-evidence (AZ/JP/DE + Amkor Peoria, Intel 18A/EMIB, Samsung SF2/turnkey HBM4, Rapidus 2nm/glass PLP, glass-core substrates, Micron US/JP + SK Hynix IN + CXMT, Hualien 2024) with bidirectional falsification triggers, append Paper VIII **Finding #41**, and enrich `mech-spof-geopolitics-vs-defense-floor`.
- **`P4.06-Q5` (Mechanical Validator Tightening — Pass `4u`)**: Tighten Pass `4u` in `packages/cli/src/validator.ts` to also require `annual_capacity_ceiling !== null` and `sub_tier_dependencies.length >= 1` whenever `last_audited_at !== null`, and assert both new checks inside `packages/cli/test/pipeline.test.ts`'s Pass `4u` negative test.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Proprietary corporate IR reports, SEC 20-F/10-K/6-K/10-Q filings, Japanese/Korean/Taiwanese earnings releases, and market-research/news citations MUST use `storage_mode: 'metadata_only'` — NEVER `full_markdown_snapshot`.
  - **Zero Anti-Bot / Paywall Bypass**: Use descriptive `User-Agent` headers and `<= 10 req/s` for SEC EDGAR (`www.sec.gov/Archives/edgar/`). If Japanese/Korean corporate IR servers, Bloomberg/Reuters, or TrendForce/Counterpoint return `403`/`401`/Cloudflare/timeout, record honest `content_sha256: null` and NEVER bypass or synthesize hashes.
  - **Non-Investment-Advice & Bidirectional Falsification**: Strictly academic industrial-concentration & geopolitical supply-chain forensics; every monopoly assertion pairs confirming physics/yield barriers with quantitative steelmanned counter-evidence and explicit falsification triggers.
- **Verified Upstream Quirks & Repo Boundaries**:
  - **Four Unaligned Fiscal Calendars & Currencies**:
    - `Dec 31` (`NT$`/`KRW`/`¥`): `TSMC`, `Unimicron`, `Shin-Etsu` (verify Shin-Etsu `Mar 31` vs `Dec 31` during Tick 2 — Shin-Etsu Chemical's fiscal year ends **`Mar 31`**, whereas `SUMCO` and `Tokyo Ohka Kogyo` end **`Dec 31`**! Always verify each company's exact fiscal year-end directly from its cached filing/IR release in Tick 2!), `SK Hynix`, `Samsung Electronics`.
    - `Mar 31` (`¥`): `Ajinomoto` (FY2025 ended `2026-03-31`), `Ibiden`, `Shinko Electric`, `Shin-Etsu Chemical`, `Fujifilm`, `JSR`.
    - `Jun 30` (`¥`): `Lasertec` (FY2025 ended `2025-06-30`; FY2026 ended `2026-06-30`).
    - `~Aug 31 / Sep 3` (`US$`): `Micron Technology` (52/53-week fiscal year: FY2026 ended `2026-09-03`; Q1 FY2027 ended `2026-12-03`).
  - **Corporate Delistings / Restructurings**: `JSR Corporation` was taken private by state-backed `JIC` (delisted 2024; limited post-delisting standalone financial disclosure), `Shinko Electric Industries` underwent a `JIC`-led tender offer & delisting in mid-2025, and `Ajinomoto Fine-Techno` is scheduled for absorption merger into parent `Ajinomoto Co., Inc.` effective `April 1, 2027`.
  - **Direct SEC EDGAR Extraction**: Parse cached `tsm-20251231.htm`, `d896993d20f.htm`, `tsm-fsx20261113x6k.htm`, `tsmcazagm20261216.htm`, `mu-20260903.htm`, and `mu-20261203.htm` directly via Bun/Node scripts in Tick 2 to verify exact audited revenues, node shares (`3nm`/`5nm`/`7nm`), CapEx, geographic revenue/asset splits, overseas fab statuses (AZ/JP/DE), Hualien April 2024 earthquake disclosures, and Micron HBM/CapEx/geographic fab disclosures (Boise, Syracuse, Hiroshima, Taichung, Singapore).
- **YAML / Canonical Preservation**: Preserve all `# Layer` comments in `data/geopolitics/supply-chokepoints.yaml` and all existing comments/records in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`. Keep `DATASET_MANIFEST.length === 55`, `supply_chokepoints === 19`, and `viewsWritten.length === 26`.

---

## Proposed Changes

### Component 1 — Validation & Regression Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Inside **Pass `4u`** (`if (lastAuditedAt !== null)` block, lines ~1685–1705), add two mechanical completeness checks for audited SPOF nodes:
  1. Require `annual_capacity_ceiling !== null && annual_capacity_ceiling.trim().length > 0` (else emit `pass: 'policy'`, `table: 'supply_chokepoints'`, message including `requires non-null annual_capacity_ceiling`).
  2. Require `sub_tier_dependencies.length >= 1` (else emit `pass: 'policy'`, `table: 'supply_chokepoints'`, message including `requires at least 1 sub_tier_dependencies entry`).
- Confirm all 3 existing `P4.05` audited nodes (`zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `asml-euv`) and all 4 newly audited `P4.06` nodes satisfy both checks while unaudited nodes (`last_audited_at: null`) remain unaffected.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Inside the existing `Pass 4u` negative test (lines `1761–1862`), add explicit assertions confirming `p4u-bad-lead` / `p4u-no-source` fail with the new `requires non-null annual_capacity_ceiling` and `requires at least 1 sub_tier_dependencies entry` error messages.
- Keep `expect(report.counts.supply_chokepoints).toBe(19)` (line 46) and `expect(dbResult.viewsWritten.length).toBe(26)` (line 131) intact.

---

### Component 2 — Canonical Organizations & Primary Sources (`data/registries/`, `data/observations/`)

#### [MODIFY] `data/registries/orgs.yaml`
- Append a commented `# Ring 3 — East-Asian Foundry, Substrate, Wafer/Resist, Inspection & HBM Monopolies (P4.06)` block (`111 -> 124` orgs, verifying exact founding years & official URLs in Tick 2; all `org_type: chipmaker`):
  - `ajinomoto` (`Ajinomoto Co., Inc.`, `JP`, `sec_cik: null`, `founded_year: 1909`, `https://www.ajinomoto.com`)
  - `ibiden` (`Ibiden Co., Ltd.`, `JP`, `sec_cik: null`, `founded_year: 1912`, `https://www.ibiden.com`)
  - `unimicron` (`Unimicron Technology Corporation`, `TW`, `sec_cik: null`, `founded_year: 1990`, `https://www.unimicron.com`)
  - `shinko-electric` (`Shinko Electric Industries Co., Ltd.`, `JP`, `sec_cik: null`, `founded_year: 1946`, `https://www.shinko.co.jp`)
  - `shin-etsu` (`Shin-Etsu Chemical Co., Ltd.`, `JP`, `sec_cik: null`, `founded_year: 1926`, `https://www.shinetsu.co.jp`)
  - `sumco` (`SUMCO Corporation`, `JP`, `sec_cik: null`, `founded_year: 1999`, `https://www.sumcosi.com`)
  - `jsr` (`JSR Corporation`, `JP`, `sec_cik: null`, `founded_year: 1957`, `https://www.jsr.co.jp`)
  - `tokyo-ohka-kogyo` (`Tokyo Ohka Kogyo Co., Ltd. (TOK)`, `JP`, `sec_cik: null`, `founded_year: 1940`, `https://www.tok.co.jp`)
  - `fujifilm` (`FUJIFILM Holdings Corporation`, `JP`, `sec_cik: null`, `founded_year: 1934`, `https://holdings.fujifilm.com`)
  - `lasertec` (`Lasertec Corporation`, `JP`, `sec_cik: null`, `founded_year: 1960`, `https://www.lasertec.co.jp`)
  - `sk-hynix` (`SK hynix Inc.`, `KR`, `sec_cik: null`, `founded_year: 1983`, `https://www.skhynix.com`)
  - `samsung-electronics` (`Samsung Electronics Co., Ltd.`, `KR`, `sec_cik: null`, `founded_year: 1969`, `https://www.samsung.com/semiconductor`)
  - `micron` (`Micron Technology, Inc.`, `US`, `sec_cik: "0000723125"`, `founded_year: 1978`, `https://www.micron.com`)

#### [MODIFY] `data/observations/sources.jsonl`
- Live-capture reachable URLs via `curl` (with SEC-compliant `User-Agent`, zero WAF bypass) into gitignored `.cache/raw/spof-east-asia/2026-12-26/`, recording real SHA-256 on `HTTP 200` and honest `content_sha256: null` on WAF-403/timeout hosts.
- Append `14–18` verified deep-linked `metadata_only` `PrimarySource` rows (zero bare-root `/` URLs, zero `full_markdown_snapshot`):
  1. `src-tsmc-20f-fy2025` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/1046179/000162828026025362/tsm-20251231.htm`, `2026-04-16`)
  2. `src-tsmc-20f-fy2024` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/1046179/000119312525083423/d896993d20f.htm`, `2025-04-17` — Hualien Apr 2024 quake & YoY baseline)
  3. `src-tsmc-q3-2026-6k` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/1046179/000104617926000801/tsm-fsx20261113x6k.htm`, `2026-11-13` — Q3 2026 interim financials; also inspect `tsmcazagm20261216.htm` / `tsm-revenue20261210.htm`)
  4. `src-amkor-tsmc-arizona-packaging-2026` (`policy_doc` / `lab_blog`, verified deep `amkor.com` / `tsmc.com` press release on US Arizona advanced packaging partnership)
  5. `src-lasertec-fy2026-results` (`policy_doc`, verified deep `lasertec.co.jp` FY2026 [ended Jun 30, 2026] earnings / ACTIS A300 & A200HiT release)
  6. `src-ajinomoto-fy2025-abf-finetech` (`policy_doc`, verified deep `ajinomoto.com` / `ajinomoto.co.jp` FY2025 Functional Materials & Fine-Techno absorption merger disclosure)
  7. `src-ibiden-fy2025-2026-substrates` (`policy_doc`, verified deep `ibiden.com` IR results/forecast for Electronics / FC-BGA ABF substrates)
  8. `src-unimicron-fy2025-annual-report` (`policy_doc`, verified deep `unimicron.com` FY2025 IR / revenue disclosure)
  9. `src-shinko-electric-jic-buyout-2025` (`policy_doc`, verified deep `shinko.co.jp` / JIC tender-offer & delisting release)
  10. `src-shin-etsu-sumco-300mm-wafers-2026` (`policy_doc`, verified deep `shinetsu.co.jp` and/or `sumcosi.com` FY2025/2026 IR release — split into 2 rows if both resolve cleanly)
  11. `src-tok-jsr-fujifilm-euv-resists-2026` (`policy_doc`, verified deep `tok.co.jp` / `jsr.co.jp` JIC privatization / `fujifilm.com` EUV photoresist IR releases — split cleanly where distinct deep URLs verify)
  12. `src-sk-hynix-hbm4-tsmc-mou-2024` (`policy_doc`, verified deep `news.skhynix.com` TSMC HBM4 base-die & CoWoS collaboration release + FY2025/2026 earnings release)
  13. `src-samsung-electronics-ds-hbm-2026` (`policy_doc`, verified deep `news.samsung.com` / `samsung.com` DS/HBM3E/HBM4 2025–2026 results/roadmap release)
  14. `src-micron-10k-fy2026` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/723125/000072312526000023/mu-20260903.htm`, `2026-10-09`)
  15. `src-micron-10q-q1-fy2027` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/723125/000072312526000044/mu-20261203.htm`, `2026-12-18`)
  16. `src-trendforce-cowos-hbm-shares-2026` / `src-counterpoint-hbm-shares-2026` (`dataset_doc` / `media_interview`, verified deep URLs for 2025–2026 CoWoS wpm capacity & HBM3E/HBM4 vendor shares + CXMT/Intel 18A/glass-core counter-evidence; honest `null` SHA on WAF-403 hosts)

---

### Component 3 — Canonical SPOF DAG Nodes, Dossier, Synthesis & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Preserve all `# Layer` comments, all `19` node IDs, and all existing `upstream_dependency_ids` (zero cycles, zero regressions on `P4.05` nodes). Enrich **5 nodes** (4 newly audited → `7/19` audited + completing `Lasertec` in `trumpf-lasertec-euv-subsystems`):
  1. **`trumpf-lasertec-euv-subsystems`** *(complete deferred `Lasertec` Yokohama half from `P4.05`)*: update `natural_hazard_and_climate_risk` (Yokohama/Kanto seismic exposure), `annual_capacity_ceiling` (append verified Lasertec FY2025 `¥251.48B` / FY2026 `¥230.49B` sales, `¥237.50B` rebounding orders, `ACTIS A150`/`A300` High-NA anamorphic + `A200HiT` 3× throughput wafer-fab monitoring), `key_sites` (replace deferred note on `Yokohama, Kanagawa, JP` with Lasertec HQ & Innovation Park), `sub_tier_dependencies` (Lasertec proprietary `URASHIMA` high-brightness 13.5nm EUV light source & anamorphic optics; direct EUV photomask-qualification dependency for `tsmc-advanced-node` and `hbm-memory`), append `src-lasertec-fy2026-results` to `primary_source_ids`, update `notes` (closing `P4.05` deferral).
  2. **`tsmc-advanced-node`** *(newly audited)*: `lead_time_years_low: 5`, `lead_time_to_diversify_years: 7`, `lead_time_years_high: 12`, `halt_months_low: 24`, `estimated_global_halt_months_if_failed: 60`, `halt_months_high: 84`, `annual_capacity_ceiling` (audited FY2025 20-F revenue `NT$3,809B` / `~US$121.4B`, exact `3nm`/`5nm`/`<=7nm` wafer shares, FY25 CapEx & 2026 `$52–56B` guidance, CoWoS `~80k wpm` exit-2025 → `~120–130k wpm` exit-2026), `key_sites` (`Hsinchu Science Park Fab 12/20 & AP`, `Taichung Science Park Fab 15`, `Tainan Science Park Fab 18 [3nm/5nm] & AP`, `Kaohsiung Fab 22 [2nm]`, `Chiayi AP7 [CoWoS]`, `Phoenix, AZ, US [Fab 21: N4 live, N3 H2 2027, N2+ later; Amkor Peoria packaging]`, `Kumamoto, JP [JASM Fab 23: 40/28/22/16/12nm live, Fab 2 expanding to 3nm]`, `Dresden, DE [ESMC Fab 24: 28/22/16/12nm automotive]`), `sub_tier_dependencies` (`ASML EUV/High-NA scanners`, `Lasertec ACTIS actinic EUV mask inspection`, `Japanese 300mm wafers & EUV photoresists`, `Ajinomoto ABF & Ibiden/Unimicron substrates`, `US EDA triopoly PDKs`, `Taiwan high-voltage grid & >85% reclaimed fab water`), `primary_source_ids`, `last_audited_at: "2026-12-26"`, updated 3-tier hazard/resilience/notes.
  3. **`ajinomoto-abf-substrate`** *(newly audited)*: `lead_time_years_low: 3`, `lead_time_to_diversify_years: 5`, `lead_time_years_high: 8`, `halt_months_low: 12`, `estimated_global_halt_months_if_failed: 24`, `halt_months_high: 36`, `annual_capacity_ceiling` (Ajinomoto Fine-Techno FY25 `¥98.4B` sales / `¥53.0B` OP `~53.9%` OPM + Gunma varnish expansion; Ibiden Electronics `~¥385B` FY26 forecast / Ono & Gama plants; Unimicron FY25 `NT$131.2B`; Shinko Electric FY25 `¥215.0B` post-JIC delisting), `key_sites` (`Kawasaki & Gunma, JP [Ajinomoto Fine-Techno ABF film/varnish]`, `Ogaki / Ono / Gama, Gifu, JP [Ibiden FC-BGA]`, `Taoyuan / Hsinchu, TW [Unimicron ABF]`, `Nagano, JP [Shinko Electric]`), `sub_tier_dependencies` (`Ultra-low-CTE silica filler & epoxy thermoset resin chemistry`, `Laser micro-via drilling & semi-additive copper plating tools`, `High-layer-count (>16–20L) FC-BGA warpage metrology`), `primary_source_ids`, `last_audited_at: "2026-12-26"`.
  4. **`japan-wafers-photoresists`** *(newly audited)*: `lead_time_years_low: 4`, `lead_time_to_diversify_years: 6`, `lead_time_years_high: 10`, `halt_months_low: 9`, `estimated_global_halt_months_if_failed: 18`, `halt_months_high: 30`, `annual_capacity_ceiling` (Shin-Etsu `~26–29%` + SUMCO `~18–22%` = `~45–55%` global 300mm wafers [higher in <3nm epi]; TOK/JSR/Fujifilm/Shin-Etsu `~80–90%` global EUV photoresists & ultra-pure etchants), `key_sites` (`Fukushima / Niigata / Gunma [Isesaki], JP [Shin-Etsu wafers & resists]`, `Saga [Imari] / Nagasaki / Chitose, JP [SUMCO 300mm wafers]`, `Yokkaichi, Mie, JP [JSR — JIC privatized 2024]`, `Kanagawa / Kumamoto / Koriyama, JP [TOK EUV resists]`, `Shizuoka / Oita, JP & TW/US/BE localized hubs [Fujifilm]`), `sub_tier_dependencies` (`Spruce Pine UHPQ crucibles for 300mm Czochralski ingot pulling`, `11N electronic-grade polysilicon`, `Fluorinated polymers, photoacid generators & metal-oxide resist [MOR] precursors`, `Ultra-high-purity HF/etchant distillation`), `primary_source_ids`, `last_audited_at: "2026-12-26"`.
  5. **`hbm-memory`** *(newly audited)*: `lead_time_years_low: 3`, `lead_time_to_diversify_years: 4`, `lead_time_years_high: 7`, `halt_months_low: 12`, `estimated_global_halt_months_if_failed: 24`, `halt_months_high: 36`, `annual_capacity_ceiling` (audited Micron FY26 10-K / Q1 FY27 10-Q revenue & CapEx + SK Hynix `~50%`, Samsung `~33–38%`, Micron `~18–22%` mid-2026 HBM revenue shares; 12H HBM3E maturity & 2026 HBM4 2,048-bit logic base-die ramp), `key_sites` (`Icheon & Cheongju [M15X], KR [SK Hynix DRAM/HBM]`, `Pyeongtaek & Hwaseong, KR [Samsung DS DRAM/HBM/4nm base die]`, `Hiroshima, JP & Taichung, TW [Micron HBM volume fabs]`, `Boise, ID & Clay, NY, US [Micron CHIPS expansion]`, `West Lafayette, IN, US [SK Hynix planned HBM packaging]`), `sub_tier_dependencies` (`ASML EUV DRAM lithography [1a/1b/1c nodes] & Lasertec actinic inspection`, `TSMC 12nm/4nm logic base-die foundry [SK Hynix HBM4 MOU]`, `MR-MUF [SK Hynix] / TC-NCF [Samsung/Micron] thermal compression & hybrid-bonding tools [Hanmi / ASMPT / Besi]`, `Ultra-thin TSV wafer grinding & known-good-die test handlers`), `primary_source_ids`, `last_audited_at: "2026-12-26"`.

#### [NEW] `content/macro/spof-east-asia-silicon-hbm.md`
- Complete SQLite-anchored forensic dossier structured across 7 sections:
  1. **Executive Summary & Multi-Calendar / Multi-Currency Alignment Table** (explicitly contrasting `Dec 31`, `Mar 31`, `Jun 30`, and `Sep 3` fiscal periods across `NT$`, `¥`, `KRW`, `US$`).
  2. **TSMC Foundry & CoWoS Monopoly Audit** (audited FY2024–FY2025 Form 20-F & Q3/Dec 2026 6-K metrics, `3nm`/`5nm`/`<=7nm` revenue shares, `2nm` Fab 20/22 ramp, CoWoS-S/CoWoS-L `80k -> 120–130k wpm`, overseas AZ Fab 21 / Amkor Peoria 10-yr deal / JASM Kumamoto / ESMC Dresden node & packaging lag, and 3-tier disruption model incl. April 2024 Hualien M7.4 recovery).
  3. **Packaging Substrates (`Ajinomoto` ABF + `Ibiden` / `Unimicron` / `Shinko Electric`)**: Fine-Techno `~53.9%` operating margin & Apr 2027 parent merger, JIC Shinko Electric delisting, FC-BGA warpage ceiling, 2020 Unimicron fire base rate, and glass-core challenger assessment.
  4. **Japan's Wafer, Photoresist & Actinic Inspection Chokepoints (`Shin-Etsu` / `SUMCO`, `JSR` / `TOK` / `Fujifilm`, `Lasertec`)**: disaggregating `~45–55%` 300mm wafers vs. `~80–90%` EUV photoresists vs. `100%` `Lasertec` actinic EUV mask inspection (`ACTIS A150`/`A300`/`A200HiT`, `URASHIMA` source, closing `P4.05` deferral), JSR JIC privatization, 2019 Japan–Korea export controls, and Tohoku/Noto seismic resilience.
  5. **HBM3E/HBM4 Triopoly (`SK Hynix`, `Samsung Electronics`, `Micron Technology`) & the HBM4↔TSMC Coupling**: audited Micron FY26 10-K / Q1 FY27 10-Q + SK Hynix/Samsung mid-2026 share convergence, MR-MUF vs. TC-NCF yields, 2,048-bit HBM4 logic base die pulling SK Hynix directly into TSMC's Taiwan logic chokepoint vs. Samsung's turnkey IDM attempt, and Korean Peninsula vs. JP/TW/US site dispersion.
  6. **Live SQLite Cross-Reconciliation With `P4.03`, `P4.04` & `P4.05`**: Exact `chip_supply` join proving **`96.29%` (`30.479M / 31.654M H100e`)** of `2026-Q2` global compute is TSMC-fabricated (even higher than `P4.05`'s `95.05%` non-China EUV share because China-compliant NVIDIA/AMD chips are also fabbed at TSMC) vs. **`3.71%` (`1.175M H100e`)** on domestic SMIC silicon, overlaid against `P4.03`'s `54.465 GW` planned data-center demand.
  7. **Steelmanned Counter-Evidence & Bidirectional Falsification Triggers**: AZ/Amkor/JASM/ESMC reshoring, Intel `18A/14A` + EMIB/Foveros, Samsung `SF2` + turnkey HBM4, Rapidus `2nm` + glass PLP, glass-core substrates vs. ABF, Micron Boise/Syracuse/Hiroshima + SK Hynix Indiana + CXMT HBM, and Hualien M7.4 24h recovery — paired with quantitative bull-falsification and bear-confirmation triggers.

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #41** (`find-east-asia-foundry-substrate-chemical-hbm-chokepoint-coupling-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, and `P4.06` + `P4.04` `source_ids`).
- Update `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` to append verified `P4.06` `source_ids` and incorporate TSMC `96.29%` `H100e` / HBM4 base-die / Lasertec / ABF quantification.
- Update `ATTRIBUTION.md` (TSMC SEC 20-F/6-K, Micron SEC 10-K/10-Q, Lasertec, Ajinomoto, Ibiden, Unimicron, Shinko, Shin-Etsu, SUMCO, JSR, TOK, Fujifilm, SK Hynix, Samsung Electronics).
- Update `AGENTS.md` §6 with verified East-Asian SPOF quirks (4 fiscal calendars/currencies, JSR/Shinko JIC delistings, Ajinomoto Fine-Techno Apr 2027 merger, HBM4 base-die↔TSMC coupling, `96.29%` TSMC vs. `95.05%` non-China `H100e` distinction, and Pass `4u` tightened `annual_capacity_ceiling` + `sub_tier_dependencies` requirements).
- Mark **`P4.06` as `[x]`** in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT id, upstream_count, downstream_dependents_count, top_country_concentration_pct, lead_time_years_low, lead_time_to_diversify_years, lead_time_years_high, halt_months_low, estimated_global_halt_months_if_failed, halt_months_high, audited_flag, primary_source_count, site_count, sub_tier_count FROM v_supply_chokepoints_dag ORDER BY audited_flag DESC, downstream_dependents_count DESC, id;"`
   - `bun run query "SELECT COUNT(*) AS total_nodes, SUM(CASE WHEN last_audited_at IS NOT NULL THEN 1 ELSE 0 END) AS audited_nodes FROM supply_chokepoints;"` *(MUST equal `19` / `7`!)*
   - `bun run query "SELECT id, name, country_iso2, sec_cik, founded_year FROM orgs WHERE id IN ('tsmc','ajinomoto','ibiden','unimicron','shinko-electric','shin-etsu','sumco','jsr','tokyo-ohka-kogyo','fujifilm','lasertec','sk-hynix','samsung-electronics','micron') ORDER BY id;"` *(MUST return `14` rows!)*
   - `bun run query "SELECT vendor_org_id, is_china_market, ROUND(SUM(cumulative_h100_eq_millions),4) AS h100e_m FROM chip_supply WHERE period_quarter = '2026-Q2' GROUP BY vendor_org_id, is_china_market ORDER BY h100e_m DESC;"`
   - `bun run search "CoWoS"` and `bun run search "ACTIS"` and `bun run search "HBM4"` (verify FTS5 indexing across enriched nodes).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check TSMC FY2025 Form 20-F audited revenue/CapEx/node shares against Q3/Nov 2026 Form 6-Ks and Epoch AI `P4.04` `chip_supply` TSMC-fabricated volume (`96.29%` of `2026-Q2` `H100e`).
   - Cross-check Micron FY2026 Form 10-K / Q1 FY2027 Form 10-Q HBM disclosures against SK Hynix/Samsung IR and independent Counterpoint/TrendForce mid-2026 HBM3E/HBM4 share trackers.
   - Verify exact live URLs and honest `content_sha256` (`null` on WAF-403/timeout hosts, zero bypass) for every new `PrimarySource`.
   - Stress-test steelmanned counter-evidence: AZ Fab 21 + Amkor Peoria 10-yr deal, Intel 18A/EMIB, Samsung SF2/turnkey HBM4, Rapidus 2nm/glass PLP, glass-core substrates vs. ABF, Micron US/JP + CXMT HBM, and Hualien M7.4 24h recovery.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/cli/test/pipeline.test.ts packages/schema/test/schema.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.06): audit East-Asian foundry, substrate, chemical, inspection & HBM monopolies" --branch auto/phases-4-8 --mode implement --unit phase_4_step_06 --step P4.06 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.06 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
