# Reverse-Acquihires, Antitrust Loopholes, SBC Dilution & Insider Liquidity Forensics (`P4.17`)

> **Academic Non-Investment-Advice & Goldwater-Rule Compliance Notice**: This dossier constitutes strictly academic economic, accounting, and corporate-governance research anchored in audited public filings (`SEC EDGAR 10-K / 10-Q / 424B4 / DEF 14A / Form 4 XML`) and official competition-authority records (`FTC`, `UK CMA`, `EU CJEU Curia`). It is not financial, legal, or investment advice. Every public-executive Form 4 record reports strictly objective filing fields (`transactionCode = S`, `<aff10b5One>` plan status, share counts, and `2026 DEF 14A` beneficial-ownership retention denominators) — **zero** psychological speculation, armchair diagnosis, or ad hominem attribution.

---

## 1. Executive Verdict & Governance-Forensics Taxonomy

Auditing three interlocking corporate-governance mechanisms across the 2023–2026 AI CapEx cycle reveals three sharp empirical paradoxes (`E1_DISCLOSED_EXACT` core; Paper VIII Finding #52):

1. **The `ASC 805` Goodwill Smoking Gun & Closure of the Reverse-Acquihire HSR Loophole**: Eight major 2024–2026 IP-license + workforce-hire deals bypassed traditional equity-merger HSR Act premerger review — yet when audited under GAAP `ASC 805`, **NVIDIA recorded `84.7%` tax-deductible goodwill on Groq (`$14.4B / $17.0B`)** and **`80.3%` goodwill on Poolside (`$5.3B / $6.6B`)**, explicitly attributed to assembled workforce and future development. Meanwhile, residual `Character.AI` entered Chapter 11 in October 2026 with a `$20M` Disney stalking-horse license bid (**`-99.3%`** vs. its reported `$2.7B` 2024 Google headline value). On **December 17, 2026**, the U.S. FTC and DOJ jointly declared reverse acquihires reportable asset acquisitions under Clayton Act §7 & HSR §7A.
2. **The 2026 Hyperscaler Buyback Collapse & Equity-Issuance Reversal**: Across the `4` cash-burn hyperscalers in the latest standalone quarter (`Alphabet Q3-FY2026`, `Amazon Q3-FY2026`, `Meta Q3-FY2026`, `Oracle Q2-FY2027`), combined GAAP FCF hit **`-$69.477B`**, and **SBC-adjusted FCF (`FCF − SBC`) collapsed to `-$92.016B`**. Open-market share repurchases dropped to **`$0.000B`** at `Alphabet` (`9M 2026`), `Meta` (`9M 2026`), and `Oracle` (`Q2–Q3 FY2026`), while `Alphabet` (`+$42.870B` common + `+$19.0B` `6.25%` Mandatory Convertible Preferred ≈ **`+$61.9B`**) and `Oracle` (**`+$19.9B` Q1 FY2027 ATM**) flipped to **>`$81B` of net new equity issuance**. By stark contrast, `NVIDIA` repurchased **`$61.166B` in 9M FY27 alone (`10.12×` its `$6.042B` SBC)**, and `Microsoft` stayed net-retiring (`1.40×` Q1 FY27).
3. **The Insider Form 4 Numerator-vs.-Denominator Paradox**: Parsing **`371` SEC Form 4 filings (`2024-01-01..2026-12-26`)** across five executives yields `$27.842B` in gross open-market (`code S`) sales — yet pairing dollars with `2026 DEF 14A` ownership denominators completely reverses naive headline interpretations. Founders **`Jensen Huang` (`98.64%` retained, `0` code `S` sales in 2026)**, **`Mark Zuckerberg` (`98.18%` retained, `60.8%` voting power)**, and **`Jeff Bezos` (`90.38%` retained)** executed **`100%` `Rule 10b5-1`** plans while keeping **`90%–99%`** of pre-2024 equity. Non-founder executives operate on distinct RSU/option-exercise cycles (`Safra Catz` `6.88%` retention across `$2.878B` of `code M` option-exercise sales vs. founder `Larry Ellison`'s `38.2%` stake with `413M` pledged shares; `Satya Nadella` `73.58%` retention on `$0.157B`).

**Anti-Double-Counting & Ledger Isolation Verification (Live SQLite)**:
- `DATASET_MANIFEST` tables: **`55`** (unchanged; `append_only` rows in `corporate_financials: 121`, `structured_financing_deals` prior `35`, and `policy_social_events` prior `100` untouched byte-for-byte).
- `structured_financing_deals`: **`52` total (`35 → 52`, `+17` governance rows, ALL `include_in_net_off_bs_sum = 0`)** → `v_structured_financing_audit` `SUM(net_off_bs_contribution_usd_b)` locked at **`$271.096B` exact** (`P4.14` preserved).
- `policy_social_events`: **`110` total (`100 → 110`, `+10` `antitrust_merger_ruling` rows, ALL `content_modality = 'infrastructure_non_ip'`)** → `v_copyright_litigation_timeline` locked at **`46` rows exact** (`P3.10` preserved); `v_antitrust_acquihire_rulings` = **`10` rows**.
- New `orgs.yaml` registrations: **`+6` (`179 → 185`)** — `adept-ai`, `scale-ai`, `windsurf`, `groq`, `poolside`, `covariant`.
- New `sources.jsonl` `metadata_only` records: **`+26`** (`19` live `HTTP 200` SHA-256 verified + `7` honest `null`-SHA WAF-403 hosts: `5` `ftc.gov`, `warren.senate.gov`, `adept.ai`; zero bypass, zero `404` URLs).

---

## 2. The Reverse-Acquihire Wave & The `ASC 805` Goodwill Smoking Gun

Table 2.1 summarizes all **`8` `reverse_acquihire_license_hire`** records in `structured_financing_deals` (`include_in_net_off_bs_sum = false`, Pass `4y` `#12–#13` verified). Undisclosed deal prices (`Adept`, `Covariant`) are recorded strictly as `$0.000B` schema sentinels with explicit disclosure notes — never fabricated.

| `deal_id` | Date | Sponsor → Target | Structure | Headline `$B` | `ASC 805` Goodwill `$B` (`%`) | Evidence | HSR / Review Status |
| :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| `deal-acq-msft-inflection-2024` | `2024-03-19` | `microsoft` → `inflection-ai` | `ip_license_plus_hire` | `0.650` *(reported)* | *undisclosed* | `E2` | `no_unreported` / `cleared_phase_1` (UK CMA) |
| `deal-acq-amzn-adept-2024` | `2024-06-28` | `amazon` → `adept-ai` | `ip_license_plus_hire` | *undisclosed* (`0.000`) | *undisclosed* | `E2` | `no_unreported` / `unreviewed` |
| `deal-acq-googl-character-ai-2024` | `2024-08-02` | `alphabet` → `character-ai` | `ip_license_plus_hire` | `2.700` *(reported)* | *undisclosed* | `E4` | `no_unreported` / `policy_statement_tightened` |
| `deal-acq-amzn-covariant-2024` | `2024-08-30` | `amazon` → `covariant` | `ip_license_plus_hire` | *undisclosed* (`0.000`) | *undisclosed* | `E2` | `no_unreported` / `unreviewed` |
| `deal-acq-meta-scale-ai-2025` | `2025-06-12` | `meta-ai` → `scale-ai` | `minority_non_voting_stake_plus_hire` | `13.800` (`ASC 321`) | `null` (`ASC 321`) | `E1` | `no_unreported` / `inquiry_or_investigation` |
| `deal-acq-googl-windsurf-2025` | `2025-07-11` | `alphabet` → `windsurf` | `ip_license_plus_hire` | `2.400` *(reported)* | *undisclosed* | `E4` | `no_unreported` / `inquiry_or_investigation` |
| `deal-acq-nvda-groq-2025` | `2025-12-24` | `nvidia` → `groq` | `ip_license_plus_hire` | **`17.000`** | **`14.400` (`84.7%`)** | `E1` | `no_unreported` / `policy_statement_tightened` |
| `deal-acq-nvda-poolside-2026` | `2026-08-01` | `nvidia` → `poolside` | `ip_license_plus_hire` | **`6.600`** | **`5.300` (`80.3%`)** | `E1` | `no_unreported` / `policy_statement_tightened` |

### Three Audited Accounting Archetypes
- **Archetype 1 — `ASC 805` Non-Exclusive License + Workforce Acquisition (`NVIDIA/Groq`, `NVIDIA/Poolside`)**:
  - Verbatim `NVIDIA FY2026 10-K` Note 2 (`0001045810-26-000021`): *"non-exclusive license agreement with Groq, Inc., or Groq, for its language processing unit technology and hired certain Groq employees. No customer contracts, existing products, or equity interests were purchased. We recorded `$14.4 billion` of goodwill and a `$2.5 billion` developed technology intangible asset, valued using a cost-to-recreate methodology with a five-year useful life."* Total `$17.0B` (`$13.0B` upfront + `$4.0B` deferred incl. imputed interest; `$1.0B` accrued at Oct 25, 2026).
  - Verbatim `NVIDIA Q3 FY2027 10-Q` Note 15 (`0001045810-26-000101`): *"Total consideration was `$6.6 billion`, of which `$4.0 billion` is payable through November 2027... We recognized `$5.3 billion` of goodwill and a `$1.2 billion` developed technology intangible asset with a five-year useful life. The goodwill, which is primarily tax deductible, is attributable to the assembled workforce and future development of the licensed technology."*
  - **Direct Control Inside the Same Filing (`Note 16`)**: In September 2026 — one month after Poolside — NVIDIA entered a traditional cash business-combination agreement to acquire **Hugging Face, Inc. for `~$11.9B`**, explicitly conditioned on *"the receipt of required regulatory approvals."* Placing Note 15 (`$6.6B`, non-exclusive license, zero equity, `80.3%` goodwill) immediately beside Note 16 (`$11.9B`, equity M&A, regulatory approvals required) isolates the HSR boundary condition cleanly within a single audited `10-Q`.
- **Archetype 2 — `ASC 321` Non-Voting Minority Stake + Founder Hire (`Meta/Scale AI`)**: Verbatim `Meta FY2025 10-K` (`0001628280-26-003942`) carries Scale AI at **`$13.80B`** under the measurement alternative stating *"We do not have significant influence over these investees' operations"*, paired with hiring founder Alexandr Wang (reported `~49%` non-voting stake / `$14.3B–$14.8B` headline valuation).
- **Archetype 3 — Residual Startup Fragility (`Character.AI` Chapter 11 Natural Experiment)**: CNBC (`2026-10-13`, SHA-256 verified) confirmed residual `Character.AI` filed for **Chapter 11 bankruptcy** roughly 26 months after Google's non-exclusive licensing and co-founder re-hire deal (`Noam Shazeer` and `Daniel De Freitas`), with Disney serving as stalking-horse bidder to license IP for **`$20M`** (**`-99.3%`** vs. the `$2.7B` 2024 headline deal value). While licensing avoided an immediate 2024 shutdown, standalone competitiveness deteriorated severely once core training leadership departed.

---

## 3. Trans-Atlantic Antitrust Loophole & Closure Arc (`2024–2026`)

All `10` rows in `v_antitrust_acquihire_rulings` (`policy_social_events`, `category = 'antitrust_merger_ruling'`, `content_modality = 'infrastructure_non_ip'`) trace how trans-Atlantic enforcers moved from statutory gaps in 2024 to explicit reverse-acquihire reportability by December 2026:

| Date | Jurisdiction | Docket / Statute | Legal Posture | Direction | Core Outcome |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `2024-01-25` | `US` (FTC) | `FTC-6b-P246201-Launch` | `agency_inquiry_or_clearance` | `constraining` | §6(b) orders to `MSFT`/`OpenAI`, `AMZN`/`GOOGL`/`Anthropic` |
| `2024-05-17` | `GB` (UK CMA) | `CMA-Microsoft-Mistral-AI-2024` | `agency_inquiry_or_clearance` | `accelerating` | Found **not to qualify** under Enterprise Act 2002 |
| `2024-09-03` | `EU` (CJEU) | `ECJ-C-611/22-P` (*Illumina/Grail*) | `appellate_ruling` | `accelerating` | Curbed EC Art. 22 EUMR below-threshold referrals |
| `2024-09-04` | `GB` (UK CMA) | `CMA-Microsoft-Inflection-AI-2024` | `agency_inquiry_or_clearance` | `mixed` | **Asserted jurisdiction** on reverse acquihire; cleared Phase 1 |
| `2024-09-27` | `GB` (UK CMA) | `CMA-Amazon-Anthropic-2024` | `agency_inquiry_or_clearance` | `accelerating` | Found **not to qualify** under Enterprise Act 2002 |
| `2024-10-10` | `US` (FTC) | `16-CFR-801-803-HSR-Final-Rule-2024` | `statutory_rule_or_guidance` | `constraining` | Expanded HSR form (minority holders, supply/license ties) |
| `2024-11-19` | `GB` (UK CMA) | `CMA-Alphabet-Anthropic-2024` | `agency_inquiry_or_clearance` | `accelerating` | Found **not to qualify** under Enterprise Act 2002 |
| `2025-01-17` | `US` (FTC) | `FTC-6b-P246201-Staff-Report-2025` | `statutory_rule_or_guidance` | `constraining` | Redacted §6(b) report; UK DMCC Act active `2025-01-01` (`gov.uk` `2025-01-07`) |
| `2026-02-04` | `US` (Senate) | `US-Senate-FTC-DOJ-Reverse-Acquihire-2026-02-04` | `agency_inquiry_or_clearance` | `constraining` | Warren/Wyden/Blumenthal letter citing `Meta/Scale`, `Google/Windsurf`, `NVIDIA/Groq` |
| `2026-12-17` | `US` (FTC/DOJ) | `FTC-DOJ-Reverse-Acquihire-Policy-2026-12-17` | `statutory_rule_or_guidance` | `constraining` | **Joint Policy Statement**: IP license + key-staff hire = reportable asset acquisition under Clayton §7 / HSR §7A |

*Provenance Note*: All `4` UK CMA case pages, the Jan 7, 2025 DMCC Act release, and the EU Curia `C-611/22 P` PDF (`cp240128en.pdf`) returned `HTTP 200` and carry verified SHA-256 hashes. `www.ftc.gov` (`5` releases), `www.warren.senate.gov`, and `justice.gov` returned `HTTP 403` / WAF challenge, and `eur-lex.europa.eu` returned `HTTP 202` JS challenge — **none were bypassed**, and blocked records carry honest `content_sha256: null`.

---

## 4. SEC `10-K`/`10-Q` SBC Dilution, RSU Tax-Withholding Burn & The 2026 CapEx Buyback Collapse

SQLite view #35 **`v_governance_forensics_sbc`** derives SBC intensity, SBC-adjusted FCF (`FCF − SBC`), and buyback-to-SBC offset ratios directly over immutable `corporate_financials` rows (`0`-diff offline replay on Adapter #37 `sec-edgar` preserved).

### Table 4.1 — Annual Evolution (`FY2023`–`FY2026`, Live `v_governance_forensics_sbc`, USD Billions)
| Issuer | FY | Rev `$B` | FCF `$B` | SBC `$B` | Buybacks `$B` | `SBC/Rev %` | `SBC/OCF %` | `SBC-Adj FCF` | `Buybacks − SBC` | `Buyback/SBC` |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `alphabet` | `FY2023` | `307.394` | `69.495` | `22.460` | `61.504` | `7.31%` | `22.07%` | `47.035` | `+39.044` | `2.74×` |
| `alphabet` | `FY2024` | `350.018` | `72.764` | `22.785` | `62.222` | `6.51%` | `18.18%` | `49.979` | `+39.437` | `2.73×` |
| `alphabet` | `FY2025` | `402.836` | `73.266` | `24.953` | `45.709` | `6.19%` | `15.15%` | `48.313` | `+20.756` | `1.83×` |
| `amazon` | `FY2023` | `574.785` | `32.217` | `24.023` | `0.000` | `4.18%` | `28.28%` | `8.194` | `-24.023` | `0.00×` |
| `amazon` | `FY2024` | `637.959` | `32.878` | `22.011` | `0.000` | `3.45%` | `19.00%` | `10.867` | `-22.011` | `0.00×` |
| `amazon` | `FY2025` | `716.924` | `7.695` | `19.467` | `null` | `2.72%` | `13.95%` | **`-11.772`** | `null` | `null` |
| `meta-ai` | `FY2023` | `134.902` | `44.068` | `14.027` | `19.774` | `10.40%` | `19.72%` | `30.041` | `+5.747` | `1.41×` |
| `meta-ai` | `FY2024` | `164.501` | `54.072` | `16.690` | `30.125` | `10.15%` | `18.27%` | `37.382` | `+13.435` | `1.80×` |
| `meta-ai` | `FY2025` | `200.966` | `46.109` | `20.427` | `26.248` | `10.16%` | `17.64%` | `25.682` | `+5.821` | `1.28×` |
| `microsoft` | `FY2023` | `211.915` | `59.475` | `9.611` | `22.245` | `4.54%` | `10.97%` | `49.864` | `+12.634` | `2.31×` |
| `microsoft` | `FY2024` | `245.122` | `74.071` | `10.734` | `17.254` | `4.38%` | `9.05%` | `63.337` | `+6.520` | `1.61×` |
| `microsoft` | `FY2025` | `281.724` | `71.611` | `11.974` | `18.420` | `4.25%` | `8.79%` | `59.637` | `+6.446` | `1.54×` |
| `microsoft` | `FY2026` | `331.839` | `66.987` | `12.405` | `22.271` | `3.74%` | `6.78%` | `54.582` | `+9.866` | `1.80×` |
| `nvidia` | `FY2023` | `26.974` | `3.808` | `2.709` | `10.039` | `10.04%` | `48.02%` | `1.099` | `+7.330` | `3.71×` |
| `nvidia` | `FY2024` | `60.922` | `27.021` | `3.549` | `9.533` | `5.83%` | `12.63%` | `23.472` | `+5.984` | `2.69×` |
| `nvidia` | `FY2025` | `130.497` | `60.853` | `4.737` | `33.706` | `3.63%` | `7.39%` | `56.116` | `+28.969` | `7.12×` |
| `nvidia` | `FY2026` | `215.938` | `96.676` | `6.386` | `40.086` | `2.96%` | `6.22%` | `90.290` | `+33.700` | `6.28×` |
| `oracle` | `FY2023` | `49.954` | `8.470` | `3.547` | `1.300` | `7.10%` | `20.66%` | `4.923` | `-2.247` | `0.37×` |
| `oracle` | `FY2024` | `52.961` | `11.807` | `3.974` | `1.202` | `7.50%` | `21.28%` | `7.833` | `-2.772` | `0.30×` |
| `oracle` | `FY2025` | `57.399` | `-0.394` | `4.674` | `0.600` | `8.14%` | `22.45%` | `-5.068` | `-4.074` | `0.13×` |
| `oracle` | `FY2026` | `67.357` | `-23.686` | `4.811` | `0.095` | `7.14%` | `15.05%` | **`-28.497`** | `-4.716` | `0.02×` |

### Table 4.2 — The 2026 Inflection: Standalone Quarters, `companyfacts` XBRL Diluted Shares, RSU Tax Withholding & Equity Issuance
| Issuer | Latest Standalone Quarter | GAAP FCF `$B` | SBC `$B` | Buybacks `$B` | `SBC-Adj FCF` | Diluted Shares (`companyfacts`) | RSU Tax Withholding (`companyfacts`) | 2026 New Equity Issuance |
| :--- | :--- | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| `alphabet` | `Q3-FY2026` | `-9.065` | `8.630` | **`0.000`** | **`-17.695`** | `12.230B` (FY25) → **`12.368B`** (Q3-26) | *not separately tagged in XBRL* | **`$42.870B` common** (`$20.5B` pub + `$10.0B` Berkshire + ATM) + **`$19.0B` `6.25%` pref.** (`$61.9B` total) |
| `amazon` | `Q3-FY2026` | `-34.837` | `5.406` | `null` (`0`) | **`-40.243`** | `10.721B` (FY24) → **`10.929B`** (Q3-26) | *not separately tagged in XBRL* | `—` |
| `meta-ai` | `Q3-FY2026` | `-1.157` | `7.363` | **`0.000`** | **`-8.520`** | `2.614B` (FY24) → `2.574B` (FY25) → `2.573B` (Q3-26) | **`$18.400B` FY25 / `$12.768B` 9M26** | `—` (`$25.03B` buyback auth. unused) |
| `oracle` | `Q2-FY2027` | `-24.418` | `1.140` | `null` (`0`) | **`-25.558`** | `2.866B` (FY25) → **`3.092B`** (Q2-FY27) | `$0.900B` FY25 / `$0.111B` FY26 | **`$19.9B` Q1-FY27 ATM** (`141M` sh.) |
| `microsoft` | `Q1-FY2027` | `+18.633` | `3.134` | **`4.379`** | `+15.499` | `7.465B` (FY25) → `7.446B` (Q1-FY27) | `$5.600B` FY26 / `$1.500B` Q1-FY27 | `$2.009B` FY26 / `$0.598B` Q1-FY27 (ESPP/plans) |
| `nvidia` | `Q3-FY2027` | `+43.832` | `2.088` | **`22.122`** | **`+41.744`** | `24.804B` (FY25) → **`24.186B`** (Q3-FY27) | `$7.948B` FY26 / **`$6.238B` 9M-FY27** | `—` (`9M-FY27` buybacks **`$61.166B`** = **`10.12×` SBC**) |

*Critical Mechanism*: Even when open-market buybacks hit `$0`, **`RSU` net-share-settlement tax withholding** (`PaymentsRelatedToTaxWithholdingForShareBasedCompensation`) consumes **hard operating cash** (`$12.768B` at Meta in 9M 2026, `$6.238B` at NVIDIA in 9M FY27, `$1.500B` at Microsoft in Q1 FY27) to prevent tax-related share issuance — an often-overlooked cash drain hidden below FCF in financing cash flows. And in 2026, **`Alphabet` (`$61.9B`) and `Oracle` (`$19.9B`) crossed from net-buyer to net-equity-issuer (`>$81B` combined)** as AI CapEx eclipsed internal cash generation.

---

## 5. Private-Lab Secondary Tender Offers & Governance Polarity

| Entity | Deal ID | Period | Headline Liquidity / Mark | Governance / Control Architecture | Source / Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenAI** | `deal-liq-openai-employee-tenders-2024-2026` | `2024–2026` | `~$15.1B` cumulative (`$1.5B` Nov/Dec 2024 @ `$157B` + `$6.6B` Oct 2025 @ `$500B` + `$7.0B` Aug 2026 self-funded @ `$852B` flat) | Private issuer (Jun 2026 confidential S-1); zero Form `10-K`/Form `4` | `E4` (`src-wiki-openai-summary-2026`) |
| **Anthropic PBC** | `deal-liq-anthropic-tender-ipo-secondary-2025-2026` | `2025–2026` | June 2025 tender + Nov 2026 IPO **`23,648,646` selling-stockholder sh. × `$83.00` = `$1.963B` gross** (vs. `$78.840B` net primary + `$26.000B` concurrent private) | Delaware PBC; independent 5-trustee **Long-Term Benefit Trust (`LTBT`, Class T)**; SBC `$29M`→`$192M`→`$1.2B`→**`$3.3B` (9M26)** | `E1` (`src-anthropic-424b4-2026`) |
| **Databricks** | `deal-liq-databricks-structured-tenders-2024-2026` | `2025-12-16` | `>$4.0B` Series L primary @ `$134B` val. (`>$4.8B` run-rate, FCF+); secondary tender slice **undisclosed** separately | Private; recurring institutional liquidity windows replacing IPO pressure | `E2` (`src-databricks-series-l-pr-2025`) |
| **CoreWeave** | `deal-liq-coreweave-preipo-tenders-2023-2024` | `2023–2026` | **`41M` sh. (Dec 2023) + `14M` sh. (Oct 2024) = `55M` sh.** (dollar total undisclosed); FY25 SBC **`$630M`** (**`20.3×`** vs. `$31M` FY24) | 3 co-founders hold **`100.00%` of Class B (`107.47M` sh.) = `72.32%` group voting power** (`Intrator 38.70%`, `Venturo 20.30%`, `McBee 14.59%`) | `E1` (`src-coreweave-10k-fy2025`, `src-crwv-def14a-2026`) |

---

## 6. Public-Executive SEC Form 4 Sales vs. `DEF 14A` Beneficial-Ownership Retention (`2024–2026`)

Every number below is parsed directly from **live SEC EDGAR Form 4 XML filings** (`2024-01-01..2026-12-26`, strictly open-market `transactionCode = S`, checking `<aff10b5One>`) paired with each issuer's **`2026 DEF 14A` beneficial-ownership table** (`insider_retention_pct = post_sale_held / (post_sale_held + shares_sold_2024_2026)`).

| Executive (Issuer) | Form 4 CIK | Filings (w/ `S`) | `10b5-1` Ratio | Shares Sold (`code S`) | Proceeds (`$B`) | Sale Window | `2026 DEF 14A` Held (`%` Class / Voting) | **Implied Retention** |
| :--- | :--- | ---: | :---: | ---: | ---: | :--- | :--- | ---: |
| **Jensen Huang** (`NVDA`) | `0001197649` | `69` (`54`) | **`54 / 54` (`100%`)** | `12,000,000` *(post-split)* | `$1.762B` | `2024-06-13..2025-10-29` *(**`0` in 2026**)* | `870,604,104` (`3.58%` / `3.58%`) | **`98.64%`** |
| **Mark Zuckerberg** (`META`) | `0001548760` | `242` (`234`) | **`234 / 234` (`100%`)** | `6,365,044` | `$3.416B` | `2024-01-02..2026-09-24` | `342,463,325` (`13.49%` econ / **`60.8%` vote**) | **`98.18%`** |
| **Jeff Bezos** (`AMZN`) | `0001043298` | `34` (`20`) | **`20 / 20` (`100%`)** | `101,209,649` | `$19.629B` | `2024-02-07..2026-08-03` | `950,434,581` (`8.8%` / `8.8%`) | **`90.38%`** |
| **Safra A. Catz** (`ORCL`) | **`0001205005`** *(resolved)* | `14` (`5`) | **`5 / 5` (`100%`, all w/ `M`)** | `15,250,000` | `$2.878B` | `2024-03-25..2025-06-27` | `1,126,625` (`0.037%` / `0.037%`) | **`6.88%`** |
| **Satya Nadella** (`MSFT`) | `0001513142` | `12` (`5`) | `4 / 5` (`80%`, `1` non-`10b5-1`) | `329,757` | `$0.157B` | `2024-03-01..2026-09-01` | `918,226` (`0.012%` / `0.012%`) | **`73.58%`** |

*Key Structural Contrasts Verified Verbatim in `2026 DEF 14A` Proxies*:
- **Oracle Founder vs. Professional CEO**: `Safra Catz`'s `5/5` Form 4 sales (`CIK 0001205005`, resolved directly from Oracle `0001341439` XMLs — *not* `0001182150`) were paired with `code M` expiring/vested stock-option exercises, whereas founder **`Lawrence J. Ellison`** holds **`1,158,375,174` shares (`38.2%`)** with **`413 million` shares (`35.7%` of his stake) pledged as personal-loan collateral** as of September 21, 2026 (`src-orcl-def14a-2026`).
- **Dual-Class Voting Wedges**: `Mark Zuckerberg` (`4.51×` vote-to-economic wedge: `60.8%` vote vs. `13.49%` economic), `Alphabet` co-founders (`Larry Page 27.4%` + `Sergey Brin 25.3%` = **`52.7%` combined voting power** vs. CEO `Sundar Pichai`'s `227,560` Class A shares), and `CoreWeave` co-founders (**`72.32%` group voting power** via 10-vote Class B) concentrate multi-hundred-billion-dollar AI CapEx bets inside founder-controlled voting blocs insulated from minority-shareholder pushback.
- **Huang 2026 Non-Sale Verification**: All `5` Jensen Huang Form 4 filings in 2026 carried exclusively codes `A` (award), `F` (tax withholding), and `G` (charitable gift/trust transfers) — **`0` open-market `S` sales in 2026**.

---

## 7. Steelmanned Counter-Evidence, Bidirectional Falsification Thresholds & Scope Deferrals

- **Steelmanned Benign / Pro-Innovation Defense**:
  - *Reverse-acquihires*: Non-exclusive licenses preserve startup legal entities and allow VCs/employees partial recovery rather than forced shutdowns; acquirers avoid multi-year merger-review limbo during fast-moving talent cycles.
  - *SBC & Private Tenders*: High-equity compensation aligns frontier researchers with long-term company value without inflating fixed cash payroll; recurring private tenders (OpenAI, Databricks) let rank-and-file staff diversify without forcing premature quarterly-earnings short-termism.
  - *Rule 10b5-1 Insider Sales*: Pre-scheduled sales fund philanthropy (e.g., CZI), tax obligations on vested options (`Catz`), and estate planning while founders maintain `90.4%–98.6%` retention (`Huang`, `Zuckerberg`, `Bezos`) and massive continuing skin-in-the-game.
- **Steelmanned Adverse / Governance-Extraction Critique**:
  - *HSR Evasion*: Recording `80.3%–84.7%` `ASC 805` assembled-workforce goodwill (`Groq`, `Poolside`) and driving residual `Character.AI` to Chapter 11 (`-99.3%`) confirms these deals transfer substantive competitive assets outside HSR §7A visibility.
  - *Structural Dilution & Cash-Burn Flip*: Halting buybacks (`$0` at `GOOGL`/`META`/`ORCL`) and issuing **`>$81B` in new equity** (`GOOGL $61.9B` + `ORCL $19.9B`) while spending `~$30B+/yr` on SBC + RSU tax withholding reveals that the 2021–2024 "self-funding buyback offset" depended on pre-AI CapEx ratios.
  - *Late-Cycle Risk Transfer & Governance Insulation*: `$15B+` private tenders offload late-cycle valuation exposure onto secondary buyers prior to full S-1/10-K audit discipline, while `52.7%–72.3%` founder voting wedges (`GOOGL`, `META`, `CRWV`) and Ellison's `413M` pledged shares weaken external capital-allocation checks.

**Bidirectional Falsification Thresholds (`2027–2029`)**:
- *Bear confirmation*: `>= 2` major 2027 AI acquihires face FTC/DOJ HSR divestiture or litigation challenges; `Alphabet`/`Meta`/`Oracle` keep buybacks at `$0` through FY2027 while issuing `>$50B` additional equity; or founders sell `>10%` of retained share counts outside `Rule 10b5-1` plans.
- *Bull falsification*: Dec 17, 2026 FTC–DOJ Policy Statement is rescinded/vacated with zero enforcement actions; `>= 2` cash-negative hyperscalers return to `buyback / SBC >= 1.0×` in 2027; and residual licensed startups scale profitable standalone businesses.

**Clean Scope Deferrals**:
- Balance-sheet reconsolidation stress tests & NVIDIA top-5 pullback math → **`P4.21`**
- 1840–2025 tech-bubble cliometrics & governance analogs → **`P4.22`**
- Individual founder documentary psychobiographies, mentor networks & stated-vs-revealed stance shifts → **Phase 6 (`Ring 3B` / Paper VII)**
