# Implementation Plan — `P3.10` (Copyright Litigation, Fair-Use Precedent & Licensing-Moat Endgame)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-26`
- **Phase / Unit**: Phase `3` · `phase_3_step_10`
- **Source**: Interactive session `sess-54f57af8681d` & `implementation_plan_p3_10.md`

## Goal Description
Audit landmark litigation (*NYT v. OpenAI*, *Kadrey v. Meta*, *Bartz v. Anthropic*, *Thomson Reuters v. Ross*, music & visual-stock dockets), statutory damages exposure vs. transformative fair-use rulings, and test whether multi-billion-dollar publisher settlements/licensing deals establish an oligopolistic legal data moat locking out open-weight labs.

## Locked Decisions From `grill.md`
- **Q1 (docket and jurisdictional scope should we encode into data/macro/policy-social-events.jsonl)**: (Recommended) Full cross-jurisdictional & cross-modality ledger (~38-42 chronological events, 2020-2026): U.S. books/news/legal (Thomson Reuters v. ROSS 3rd Cir. Sep 2026, Bartz $1.5B, Kadrey, NYT MDL), music (UMG/WMG settlements w/ Udio & Suno, Sony holdout, AFM 2026 union suit, Concord v. Anthropic), visual/Hollywood (Getty v. Stability UK Court of Appeal Dec 2026, Disney/Universal v. Midjourney, Andersen), code (Doe v. GitHub), plus EU/Germany (Kneschke v. LAION, GEMA v. OpenAI Munich Nov ...
- **Q2 (we structure PolicySocialEventSchema, validation, and SQL views for policy-social-events.jsonl)**: (Recommended) Extend PolicySocialEventSchema with 5 additive optional/nullable fields (docket_or_statute_id, legal_posture, content_modality, linked_org_ids, monetary_impact_usd_m), add Pass 4p validation (linked_org_ids FK, required docket+posture on copyright_ruling, duplicate guard), and add SQL view #20 v_copyright_litigation_timeline
- **Q3 (P3.10 test the "oligopolistic legal data moat" hypothesis and)**: (Recommended) Quantitative 4-axis stress test ("Modality-Stratified Partial Moat"): model 17 U.S.C. § 504(c) statutory vs. realized damages (Bartz ~$3,333/work vs. ~$15-25/book lawful scanning), compare $60M-$250M licensing against hyperscaler CapEx vs. open-lab ($1M-$15M) budgets, stratify moat strength across Music/Visual vs. Books/News vs. STEM/RLVR, and steelman 4 moat leaks (lawful scanning, UK/China/Japan jurisdictional arbitrage, RLVR/synthetic bypass, and first-party silos) — keeping ...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P3.10`: Copyright Litigation, Fair-Use Precedent & Licensing-Moat Endgame

> **Atomic Step**: `P3.10` (`[EVIDENCE]`) in [ROADMAP.md](ROADMAP.md)  
> **Dependency Verified `[x]`**: `P3.09` (`[x]` Complete, `2026-12-26`)  
> **Resolved `/grill-me` Decisions**:
> 1. **Full Cross-Jurisdictional & Cross-Modality Ledger (`~40` events, `2018–2026`)**: Encode chronological litigation & statutory milestones across **U.S.** (books/news/legal: *Thomson Reuters v. ROSS* 3rd Cir. Sep 2026, *Bartz v. Anthropic* `$1.5B` July 2026, *Kadrey v. Meta* June 2025, *NYT v. OpenAI* S.D.N.Y. MDL; music: *UMG/WMG/Sony v. Suno & Udio*, late-2025 UMG/WMG settlements, Sony holdout, mid-2026 *AFM v. UMG & WMG* labor suit, *Concord Music v. Anthropic*; visual/Hollywood: *Disney/Universal/Warner v. Midjourney*, *Andersen v. Stability AI*; code: *Doe v. GitHub*; plus *U.S. Copyright Office Part 3: Generative AI Training* May 2025), **UK** (*Getty Images v. Stability AI* High Court Nov 2025 & unanimous Court of Appeal `[2026] EWCA Civ 1599` Dec 2026), **EU/Germany** (DSM Directive Art. 3/4, *Kneschke v. LAION* Hamburg LG/OLG, *GEMA v. OpenAI* Munich `42 O 14139/24` Nov 2025, EU AI Act Art. 53(1)(d) + GPAI Code), and **Japan** (Copyright Act Art. 30-4 & 2024 Agency for Cultural Affairs *General Understanding*).
> 2. **Schema Extension, Validator Pass `4p` & SQL View #20**: Add 5 cleanly additive optional/nullable fields to `PolicySocialEventSchema` (reusable in Phase 4 for zoning, export-control, and energy PPA events), add Pass `4p` validation in `validator.ts`, and add SQL view #20 **`v_copyright_litigation_timeline`** (`21` JSON view exports in `dist/views/`).
> 3. **Quantitative 4-Axis Licensing-Moat Stress Test ("Modality-Stratified Partial Moat")**: Model `17 U.S.C. § 504(c)` statutory vs. realized damages (*Bartz* `~$3,333/work` vs. `~$15–$25/book` lawful scanning), compare `$60M–$250M` commercial licensing against `$200B+/yr` hyperscaler CapEx vs. `$1M–$15M` open-lab budgets, stratify moat strength across **Music/Hollywood** (Strong) vs. **Books/News** (Moderate) vs. **STEM/Code/RLVR** (Weak), and steelman **4 structural moat leaks** (lawful print scanning, UK/China/Japan jurisdictional arbitrage, synthetic/RLVR bypass, and first-party silos) — keeping `data/registries/orgs.yaml` lean at `95` orgs.

---

## 1. Proposed Changes

### 1.1 Schema Extension (`packages/schema`)
#### [MODIFY] [macro.ts](packages/schema/src/macro.ts)
Extend `PolicySocialEventSchema` with 5 strictly additive optional/nullable fields (zero breaking change for Phase 4 infrastructure/energy/export-control events):

```ts
export const PolicySocialEventSchema = z.object({
  event_id: SlugIdSchema,
  date: IsoDateSchema,
  country_iso2: CountryIso2Schema,
  jurisdiction: z.string().min(1),
  category: z.enum([
    'zoning_moratorium',
    'grid_tariff_ruling',
    'community_opposition',
    'energy_ppa_deal',
    'sovereign_subsidy',
    'export_control',
    'copyright_ruling',
    'labor_agreement',
    'liability_law'
  ]),
  impact_direction: z.enum(['accelerating', 'constraining', 'mixed']),
  docket_or_statute_id: z.string().min(1).nullable().default(null),
  legal_posture: z
    .enum([
      'complaint_filed',
      'preliminary_motion',
      'discovery_order',
      'summary_judgment',
      'trial_verdict',
      'appellate_ruling',
      'settlement_or_license',
      'statutory_rule_or_guidance',
      'enforcement_or_moratorium'
    ])
    .nullable()
    .default(null),
  content_modality: z
    .enum([
      'books',
      'news_journalism',
      'legal_database',
      'code',
      'music_audio',
      'visual_film',
      'cross_modal',
      'infrastructure_non_ip'
    ])
    .nullable()
    .default(null),
  linked_org_ids: z.array(SlugIdSchema).default([]),
  monetary_impact_usd_m: z.number().nonnegative().nullable().default(null),
  summary: z.string().min(1),
  linked_facility_ids: z.array(SlugIdSchema).default([]),
  source_id: SlugIdSchema
})
```

---

### 1.2 Validator Pass `4p`, SQL View #20 & Automated Tests (`packages/cli`)
#### [MODIFY] [validator.ts](packages/cli/src/validator.ts)
Add **Pass `4p`** on `policy_social_events`:
1. Every `orgId` in `linked_org_ids` MUST exist in canonical `orgs` (`pass: 'foreign_key'`).
2. Every row with `category === 'copyright_ruling'` MUST provide both a non-null `docket_or_statute_id` and a non-null `legal_posture` (`pass: 'policy'`, blocking untraceable legal anecdotes).
3. When `docket_or_statute_id` is non-null, reject duplicate `(date, docket_or_statute_id, legal_posture)` tuples (`pass: 'policy'`).

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
Add SQL view #20 **`v_copyright_litigation_timeline`** (`20` SQL views / `21` JSON view exports in `dist/views/`) joining `policy_social_events` × `sources` for all IP/copyright-adjacent events (`category = 'copyright_ruling' OR (content_modality IS NOT NULL AND content_modality != 'infrastructure_non_ip')`), ordered chronologically by `date ASC, event_id ASC`.

#### [MODIFY] [pipeline.test.ts](packages/cli/test/pipeline.test.ts)
- Update `viewsWritten.length` expectation from `20` → `21`.
- Add dedicated **Pass `4p`** negative unit test verifying hard-failure on (a) dangling `linked_org_ids`, (b) `copyright_ruling` missing `docket_or_statute_id` / `legal_posture`, and (c) duplicate `(date, docket_or_statute_id, legal_posture)` tuples.

---

### 1.3 Primary Sources & Canonical `policy-social-events.jsonl` (`data/`)
#### [MODIFY] [sources.jsonl](data/observations/sources.jsonl)
Reuse the `4` `E3` court/EU sources added in `P3.09` (`src-e3-bartz-v-anthropic-ndcal-2025-2026`, `src-e3-kadrey-v-meta-ndcal-2025-2026`, `src-e3-nyt-v-openai-sdny-2023-2026`, `src-e3-eu-ai-act-gpai-summary-2025-2026`) and append `~12` strictly `metadata_only` (Pass `4n`-compliant, zero shadow-host URLs) public-record `PrimarySource` records:
- `src-e3-thomson-reuters-v-ross-3rdcir-2025-2026` (D. Del. `1:20-cv-00613` Feb 2025 + 3rd Cir. Sep 29, 2026)
- `src-e3-usco-part3-genai-training-2025` (U.S. Copyright Office Pre-Publication Report *Part 3: Generative AI Training*, May 9, 2025)
- `src-e3-nyt-openai-mdl-sdny-2025-2026` (JPML MDL No. 3143 S.D.N.Y. Judge Stein / Magistrate Judge Wang preservation order)
- `src-e3-riaa-umg-wmg-sony-suno-udio-2024-2026` (D. Mass. / S.D.N.Y. RIAA filings, Oct–Nov 2025 UMG/WMG settlements, Sony holdout)
- `src-e3-afm-v-umg-wmg-ai-licensing-2026` (American Federation of Musicians 2026 labor lawsuit over AI music catalog royalties)
- `src-e3-concord-music-v-anthropic-2023-2026` (M.D. Tenn. → N.D. Cal. `5:24-cv-03811` song-lyrics litigation)
- `src-e3-getty-v-stability-uk-2025-2026` (UK High Court `[2025] EWHC 2863 (Ch)` Nov 2025 & unanimous Court of Appeal `[2026] EWCA Civ 1599` Dec 10, 2026)
- `src-e3-disney-universal-v-midjourney-2025-2026` (C.D. Cal. June 2025 studio complaint & consolidated Warner Bros. claims)
- `src-e3-andersen-v-stability-ndcal-2023-2026` (N.D. Cal. `3:23-cv-00201` visual-artist class action)
- `src-e3-doe-v-github-ndcal-2022-2026` (N.D. Cal. `4:22-cv-06823` Copilot DMCA § 1202 / open-source license class action)
- `src-e3-germany-kneschke-laion-and-gema-openai-2024-2025` (LG/OLG Hamburg `310 O 227/23` *Kneschke v. LAION* + LG München I `42 O 14139/24` *GEMA v. OpenAI* Nov 11, 2025 + EU DSM Directive 2019/790 Art. 3–4)
- `src-e3-japan-copyright-art30-4-2018-2024` (Japan Copyright Act Art. 30-4 & March 2024 Agency for Cultural Affairs *General Understanding*)

#### [MODIFY] [policy-social-events.jsonl](data/macro/policy-social-events.jsonl)
Populate table #39 for the first time with **`~40` chronological, deduplicated events (`2018–2026`)**:
- **U.S. Text / Legal / News / Code (`~17` events)**: *Thomson Reuters v. ROSS* (2020 complaint, 2023 denial, Feb 2025 Judge Bibas summary judgment, Sep 29, 2026 3rd Cir. affirmance); *Doe v. GitHub* (2022 complaint, 2024 § 1202 dismissal & breach survival); *Kadrey v. Meta* (2023 complaint, Feb 2025 unsealed `81.7 TiB` seeding discovery, June 25, 2025 Judge Chhabria fair-use ruling); *Bartz v. Anthropic* (2024 complaint, June 23, 2025 split summary judgment, Aug 2025 `$1.5B` settlement agreement, July 20, 2026 final approval); *NYT v. OpenAI* (Dec 2023 complaint, Apr 2025 S.D.N.Y. MDL 3143 centralization, May 2025 Magistrate Judge Wang log-preservation order); *USCO Part 3* (May 9, 2025).
- **U.S. Music & Lyrics (`~7` events)**: *Concord Music v. Anthropic* (2023 filing, 2025 N.D. Cal. preliminary injunction denial & summary-judgment briefing); *UMG/WMG/Sony v. Suno & Udio* (June 2024 filings, Oct 2025 UMG–Udio settlement/partnership, Nov 2025 WMG–Udio & WMG–Suno/Songkick settlements, Sony holdout continuation); *AFM v. UMG & WMG* (`category: 'labor_agreement'`, mid-2026 union suit over session-musician AI royalties).
- **Visual & Hollywood (`~7` events)**: *Andersen v. Stability AI* (2023 filing, Aug 2024 surviving direct/induced infringement order); *Getty Images v. Stability AI* (UK 2023 filing, Nov 4, 2025 High Court `[2025] EWHC 2863 (Ch)` copyright dismissal / narrow trademark win, Dec 10, 2026 unanimous Court of Appeal `[2026] EWCA Civ 1599` intangible-weights dismissal); *Disney/NBCUniversal (+ Warner Bros.) v. Midjourney* (June 2025 filing, 2025–2026 pretrial discovery & secondary-liability motions).
- **EU / Germany & Japan (`~9` events)**: EU DSM Directive `2019/790` Art. 3–4 (`2019-04`); *Kneschke v. LAION* (Sep 2024 LG Hamburg TDM dismissal, 2025 OLG Hamburg affirmance / BGH appeal); *GEMA v. OpenAI* (Nov 2024 filing, Nov 11, 2025 LG München I `42 O 14139/24` ruling holding parametric memorization = reproduction); EU AI Act Art. 53(1)(d) template & enforcement (`2025-07` / `2025-08`) + `Meta`/`xAI` Code refusals; Japan Copyright Act Art. 30-4 enactment (`2018-05`) & Agency for Cultural Affairs *General Understanding* (`2024-03`).

---

### 1.4 Curated Dossier, Paper VIII Finding #32 & Living Docs
#### [NEW] [copyright-litigation-and-licensing-moats.md](content/corpora/copyright-litigation-and-licensing-moats.md)
Comprehensive `[EVIDENCE]` dossier organized into 6 analytical sections:
1. **The Four-Doctrine Legal Fracture (`2025–2026`)**: Cross-jurisdictional matrix contrasting U.S. split fair use (*Bartz* / *Kadrey* vs. *Thomson Reuters* 3rd Cir. market-substitution ceiling), the **Transatlantic Weight-Reproduction Contradiction** (UK Court of Appeal `[2026] EWCA Civ 1599` "weights are intangible and not copies" vs. Munich Regional Court `42 O 14139/24` *GEMA* "memorized weights are reproductions"), EU TDM opt-out boundaries (*Kneschke v. LAION*), and Japan Art. 30-4.
2. **Statutory Damages Exposure vs. Realized Settlements (`17 U.S.C. § 504(c)`)**: Quantitative comparison of statutory exposure (`$750–$150,000/work` willful → `$337.5M–$67.5B` theoretical on `450k` books) against realized settlement (*Bartz* `$1.5B` ≈ `~$3,333/work`) vs. lawful physical-copy acquisition + destructive scanning (`~$15–$25/book` ≈ `~$7M–$11M` for `450k` books — **`>130×` cheaper than piracy liability**).
3. **Modality-Stratified Precedent Audit**: Why **Music** (`UMG/WMG ↔ Udio/Suno` walled gardens + Sony holdout + `AFM` labor backlash) and **Hollywood/Visual IP** (*Disney v. Midjourney* character outputs) face high licensing/injunction pressure, **Books/News** sit in a split acquisition-vs-training zone (*Bartz*, *Kadrey*, *NYT MDL*), and **Code/STEM** remain weakly constrained (*Doe v. GitHub* § 1202 dismissal + open preprints/RLVR).
4. **Testing the Oligopolistic Legal Data Moat Hypothesis (4-Axis Economic Stress Test)**: Comparing `$60M–$250M` publisher deals + `$1.5B` settlement capacity against `$200B+/yr` hyperscaler CapEx (`0.03%–0.75%`) vs. `$1M–$15M` open-weight academic/non-profit budgets (`OLMo 2`, `Common Pile v0.1` capped at `463.5B` open tokens from `P3.07`, public-domain books at `2.0%` from `P3.08`, and `23.9%` Common Crawl enclosure from `P3.05`).
5. **Steelmanned Counter-Evidence — Four Structural Moat Leaks**:
   - *Leak 1 (Lawful Print Acquisition Arbitrage)*: *Bartz* blessed scanning lawfully bought books, turning a `$1.5B` piracy wall into a `$10M` logistics expense.
   - *Leak 2 (Jurisdictional & Territorial Arbitrage)*: UK Court of Appeal's overseas-training loophole (`Getty`, Dec 2026), Japan Art. 30-4, and China's open-weight frontier (`DeepSeek`, `Qwen`) operating largely outside U.S. statutory class-action enforcement.
   - *Leak 3 (Wave 2 Synthetic & RLVR Bypass)*: Frontier STEM/math/code capability scaling relies on verifiable RLVR rollouts (`DeepSeek-R1`) and synthetic rewrites (`Nemotron-CC`), not copyrighted novels or tabloid news.
   - *Leak 4 (First-Party Silos & Compute > News Licensing)*: Captive user platforms (`Meta` FB/IG, `Google` Search/YouTube, `xAI` X) and `$200B+` silicon/power CapEx form vastly wider barriers to entry than third-party news archives (`<5%` of pretraining tokens).
6. **Falsification Triggers & Cross-Ring Implications** (linking to `P3.11` scientific domain variance and Ring 3 China open-weight margin weapon).

#### [MODIFY] [findings.jsonl](data/synthesis/findings.jsonl)
Append Paper VIII Finding #32 (`find-modality-stratified-copyright-moat-and-transatlantic-weight-split-2026`).

#### [MODIFY] [AGENTS.md](AGENTS.md), [SPEC.md](SPEC.md), [ATTRIBUTION.md](ATTRIBUTION.md), [ROADMAP.md](ROADMAP.md), & `walkthrough.md`
Update view counts (`20` SQL views / `21` JSON exports), Section 6 `P3.10` notes, `PolicySocialEvent` schema table in `SPEC.md`, Ring 1B legal/court attributions in `ATTRIBUTION.md`, and mark `P3.10` `[x]` (`Phase 3: 10/14`, `Total: 27/114`, `Next: P3.11`) after CI passes.

---

## 2. Verification Plan

1. **Automated Tests & Full CI**: Run `bun run format && bun run ci` (`typecheck && lint && test && validate && build:db && export:parquet`) — must exit **`0`** with `114/114` tests passing (including new Pass `4p` negative test), `39` populated / `55` registered tables, `20` SQL views / `21` JSON view exports, and `39` Parquet files.
2. **Stage 3–4 Live SQL Audit**: Query `v_copyright_litigation_timeline` in `dist/ai-research.sqlite` verifying event counts by `country_iso2`, `content_modality`, `legal_posture`, `impact_direction`, `linked_org_ids`, and `monetary_impact_usd_m`, and cross-join with `v_training_usage_ledger` (`P3.09`) to confirm zero contradictions or double-counting.
3. **Git Guardrail**: Do **NOT** run `git commit` or `git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-26`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
