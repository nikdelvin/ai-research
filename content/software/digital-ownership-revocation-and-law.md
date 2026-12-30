# Digital Ownership Revocation, Account Bans & Statutory Counter-Movements (`1993–2026+`)

> **Ring 2C — Paper X (`P10.07`, `[EVIDENCE]`)** | **Status**: Canonical Primary-Anchored Audit | **Evidence Tier**: `E3_LEGAL_REGULATORY_RECORD`
>
> **Non-Investment-Advice Notice**: This dossier is strictly academic legal and economic research examining consumer software licensing, digital exhaustion jurisprudence, account-termination governance, and statutory reform. It is never legal advice, nor financial or investment advice regarding any public or private issuer.

---

## 1. Executive Verdict & Analytical Scope

Between `1993` and `2026`, commercial software and digital media distribution largely shifted from physical-copy first-sale property regimes into **account-tethered, revocable service licenses** — yet statutory counter-movements between `2024` and `2026` hit a distinct **"Disclosure-Without-Ownership" Regulatory Ceiling**. Legislatures and regulators increasingly force storefronts to *label* revocable licenses transparently (California `AB 2426`, Chapter 513, `Cal. Bus. & Prof. Code §17500.6`), disclose termination reasons (EU Digital Services Act `2022/2065` Arts. 17–21), or guarantee pre-EOL conformity and refund remedies (EU Digital Content Directive `2019/770`, UK `CRA 2015` / `DMCC Act 2024`, Australia `ACCC v. Valve [2016] FCA 196`), **without** establishing transferable digital title or binding perpetual post-EOL playability mandates.

The decisive `2026` empirical benchmark arrived on **`2026-06-16`**: answering the **14th** European Citizens' Initiative ever to receive a formal Commission reply (`ECI(2024)000007`, *Stop Destroying Videogames*, **`1,294,188` verified signatures across `27` EU Member States**, submitted `2026-01-26`), the European Commission issued Communication **`C(2026) 4110` / `IP/26/1369`**, stating that *"at this stage it cannot propose a legal obligation to keep video games playable after they stop being provided commercially,"* citing existing copyright and IP rights, and opting instead for a **voluntary industry code of conduct** and an end-of-2026 report on Directive `(EU) 2019/770`.

This dossier intentionally maintains **`pooledDigitalOwnershipScore: null`**: US federal appellate rulings, EU Court of Justice judgments, UK consumer statutes, platform EULAs, and live-ops economics occupy incommensurable legal and economic units and are never collapsed into a single scalar score.

---

## 2. Live SQLite Revocability & Event Ledger Rollup (`Views #78 & #79`)

### 2.1 Cohort Revocability Baseline — View `#78` (`v_software_product_cohort`, `n = 296`)

| Ownership Revocability Tier | Products (`n`) | Share of Cohort | Terminal Game Shutdowns (`sunset`/`failed_bankrupt`) | Terminal OSS Exits (`sunset`/`failed_bankrupt`) |
| :--- | :---: | :---: | :---: | :---: |
| `cloud_revocable` | **`153`** | **`51.7%`** | **`10`** (`9 sunset` + `1 failed_bankrupt`; `0/10` fork rights) | `0` |
| `offline_perpetual` | **`79`** | **`26.7%`** | `0` | **`11`** (`8 sunset` + `3 failed_bankrupt`; **`9/11` living forks**) |
| `drm_tethered` | **`64`** | **`21.6%`** | **`7`** (`4 sunset` + `3 failed_bankrupt`) | `0` |

- **All `10` terminal `cloud_revocable` games** in View `#78` (*Star Wars Galaxies* 2011, *OnLive* 2015, *FarmVille* 2020, *Overwatch (2016)* 2022, *Google Stadia* 2023, *Babylon's Fall* 2023, *Concord* 2024, *The Crew* 2024, *XDefiant* 2025, *MultiVersus* 2025) ended commercial operation with **`0/10`** granting legal source-release or self-hosted server fork continuity rights.
- **By contrast, `9/11` terminal `oss_local_first` exits** preserved executable lineage through community or foundation forks (*XFree86 → X.Org*, *OpenSolaris → illumos*, *TrueCrypt → VeraCrypt*, *Mandriva Linux → Mageia*, *CyanogenMod → LineageOS*, *RethinkDB → CNCF Apache-2.0 relicensing*, *Hudson CI → Jenkins*, *CoreOS Container Linux → Flatcar*, *CentOS Linux → Rocky Linux / AlmaLinux*), while only `2/11` (*Caldera OpenLinux*, *Apache Harmony*) terminated without an active direct lineage fork.

### 2.2 Balanced Legal & Revocation Event Ledger — View `#79` (`v_digital_ownership_revocation_events`, `n = 31`)

All `31` events carry `category = 'digital_ownership_consumer_law'`, `content_modality = 'infrastructure_non_ip'` (isolating Ring 1B `v_copyright_litigation_timeline` at **`46` rows** unchanged), `bilateral_theater = null`, `hazard_class = null`, and strictly `src-p1007-*` provenance (`0` cross-phase bleed; non-Ring-2C `policy_social_events` unchanged at **`185` rows**):

| `friction_domain` | View `#79` `event_regime` | Count (`n`) | Date Span | Impact Balance |
| :--- | :--- | :---: | :---: | :--- |
| `digital_ownership_eula_revocation` | `eula_lockout_or_shutdown` | **`13`** | `2009–2024` | `7` `constraining`, `5` `mixed`, `1` `accelerating` (PS3/Vita reversal) |
| `digital_ownership_statutory_law` | `statutory_or_judicial_countermovement` | **`18`** | `1993–2026` | `8` `accelerating`, `5` `constraining` (adverse rulings/rules), `5` `mixed` |

---

## 3. Five-Vertical Primary EULA, Account-Ban Lockout & Shutdown Forensics

Cross-referencing existing canonical `P10.05` records (`src-p1005-valve-ssa`, `src-p1005-ubisoft-the-crew-wb`, `src-p1005-xbox-360-store-eol`, `src-p1005-ps-concord-offline`, `src-p1005-google-stadia-eol`, `src-p1005-gog-preservation`, `src-p1005-nintendo-eshop-eol`, prose-only to maintain zero URL collisions) alongside the `28` dedicated `src-p1007-*` platform/preservation sources:

### 3.1 Steam / Valve
- **Contractual Status**: Under the **Steam Subscriber Agreement** (`src-p1007-steam-ssa-oct2024-wb`, Wayback Oct 2024 snapshot ahead of California `AB 2426`), users acquire non-transferable, revocable *subscription licenses* rather than title ownership. Valve updated checkout UI copy to clarify license-only purchases without altering underlying title rights.
- **Account-Ban & Lockout Scope**: Valve's **VAC FAQ** (`src-p1007-steam-vac-faq`) confines permanent Valve Anti-Cheat bans to VAC-secured multiplayer servers in the affected title/engine family (not erasing the entire Steam library), whereas **Restricted / Suspended Account** actions (`src-p1007-steam-restricted-account`) — triggered by chargebacks, payment fraud, phishing, or serious Subscriber Agreement breaches — freeze purchasing, trading, and online community features and can suspend full account access pending resolution.
- **Pro-Consumer Counterbalances**: **Steam Refunds** (`src-p1007-steam-refunds`, institutionalized post-`ACCC v. Valve`) provides automated no-questions-asked refunds within 14 days / 2 hours played; **Steam Families** (`src-p1007-steam-families-2024`, Mar 2024) expanded household library sharing and parental controls while keeping ownership single-account and non-inheritable/non-resalable.

### 3.2 Xbox / Microsoft
- **Contractual Status**: The **Microsoft Services Agreement** (`src-p1007-msft-services-agreement`) governs digital purchases and Xbox accounts as revocable licenses conditioned on ongoing agreement compliance and account standing.
- **Account-Ban & Strike Framework**: Microsoft's **Xbox Enforcement Strike System** (`src-p1007-xbox-strike-system-2023`, Aug 2023) and **Xbox Community Standards** (`src-p1007-xbox-community-standards`) replaced opaque enforcement with an 8-strike rolling 6-month ledger improving predictability and user notice. Nonetheless, extreme violations bypass gradual escalation and trigger permanent account suspension, severing digital game entitlements tied to that account.
- **Shutdown Precedent**: **Microsoft Store eBooks DRM Shutdown** (`src-p1007-msft-ebooks-eol-2019-wb`, Jul 2019) illustrated clean technical bricking coupled with exemplary financial mitigation: decommissioning DRM license servers rendered purchased books permanently unreadable, while Microsoft refunded customers in full.

### 3.3 PlayStation / Sony
- **Contractual Status**: **PlayStation Network Terms of Service (US)** (`src-p1007-psn-terms-of-service`) define digital content purchases as limited, non-exclusive, non-transferable, revocable licenses and permit account suspension or termination for TOS breaches or fraud/chargebacks, putting accumulated PSN purchases at risk of lockout.
- **Reversal & Expiry Case Studies**:
  - **PS3 / PS Vita Store Closure Reversal** (`src-p1007-ps3-vita-reversal-2021`, Apr 2021): customer backlash prompted Sony Interactive Entertainment to reverse announced closures of PS3 and PS Vita storefronts (while proceeding with PSP purchase retirement).
  - **PlayStation / Discovery Video Removal Notice** (`src-p1007-ps-video-discovery-2023-wb`, Dec 2023): Sony posted a legal notice informing purchasers that already-bought Discovery video content would be deleted on Dec 31, 2023 upon third-party licensing expiry — illustrating the structural fragility of third-party licensed media even on a Tier-1 console storefront (a last-minute Warner Bros. Discovery renewal subsequently extended access for at least 30 months).

### 3.4 Ubisoft
- **Contractual Status**: **Ubisoft Terms of Use (US)** (`src-p1007-ubisoft-terms-of-use`) grant a limited, revocable, non-transferable license and reserve unilateral discretion to discontinue online services or modify/revoke access upon prior notice.
- **Catalytic Shutdown**: Operationalized in April 2024 when *The Crew* servers shut down and customer entitlements were deactivated (see `P10.05` `src-p1005-ubisoft-the-crew-wb`), converting a previously paid game into unlaunchable files and directly catalyzing *Stop Killing Games* (`ECI(2024)000007`) and UK Petition `702074`.

### 3.5 Adobe / Cloud Creative Tools
- **Contractual Status**: Creative Cloud operates as continuously tethered subscription software rather than perpetual offline binaries. In **June 2024**, updated **Adobe General Terms of Use** (`src-p1007-adobe-terms-2024-wb`, Wayback snapshot) provoked intense creator backlash over broad automated/manual content-access language; Adobe published a clarification blog (`src-p1007-adobe-tou-blog-2024`, Jun 10, 2024) stating it does not train generative AI models on local or cloud customer content.
- **Retroactive Dependency & Legacy Removal**: Two earlier events expose workflow-level revocation beyond full account bans: **May 2019 Legacy Creative Cloud Download Availability Cutoff** (`src-p1007-adobe-legacy-eol-2019-wb`, removing older installers and warning users of third-party infringement exposure amid Dolby licensing litigation) and **January 2023 PostScript Type 1 Fonts End of Support** (`src-p1007-adobe-type1-eol-2023`, breaking archival document fidelity across historical design files).

### 3.6 Adjacent Platform & Counter-EULA Controls
- **Amazon Kindle**: The canonical remote-erasure precedent remains the **July 17, 2009 remote deletion** of purchased copies of George Orwell's *1984* and *Animal Farm* (`src-p1007-kindle-1984-nyt-2009-wb`, with automatic refunds) following a rights-clearance dispute; **Kindle Store Terms of Use** (`src-p1007-amazon-kindle-terms-2024-wb`, Nov 2024 Wayback snapshot) explicitly specify licensed rather than sold digital content.
- **Apple & Electronic Arts**: **Apple Media Services Terms (US)** (`src-p1007-apple-media-terms`) and **EA User Agreement (PC, US)** (`src-p1007-ea-user-agreement`) similarly condition access on active accounts, regional rights, and non-revoked third-party licenses.
- **Nintendo & Google Stadia**: **Nintendo 3DS/Wii U Online Discontinuation** (`src-p1007-nintendo-3ds-wiiu-online`, Apr 8, 2024) terminated online gameplay while keeping prior-purchase redownloads live; **Google Stadia** (`src-p1007-google-stadia-faq-wb`, Jan 2023) shut down completely while issuing full hardware + software refunds.
- **GOG Counter-EULA Control**: The **GOG User Agreement** (`src-p1007-gog-user-agreement`) provides DRM-free offline installers that survive vendor shutdowns technically — yet legally remains a *non-transferable license* (prohibiting commercial redistribution or secondary resale), underscoring that **technical persistence (`offline_perpetual`) and legal property title remain distinct axes**.

---

## 4. Transatlantic Digital Exhaustion Jurisprudence

| Jurisdiction / Instrument | Date | Case / Statute | Core Holding on First-Sale / Digital Exhaustion | Net Consumer-Ownership Direction |
| :--- | :---: | :--- | :--- | :--- |
| **US Statute** | Codified | `17 U.S.C. §109` (`src-p1007-uscode-17-109-cornell`) | First-sale doctrine protects transfer of a *particular physical copy* by its *owner*, not reproduction or mere licensees. | Constraining for digital files |
| **US 9th Cir.** | `2010-09-10` | *Vernor v. Autodesk*, `621 F.3d 1102` (`src-p1007-ca9-vernor-autodesk-2010`) | User is a *licensee*, not an owner, when vendor specifies a license, restricts transfer, and imposes notable use limits. | **Constraining** (blocks resale) |
| **US 2nd Cir.** | `2018-12-12` | *Capitol Records v. ReDigi*, `910 F.3d 649` (`src-p1007-ca2-redigi-2018-wb`) | Digital resale creates a new fixation/reproduction outside §109's distribution defense. | **Constraining** (closes US digital resale) |
| **EU Unfair Terms** | `1993-04-05` | Directive `93/13/EEC` (`src-p1007-eu-uctd-1993-13-cellar`) | Voids non-negotiated standard-form terms creating significant contractual imbalance to consumers' detriment. | **Accelerating** (background constraint) |
| **EU Software Dir.** | `2009-04-23` | Directive `2009/24/EC` (`src-p1007-eu-software-2009-24-cellar`) | *Lex specialis* Art. 4(2) exhausts distribution right upon first sale of a computer-program copy. | **Accelerating** (pure software only) |
| **EU CJEU (Grand Ch.)** | `2012-07-03` | *UsedSoft v. Oracle*, `C-128/11` (`src-p1007-cjeu-usedsoft-c128-11`) | Perpetual downloaded software sold for a one-time fee triggers Art. 4(2) exhaustion if seller deactivates copy. | **Accelerating** (narrow perpetual B2B/software) |
| **EU CJEU (Grand Ch.)** | `2019-12-19` | *Tom Kabinet*, `C-263/18` (`src-p1007-cjeu-tomkabinet-c263-18`) | E-books for permanent use fall under InfoSoc `2001/29/EC` *communication to the public*, NOT exhausted distribution. | **Constraining** (walls off *UsedSoft*) |
| **France (Cour de cass.)** | `2024-10-23` | *UFC-Que Choisir v. Valve*, `23-13.738` (`src-p1007-wp-fr-valve-cass-2024`) | Video games are complex works governed by InfoSoc `2001/29/EC`, not pure software under `2009/24/EC` — no Steam game resale right. | **Constraining** (aligns EU game resale w/ US) |

**Structural Synthesis**: The transatlantic gap narrows sharply once non-software media and modern video games are examined. Although *UsedSoft* (`C-128/11`) briefly opened secondary markets for perpetual B2B software downloads in Europe, *Tom Kabinet* (`C-263/18`) and France's *Cour de cassation* (`23-13.738`) converged toward the US appellate ceiling (*Vernor*, *ReDigi*): consumers generally hold **non-resalable, contractually conditioned access rights** across games, e-books, and cloud media on both sides of the Atlantic.

---

## 5. `2024–2026` Statutory Counter-Movements & the "Disclosure-Without-Ownership" Ceiling

1. **California `AB 2426` (`2024-09-24`, Chapter 513 — Irwin; `Cal. Bus. & Prof. Code §17500.6`, `src-p1007-ca-ab2426-statute`)**: Effective January 1, 2025, prohibits false or misleading `"buy"` / `"purchase"` buttons for revocable digital goods *unless* the seller obtains affirmative acknowledgment or posts a conspicuous disclosure that the consumer receives only a license subject to revocation. It improves point-of-sale honesty — yet **does not prohibit revocation, expiration, or server shutdowns** once disclosed.
2. ***Stop Killing Games* — EU Citizens' Initiative `ECI(2024)000007` (`src-p1007-eu-skg-decision-2024-1792`, `src-p1007-ec-eci-skg-register-api`, `src-p1007-ec-skg-ip-26-1369-api`, `src-p1007-ec-skg-c2026-4110-pdf`, `src-p1007-skg-faq`)**:
   - Registered `2024-06-19` via Commission Implementing Decision `(EU) 2024/1792`; collection ran `2024-07-31` to `2025-07-31`; verified `2025-08-11`; formally submitted `2026-01-26` with **`1,294,188` verified signatures across `27` EU Member States** (top 5: `DE 233,180`, `FR 145,289`, `PL 143,826`, `ES 121,616`, `NL 90,413`).
   - On **`2026-06-16`** (**14th** formally answered ECI since 2012), Communication **`C(2026) 4110` / `IP/26/1369`** declined to propose a binding legal obligation to keep games playable post-commercial support, citing existing copyright and IP rights. Instead, the Commission committed to (a) convene industry and consumer representatives by end-2026 to draft a **voluntary industry code of conduct** on video game end-of-life, (b) expand consumer-rights awareness, and (c) report on application of Directive `(EU) 2019/770` before year-end 2026.
3. **UK Parliament Petition `702074` (`src-p1007-uk-petition-702074-json`)**: Closed at **`189,886` signatures**. The `2025-02-03` DCMS written response stated *"There are no plans to amend UK consumer law on disabling video games,"* pointing to existing **Consumer Rights Act 2015** (`src-p1007-uk-cra-2015`) protections; the House of Commons debated the issue on **`2025-11-04`** without introducing a binding playability statute. The **DMCC Act 2024** (`c. 13`, `src-p1007-uk-dmcc-act-2024`) substantially strengthened CMA turnover-based fining and subscription-exit rules, yet stopped short of perpetual offline ownership.
4. **EU Digital Content Directive `(EU) 2019/770` (`src-p1007-eu-dcd-2019-770-cellar`)**: Guarantees objective conformity, security updates during a reasonable expected period, and modification safeguards (Art. 19) plus proportionate refund remedies — real consumer leverage when support ends abruptly after purchase — yet leaves **indefinite post-EOL playability** outside statutory compulsion.
5. **EU Digital Services Act `(EU) 2022/2065` Arts. 17–21 (`src-p1007-eu-dsa-2022-2065-cellar`)**: Mandates statements of reasons, internal complaint-handling, and out-of-court dispute settlement for platform account suspensions and terminations — **procedural due process** against arbitrary lockouts, without converting service accounts into alienable property.
6. **Australian Consumer Law Enforcement (`ACCC v. Valve [2016] FCA 196`, `src-p1007-accc-valve-2016-wb`)**: Established that foreign EULAs cannot contract around mandatory domestic consumer-guarantee refund rights — driving Valve's global refund policy overhaul — without mandating resale or server permanence.
7. **US DMCA §1201 Triennial Rulemakings vs. VGHF Preservation Data**: The U.S. Copyright Office granted narrow on-premises museum/archive server-restoration exemptions in `2015` (`80 FR 65944`, `src-p1007-fr-dmca1201-2015`) and expanded them in `2018` (`83 FR 54010`, `src-p1007-fr-dmca1201-2018`), yet in **`2024` (`89 FR 85437`, `src-p1007-fr-dmca1201-2024`)** rejected remote library lending access to out-of-print video games (`src-p1007-vghf-dmca-2024`) despite the **VGHF / SPN `2023` reissue-market survey** (`src-p1007-vghf-reissue-zenodo-2023`, Zenodo `8161056`, `CC-BY-4.0`) documenting that **`87%`** of classic pre-2010 U.S. video games are unavailable on the commercial market.

---

## 6. Six-Pillar Steelmanned Licensor & Platform Counter-Evidence

Any balanced audit must steelman the strongest technical, legal, and economic arguments supporting revocable licensing and platform moderation rather than framing EULAs purely as rent extraction:

1. **Non-Zero Persistent Server, Live-Ops & Anti-Cheat OPEX**: Multiplayer games, real-time cloud editors, and AI-assisted applications incur ongoing hosting, bandwidth, SRE, CVE-patching, and anti-cheat engineering costs. Mandating perpetual hosting — or engineering offline fallback architectures for server-authoritative simulations — can render small/mid-budget titles economically unviable or accelerate closure decisions before launch.
2. **Expiring Third-Party Music, Car, Likeness & Codec Licenses**: Commercial games, videos, and creative tools embed third-party IP (licensed soundtracks, automotive brands, Dolby codecs, fonts, film rights) sold strictly on fixed-term territorial contracts. Delistings (e.g., *The Crew* car/music licenses, PlayStation/Discovery `2023`, Adobe legacy Dolby litigation `2019`, Kindle `1984` rights dispute `2009`) are frequently **legally compelled by upstream licensors** rather than unilateral publisher malice.
3. **Anti-Cheat, Payment-Fraud & Abuse Mitigation Requiring Enforceable Bans**: Online ecosystems collapse under unchecked cheating, account hijacking, chargeback fraud, and harassment. Empirical network-analysis evidence (**Blackburn et al. 2014**, `src-p1007-oa-blackburn-2014-cheating`, `95` cites) demonstrates how cheating clusters propagate socially across online player graphs, motivating credible enforcement sanctions including account/multiplayer suspension.
4. **Non-Degrading Digital Resale Cannibalization & Piracy Welfare Trade-Offs**: Unlike physical books or cars, digital copies never degrade. Empirical IO modeling (**Ishihara & Ching 2019**, `src-p1007-oa-ishihara-ching-2019`; **Shiller 2013**, `src-p1007-oa-shiller-2013-resale`) and piracy/enforcement studies (**Givon, Mahajan & Muller 1995**, `412` cites; **Danaher et al. 2014**, `202` cites; **Danaher, Smith & Telang 2017**; vs. **Sinha, Machado & Sellman 2010** DRM-free counter-evidence) show that unrestricted zero-depreciation resale or weak enforcement can compress primary revenue, forcing higher launch prices or earlier pivots into F2P/subscription models.
5. **The Mandated-Disclosure Compliance Illusion**: Empirical contract-law scholarship (**Bakos, Marotta-Wurgler & Trossen 2014**, `571` cites; **Ben-Shahar 2009**, `187` cites; **Bar-Gill & Ben-Shahar 2013**, `136` cites; **Marotta-Wurgler 2007/2008**) shows almost no consumers read standard-form disclosures, suggesting disclosure laws like CA `AB 2426` risk generating compliance friction and "disclosure fatigue" while leaving bargaining power and product longevity unchanged.
6. **Voluntary Industry Mitigation & Full-Refund Precedents**: Market reputation and existing consumer law have already produced non-statutory relief: **Google Stadia** (`2023`) and **Sony *Concord*** (`2024`, see `P10.05`) refunded all software purchases (and Stadia hardware); **Microsoft eBooks** (`2019`) refunded in full; **Sony** reversed PS3/Vita closures (`2021`) and extended Discovery access (`2023`); **Valve** offers automated 14-day/2-hour refunds, Steam Families (`2024`), and continued redownloads for delisted titles; **Xbox 360** and **Nintendo 3DS/Wii U** kept prior-purchase redownloads live post-storefront closure; and **GOG** sustains commercial DRM-free offline installers.

---

## 7. Bidirectional Falsification Matrix

| Hypothesis / Claim Tested | **Bull-Falsification (Breaks the Ceiling Thesis)** | **Bear-Confirmation (Confirms Licensed-Access Equilibrium)** |
| :--- | :--- | :--- |
| **`2024–2026` "Disclosure-Without-Ownership" Regulatory Ceiling** | EU enacts a binding Directive/Regulation (post-end-2026 `2019/770` review) or US/UK passes statutory playability mandates requiring offline patches or escrow server binaries for EOL paid software, **AND** `>= 2` major storefronts legally decouple minor multiplayer/TOS bans from single-player library forfeiture. | End-2026 EC industry code of conduct remains purely voluntary with `< 25%` publisher adoption of binding EOL patch/escrow clauses by `2029`; US `§109`/DMCA `§1201` reforms stall; California `AB 2426`-style disclosure labels proliferate globally without reducing shutdown rate in `cloud_revocable` titles (`> 0` new closures/yr with zero fork rights). |
| **Technical Persistence vs. Legal Title Divergence** | Binding appellate ruling or statute extends *UsedSoft*-style exhaustion to consumer video games/e-books with verified secondary-market volume `>= 5%` of primary digital sales. | *Tom Kabinet* / Cour de cassation `23-13.738` / *ReDigi* hold undisturbed through `2031`, leaving `offline_perpetual` DRM-free/OSS stacks as the sole durable survival path. |
| **Anti-Cheat / Server OPEX Steelman** | Independent audit shows `>= 75%` of shut-down single-player-capable games could release scrubbed offline/LAN builds for `< 1%` of original development budget without triggering third-party IP breach claims. | Empirical publisher disclosures and court records document that third-party license cliffs and security/server-rewrite liabilities block offline-mode conversion in `>= 60%` of commercial EOL cases. |

---

## 8. `79`-Source Provenance Summary & Downstream Handoffs

- **Adapter `#77` (`software-ownership-revocation`)**: `79/79` live `HTTP 200`, non-colliding (`dup_urls = 4` exact across canonical `sources.jsonl`), non-bare-root (`pathname !== '/'`), non-SPA-shell `src-p1007-*` sources — post-Wave 2 `phase10-cards.ts`: **`79/79` `structured_digest_only` local digests under `content/sources/digests/p1007-*.md`** (within **`3,583/3,583 = 100.0%` global local `.md` coverage**), all SHA-256 verified directly against raw `.cache/raw/` payloads. **Wave 1 (`e1fb376`) completed `11` `linked_org_ids` closures**, retiring all `4/4` `other-government` placeholders (**`0/31` `other-*`, `569` canonical `orgs`**).
- **OpenAlex Citation Profile (`30/30` DOI-locked `CC0-1.0` works)**: **`4,062` cumulative live citations**, mean **`135.4`**, spanning **`1982-12-01` to `2024-05-06`** (top 5: Bakos/Marotta-Wurgler/Trossen `2014` [`571`], Givon/Mahajan/Muller `1995` [`412`], Gordon `1982` [`403`], Balkin `2017` [`321`], Radin `2012` [`265`]).
- **Upstream WAF/API Hygiene (Zero Bypass)**: Replaced AWS-WAF-`202` `eur-lex.europa.eu` with official **EU Publications Office CELLAR REST API** (`publications.europa.eu/resource/celex/...`, XHTML); grounded WAF-`403` `leginfo.legislature.ca.gov` (`AB 2426`, **Chapter 513**), `justia.com` (*ReDigi*), and `accc.gov.au` (*ACCC v. Valve*), plus SPA-shell/blocked corporate terms, via verified `HTTP 200` Wayback `id_` captures; excluded `8` already-canonical `P10.05` URLs and banned `2` caught wrong-paper DOI traps (`10.2139/ssrn.3264556`, `10.2139/ssrn.2809826`). Reserved `data.sec.gov/api/xbrl/companyfacts/` strictly for `P11.01`.
- **Completed Ring 2C Links & Phase 11 Handoff**:
  - **Master Index & Entity Catalog**: [Ring 2C Master Index](./README.md) · [Product Cohort (`296/296`) & Ownership Events (`31/31`) Catalog](./product-cohort-and-ownership-events-catalog.md)
  - **`P10.09` (Complete)**: [software-survival-and-ownership-regimes.md](./software-survival-and-ownership-regimes.md) consumes Views `#78` + `#79` for time-varying revocation/policy checks and immortal-time adjustments.
  - **`P10.10` (Complete)**: [historical-laws-of-software-longevity.md](./historical-laws-of-software-longevity.md) integrates the transatlantic exhaustion split and `0/10` vs. `10/11` OSS continuation asymmetry (`L4`).
  - **`P11.05` / `P11.07` (Phase 11)**: feeds the `2024–2026` "Disclosure-Without-Ownership" ceiling directly into regulatory tailwind/headwind scoring (`mech-digital-ownership-erosion-sovereign-software-backlash` upgraded strictly to **`partially_observed`** in Wave 3; `blk/liability-insurability-trust` enriched to `46` cited sources).

---

## 9. Complete `src-p1007-*` References (`79/79`, Wave 2 `structured_digest_only` Digests)

| # | `source_id` | Kind | License | Date | Primary / API Anchor |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 1 | `src-p1007-oa-perzanowski-hoofnagle-2016` | `paper` | `CC0-1.0` | `2016-07-28` | OpenAlex `W2405547358` (`10.31228/osf.io/kw7sx`) |
| 2 | `src-p1007-oa-perzanowski-schultz-2014` | `paper` | `CC0-1.0` | `2014-01-01` | OpenAlex `W2219941039` (`10.15779/z383k3r`) |
| 3 | `src-p1007-oa-reese-2003-first-sale` | `paper` | `CC0-1.0` | `2003-01-01` | OpenAlex `W3121758885` (`10.2139/ssrn.463620`) |
| 4 | `src-p1007-oa-carver-2010-license` | `paper` | `CC0-1.0` | `2010-01-01` | OpenAlex `W3124969997` (`10.15779/z38wt3b`) |
| 5 | `src-p1007-oa-mezei-2018-exhaustion` | `paper` | `CC0-1.0` | `2018-02-01` | OpenAlex `W4251208562` (`10.1017/9781108135290`) |
| 6 | `src-p1007-oa-chapdelaine-2017-rights` | `paper` | `CC0-1.0` | `2017-11-22` | OpenAlex `W4232934961` (`10.1093/oso/9780198754794.001.0001`) |
| 7 | `src-p1007-oa-radin-2012-boilerplate` | `paper` | `CC0-1.0` | `2012-11-25` | OpenAlex `W653433213` (`10.23943/princeton/9780691155333.001.0001`) |
| 8 | `src-p1007-oa-bakos-marotta-2014` | `paper` | `CC0-1.0` | `2014-01-01` | OpenAlex `W3121736041` (`10.1086/674424`) |
| 9 | `src-p1007-oa-marotta-wurgler-2007` | `paper` | `CC0-1.0` | `2007-12-10` | OpenAlex `W2126036252` (`10.1111/j.1740-1461.2007.00104.x`) |
| 10 | `src-p1007-oa-marotta-wurgler-2008` | `paper` | `CC0-1.0` | `2008-09-05` | OpenAlex `W2152897075` (`10.1111/j.1740-1461.2008.00130.x`) |
| 11 | `src-p1007-oa-lemley-2006-tou` | `paper` | `CC0-1.0` | `2006-01-01` | OpenAlex `W7134259130` (`10.24926/265535.1524`) |
| 12 | `src-p1007-oa-ben-shahar-2009` | `paper` | `CC0-1.0` | `2009-01-01` | OpenAlex `W3123797065` (`10.1515/ercl.2009.1`) |
| 13 | `src-p1007-oa-ben-shahar-bargill-2013` | `paper` | `CC0-1.0` | `2013-03-01` | OpenAlex `W3124978938` (`10.54648/cola2013039`) |
| 14 | `src-p1007-oa-sein-spindler-2019-p1` | `paper` | `CC0-1.0` | `2019-08-21` | OpenAlex `W2971202654` (`10.1515/ercl-2019-0016`) |
| 15 | `src-p1007-oa-sein-spindler-2019-p2` | `paper` | `CC0-1.0` | `2019-11-08` | OpenAlex `W2988185946` (`10.1515/ercl-2019-0022`) |
| 16 | `src-p1007-oa-staudenmayer-2020-dcd` | `paper` | `CC0-1.0` | `2020-05-01` | OpenAlex `W4285675654` (`10.54648/erpl2020012`) |
| 17 | `src-p1007-oa-helberger-2012-digital` | `paper` | `CC0-1.0` | `2012-07-07` | OpenAlex `W3124048251` (`10.1007/s10603-012-9201-1`) |
| 18 | `src-p1007-oa-balkin-2017-governance` | `paper` | `CC0-1.0` | `2017-01-01` | OpenAlex `W2756120017` (`10.2139/ssrn.3038939`) |
| 19 | `src-p1007-oa-samuelson-2003-drm` | `paper` | `CC0-1.0` | `2003-04-01` | OpenAlex `W1980769559` (`10.1145/641205.641229`) |
| 20 | `src-p1007-oa-mulligan-2003-drm` | `paper` | `CC0-1.0` | `2003-10-27` | OpenAlex `W1968499249` (`10.1145/947380.947391`) |
| 21 | `src-p1007-oa-newman-2012-best-before` | `paper` | `CC0-1.0` | `2012-08-21` | OpenAlex `W4249290515` (`10.4324/9780203144268`) |
| 22 | `src-p1007-oa-sinha-2010-drm-free` | `paper` | `CC0-1.0` | `2010-02-05` | OpenAlex `W2126046076` (`10.1509/jm.74.2.40`) |
| 23 | `src-p1007-oa-danaher-2014-hadopi` | `paper` | `CC0-1.0` | `2014-09-01` | OpenAlex `W3124159965` (`10.1111/joie.12056`) |
| 24 | `src-p1007-oa-ishihara-ching-2019` | `paper` | `CC0-1.0` | `2019-05-01` | OpenAlex `W3124204156` (`10.1287/mksc.2018.1142`) |
| 25 | `src-p1007-oa-shiller-2013-resale` | `paper` | `CC0-1.0` | `2013-09-24` | OpenAlex `W2142979762` (`10.1007/s11129-013-9139-x`) |
| 26 | `src-p1007-oa-givon-1995-piracy` | `paper` | `CC0-1.0` | `1995-01-01` | OpenAlex `W2052937415` (`10.1177/002224299505900103`) |
| 27 | `src-p1007-oa-blackburn-2014-cheating` | `paper` | `CC0-1.0` | `2014-05-01` | OpenAlex `W2036131226` (`10.1145/2602570`) |
| 28 | `src-p1007-oa-peukert-windisch-2024` | `paper` | `CC0-1.0` | `2024-05-06` | OpenAlex `W4396700954` (`10.1111/joes.12632`) |
| 29 | `src-p1007-oa-danaher-2017-enforcement` | `paper` | `CC0-1.0` | `2017-01-23` | OpenAlex `W2583092043` (`10.1145/2979673`) |
| 30 | `src-p1007-oa-gordon-1982-fair-use` | `paper` | `CC0-1.0` | `1982-12-01` | OpenAlex `W8279381` (`10.2307/1122296`) |
| 31 | `src-p1007-ca-ab2426-statute` | `policy_doc` | `Public-Domain` | `2024-09-24` | CA `AB 2426` Ch. 513 (Wayback `20240928115214id_`) |
| 32 | `src-p1007-eu-dcd-2019-770-cellar` | `policy_doc` | `CC-BY-4.0` | `2019-05-20` | EU CELLAR `32019L0770` |
| 33 | `src-p1007-eu-software-2009-24-cellar` | `policy_doc` | `CC-BY-4.0` | `2009-04-23` | EU CELLAR `32009L0024` |
| 34 | `src-p1007-eu-uctd-1993-13-cellar` | `policy_doc` | `CC-BY-4.0` | `1993-04-05` | EU CELLAR `31993L0013` |
| 35 | `src-p1007-eu-dsa-2022-2065-cellar` | `policy_doc` | `CC-BY-4.0` | `2022-10-19` | EU CELLAR `32022R2065` |
| 36 | `src-p1007-eu-skg-decision-2024-1792` | `policy_doc` | `CC-BY-4.0` | `2024-06-19` | EU CELLAR `32024D1792` |
| 37 | `src-p1007-ec-eci-skg-register-api` | `policy_doc` | `CC-BY-4.0` | `2026-06-16` | EC ECI Register API `2024/000007` |
| 38 | `src-p1007-ec-skg-ip-26-1369-api` | `policy_doc` | `CC-BY-4.0` | `2026-06-16` | EC Presscorner API `IP/26/1369` |
| 39 | `src-p1007-ec-skg-c2026-4110-pdf` | `policy_doc` | `CC-BY-4.0` | `2026-06-16` | EC Communication `C(2026) 4110` PDF |
| 40 | `src-p1007-cjeu-usedsoft-c128-11` | `court_docket` | `CC-BY-4.0` | `2012-07-03` | EU CELLAR `62011CJ0128` |
| 41 | `src-p1007-cjeu-tomkabinet-c263-18` | `court_docket` | `CC-BY-4.0` | `2019-12-19` | EU CELLAR `62018CJ0263` |
| 42 | `src-p1007-ca9-vernor-autodesk-2010` | `court_docket` | `Public-Domain` | `2010-09-10` | CA9 Opinion PDF `09-35969` |
| 43 | `src-p1007-ca2-redigi-2018-wb` | `court_docket` | `Public-Domain` | `2018-12-12` | CA2 *ReDigi* (Wayback Justia `id_`) |
| 44 | `src-p1007-uscode-17-109-cornell` | `policy_doc` | `Public-Domain` | `2024-01-01` | Cornell LII `17 U.S.C. §109` |
| 45 | `src-p1007-fr-dmca1201-2015` | `policy_doc` | `Public-Domain` | `2015-10-28` | Federal Register `2015-27212` (`80 FR 65944`) |
| 46 | `src-p1007-fr-dmca1201-2018` | `policy_doc` | `Public-Domain` | `2018-10-26` | Federal Register `2018-23241` (`83 FR 54010`) |
| 47 | `src-p1007-fr-dmca1201-2024` | `policy_doc` | `Public-Domain` | `2024-10-28` | Federal Register `2024-24563` (`89 FR 85437`) |
| 48 | `src-p1007-uk-petition-702074-json` | `policy_doc` | `OGL-UK-3.0` | `2025-11-04` | UK Parliament Petition API `702074` |
| 49 | `src-p1007-uk-dmcc-act-2024` | `policy_doc` | `OGL-UK-3.0` | `2024-05-24` | UK `legislation.gov.uk` `ukpga/2024/13` |
| 50 | `src-p1007-uk-cra-2015` | `policy_doc` | `OGL-UK-3.0` | `2015-03-26` | UK `legislation.gov.uk` `ukpga/2015/15` |
| 51 | `src-p1007-accc-valve-2016-wb` | `court_docket` | `CC-BY-4.0` | `2016-03-29` | ACCC *Valve* `[2016] FCA 196` (Wayback `id_`) |
| 52 | `src-p1007-steam-ssa-oct2024-wb` | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-10-15` | Steam SSA (Wayback Oct 2024 `id_`) |
| 53 | `src-p1007-steam-refunds` | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-01-01` | Valve Steam Refunds |
| 54 | `src-p1007-steam-vac-faq` | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-01-01` | Valve VAC Ban FAQ |
| 55 | `src-p1007-steam-restricted-account` | `policy_doc` | `LicenseRef-Valve-Docs` | `2024-01-01` | Valve Restricted Account FAQ |
| 56 | `src-p1007-steam-families-2024` | `lab_blog` | `LicenseRef-Valve-Docs` | `2024-03-18` | Valve Steam Families |
| 57 | `src-p1007-msft-services-agreement` | `policy_doc` | `LicenseRef-Microsoft-Docs` | `2024-09-30` | Microsoft Services Agreement |
| 58 | `src-p1007-xbox-strike-system-2023` | `lab_blog` | `LicenseRef-Microsoft-News` | `2023-08-15` | Xbox Enforcement Strike System |
| 59 | `src-p1007-xbox-community-standards` | `policy_doc` | `LicenseRef-Microsoft-Docs` | `2024-01-01` | Xbox Community Standards |
| 60 | `src-p1007-msft-ebooks-eol-2019-wb` | `policy_doc` | `LicenseRef-Microsoft-Docs` | `2019-06-01` | Microsoft eBooks EOL FAQ (Wayback `id_`) |
| 61 | `src-p1007-psn-terms-of-service` | `policy_doc` | `LicenseRef-Sony-Legal` | `2024-01-01` | PlayStation Network TOS (US) |
| 62 | `src-p1007-ps3-vita-reversal-2021` | `lab_blog` | `LicenseRef-Sony-Blog` | `2021-04-19` | PS3 & PS Vita Store Reversal |
| 63 | `src-p1007-ps-video-discovery-2023-wb` | `policy_doc` | `LicenseRef-Sony-Legal` | `2023-12-02` | PSN Discovery Notice (Wayback `id_`) |
| 64 | `src-p1007-ubisoft-terms-of-use` | `policy_doc` | `LicenseRef-Ubisoft-Legal` | `2024-01-01` | Ubisoft Terms of Use (US) |
| 65 | `src-p1007-adobe-terms-2024-wb` | `policy_doc` | `LicenseRef-Adobe-Legal` | `2024-06-20` | Adobe General TOU (Wayback Jun 2024 `id_`) |
| 66 | `src-p1007-adobe-tou-blog-2024` | `lab_blog` | `LicenseRef-Adobe-Blog` | `2024-06-10` | Adobe TOU Clarification Blog |
| 67 | `src-p1007-adobe-legacy-eol-2019-wb` | `lab_blog` | `LicenseRef-Adobe-Blog` | `2019-05-15` | Adobe Legacy CC EOL (Wayback `id_`) |
| 68 | `src-p1007-adobe-type1-eol-2023` | `policy_doc` | `LicenseRef-Adobe-Docs` | `2023-01-01` | Adobe Type 1 Fonts EOL |
| 69 | `src-p1007-amazon-kindle-terms-2024-wb` | `policy_doc` | `LicenseRef-Amazon-Legal` | `2024-11-01` | Amazon Kindle Terms (Wayback Nov 2024 `id_`) |
| 70 | `src-p1007-kindle-1984-nyt-2009-wb` | `media_interview` | `LicenseRef-NYT-Archive` | `2009-07-18` | NYT *1984* Kindle Deletion (Wayback `id_`) |
| 71 | `src-p1007-apple-media-terms` | `policy_doc` | `LicenseRef-Apple-Legal` | `2024-09-16` | Apple Media Services Terms (US) |
| 72 | `src-p1007-ea-user-agreement` | `policy_doc` | `LicenseRef-EA-Legal` | `2024-01-01` | EA User Agreement (PC, US) |
| 73 | `src-p1007-nintendo-3ds-wiiu-online` | `policy_doc` | `LicenseRef-Nintendo-Docs` | `2024-04-08` | Nintendo 3DS / Wii U Online EOL |
| 74 | `src-p1007-gog-user-agreement` | `policy_doc` | `LicenseRef-GOG-Legal` | `2024-01-01` | GOG User Agreement |
| 75 | `src-p1007-google-stadia-faq-wb` | `policy_doc` | `LicenseRef-Google-Docs` | `2023-01-18` | Google Stadia Refund FAQ (Wayback `id_`) |
| 76 | `src-p1007-vghf-reissue-zenodo-2023` | `dataset` | `CC-BY-4.0` | `2023-07-10` | VGHF / SPN Survey (Zenodo `8161056`) |
| 77 | `src-p1007-vghf-dmca-2024` | `lab_blog` | `LicenseRef-VGHF-Docs` | `2024-10-25` | VGHF DMCA 2024 Statement |
| 78 | `src-p1007-skg-faq` | `policy_doc` | `LicenseRef-SKG-Docs` | `2024-07-31` | Stop Killing Games FAQ |
| 79 | `src-p1007-wp-fr-valve-cass-2024` | `dataset` | `CC-BY-SA-4.0` | `2024-10-23` | French Wikipedia MediaWiki (`Steam` / `UFC-Que Choisir`) |
