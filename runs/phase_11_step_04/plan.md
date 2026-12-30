# Implementation Plan — `P11.04` (Audit Enterprise "Build vs. Buy" Substitution Cases vs. Steelmanned Incumbent Moats)

## Goal Description
Build zero-auth Adapter `#85` (`packages/pipeline/src/adapters/build-vs-buy-moats.ts`) and emit **`64` live-verified, `HTTP 200`, SHA-256-hashed, non-bare-root, zero-collision `src-p1104-*` `metadata_only` primary sources** (`7` SEC EDGAR filings + `17` statutory/regulatory/compliance primaries + `8` industry/survey primaries + `32` direct OpenAlex `CC0-1.0` works = `80,151` cumulative live citations; `dup_urls === 4` exact) into `data/observations/sources.jsonl` without mutating `DATASET_MANIFEST`, SQLite View `#83`, `orgs.yaml`, or any prerequisite canonical table. Contrast verified substitution/disruption cases (`Klarna`, `Chegg`, `Stack Overflow`, point-tool & shadow-AI apps) against five primary-anchored steelmanned incumbent moat pillars (`SOC2`/`HIPAA`/`FedRAMP`/`CMMC`/`EU DORA` compliance liability, ERP switching costs & migration hazard, suite bundling & AI absorption, brownfield maintenance/verification debt, and Jevons bespoke expansion) and six steelmanned moat-erosion counter-evidence pillars inside `content/software/build-vs-buy-and-incumbent-moats.md`, guarded by Validator Pass `4cg` and recorded as Paper XII Finding `#114`. Strictly academic economic research — never financial or investment advice.

## Locked Decisions From `grill.md`
- **`P11.04-Q1` (Scope boundary, `67`-table manifest & View `#83` preservation)**: Keep `DATASET_MANIFEST.length === 67` (`64/67` populated), `packages/cli/src/db-builder.ts` (`83` SQL / `84` JSON views; `pipeline.test.ts:147 === 84`), `data/registries/orgs.yaml` (`575`), `saas_market_panel` (`679`), `software_supply_series` (`1,204`), `software_product_cohort` (`296`), `real_world_rcts` (`71`), `security_audits` (`181`), `claim_audits` (`48`), `post_ai_archetypes` (`0`, reserved strictly for `P11.06`), and `data/synthesis/mechanisms.yaml` (`10`, keeping both Ring 2C→2D loops at `partially_observed`) byte-untouched. Synthesize live SQLite anchors across `P4.24`, `P10.08`, `P11.01`, `P11.02`, `P11.03`, `P3.12`, and `P4.26–P4.27` with `pooledBuildVsBuyScore: null`.
- **`P11.04-Q2` (Zero-auth Adapter `#85`, `64` zero-collision `src-p1104-*` sources & `providers.yaml` `#86`)**: Register `providers.yaml` `#86` (`build-vs-buy-moats-sources`, `85 → 86`, preserve YAML comments) and build zero-auth Adapter `#85` (`packages/pipeline/src/adapters/build-vs-buy-moats.ts`, `id: 'build-vs-buy-moats'`, `providerId: 'build-vs-buy-moats-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: []`, `ADAPTER_REGISTRY: 84 -> 85`, `p1104-` cache slugs under `.cache/raw/build-vs-buy-moats/<YYYY-MM-DD>/`, `1` `paper_11` PRISMA log `196 → 197`, `0` `orgs.yaml` edits, `0`-diff offline replay). Emit strictly `64` live-verified `HTTP 200` SHA-256-hashed non-bare-root zero-collision `src-p1104-*` `metadata_only` sources (`sources: 3,812 → 3,876`, `dup_urls === 4` exact, `local_path: null` pending Wave 2 `phase11-cards.ts`). Mechanically ban Akamai-`403` `hhs.gov`, `401` `courtlistener.com`, raw `6-K` cover-page wrappers (`form6-kxklarnagroupplcxq3n.htm`, `form6-kxklarnagroupplcxq3f.htm`), `survey.stackoverflow.co/2025/ai`, `8` caught wrong-paper DOI traps, and `10` excluded canonical duplicate URLs.
- **`P11.04-Q3` (Forensic `4`-regime substitution taxonomy)**: Enforce a strict 4-regime substitution taxonomy with `pooledBuildVsBuyScore: null`: (1) Unregulated Knowledge/Q&A Disintermediation (`Chegg` + `Stack Overflow`); (2) Pre-IPO SaaS Consolidation & PR-vs-`20-F` Reality (`Klarna` `-$37M → +$4M` CS rebound, zero audited full-ERP replacement); (3) Point-Tool Seat Compression & Shadow-AI Sprawl (`ZI`/`ASAN`/`DOCU`/`ChartMogul <$50/mo` + `Menlo 47%→24% build / 53%→76% buy` + `Zylo +108%/+393%` + `IBM 2026`); and (4) Core Systems of Record & ERP Gravity (`SAP`, `CRM`, `NOW`, `WDAY`, `VEEV`, `INTU`, `CRWD`, `PLTR`).
- **`P11.04-Q4` (`5` incumbent moat pillars vs. `6` erosion counter-evidence pillars)**: Quantify `5` primary-anchored incumbent moat pillars (`Compliance/Liability Shield` [`517` FedRAMP, `HIPAA`, `CMMC 2.0`, `EU DORA` `19` CTPPs, `SOX 404`/`PCAOB AS 2201`, `SOC 2`], `ERP/SoR Switching & Migration Hazard` [Birmingham Oracle Fusion, Veeva `7`-yr migration], `Suite Bundling & AI Absorption` [`EC IP/24/3446` & `IP/25/2048`, `Zylo 92%`], `Brownfield Maintenance & Verification Debt` [`METR -18.8%`/`DORA -7.2%`/`GitClear 4×`/`SO 2026` trust wall], and `Jevons Bespoke Expansion`) balanced against `6` steelmanned moat-erosion counter-evidence pillars (`seat compression`, `AI migration deflation`, `headless UI disintermediation`, `FedRAMP 20x / compliance automation`, `antitrust/portability mandates`, and `survey/survivorship bias`) with `2027–2031` bidirectional falsification triggers and strict non-investment-advice notice.
- **`P11.04-Q5` (Validator Pass `4cg`, Paper XII Finding `#114` & downstream handoffs)**: Ship atomically in Tick 2: Pass `4cg` (`6` guards + negative tests in `packages/cli/test/pipeline.test.ts` keeping `viewsWritten.length === 84`), 9-section dossier `content/software/build-vs-buy-and-incumbent-moats.md` (`>= 6,500` bytes), Paper XII Finding `#114` (`cross_ring_paradox`, `E4_EMPIRICAL_FORENSIC`, strictly `64/64` `src-p1104-*` isolated, `113 → 114`), `mechanisms.yaml` kept at `partially_observed`, handoffs to `P11.05`/`P11.06`/`P11.08`/`P12.12`, and updates to `ATTRIBUTION.md`, `AGENTS.md` §6, and `ROADMAP.md` (`P11.04 [x]`).

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Anti-Survivorship (Rings 2C–2D)**: Strictly academic economic research based on public filings and primary standards — never investment advice, price targets, buy/sell/hold language, or portfolio calls.
  - **Zero WAF / Auth / Anti-Bot Bypass**: Strictly ban `hhs.gov` (Akamai `403` Access Denied; replaced by eCFR `45 CFR Part 164 Subpart C` + Federal Register `2024-30983.json`) and `courtlistener.com` (`401` auth required).
  - **Zero Synthetic Hashes / Bare-Root URLs / Duplicate URLs**: Every `src-p1104-*` source requires HTTP-`200`, lowercase 64-hex SHA-256, `new URL(url).pathname !== '/'`, `0` collisions against all `3,812` canonical sources (`dup_urls === 4` exact), and `local_path: null` pending Wave 2 `phase11-cards.ts`.
  - **Zero Scalar Pooling & Append-Only Immutability**: `pooledBuildVsBuyScore: null`; zero mutations to `saas_market_panel`, `software_supply_series`, `software_product_cohort`, `real_world_rcts`, `security_audits`, `claim_audits`, `post_ai_archetypes`, or `mechanisms.yaml`.
- **Verified `2026-12-30/31` Upstream Quirks**:
  - **SEC EDGAR Sequential Fetch & `6-K` Wrappers**: Fetch EDGAR HTML sequentially without `Range:` headers (avoiding Bun gzip `ZlibError`). Use Klarna's actual Q3 2026 exhibit HTMLs (`exhibitno992earningsrele.htm`, `exhibitno991klarnagroupp.htm`) rather than empty `6-K` cover-page wrappers (`form6-kxklarnagroupplcxq3n.htm`, `form6-kxklarnagroupplcxq3f.htm`).
  - **EU CELLAR REST Negotiation**: `https://publications.europa.eu/resource/celex/32022R2554` requires `Accept: application/xhtml+xml,text/html;q=0.9,*/*;q=0.8` and `Accept-Language: en` while keeping canonical URL `https://publications.europa.eu/resource/celex/32022R2554`.
  - **OpenAlex Burst `429` Limit**: Unauthenticated `?search=` queries hit HTTP `429` under burst traffic; fetch direct `https://api.openalex.org/works/W<id>` URLs paced at `minIntervalMs: 250, maxConcurrent: 1`.
  - **NIST AI RMF HTML Rebranding**: `nist.gov/itl/ai-risk-management-framework` renders `"SI Risk Management Framework"` on live HTML; omitted in favor of clean `csrc.nist.gov/pubs/sp/800/53/r5/upd1/final` and `sp/800/171/r3/final`.
  - **Banned Legacy `404` Paths**: `stackoverflow.blog/2023/10/16/{ceo-update-statement-on-reduction-in-force,a-ceo-update}/`, `okta.com/businesses-at-work/{2025,2026}/`, `eba.europa.eu/.../esas-designate-critical-ict-third-party-providers-under-dora*`, `fedramp.gov/2024-07-25-omb-releases-final-fedramp-guidance/`, and `gov.uk/government/collections/intervention-at-birmingham-city-council` return `404` (replaced by live `esma.europa.eu` and `gov.uk/government/collections/statutory-intervention-birmingham-city-council`).
  - **Banned `8` Wrong-Paper DOI Traps**: `10.2307/25148693` (Beaudry & Pinsonneault), `10.1016/j.jsis.2006.07.001` (SME web services), `10.1007/s12599-017-0490-4` (interconnected processes), `10.1287/isre.1080.0195` (supply chain IT), `10.1109/hicss.2004.1265571` (KM success), `10.1111/1467-6451.00126` (regulatory standards), `10.1287/mnsc.2020.3693` (org learning), `10.5860/choice.36-3438` (Uruguay Round).
  - **Excluded `10` Already-Canonical URLs**: `survey.stackoverflow.co/2025/ai`, `W2015930340` (Coase 1937), `W2890782667` (BBH 2002), `W2151169308` (BH 2000), `W1965658570` (Kruchten 2012), `W2107294940` (Mockus 2002), `W2114296561` (Armbrust 2010), `W2100920006` (Carlton-Waldman 2002), `W7135096569` (Dell'Acqua), `W4384154918` (Noy-Zhang 2023).
- **YAML & Canonical Preservation**:
  - Preserve all YAML comments in `data/registries/providers.yaml` (`85 → 86`). Zero edits to `data/registries/orgs.yaml` (`575`), `db-builder.ts`, or `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Adapter `#85`, Registry Wiring & Unit Tests (`packages/pipeline`)

#### [NEW] `packages/pipeline/src/adapters/build-vs-buy-moats.ts`
- Export `createBuildVsBuyMoatsAdapter` and `buildVsBuyMoatsAdapter` (`id: 'build-vs-buy-moats'`, `providerId: 'build-vs-buy-moats-sources'`, `ring: '2D'`, `paperId: 'paper_11'`, `requiredEnvVars: []`, `optionalEnvVars: []`).
- Reuse pure tested parsers: `parseOpenAlexHistoryWork` & `extractPrimaryDocProof` (`software-cohort-desktop.ts`), `parseEcPresscornerDocument` & `parsePdfHeaderProof` (`software-ownership-revocation.ts`).
- Export pure deterministic parsers:
  - `parseFedRampMarketplaceStats(json)` — returns `total`, `byStatus`, `byImpact`, `bellwetherCount`, and reuse counts for `Microsoft 365 GCC`, `Azure Commercial`, `Azure Government`, `Box`, `DocuSign`, `CrowdStrike`, `Datadog`, `Okta`, `Atlassian`, and `Adobe`.
  - `extractKlarna20fDisclosures(html)` — extracts audited `2023–2025` full-time employee counts (`4,352 → 3,422 → 2,831`), revenue/employee (`$344,000 → $1,240,000`), and FY2024 (`-$37M`, `-15%`) vs FY2025 (`+$4M`, `+2%`) customer-service & operations expense deltas.
  - `extractCheggFilingDisclosures(html)` — extracts *Chegg v. Google* AIO claim metadata, `May 2025` / `October 2025` / `July 2026` restructuring plan headers, and `Item 5.03` `1-for-10` reverse stock split disclosure.
  - `extractVeevaSalesforceMigration(html)` — extracts `September 1, 2025` `150%` seat cap, `Vault CRM` migration language, and competitive-loss Risk Factor text.
  - `parseMenloBuildVsBuyStats(html)` — extracts `47% → 24%` build vs `53% → 76%` buy, `$37 billion` 2025 spend, and `47%` AI vs `25%` legacy SaaS production conversion.
- Cache layout under `.cache/raw/build-vs-buy-moats/<YYYY-MM-DD>/` with `p1104-` slugs across all **`64` exact HTTP-`200` zero-collision `src-p1104-*` sources**:
  - **`7` SEC EDGAR Filings (`Public-Domain`, paced `350ms/1-concurrent`, no `Range:`)**:
    1. `src-p1104-sec-klar-20f-2025` — `https://www.sec.gov/Archives/edgar/data/2003292/000200329226000007/klar-20251231.htm`
    2. `src-p1104-sec-klar-6k-q3-2026-ex992` — `https://www.sec.gov/Archives/edgar/data/2003292/000162828026074361/exhibitno992earningsrele.htm`
    3. `src-p1104-sec-klar-6k-q3-2026-fin-ex991` — `https://www.sec.gov/Archives/edgar/data/2003292/000162828026074554/exhibitno991klarnagroupp.htm`
    4. `src-p1104-sec-chgg-10k-2025` — `https://www.sec.gov/Archives/edgar/data/1364954/000136495426000021/chgg-20251231.htm`
    5. `src-p1104-sec-chgg-10q-q3-2026` — `https://www.sec.gov/Archives/edgar/data/1364954/000143774926034534/chgg20260930c_10q.htm`
    6. `src-p1104-sec-chgg-8k-dec-2026` — `https://www.sec.gov/Archives/edgar/data/1364954/000143774926040755/chgg20261222_8k.htm`
    7. `src-p1104-sec-veev-10k-fy2026` — `https://www.sec.gov/Archives/edgar/data/1393052/000139305226000014/veev-20260131.htm`
  - **`17` Statutory, Regulatory & Audit Primaries**:
    8. `src-p1104-fedramp-marketplace-json` — `https://raw.githubusercontent.com/GSA/marketplace-fedramp-gov-data/main/data.json`
    9. `src-p1104-fedramp-20x` — `https://www.fedramp.gov/20x/`
    10. `src-p1104-omb-m24-15-pdf` — `https://www.whitehouse.gov/wp-content/uploads/2024/07/M-24-15-Modernizing-the-Federal-Risk-and-Authorization-Management-Program.pdf`
    11. `src-p1104-fr-hipaa-sec-nprm-2025` — `https://www.federalregister.gov/api/v1/documents/2024-30983.json`
    12. `src-p1104-ecfr-hipaa-164c` — `https://www.ecfr.gov/api/renderer/v1/content/enhanced/2026-01-01/title-45?subtitle=A&subchapter=C&part=164&subpart=C`
    13. `src-p1104-fr-cmmc-2-rule-2024` — `https://www.federalregister.gov/api/v1/documents/2024-22905.json`
    14. `src-p1104-fr-dfars-cmmc-2025` — `https://www.federalregister.gov/api/v1/documents/2025-17359.json`
    15. `src-p1104-eu-dora-32022r2554` — `https://publications.europa.eu/resource/celex/32022R2554` (`Accept: application/xhtml+xml,text/html;q=0.9,*/*;q=0.8`, `Accept-Language: en`)
    16. `src-p1104-esma-dora-ctpp-2025` — `https://www.esma.europa.eu/press-news/esma-news/esas-designate-critical-ict-third-party-providers-under-dora`
    17. `src-p1104-ec-msft-teams-ip24-3446` — `https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/24/3446&language=en`
    18. `src-p1104-ec-msft-teams-ip25-2048` — `https://ec.europa.eu/commission/presscorner/api/documents?reference=IP/25/2048&language=en`
    19. `src-p1104-pcaob-as2201` — `https://pcaobus.org/oversight/standards/auditing-standards/details/AS2201`
    20. `src-p1104-aicpa-soc-suite` — `https://www.aicpa-cima.com/resources/landing/system-and-organization-controls-soc-suite-of-services`
    21. `src-p1104-nist-sp800-53r5` — `https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final`
    22. `src-p1104-nist-sp800-171r3` — `https://csrc.nist.gov/pubs/sp/800/171/r3/final`
    23. `src-p1104-govuk-birm-collection` — `https://www.gov.uk/government/collections/statutory-intervention-birmingham-city-council`
    24. `src-p1104-govuk-birm-comm-letter` — `https://www.gov.uk/government/publications/birmingham-city-council-statutory-intervention-update-letter-from-commissioners`
  - **`8` Industry & Survey Primaries**:
    25. `src-p1104-klarna-ai-assistant-2024` — `https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/`
    26. `src-p1104-veeva-vault-crm-suite` — `https://www.veeva.com/products/crm-suite/`
    27. `src-p1104-menlo-enterprise-genai-2024` — `https://menlovc.com/2024-the-state-of-generative-ai-in-the-enterprise/`
    28. `src-p1104-menlo-enterprise-genai-2025` — `https://menlovc.com/perspective/2025-the-state-of-generative-ai-in-the-enterprise/`
    29. `src-p1104-so-openai-partnership-2024` — `https://stackoverflow.co/company/press/archive/openai-partnership/`
    30. `src-p1104-so-dev-survey-2026-ai` — `https://survey.stackoverflow.co/2026/ai`
    31. `src-p1104-ibm-data-breach-2026` — `https://www.ibm.com/reports/data-breach`
    32. `src-p1104-zylo-smi-2026` — `https://zylo.com/2026-saas-management-index`
  - **`32` Direct OpenAlex `CC0-1.0` Scholarly Works (`1978–2024`, `80,151` cumulative live citations, paced `250ms/1-concurrent`)**:
    `W2056621186` (Williamson 1979), `W2043593255` (Klein-Crawford-Alchian 1978), `W2117455041` (Grossman-Hart 1986), `W2070639717` (Hart-Moore 1990), `W2151388372` (Poppo-Zenger 2002), `W1519913602` (Lacity-Willcocks 1998), `W2007720436` (Lacity-Khan-Willcocks 2009), `W2286073506` (Lacity-Khan-Yan 2016), `W2146740775` (Hitt-Wu-Zhou 2002), `W2073912395` (Hong-Kim 2002), `W1595444319` (Morris-Venkatesh 2010), `W2095474915` (Brynjolfsson-Hitt-Yang 2002), `W2109390866` (Klemperer 1987), `W2154047954` (Farrell-Shapiro 1988), `W2115981184` (Liang-Saraf-Hu-Xue 2007), `W2034785598` (Somers-Nelson 2003), `W2113222723` (Umble-Haft-Umble 2002), `W3144052228` (Jasperson-Carter-Zmud 2005), `W2159118518` (Banker-Datar-Kemerer-Zweig 1993), `W2108025693` (Tom-Aurum-Vidgen 2013), `W2949102124` (Besker-Martini-Bosch 2019), `W2116693957` (Kemerer-Slaughter 1999), `W1986736724` (Boehm-Basili 2001), `W2100577171` (Benlian-Hess 2011), `W4246467737` (Haag-Eckhardt 2017), `W2050909151` (Oliveira-Thomas-Espadanal 2014), `W2569378140` (Marston-Li-Bandyopadhyay 2010), `W3123294608` (Bakos-Brynjolfsson 2000), `W2063129520` (Fichman 2001 / `mckeen-smith` DOI), `W4388962306` (Babina-Fedyk-He-Hodson 2023), `W4224990248` (Acemoglu-Autor-Hazell-Restrepo 2022), `W4399848789` (Eloundou et al. 2024). *(Verify exact author/title from live OpenAlex JSON response — never hardcode stale metadata.)*
- Output tables:
  - `sources`: `64` `src-p1104-*` `metadata_only` rows (`local_path: null` pending Wave 2 `phase11-cards.ts`; `3,812 → 3,876`, `dup_urls === 4` exact).
  - `prisma_logs`: `1` `paper_11` `PrismaScreeningLog` (`196 → 197`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Import and register `buildVsBuyMoatsAdapter` in `ADAPTER_REGISTRY` (`84 -> 85`; update comment `P2.02 - P11.04`).
- Add rate-limiter buckets in `DEFAULT_PROVIDER_LIMITS`:
  - `'build-vs-buy-moats': { minIntervalMs: 250, maxConcurrent: 1 }`
  - `'build-vs-buy-moats-sources': { minIntervalMs: 250, maxConcurrent: 1 }`
  - `'build-vs-buy-sec': { minIntervalMs: 350, maxConcurrent: 1 }`
  - `'build-vs-buy-oa': { minIntervalMs: 250, maxConcurrent: 1 }`

#### [NEW] `packages/pipeline/test/build-vs-buy-moats.test.ts`
- Unit tests covering all pure parsers (`parseFedRampMarketplaceStats`, `extractKlarna20fDisclosures`, `extractCheggFilingDisclosures`, `extractVeevaSalesforceMigration`, `parseMenloBuildVsBuyStats`), zero banned URLs/wrappers/DOIs, `64/64` unique non-bare-root URLs, and live `0`-diff `--offline --dry-run` replay.

### Component 2 — Validator Pass `4cg` & CLI Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4cg`** after Pass `4cf` with `6` mechanical guards (zero edits to `db-builder.ts`; `viewsWritten.length === 84` untouched):
  1. **`src-p1104-*` count, structure & linkage**: `>= 64` `src-p1104-*` sources with valid lowercase 64-hex non-synthetic SHA-256, non-bare-root `canonical_url` (`pathname !== '/'`), `0` duplicate URLs globally (`dup_urls === 4` exact across `sources`), safe `storage_mode`, and `100%` linkage inside `P11.04` `synthesis_findings`.
  2. **Banned host, `6-K` wrapper & wrong-DOI guard**: reject `hhs.gov`, `courtlistener.com`, `form6-kxklarnagroupplcxq3n.htm`, `form6-kxklarnagroupplcxq3f.htm`, `survey.stackoverflow.co/2025/ai`, and all `8` caught wrong-paper DOIs on `src-p1104-*`.
  3. **Domain breadth**: `>= 30` `src-p1104-oa-*` OpenAlex `CC0-1.0` scholarly works, `>= 7` `src-p1104-sec-*` SEC EDGAR filings, and `>= 15` statutory/regulatory/audit sources (`fedramp`, `omb`, `fr-`, `ecfr`, `eu-dora`, `esma-dora`, `ec-msft`, `pcaob`, `aicpa`, `nist`, `govuk`).
  4. **Dossier completeness**: `content/software/build-vs-buy-and-incumbent-moats.md` exists, `>= 6,500` bytes, references `pooledBuildVsBuyScore: null`, non-investment-advice disclaimer, Klarna `FY2025` `20-F` `+$4M` customer-service rebound audit, Chegg `1:10` split / *Chegg v. Google*, Stack Overflow `-99.32%` & `2026` trust wall, Menlo `47%` / `24%` build vs `53%` / `76%` buy, GSA FedRAMP `517` Authorized, EU DORA `19` CTPPs, Birmingham Oracle & Veeva `7`-yr migration, `6` counter-evidence pillars, and `2027–2031` bidirectional falsification triggers.
  5. **Non-investment-advice & FAIR portability**: reject investment-advice phrases, local `file://` URIs, bash `$` artifacts, `U+FFFD`, and control chars across `src-p1104-*` metadata, dossier, and Finding `#114`.
  6. **Paper XII Finding `#114` isolation & hygiene**: `synthesis_findings` entry with `step_id === 'P11.04'`, `finding_kind === 'cross_ring_paradox'`, `evidence_tier === 'E4_EMPIRICAL_FORENSIC'`, `paper_ids` containing `'paper_11'` & `'paper_12'`, `source_ids` strictly non-empty `src-p1104-*` covering `100%` of `src-p1104-*` sources, plus non-empty `baseline_or_prior_refuted`, `counter_evidence_and_limits`, and `falsification_trigger`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Keep `expect(dbResult.viewsWritten.length).toBe(84)` untouched.
- Add Pass `4cg` negative tests: missing `src-p1104-*` count, banned `hhs.gov` / `courtlistener.com` / `6-K` cover wrapper / wrong-paper DOI, duplicate or bare-root URL, investment-advice phrase, local `file://` URI, and cross-phase `source_ids` bleed in Finding `#114`.

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml` (`85 → 86`, preserve all YAML comments)
- Append `build-vs-buy-moats-sources` (`tier: A3`, `ring: "2D"`, `auth_mode: none`, `license_spdx: "Public-Domain / CC0-1.0 / Public-Fact-Metadata"`, `canonical_targets: ["sources"]`, `refresh_cadence: quarterly`, caveats covering `hhs.gov` Akamai `403`, `courtlistener.com` `401`, Klarna `6-K` cover wrappers, EU CELLAR content negotiation, OpenAlex `?search=` `429` burst limits, NIST `"SI"` rebranding, `8` wrong-paper DOI traps, `10` duplicate exclusions, and strictly academic non-investment-advice scope). Zero edits to `data/registries/orgs.yaml` (`575`).

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Populate strictly via `bun run sync build-vs-buy-moats && bun run merge <run-id> --apply` (`sources: 3,812 → 3,876`, `dup_urls === 4` exact, `prisma_logs: 196 → 197`).

#### [NEW] `content/software/build-vs-buy-and-incumbent-moats.md`
- 9-section SQLite-anchored empirical dossier (`>= 6,500` bytes, academic non-investment-advice banner, `pooledBuildVsBuyScore: null`):
  1. Executive Summary & Four-Regime Substitution Matrix (`pooledBuildVsBuyScore: null`);
  2. Live SQLite Baseline (`P11.01`–`P11.03` Disrupted vs. Core SoR Panel, `P4.24` RCTs/CWE, `P4.27` agentic risks, `P3.12`/`P10.08` Stack Overflow);
  3. Case Study A — Unregulated Knowledge & Q&A Disintermediation (`Chegg` audited collapse + *Chegg v. Google* + `Stack Overflow` `-99.32%` & `OverflowAPI` pivot);
  4. Case Study B — Pre-IPO SaaS Consolidation vs. `FY2025 Form 20-F` Reality (`Klarna` headlines vs. `-$37M → +$4M` CS rebound, `-34.9%` FTEs, `$1.24M` rev/emp, zero audited full-ERP replacement);
  5. Case Study C — Point-Tool Compression, Shadow AI & the Build→Buy Reversal (`ZI`/`ASAN`/`DOCU`, `Menlo 47%→24% build / 53%→76% buy`, `Zylo +108%/+393%`, `IBM 2026`);
  6. Five Primary-Anchored Incumbent Moat Pillars (Compliance/Liability [`517` FedRAMP, `HIPAA`, `CMMC 2.0`, `EU DORA` `19` CTPPs, `SOX 404`, `SOC 2`], ERP/SoR Switching Hazard [Birmingham, Veeva `7`-yr migration], Suite Bundling & AI Absorption [`EC IP/24/3446` & `IP/25/2048`, `Zylo 92%`], Brownfield Debt & Trust Wall [`METR`/`DORA`/`GitClear`/`SO 2026`], Jevons Bespoke Expansion);
  7. Six Steelmanned Moat-Erosion Counter-Evidence Pillars (`seat compression`, `AI migration deflation`, `headless UI disintermediation`, `FedRAMP 20x / compliance automation`, `antitrust/portability`, `survey/survivorship bias`);
  8. Bidirectional `2027–2031` Falsification Triggers & Pre-Registered Handoffs (`P11.05`, `P11.06`, `P11.08`, `P12.12`);
  9. Complete `64/64` `src-p1104-*` Provenance & Scholarly Anchor Appendix.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Paper XII Finding `#114`** (`finding_id: 'find-enterprise-build-vs-buy-bifurcation-and-compliance-system-of-record-moats-2026'`, `step_id: 'P11.04'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['2D', '2C', '4', '1A']`, `paper_ids: ['paper_11', 'paper_10', 'paper_5', 'paper_12']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, `confidence_level: 'high'`, strictly `64/64` `src-p1104-*` isolated; `113 → 114`). Keep `data/synthesis/mechanisms.yaml` untouched at `partially_observed`.
- Add `build-vs-buy-moats-sources` attribution entry in `ATTRIBUTION.md`, document `P11.04` upstream quirks in `AGENTS.md` §6, and mark `P11.04` `[x]` in `ROADMAP.md` with date (`2026-12-31`) and empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT COUNT(*) AS n_p1104 FROM sources WHERE source_id LIKE 'src-p1104-%'"` (expect `64`)
   - `bun run query "SELECT COUNT(*) AS total_sources, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"` (expect `3876`, `4`)
   - `bun run query "SELECT COUNT(*) AS prisma_n FROM prisma_logs; SELECT COUNT(*) AS findings_n FROM synthesis_findings; SELECT COUNT(*) AS saas_n FROM saas_market_panel; SELECT COUNT(*) AS sup_n FROM software_supply_series"` (expect `197`, `114`, `679`, `1204`)
   - `bun run query "SELECT source_id, length(content_sha256) AS sha_len, local_path FROM sources WHERE source_id LIKE 'src-p1104-%' AND (content_sha256 IS NULL OR length(content_sha256) != 64 OR local_path IS NOT NULL)"` (`0` rows)
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Triangulate Klarna's `2024` press release (`700` FTE equivalent) against audited `FY2025 Form 20-F` (`-$37M` FY24 → `+$4M` FY25 CS rebound, `2,831` FTEs, third-party cloud Risk Factors).
   - Triangulate Menlo Ventures (`47% → 24%` build vs `53% → 76%` buy) against Zylo (`+108%/+393%` AI-native SaaS spend), IBM `2026` breach costs, and `P11.01` audited public SaaS retention/growth (`SAP`/`CRM`/`NOW`/`WDAY`/`VEEV`/`INTU`/`CRWD` vs. `CHGG`/`ZI`/`ASAN`/`DOCU`).
   - Test all `6` steelmanned moat-erosion counter-evidence pillars symmetrically against the `5` incumbent moat pillars.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/build-vs-buy-moats.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase10-inventory.test.ts`
   - `bun run sync build-vs-buy-moats --offline --dry-run` (`0` diffs)
   - `bun run inventory:phase10` (`0 / 6,488` `unfilled_gap` non-regression)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P11.04): audit enterprise build-vs-buy substitution vs compliance and ERP moats" --branch auto/phases-4-8 --mode implement --unit phase_11_step_04 --step P11.04 --json`
