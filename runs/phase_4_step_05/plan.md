# Implementation Plan — `P4.05` (Company SPOF Audit — European Lithography & Optical Monopolies: `ASML`, `Carl Zeiss SMT`, `TRUMPF`)

## Goal Description
Conduct a forensic, primary-source company-level audit of Europe's extreme ultraviolet (EUV) lithography triopoly — **`ASML`** (Veldhoven, NL — 100% EUV / High-NA EUV scanner monopoly; wholly-owned `Cymer` San Diego LPP source & `ASML Berlin` wafer-clamp sites), **`Carl Zeiss SMT`** (Oberkochen / Wetzlar, DE — 100% ultra-smooth EUV Bragg mirrors & optical columns; 24.9% ASML stake), and **`TRUMPF`** (Ditzingen / Schramberg, DE — exclusive 30–40 kW+ CO₂ tin-plasma drive laser amplifiers) — preserving the **19-node `supply_chokepoints` DAG** and **55-table manifest**. Extend `SupplyChainChokepointSchema` additively with `9` structured forensic fields (`primary_source_ids`, `key_sites`, `annual_capacity_ceiling`, `low`/`mid`/`high` lead-time and halt bounds, `sub_tier_dependencies`, `last_audited_at`), register `carl-zeiss-smt` and `trumpf` in `orgs.yaml`, append `8–10` deep-linked primary sources in `sources.jsonl`, ship `validator.ts` **Pass `4u`** + SQLite view #25 **`v_supply_chokepoints_dag`** (`26` JSON exports), author SQLite-anchored dossier `content/macro/spof-europe-euv-monopolies.md`, append Paper VIII **Finding #40**, and link `P4.05` evidence into `mech-spof-geopolitics-vs-defense-floor`.

**`ROADMAP.md` Completion Gate**: Quantify audited revenues, annual capacity ceilings, single-site fire/sabotage concentration (incl. Jan 3, 2022 Berlin wafer-clamp fire precedent), sub-tier material dependencies (`Schott ZERODUR`, `Corning ULE`, `Coherent/II-VI` ZnSe & diamond optics), replacement lead times (`low`/`mid`/`high`), installed-base maintenance/remote-disablement tether, and steelmanned counter-evidence (China Shenzhen EUV prototype, Canon `FPA-1200NZ2C` NIL, DUV multi-patterning).

---

## Locked Decisions From `grill.md`
- **`P4.05-Q1` (19-Node DAG Preservation, Composite Node & Additive Schema)**: Keep the 19-node DAG topology intact (preserving `packages/cli/test/pipeline.test.ts:46` `expect(report.counts.supply_chokepoints).toBe(19)` and all `19-node` citations across `AGENTS.md`/`SPEC.md`/`ROADMAP.md`/`mechanisms.yaml`); document `trumpf-lasertec-euv-subsystems` as a composite multi-sub-monopoly node (`P4.05` audits TRUMPF + Cymer; `P4.06` audits Lasertec Yokohama); extend `SupplyChainChokepointSchema` strictly additively with `9` nullable/defaulted fields (`primary_source_ids`, `key_sites`, `annual_capacity_ceiling`, `lead_time_years_low`, `lead_time_years_high`, `halt_months_low`, `halt_months_high`, `sub_tier_dependencies`, `last_audited_at`) and add `key_sites`, `annual_capacity_ceiling`, and `sub_tier_dependencies` to `supply_chokepoints` FTS5 `searchFields` in `manifest.ts`.
- **`P4.05-Q2` (Organization Registry & Subsidiary Scope)**: Append `carl-zeiss-smt` (`Carl Zeiss SMT GmbH`, `org_type: chipmaker`, `country_iso2: DE`, `sec_cik: null`, `founded_year: 2001`, `official_urls: ["https://www.zeiss.com/semiconductor-manufacturing-technology"]`) and `trumpf` (`TRUMPF SE + Co. KG`, `org_type: chipmaker`, `country_iso2: DE`, `sec_cik: null`, `founded_year: 1923`, `official_urls: ["https://www.trumpf.com"]`) to `data/registries/orgs.yaml`; keep Cymer (San Diego, acquired 2013) and ASML Berlin (ex-Berliner Glas, acquired 2020) as wholly-owned divisions/sites inside `asml` (`sec_cik: "0000937966"`).
- **`P4.05-Q3` (Primary-Source Provenance, Live SHA-256 & Non-Bypass Hygiene)**: Append `8–10` dedicated, deep-linked `PrimarySource` rows (`metadata_only` or `structured_digest_only`, zero bare-root `/` URLs, zero `full_markdown_snapshot` on proprietary `All-Rights-Reserved` IR documents) covering ASML FY 2025 Form 20-F, ASML FY 2022 Form 20-F (Berlin fire), ASML Q3 2026 results/capacity update, ASML 2024 Investor Day roadmap, ZEISS Group FY 2025/26 Annual Report, TRUMPF FY 2025/26 Annual Report & EUV laser documentation, sub-tier material specs (Schott ZERODUR / Corning ULE, Coherent ZnSe/diamond optics), and geopolitical/alternative-lithography counter-evidence (Bloomberg May 2024 remote disablement, Reuters Shenzhen EUV prototype, Canon `FPA-1200NZ2C` NIL); cache live responses in `.cache/raw/spof-europe/<YYYY-MM-DD>/` with real SHA-256 on `HTTP 200` and honest `content_sha256: null` on WAF-403 hosts (zero anti-bot bypass, zero synthetic SHAs), and link all 3 European EUV nodes via `primary_source_ids`.
- **`P4.05-Q4` (`low`/`mid`/`high` Bounds, Two-Regime Disruption & Counter-Evidence)**: Calibrate `low`/`mid`/`high` bounds across all 3 European EUV nodes (`zeiss-euv-mirrors`: diversify `10/12/18 yr`, halt `24/48/60 mo`; `trumpf-lasertec-euv-subsystems`: diversify `6/8/12 yr`, halt `18/36/48 mo`; `asml-euv`: diversify `8/10/15 yr`, halt `24/48/60 mo`); model localized subcomponent incidents (`1–6 mo` empirical recovery, Berlin 2022) vs. catastrophic new-tool hub loss (`24–60 mo` capacity freeze) vs. installed-base maintenance/consumable/software cutoff (`3–12 mo` degradation, May 2024 remote-disablement tether); triangulate directly against live SQLite `P4.04` `chip_supply` (`39.247M H100e` carried-forward, `95.05%` non-China vs. `4.95%` China `2.94×` density penalty) and `P4.03` `data_centers` (`54.465 GW` planned facility); audit steelmanned counter-evidence (China Shenzhen EUV prototype / `SiCarrier` / `SMEE` / LPP-LDP-SSMB, Canon `FPA-1200NZ2C` NIL, DUV SAQP multi-patterning, 2022 Berlin recovery) with bidirectional falsification triggers; append Paper VIII **Finding #40** (`find-europe-euv-triopoly-capacity-ceiling-and-asymmetric-disruption-2026`); and link `P4.05` `source_ids` into `mech-spof-geopolitics-vs-defense-floor`.
- **`P4.05-Q5` (Mechanical Validator Gate `Pass 4u`, `v_supply_chokepoints_dag` & Tests)**: Add `validator.ts` **Pass `4u`** right after Pass `4t` enforcing (1) monotonic `lead_time_years_low <= lead_time_to_diversify_years <= lead_time_years_high` and `halt_months_low <= estimated_global_halt_months_if_failed <= halt_months_high` (whenever non-null), (2) audited-node completeness (`last_audited_at !== null` requires `primary_source_ids.length >= 1` and `key_sites.length >= 1`), and (3) non-self-dependency (`!upstream_dependency_ids.includes(id)`) alongside `manifest.ts` Pass 3 FK check on `primary_source_ids -> sources` (+ negative unit tests in `packages/cli/test/pipeline.test.ts`); add SQLite view #25 **`v_supply_chokepoints_dag`** (`25` SQL views / `26` JSON exports in `dist/views/`, updating `pipeline.test.ts:131` `viewsWritten.length` from `25` → `26`).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Proprietary corporate IR filings, Form 20-Fs, press releases, and news reports MUST use `storage_mode: 'metadata_only'` or `'structured_digest_only'` — NEVER `full_markdown_snapshot`.
  - **Zero Anti-Bot / Paywall Bypass**: Use descriptive `User-Agent` headers and `<= 10 req/s` for SEC EDGAR (`data.sec.gov` / `www.sec.gov/Archives/edgar/`); record honest `content_sha256: null` on WAF-403 hosts (e.g., Bloomberg/Reuters paywalls or Cloudflare gates). Never invent synthetic SHA-256 hashes.
  - **Non-Investment-Advice & Zero Ad Hominem**: Strictly academic semiconductor supply-chain & industrial-concentration analysis anchored to audited public filings.
  - **Bidirectional Falsification**: Every empirical claim pairs confirming constraints (5,000-supplier complexity, picometer mirrors, 24.9% equity lock-in) with steelmanned falsification thresholds (China domestic EUV HVM, NIL defect/overlay breakthroughs, DUV multi-patterning).
- **Verified Upstream Quirks & Repo Boundaries**:
  - **ASML Form 20-F XBRL / HTML Quirks**: ASML FY 2025 Form 20-F (`000162828026011378/asml-20251231.htm`, `1.40M` stripped chars) is directly fetchable via `www.sec.gov` with descriptive `User-Agent`; extract exact FY23/FY24/FY25 EUV unit shipments, Low-NA vs. High-NA (`EXE:5000`/`EXE:5200B`) deliveries, installed-base sales, and Carl Zeiss SMT related-party purchases (`€3,325.9M`, `€3,946.5M`, `€4,406.9M`) directly from the cached HTML file in Tick 2 rather than relying on search snippets.
  - **Composite Node Accounting**: `trumpf-lasertec-euv-subsystems` intentionally keeps all 3 sub-monopolies inside 1 DAG node to preserve `19`-node count invariants (`pipeline.test.ts:46`); document clearly that `P4.05` audits `TRUMPF` + `Cymer` and `P4.06` completes `Lasertec` Yokohama.
  - **ZEISS & TRUMPF Fiscal Calendars**: ZEISS Group fiscal year ends `Sept 30` (FY `2025/26` reported Dec 2026); TRUMPF fiscal year ends `June 30` (FY `2025/26` reported late 2026); ASML fiscal year ends `Dec 31`. Always label exact fiscal period boundaries so revenue comparisons never mix unaligned horizons silently.
- **YAML / Canonical Preservation**: Preserve all `# Layer` comments in `data/geopolitics/supply-chokepoints.yaml` and all existing comments/records in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`. Keep `DATASET_MANIFEST.length === 55` and `supply_chokepoints` row count at **`19`**.

---

## Proposed Changes

### Component 1 — Schemas & Manifest (`packages/schema`)

#### [MODIFY] `packages/schema/src/history.ts`
- Import `IsoDateSchema` from `./common.ts`.
- Extend `SupplyChainChokepointSchema` strictly additively with `9` nullable/defaulted fields:
  - `primary_source_ids: z.array(SlugIdSchema).default([])`
  - `key_sites: z.array(z.string().min(1)).default([])`
  - `annual_capacity_ceiling: z.string().min(1).nullable().default(null)`
  - `lead_time_years_low: z.number().nonnegative().nullable().default(null)`
  - `lead_time_years_high: z.number().nonnegative().nullable().default(null)`
  - `halt_months_low: z.number().nonnegative().nullable().default(null)`
  - `halt_months_high: z.number().nonnegative().nullable().default(null)`
  - `sub_tier_dependencies: z.array(z.string().min(1)).default([])`
  - `last_audited_at: IsoDateSchema.nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- In the `supply_chokepoints` manifest entry (around lines 673–691; total table count stays **`55`**):
  - Append `{ field: 'primary_source_ids', targetTable: 'sources', isArray: true }` to `fks`.
  - Append `'key_sites'`, `'annual_capacity_ceiling'`, `'sub_tier_dependencies'` to `searchFields.body`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add unit tests for extended `SupplyChainChokepointSchema`:
  1. Valid audited node with `primary_source_ids`, `key_sites`, `annual_capacity_ceiling`, `lead_time_years_low/high`, `halt_months_low/high`, `sub_tier_dependencies`, `last_audited_at`.
  2. Valid legacy unaudited node omitting all `9` new fields (defaults populate cleanly).
  3. Invalid negative `lead_time_years_low` / `halt_months_high`.
  4. Invalid `last_audited_at` date format.

---

### Component 2 — Validation, SQLite View & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4u`** right after Pass `4t` validating every row in `parsed.supply_chokepoints`:
  1. Non-self-dependency: reject if `upstream_dependency_ids` includes `row.id`.
  2. Monotonic lead-time bounds (whenever non-null): `lead_time_years_low <= lead_time_to_diversify_years` and `lead_time_to_diversify_years <= lead_time_years_high` (and `low <= high` if both set).
  3. Monotonic halt-month bounds (whenever non-null and `estimated_global_halt_months_if_failed !== null`): `halt_months_low <= estimated_global_halt_months_if_failed` and `estimated_global_halt_months_if_failed <= halt_months_high` (and `low <= high` if both set).
  4. Audited-node completeness: whenever `last_audited_at !== null`, require `primary_source_ids.length >= 1` and `key_sites.length >= 1`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add SQLite view #25 **`v_supply_chokepoints_dag`** (`25` SQL views → **26 JSON exports** in `dist/views/` including `summary.json`), exposing:
  - `id`, `name`, `category`, `dominant_geography`, `country_iso2s`, `key_monopoly_companies`
  - `top_country_concentration_pct`, `kinetic_or_embargo_risk_level`
  - `upstream_count` (`json_array_length(COALESCE(sc.upstream_dependency_ids, '[]'))`)
  - `downstream_dependents_count` (correlated count of rows `child` whose `json_each(child.upstream_dependency_ids)` contains `sc.id`)
  - `lead_time_years_low`, `lead_time_to_diversify_years`, `lead_time_years_high`
  - `halt_months_low`, `estimated_global_halt_months_if_failed`, `halt_months_high`
  - `annual_capacity_ceiling`, `audited_flag` (`CASE WHEN sc.last_audited_at IS NOT NULL THEN 1 ELSE 0 END`), `last_audited_at`
  - `primary_source_count`, `site_count`, `sub_tier_count`
  - Ordered by `downstream_dependents_count DESC, top_country_concentration_pct DESC, id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(report.counts.supply_chokepoints).toBe(19)` (line 46).
- Update `expect(dbResult.viewsWritten.length).toBe(25)` → `26` (line 131).
- Add negative unit tests for **Pass `4u`** (mirroring Pass `4s`/`4t` style):
  1. Inverted `lead_time_years_low > lead_time_to_diversify_years` rejected.
  2. Inverted `halt_months_high < estimated_global_halt_months_if_failed` rejected.
  3. `last_audited_at` set with empty `primary_source_ids: []` rejected.
  4. `last_audited_at` set with empty `key_sites: []` rejected.
  5. Self-dependency (`id` inside `upstream_dependency_ids`) rejected.
  6. Dangling `primary_source_ids` FK rejected by Pass 3.

---

### Component 3 — Canonical Data, Dossier, Synthesis & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml`
- Verify `Carl Zeiss SMT GmbH` exact legal founding/spinout year (`2001`) during Tick 2; append `carl-zeiss-smt` and `trumpf` (`founded_year: 1923`) preserving all comments:
  - `carl-zeiss-smt`: `org_type: chipmaker`, `country_iso2: DE`, `sec_cik: null`, `official_urls: ["https://www.zeiss.com/semiconductor-manufacturing-technology"]`
  - `trumpf`: `org_type: chipmaker`, `country_iso2: DE`, `sec_cik: null`, `official_urls: ["https://www.trumpf.com"]`

#### [MODIFY] `data/observations/sources.jsonl`
- Live-capture (via `curl` with descriptive `User-Agent`, zero WAF bypass) into gitignored `.cache/raw/spof-europe/2026-12-26/`, recording real SHA-256 on `HTTP 200` and honest `content_sha256: null` on WAF-403/paywall hosts.
- Append `8–10` verified deep-linked `metadata_only` `PrimarySource` rows (zero bare-root `/` URLs, zero `full_markdown_snapshot` on `All-Rights-Reserved` docs):
  1. `src-asml-20f-fy2025` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/937966/000162828026011378/asml-20251231.htm`, `2026-02-25`)
  2. `src-asml-20f-fy2022-berlin-fire` (`sec_filing`, `https://www.sec.gov/Archives/edgar/data/937966/000093796623000014/asml-20221231.htm`, `2023-02-15`)
  3. `src-asml-q3-2026-results` (`earnings_call` / `policy_doc`, verified live `asml.com` Q3 2026 press release URL, `2026-10-14`)
  4. `src-asml-investor-day-2024` (`policy_doc`, verified live `asml.com` 2024 Investor Day press release/roadmap URL)
  5. `src-zeiss-annual-report-fy2025-26` (`policy_doc`, verified live `zeiss.com` FY 2025/26 Annual Report press release URL, `2026-12-*`)
  6. `src-trumpf-annual-report-fy2025-26` (`policy_doc`, verified live `trumpf.com` FY 2025/26 Annual Report / EUV laser release URL)
  7. `src-subtier-euv-mirror-blanks-optics` (`policy_doc`, verified deep URL for Schott ZERODUR / Corning ULE EUV mirror blank specs & Coherent ZnSe/diamond optics — split into 2 rows if both reach distinct deep URLs cleanly)
  8. `src-bloomberg-asml-remote-disable-2024` (`media_interview`, verified deep URL covering May 2024 ASML/TSMC remote-disablement reporting; honest `null` SHA if paywalled/403)
  9. `src-reuters-china-euv-prototype-2025` (`media_interview`, verified deep URL on Shenzhen 13.5nm EUV prototype counter-evidence; honest `null` SHA if WAF-403)
  10. `src-canon-nil-fpa1200nz2c` (`lab_blog` / `policy_doc`, verified live Canon `FPA-1200NZ2C` NIL release/product page URL)
- Extract exact `FY2023`/`FY2024`/`FY2025` EUV unit counts, High-NA `EXE:5000`/`EXE:5200B` shipment/revenue recognition counts, total net sales, installed-base sales, employee/supplier count, and `Carl Zeiss SMT` related-party purchases directly from the cached ASML FY 2025 Form 20-F HTML.

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Preserve all `# Layer` comments and all `19` node IDs. Enrich **only** the `3` European EUV nodes audited in `P4.05` (leaving the other `16` nodes untouched for `P4.06`–`P4.10` / `P5.03`):
  1. **`zeiss-euv-mirrors`**: `lead_time_years_low: 10`, `lead_time_to_diversify_years: 12`, `lead_time_years_high: 18`, `halt_months_low: 24`, `estimated_global_halt_months_if_failed: 48`, `halt_months_high: 60`, `key_sites` (`Oberkochen, DE`, `Wetzlar, DE`, `Roßdorf, DE` if verified in annual report), `annual_capacity_ceiling`, `sub_tier_dependencies` (`Schott ZERODUR glass-ceramic blanks (Mainz, DE)`, `Corning ULE titanium-silicate blanks (Canton, NY, US)`, `Mo/Si Bragg coating & metrology tooling`), `primary_source_ids`, `last_audited_at: "2026-12-26"`, updated hazard/resilience/notes citing `€6.144B` FY25/26 SMT revenue, `€4,406.9M` ASML purchases, `24.9%` ASML stake & FCF-floor prepayments, and `~25,000 m²` Oberkochen expansion.
  2. **`trumpf-lasertec-euv-subsystems`**: `lead_time_years_low: 6`, `lead_time_to_diversify_years: 8`, `lead_time_years_high: 12`, `halt_months_low: 18`, `estimated_global_halt_months_if_failed: 36`, `halt_months_high: 48`, `key_sites` (`Ditzingen, DE`, `Schramberg, DE` [TRUMPF], `San Diego, CA, US` [Cymer/ASML LPP source], `Yokohama, JP` [Lasertec — audited in P4.06]), `annual_capacity_ceiling`, `sub_tier_dependencies` (`Coherent (ex-II-VI) ZnSe infrared optics & synthetic diamond heat-spreader windows`, `ultra-pure molten tin droplet generator & high-voltage RF amplifiers`, `Lasertec actinic mask inspection (deferred to P4.06)`), `primary_source_ids`, `last_audited_at: "2026-12-26"`, explicitly documenting the composite-node boundary.
  3. **`asml-euv`**: `lead_time_years_low: 8`, `lead_time_to_diversify_years: 10`, `lead_time_years_high: 15`, `halt_months_low: 24`, `estimated_global_halt_months_if_failed: 48`, `halt_months_high: 60`, `key_sites` (`Veldhoven, NL`, `Eindhoven / BIC North, NL`, `Berlin, DE (ex-Berliner Glas wafer clamps)`, `San Diego, CA, US (Cymer)`, `Wilton, CT, US (optics/sensors/mechatronics)`, `Linkou/Tainan, TW`, `Pyeongtaek, KR`), `annual_capacity_ceiling` (exact FY25 shipments + 2026 Low-NA `~65/yr` baseline vs. `90/yr` target + `20/yr` High-NA target), `sub_tier_dependencies` (`~5,000 global precision sub-tier suppliers`, `Carl Zeiss SMT sole-source optics`, `TRUMPF CO₂ drive lasers`, `ASML Berlin electrostatic wafer clamps`, `Wilton CT mechatronics/alignment`), `primary_source_ids`, `last_audited_at: "2026-12-26"`, citing the Jan 3, 2022 Berlin fire recovery precedent, May 2024 remote-disablement reporting, and FY25–Q3 2026 guidance.

#### [NEW] `content/macro/spof-europe-euv-monopolies.md`
- Concise, SQLite-anchored forensic dossier with exact citations and `low`/`mid`/`high` ranges:
  1. **Executive Summary & European EUV Triopoly Dependency Matrix** (`ASML` ↔ `Carl Zeiss SMT` ↔ `TRUMPF` ↔ `Cymer/ASML San Diego` + `ASML Berlin`; fiscal-year alignment table explicitly contrasting `Dec 31` vs `Sep 30` vs `Jun 30` reporting periods).
  2. **Company-by-Company Forensic Audit**:
     - `ASML Holding N.V.` (`Veldhoven, NL`, `CIK 0000937966`): FY23–FY25 EUV unit shipments (`48` in FY25), High-NA (`EXE:5000`/`EXE:5200B`, 175 wph), Q3 2026 `€44–45B` guidance, `~65/yr` Low-NA baseline vs `90/yr` Investor Day target, `+30%` 2027 ramp, 2027–2028 demand > supply, BIC North Eindhoven (2029), `ASML Berlin` electrostatic wafer clamps, `Wilton CT`.
     - `Carl Zeiss SMT GmbH` (`Oberkochen / Wetzlar, DE`): `€4.122B → €5.055B → €6.144B` SMT revenue, `€3,325.9M → €3,946.5M → €4,406.9M` ASML purchases (audited 20-F related-party note), `24.9%` ASML stake + variable pricing + FCF-floor prepayments, `~25,000 m²` Oberkochen expansion, picometer Mo/Si Bragg mirror physics.
     - `TRUMPF SE + Co. KG` (`Ditzingen / Schramberg, DE`): `€943M → €724M → €791M` EUV laser division cycle, `30–40 kW+` CO₂ amplifier (`>450k` parts, `17–20 t`), single-site integration risk.
     - `Cymer / ASML San Diego` (`CA, US`): 2013 acquisition, `50,000` molten tin droplets/sec LPP 13.5nm EUV plasma light source.
     - *Explicit Boundary Note*: `Lasertec` (Yokohama, JP — actinic EUV mask inspection inside composite node `trumpf-lasertec-euv-subsystems`) is deferred to `P4.06`.
  3. **Sub-Tier Dependency Web (`~5,000` Suppliers)**: `Schott` ZERODUR (Mainz, DE) vs. `Corning` ULE (Canton, NY, US) ultra-low-expansion blanks; `Coherent` (ex-II-VI) ZnSe infrared lenses & synthetic diamond heat spreaders; precision mechatronics & cleanroom logistics.
  4. **Two-Regime Disruption Model, 2022 Berlin Fire Precedent & Remote-Disablement Tether**:
     - Tier 1 (*Localized Subcomponent Incident*): `1–6 mo` mitigation (`Jan 3, 2022` Berlin fire base rate).
     - Tier 2 (*Catastrophic New-Tool Hub Loss*): `24–60 mo` freeze on incremental sub-5nm/HBM capacity expansion while installed scanners keep running.
     - Tier 3 (*Installed-Base Spares, Consumables & Software Cutoff*): `3–12 mo` degradation of active TSMC/Samsung/Intel fabs as collector mirrors, droplet consumables, and remote diagnostics expire (May 2024 Bloomberg remote-disablement reporting).
  5. **Live SQLite Cross-Reconciliation With `P4.03` & `P4.04`**: Join `chip_supply` (`28.886M` units / `39.247M H100e` carried-forward, `95.05%` non-China EUV-dependent compute vs. `4.95%` China `2.94×` density penalty) and `v_datacenter_pipeline` (`54.465 GW` planned facility demand, `+33.217 GW` expansion pipeline).
  6. **Steelmanned Counter-Evidence & Bidirectional Falsification Triggers**: China Shenzhen 13.5nm photon-generating EUV prototype (`SiCarrier`/`SMEE`/LPP/LDP/SSMB), Canon `FPA-1200NZ2C` NIL (3D NAND niche vs. defect/overlay/throughput ceiling), Nikon pivot to DUV/packaging, DUV SAQP multi-patterning extension, and rapid 2022 Berlin recovery — plus exact bull-falsification vs. bear-confirmation triggers.

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #40** (`find-europe-euv-triopoly-capacity-ceiling-and-asymmetric-disruption-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/hardware-chokepoints-foundry` — verify exact blocker IDs in `blockers.yaml` during Tick 2 so Pass 3 FK validation passes; use `blk/geopolitical-chokepoint-shock` and `blk/energy-grid-zoning-ceilings` if no foundry blocker ID exists).
- Update `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` to append verified `P4.05` `source_ids` and refresh `quantified_elasticity_or_threshold`.
- Update `ATTRIBUTION.md` (ASML SEC EDGAR 20-F, ZEISS Group, TRUMPF citations).
- Update `AGENTS.md` §6 with verified EUV/20-F/composite-node quirks (including exact fiscal year-end misalignment `Dec 31` vs `Sep 30` vs `Jun 30` and `trumpf-lasertec-euv-subsystems` composite boundary).
- Mark **`P4.05` as `[x]`** in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT id, upstream_count, downstream_dependents_count, top_country_concentration_pct, lead_time_years_low, lead_time_to_diversify_years, lead_time_years_high, halt_months_low, estimated_global_halt_months_if_failed, halt_months_high, audited_flag, primary_source_count, site_count, sub_tier_count FROM v_supply_chokepoints_dag ORDER BY downstream_dependents_count DESC, id;"`
   - `bun run query "SELECT id, name, org_type, country_iso2, sec_cik, founded_year FROM orgs WHERE id IN ('asml','carl-zeiss-smt','trumpf');"`
   - `bun run query "SELECT source_id, source_kind, published_at, storage_mode, CASE WHEN content_sha256 IS NULL THEN 'NULL' ELSE substr(content_sha256,1,12) END AS sha12, canonical_url FROM sources WHERE source_id LIKE 'src-asml-%' OR source_id LIKE 'src-zeiss-%' OR source_id LIKE 'src-trumpf-%' OR source_id LIKE 'src-subtier-%' OR source_id LIKE 'src-bloomberg-asml-%' OR source_id LIKE 'src-reuters-china-euv-%' OR source_id LIKE 'src-canon-nil-%';"`
   - `bun run query "SELECT COUNT(*) AS total_nodes, SUM(CASE WHEN last_audited_at IS NOT NULL THEN 1 ELSE 0 END) AS audited_nodes FROM supply_chokepoints;"` *(MUST equal `19` / `3`!)*
   - `bun run query "SELECT is_china_market, ROUND(SUM(cumulative_h100_eq_millions),4) AS h100e_m FROM chip_supply WHERE period_quarter = '2026-Q2' GROUP BY is_china_market;"`
   - `bun run search "Oberkochen"` and `bun run search "TRUMPF"` (verify FTS5 indexing on new `key_sites` / `sub_tier_dependencies` fields).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check ASML FY25 20-F related-party Zeiss purchases (`€4,406.9M`) against ZEISS Group FY 2024/25 (`€5.055B`) & FY 2025/26 (`€6.144B`) SMT revenues (explaining the ~12–28% delta via fiscal-year offset `Sep 30` vs `Dec 31` + DUV/optics/service non-ASML sales) and TRUMPF FY 2024/25–2025/26 EUV laser revenues (`€724M → €791M`, `~18%` of Zeiss SMT scale).
   - Verify exact live URLs and honest `content_sha256` (`null` on WAF-403 hosts, zero bypass) for every new `PrimarySource`.
   - Test steelmanned counter-evidence: Shenzhen 13.5nm photon-generating EUV prototype, Canon `FPA-1200NZ2C` NIL, DUV SAQP multi-patterning, and Jan 2022 Berlin fire recovery speed.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.05): audit European EUV triopoly (ASML, Carl Zeiss SMT, TRUMPF)" --branch auto/phases-4-8 --mode implement --unit phase_4_step_05 --step P4.05 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.05 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
